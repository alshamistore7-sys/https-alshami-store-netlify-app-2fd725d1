import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProductsGrid } from "@/store/views/ProductsGrid";
import { useShop } from "@/store/context/ShopContext";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>) => ({ q: typeof s["q"] === "string" ? s["q"] : "" }),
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
  const { q } = Route.useSearch();
  const { products } = useShop();
  const [sort, setSort] = useState<"default" | "price-asc" | "price-desc" | "rating">("default");
  const list = products.filter(
    (p) => q && [p.name, p.brand, p.description, ...p.notes].some((t) => t.includes(q)),
  );
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return (
    <ProductsGrid
      title={q ? "نتائج البحث عن: " + q : "ابحث في المتجر"}
      kicker="نتائج البحث"
      products={list}
      sort={sort}
      onSortChange={setSort}
    />
  );
}
