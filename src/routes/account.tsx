import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/store/views/CustomerPages";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/account")({
  head: () => pageHead("حسابي", "بيانات حسابك وعناوين التوصيل"),
  component: Page,
});
function Page() {
  return <AccountPage />;
}
