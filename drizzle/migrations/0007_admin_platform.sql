ALTER TABLE public.user_roles DROP CONSTRAINT user_roles_role_check;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_role_check CHECK (role IN ('owner','admin','staff','viewer'));

CREATE TABLE public.staff_permissions(user_id uuid NOT NULL, section text NOT NULL, can_edit boolean NOT NULL DEFAULT false, PRIMARY KEY(user_id, section));
GRANT SELECT ON public.staff_permissions TO authenticated; GRANT ALL ON public.staff_permissions TO service_role;
ALTER TABLE public.staff_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_perms ON public.staff_permissions FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.is_admin()));

CREATE OR REPLACE FUNCTION public.admin_role() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT role FROM public.user_roles WHERE user_id=auth.uid() ORDER BY array_position(ARRAY['owner','admin','staff','viewer'],role) LIMIT 1 $$;
CREATE OR REPLACE FUNCTION public.can_edit(section text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE public.admin_role() WHEN 'owner' THEN true WHEN 'admin' THEN section<>'users' WHEN 'staff' THEN EXISTS(SELECT 1 FROM public.staff_permissions p WHERE p.user_id=auth.uid() AND p.section=can_edit.section AND p.can_edit) ELSE false END $$;
CREATE OR REPLACE FUNCTION public.can_view(section text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE public.admin_role() WHEN 'owner' THEN true WHEN 'admin' THEN true WHEN 'viewer' THEN section<>'users' WHEN 'staff' THEN EXISTS(SELECT 1 FROM public.staff_permissions p WHERE p.user_id=auth.uid() AND p.section=can_view.section) ELSE false END $$;
REVOKE EXECUTE ON FUNCTION public.can_edit(text), public.can_view(text), public.admin_role() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.can_edit(text), public.can_view(text), public.admin_role() TO authenticated, service_role;

-- main owner, assigned by the database only after verified email
CREATE OR REPLACE FUNCTION public.assign_main_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF lower(NEW.email)='alshamistore7@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
 DELETE FROM public.user_roles WHERE user_id=NEW.id AND role<>'owner';
 INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'owner') ON CONFLICT DO NOTHING; END IF; RETURN NEW; END $$;
CREATE TRIGGER assign_main_owner AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_main_owner();
INSERT INTO public.user_roles(user_id,role) SELECT id,'owner' FROM auth.users WHERE lower(email)='alshamistore7@gmail.com' AND email_confirmed_at IS NOT NULL ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.admin_list_team() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF NOT public.can_view('users') THEN RAISE EXCEPTION 'غير مصرح'; END IF;
RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('user_id',r.user_id,'email',u.email,'role',r.role,'permissions',(SELECT coalesce(jsonb_agg(jsonb_build_object('section',p.section,'can_edit',p.can_edit)),'[]') FROM public.staff_permissions p WHERE p.user_id=r.user_id))) FROM public.user_roles r JOIN auth.users u ON u.id=r.user_id),'[]'); END $$;
CREATE OR REPLACE FUNCTION public.admin_set_member(member_email text, new_role text, perms jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE target uuid; BEGIN
 IF public.admin_role() IS DISTINCT FROM 'owner' THEN RAISE EXCEPTION 'إدارة الفريق للمدير العام فقط'; END IF;
 SELECT id INTO target FROM auth.users WHERE lower(email)=lower(trim(member_email)) AND email_confirmed_at IS NOT NULL;
 IF target IS NULL THEN RAISE EXCEPTION 'لا يوجد حساب مؤكد بهذا البريد'; END IF;
 IF lower(trim(member_email))='alshamistore7@gmail.com' THEN RAISE EXCEPTION 'لا يمكن تغيير المدير العام الرئيسي'; END IF;
 IF target=auth.uid() THEN RAISE EXCEPTION 'لا يمكنك تغيير صلاحيتك'; END IF;
 DELETE FROM public.user_roles WHERE user_id=target; DELETE FROM public.staff_permissions WHERE user_id=target;
 IF new_role IN ('owner','admin','staff','viewer') THEN INSERT INTO public.user_roles VALUES(target,new_role); END IF;
 IF new_role='staff' THEN INSERT INTO public.staff_permissions(user_id,section,can_edit) SELECT target,x->>'section',coalesce((x->>'can_edit')::boolean,false) FROM jsonb_array_elements(coalesce(perms,'[]')) x WHERE x->>'section' IN ('products','catalog','orders','marketing','reviews','delivery','payments','settings','customers'); END IF;
 INSERT INTO public.audit_logs(actor_id,table_name,action,row_id,new_data) VALUES(auth.uid(),'user_roles','role',target::text,jsonb_build_object('role',new_role,'perms',perms));
END $$;

CREATE TABLE public.audit_logs(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id uuid, table_name text NOT NULL, action text NOT NULL, row_id text, old_data jsonb, new_data jsonb, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.audit_logs TO authenticated; GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_audit ON public.audit_logs FOR SELECT TO authenticated USING ((select public.can_view('users')));
CREATE INDEX audit_logs_created_idx ON public.audit_logs(created_at desc);
REVOKE EXECUTE ON FUNCTION public.admin_list_team(), public.admin_set_member(text,text,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_team(), public.admin_set_member(text,text,jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.audit_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF auth.uid() IS NULL OR NOT public.is_admin() THEN RETURN coalesce(NEW,OLD); END IF;
INSERT INTO public.audit_logs(actor_id,table_name,action,row_id,old_data,new_data) VALUES(auth.uid(),TG_TABLE_NAME,lower(TG_OP),coalesce(to_jsonb(NEW)->>'id',to_jsonb(OLD)->>'id',to_jsonb(NEW)->>'key'),CASE WHEN TG_OP<>'INSERT' THEN to_jsonb(OLD) END,CASE WHEN TG_OP<>'DELETE' THEN to_jsonb(NEW) END);
RETURN coalesce(NEW,OLD); END $$;

-- catalog
CREATE TABLE public.categories(id text PRIMARY KEY DEFAULT gen_random_uuid()::text, parent_id text REFERENCES public.categories(id) ON DELETE SET NULL, name text NOT NULL, description text DEFAULT '', image text, sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.brands(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, image text, sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.product_options(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK(kind IN ('color','size')), label text NOT NULL, color_hex text, sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.banners(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, subtitle text DEFAULT '', image text, link text DEFAULT '/offers', placement text NOT NULL DEFAULT 'home', starts_at timestamptz, ends_at timestamptz, sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.delivery_zones(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), parent_id uuid REFERENCES public.delivery_zones(id) ON DELETE CASCADE, level text NOT NULL CHECK(level IN ('governorate','district','area','neighborhood')), name text NOT NULL, fee numeric CHECK(fee IS NULL OR fee>=0), eta text DEFAULT '', sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE INDEX delivery_zones_parent_idx ON public.delivery_zones(parent_id);
CREATE INDEX categories_parent_idx ON public.categories(parent_id);
CREATE TABLE public.payment_methods(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, description text DEFAULT '', logo text, instructions text DEFAULT '', account_details text DEFAULT '', kind text NOT NULL DEFAULT 'manual' CHECK(kind IN ('cod','manual')), sort_order int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.coupons(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, title text DEFAULT '', discount_type text NOT NULL DEFAULT 'percent' CHECK(discount_type IN ('percent','fixed')), value numeric NOT NULL CHECK(value>0), min_subtotal numeric NOT NULL DEFAULT 0, product_ids text[] NOT NULL DEFAULT '{}', category_ids text[] NOT NULL DEFAULT '{}', starts_at timestamptz, ends_at timestamptz, max_uses int, used_count int NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now());
CREATE TABLE public.reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id text REFERENCES public.products(id) ON DELETE CASCADE, user_id uuid, author_name text NOT NULL, rating int NOT NULL CHECK(rating BETWEEN 1 AND 5), comment text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','hidden')), reply text, created_at timestamptz DEFAULT now());
CREATE INDEX reviews_product_idx ON public.reviews(product_id, created_at desc);
CREATE INDEX reviews_user_idx ON public.reviews(user_id);
CREATE TABLE public.order_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE, status text NOT NULL, note text, actor_id uuid, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX order_events_order_idx ON public.order_events(order_id, created_at);

ALTER TABLE public.products ADD COLUMN is_recommended boolean NOT NULL DEFAULT false, ADD COLUMN brand_id uuid, ADD COLUMN subcategory_id text;
ALTER TABLE public.orders ADD COLUMN zone_id uuid, ADD COLUMN zone_path text, ADD COLUMN payment_method_id uuid, ADD COLUMN payment_label text, ADD COLUMN coupon_code text, ADD COLUMN discount numeric NOT NULL DEFAULT 0;

GRANT SELECT ON public.categories, public.brands, public.product_options, public.banners, public.delivery_zones, public.payment_methods TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories, public.brands, public.product_options, public.banners, public.delivery_zones, public.payment_methods, public.coupons TO authenticated;
GRANT SELECT ON public.coupons TO authenticated;
GRANT SELECT ON public.reviews TO anon; GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT SELECT, INSERT ON public.order_events TO authenticated;
GRANT ALL ON public.categories, public.brands, public.product_options, public.banners, public.delivery_zones, public.payment_methods, public.coupons, public.reviews, public.order_events TO service_role;

DO $$ DECLARE t text; s text; BEGIN
FOR t,s IN SELECT * FROM (VALUES('categories','catalog'),('brands','catalog'),('product_options','catalog'),('banners','marketing'),('delivery_zones','delivery'),('payment_methods','payments')) v(t,s) LOOP
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('CREATE POLICY public_read ON public.%I FOR SELECT TO anon USING (is_visible)',t);
 EXECUTE format('CREATE POLICY auth_read ON public.%I FOR SELECT TO authenticated USING (is_visible OR (select public.is_admin()))',t);
 EXECUTE format('CREATE POLICY staff_insert ON public.%I FOR INSERT TO authenticated WITH CHECK ((select public.can_edit(%L)))',t,s);
 EXECUTE format('CREATE POLICY staff_update ON public.%I FOR UPDATE TO authenticated USING ((select public.can_edit(%L))) WITH CHECK ((select public.can_edit(%L)))',t,s,s);
 EXECUTE format('CREATE POLICY staff_delete ON public.%I FOR DELETE TO authenticated USING ((select public.can_edit(%L)))',t,s);
END LOOP;
FOR t IN SELECT unnest(ARRAY['categories','brands','product_options','banners','delivery_zones','payment_methods','coupons','reviews','products','orders','app_settings']) LOOP
 EXECUTE format('CREATE TRIGGER audit_%s AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.audit_change()',t,t);
END LOOP; END $$;

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY coupons_read ON public.coupons FOR SELECT TO authenticated USING ((select public.can_view('marketing')));
CREATE POLICY coupons_insert ON public.coupons FOR INSERT TO authenticated WITH CHECK ((select public.can_edit('marketing')));
CREATE POLICY coupons_update ON public.coupons FOR UPDATE TO authenticated USING ((select public.can_edit('marketing'))) WITH CHECK ((select public.can_edit('marketing')));
CREATE POLICY coupons_delete ON public.coupons FOR DELETE TO authenticated USING ((select public.can_edit('marketing')));

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY reviews_anon ON public.reviews FOR SELECT TO anon USING (status='approved');
CREATE POLICY reviews_read ON public.reviews FOR SELECT TO authenticated USING (status='approved' OR user_id=(select auth.uid()) OR (select public.can_view('reviews')));
CREATE POLICY reviews_insert ON public.reviews FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND status='pending' AND reply IS NULL);
CREATE POLICY reviews_update ON public.reviews FOR UPDATE TO authenticated USING ((select public.can_edit('reviews'))) WITH CHECK ((select public.can_edit('reviews')));
CREATE POLICY reviews_delete ON public.reviews FOR DELETE TO authenticated USING ((select public.can_edit('reviews')));

ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY events_read ON public.order_events FOR SELECT TO authenticated USING (order_id IN (SELECT id FROM public.orders));
CREATE POLICY events_insert ON public.order_events FOR INSERT TO authenticated WITH CHECK ((select public.can_edit('orders')) AND actor_id=(select auth.uid()));

-- tighten existing write policies to per-section permissions (viewer cannot write)
DROP POLICY insert_products ON public.products; DROP POLICY update_products ON public.products; DROP POLICY delete_products ON public.products;
CREATE POLICY insert_products ON public.products FOR INSERT TO authenticated WITH CHECK ((select public.can_edit('products')));
CREATE POLICY update_products ON public.products FOR UPDATE TO authenticated USING ((select public.can_edit('products'))) WITH CHECK ((select public.can_edit('products')));
CREATE POLICY delete_products ON public.products FOR DELETE TO authenticated USING ((select public.can_edit('products')));
DROP POLICY update_orders ON public.orders; DROP POLICY delete_orders ON public.orders; DROP POLICY own_orders ON public.orders;
CREATE POLICY own_orders ON public.orders FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.can_view('orders')));
CREATE POLICY update_orders ON public.orders FOR UPDATE TO authenticated USING ((select public.can_edit('orders'))) WITH CHECK ((select public.can_edit('orders')));
CREATE POLICY delete_orders ON public.orders FOR DELETE TO authenticated USING ((select public.can_edit('orders')));
DROP POLICY insert_settings ON public.app_settings; DROP POLICY update_settings ON public.app_settings;
CREATE POLICY insert_settings ON public.app_settings FOR INSERT TO authenticated WITH CHECK ((select public.can_edit('settings')));
CREATE POLICY update_settings ON public.app_settings FOR UPDATE TO authenticated USING ((select public.can_edit('settings'))) WITH CHECK ((select public.can_edit('settings')));
DROP POLICY own_customer ON public.customers;
CREATE POLICY own_customer ON public.customers FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.can_view('customers')));

CREATE OR REPLACE FUNCTION public.log_order_status() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN INSERT INTO public.order_events(order_id,status,actor_id) VALUES(NEW.id,coalesce(NEW.status,'pending'),auth.uid()); END IF; RETURN NEW; END $$;
CREATE TRIGGER log_order_status AFTER INSERT OR UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION public.log_order_status();

-- seed starting data
INSERT INTO public.categories(id,name,sort_order) VALUES('women-perfumes','عطور نسائية',1),('men-perfumes','عطور رجالية',2),('makeup','مكياج',3),('skincare','العناية بالبشرة',4),('haircare','العناية بالشعر',5) ON CONFLICT DO NOTHING;
INSERT INTO public.payment_methods(name,description,kind,sort_order) VALUES('الدفع عند الاستلام','ادفع نقداً عند وصول طلبك','cod',0);
INSERT INTO public.product_options(kind,label,color_hex,sort_order) VALUES('size','30 مل',NULL,1),('size','50 مل',NULL,2),('size','100 مل',NULL,3),('color','أحمر','#b3263a',1),('color','وردي','#e48aa4',2),('color','نود','#d8b49a',3);
WITH g AS (INSERT INTO public.delivery_zones(level,name,fee,eta,sort_order) SELECT 'governorate',n,NULL,'2-4 أيام',o FROM unnest(ARRAY['أمانة العاصمة','صنعاء','عدن','تعز','الحديدة','إب','ذمار','حضرموت','المكلا','مأرب','البيضاء','حجة','صعدة','عمران','المحويت','ريمة','الضالع','لحج','أبين','شبوة','المهرة','الجوف','سقطرى']) WITH ORDINALITY t(n,o) RETURNING id) SELECT count(*) FROM g;
DELETE FROM public.delivery_zones WHERE name='المكلا' AND level='governorate';