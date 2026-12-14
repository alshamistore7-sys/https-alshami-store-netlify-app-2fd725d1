import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Link as RouterLink, useRouterState, useSearch } from "@tanstack/react-router";
import { Search, Heart, Menu, Phone, Coins, Check, SlidersHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useShop } from "@/store/context/ShopContext";
import { searchProducts, type ProductFilters } from "@/store/lib/product-search";
import { StoreBrand } from "./StoreBrand";
import { Link } from "./Link";

const headerPalette = {
  "--header-turquoise": "#168F8F",
  "--header-burgundy": "#55233F",
  "--header-cream": "#FFFFFF",
  "--header-light": "#F5F5F5",
  "--header-text": "#111111",
} as CSSProperties;
const circle = "relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-white text-[var(--header-burgundy)] shadow-sm transition-colors hover:bg-[var(--header-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--header-turquoise)] sm:h-10 sm:w-10";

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof urlSearch === "object" && urlSearch !== null && "q" in urlSearch && typeof urlSearch.q === "string") {
      setQuery(urlSearch.q);
    }
  }, [urlSearch]);

  const liveList =
    query.trim() || Object.keys(filters).length > 0
      ? searchProducts(products, query, categories, catalog?.brands ?? [], filters)
      : [];
  const topResults = liveList.slice(0, 6);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setResultsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setResultsOpen(false);
    onSearch(query, filters);
  }

  function handleQuickSelect() {
    setResultsOpen(false);
  }

  const enabledCurrencies = currencies.items.filter((c) => c.enabled);
  const activeCurrency = currencies.items.find((c) => c.code === currency) || enabledCurrencies[0];

  return (
    <header dir="rtl" style={headerPalette} className={`store-header sticky top-0 z-40 bg-white transition-shadow ${scrolled ? "shadow-md" : ""}`}>
      <div className="container-shop py-2 sm:py-2.5">
        <div className="flex items-center justify-between gap-3">
          <RouterLink to="/" className="flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-90">
            <StoreBrand />
          </RouterLink>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="اختيار العملة" title={`العملة الحالية: ${activeCurrency?.label || currency}`} className={circle}>
                  <Coins className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="sr-only">اختيار العملة</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 text-right z-[60] bg-white border border-[#E5E5E5] shadow-lg">
                <DropdownMenuLabel className="text-xs text-muted-foreground">اختر عملة العرض</DropdownMenuLabel>
                {enabledCurrencies.map((c) => {
                  const selected = c.code === currency;
                  return (
                    <DropdownMenuItem
                      key={c.code}
                      onClick={() => setCurrency(c.code)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 text-sm cursor-pointer ${selected ? "font-bold text-[var(--header-turquoise)] bg-[var(--header-light)]" : ""}`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{c.label}</span>
                        <span className="text-xs text-muted-foreground">({c.symbol})</span>
                      </span>
                      {selected && <Check className="h-4 w-4 text-[var(--header-turquoise)]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <RouterLink to="/favorites" aria-label="المفضلة" className={circle}>
              <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--header-turquoise)] px-1 text-[11px] font-bold text-white shadow-sm">
                  {favorites.length}
                </span>
              )}
            </RouterLink>

            <button type="button" onClick={() => setMenuOpen(true)} aria-label="القائمة الرئيسية" className={circle}>
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        <div className="mt-2" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <span className="pointer-events-none absolute right-3 text-[var(--header-burgundy)]">
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setResultsOpen(true);
              }}
              onFocus={() => setResultsOpen(true)}
              placeholder="ابحث عن عطر، مكياج، قسم، أو ماركة..."
              className="h-10 w-full rounded-full border border-border bg-white pr-10 pl-11 text-xs sm:text-sm text-foreground shadow-inner outline-hidden transition focus:border-[var(--header-turquoise)] focus:ring-2 focus:ring-[var(--header-turquoise)]/20"
            />
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-label="تصفية البحث"
              className="absolute left-2 grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)] sm:h-8 sm:w-8"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

            {resultsOpen && topResults.length > 0 && (
              <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-80 overflow-y-auto rounded-2xl border border-border bg-white p-2 shadow-xl">
                <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">نتائج البحث الفوري ({liveList.length})</div>
                <div className="divide-y divide-border/50">
                  {topResults.map((p) => (
                    <RouterLink
                      key={p.id}
                      to="/product/$productId"
                      params={{ productId: p.id }}
                      onClick={handleQuickSelect}
                      className="flex items-center gap-3 p-2 transition hover:bg-[var(--header-light)]"
                    >
                      <img src={p.image || profile.logoUrl} alt={p.name} className="h-12 w-12 rounded-lg object-contain bg-muted" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs sm:text-sm font-semibold text-foreground">{p.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{p.brand || p.category}</div>
                      </div>
                      <div className="text-left text-xs sm:text-sm font-bold text-[var(--header-burgundy)]">{p.price} {currency}</div>
                    </RouterLink>
                  ))}
                </div>
                {liveList.length > topResults.length && (
                  <button type="submit" className="mt-1 w-full rounded-xl bg-[var(--header-light)] py-2 text-center text-xs font-bold text-[var(--header-turquoise)] transition hover:bg-[var(--header-turquoise)]/15">
                    عرض جميع النتائج ({liveList.length})
                  </button>
                )}
              </div>
            )}
          </form>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="w-[300px] sm:w-[360px] bg-white p-0">
          <SheetHeader className="border-b border-border p-4 text-right">
            <SheetTitle className="text-right text-base font-bold text-[var(--header-burgundy)]">القائمة الرئيسية</SheetTitle>
            <SheetDescription className="text-right text-xs text-muted-foreground">تصفح أقسام ومتجر الشامي للعطور والتجميل</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col p-4 space-y-3">
            <RouterLink to="/" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)]">
              الرئيسية
            </RouterLink>
            <RouterLink to="/cart" onClick={() => setMenuOpen(false)} className="flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)]">
              <span>سلة المشتريات</span>
              {cartCount > 0 && <span className="rounded-full bg-[var(--header-turquoise)] px-2 py-0.5 text-xs text-white">{cartCount}</span>}
            </RouterLink>
            <RouterLink to="/favorites" onClick={() => setMenuOpen(false)} className="flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)]">
              <span>المفضلة</span>
              {favorites.length > 0 && <span className="rounded-full bg-[var(--header-turquoise)] px-2 py-0.5 text-xs text-white">{favorites.length}</span>}
            </RouterLink>
            <RouterLink to="/track" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)]">
              تتبع طلبي
            </RouterLink>
            <RouterLink to="/orders" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--header-light)] hover:text-[var(--header-turquoise)]">
              طلباتي السابقة
            </RouterLink>

            <div className="pt-2 border-t border-border">
              {user ? (
                <div className="space-y-2">
                  <RouterLink to="/admin" onClick={() => setMenuOpen(false)} className="block rounded-xl bg-[var(--header-light)] px-4 py-2.5 text-sm font-bold text-[var(--header-burgundy)]">
                    لوحة التحكم
                  </RouterLink>
                  <button type="button" onClick={() => { signOut(); setMenuOpen(false); }} className="w-full text-right rounded-xl px-4 py-2 text-sm text-destructive hover:bg-destructive/10">
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <RouterLink to="/login" onClick={() => setMenuOpen(false)} className="block rounded-xl bg-[var(--header-turquoise)] px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm hover:brightness-95">
                  تسجيل الدخول / حسابي
                </RouterLink>
              )}
            </div>

            {profile.phone && (
              <div className="pt-3 border-t border-border text-xs text-muted-foreground">
                <a href={`tel:${profile.phone}`} className="flex items-center gap-2 text-[var(--header-turquoise)] font-medium">
                  <Phone className="h-4 w-4" />
                  <span dir="ltr">{profile.phone}</span>
                </a>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-3xl bg-white p-6 overflow-y-auto">
          <SheetHeader className="text-right">
            <SheetTitle className="text-base font-bold text-[var(--header-burgundy)]">فلاتر البحث</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">خصص بحثك حسب القسم والماركة وتوفر المنتج</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-foreground">القسم</label>
              <select
                value={filters.category ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilters((prev) => {
                    const next = { ...prev };
                    if (val) next.category = val;
                    else delete next.category;
                    return next;
                  });
                }}
                className="mt-1 w-full rounded-xl border border-border p-2 text-sm outline-hidden focus:border-[var(--header-turquoise)] bg-white"
              >
                <option value="">جميع الأقسام</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">الماركة</label>
              <select
                value={filters.brand ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilters((prev) => {
                    const next = { ...prev };
                    if (val) next.brand = val;
                    else delete next.brand;
                    return next;
                  });
                }}
                className="mt-1 w-full rounded-xl border border-border p-2 text-sm outline-hidden focus:border-[var(--header-turquoise)] bg-white"
              >
                <option value="">جميع الماركات</option>
                {catalog?.brands?.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setFiltersOpen(false);
                  onSearch(query, filters);
                }}
                className="flex-1 rounded-xl bg-[var(--header-turquoise)] font-bold text-white hover:brightness-95"
              >
                تطبيق الفلاتر
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFilters({});
                  setFiltersOpen(false);
                  onSearch(query, {});
                }}
                className="rounded-xl"
              >
                إعادة ضبط
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
