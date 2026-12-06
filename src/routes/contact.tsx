import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/store/views/CustomerPages";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/contact")({
  head: ({ matches }) =>
    pageHead(
      "التواصل معنا",
      "التواصل مع الشامي ستور للعطور والتجميل وأوقات العمل",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  return <ContactPage />;
}
