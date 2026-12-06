import { createFileRoute } from "@tanstack/react-router";
import { OffersPage } from "@/store/views/OffersAccountPages";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/offers")({
  head: () => pageHead("العروض والخصومات", "أحدث عروض دار العنبر على العطور والعناية"),
  component: Page,
});
function Page() {
  return <OffersPage />;
}
