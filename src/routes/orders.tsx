import { createFileRoute } from "@tanstack/react-router";
import { MyOrdersPage } from "@/store/views/CustomerPages";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/orders")({
  head: () => pageHead("طلباتي السابقة", "طلباتك السابقة وحالات التوصيل"),
  component: Page,
});
function Page() {
  return <MyOrdersPage />;
}
