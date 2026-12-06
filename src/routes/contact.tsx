import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/store/views/CustomerPages";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/contact")({
  head: () => pageHead("التواصل معنا", "التواصل مع دار العنبر وأوقات العمل"),
  component: Page,
});
function Page() {
  return <ContactPage />;
}
