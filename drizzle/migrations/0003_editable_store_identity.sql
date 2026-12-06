ALTER POLICY public_settings ON public.app_settings USING (key = ANY (ARRAY['currency','rates','contact','store_profile','currencies']));
ALTER POLICY auth_settings ON public.app_settings USING (key = ANY (ARRAY['currency','rates','contact','store_profile','currencies']) OR (SELECT public.is_admin()));
ALTER TABLE public.products ALTER COLUMN brand SET DEFAULT 'الشامي ستور للعطور والتجميل';
CREATE OR REPLACE FUNCTION public.validate_store_settings() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c jsonb; code text; k text;
BEGIN
IF NEW.key='store_profile' THEN
 IF jsonb_typeof(NEW.value) IS DISTINCT FROM 'object' OR length(trim(coalesce(NEW.value->>'name',''))) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'اسم المتجر غير صحيح'; END IF;
 IF coalesce(NEW.value->>'primaryColor','') !~ '^#[0-9a-fA-F]{6}$' OR coalesce(NEW.value->>'secondaryColor','') !~ '^#[0-9a-fA-F]{6}$' OR coalesce(NEW.value->>'font','') NOT IN ('Cairo','Tajawal','Marhey') THEN RAISE EXCEPTION 'إعدادات المظهر غير صحيحة'; END IF;
 FOREACH k IN ARRAY ARRAY['logoUrl','faviconUrl','instagram','facebook','x','tiktok'] LOOP
 IF coalesce(NEW.value->>k,'')<>'' AND (NEW.value->>k !~ '^https://[^[:space:]]+$' OR length(NEW.value->>k)>2048) THEN RAISE EXCEPTION 'رابط غير صحيح'; END IF;
 END LOOP;
 IF octet_length(NEW.value::text)>50000 THEN RAISE EXCEPTION 'محتوى الإعدادات كبير جداً'; END IF;
ELSIF NEW.key='currencies' THEN
 IF jsonb_typeof(NEW.value->'items') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'العملات غير صحيحة'; END IF;
 IF jsonb_array_length(NEW.value->'items') NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'عدد العملات غير صحيح'; END IF;
 FOR c IN SELECT value FROM jsonb_array_elements(NEW.value->'items') LOOP
 IF coalesce(c->>'code','') !~ '^[A-Z]{3}$' OR length(trim(coalesce(c->>'label',''))) NOT BETWEEN 1 AND 80 OR length(trim(coalesce(c->>'symbol',''))) NOT BETWEEN 1 AND 12 OR jsonb_typeof(c->'enabled') IS DISTINCT FROM 'boolean' OR jsonb_typeof(c->'rate') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'بيانات العملة غير صحيحة'; END IF;
 IF (c->>'rate')::numeric<=0 OR (c->>'rate')::numeric>1000000000 THEN RAISE EXCEPTION 'سعر الصرف غير صحيح'; END IF;
 END LOOP;
 IF (SELECT count(*) FROM jsonb_array_elements(NEW.value->'items'))<>(SELECT count(DISTINCT value->>'code') FROM jsonb_array_elements(NEW.value->'items')) THEN RAISE EXCEPTION 'رمز العملة مكرر'; END IF;
 code:=NEW.value->>'defaultCode';
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.value->'items') c WHERE c->>'code'=code AND (c->>'enabled')::boolean) THEN RAISE EXCEPTION 'العملة الرئيسية غير مفعلة'; END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.value->'items') c WHERE c->>'code'='SAR' AND (c->>'rate')::numeric=1 AND (c->>'enabled')::boolean) THEN RAISE EXCEPTION 'مرجع الأسعار الحالية يجب أن يبقى SAR بسعر 1'; END IF;
END IF;
NEW.updated_at:=now(); RETURN NEW;
END; $$;
CREATE TRIGGER validate_store_settings BEFORE INSERT OR UPDATE ON public.app_settings FOR EACH ROW EXECUTE FUNCTION public.validate_store_settings();