import type { Product } from "@/store/types";

export const INVENTORY_PAGE_SIZE = 24;
export const LOW_STOCK_THRESHOLD = 5;
export type StockFilter = "all" | "low" | "out" | "available";

export function inventoryQuantity(stock: number | undefined): number {
  return Number.isFinite(stock) ? Math.max(0, stock ?? 0) : 0;
}

export function inventoryStatus(stock: number | undefined): Exclude<StockFilter, "all"> {
  const quantity = inventoryQuantity(stock);
  return quantity === 0 ? "out" : quantity <= LOW_STOCK_THRESHOLD ? "low" : "available";
}

export function safeStockFilter(value: string | undefined): StockFilter {
  return value === "low" || value === "out" || value === "available" ? value : "all";
}

export function inventorySummary(products: readonly Product[]) {
  return products.reduce((result, product) => {
    const quantity = inventoryQuantity(product.stock);
    result.units += quantity;
    result.saleValue += quantity * product.price;
    result[inventoryStatus(product.stock)] += 1;
    return result;
  }, { units: 0, saleValue: 0, low: 0, out: 0, available: 0 });
}

export function filterInventory(products: readonly Product[], query: string, filter: StockFilter) {
  const term = query.trim().toLocaleLowerCase();
  return products.filter((product) =>
    (filter === "all" || inventoryStatus(product.stock) === filter) &&
    (!term || [product.name, product.sku, product.barcode].some((value) => value?.toLocaleLowerCase().includes(term))),
  );
}

const labels = { out: "نفد", low: "منخفض", available: "متوفر" };
function csvCell(value: string | number): string {
  const text = String(value);
  // Spreadsheet formulas must remain text, including imported product names.
  const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function inventoryCsv(products: readonly Product[]): string {
  const rows: (string | number)[][] = [["معرف المنتج", "اسم المنتج", "SKU", "الباركود", "النوع", "الخيار", "الكمية", "سعر البيع SAR", "حالة الكمية", "متاح للبيع"]];
  for (const product of products) {
    rows.push([product.id, product.name, product.sku ?? "", product.barcode ?? "", "منتج", "", inventoryQuantity(product.stock), product.price, labels[inventoryStatus(product.stock)], product.inStock ? "نعم" : "لا"]);
    for (const variant of product.variants ?? []) {
      rows.push([product.id, product.name, product.sku ?? "", product.barcode ?? "", variant.type === "size" ? "مقاس" : "لون", variant.label, inventoryQuantity(variant.stock), variant.price ?? product.price, labels[inventoryStatus(variant.stock)], variant.available ? "نعم" : "لا"]);
    }
  }
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}