import { useEffect } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Toast } from "./ProductCard";
import { BottomNav } from "./BottomNav";
import { useShop } from "@/store/context/ShopContext";
import type { ReactNode } from "react";
export function StoreLayout({ children }: { children: ReactNode }) {
  const { toast, showToast } = useShop();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (window.location.hash.startsWith("#/")) {
      const path = window.location.hash.slice(1);
      window.history.replaceState(null, "", window.location.pathname);
      void router.navigate({ to: path });
    }
  }, [router]);
  return (
    <div dir="rtl" className="pb-16 lg:pb-0">
      <Header
        onSearch={(query) => {
          void router.navigate({ to: "/search", search: { q: query } });
        }}
      />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <BottomNav activeRoute={pathname} />
      {toast && <Toast message={toast} onClose={() => showToast("")} />}
    </div>
  );
}
