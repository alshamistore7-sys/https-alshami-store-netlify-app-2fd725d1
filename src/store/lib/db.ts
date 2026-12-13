import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { seedProducts } from "@/store/data/catalog";
import type { Product, ProductVariant } from "@/store/types";
import { mediaSrc, storedMedia } from "@/store/lib/media-path";
import type { Database, Json } from "@/integrations/supabase/types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
function productFromRow(row: ProductRow): Product {
  const seed = seedProducts.find((p) => p.id === row.id);
  const images = Array.isArray(row.images)
    ? row.images.filter((x): x is string => typeof x === "string").map(mediaSrc)
    : [];
  return {
    id: row.id,
    name: row.name,
    brand: row.brand ?? "",
    brandId: row.brand_id ?? undefined,
    subcategoryId: row.subcategory_id ?? undefined,
    category: row.category as Product["category"],
    price: Number(row.price),
    oldPrice: row.old_price == null ? undefined : Number(row.old_price),
    costPrice: Number(row.cost_price ?? 0),
    stock: row.stock ?? 0,
    sku: row.sku ?? undefined,
    barcode: row.barcode ?? undefined,
    rating: Number(row.rating ?? seed?.rating ?? 5),
    reviewsCount: row.reviews_count ?? seed?.reviewsCount ?? 0,
    image: images[0] ?? seed?.image ?? "",
    images: images.length ? images : (seed?.images ?? []),
    description: row.description || seed?.description || "",
    notes: (row.notes as string[])?.length ? (row.notes as string[]) : (seed?.notes ?? []),
    size: row.size_label || seed?.size || "",
    ingredients: row.ingredients ?? "",
    usage: row.usage_instructions ?? "",
    inStock: row.in_stock ?? false,
    isNew: row.is_new ?? false,
    isBestSeller: row.is_best_seller ?? false,
    isFeatured: row.is_featured ?? false,
    isActive: row.is_active ?? true,
    variants: ((row.variants as unknown as ProductVariant[]) ?? []).map((v) => ({
      ...v,
      image: (v.image ? mediaSrc(v.image) : undefined) ?? seed?.variants?.find((s) => s.id === v.id)?.image,
    })),
  };
}

/** استعلام واجهة العملاء: يجلب فقط المنتجات النشطة (is_active = true) */
export async function dbFetchProducts(): Promise<Product[]> {
  const pageSize = 500;
  const products: Product[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    products.push(...data.map(productFromRow));
    if (data.length < pageSize) return products;
  }
}

export const productQuery = queryOptions({
  queryKey: ["products"],
  queryFn: dbFetchProducts,
  staleTime: 30_000,
});

/** استعلام لوحة الإدارة: يجلب كافة المنتجات (الظاهرة والمخفية معاً) */
export async function dbFetchAllProductsForAdmin(): Promise<Product[]> {
  const pageSize = 500;
  const products: Product[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    products.push(...data.map(productFromRow));
    if (data.length < pageSize) return products;
  }
}

export const adminProductsQuery = queryOptions({
  queryKey: ["admin-products"],
  queryFn: dbFetchAllProductsForAdmin,
  staleTime: 15_000,
});

export async function dbUpsertProduct(p: Product) {
  const { error } = await supabase.from("products").upsert({
    id: p.id,
    name: p.name,
    brand: p.brand,
    brand_id: p.brandId ?? null,
    subcategory_id: p.subcategoryId ?? null,
    category: p.category,
    price: p.price,
    cost_price: p.costPrice ?? 0,
    old_price: p.oldPrice ?? null,
    stock: p.stock ?? 99,
    sku: p.sku ?? null,
    barcode: p.barcode ?? null,
    images: p.images.map(storedMedia),
    notes: p.notes,
    variants: JSON.parse(JSON.stringify((p.variants ?? []).map((v) => ({ ...v, image: v.image ? storedMedia(v.image) : v.image })))) as NonNullable<Json>,
    size_label: p.size,
    ingredients: p.ingredients?.trim() || null,
    usage_instructions: p.usage?.trim() || null,
    description: p.description,
    in_stock: p.inStock,
    is_new: p.isNew ?? false,
    is_best_seller: p.isBestSeller ?? false,
    is_featured: p.isFeatured ?? false,
    is_active: p.isActive ?? true,
    rating: p.rating,
    reviews_count: p.reviewsCount,
  });
  return !error;
}

/** تبديل ظهور المنتج بنقرة واحدة (إخفاء / إظهار) دون حذف أي بيانات */
export async function dbToggleProductVisibility(id: string, nextActiveState: boolean) {
  const { error } = await supabase
    .from("products")
    .update({ is_active: nextActiveState })
    .eq("id", id);
  return !error;
}

export async function dbDeleteProduct(id: string) {
  return !(await supabase.from("products").update({ is_active: false }).eq("id", id)).error;
}

type RawOrder = Database["public"]["Tables"]["orders"]["Row"] & {
  order_items: Database["public"]["Tables"]["order_items"]["Row"][];
};
export type DbOrderRecord = Omit<RawOrder, "status" | "created_at"> & {
  status: string;
  created_at: string;
};
function normalizeOrder(o: RawOrder): DbOrderRecord {
  return { ...o, status: o.status ?? "pending", created_at: o.created_at ?? "" };
}
export async function dbFetchOrders(): Promise<DbOrderRecord[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return data.map(normalizeOrder);
}
export async function dbFetchMyOrders(userId: string): Promise<DbOrderRecord[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data.map(normalizeOrder);
}
export async function dbUpdateOrderStatus(id: string, status: string) {
  return !(
    await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
  ).error;
}
export async function dbFetchNotifications(userId?: string) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) throw error;
  return data;
}
export async function dbMarkNotificationRead(id: string) {
  await supabase.from("notifications").update({ is_read: true }).eq("id", id);
}
export async function dbFetchSettings(): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.from("app_settings").select("key,value").limit(100);
  if (error) throw error;
  return Object.fromEntries(data.map((r) => [r.key, r.value]));
}
export async function dbSaveSetting(key: string, value: unknown) {
  return !(
    await supabase
      .from("app_settings")
      .upsert({ key, value: JSON.parse(JSON.stringify(value)) as NonNullable<Json> })
  ).error;
}
export async function dbFetchCustomersCount() {
  const { count } = await supabase.from("customers").select("id", { count: "exact", head: true });
  return count ?? 0;
}

export const publicSettingsQuery = queryOptions({
  queryKey: ["store-settings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("app_settings")
      .select("key,value")
      .in("key", ["store_profile", "currencies", "currency", "rates", "contact"]);
    if (error) throw error;
    return Object.fromEntries(data.map((r) => [r.key, r.value])) as Record<string, unknown>;
  },
  staleTime: 30_000,
});
