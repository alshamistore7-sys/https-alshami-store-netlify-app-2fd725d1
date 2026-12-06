import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/store/views/PolicyPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
const titles: Record<string, string> = {
  privacy: "سياسة الخصوصية",
  shipping: "سياسة الشحن والتوصيل",
  returns: "سياسة الاستبدال والإرجاع",
  terms: "الشروط والأحكام",
};
export const Route = createFileRoute("/policy/$policyId")({
  head: ({ params, matches }) =>
    pageHead(
      titles[params.policyId] ?? "سياسات المتجر",
      "سياسات الشامي ستور للعطور والتجميل وحقوق العملاء",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const { policyId } = Route.useParams();
  return <PolicyPage policyId={policyId} />;
}
