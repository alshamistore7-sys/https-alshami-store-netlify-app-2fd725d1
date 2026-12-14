import { describe, expect, it } from "vitest";
import { searchProducts } from "@/store/lib/product-search";
import type { Product } from "@/store/types";

const product: Product = {
  id: "visible", name: "عطر الورد", description: "رائحة ناعمة", brand: "Original", brandId: "brand",
  category: "child", price: 10, rating: 5, reviewsCount: 0, image: "", images: [], notes: [], size: "",
  barcode: "123456", inStock: true, isActive: true,
};
const categories = [{ id: "parent", name: "العطور", parent_id: null }, { id: "child", name: "نسائية", parent_id: "parent" }];
const brands = [{ id: "brand", name: "ماركة الشامي" }];
const find = (query: string) => searchProducts([product], query, categories, brands).map((item) => item.id);

describe("Shared public product search", () => {
  it("searches product names", () => { expect(find("الورد")).toEqual(["visible"]); });
  it("searches descriptions", () => { expect(find("ناعمة")).toEqual(["visible"]); });
  it("searches actual brand names", () => { expect(find("الشامي")).toEqual(["visible"]); });
  it("searches primary and ancestor category names", () => { expect(find("العطور")).toEqual(["visible"]); expect(find("نسائية")).toEqual(["visible"]); });
  it("searches existing barcodes", () => { expect(find("123456")).toEqual(["visible"]); });
  it("never returns inactive products", () => { expect(searchProducts([{ ...product, isActive: false }], "الورد", categories, brands)).toEqual([]); });
  it("filters a main category including descendants and secondary assignments", () => {
    expect(searchProducts([product, { ...product, id: "secondary", category: "other", subcategoryId: "child" }, { ...product, id: "excluded", category: "other" }], "", categories, brands, { category: "parent" }).map((item) => item.id)).toEqual(["visible", "secondary"]);
  });
  it("filters by brand identifier", () => { expect(searchProducts([product], "", categories, brands, { brand: "other" })).toEqual([]); });
  it("keeps available products only when requested", () => { expect(searchProducts([product, { ...product, id: "unavailable", inStock: false }], "", categories, brands, { available: true }).map((item) => item.id)).toEqual(["visible"]); });
  it("uses the displayed currency for inclusive price limits", () => {
    expect(searchProducts([product], "", categories, brands, { min: "1400", max: "1400" }, 140)).toEqual([product]);
    expect(searchProducts([product], "", categories, brands, { max: "1399" }, 140)).toEqual([]);
  });
  it("matches all typed words and excludes nonmatches", () => { expect(find("الورد ناعمة")).toEqual(["visible"]); expect(find("الورد مفقود")).toEqual([]); });
  it("combines the selected filters with the typed search", () => { expect(searchProducts([product], "الورد", categories, brands, { brand: "brand", category: "parent", available: true, min: "11" })).toEqual([]); });
});