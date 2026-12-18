import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useShop } from "@/store/context/ShopContext";
import { categoryBranch } from "@/store/lib/catalog-rules";
import { Link } from "@/store/components/Link";
import { pageHead, profileFromMatches } from "@/store/metadata";
import { ShoppingAdvisor } from "@/store/components/advisor/ShoppingAdvisor";
import { ProductCard } from "@/store/components/ProductCard";
import {
  Layers,
  Droplet,
  Sun,
  Eye,
  Smile,
  SprayCan,
  Sparkles,
  Heart,
  ListChecks,
  SlidersHorizontal,
  ChevronLeft,
} from "lucide-react";

const sortValues = ["default", "price-asc", "price-desc", "rating"] as const;
type Sort = (typeof sortValues)[number];
type CategorySearch = { sub?: string; sort?: Sort };

const PAGE_SIZE = 24;

export const Route = createFileRoute("/category/$categoryId")({
  // القسم الفرعي والترتيب محفوظان في الرابط حتى يبقى التصفّح والرجوع صحيحين
  validateSearch: (search: Record<string, unknown>): CategorySearch => {
    const sub = search["sub"];
    const sort = sortValues.find((value) => value === search["sort"]);
    return {
      ...(typeof sub === "string" && sub ? { sub } : {}),
      ...(sort && sort !== "default" ? { sort } : {}),
    };
  },
  head: ({ params, matches }) =>
    pageHead(
      params.categoryId === "all" ? "جميع المنتجات" : "قسم " + params.categoryId,
      "تسوّق منتجات الشامي ستور للعطور والتجميل حسب القسم",
      false,
      profileFromMatches(matches),
    ),
  component: CategoryPage,
});

// خريطة أيقونات الأقسام الفرعية للعناية بالبشرة
const subcategoryIcons: Record<string, typeof Layers> = {
  الكل: Layers,
  سيروم: Droplet,
  سيرومات: Droplet,
  "واقي شمس": Sun,
  "واقيات شمس": Sun,
  "كريمات العيون": Eye,
  "كريمات العين": Eye,
  "كريمات البشرة": Smile,
  مرطبات: Smile,
  تونر: SprayCan,
  "غسولات البشرة": Sparkles,
  غسول: Sparkles,
  "مقشرات وماسك الوجه": Sparkles,
  مقشرات: Sparkles,
  "العناية بالشفاه": Heart,
  مرطب_شفاه: Heart,
  "روتين البشرة": ListChecks,
};

function getSubIcon(name: string) {
  for (const [key, Icon] of Object.entries(subcategoryIcons)) {
    if (name.includes(key)) return Icon;
  }
  return Layers;
}

