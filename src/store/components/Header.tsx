import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Search, ShoppingBag, Heart, User as UserIcon, Menu, X, Phone, LogOut } from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { StoreBrand } from "./StoreBrand";
import { Link } from "./Link";

export function Header({ onSearch }: { onSearch: (query: string) => void }) {
  const { cartCount, favorites, user, signOut, profile, currency, setCurrency, currencies, categories } =
    useShop();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const closeOnHash = () => setMenuOpen(false);
    window.addEventListener("hashchange", closeOnHash);
    return () => window.removeEventListener("hashchange", closeOnHash);
  }, []);

  const navItems = [
    { label: "الرئيسية", to: "/" },
    { label: "جميع المنتجات", to: "/category/all" },
    { label: "من نحن", to: "/about" },
    { label: "العروض", to: "/offers" },
    ...categories.filter((c) => !c.parent_id).map((c) => ({ label: c.name, to: `/category/${c.id}` })),
  ];

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    onSearch(query.trim());
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 shadow-card backdrop-blur-md"
          : "bg-background/70 backdrop-blur-sm"
      }`}
    >
      <div className="hidden bg-ink-900 py-1.5 text-center text-xs font-semibold text-brand-200 md:block">
        توصيل مجاني للطلبات فوق 300 ر.س — إرجاع مجاني خلال 14 يوماً
      </div>

      <div className="container-shop flex items-center gap-4 py-3">
        <Button
          variant="unstyled"
          size="unstyled"
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl text-ink-900 hover:bg-muted lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="القائمة"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </Button>

        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 flex-1 items-center gap-2 md:flex-none"
        >
          <StoreBrand />
        </Link>

        <form onSubmit={submitSearch} className="relative mx-auto hidden w-full max-w-xl md:block">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن عطر، مكياج، سيروم..."
            className="input-shop !rounded-full !py-2.5 pr-11"
          />
          <Button
            variant="unstyled"
            size="unstyled"
            type="submit"
            aria-label="بحث"
            className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-brand-100 text-brand-700 transition-colors hover:bg-brand-400 hover:text-ink-900"
          >
            <Search size={16} />
          </Button>
        </form>

        <div className="mr-auto flex items-center gap-1 md:mr-0">
          <Link
            to="/favorites"
            onClick={() => setMenuOpen(false)}
            className="relative hidden h-10 w-10 place-items-center rounded-xl text-ink-900 hover:bg-muted sm:grid"
            aria-label="المفضلة"
          >
            <Heart size={20} />
            {favorites.length > 0 && (
              <span className="absolute -top-1 left-0 grid h-5 w-5 place-items-center rounded-full bg-destructive text-[10px] font-bold text-primary-foreground">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            onClick={() => setMenuOpen(false)}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-ink-900 hover:bg-muted"
            aria-label="سلة المشتريات"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-1 left-0 grid h-5 w-5 place-items-center rounded-full bg-brand-400 text-[10px] font-bold text-ink-900">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-[110px] truncate text-sm font-bold text-ink-900">
                {user.name}
              </span>
              <Button
                variant="unstyled"
                size="unstyled"
                type="button"
                onClick={signOut}
                aria-label="تسجيل الخروج"
                className="grid h-10 w-10 place-items-center rounded-xl text-ink-900 hover:bg-muted"
              >
                <LogOut size={18} />
              </Button>
            </div>
          ) : (
            <Link to="/login" className="btn-outline hidden !px-4 !py-2 sm:inline-flex">
              <UserIcon size={16} />
              دخول
            </Link>
          )}
        </div>
      </div>

      <div className="container-shop flex justify-end pb-2">
        <select
          aria-label="عملة المتجر"
          className="rounded border bg-card px-2 py-1 text-xs"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          {currencies.items
            .filter((c) => c.enabled)
            .map((c) => (
              <option key={c.code} value={c.code}>
                {c.label} ({c.code})
              </option>
            ))}
        </select>
      </div>
      <nav className="container-shop hidden pb-2 lg:block">
        <ul className="flex flex-wrap items-center gap-6 text-sm font-bold text-ink-900">
          {navItems.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="link-underline pb-1 transition-colors hover:text-brand-600"
              >
                {item.label}
              </Link>
            </li>
          ))}
          {profile.phone && (
            <li className="mr-auto flex items-center gap-2 text-brand-700" dir="ltr">
              <Phone size={14} />
              <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="font-bold">
                {profile.phone}
              </a>
            </li>
          )}
        </ul>
      </nav>

      {menuOpen && (
        <div className="border-t border-ink-100 bg-background px-4 pb-6 pt-4 lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-4 md:hidden">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="input-shop !rounded-full !py-2.5 pr-11"
            />
            <Button
              variant="unstyled"
              size="unstyled"
              type="submit"
              aria-label="بحث"
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-brand-100 text-brand-700"
            >
              <Search size={16} />
            </Button>
          </form>
          <ul className="flex flex-col gap-1 text-sm font-bold">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted hover:text-brand-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/favorites"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted hover:text-brand-700"
              >
                المفضلة ({favorites.length})
              </Link>
            </li>
            {user ? (
              <li>
                <Button
                  variant="unstyled"
                  size="unstyled"
                  type="button"
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="block w-full rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-muted"
                >
                  تسجيل الخروج ({user.name})
                </Button>
              </li>
            ) : (
              <li>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted hover:text-brand-700"
                >
                  تسجيل الدخول / إنشاء حساب
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
