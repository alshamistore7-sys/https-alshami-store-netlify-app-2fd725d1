import type { Product } from "@/store/types";
import { categoryBranch } from "./catalog-rules";

export interface ProductFilters {
  category?: string;
  brand?: string;
  min?: string;
  max?: string;
  available?: boolean;
}

type SearchCategory = { id: string; name: string; parent_id: string | null };
type SearchBrand = { id: string; name: string };

function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").trim();
}

function amount(value?: string) {
  if (!value?.trim()) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

/** Both the live header and full search page use public products and the same rules. */
export function searchProducts(
  products: readonly Product[],
  query: string,
  categories: readonly SearchCategory[],
  brands: readonly SearchBrand[],
  filters: ProductFilters = {},
  currencyRate = 1,
) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const branch = filters.category ? categoryBranch(filters.category, [...categories]) : null;
  const min = amount(filters.min);
  const max = amount(filters.max);
  const rate = Number.isFinite(currencyRate) && currencyRate > 0 ? currencyRate : 1;
  const categoryBranches = categories.map((category) => ({ name: category.name, ids: categoryBranch(category.id, [...categories]) }));
  const brandNames = new Map(brands.map((brand) => [brand.id, brand.name]));
  return products.filter((product) => {
    if (product.isActive === false) return false;
    if (branch && !branch.has(product.category) && !branch.has(product.subcategoryId ?? "")) return false;
    if (filters.brand && product.brandId !== filters.brand) return false;
    if (filters.available && !product.inStock) return false;
    const displayedPrice = product.price * rate;
    if (min !== undefined && displayedPrice < min) return false;
    if (max !== undefined && displayedPrice > max) return false;
    const categoryNames = categoryBranches
      .filter((category) => category.ids.has(product.category) || category.ids.has(product.subcategoryId ?? ""))
      .map((category) => category.name);
    const text = normalize([
      product.name, product.description, product.brand,
      brandNames.get(product.brandId ?? "") ?? "",
      product.barcode ?? "", product.sku ?? "", ...(product.notes ?? []), ...categoryNames,
    ].join(" "));
    return terms.every((term) => text.includes(term));
  });
}