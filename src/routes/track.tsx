import { createFileRoute } from "@tanstack/react-router";
import { TrackOrderPage } from "@/store/views/TrackOrderPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/track")({
  head: ({ matches }) =>
    pageHead(
      "تتبع الطلبات",
      "تتبع حالة الطلب باستخدام رقمه والهاتف المسجل",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  return <TrackOrderPage />;
}
