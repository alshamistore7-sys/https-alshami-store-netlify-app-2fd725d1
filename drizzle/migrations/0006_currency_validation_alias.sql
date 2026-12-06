DO $migration$ DECLARE body text; BEGIN
body:=pg_get_functiondef('public.validate_store_settings()'::regprocedure);
body:=replace(body,$old$SELECT 1 FROM jsonb_array_elements(NEW.value->'items') c WHERE c->>'code'=code AND (c->>'enabled')::boolean$old$,$new$SELECT 1 FROM jsonb_array_elements(NEW.value->'items') AS currency_row WHERE currency_row->>'code'=code AND (currency_row->>'enabled')::boolean$new$);
body:=replace(body,$old$SELECT 1 FROM jsonb_array_elements(NEW.value->'items') c WHERE c->>'code'='SAR' AND (c->>'rate')::numeric=1 AND (c->>'enabled')::boolean$old$,$new$SELECT 1 FROM jsonb_array_elements(NEW.value->'items') AS currency_row WHERE currency_row->>'code'='SAR' AND (currency_row->>'rate')::numeric=1 AND (currency_row->>'enabled')::boolean$new$);
EXECUTE body;
END $migration$;