import { Button } from "@/components/ui/button";
import { X, Star, CheckCircle2 } from "lucide-react";
import type { Product } from "@/store/types";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";
import { useRouter } from "@tanstack/react-router";

export function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`التقييم ${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(rating) ? "fill-brand-400 text-brand-400" : "fill-ink-100 text-ink-100"
          }
        />
      ))}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, showToast, price: formatPrice } = useShop();
  const fav = isFavorite(product.id);
  const router = useRouter();

  return (
    <article className="card-shop group relative flex flex-col overflow-hidden hover:-translate-y-1.5 hover:shadow-lift">
      <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
        {product.isNew && (
          <span className="rounded-full bg-ink-900 px-3 py-1 text-[11px] font-bold text-brand-300">
            جديد
          </span>
        )}
        {product.isBestSeller && (
          <span className="rounded-full bg-brand-400 px-3 py-1 text-[11px] font-bold text-ink-900">
            الأكثر مبيعاً
          </span>
        )}
        {product.oldPrice && product.oldPrice > product.price && (
          <span className="rounded-full bg-destructive px-3 py-1 text-[11px] font-bold text-primary-foreground">
            خصم {Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%
          </span>
        )}
      </div>

      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={() => {
          toggleFavorite(product.id);
          showToast(fav ? "تمت الإزالة من المفضلة" : "أُضيف إلى المفضلة");
        }}
        aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-card/90 text-ink-900 shadow-card backdrop-blur transition-all duration-300 hover:scale-110 hover:text-destructive"
      >
        {fav ? <CheckCircle2 size={18} className="text-destructive" /> : <HeartIcon />}
      </Button>

      <Link to={`/product/${product.id}`} className="block overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-xs font-semibold text-brand-600">{product.brand}</span>
        <Link
          to={`/product/${product.id}`}
          className="font-display text-lg font-bold leading-snug hover:text-brand-600"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-xs text-ink-700/70">({product.reviewsCount} تقييم)</span>
        </div>
        <p className="line-clamp-2 text-sm text-ink-700/80">{product.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div className="flex flex-col">
            {product.oldPrice && (
              <span className="text-xs text-ink-700/50 line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
            <span className="text-lg font-extrabold text-ink-900">
              {formatPrice(product.price)}
            </span>
          </div>
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            disabled={!product.inStock}
            onClick={() => {
              if (product.variants?.length) { void router.navigate({ to: "/product/$productId", params: { productId: product.id } }); return; }
              addToCart(product.id);
              showToast("أُضيف المنتج إلى السلة");
            }}
            className="btn-gold !px-5 !py-2.5 text-xs"
          >
            {product.inStock ? product.variants?.length ? "اختر الخيارات" : "أضف إلى السلة" : "غير متوفر"}
          </Button>
        </div>
      </div>
    </article>
  );
}

function HeartIcon() {
  return (
    <svg
      width="18"
      height="18"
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

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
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
