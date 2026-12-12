import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BulkPricingSection } from "@/store/admin/BulkPricingSection";
import { adjustSalePrice, pricePatch, priceValues, savePriceDrafts, validatePrices } from "@/store/admin/bulk-pricing";
import type { Product } from "@/store/types";

const state = vi.hoisted(() => ({ canEdit: true, save: vi.fn(), toast: vi.fn(), navigate: vi.fn() }));
vi.mock("@/store/admin/AccessContext", () => ({ useAdminEdit: () => state.canEdit }));
vi.mock("@/store/admin/bulk-pricing-db", () => ({ updateProductPrices: state.save }));
vi.mock("@tanstack/react-router", () => ({ getRouteApi: () => ({ useSearch: () => ({}), useNavigate: () => state.navigate }) }));
const product: Product = { id: "p1", name: "عطر أصلي", price: 100, costPrice: 60, oldPrice: 150, stock: 10, category: "a", brand: "AS", description: "وصف أصلي", notes: [], image: "", images: [], size: "", rating: 5, reviewsCount: 0, inStock: true, variants: [{ id: "v", type: "size", label: "50مل", price: 110, stock: 2, available: true }] };
vi.mock("@/store/context/ShopContext", () => ({ useShop: () => ({ products: [product], currencies: { items: [{ code: "SAR", label: "ريال سعودي", rate: 1, enabled: true }, { code: "YER", label: "ريال يمني", rate: 140, enabled: true }] }, currency: "YER", price: (n: number) => `${n} SAR`, showToast: state.toast }) }));
function open() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><BulkPricingSection /></QueryClientProvider>);
}
beforeEach(() => { state.canEdit = true; vi.clearAllMocks(); state.save.mockResolvedValue({ id: "p1", ok: true, message: "تم الحفظ" }); });
afterEach(cleanup);

describe("Independent bulk pricing", () => {
  it("generates only changed price fields, never inventory or imported descriptions/options", () => {
    expect(pricePatch({ original: product, values: { ...priceValues(product), price: 120 } })).toEqual({ price: 120 });
  });
  it("validates non-negative prices and original price not below selling price", () => {
    expect(validatePrices({ price: -1, cost_price: 0, old_price: null })).not.toBeNull();
    expect(validatePrices({ price: NaN, cost_price: 0, old_price: null })).not.toBeNull();
    expect(validatePrices({ price: 100, cost_price: 0, old_price: 99 })).not.toBeNull();
    expect(validatePrices({ price: 100, cost_price: 0, old_price: null })).toBeNull();
  });
  it("adjusts selected parent sale prices only, preserving costs, old prices and options", () => {
    const next = adjustSalePrice({ original: product, values: priceValues(product) }, -10);
    expect(next.values).toEqual({ price: 90, cost_price: 60, old_price: 150 });
    expect(next.original).toBe(product);
    expect(() => adjustSalePrice(next, -101)).toThrow();
  });
  it("reports partial failures and does not resubmit successful products within the batch", async () => {
    const save = vi.fn().mockResolvedValueOnce({ id: "p1", ok: true, message: "" }).mockRejectedValueOnce(new Error("offline"));
    const results = await savePriceDrafts([{ original: product, values: priceValues(product) }, { original: { ...product, id: "p2" }, values: priceValues(product) }], save);
    expect(results.map((result) => result.ok)).toEqual([true, false]);
    expect(save).toHaveBeenCalledTimes(2);
    await expect(savePriceDrafts(Array.from({ length: 51 }, () => ({ original: product, values: priceValues(product) })), save)).rejects.toThrow();
    expect(save).toHaveBeenCalledTimes(2);
  });
  it("changing currency does not change saved values; YER inputs convert to SAR, requiring preview", async () => {
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "تحديد عطر أصلي" }));
    expect(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" })).toHaveValue(14000);
    fireEvent.change(screen.getByLabelText("عملة إدخال الأسعار"), { target: { value: "SAR" } });
    expect(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" })).toHaveValue(100);
    expect(screen.getByRole("button", { name: "معاينة التعديلات" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("عملة إدخال الأسعار"), { target: { value: "YER" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" }), { target: { value: "16800" } });
    expect(state.save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "معاينة التعديلات" }));
    fireEvent.click(screen.getByRole("button", { name: "تأكيد حفظ الأسعار" }));
    await waitFor(() => expect(state.save).toHaveBeenCalledOnce());
    expect(state.save.mock.calls[0]?.[0].values).toEqual({ price: 120, cost_price: 60, old_price: 150 });
    await waitFor(() => expect(screen.getByRole("checkbox", { name: "تحديد عطر أصلي" })).not.toBeChecked());
  });
  it("keeps failed edits available for correction and retry", async () => {
    state.save.mockResolvedValueOnce({ id: "p1", ok: false, message: "تغير السعر؛ أعد المراجعة" });
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "تحديد عطر أصلي" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" }), { target: { value: "16800" } });
    fireEvent.click(screen.getByRole("button", { name: "معاينة التعديلات" }));
    fireEvent.click(screen.getByRole("button", { name: "تأكيد حفظ الأسعار" }));
    await waitFor(() => expect(screen.getByText("تغير السعر؛ أعد المراجعة")).toBeInTheDocument());
    expect(screen.getByRole("checkbox", { name: "تحديد عطر أصلي" })).toBeChecked();
    expect(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" })).toHaveValue(16800);
  });
  it("retains existing read-only restrictions and never permits selection or saving", () => {
    state.canEdit = false; open();
    expect(screen.getByRole("checkbox", { name: "تحديد عطر أصلي" })).toBeDisabled();
    expect(screen.getByRole("spinbutton", { name: "سعر البيع عطر أصلي" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "معاينة التعديلات" })).toBeDisabled();
    expect(state.save).not.toHaveBeenCalled();
  });
});
