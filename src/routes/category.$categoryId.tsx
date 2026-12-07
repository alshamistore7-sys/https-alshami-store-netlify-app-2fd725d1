import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProductsGrid } from "@/store/views/ProductsGrid";
import { useShop } from "@/store/context/ShopContext";
import { categoryBranch } from "@/store/lib/catalog-rules";
import { Link } from "@/store/components/Link";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/category/$categoryId")({
  head: ({ params, matches }) =>
    pageHead(
      "قسم " + params.categoryId,
      "تسوّق منتجات الشامي ستور للعطور والتجميل حسب القسم",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const { categoryId } = Route.useParams();
  const { products, categories } = useShop();
  const [sort, setSort] = useState<"default" | "price-asc" | "price-desc" | "rating">("default");
  const branch = categoryBranch(categoryId, categories);
  const list = products.filter((p) => categoryId === "all" || branch.has(p.category) || branch.has(p.subcategoryId ?? ""));
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return (
    <><nav className="container-shop flex flex-wrap gap-4 pt-6" aria-label="الأقسام الفرعية">{categories.filter((c) => c.parent_id === categoryId).map((c) => <Link key={c.id} to={`/category/${c.id}`} className="font-bold text-primary">{c.name}</Link>)}</nav><ProductsGrid
      title={categories.find((c) => c.id === categoryId)?.name ?? "جميع المنتجات"}
      kicker="قسم المتجر"
      products={list}
      sort={sort}
      onSortChange={setSort}
    /></>
  );
}
