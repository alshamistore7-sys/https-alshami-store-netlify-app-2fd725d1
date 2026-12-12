import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateProductPrices } from "@/store/admin/bulk-pricing-db";
import type { Product } from "@/store/types";
const state = vi.hoisted(() => ({ current: { id: "p", price: 100, cost_price: null, old_price: null }, result: { data: [{ id: "p" }], error: null as unknown }, update: vi.fn(), eq: vi.fn(), is: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => {
  const read = { select: () => read, eq: () => read, maybeSingle: async () => ({ data: state.current, error: null }) };
  const write = { eq: (...args: unknown[]) => { state.eq(...args); return write; }, is: (...args: unknown[]) => { state.is(...args); return write; }, select: async () => state.result };
  return { ...read, update: (patch: unknown) => { state.update(patch); return write; } };
} } }));
const product: Product = { id: "p", name: "AS", price: 100, category: "a", brand: "", description: "وصف", notes: [], images: [], image: "", size: "", stock: 7, rating: 0, reviewsCount: 0, inStock: true };
beforeEach(() => { vi.clearAllMocks(); state.current = { id: "p", price: 100, cost_price: null, old_price: null }; state.result = { data: [{ id: "p" }], error: null }; });
describe("Bulk price conditional persistence", () => {
  it("writes only changed prices and compares old values in the update itself", async () => {
    expect(await updateProductPrices({ original: product, values: { price: 110, cost_price: 0, old_price: null } })).toMatchObject({ ok: true });
    expect(state.update).toHaveBeenCalledWith({ price: 110 });
    expect(state.eq).toHaveBeenCalledWith("price", 100);
    expect(state.eq).toHaveBeenCalledWith("is_active", true);
  });
  it("does not overwrite a price changed by another editor", async () => {
    state.current.price = 105;
    expect(await updateProductPrices({ original: product, values: { price: 110, cost_price: 0, old_price: null } })).toMatchObject({ ok: false });
    expect(state.eq).not.toHaveBeenCalledWith("price", 100);
  });
  it("handles NULL costs and original price using IS NULL, not equality to zero", async () => {
    await updateProductPrices({ original: product, values: { price: 100, cost_price: 60, old_price: 150 } });
    expect(state.update).toHaveBeenCalledWith({ cost_price: 60, old_price: 150 });
    expect(state.is).toHaveBeenCalledWith("cost_price", null);
    expect(state.is).toHaveBeenCalledWith("old_price", null);
  });
  it("does not claim success when a concurrent change or policy allows no updated row", async () => {
    state.result.data = [];
    expect(await updateProductPrices({ original: product, values: { price: 110, cost_price: 0, old_price: null } })).toMatchObject({ ok: false });
  });
});
