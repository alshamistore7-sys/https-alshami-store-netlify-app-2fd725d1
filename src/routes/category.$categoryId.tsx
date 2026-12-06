import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProductsGrid } from "@/store/views/ProductsGrid";
import { useShop } from "@/store/context/ShopContext";
import { categories } from "@/store/data/catalog";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/category/$categoryId")({
  head: ({ params, matches }) =>
    pageHead(
      categories.find((c) => c.id === params.categoryId)?.name ?? "جميع المنتجات",
      "تسوّق منتجات الشامي ستور للعطور والتجميل حسب القسم",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const { categoryId } = Route.useParams();
  const { products } = useShop();
  const [sort, setSort] = useState<"default" | "price-asc" | "price-desc" | "rating">("default");
  const list = products.filter((p) => categoryId === "all" || p.category === categoryId);
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return (
    <ProductsGrid
      title={categories.find((c) => c.id === categoryId)?.name ?? "جميع المنتجات"}
      kicker="قسم المتجر"
      products={list}
      sort={sort}
      onSortChange={setSort}
    />
  );
}
