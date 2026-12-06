import { createFileRoute } from "@tanstack/react-router";
import { FavoritesPage } from "@/store/views/FavoritesPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/favorites")({
  head: ({ matches }) =>
    pageHead(
      "المفضلة",
      "منتجاتك المحفوظة في الشامي ستور للعطور والتجميل",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  return <FavoritesPage />;
}
