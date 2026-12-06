DO $migration$ DECLARE body text; old_part text; new_part text; BEGIN
body:=pg_get_functiondef('public.validate_store_settings()'::regprocedure);
old_part:=$old$(NEW.value->>k !~ '^https://[^[:space:]]+$' OR length(NEW.value->>k)>2048)$old$;
new_part:=$new$((NEW.value->>k !~ '^https://[^[:space:]]+$' AND NOT (k IN ('logoUrl','faviconUrl') AND NEW.value->>k ~ '^/__l5e/assets-v1/[a-f0-9-]+/[^[:space:]]+$')) OR length(NEW.value->>k)>2048)$new$;
IF position(old_part IN body)=0 THEN RAISE EXCEPTION 'Logo validation differs; no change applied'; END IF;
body:=replace(body,old_part,new_part);
body:=replace(body,'NEW.updated_at:=now();', $colors$IF NEW.key='store_profile' THEN
 IF NEW.value ? 'backgroundColor' AND coalesce(NEW.value->>'backgroundColor','') !~ '^#[0-9a-fA-F]{6}$' THEN RAISE EXCEPTION 'لون الخلفية غير صحيح'; END IF;
 IF NEW.value ? 'accentColor' AND coalesce(NEW.value->>'accentColor','') !~ '^#[0-9a-fA-F]{6}$' THEN RAISE EXCEPTION 'لون اللمسات غير صحيح'; END IF;
END IF;
NEW.updated_at:=now();$colors$);
EXECUTE body;
END $migration$;