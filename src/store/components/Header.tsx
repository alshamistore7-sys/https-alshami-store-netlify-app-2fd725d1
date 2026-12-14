import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link as RouterLink, useRouterState, useSearch } from "@tanstack/react-router";
import { Search, ShoppingBag, Heart, User as UserIcon, Menu, Phone, LogOut, Bell, SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useShop } from "@/store/context/ShopContext";
import { dbFetchNotifications } from "@/store/lib/db";
import { searchProducts, type ProductFilters } from "@/store/lib/product-search";
import { StoreBrand } from "./StoreBrand";
import { Link } from "./Link";

const headerPalette = {
  "--header-turquoise": "#3A9D9D",
  "--header-burgundy": "#8B3A3A",
  "--header-cream": "#FCFBF7",
  "--header-gold": "#D4AF37",
  "--header-white": "#FFFFFF",
} as CSSProperties;
const circle = "relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-[var(--header-white)] text-[var(--header-burgundy)] shadow-sm transition-colors hover:bg-[var(--header-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--header-turquoise)] sm:h-11 sm:w-11";

export function Header({ onSearch }: { onSearch: (query: string, filters?: ProductFilters) => void }) {
  const { cartCount, favorites, user, signOut, profile, currency, setCurrency, currencies, categories, products, catalog } = useShop();
  const urlSearch = useSearch({ strict: false });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<ProductFilters>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: notifications = [] } = useQuery({
    queryKey: ["header-notifications", user?.id ?? null, pathname],
    queryFn: () => dbFetchNotifications(user?.id),
    enabled: Boolean(user),
    staleTime: 0,
  });
  const hasUnread = Boolean(user) && notifications.some((item) => !item.is_read);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setResultsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/search") return;
    setQuery(urlSearch.q ?? "");
    setFilters({
      ...(urlSearch.category ? { category: urlSearch.category } : {}),
      ...(urlSearch.brand ? { brand: urlSearch.brand } : {}),
      ...(urlSearch.min ? { min: urlSearch.min } : {}),
      ...(urlSearch.max ? { max: urlSearch.max } : {}),
      ...(urlSearch.available ? { available: true } : {}),
    });
  }, [pathname, urlSearch.q, urlSearch.category, urlSearch.brand, urlSearch.min, urlSearch.max, urlSearch.available]);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) setResultsOpen(false);
    };
    const closeOnHash = () => setMenuOpen(false);
    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("hashchange", closeOnHash);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("hashchange", closeOnHash);
    };
  }, []);

  const navItems = [
    { label: "الرئيسية", to: "/" },
    { label: "جميع المنتجات", to: "/category/all" },
    { label: "من نحن", to: "/about" },
    { label: "العروض", to: "/offers" },
    ...categories.filter((category) => !category.parent_id).map((category) => ({ label: category.name, to: `/category/${category.id}` })),
  ];
  const rate = currency === "SAR" ? 1 : currencies.items.find((item) => item.code === currency)?.rate ?? 1;
  const selectedCurrency = currencies.items.find((item) => item.code === currency);
  const hasFilters = Boolean(filters.category || filters.brand || filters.min || filters.max || filters.available);
  const results = query.trim() || hasFilters ? searchProducts(products, query, catalog.categories, catalog.brands, filters, rate) : [];
  const visibleResults = results.slice(0, 8);
  const submitSearch = (event?: FormEvent) => {
    event?.preventDefault();
    setMenuOpen(false);
    setResultsOpen(false);
    setFiltersOpen(false);
    onSearch(query.trim(), filters);
  };

  return (
    <header dir="rtl" style={headerPalette} className={`sticky top-0 z-50 border-b border-[var(--header-gold)]/30 bg-[var(--header-cream)] text-[var(--header-burgundy)] ${scrolled ? "shadow-card" : "shadow-sm"}`}>
      <div className="hidden bg-ink-900 py-1.5 text-center text-xs font-semibold text-brand-200 md:block">
        توصيل مجاني للطلبات فوق 300 ر.س — إرجاع مجاني خلال 14 يوماً
      </div>
      <div className="container-shop grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3 sm:gap-4">
        <Link to="/" onClick={() => setMenuOpen(false)} className="min-w-0 [&_.store-brand-name]:text-[var(--header-burgundy)] [&_.store-brand-name]:text-xs sm:[&_.store-brand-name]:text-lg">
          <StoreBrand />
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Button variant="unstyled" size="unstyled" type="button" className={circle} onClick={() => setMenuOpen(true)} aria-label="القائمة" aria-expanded={menuOpen}>
            <Menu size={21} />
          </Button>
          <Link to="/favorites" className={circle} aria-label="المفضلة">
            <Heart size={21} />
            {favorites.length > 0 && <span className="absolute -top-1 -left-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-[var(--header-burgundy)] px-1 text-[10px] font-bold text-[var(--header-white)]">{favorites.length}</span>}
          </Link>
          <Link to="/notifications" className={circle} aria-label="الإشعارات">
            <Bell size={21} />
            {hasUnread && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[var(--header-burgundy)] ring-2 ring-[var(--header-white)]"><span className="sr-only">يوجد إشعار غير مقروء</span></span>}
          </Link>
        </div>
      </div>

      <div ref={searchRef} className="container-shop relative pb-3" onKeyDown={(event) => {
        if (event.key === "Escape") { setResultsOpen(false); inputRef.current?.focus(); }
      }}>
        <form onSubmit={submitSearch} role="search" className="relative flex items-center rounded-full border border-border bg-[var(--header-white)] shadow-sm focus-within:ring-2 focus-within:ring-[var(--header-turquoise)]/30">
          <Button variant="unstyled" size="unstyled" type="submit" aria-label="بحث" className="absolute right-2 grid h-9 w-9 place-items-center rounded-full text-[var(--header-burgundy)]">
            <Search size={21} />
          </Button>
          <input ref={inputRef} type="search" value={query} onChange={(event) => { setQuery(event.target.value); setResultsOpen(true); }} onFocus={() => setResultsOpen(true)}
            placeholder="ابحث عن منتج، قسم، أو ماركة..." aria-label="ابحث عن منتج، قسم، أو ماركة..." aria-controls="header-search-results" aria-expanded={resultsOpen && Boolean(query.trim() || hasFilters)}
            className="min-w-0 w-full rounded-full bg-transparent py-3.5 pr-12 pl-14 text-xs text-[var(--header-burgundy)] placeholder:text-[var(--header-burgundy)] placeholder:opacity-60 outline-hidden sm:text-sm" />
          <Button variant="unstyled" size="unstyled" type="button" aria-label="فلاتر المنتجات" onClick={() => { setResultsOpen(false); setFiltersOpen(true); }}
            className="absolute left-2 grid h-9 w-9 place-items-center rounded-full bg-[var(--header-turquoise)] text-[var(--header-white)] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--header-burgundy)]">
            <SlidersHorizontal size={19} />
            {hasFilters && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--header-gold)]" />}
          </Button>
        </form>
        {resultsOpen && Boolean(query.trim() || hasFilters) && (
          <div id="header-search-results" aria-label="نتائج البحث الفوري" className="absolute inset-x-4 top-full z-50 max-h-[55dvh] overflow-y-auto rounded-2xl border border-border bg-[var(--header-white)] p-2 shadow-lift sm:inset-x-6">
            <p role="status" className="px-3 py-2 text-xs">{results.length ? `${results.length} نتيجة مطابقة` : "لا توجد نتائج مطابقة"}</p>
            <ul>
              {visibleResults.map((product) => <li key={product.id}>
                <RouterLink to="/product/$productId" params={{ productId: product.id }} onClick={() => setResultsOpen(false)} className="flex items-center gap-3 rounded-xl p-3 hover:bg-[var(--header-cream)] focus-visible:outline-2 focus-visible:outline-[var(--header-turquoise)]">
                  {product.image && <img src={product.image} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-contain" />}
                  <span className="min-w-0"><span className="block break-words text-sm font-bold">{product.name}</span><span className="block text-xs opacity-75">{product.brand}</span></span>
                </RouterLink>
              </li>)}
            </ul>
            {results.length > 0 && <Button variant="unstyled" size="unstyled" type="button" onClick={() => submitSearch()} className="w-full rounded-xl bg-[var(--header-turquoise)] p-3 text-sm font-bold text-[var(--header-white)]">عرض جميع النتائج</Button>}
          </div>
        )}
      </div>

      <div className="container-shop flex flex-wrap items-center justify-end gap-3 pb-2 text-xs">
        <Link to="/cart" className="flex items-center gap-1.5" aria-label="سلة المشتريات"><ShoppingBag size={17} />السلة {cartCount > 0 ? `(${cartCount})` : ""}</Link>
        <Link to={user ? "/account" : "/login"} className="flex items-center gap-1.5"><UserIcon size={17} />{user ? "حسابي" : "دخول"}</Link>
        {user && <Button variant="unstyled" size="unstyled" type="button" onClick={signOut} aria-label="تسجيل الخروج" className="flex items-center gap-1"><LogOut size={16} />خروج</Button>}
        <select aria-label="عملة المتجر" className="min-w-0 rounded-lg border border-border bg-[var(--header-white)] px-2 py-1 text-xs" value={currency} onChange={(event) => setCurrency(event.target.value)}>
          {currencies.items.filter((item) => item.enabled).map((item) => <option key={item.code} value={item.code}>{item.label} ({item.code})</option>)}
        </select>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" dir="rtl" style={headerPalette} className="w-[90vw] overflow-y-auto bg-[var(--header-cream)] text-[var(--header-burgundy)] sm:max-w-sm">
          <SheetHeader className="mt-6 text-right"><SheetTitle>قائمة المتجر</SheetTitle><SheetDescription>الأقسام وروابط التنقل والحساب</SheetDescription></SheetHeader>
          <nav aria-label="قائمة التنقل" className="mt-5">
            <ul className="flex flex-col gap-1 text-sm font-bold">
              {navItems.map((item) => <li key={item.to}><Link to={item.to} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2.5 hover:bg-[var(--header-white)]">{item.label}</Link></li>)}
              <li><Link to="/favorites" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5">المفضلة ({favorites.length})</Link></li>
              <li><Link to="/cart" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5">سلة المشتريات ({cartCount})</Link></li>
              <li><Link to="/notifications" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5">الإشعارات</Link></li>
              {user ? <li><Button variant="unstyled" size="unstyled" type="button" onClick={() => { signOut(); setMenuOpen(false); }} className="block w-full px-3 py-2.5 text-right">تسجيل الخروج ({user.name})</Button></li>
                : <li><Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5">تسجيل الدخول / إنشاء حساب</Link></li>}
            </ul>
            {profile.phone && <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} dir="ltr" className="mt-5 flex items-center justify-end gap-2"><Phone size={16} />{profile.phone}</a>}
          </nav>
        </SheetContent>
      </Sheet>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left" dir="rtl" style={headerPalette} className="w-[90vw] overflow-y-auto bg-[var(--header-cream)] text-[var(--header-burgundy)] sm:max-w-sm">
          <SheetHeader className="mt-6 text-right"><SheetTitle>تصفية المنتجات</SheetTitle><SheetDescription>اختر القسم والماركة والسعر والتوفر من بيانات المتجر الحالية.</SheetDescription></SheetHeader>
          <form onSubmit={submitSearch} className="mt-6 grid gap-5">
            <label className="grid gap-2 text-sm font-bold">القسم<select value={filters.category ?? ""} onChange={(event) => setFilters((previous) => ({ ...previous, category: event.target.value }))} className="w-full rounded-xl border bg-card p-3"><option value="">جميع الأقسام</option>{catalog.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className="grid gap-2 text-sm font-bold">الماركة<select value={filters.brand ?? ""} onChange={(event) => setFilters((previous) => ({ ...previous, brand: event.target.value }))} className="w-full rounded-xl border bg-card p-3"><option value="">جميع الماركات</option>{catalog.brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label>
            <p className="text-sm">الأسعار بعملة {selectedCurrency?.label ?? currency}</p>
            <label className="grid gap-2 text-sm font-bold">السعر من<input type="number" min="0" step="any" value={filters.min ?? ""} onChange={(event) => setFilters((previous) => ({ ...previous, min: event.target.value }))} className="w-full rounded-xl border bg-card p-3" /></label>
            <label className="grid gap-2 text-sm font-bold">السعر إلى<input type="number" min={filters.min || "0"} step="any" value={filters.max ?? ""} onChange={(event) => setFilters((previous) => ({ ...previous, max: event.target.value }))} className="w-full rounded-xl border bg-card p-3" /></label>
            <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" checked={filters.available ?? false} onChange={(event) => setFilters((previous) => ({ ...previous, available: event.target.checked }))} className="h-4 w-4 accent-[var(--header-turquoise)]" />المتوفر فقط</label>
            <p role="status" className="text-sm">{results.length} نتيجة مطابقة</p>
            <Button variant="unstyled" size="unstyled" type="submit" className="rounded-full bg-[var(--header-turquoise)] p-3 font-bold text-[var(--header-white)]">تطبيق الفلاتر</Button>
            <Button variant="unstyled" size="unstyled" type="button" onClick={() => setFilters({})} className="rounded-full border border-[var(--header-gold)] p-3 font-bold">مسح الفلاتر</Button>
          </form>
        </SheetContent>
      </Sheet>
    </header>
  );
}
