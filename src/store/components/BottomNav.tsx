import { Home, Layers, ShoppingCart, Truck, User } from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";

const items = [
  { to: "/", label: "الرئيسية", icon: Home },
  { to: "/category/all", label: "المنتجات", icon: Layers },
  { to: "/cart", label: "السلة", icon: ShoppingCart },
  { to: "/track", label: "تتبع طلبي", icon: Truck },
  { to: "/account", label: "حسابي", icon: User },
];

export function BottomNav({ activeRoute }: { activeRoute: string }) {
  const { cartCount } = useShop();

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
              {isCart && cartCount > 0 && (
                <span className="nav-badge absolute -top-1.5 -left-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#157a7d] px-1 text-[9px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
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
