import { describe, it, expect } from "vitest";
import { currenciesSchema, normalizeSettings, displayBrand } from "@/store/lib/settings";
import { formatPriceIn } from "@/store/lib/currency";
describe("Editable store settings", () => {
  const base = normalizeSettings({}).currencies;
  it("supports adding a currency manually and using it as the main display currency", () => {
    const config = { defaultCode: "OMR", items: [...base.items, { code: "OMR", label: "ريال عماني", symbol: "ر.ع", rate: 0.1, enabled: true }] };
    expect(currenciesSchema.parse(config).defaultCode).toBe("OMR");
    expect(formatPriceIn(100, "OMR", { OMR: 0.1 }, config.items)).toBe("١٠ ر.ع");
  });
  it("uses edited exchange rates", () => {
    expect(formatPriceIn(2, "YER", { YER: 150 })).toBe("٣٠٠ ر.ي");
  });
  it("does not allow a disabled main currency", () => {
    expect(currenciesSchema.safeParse({ ...base, defaultCode: "YER", items: base.items.map(c => c.code === "YER" ? { ...c, enabled: false } : c) }).success).toBe(false);
  });
  it("retains the existing SAR accounting reference", () => {
    expect(currenciesSchema.safeParse({ ...base, items: base.items.map(c => c.code === "SAR" ? { ...c, rate: 2 } : c) }).success).toBe(false);
  });
  it("rejects duplicate currency codes and nonpositive rates", () => {
    expect(currenciesSchema.safeParse({ ...base, items: [...base.items, base.items[0]] }).success).toBe(false);
    expect(currenciesSchema.safeParse({ ...base, items: base.items.map(c => ({ ...c, rate: 0 })) }).success).toBe(false);
  });
  it("preserves unrelated product brands when store identity changes", () => {
    expect(displayBrand("نور سكين", "اسم معدل")).toBe("نور سكين");
  });
});
