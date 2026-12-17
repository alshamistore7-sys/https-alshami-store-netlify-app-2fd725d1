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
  const brandProducts = brand
    ? products.filter(
        (p) =>
          p.isActive !== false &&
          (p.brandId === brand.id || (!p.brandId && p.brand === brand.name)),
      )
    : [];
  return (
    <ProductsGrid
      title={brand?.name ?? "الماركة غير متوفرة"}
      kicker="الماركات"
      products={brandProducts}
      showCount
    />
  );
}
