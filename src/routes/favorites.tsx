import { createFileRoute } from "@tanstack/react-router";
import { FavoritesPage } from "@/store/views/FavoritesPage";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/favorites")({
  head: () => pageHead("المفضلة", "منتجاتك المحفوظة في دار العنبر"),
  component: Page,
});
function Page() {
  return <FavoritesPage />;
}
