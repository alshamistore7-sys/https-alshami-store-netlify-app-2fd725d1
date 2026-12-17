import { Home, ShoppingCart, Heart, Layers, Tag } from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";

const items = [
  { to: "/", label: "الرئيسية", icon: Home },
  { to: "/cart", label: "السلة", icon: ShoppingCart },
  { to: "/favorites", label: "المفضلة", icon: Heart },
  { to: "/category/all", label: "الأقسام", icon: Layers },
  { to: "/offers", label: "العروض", icon: Tag },
];

export function BottomNav({ activeRoute }: { activeRoute: string }) {
  const { cartCount, favorites } = useShop();

  const isActive = (to: string) => {
    if (to === "/") return activeRoute === "/";
    if (to === "/category/all") {
      return (
        activeRoute.startsWith("/category") ||
        activeRoute.startsWith("/product/") ||
        activeRoute.startsWith("/brand/")
      );
    }
    return activeRoute.startsWith(to);
  };

  return (
    <nav
      className="bottom-nav fixed right-0 bottom-0 left-0 z-50 grid grid-cols-5 border-t border-[#e5eff1] bg-white py-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden"
      aria-label="التنقل السفلي"
    >
      {items.map(({ to, label, icon: Icon }) => {
        const active = isActive(to);
        const isCart = to === "/cart";
        const isFav = to === "/favorites";

        return (
          <Link
            key={to}
            to={to}
            className={`nav-item relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition-colors ${
              active ? "text-[#157a7d]" : "text-[#555555] hover:text-[#157a7d]"
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon
                size={20}
                strokeWidth={active ? 2.5 : 1.9}
                className={`transition-transform duration-200 ${active ? "scale-110" : ""}`}
              />
              {/* عداد السلة */}
              {isCart && (
                <span className="nav-badge absolute -top-1.5 -left-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4a4a4a] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
              {/* مؤشر المفضلة إن وجدت */}
              {isFav && favorites.length > 0 && (
                <span className="absolute -top-1 -left-1.5 h-2 w-2 rounded-full bg-[#6e2246]" />
              )}
            </span>
            <span className="leading-tight">{label}</span>
            {active && (
              <span className="absolute bottom-0 h-0.5 w-6 rounded-full bg-[#157a7d]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
