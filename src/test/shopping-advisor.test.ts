import { describe, expect, it } from "vitest";
import { advisorInput, cosineSimilarity, recommendationPrice, verifiedBundle } from "@/lib/advisor";
import type { Product } from "@/store/types";
const product: Product = { id: "real", name: "مرطب", brand: "AS", category: "skin", price: 100, stock: 3, inStock: true, isActive: true, image: "", images: [], notes: [], description: "", size: "", rating: 0, reviewsCount: 0 };
describe("Shopping advisor rules", () => {
  it("accepts optional budget but rejects invalid descriptions and nonpositive budgets", () => {
    expect(advisorInput.safeParse({ needs: "احتاج مرطباً للبشرة", currency: "YER", budget: null }).success).toBe(true);
    expect(advisorInput.safeParse({ needs: "a", currency: "YER", budget: 1 }).success).toBe(false);
    expect(advisorInput.safeParse({ needs: "احتاج مرطباً للبشرة", currency: "YER", budget: 0 }).success).toBe(false);
  });
  it("never recommends hidden or out-of-stock products", () => {
    expect(recommendationPrice({ ...product, isActive: false })).toBeNull();
    expect(recommendationPrice({ ...product, inStock: false })).toBeNull();
    expect(recommendationPrice({ ...product, stock: 0 })).toBeNull();
  });
  it("rejects a product if any required option type has no available stock", () => {
    expect(recommendationPrice({ ...product, variants: [{ id: "s", type: "size", label: "صغير", stock: 0, available: true }] })).toBeNull();
  });
  it("budgets for available option prices without adding variant stock to parent", () => {
    expect(recommendationPrice({ ...product, variants: [{ id: "s", type: "size", label: "كبير", stock: 2, available: true, price: 150 }] })).toBe(150);
    expect(recommendationPrice({ ...product, stock: 0, variants: [{ id: "s", type: "size", label: "كبير", stock: 2, available: true }] })).toBeNull();
  });
  it("intersects model IDs with real products and removes duplicates", () => {
    expect(verifiedBundle([{ id: "invented", reason: "x" }, { id: "real", reason: "ترطيب" }, { id: "real", reason: "x" }], [product], null).map((i) => i.product.id)).toEqual(["real"]);
  });
  it("keeps the total within a Yemeni budget converted using the configured SAR rate", () => {
    const second = { ...product, id: "second", price: 40 };
    const items = verifiedBundle([{ id: "real", reason: "a" }, { id: "second", reason: "b" }], [product, second], 14000 / 140);
    expect(items.map((i) => i.product.id)).toEqual(["real"]);
    expect(items.reduce((sum, i) => sum + i.budgetPrice, 0) * 140).toBe(14000);
  });
  it("rejects an option combination that exceeds the budget", () => {
    const withOptions = { ...product, variants: [{ id: "s", type: "size" as const, label: "كبير", stock: 1, available: true, price: 150 }] };
    expect(verifiedBundle([{ id: "real", reason: "a" }], [withOptions], 100)).toEqual([]);
  });
  it("uses semantic vector similarity and rejects dimension mismatches", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBe(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(() => cosineSimilarity([1], [1, 0])).toThrow();
  });
});
