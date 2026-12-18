import { z } from "zod";
import type { Product } from "@/store/types";

export const advisorInput = z.object({
  needs: z.string().trim().min(5, "صف احتياجك بخمس حروف على الأقل").max(800),
  currency: z.string().regex(/^[A-Z]{3}$/),
  budget: z.number().finite().positive().max(1e9).nullable(),
});
export type AdvisorInput = z.infer<typeof advisorInput>;
export interface AdvisorItem { product: Product; reason: string; budgetPrice: number }
export interface AdvisorResult { items: AdvisorItem[]; summary: string; totalSar: number; error: string | null; currency: string }

/** Reserve the highest available size price so selecting options cannot exceed the quoted budget. */
export function recommendationPrice(product: Product): number | null {
  if (product.isActive === false || !product.inStock || (product.stock ?? 0) < 1 || !Number.isFinite(product.price) || product.price < 0) return null;
  const variants = product.variants ?? [];
  for (const type of ["size", "color"] as const) {
    if (variants.some((v) => v.type === type) && !variants.some((v) => v.type === type && v.available && v.stock > 0)) return null;
  }
  return Math.max(product.price, ...variants.filter((v) => v.type === "size" && v.available && v.stock > 0).map((v) => v.price ?? product.price));
}
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (!a.length || a.length !== b.length) throw new Error("تعذر مقارنة المنتجات");
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? 0, y = b[i] ?? 0;
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error("تعذر مقارنة المنتجات");
    dot += x * y; aa += x * x; bb += y * y;
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}
export function verifiedBundle(choices: { id: string; reason: string }[], products: Product[], budgetSar: number | null): AdvisorItem[] {
  const seen = new Set<string>();
  const items: AdvisorItem[] = [];
  let total = 0;
  for (const choice of choices) {
    if (seen.has(choice.id)) continue;
    seen.add(choice.id);
    const product = products.find((p) => p.id === choice.id);
    if (!product) continue;
    const cost = recommendationPrice(product);
    if (cost === null || (budgetSar !== null && total + cost > budgetSar + 1e-8)) continue;
    items.push({ product, reason: choice.reason, budgetPrice: cost });
    total += cost;
    if (items.length === 4) break;
  }
  return items;
}
