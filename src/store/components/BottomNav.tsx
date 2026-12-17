import { Home, ShoppingBag, Truck, User, Package } from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";

const items = [
  { to: "/", label: "الرئيسية", icon: Home },
  { to: "/category/all", label: "المنتجات", icon: Package },
  { to: "/cart", label: "السلة", icon: ShoppingBag },
  { to: "/track", label: "تتبع طلبي", icon: Truck },
  { to: "/account", label: "حسابي", icon: User },
];

export function BottomNav({ activeRoute }: { activeRoute: string }) {
  const { cartCount } = useShop();

  const isActive = (to: string) => {
    if (to === "/") return activeRoute === "/";
    if (to === "/category/all")
      return (
        activeRoute.startsWith("/category") ||
        activeRoute.startsWith("/product/") ||
        activeRoute.startsWith("/search")
      );
    return activeRoute.startsWith(to);
  };

  return (
    <nav
      className="fixed bottom-0 right-0 left-0 z-50 border-t border-[#e5eff1] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md lg:hidden"
      aria-label="التنقل السفلي"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <li key={to}>
              <Link
                to={to}
                className={`relative flex flex-col items-center gap-1 py-2 text-[11px] font-bold transition-colors duration-200 ${
                  active ? "text-[#0f5e61]" : "text-[#222222]/75 hover:text-[#157a7d]"
                }`}
              >
                <span className="relative">
                  <Icon
                    size={21}
                    strokeWidth={active ? 2.4 : 1.8}
                    className={`transition-transform duration-200 ${active ? "scale-110" : ""}`}
                  />
                  {to === "/cart" && cartCount > 0 && (
                    <span className="absolute -top-1.5 -left-2 grid h-4.5 min-w-[18px] place-items-center rounded-full bg-[#4a4a4a] px-1 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </span>
                <span>{label}</span>
                <span
                  className={`absolute bottom-0 h-0.5 rounded-full bg-[#157a7d] transition-all duration-300 ${
                    active ? "w-7 opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
