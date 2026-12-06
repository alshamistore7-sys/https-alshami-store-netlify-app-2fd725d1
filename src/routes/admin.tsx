import { createFileRoute } from "@tanstack/react-router";
import { useShop } from "@/store/context/ShopContext";
import { AdminDashboardPage, AdminLoginPage } from "@/store/views/AdminPage";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/admin")({
  head: () => pageHead("إدارة المتجر", "إدارة منتجات دار العنبر وطلباته وتقاريره"),
  component: Page,
});
function Page() {
  const { isAdmin, authReady } = useShop();
  if (!authReady) return <p className="py-16 text-center">جارٍ التحقق...</p>;
  return isAdmin ? <AdminDashboardPage /> : <AdminLoginPage onSuccess={() => {}} />;
}
