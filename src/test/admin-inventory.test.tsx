import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/store/types";
import { InventorySection } from "@/store/admin/InventorySection";
import { filterInventory, inventoryCsv, inventoryStatus, inventorySummary } from "@/store/admin/inventory";

const state = vi.hoisted(() => ({ search: {} as { section?: string; q?: string; stock?: string; page?: number }, navigate: vi.fn(), refetch: vi.fn(), products: [] as Product[] }));
vi.mock("@tanstack/react-router", () => ({ getRouteApi: () => ({ useSearch: () => state.search, useNavigate: () => state.navigate }) }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ refetchQueries: state.refetch }) }));
vi.mock("@/store/context/ShopContext", () => ({ useShop: () => ({ products: state.products, price: (n: number) => `${n} SAR`, showToast: vi.fn() }) }));

function product(id: string, stock: number): Product {
  return { id, stock, name: `عطر ${id}`, sku: `SKU-${id}`, barcode: `BAR-${id}`, price: 10, category: "perfume", brand: "", description: "", image: "", images: [], notes: [], size: "", rating: 0, reviewsCount: 0, inStock: true };
}
afterEach(() => { cleanup(); state.search = {}; vi.clearAllMocks(); });

describe("Independent Alshami inventory reporting", () => {
  it("classifies zero, low and available quantities at the source threshold", () => {
    expect([0, 1, 5, 6].map(inventoryStatus)).toEqual(["out", "low", "low", "available"]);
  });
  it("does not add independent option stock or prices to parent totals", () => {
    const parent = { ...product("1", 10), variants: [{ id: "v", type: "size" as const, label: "50مل", price: 25, stock: 7, available: true }] };
    expect(inventorySummary([parent])).toEqual({ units: 10, saleValue: 100, out: 0, low: 0, available: 1 });
  });
  it("combines status with name, SKU or barcode searches", () => {
    const products = [product("1", 0), product("2", 5), product("3", 10)];
    expect(filterInventory(products, " SKU-2 ", "low").map((p) => p.id)).toEqual(["2"]);
    expect(filterInventory(products, "BAR-1", "available")).toEqual([]);
    expect(filterInventory(products, "عطر", "all")).toHaveLength(3);
  });
  it("exports parent and option quantities separately with SAR prices and neutralizes formulas", () => {
    const parent = { ...product("1", 10), name: '=HYPERLINK("unsafe")', variants: [{ id: "v", type: "size" as const, label: "50مل", stock: 7, price: 25, available: false }] };
    const csv = inventoryCsv([parent]);
    expect(csv).toContain('"\'=HYPERLINK(""unsafe"")"');
    expect(csv).toContain('"منتج","","10","10"');
    expect(csv).toContain('"مقاس","50مل","7","25","متوفر","لا"');
    expect(csv.split("\r\n")).toHaveLength(3);
  });
  it("renders only 24 products per page and clamps invalid page values", () => {
    state.products = Array.from({ length: 25 }, (_, i) => product(String(i), 10));
    const view = render(<InventorySection />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(24);
    fireEvent.click(screen.getByRole("button", { name: "الصفحة التالية" }));
    const update = state.navigate.mock.calls[0]?.[0].search;
    expect(update({ section: "inventory", q: "عطر" })).toEqual({ section: "inventory", q: "عطر", page: 2 });
    state.search = { section: "inventory", page: 999 };
    view.rerender(<InventorySection />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "الصفحة التالية" })).toBeDisabled();
  });
  it("keeps inventory URL filters and resets paging on a search change", () => {
    state.products = [product("1", 5)];
    state.search = { section: "inventory", stock: "low", page: 4 };
    render(<InventorySection />);
    fireEvent.change(screen.getByLabelText("بحث المخزون"), { target: { value: "SKU-1" } });
    expect(state.navigate.mock.calls[0]?.[0].search(state.search)).toEqual({ section: "inventory", stock: "low", page: 1, q: "SKU-1" });
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });
});