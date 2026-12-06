import { createFileRoute } from "@tanstack/react-router";
import { useShop } from "@/store/context/ShopContext";
import { AdminDashboardPage, AdminLoginPage } from "@/store/views/AdminPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/admin")({
  head: ({ matches }) =>
    pageHead(
      "إدارة المتجر",
      "إدارة منتجات الشامي ستور للعطور والتجميل وطلباته وتقاريره",
      false,
      profileFromMatches(matches),
    ),
  component: Page,
});
function Page() {
  const { isAdmin, authReady } = useShop();
  if (!authReady) return <p className="py-16 text-center">جارٍ التحقق...</p>;
  return isAdmin ? <AdminDashboardPage /> : <AdminLoginPage onSuccess={() => {}} />;
}
