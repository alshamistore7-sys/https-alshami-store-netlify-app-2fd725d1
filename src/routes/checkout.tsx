import { createFileRoute } from "@tanstack/react-router";
import { CheckoutPage } from "@/store/views/CheckoutPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/checkout")({
  head: ({ matches }) =>
    pageHead("إتمام الطلب", "بيانات التوصيل وتأكيد طلبك", false, profileFromMatches(matches)),
  component: Page,
});
function Page() {
  return <CheckoutPage />;
}
