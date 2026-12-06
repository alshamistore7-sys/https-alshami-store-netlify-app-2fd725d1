import { createFileRoute } from "@tanstack/react-router";
import { TrackOrderPage } from "@/store/views/TrackOrderPage";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/track")({
  head: () => pageHead("تتبع الطلبات", "تتبع حالة الطلب باستخدام رقمه والهاتف المسجل"),
  component: Page,
});
function Page() {
  return <TrackOrderPage />;
}
