import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ProductsGrid } from "@/store/views/ProductsGrid";
import { useShop } from "@/store/context/ShopContext";
import { pageHead, profileFromMatches } from "@/store/metadata";
import { searchProducts } from "@/store/lib/product-search";
export const Route = createFileRoute("/search")({
  validateSearch: z.object({
    q: z.string().default("").catch(""),
    category: z.string().optional(),
    brand: z.string().optional(),
    min: z.string().optional(),
    max: z.string().optional(),
    available: z.boolean().optional(),
    sort: z.string().default("default").catch("default"),
  }),
  head: ({ matches }) =>
    pageHead(
      "البحث في المنتجات",
      "ابحث في عطور الشامي ستور للعطور والتجميل ومستحضرات العناية",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const search = Route.useSearch();
  const { q } = search;
  const navigate = Route.useNavigate();
  const { products, catalog, currency, currencies } = useShop();
  const rate = currency === "SAR" ? 1 : currencies.items.find((item) => item.code === currency)?.rate ?? 1;
  const sort = search.sort === "price-asc" || search.sort === "price-desc" || search.sort === "rating" ? search.sort : "default";
  const hasFilters = Boolean(search.category || search.brand || search.min || search.max || search.available);
  const list = q.trim() || hasFilters ? searchProducts(products, q, catalog.categories, catalog.brands, {
    ...(search.category ? { category: search.category } : {}),
    ...(search.brand ? { brand: search.brand } : {}),
    ...(search.min ? { min: search.min } : {}),
    ...(search.max ? { max: search.max } : {}),
    ...(search.available ? { available: true } : {}),
  }, rate) : [];
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return (
    <ProductsGrid
      title={q ? "نتائج البحث عن: " + q : hasFilters ? "نتائج تصفية المنتجات" : "ابحث في المتجر"}
      kicker="نتائج البحث"
      products={list}
      sort={sort}
      onSortChange={(value) => { void navigate({ search: (previous) => ({ ...previous, sort: value }) }); }}
    />
  );
}
