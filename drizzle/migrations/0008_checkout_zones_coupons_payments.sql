CREATE OR REPLACE FUNCTION public.coupon_discount(coupon_code text, lines jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.coupons%rowtype; eligible numeric:=0; total numeric:=0; l jsonb; d numeric; BEGIN
SELECT * INTO c FROM public.coupons WHERE upper(code)=upper(trim(coupon_code)) AND is_visible;
IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','الكوبون غير صحيح'); END IF;
IF (c.starts_at IS NOT NULL AND now()<c.starts_at) OR (c.ends_at IS NOT NULL AND now()>c.ends_at) THEN RETURN jsonb_build_object('ok',false,'error','الكوبون غير ساري حالياً'); END IF;
IF c.max_uses IS NOT NULL AND c.used_count>=c.max_uses THEN RETURN jsonb_build_object('ok',false,'error','انتهى عدد استخدامات الكوبون'); END IF;
FOR l IN SELECT value FROM jsonb_array_elements(lines) LOOP
 total:=total+(l->>'amount')::numeric;
 IF (cardinality(c.product_ids)=0 AND cardinality(c.category_ids)=0) OR (l->>'product_id')=ANY(c.product_ids) OR (l->>'category')=ANY(c.category_ids) THEN eligible:=eligible+(l->>'amount')::numeric; END IF;
END LOOP;
IF total<c.min_subtotal THEN RETURN jsonb_build_object('ok',false,'error','الحد الأدنى للطلب '||c.min_subtotal); END IF;
IF eligible=0 THEN RETURN jsonb_build_object('ok',false,'error','الكوبون لا يشمل منتجات السلة'); END IF;
d:=CASE WHEN c.discount_type='percent' THEN round(eligible*least(c.value,100)/100,2) ELSE least(c.value,eligible) END;
RETURN jsonb_build_object('ok',true,'discount',d,'code',c.code); END $$;

CREATE OR REPLACE FUNCTION public.preview_coupon(coupon_code text, items jsonb) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.coupon_discount(coupon_code, coalesce((SELECT jsonb_agg(jsonb_build_object('product_id',p.id,'category',p.category,'amount',coalesce((SELECT (v->>'price')::numeric FROM jsonb_array_elements(p.variants) v WHERE v->>'id'=split_part(coalesce(i->>'variantId',''),'|',1)),p.price)*greatest(1,least(99,coalesce((i->>'quantity')::int,1))))) FROM jsonb_array_elements(items) i JOIN public.products p ON p.id=i->>'productId' AND p.is_active),'[]')) $$;

CREATE OR REPLACE FUNCTION public.zone_fee(zone uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH RECURSIVE chain AS (SELECT z.*,0 depth FROM public.delivery_zones z WHERE z.id=zone UNION ALL SELECT p.*,c.depth+1 FROM public.delivery_zones p JOIN chain c ON p.id=c.parent_id)
 SELECT CASE WHEN bool_and(is_visible) THEN jsonb_build_object('fee',(SELECT fee FROM chain WHERE fee IS NOT NULL ORDER BY depth LIMIT 1),'eta',(SELECT eta FROM chain WHERE coalesce(eta,'')<>'' ORDER BY depth LIMIT 1),'path',(SELECT string_agg(name,' - ' ORDER BY depth DESC) FROM chain)) END FROM chain $$;
GRANT EXECUTE ON FUNCTION public.preview_coupon(text,jsonb), public.zone_fee(uuid) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.coupon_discount(text,jsonb) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.place_order(input jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o uuid; num text; item jsonb; p public.products%rowtype; v jsonb; c jsonb; qty int; unit numeric; sub numeric:=0; ship numeric; cost numeric:=0; rate numeric:=1; cur text; request_key text; uid uuid; customer_email text; variant_id text; color_id text; details jsonb:='[]'; lines jsonb:='[]'; zone jsonb; pm public.payment_methods%rowtype; disc numeric:=0; cres jsonb; ccode text; BEGIN
IF coalesce(length(trim(input->>'customerName')),0)<2 OR coalesce(length(trim(input->>'address')),0)<5 OR regexp_replace(coalesce(input->>'customerPhone',''),'[\s-]','','g') !~ '^\+?[0-9]{7,15}$' OR coalesce(length(input->>'city'),0)<2 THEN RAISE EXCEPTION 'بيانات التوصيل غير صحيحة'; END IF;
IF jsonb_typeof(input->'items') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
IF jsonb_array_length(input->'items') NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
request_key:=input->>'idempotencyKey'; IF request_key IS NULL OR length(request_key)<20 THEN RAISE EXCEPTION 'معرف الطلب غير صحيح'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(request_key,0)); SELECT order_number INTO num FROM public.orders WHERE idempotency_key=request_key; IF num IS NOT NULL THEN RETURN jsonb_build_object('ok',true,'orderNumber',num); END IF;
IF input ? 'paymentMethodId' THEN SELECT * INTO pm FROM public.payment_methods WHERE id=(input->>'paymentMethodId')::uuid AND is_visible; IF NOT FOUND THEN RAISE EXCEPTION 'طريقة الدفع غير متاحة'; END IF;
ELSIF input->>'payment'='cod' AND NOT EXISTS(SELECT 1 FROM public.payment_methods WHERE is_visible AND kind<>'cod') THEN pm.name:='الدفع عند الاستلام'; pm.kind:='cod';
ELSE RAISE EXCEPTION 'اختر طريقة الدفع'; END IF;
IF input ? 'zoneId' THEN zone:=public.zone_fee((input->>'zoneId')::uuid); IF zone IS NULL THEN RAISE EXCEPTION 'منطقة التوصيل غير متاحة'; END IF;
ELSIF EXISTS(SELECT 1 FROM public.delivery_zones WHERE is_visible) THEN RAISE EXCEPTION 'اختر منطقة التوصيل'; END IF;
SELECT id,email INTO uid,customer_email FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL;
cur:=coalesce(input->>'currency','SAR');
SELECT (x->>'rate')::numeric INTO rate FROM public.app_settings s CROSS JOIN LATERAL jsonb_array_elements(s.value->'items') x WHERE s.key='currencies' AND x->>'code'=cur AND (x->>'enabled')::boolean;
IF cur='SAR' THEN rate:=1; END IF;
IF rate IS NULL OR rate<=0 THEN RAISE EXCEPTION 'عملة غير مفعلة'; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(input->'items') LOOP
qty:=(item->>'quantity')::int; IF qty IS NULL OR qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'كمية غير صحيحة'; END IF;
SELECT * INTO p FROM public.products WHERE id=item->>'productId' AND is_active FOR UPDATE; IF NOT FOUND OR NOT p.in_stock OR p.stock<qty THEN RAISE EXCEPTION 'الكمية غير متوفرة'; END IF;
v:=NULL; c:=NULL; variant_id:=split_part(coalesce(item->>'variantId',''),'|',1); color_id:=split_part(coalesce(item->>'variantId',''),'|',2);
IF variant_id<>'' THEN SELECT value INTO v FROM jsonb_array_elements(p.variants) WHERE value->>'id'=variant_id; IF v IS NULL OR coalesce((v->>'available')::boolean,false)=false OR coalesce((v->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'الخيار غير متوفر'; END IF; END IF;
IF color_id<>'' THEN SELECT value INTO c FROM jsonb_array_elements(p.variants) WHERE value->>'id'=color_id AND value->>'type'='color'; IF c IS NULL OR v->>'type'<>'size' OR coalesce((c->>'available')::boolean,false)=false OR coalesce((c->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'اللون غير متوفر'; END IF; END IF;
unit:=coalesce((v->>'price')::numeric,p.price); sub:=sub+unit*qty; cost:=cost+coalesce(p.cost_price,0)*qty;
lines:=lines||jsonb_build_array(jsonb_build_object('product_id',p.id,'category',p.category,'amount',unit*qty));
details:=details||jsonb_build_array(jsonb_build_object('product_id',p.id,'product_name',p.name,'variant_label',concat_ws(' / ',v->>'label',c->>'label'),'image',coalesce(c->>'image',v->>'image',p.images->>0),'quantity',qty,'unit_price',unit,'unit_cost',coalesce(p.cost_price,0)));
UPDATE public.products SET stock=stock-qty,in_stock=(stock-qty>0),variants=CASE WHEN v IS NULL THEN variants ELSE (SELECT jsonb_agg(CASE WHEN x->>'id'=variant_id OR x->>'id'=color_id THEN jsonb_set(x,'{stock}',to_jsonb((x->>'stock')::int-qty)) ELSE x END) FROM jsonb_array_elements(variants) x) END WHERE id=p.id;
END LOOP;
IF coalesce(trim(input->>'coupon'),'')<>'' THEN cres:=public.coupon_discount(input->>'coupon',lines); IF NOT (cres->>'ok')::boolean THEN RAISE EXCEPTION '%',cres->>'error'; END IF; disc:=(cres->>'discount')::numeric; ccode:=cres->>'code'; UPDATE public.coupons SET used_count=used_count+1 WHERE code=ccode; END IF;
ship:=CASE WHEN zone IS NOT NULL AND zone->>'fee' IS NOT NULL THEN (zone->>'fee')::numeric WHEN sub>=300 OR sub=0 THEN 0 ELSE 25 END;
num:='SH-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
INSERT INTO public.orders(order_number,user_id,customer_name,customer_phone,customer_email,city,address,notes,currency,exchange_rate,subtotal,shipping,total,total_cost,payment_method,idempotency_key,zone_id,zone_path,payment_method_id,payment_label,coupon_code,discount) VALUES(num,uid,trim(input->>'customerName'),input->>'customerPhone',coalesce(customer_email,input->>'customerEmail'),input->>'city',trim(input->>'address'),input->>'notes',cur,rate,sub,ship,sub-disc+ship,cost,coalesce(pm.kind,'cod'),request_key,(input->>'zoneId')::uuid,zone->>'path',pm.id,pm.name,ccode,disc) RETURNING id INTO o;
INSERT INTO public.order_items(order_id,product_id,product_name,variant_label,image,quantity,unit_price,unit_cost) SELECT o,x->>'product_id',x->>'product_name',x->>'variant_label',x->>'image',(x->>'quantity')::int,(x->>'unit_price')::numeric,(x->>'unit_cost')::numeric FROM jsonb_array_elements(details) x;
IF uid IS NOT NULL THEN INSERT INTO public.notifications(user_id,is_admin,title,body,type) VALUES(uid,false,'تم استلام طلبك',num,'order'); END IF;
INSERT INTO public.notifications(is_admin,title,body,type) VALUES(true,'طلب جديد',num,'order');
RETURN jsonb_build_object('ok',true,'orderNumber',num,'total',sub-disc+ship,'discount',disc,'shipping',ship); END; $function$;