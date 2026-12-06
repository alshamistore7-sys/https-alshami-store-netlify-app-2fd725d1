import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/store/views/LoginPage";
import { pageHead } from "@/store/metadata";
export const Route = createFileRoute("/login")({
  head: () => pageHead("تسجيل الدخول", "دخول حساب دار العنبر أو إنشاء حساب جديد"),
  component: Page,
});
function Page() {
  const navigate = Route.useNavigate();
  return (
    <LoginPage
      onSuccess={() => {
        void navigate({ to: "/account" });
      }}
    />
  );
}
