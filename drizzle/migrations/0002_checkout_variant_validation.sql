CREATE OR REPLACE FUNCTION public.place_order(input jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o uuid; num text; item jsonb; p public.products%rowtype; v jsonb; c jsonb; qty int; unit numeric; sub numeric:=0; ship numeric; cost numeric:=0; rate numeric:=1; cur text; request_key text; uid uuid; customer_email text; variant_id text; color_id text; details jsonb:='[]'; BEGIN
IF coalesce(length(trim(input->>'customerName')),0)<2 OR coalesce(length(trim(input->>'address')),0)<10 OR coalesce(input->>'customerPhone','') !~ '^0?5[0-9]{8}$' OR coalesce(length(input->>'city'),0)<2 THEN RAISE EXCEPTION 'بيانات التوصيل غير صحيحة'; END IF;
IF input->>'payment' IS DISTINCT FROM 'cod' THEN RAISE EXCEPTION 'الدفع بالبطاقة غير متاح'; END IF;
IF jsonb_typeof(input->'items') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
IF jsonb_array_length(input->'items') NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'السلة غير صحيحة'; END IF;
request_key:=input->>'idempotencyKey'; IF request_key IS NULL OR length(request_key)<20 THEN RAISE EXCEPTION 'معرف الطلب غير صحيح'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(request_key,0)); SELECT order_number INTO num FROM public.orders WHERE idempotency_key=request_key; IF num IS NOT NULL THEN RETURN jsonb_build_object('ok',true,'orderNumber',num); END IF;
SELECT id,email INTO uid,customer_email FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL;
cur:=coalesce(input->>'currency','SAR'); IF cur NOT IN ('SAR','YER','USD','AED') THEN RAISE EXCEPTION 'عملة غير صحيحة'; END IF;
SELECT coalesce((s.value->>cur)::numeric,1) INTO rate FROM public.app_settings s WHERE s.key='rates'; rate:=coalesce(rate,1); IF cur='SAR' THEN rate:=1; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(input->'items') LOOP
qty:=(item->>'quantity')::int; IF qty IS NULL OR qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'كمية غير صحيحة'; END IF;
SELECT * INTO p FROM public.products WHERE id=item->>'productId' AND is_active FOR UPDATE; IF NOT FOUND OR NOT p.in_stock OR p.stock<qty THEN RAISE EXCEPTION 'الكمية غير متوفرة'; END IF;
v:=NULL; c:=NULL; variant_id:=split_part(coalesce(item->>'variantId',''),'|',1); color_id:=split_part(coalesce(item->>'variantId',''),'|',2);
IF variant_id<>'' THEN SELECT value INTO v FROM jsonb_array_elements(p.variants) WHERE value->>'id'=variant_id; IF v IS NULL OR coalesce((v->>'available')::boolean,false)=false OR coalesce((v->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'الخيار غير متوفر'; END IF; END IF;
IF color_id<>'' THEN SELECT value INTO c FROM jsonb_array_elements(p.variants) WHERE value->>'id'=color_id AND value->>'type'='color'; IF c IS NULL OR v->>'type'<>'size' OR coalesce((c->>'available')::boolean,false)=false OR coalesce((c->>'stock')::int,0)<qty THEN RAISE EXCEPTION 'اللون غير متوفر'; END IF; END IF;
unit:=coalesce((v->>'price')::numeric,p.price); sub:=sub+unit*qty; cost:=cost+coalesce(p.cost_price,0)*qty;
details:=details||jsonb_build_array(jsonb_build_object('product_id',p.id,'product_name',p.name,'variant_label',concat_ws(' / ',v->>'label',c->>'label'),'image',coalesce(c->>'image',v->>'image',p.images->>0),'quantity',qty,'unit_price',unit,'unit_cost',coalesce(p.cost_price,0)));
UPDATE public.products SET stock=stock-qty,in_stock=(stock-qty>0),variants=CASE WHEN v IS NULL THEN variants ELSE (SELECT jsonb_agg(CASE WHEN x->>'id'=variant_id OR x->>'id'=color_id THEN jsonb_set(x,'{stock}',to_jsonb((x->>'stock')::int-qty)) ELSE x END) FROM jsonb_array_elements(variants) x) END WHERE id=p.id;
END LOOP;
ship:=CASE WHEN sub>=300 OR sub=0 THEN 0 ELSE 25 END; num:='DA-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
INSERT INTO public.orders(order_number,user_id,customer_name,customer_phone,customer_email,city,address,notes,currency,exchange_rate,subtotal,shipping,total,total_cost,payment_method,idempotency_key) VALUES(num,uid,trim(input->>'customerName'),input->>'customerPhone',coalesce(customer_email,input->>'customerEmail'),input->>'city',trim(input->>'address'),input->>'notes',cur,rate,sub,ship,sub+ship,cost,'cod',request_key) RETURNING id INTO o;
INSERT INTO public.order_items(order_id,product_id,product_name,variant_label,image,quantity,unit_price,unit_cost) SELECT o,x->>'product_id',x->>'product_name',x->>'variant_label',x->>'image',(x->>'quantity')::int,(x->>'unit_price')::numeric,(x->>'unit_cost')::numeric FROM jsonb_array_elements(details) x;
IF uid IS NOT NULL THEN INSERT INTO public.notifications(user_id,is_admin,title,body,type) VALUES(uid,false,'تم استلام طلبك',num,'order'); END IF;
INSERT INTO public.notifications(is_admin,title,body,type) VALUES(true,'طلب جديد',num,'order');
RETURN jsonb_build_object('ok',true,'orderNumber',num,'total',sub+ship); END; $$;