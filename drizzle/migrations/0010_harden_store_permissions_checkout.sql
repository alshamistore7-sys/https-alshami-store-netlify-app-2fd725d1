ALTER POLICY auth_settings ON public.app_settings USING (key IN ('currency','rates','contact','store_profile','currencies') OR (SELECT public.can_view('settings')));
ALTER POLICY own_perms ON public.staff_permissions USING (user_id=(SELECT auth.uid()));
DO $$ DECLARE t text; s text; BEGIN
FOR t,s IN SELECT * FROM (VALUES ('categories','catalog'),('brands','catalog'),('product_options','catalog'),('banners','marketing'),('delivery_zones','delivery'),('payment_methods','payments')) x(t,s) LOOP
EXECUTE format('ALTER POLICY auth_read ON public.%I USING (is_visible OR (SELECT public.can_view(%L)))',t,s);
END LOOP; END $$;

CREATE OR REPLACE FUNCTION public.media_section(path text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE split_part(path,'/',1) WHEN 'products' THEN 'products' WHEN 'variants' THEN 'products' WHEN 'categories' THEN 'catalog' WHEN 'brands' THEN 'catalog' WHEN 'product_options' THEN 'catalog' WHEN 'banners' THEN 'marketing' WHEN 'payment_methods' THEN 'payments' WHEN 'store_profile' THEN 'settings' WHEN 'settings' THEN 'settings' WHEN 'logo' THEN 'settings' WHEN 'favicon' THEN 'settings' ELSE NULL END $$;
REVOKE EXECUTE ON FUNCTION public.media_section(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.media_section(text) TO authenticated,service_role;
ALTER POLICY store_media_read ON storage.objects USING (bucket_id='store-media' AND (public.admin_role()='owner' OR public.can_view(public.media_section(name))));
ALTER POLICY store_media_insert ON storage.objects WITH CHECK (bucket_id='store-media' AND public.media_section(name) IS NOT NULL AND public.can_edit(public.media_section(name)));
ALTER POLICY store_media_update ON storage.objects USING (bucket_id='store-media' AND public.media_section(name) IS NOT NULL AND public.can_edit(public.media_section(name))) WITH CHECK (bucket_id='store-media' AND public.media_section(name) IS NOT NULL AND public.can_edit(public.media_section(name)));
ALTER POLICY store_media_delete ON storage.objects USING (bucket_id='store-media' AND public.media_section(name) IS NOT NULL AND public.can_edit(public.media_section(name)));
REVOKE UPDATE ON public.orders FROM authenticated;
GRANT UPDATE(status,updated_at) ON public.orders TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_store_tree() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE cycle_found boolean; BEGIN
IF NEW.parent_id IS NOT NULL THEN
EXECUTE format('WITH RECURSIVE chain AS (SELECT id,parent_id,ARRAY[id::text] visited FROM public.%I WHERE id::text=$1 UNION ALL SELECT p.id,p.parent_id,c.visited||p.id::text FROM public.%I p JOIN chain c ON p.id=c.parent_id WHERE NOT p.id::text=ANY(c.visited)) SELECT EXISTS(SELECT 1 FROM chain WHERE id::text=$2)',TG_TABLE_NAME,TG_TABLE_NAME) INTO cycle_found USING NEW.parent_id::text,NEW.id::text;
IF NEW.id=NEW.parent_id OR cycle_found THEN RAISE EXCEPTION 'لا يمكن إنشاء دورة بين الأقسام أو مناطق التوصيل'; END IF;
END IF; RETURN NEW; END $$;
CREATE TRIGGER validate_categories_tree BEFORE INSERT OR UPDATE OF parent_id ON public.categories FOR EACH ROW EXECUTE FUNCTION public.validate_store_tree();
CREATE TRIGGER validate_delivery_tree BEFORE INSERT OR UPDATE OF parent_id ON public.delivery_zones FOR EACH ROW EXECUTE FUNCTION public.validate_store_tree();

CREATE OR REPLACE FUNCTION public.place_order(input jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $function$
DECLARE o uuid; num text; item jsonb; p public.products%rowtype; v jsonb; c jsonb; qty int; unit numeric; sub numeric:=0; ship numeric; cost numeric:=0; rate numeric:=1; cur text; request_key text; uid uuid; customer_email text; phone text; variant_id text; color_id text; details jsonb:='[]'; lines jsonb:='[]'; zone jsonb; pm public.payment_methods%rowtype; disc numeric:=0; cres jsonb; ccode text; BEGIN
phone:=regexp_replace(coalesce(input->>'customerPhone',''),'[\s-]','','g');
phone:=regexp_replace(phone,'^(\+967|00967)',''); phone:=regexp_replace(phone,'^0','');
IF phone !~ '^7[01378][0-9]{7}$' OR coalesce(length(trim(input->>'customerName')),0)<2 OR coalesce(length(trim(input->>'address')),0)<5 OR coalesce(length(input->>'city'),0)<2 THEN RAISE EXCEPTION 'بيانات التوصيل غير صحيحة'; END IF;
phone:='+967'||phone;
IF jsonb_typeof(input->'items') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
IF jsonb_array_length(input->'items') NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
request_key:=input->>'idempotencyKey'; IF request_key IS NULL OR length(request_key)<20 THEN RAISE EXCEPTION 'معرف الطلب غير صحيح'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(request_key,0));
IF EXISTS(SELECT 1 FROM public.orders WHERE idempotency_key=request_key AND customer_phone<>phone) THEN RAISE EXCEPTION 'معرف الطلب مستخدم'; END IF;
SELECT order_number INTO num FROM public.orders WHERE idempotency_key=request_key AND customer_phone=phone; IF num IS NOT NULL THEN RETURN jsonb_build_object('ok',true,'orderNumber',num); END IF;
IF input ? 'paymentMethodId' THEN SELECT * INTO pm FROM public.payment_methods WHERE id=(input->>'paymentMethodId')::uuid AND is_visible; IF NOT FOUND THEN RAISE EXCEPTION 'طريقة الدفع غير متاحة'; END IF;
ELSIF input->>'payment'='cod' AND NOT EXISTS(SELECT 1 FROM public.payment_methods WHERE is_visible) THEN pm.name:='الدفع عند الاستلام'; pm.kind:='cod';
ELSE RAISE EXCEPTION 'اختر طريقة الدفع'; END IF;
IF input ? 'zoneId' THEN zone:=public.zone_fee((input->>'zoneId')::uuid); IF zone IS NULL THEN RAISE EXCEPTION 'منطقة التوصيل غير متاحة'; END IF;
ELSIF EXISTS(SELECT 1 FROM public.delivery_zones WHERE is_visible) THEN RAISE EXCEPTION 'اختر منطقة التوصيل'; END IF;
SELECT id,email INTO uid,customer_email FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL;
cur:=coalesce(input->>'currency','SAR');
SELECT (x->>'rate')::numeric INTO rate FROM public.app_settings s CROSS JOIN LATERAL jsonb_array_elements(s.value->'items') x WHERE s.key='currencies' AND x->>'code'=cur AND (x->>'enabled')::boolean;
IF cur='SAR' THEN rate:=1; END IF;
IF rate IS NULL OR rate<=0 THEN RAISE EXCEPTION 'عملة غير مفعلة'; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(input->'items') ORDER BY value->>'productId' LOOP
qty:=(item->>'quantity')::int; IF qty IS NULL OR qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'كمية غير صحيحة'; END IF;
SELECT * INTO p FROM public.products WHERE id=item->>'productId' AND is_active FOR UPDATE; IF NOT FOUND OR NOT coalesce(p.in_stock,false) OR coalesce(p.stock,0)<qty THEN RAISE EXCEPTION 'الكمية غير متوفرة'; END IF;
v:=NULL; c:=NULL; variant_id:=split_part(coalesce(item->>'variantId',''),'|',1); color_id:=split_part(coalesce(item->>'variantId',''),'|',2);
IF cardinality(string_to_array(coalesce(item->>'variantId',''),'|'))>2 THEN RAISE EXCEPTION 'الخيار غير صحيح'; END IF;
IF variant_id<>'' THEN SELECT value INTO v FROM jsonb_array_elements(p.variants) WHERE value->>'id'=variant_id; IF v IS NULL OR coalesce((v->>'available')::boolean,false)=false OR coalesce((v->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'الخيار غير متوفر'; END IF; END IF;
IF color_id<>'' THEN SELECT value INTO c FROM jsonb_array_elements(p.variants) WHERE value->>'id'=color_id AND value->>'type'='color'; IF c IS NULL OR v->>'type' IS DISTINCT FROM 'size' OR coalesce((c->>'available')::boolean,false)=false OR coalesce((c->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'اللون غير متوفر'; END IF; END IF;
IF EXISTS(SELECT 1 FROM jsonb_array_elements(p.variants) x WHERE x->>'type'='size') AND v->>'type' IS DISTINCT FROM 'size' THEN RAISE EXCEPTION 'اختر الحجم'; END IF;
IF EXISTS(SELECT 1 FROM jsonb_array_elements(p.variants) x WHERE x->>'type'='color') AND c IS NULL AND v->>'type' IS DISTINCT FROM 'color' THEN RAISE EXCEPTION 'اختر اللون'; END IF;
unit:=coalesce((v->>'price')::numeric,p.price); IF unit<0 THEN RAISE EXCEPTION 'سعر غير صحيح'; END IF;
sub:=sub+unit*qty; cost:=cost+coalesce(p.cost_price,0)*qty;
lines:=lines||jsonb_build_array(jsonb_build_object('product_id',p.id,'category',p.category,'amount',unit*qty));
details:=details||jsonb_build_array(jsonb_build_object('product_id',p.id,'product_name',p.name,'variant_label',concat_ws(' / ',v->>'label',c->>'label'),'image',coalesce(c->>'image',v->>'image',p.images->>0),'quantity',qty,'unit_price',unit,'unit_cost',coalesce(p.cost_price,0)));
UPDATE public.products SET stock=stock-qty,in_stock=(stock-qty>0),variants=CASE WHEN v IS NULL THEN variants ELSE (SELECT jsonb_agg(CASE WHEN x->>'id'=variant_id OR x->>'id'=color_id THEN jsonb_set(x,'{stock}',to_jsonb((x->>'stock')::int-qty)) ELSE x END) FROM jsonb_array_elements(variants) x) END WHERE id=p.id;
END LOOP;
IF coalesce(trim(input->>'coupon'),'')<>'' THEN
PERFORM 1 FROM public.coupons WHERE upper(code)=upper(trim(input->>'coupon')) FOR UPDATE;
cres:=public.coupon_discount(input->>'coupon',lines); IF NOT coalesce((cres->>'ok')::boolean,false) THEN RAISE EXCEPTION '%',cres->>'error'; END IF;
disc:=(cres->>'discount')::numeric; ccode:=cres->>'code'; UPDATE public.coupons SET used_count=used_count+1 WHERE code=ccode;
END IF;
ship:=CASE WHEN zone IS NOT NULL AND zone->>'fee' IS NOT NULL THEN (zone->>'fee')::numeric WHEN sub>=300 OR sub=0 THEN 0 ELSE 25 END;
num:='SH-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
INSERT INTO public.orders(order_number,user_id,customer_name,customer_phone,customer_email,city,address,notes,currency,exchange_rate,subtotal,shipping,total,total_cost,payment_method,idempotency_key,zone_id,zone_path,payment_method_id,payment_label,coupon_code,discount) VALUES(num,uid,trim(input->>'customerName'),phone,coalesce(customer_email,input->>'customerEmail'),input->>'city',trim(input->>'address'),input->>'notes',cur,rate,sub,ship,sub-disc+ship,cost,coalesce(pm.kind,'cod'),request_key,(input->>'zoneId')::uuid,zone->>'path',pm.id,pm.name,ccode,disc) RETURNING id INTO o;
INSERT INTO public.order_items(order_id,product_id,product_name,variant_label,image,quantity,unit_price,unit_cost) SELECT o,x->>'product_id',x->>'product_name',x->>'variant_label',x->>'image',(x->>'quantity')::int,(x->>'unit_price')::numeric,(x->>'unit_cost')::numeric FROM jsonb_array_elements(details) x;
IF uid IS NOT NULL THEN INSERT INTO public.notifications(user_id,is_admin,title,body,type) VALUES(uid,false,'تم استلام طلبك',num,'order'); END IF;
INSERT INTO public.notifications(is_admin,title,body,type) VALUES(true,'طلب جديد',num,'order');
RETURN jsonb_build_object('ok',true,'orderNumber',num,'total',sub-disc+ship,'discount',disc,'shipping',ship); END; $function$;