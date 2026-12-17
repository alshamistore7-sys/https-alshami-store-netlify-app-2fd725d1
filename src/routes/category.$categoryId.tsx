import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useShop } from "@/store/context/ShopContext";
import { categoryBranch } from "@/store/lib/catalog-rules";
import { Link } from "@/store/components/Link";
import { pageHead, profileFromMatches } from "@/store/metadata";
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

export const Route = createFileRoute("/category/$categoryId")({
  head: ({ params, matches }) =>
    pageHead(
      "قسم " + params.categoryId,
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
  const { products, categories } = useShop();

  const currentCat = categories.find((c) => c.id === categoryId);
  const catTitle = currentCat?.name ?? (categoryId === "all" ? "جميع المنتجات" : "منتجات القسم");

  // الأقسام الفرعية التابعة لهذا القسم
  const subcategories = useMemo(() => {
    return categories.filter((c) => c.parent_id === categoryId);
  }, [categories, categoryId]);

  // القسم الفرعي المختار للفلترة الفورية
  const [selectedSub, setSelectedSub] = useState<string>("all");
  const [sort, setSort] = useState<"default" | "price-asc" | "price-desc" | "rating">("default");

  // تصفية المنتجات فورياً
  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (categoryId !== "all") {
        const branch = categoryBranch(categoryId, categories);
        const inCat = branch.has(p.category) || branch.has(p.subcategoryId ?? "");
        if (!inCat) return false;
      }
      if (selectedSub !== "all") {
        return p.category === selectedSub || p.subcategoryId === selectedSub;
      }
      return true;
    });

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [products, categoryId, categories, selectedSub, sort]);

  return (
    <div className="min-h-screen bg-[#fcfdfd] py-4 pb-28 lg:py-8">
      <div className="container-shop">
        {/* مسار التنقل الصغير */}
        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold text-[#7b8a8e]">
          <Link to="/" className="hover:text-[#157a7d]">
            الرئيسية
          </Link>
          <ChevronLeft size={12} />
          <span className="text-[#0e2c2f]">{catTitle}</span>
        </div>

        {/* عنوان القسم الرئيسي بتصميم هادئ */}
        <div className="mb-4">
          <h1 className="text-xl font-black text-[#0e2c2f] sm:text-2xl">
            {catTitle}
          </h1>
          <div className="mt-1.5 h-0.5 w-12 rounded-full bg-[#157a7d]" />
        </div>

        {/* بطاقات الأقسام الفرعية بالأيقونات */}
        {subcategories.length > 0 && (
          <div className="mb-6">
            <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-2 pt-1">
              {/* بطاقة الكل */}
              <button
                type="button"
                onClick={() => setSelectedSub("all")}
                className={`flex min-w-[72px] shrink-0 flex-col items-center justify-center rounded-[14px] p-[10px_6px] transition-all active:scale-95 ${
                  selectedSub === "all"
                    ? "border border-[#157a7d] bg-[#e7f5f6] shadow-sm"
                    : "border border-[#e0f0f2] bg-[#f2f9fa] hover:border-[#bde3e7]"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9f0f2] text-[#0f5e61]">
                  <Layers size={18} />
                </div>
                <span className="mt-1 text-center font-['Cairo'] text-[0.72rem] font-bold text-[#1f2a2d]">
                  الكل
                </span>
              </button>

              {/* بطاقات باقي الأقسام الفرعية */}
              {subcategories.map((sub) => {
                const Icon = getSubIcon(sub.name);
                const active = selectedSub === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSub(sub.id)}
                    className={`flex min-w-[78px] shrink-0 flex-col items-center justify-center rounded-[14px] p-[10px_6px] transition-all active:scale-95 ${
                      active
                        ? "border border-[#157a7d] bg-[#e7f5f6] shadow-sm"
                        : "border border-[#e0f0f2] bg-[#f2f9fa] hover:border-[#bde3e7]"
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9f0f2] text-[#0f5e61]">
                      <Icon size={18} />
                    </div>
                    <span className="mt-1 line-clamp-1 text-center font-['Cairo'] text-[0.72rem] font-bold text-[#1f2a2d]">
                      {sub.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* شريط الفلترة والترتيب */}
        <div className="mb-6 flex items-center justify-between rounded-xl border border-[#e6eef0] bg-[#f2f9fa] px-3 py-2 text-xs font-bold text-[#0f5e61]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} />
            <span>{filteredProducts.length} منتج</span>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-lg border border-[#d2e5e8] bg-white px-2.5 py-1 text-xs font-bold text-[#1f2a2d] focus:outline-none"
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
          <div className="mx-auto max-w-sm rounded-2xl border border-[#e5eff1] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f9fa] text-[#157a7d]">
              <Layers size={24} />
            </div>
            <p className="text-sm font-bold text-[#0e2c2f]">
              لا توجد منتجات في هذا القسم الفرعي حالياً
            </p>
            <button
              type="button"
              onClick={() => setSelectedSub("all")}
              className="mt-4 inline-flex rounded-xl bg-[#157a7d] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f5e61]"
            >
              عرض كل منتجات القسم
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
