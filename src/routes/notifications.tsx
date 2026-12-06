import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/store/views/CustomerPages";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/notifications")({
  head: ({ matches }) =>
    pageHead(
      "الإشعارات",
      "تحديثات طلباتك في الشامي ستور للعطور والتجميل",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  return <NotificationsPage />;
}