function CategoryPage() {
  const { categoryId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { products, categories } = useShop();

  const isAll = categoryId === "all";
  const currentCat = categories.find((c) => c.id === categoryId);
  const unknownCategory = !isAll && !currentCat;
  const catTitle = currentCat?.name ?? (isAll ? "جميع المنتجات" : "القسم غير موجود");

  // في «جميع المنتجات» نعرض الأقسام الرئيسية، وداخل القسم نعرض أقسامه الفرعية
  const chips = useMemo(
    () => categories.filter((c) => (isAll ? !c.parent_id : c.parent_id === categoryId)),
    [categories, categoryId, isAll],
  );

  // القسم الفرعي من الرابط، ويُتجاهل إن لم يكن تابعاً لهذا القسم
  const selectedSub =
    !isAll && search.sub && chips.some((c) => c.id === search.sub) ? search.sub : "all";
  const sort: Sort = search.sort ?? "default";

  const setFilters = (next: { sub?: string; sort?: Sort }) => {
    const sub = "sub" in next ? next.sub : selectedSub;
    const nextSort = next.sort ?? sort;
    void navigate({
      to: ".",
      search: {
        ...(sub && sub !== "all" ? { sub } : {}),
        ...(nextSort !== "default" ? { sort: nextSort } : {}),
      },
      replace: true,
      resetScroll: false,
    });
  };

  const filteredProducts = useMemo(() => {
    const branch = isAll ? null : categoryBranch(categoryId, categories);
    const subBranch = selectedSub === "all" ? null : categoryBranch(selectedSub, categories);
    const inBranch = (ids: Set<string>, p: (typeof products)[number]) =>
      ids.has(p.category) || ids.has(p.subcategoryId ?? "");

    const list = products.filter((p) => {
      if (p.isActive === false) return false;
      if (branch && !inBranch(branch, p)) return false;
      if (subBranch && !inBranch(subBranch, p)) return false;
      return true;
    });

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [products, categoryId, categories, selectedSub, sort, isAll]);

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => setVisibleCount(PAGE_SIZE), [categoryId, selectedSub, sort]);

  const chipClass = (active: boolean) =>
    `flex min-w-[78px] shrink-0 flex-col items-center justify-center rounded-[14px] p-[10px_6px] transition-all active:scale-95 ${
      active
        ? "border border-[#157a7d] bg-[#e7f5f6] shadow-sm"
        : "border border-[#e0f0f2] bg-[#f2f9fa] hover:border-[#bde3e7]"
    }`;
  const chipBody = (name: string, Icon: typeof Layers, image?: string | null) => (
    <>
      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#d9f0f2] text-[#0f5e61]">
        {image ? (
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <Icon size={18} />
        )}
      </div>
      <span className="mt-1 line-clamp-1 text-center text-[0.72rem] font-bold text-[#1b2224]">
        {name}
      </span>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f8fbfc] py-4 pb-28 lg:py-8">
      <div className="container-shop">
        <ShoppingAdvisor />
        {/* مسار التنقل الصغير */}
        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold text-[#7b8a8e]">
          <Link to="/" className="hover:text-[#157a7d]">
            الرئيسية
          </Link>
          <ChevronLeft size={12} />
          <span className="text-[#1b2224]">{catTitle}</span>
        </div>

        {/* عنوان القسم وعدد منتجاته */}
        <div className="mb-4">
          <h1 className="text-xl font-black text-[#6e2246] sm:text-2xl">{catTitle}</h1>
          {currentCat?.description && (
            <p className="mt-1 text-xs leading-relaxed text-[#7b8a8e]">{currentCat.description}</p>
          )}
          <div className="mt-1.5 h-0.5 w-12 rounded-full bg-[#157a7d]" />
        </div>

        {unknownCategory ? (
          <div className="mx-auto max-w-sm rounded-2xl border border-[#e6eef0] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f9fa] text-[#157a7d]">
              <Layers size={24} />
            </div>
            <p className="text-sm font-bold text-[#1b2224]">هذا القسم غير متوفر حالياً</p>
            <Link
              to="/category/all"
              className="mt-4 inline-flex rounded-xl bg-[#157a7d] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f5e61]"
            >
              عرض كل المنتجات
            </Link>
          </div>
        ) : (
          <>
            {/* بطاقات الأقسام */}
            {chips.length > 0 && (
              <div className="mb-6">
                <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-2 pt-1">
                  {isAll ? (
                    chips.map((cat) => (
                      <Link key={cat.id} to={`/category/${cat.id}`} className={chipClass(false)}>
                        {chipBody(cat.name, getSubIcon(cat.name), cat.image)}
                      </Link>
                    ))
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-pressed={selectedSub === "all"}
                        onClick={() => setFilters({ sub: "all" })}
                        className={chipClass(selectedSub === "all")}
                      >
                        {chipBody("الكل", Layers)}
                      </button>
                      {chips.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={selectedSub === sub.id}
                          onClick={() => setFilters({ sub: sub.id })}
                          className={chipClass(selectedSub === sub.id)}
                        >
                          {chipBody(sub.name, getSubIcon(sub.name), sub.image)}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* شريط العدد والترتيب */}
            <div className="mb-6 flex items-center justify-between rounded-xl border border-[#e6eef0] bg-[#f2f9fa] px-3 py-2 text-xs font-bold text-[#0f5e61]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={15} />
                <span>{filteredProducts.length} منتج</span>
              </div>

              <select
                value={sort}
                onChange={(e) =>
                  setFilters({ sort: sortValues.find((v) => v === e.target.value) ?? "default" })
                }
                className="rounded-lg border border-[#e6eef0] bg-white px-2.5 py-1 text-xs font-bold text-[#1b2224] focus:outline-none"
                aria-label="ترتيب المنتجات"
              >
                <option value="default">الترتيب: الافتراضي</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </div>

            {/* شبكة المنتجات أو الحالة الفارغة */}
            {filteredProducts.length === 0 ? (
              <div className="mx-auto max-w-sm rounded-2xl border border-[#e6eef0] bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f9fa] text-[#157a7d]">
                  <Layers size={24} />
                </div>
                <p className="text-sm font-bold text-[#1b2224]">
                  {selectedSub === "all"
                    ? "لا توجد منتجات في هذا القسم حالياً"
                    : "لا توجد منتجات في هذا القسم الفرعي حالياً"}
                </p>
                {selectedSub === "all" ? (
                  <Link
                    to="/category/all"
                    className="mt-4 inline-flex rounded-xl bg-[#157a7d] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f5e61]"
                  >
                    عرض كل المنتجات
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFilters({ sub: "all" })}
                    className="mt-4 inline-flex rounded-xl bg-[#157a7d] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f5e61]"
                  >
                    عرض كل منتجات القسم
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {filteredProducts.slice(0, visibleCount).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                {visibleCount < filteredProducts.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    className="mx-auto mt-6 block rounded-xl border border-[#157a7d] bg-white px-6 py-2.5 text-sm font-bold text-[#157a7d] hover:bg-[#e7f5f6]"
                  >
                    عرض المزيد ({filteredProducts.length - visibleCount} منتج متبقٍ)
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
