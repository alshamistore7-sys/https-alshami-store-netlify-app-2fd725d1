import { createFileRoute } from "@tanstack/react-router";
import { CartPage } from "@/store/views/CartPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/cart")({
  head: ({ matches }) =>
    pageHead(
      "سلة المشتريات",
      "مراجعة المنتجات والكميات وتكلفة الشحن",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const navigate = Route.useNavigate();
  return (
    <CartPage
      onCheckout={() => {
        void navigate({ to: "/checkout" });
      }}
    />
  );
}
