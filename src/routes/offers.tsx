import { createFileRoute } from "@tanstack/react-router";
import { OffersPage } from "@/store/views/OffersAccountPages";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/offers")({
  head: ({ matches }) =>
    pageHead(
      "العروض والخصومات",
      "أحدث عروض الشامي ستور للعطور والتجميل على العطور والعناية",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  return <OffersPage />;
}
