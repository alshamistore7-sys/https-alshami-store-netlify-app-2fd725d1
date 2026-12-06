import { createFileRoute } from "@tanstack/react-router";
import { CheckoutPage } from "@/store/views/CheckoutPage";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/checkout")({
  head: () => pageHead("إتمام الطلب", "بيانات التوصيل وتأكيد طلبك"),
  component: Page,
});
function Page() {
  return <CheckoutPage />;
}
