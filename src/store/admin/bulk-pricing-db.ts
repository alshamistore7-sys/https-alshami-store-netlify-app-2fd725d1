import { supabase } from "@/integrations/supabase/client";
import { PRICE_FIELDS, pricePatch, priceValues, validatePrices, type BulkResult, type PriceDraft } from "./bulk-pricing";

/** Narrow conditional updates never send stock, options, descriptions or historical orders. */
export async function updateProductPrices(draft: PriceDraft): Promise<BulkResult> {
  const id = draft.original.id;
  const invalid = validatePrices(draft.values);
  if (invalid) return { id, ok: false, message: invalid };
  const patch = pricePatch(draft);
  if (!Object.keys(patch).length) return { id, ok: true, message: "لا يوجد تغيير" };
  const { data: current, error: readError } = await supabase.from("products")
    .select("id,price,cost_price,old_price").eq("id", id).eq("is_active", true).maybeSingle();
  if (readError || !current) return { id, ok: false, message: "تعذر قراءة المنتج أو لم يعد متاحاً" };
  const original = priceValues(draft.original);
  const normalized = { price: Number(current.price), cost_price: Number(current.cost_price ?? 0), old_price: current.old_price === null ? null : Number(current.old_price) };
  let query = supabase.from("products").update(patch).eq("id", id).eq("is_active", true);
  for (const field of PRICE_FIELDS) {
    if (!(field in patch)) continue;
    if (normalized[field] !== original[field]) return { id, ok: false, message: "تغير السعر منذ فتح المحرر؛ حدّث المنتجات وأعد مراجعة هذا التعديل" };
    const previous = current[field];
    query = previous === null ? query.is(field, null) : query.eq(field, previous);
  }
  const { data, error } = await query.select("id");
  if (error) return { id, ok: false, message: "تعذر حفظ المنتج؛ راجع صلاحية تعديل المنتجات أو حاول مجدداً" };
  if (!data?.length) return { id, ok: false, message: "لم يُحفظ التعديل؛ تغير السعر أو صلاحية الوصول. حدّث المنتجات وأعد المراجعة" };
  return { id, ok: true, message: "تم الحفظ" };
}
