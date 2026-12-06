DO $migration$
DECLARE body text; old_part text; new_part text;
BEGIN
body:=pg_get_functiondef('public.place_order(jsonb)'::regprocedure);
old_part:=$old$cur:=coalesce(input->>'currency','SAR'); IF cur NOT IN ('SAR','YER','USD','AED') THEN RAISE EXCEPTION 'عملة غير صحيحة'; END IF;
SELECT coalesce((s.value->>cur)::numeric,1) INTO rate FROM public.app_settings s WHERE s.key='rates'; rate:=coalesce(rate,1); IF cur='SAR' THEN rate:=1; END IF;$old$;
new_part:=$new$cur:=coalesce(input->>'currency','SAR');
IF EXISTS(SELECT 1 FROM public.app_settings WHERE key='currencies') THEN
 SELECT (x->>'rate')::numeric INTO rate FROM public.app_settings s CROSS JOIN LATERAL jsonb_array_elements(s.value->'items') x WHERE s.key='currencies' AND x->>'code'=cur AND (x->>'enabled')::boolean;
 IF rate IS NULL OR rate<=0 THEN RAISE EXCEPTION 'عملة غير مفعلة'; END IF;
ELSE
 IF cur NOT IN ('SAR','YER','USD','AED') THEN RAISE EXCEPTION 'عملة غير صحيحة'; END IF;
 SELECT coalesce((s.value->>cur)::numeric,1) INTO rate FROM public.app_settings s WHERE s.key='rates'; rate:=coalesce(rate,1);
END IF;
IF cur='SAR' THEN rate:=1; END IF;$new$;
IF position(old_part IN body)=0 THEN RAISE EXCEPTION 'Checkout currency section differs; no change applied'; END IF;
EXECUTE replace(body,old_part,new_part);
END $migration$;