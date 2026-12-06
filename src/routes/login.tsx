import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/store/views/LoginPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/login")({
  head: ({ matches }) =>
    pageHead(
      "تسجيل الدخول",
      "دخول حساب الشامي ستور للعطور والتجميل أو إنشاء حساب جديد",
      false,
      profileFromMatches(matches),
    ),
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
