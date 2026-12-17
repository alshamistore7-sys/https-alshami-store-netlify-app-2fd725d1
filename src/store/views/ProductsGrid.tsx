import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/store/components/ProductCard";
import { SectionTitle } from "@/store/views/HomePage";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "@/store/components/Link";

export function ProductsGrid({
  title,
  kicker,
  products,
  sort,
  onSortChange,
  showCount = false,
}: {
  title: string;
  kicker: string;
  products: ReturnType<typeof useShop>["products"];
  sort?: "price-asc" | "price-desc" | "rating" | "default";
  onSortChange?: (sort: "price-asc" | "price-desc" | "rating" | "default") => void;
  showCount?: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(24);
  useEffect(() => setVisibleCount(24), [title]);
  return (
    <div className="container-shop py-12">
      <SectionTitle kicker={kicker} title={title} />

      {showCount && products.length > 0 && (
        <p className="mb-6 text-center text-sm font-bold text-brand-700">
          {products.length} منتج
        </p>
      )}

      {onSortChange && (
        <div className="mb-8 flex items-center justify-center gap-3">
          <SlidersHorizontal size={18} className="text-brand-600" />

          <select
            value={sort ?? "default"}
            onChange={(e) =>
              onSortChange(
                e.target.value as
                  | "price-asc"
                  | "price-desc"
                  | "rating"
                  | "default",
              )
            }
            className="rounded-full border border-ink-100 bg-card px-4 py-2 text-sm font-semibold text-ink-900 focus:border-brand-400 focus:outline-none"
            aria-label="ترتيب المنتجات"
          >
            <option value="default">الترتيب: الافتراضي</option>
            <option value="rating">الأعلى تقييماً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      )}

      {products.length === 0 ? (
        <div className="card-shop mx-auto max-w-md p-10 text-center">
          <p className="text-lg font-bold text-ink-900">
            {title.includes("البحث")
              ? "لا توجد نتائج مطابقة"
              : "لا توجد منتجات في هذا القسم بعد"}
          </p>

          <p className="mt-2 text-sm text-ink-700/70">
            جرّب البحث بكلمة أخرى أو استعرض الأقسام المختلفة.
          </p>

          <Link to="/category/all" className="btn-shop mt-5">
            عرض كل المنتجات
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.slice(0, visibleCount).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {visibleCount < products.length && (
            <button
              type="button"
              className="btn-outline mx-auto mt-8 block"
              onClick={() => setVisibleCount((count) => count + 24)}
            >
              عرض المزيد ({Math.min(24, products.length - visibleCount)} من {products.length - visibleCount})
            </button>
          )}
        </>
      )}
    </div>
  );
}
