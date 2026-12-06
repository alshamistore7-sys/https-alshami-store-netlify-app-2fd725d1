import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductPage } from "@/store/views/ProductPage";
import { useShop } from "@/store/context/ShopContext";
import { productQuery } from "@/store/lib/db";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/product/$productId")({
  loader: async ({ context, params }) => {
    const list = await context.queryClient.ensureQueryData(productQuery);
    const product = list.find((p) => p.id === params.productId);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData, matches }) => {
    const meta = pageHead(
      loaderData?.name ?? "المنتج",
      "تفاصيل المنتج وخيارات الحجم واللون في الشامي ستور للعطور والتجميل",
      false,
      profileFromMatches(matches),
    );
    const image = loaderData?.image;
    if (image?.startsWith("https://"))
      meta.meta.push(
        { property: "og:image", content: image },
        { name: "twitter:image", content: image },
      );
    return meta;
  },
  component: Page,
});
function Page() {
  const { productId } = Route.useParams();
  const { products } = useShop();
  const p = products.find((p) => p.id === productId);
  return p ? <ProductPage key={p.id} product={p} /> : null;
}
