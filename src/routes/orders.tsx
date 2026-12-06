import { createFileRoute } from "@tanstack/react-router";
import { MyOrdersPage } from "@/store/views/CustomerPages";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/orders")({
  head: ({ matches }) =>
    pageHead("طلباتي السابقة", "طلباتك السابقة وحالات التوصيل", false, profileFromMatches(matches)),
  component: Page,
});
function Page() {
  return <MyOrdersPage />;
}
