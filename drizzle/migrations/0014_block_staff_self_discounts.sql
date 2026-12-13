CREATE OR REPLACE FUNCTION public.coupon_discount(coupon_code text, lines jsonb)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE c public.coupons%rowtype; eligible numeric:=0; total numeric:=0; l jsonb; d numeric; BEGIN
IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=auth.uid()) AND coalesce(public.admin_role(),'')<>'owner' THEN
 RETURN jsonb_build_object('ok',false,'error','لا يمكن لأعضاء فريق المتجر استخدام الكوبونات'); END IF;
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
RETURN jsonb_build_object('ok',true,'discount',d,'code',c.code); END $function$;

CREATE OR REPLACE FUNCTION public.guard_product_price()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ BEGIN
IF auth.uid() IS NOT NULL AND coalesce(public.admin_role(),'')<>'owner'
   AND (TG_OP='INSERT' OR NEW.price IS DISTINCT FROM OLD.price OR NEW.cost_price IS DISTINCT FROM OLD.cost_price) THEN
 IF NEW.price IS NULL OR NEW.price<=0 THEN RAISE EXCEPTION 'سعر المنتج يجب أن يكون أكبر من صفر'; END IF;
 IF NEW.cost_price IS NOT NULL AND NEW.price<NEW.cost_price THEN RAISE EXCEPTION 'لا يمكن أن يكون سعر البيع أقل من التكلفة'; END IF;
END IF;
RETURN NEW; END $function$;

DROP TRIGGER IF EXISTS guard_product_price ON public.products;
CREATE TRIGGER guard_product_price BEFORE INSERT OR UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.guard_product_price();