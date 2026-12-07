import { createFileRoute } from "@tanstack/react-router";
import { useShop } from "@/store/context/ShopContext";
import { ProductsGrid } from "@/store/views/ProductsGrid";
import { pageHead, profileFromMatches } from "@/store/metadata";

export const Route = createFileRoute("/brand/$brandId")({
  head: ({ params, matches }) => pageHead("ماركة " + params.brandId, "منتجات الماركات في الشامي ستور للعطور والتجميل", false, profileFromMatches(matches)),
  component: Page,
});
function Page() {
  const { brandId } = Route.useParams();
  const { products, catalog } = useShop();
  const brand = catalog.brands.find((b) => b.id === brandId);
  return <ProductsGrid title={brand?.name ?? "الماركة"} kicker="الماركات" products={products.filter((p) => p.brandId === brandId || (!p.brandId && p.brand === brand?.name))} />;
}