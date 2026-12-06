import { describe, it, expect } from "vitest";
import { shippingCost } from "@/store/lib/rules";
import { effectivePrice } from "@/store/lib/variants";
import { seedProducts } from "@/store/data/catalog";
import { convertFromSar } from "@/store/lib/currency";
describe("Imported store pricing", () => {
  it("charges SAR 25 for a nonempty order below SAR 300", () => {
    expect(shippingCost(299)).toBe(25);
  });
  it("provides free shipping from SAR 300", () => {
    expect(shippingCost(300)).toBe(0);
    expect(shippingCost(420)).toBe(0);
  });
  it("does not charge shipping on an empty cart", () => {
    expect(shippingCost(0)).toBe(0);
  });
  it("prices royal amber 30 ml at SAR 220 instead of the base SAR 420", () => {
    const product = seedProducts.find((p) => p.id === "p-01");
    if (!product) throw new Error("Missing imported product");
    expect(effectivePrice(product, "v-1")).toBe(220);
    expect(effectivePrice(product)).toBe(420);
  });
  it("converts one Saudi riyal to 140 Yemeni riyals by default", () => {
    expect(convertFromSar(1, "YER")).toBe(140);
  });
  it("keeps the 30 ml price when a gold color is selected", () => {
    const product = seedProducts.find((p) => p.id === "p-01");
    if (!product) throw new Error("Missing product");
    expect(effectivePrice(product, "v-1|v-4")).toBe(220);
  });
});
