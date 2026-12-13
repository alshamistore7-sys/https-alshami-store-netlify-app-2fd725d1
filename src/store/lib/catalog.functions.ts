import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mediaSrc } from "./media-path";

/** Only public columns and approved content cross this boundary. */
export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("تعذر الاتصال بالمتجر");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [categories, brands, banners, reviews] = await Promise.all([
    db.from("categories").select("id,parent_id,name,description,image").eq("is_visible", true).order("sort_order").order("id").limit(1000),
    db.from("brands").select("id,name,image").eq("is_visible", true).order("sort_order").order("id").limit(1000),
    db.from("banners").select("id,title,subtitle,image,link,placement,starts_at,ends_at,is_visible").eq("is_visible", true).order("sort_order").limit(100),
    db.from("reviews").select("id,product_id,author_name,rating,comment,reply,created_at").eq("status", "approved").order("created_at", { ascending: false }).limit(1000),
  ]);
  for (const result of [categories, brands, banners, reviews]) if (result.error) throw new Error("تعذر تحميل محتوى المتجر");
  return { categories: (categories.data ?? []).map((c) => ({ ...c, image: c.image ? mediaSrc(c.image) : c.image })), brands: (brands.data ?? []).map((b) => ({ ...b, image: b.image ? mediaSrc(b.image) : b.image })), banners: banners.data ?? [], reviews: reviews.data ?? [] };
});