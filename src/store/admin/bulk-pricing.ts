import type { Product } from "@/store/types";

export const BULK_LIMIT = 50;
export const BULK_PAGE_SIZE = 24;
export const PRICE_FIELDS = ["price", "cost_price", "old_price"] as const;
export type PriceField = typeof PRICE_FIELDS[number];
export type PriceValues = { price: number; cost_price: number; old_price: number | null };
export type PricePatch = Partial<PriceValues>;
export type PriceDraft = { original: Product; values: PriceValues };
export type BulkResult = { id: string; ok: boolean; message: string };

export function priceValues(product: Product): PriceValues {
  return { price: product.price, cost_price: product.costPrice ?? 0, old_price: product.oldPrice ?? null };
}

export function pricePatch(draft: PriceDraft): PricePatch {
  const original = priceValues(draft.original);
  const patch: PricePatch = {};
  for (const field of PRICE_FIELDS) {
    const value = draft.values[field];
    if (value !== original[field]) {
      if (field === "old_price") patch.old_price = value;
      else if (value != null) patch[field] = value;
    }
  }
  return patch;
}

export function validatePrices(values: PriceValues): string | null {
  if (PRICE_FIELDS.some((field) => {
    const value = values[field];
    return value !== null && (!Number.isFinite(value) || value < 0);
  })) return "أدخل أسعاراً صحيحة غير سالبة";
  if (values.old_price !== null && values.old_price < values.price) return "السعر قبل الخصم لا يمكن أن يكون أقل من سعر البيع";
  return null;
}

export function adjustSalePrice(draft: PriceDraft, percent: number): PriceDraft {
  if (!Number.isFinite(percent) || percent < -100) throw new Error("نسبة غير صالحة");
  return { ...draft, values: { ...draft.values, price: Number((draft.values.price * (1 + percent / 100)).toFixed(6)) } };
}

export async function savePriceDrafts(drafts: PriceDraft[], save: (draft: PriceDraft) => Promise<BulkResult>): Promise<BulkResult[]> {
  if (!drafts.length || drafts.length > BULK_LIMIT) throw new Error("حدد من 1 إلى 50 منتجاً");
  if (drafts.some((draft) => validatePrices(draft.values))) throw new Error("راجع الأسعار قبل الحفظ");
  const results: BulkResult[] = [];
  for (const draft of drafts) {
    try { results.push(await save(draft)); }
    catch { results.push({ id: draft.original.id, ok: false, message: "تعذر الاتصال؛ احتفظنا بالتعديل للمراجعة والمحاولة مجدداً" }); }
  }
  return results;
}
