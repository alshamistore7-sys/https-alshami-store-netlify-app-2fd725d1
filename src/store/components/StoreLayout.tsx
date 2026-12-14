import { useEffect } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Toast } from "./ProductCard";
import { BottomNav } from "./BottomNav";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { useShop } from "@/store/context/ShopContext";
import type { ReactNode } from "react";

export function StoreLayout({ children }: { children: ReactNode }) {
  const { toast, showToast, profile } = useShop();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (window.location.hash.startsWith("#/")) {
      const path = window.location.hash.slice(1);
      window.history.replaceState(null, "", window.location.pathname);
      void router.navigate({ to: path });
    }
  }, [router]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--store-primary", profile.primaryColor);
    root.style.setProperty("--store-secondary", profile.secondaryColor);
    root.style.setProperty("--store-background", profile.backgroundColor);
    root.style.setProperty("--store-accent", profile.accentColor);
    root.style.setProperty("--store-font", `"${profile.font}"`);
    root.dataset["storeTheme"] = "custom";
  }, [
    profile.primaryColor,
    profile.secondaryColor,
    profile.backgroundColor,
    profile.accentColor,
    profile.font,
  ]);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <div dir="rtl" className="min-h-dvh bg-background text-foreground">
        {children}
        {toast && <Toast message={toast} onClose={() => showToast("")} />}
      </div>
    );
  }

  return (
    <div dir="rtl" className="pb-16 lg:pb-0">
      <Header
        onSearch={(query, filters) => {
          void router.navigate({ to: "/search", search: { q: query, ...filters } });
        }}
      />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <BottomNav activeRoute={pathname} />
      
      {/* زر واتساب العائم */}
      <FloatingWhatsApp />
      
      {toast && <Toast message={toast} onClose={() => showToast("")} />}
    </div>
  );
}
