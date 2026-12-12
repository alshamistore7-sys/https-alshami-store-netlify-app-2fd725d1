import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Star, CheckCircle2, ShoppingCart } from "lucide-react";
import type { Product } from "@/store/types";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";
import { ProductOptionsDialog } from "./ProductOptionsDialog";

export function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`التقييم ${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(rating)
              ? "fill-brand-400 text-brand-400"
              : "fill-ink-100 text-ink-100"
          }
        />
      ))}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const {
    cart,
    addToCart,
    toggleFavorite,
    isFavorite,
    showToast,
    profile,
    price: formatPrice,
  } = useShop();

  const [showOptions, setShowOptions] = useState(false);
  const fav = isFavorite(product.id);

  const hasVariants = Boolean(product.variants?.length);

  // حساب الكمية الموجودة في السلة للمنتج العادي فقط.
  const existingInCart =
    cart.find(
      (item) => item.productId === product.id && !item.variantId,
    )?.quantity ?? 0;

  // نفس القيمة الاحتياطية المستخدمة في ShopContext.
  const currentStock = product.stock ?? 99;

  const remainingStock = Math.max(0, currentStock - existingInCart);

  // المنتجات ذات الخيارات تعتمد على مخزون الخيارات،
  // ولا نعطل زر فتح النافذة بسبب مخزون المنتج العام.
  const isOutOfStock = hasVariants
    ? !product.inStock
    : !product.inStock || currentStock <= 0 || remainingStock <= 0;

  const handleAction = () => {
    if (!product.inStock) {
      showToast("عذراً، هذا المنتج غير متوفر حالياً");
      return;
    }

    // فتح نافذة الخيارات بدلاً من الانتقال إلى صفحة المنتج.
    if (hasVariants) {
      setShowOptions(true);
      return;
    }

    if (remainingStock <= 0) {
      showToast("عذراً، لا توجد كمية إضافية متاحة من هذا المنتج");
      return;
    }

    addToCart(product.id, 1);
    showToast("أُضيف المنتج إلى السلة");
  };

  return (
    <>
      <article className="card-shop group relative flex flex-col overflow-hidden hover:-translate-y-1.5 hover:shadow-lift">
        {/* شارات المنتج */}
        <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1 sm:left-3 sm:top-3">
          {product.isNew && (
            <span className="rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold text-brand-300 sm:px-2.5 sm:text-[11px]">
              جديد
            </span>
          )}

          {product.isBestSeller && (
            <span className="rounded-full bg-brand-400 px-2 py-0.5 text-[10px] font-bold text-ink-900 sm:px-2.5 sm:text-[11px]">
              الأكثر مبيعاً
            </span>
          )}

          {product.oldPrice && product.oldPrice > product.price && (
            <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-primary-foreground sm:px-2.5 sm:text-[11px]">
              خصم{" "}
              {Math.round(
                ((product.oldPrice - product.price) / product.oldPrice) * 100,
              )}
              %
            </span>
          )}
        </div>

        {/* زر المفضلة */}
        <Button
          variant="unstyled"
          size="unstyled"
          type="button"
          onClick={() => {
            toggleFavorite(product.id);
            showToast(
              fav ? "تمت الإزالة من المفضلة" : "أُضيف إلى المفضلة",
            );
          }}
          aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
          className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90 text-ink-900 shadow-card backdrop-blur transition-all duration-300 hover:scale-110 hover:text-destructive sm:right-3 sm:top-3 sm:h-9 sm:w-9"
        >
          {fav ? (
            <CheckCircle2 size={16} className="text-destructive" />
          ) : (
            <HeartIcon />
          )}
        </Button>

        {/* صورة المنتج */}
        <Link
          to={`/product/${product.id}`}
          className="block overflow-hidden bg-muted"
        >
          <img
            src={product.image || profile.logoUrl}
            alt={product.name}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* محتوى البطاقة */}
        <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
          <span className="line-clamp-1 text-[11px] font-semibold text-brand-600 sm:text-xs">
            {product.brand}
          </span>

          <Link
            to={`/product/${product.id}`}
            className="font-display line-clamp-2 text-xs font-bold leading-snug hover:text-brand-600 sm:text-sm md:text-base"
          >
            {product.name}
          </Link>

          <div className="flex items-center gap-1.5">
            <StarRating rating={product.rating} size={12} />
            <span className="text-[10px] text-ink-700/70 sm:text-xs">
              ({product.reviewsCount} تقييم)
            </span>
          </div>

          <p className="line-clamp-1 text-xs text-ink-700/80 sm:line-clamp-2">
            {product.description}
          </p>

          {/* السعر وزر الإضافة */}
          <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col">
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-[10px] text-ink-700/50 line-through sm:text-xs">
                  {formatPrice(product.oldPrice)}
                </span>
              )}

              <span className="text-sm font-extrabold text-ink-900 sm:text-base md:text-lg">
                {formatPrice(product.price)}
              </span>
            </div>

            <Button
              variant="unstyled"
              size="unstyled"
              type="button"
              disabled={isOutOfStock}
              onClick={handleAction}
              className="btn-gold flex items-center justify-center gap-1.5 !px-2.5 !py-1.5 text-[11px] sm:!px-3.5 sm:!py-2 sm:text-xs"
            >
              <ShoppingCart size={14} className="shrink-0" />

              <span>
                {!product.inStock
                  ? "غير متوفر"
                  : !hasVariants && remainingStock <= 0
                    ? "نفدت الكمية"
                    : hasVariants
                      ? "اختر الخيارات"
                      : "أضف إلى السلة"}
              </span>
            </Button>
          </div>
        </div>
      </article>

      {/* نافذة خيارات المنتج */}
      {showOptions && (
        <ProductOptionsDialog
          product={product}
          onClose={() => setShowOptions(false)}
        />
      )}
    </>
  );
}

function HeartIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  return (
    <div className="toast-shop fixed bottom-6 right-1/2 z-[60] flex translate-x-1/2 items-center gap-3 rounded-2xl bg-ink-900 px-5 py-3 text-sm font-bold text-brand-200 shadow-lift animate-fadeUp">
      <CheckCircle2 size={18} className="text-brand-400" />
      {message}

      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={onClose}
        aria-label="إغلاق"
        className="text-brand-200/70 hover:text-brand-200"
      >
        <X size={16} />
      </Button>
    </div>
  );
}
