import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/store/views/CustomerPages";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/account")({
  head: ({ matches }) =>
    pageHead("حسابي", "بيانات حسابك وعناوين التوصيل", false, profileFromMatches(matches)),
  component: Page,
});
function Page() {
  return <AccountPage />;
}
