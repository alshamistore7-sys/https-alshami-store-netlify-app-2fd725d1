import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/store/views/CustomerPages";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/notifications")({
  head: () => pageHead("الإشعارات", "تحديثات طلباتك في دار العنبر"),
  component: Page,
});
function Page() {
  return <NotificationsPage />;
}
