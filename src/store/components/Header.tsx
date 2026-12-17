import { useState, useEffect, useRef, type FormEvent } from "react";
import { Link as RouterLink, useRouterState } from "@tanstack/react-router";
import { Search, Heart, Menu, Phone, ShoppingCart, User, Coins, Check, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useShop } from "@/store/context/ShopContext";
import { searchProducts, type ProductFilters } from "@/store/lib/product-search";
import { Link } from "./Link";

export function Header({ onSearch }: { onSearch: (query: string, filters?: ProductFilters) => void }) {
  const {
    cartCount,
    favorites,
    user,
    signOut,
    profile,
    currency,
    setCurrency,
    currencies,
    categories,
    products,
    catalog,
  } = useShop();

  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const activeProducts = products.filter((p) => p.isActive !== false);
  const liveResults = query.trim()
    ? searchProducts(activeProducts, query, categories, catalog?.brands ?? []).slice(0, 6)
    : [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setResultsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setResultsOpen(false);
    }
  };

  return (
    <header className="top-area sticky top-0 z-50 w-full border-b border-[#e2eff1] bg-gradient-to-b from-[#d4f0f3] via-[#eff9fa] to-white px-3.5 pt-3 pb-2 shadow-sm">
      <div className="mx-auto max-w-[480px]">
        {/* الصف العلوي: القائمة يميناً، الشعار في المنتصف، والحساب والسلة يساراً */}
        <div className="header-row flex items-center justify-between gap-2 pb-2">
          {/* زر القائمة الجانبية (يمين في RTL) */}
          <div className="header-side flex w-20 items-center justify-start">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="القائمة الرئيسية"
              className="hdr-icon flex h-9 w-9 items-center justify-center rounded-full text-[#222222] transition-colors hover:bg-black/5 active:scale-95"
            >
              <Menu size={22} />
            </button>
          </div>

          {/* شعار المتجر في المنتصف مطابق للقطة الشاشة */}
          <div className="center-brand flex flex-1 flex-col items-center justify-center text-center">
            <RouterLink to="/" className="inline-flex flex-col items-center">
              <svg
                className="brand-logo h-10 w-12"
                viewBox="0 0 120 95"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M55 12 C40 8, 55 44, 40 60 C25 75, 15 68, 30 57 C42 47, 58 43, 65 30 C68 22, 65 10, 62 7"
                  fill="none"
                  stroke="#6e2246"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M62 35 C85 18, 102 24, 93 38 C86 48, 70 44, 79 58 C87 69, 64 76, 52 65"
                  fill="none"
                  stroke="#157a7d"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
              <span className="brand-en font-serif text-[15px] font-bold italic leading-tight text-[#111111]">
                Alshami store
              </span>
              <span className="brand-ar text-[11px] font-bold text-[#222222]">
                الشامي ستور
              </span>
              <span className="brand-phone mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-[#157a7d]">
                <span className="h-[1px] w-5 bg-[#9bd1d5]" />
                779771624
                <span className="h-[1px] w-5 bg-[#9bd1d5]" />
              </span>
            </RouterLink>
          </div>

          {/* الحساب والسلة (يسار في RTL) */}
          <div className="header-side left flex w-20 items-center justify-end gap-2">
            <RouterLink
              to="/account"
              aria-label="حسابي"
              className="hdr-icon flex h-9 w-9 items-center justify-center rounded-full text-[#222222] transition-colors hover:bg-black/5 active:scale-95"
            >
              <User size={20} />
            </RouterLink>

            <RouterLink
              to="/cart"
              aria-label="السلة"
              className="hdr-icon relative flex h-9 w-9 items-center justify-center rounded-full text-[#222222] transition-colors hover:bg-black/5 active:scale-95"
            >
              <ShoppingCart size={20} />
              <span className="cart-badge absolute -top-1 -left-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#4a4a4a] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            </RouterLink>
          </div>
        </div>

        {/* الصف الثاني: شريط البحث مع دعم الإكمال التلقائي الفوري */}
        <div ref={searchRef} className="relative mt-1">
          <form
            onSubmit={handleSearchSubmit}
            className="search-wrap flex items-center gap-2 rounded-xl border border-[#e6eaec] bg-[#f1f3f4] px-3 py-2 transition-all focus-within:border-[#157a7d] focus-within:bg-white"
          >
            <button
              type="submit"
              aria-label="بحث"
              className="text-[#222222] transition-colors hover:text-[#157a7d]"
            >
              <Search size={18} />
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setResultsOpen(true);
              }}
              onFocus={() => setResultsOpen(true)}
              placeholder="ابحث عن منتج أو ماركة..."
              className="w-full border-none bg-transparent text-xs font-semibold text-[#1b2224] outline-none placeholder:text-[#7b8a8e]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResultsOpen(false);
                }}
                className="text-[#7b8a8e] hover:text-[#111111]"
              >
                <X size={15} />
              </button>
            )}
          </form>

          {/* قائمة نتائج البحث السريع المنسدلة */}
          {resultsOpen && liveResults.length > 0 && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border border-[#e2eff1] bg-white p-2 shadow-lg">
              {liveResults.map((product) => (
                <RouterLink
                  key={product.id}
                  to={`/product/${product.id}`}
                  onClick={() => setResultsOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg p-2 text-right transition-colors hover:bg-[#f2f9fa]"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-10 w-10 shrink-0 rounded-md object-cover"
                  />
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-xs font-bold text-[#1b2224]">{product.name}</p>
                    <p className="text-[11px] font-extrabold text-[#157a7d]">{product.price} ر.س</p>
                  </div>
                </RouterLink>
              ))}
              <button
                type="button"
                onClick={() => handleSearchSubmit()}
                className="mt-1 w-full rounded-lg bg-[#e7f5f6] py-1.5 text-center text-xs font-bold text-[#0f5e61] transition-colors hover:bg-[#157a7d] hover:text-white"
              >
                عرض جميع نتائج البحث ({liveResults.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* القائمة الجانبية (Sheet) لضمان عدم فقدان أي روابط أو ميزات */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="w-[300px] bg-white p-0 text-right">
          <SheetHeader className="border-b border-[#e2eff1] bg-gradient-to-b from-[#d4f0f3] to-[#eff9fa] p-4 text-right">
            <SheetTitle className="text-sm font-extrabold text-[#0f5e61]">
              الشامي ستور | Alshami Store
            </SheetTitle>
            <SheetDescription className="text-xs text-[#666666]">
              عطور وتجميل وعناية أصلية 100%
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-1 p-4">
            <RouterLink
              to="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              الرئيسية
            </RouterLink>
            <RouterLink
              to="/category/all"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              جميع المنتجات والأقسام
            </RouterLink>
            <RouterLink
              to="/offers"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              العروض والتخفيضات
            </RouterLink>
            <RouterLink
              to="/favorites"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              المفضلة ({favorites.length})
            </RouterLink>
            <RouterLink
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              سلة المشتريات ({cartCount})
            </RouterLink>
            <RouterLink
              to="/track"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#222222] transition-colors hover:bg-[#f2f9fa] hover:text-[#157a7d]"
            >
              تتبع طلبي
            </RouterLink>

            <hr className="my-2 border-[#e6eaec]" />

            {/* اختيار العملة */}
            <div className="px-3 py-2">
              <span className="block mb-2 text-xs font-bold text-[#7b8a8e]">العملة:</span>
              <div className="flex gap-2">
                {currencies.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      currency === c.code
                        ? "bg-[#157a7d] text-white"
                        : "bg-[#f1f3f4] text-[#222222] hover:bg-[#e2eff1]"
                    }`}
                  >
                    {c.symbol} {c.code}
                  </button>
                ))}
              </div>
            </div>

            <hr className="my-2 border-[#e6eaec]" />

            {user ? (
              <>
                <RouterLink
                  to="/account"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-bold text-[#157a7d] hover:bg-[#f2f9fa]"
                >
                  لوحة حسابي
                </RouterLink>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="rounded-lg px-3 py-2 text-right text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <RouterLink
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-[#157a7d] px-3 py-2 text-center text-xs font-bold text-white shadow-sm hover:bg-[#0f5e61]"
              >
                تسجيل الدخول
              </RouterLink>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
