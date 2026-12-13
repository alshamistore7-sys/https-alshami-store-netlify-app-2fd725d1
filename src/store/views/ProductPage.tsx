import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import {
  Minus,
  Plus,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
RotateCcw,
CheckCircle2,
Share2,
Link2,
} from "lucide-react";
import { StarRating } from "@/store/components/ProductCard";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { StoreReviews } from "@/store/components/StoreReviews";
import { availableVariants, effectivePrice, findVariant } from "@/store/lib/variants";
import type { Product } from "@/store/types";
import { productUrl, whatsappShareUrl } from "@/store/lib/product-sharing";
export function ProductPage({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, showToast, price: formatPrice, categories, profile } = useShop();
  const sizeVariants = useMemo(() => availableVariants(product, "size"), [product]);
  const colorVariants = useMemo(() => availableVariants(product, "color"), [product]);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(sizeVariants[0]?.id);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(colorVariants[0]?.id);
  const variantId = [selectedSize, selectedColor].filter(Boolean).join("|") || undefined;
  const chosen = findVariant(product, variantId);
  const price = effectivePrice(product, variantId);
  const variantImage = chosen?.image;
  const galleryImages = variantImage
    ? [variantImage, ...product.images.filter((i) => i !== variantImage)]
    : product.images.length
      ? product.images
      : [profile.logoUrl];
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const category = categories.find((c) => c.id === product.category);
  const fav = isFavorite(product.id);
  const oldPrice = product.oldPrice && product.oldPrice > price ? product.oldPrice : undefined;
  const optionsReady = !(product.variants ?? []).some((v) => v.type === "size") || Boolean(selectedSize);
  const colorsReady = !(product.variants ?? []).some((v) => v.type === "color") || Boolean(selectedColor);
  const maxQuantity = Math.min(99, product.stock ?? 0, chosen?.stock ?? product.stock ?? 0);

  const pickVariant = (id: string) => {
    if (colorVariants.some((v) => v.id === id)) {
      setSelectedColor(id);
      setActiveImage(0);
    } else {
      setSelectedSize(id);
      setActiveImage(0);
    }
  };
  const handleShare = () => {
    const url = productUrl(window.location.origin, product.id);
    const shareUrl = whatsappShareUrl(url, product.name, formatPrice(price));
    window.open(shareUrl, "_blank");
  };

  const handleCopyLink = async () => {
    const url = productUrl(window.location.origin, product.id);
    try {
      await navigator.clipboard.writeText(url);
      showToast("تم نسخ رابط المنتج!");
    } catch {
      showToast("تعذر نسخ الرابط");
    }
  };

  return (
    <div className="container-shop py-10">
      <nav
        className="mb-8 flex items-center gap-2 text-sm text-ink-700/70"
        aria-label="مسار التنقل"
      >
        <Link to="/" className="hover:text-brand-600">
          الرئيسية
        </Link>
        <span>/</span>
        <Link to={`/category/${product.category}`} className="hover:text-brand-600">
          {category?.name}
        </Link>
        <span>/</span>
        <span className="font-bold text-ink-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div className="card-shop overflow-hidden bg-muted">
            <img
              src={galleryImages[activeImage]}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>
          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {galleryImages.map((src, i) => (
                <Button
                  variant="unstyled"
                  size="unstyled"
                  key={src + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`overflow-hidden rounded-2xl border-2 transition-all ${
                    i === activeImage
                      ? "border-brand-400 shadow-gold"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`صورة ${i + 1}`}
                >
                  <img src={src} alt="" className="h-20 w-20 object-cover" />
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <span className="badge-shop">{product.brand}</span>
            {product.isNew && (
              <span className="rounded-full bg-ink-900 px-3 py-1 text-xs font-bold text-brand-300">
                وصل حديثاً
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">{product.name}</h1>

          <div className="flex flex-wrap items-center gap-3">
            <StarRating rating={product.rating} size={18} />
            <span className="text-sm font-bold text-ink-900">{product.rating}</span>
            <span className="text-sm text-ink-700/70">({product.reviewsCount} تقييم)</span>
          </div>

          <div className="flex items-end gap-3">
            <span className="text-3xl font-extrabold text-ink-900">{formatPrice(price)}</span>
            {oldPrice && (
              <>
                <span className="text-lg text-ink-700/50 line-through">
                  {formatPrice(oldPrice)}
                </span>
                <span className="rounded-full bg-destructive px-3 py-1 text-xs font-bold text-primary-foreground">
                  وفّر {formatPrice(oldPrice - price)}
                </span>
              </>
            )}
          </div>

          <p className="text-lg leading-relaxed text-ink-700/90">{product.description}</p>

          {sizeVariants.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink-900">اختر الحجم:</span>
              <div className="flex flex-wrap gap-2">
                {sizeVariants.map((v) => (
                  <Button
                    variant="unstyled"
                    size="unstyled"
                    key={v.id}
                    type="button"
                    onClick={() => pickVariant(v.id)}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition-all duration-300 ${
                      selectedSize === v.id
                        ? "border-brand-400 bg-brand-50 text-brand-700 shadow-gold"
                        : "border-ink-100 bg-card text-ink-700 hover:border-brand-200"
                    }`}
                  >
                    {v.label}
                    {v.price !== undefined && v.price !== product.price && (
                      <span className="mr-1.5 text-xs text-brand-600">
                        ({formatPrice(v.price)})
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {colorVariants.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink-900">اختر اللون:</span>
              <div className="flex flex-wrap gap-3">
                {colorVariants.map((v) => (
                  <Button
                    variant="unstyled"
                    size="unstyled"
                    key={v.id}
                    type="button"
                    onClick={() => pickVariant(v.id)}
                    aria-label={v.label}
                    className={`flex items-center gap-2 rounded-full border-2 py-1.5 pl-4 pr-1.5 text-sm font-bold transition-all duration-300 ${
                      selectedColor === v.id
                        ? "border-brand-400 bg-brand-50 text-brand-700 shadow-gold"
                        : "border-ink-100 bg-card text-ink-700 hover:border-brand-200"
                    }`}
                  >
                    {v.image ? (
                      <img src={v.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <span
                        className="h-8 w-8 rounded-full border border-ink-100"
                        style={{ backgroundColor: v.colorHex }}
                      />
                    )}
                    {v.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {product.ingredients?.trim() && (
            <div>
              <h2 className="mb-1 text-sm font-bold">المكونات</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{product.ingredients}</p>
            </div>
          )}
          {product.usage?.trim() && (
            <div>
              <h2 className="mb-1 text-sm font-bold">طريقة الاستخدام</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{product.usage}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {product.notes.map((n) => (
              <span
                key={n}
                className="rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-700"
              >
                {n}
              </span>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-full border border-ink-100 bg-card p-1 shadow-sm">
              <Button
                variant="unstyled"
                size="unstyled"
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="grid h-10 w-10 place-items-center rounded-full text-ink-900 transition-colors hover:bg-muted"
                aria-label="تقليل الكمية"
              >
                <Minus size={16} />
              </Button>
              <span className="w-10 text-center text-lg font-bold">{quantity}</span>
              <Button
                variant="unstyled"
                size="unstyled"
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                className="grid h-10 w-10 place-items-center rounded-full text-ink-900 transition-colors hover:bg-muted"
                aria-label="زيادة الكمية"
              >
                <Plus size={16} />
              </Button>
            </div>

            <Button
              variant="unstyled"
              size="unstyled"
              type="button"
              disabled={!product.inStock || !optionsReady || !colorsReady || maxQuantity < 1}
              onClick={() => {
                addToCart(product.id, quantity, variantId);
                showToast("أُضيف المنتج إلى السلة");
              }}
              className="btn-gold flex-1"
            >
              <ShoppingBag size={18} />
              {product.inStock ? "أضف إلى السلة" : "نفدت الكمية"}
            </Button>

            <Button
              variant="unstyled"
              size="unstyled"
              type="button"
              onClick={() => {
                toggleFavorite(product.id);
                showToast(fav ? "تمت الإزالة من المفضلة" : "أُضيف إلى المفضلة");
              }}
              aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
              className={`grid h-12 w-12 place-items-center rounded-full border-2 transition-all duration-300 hover:scale-105 ${
                fav
                  ? "border-destructive bg-destructive/10 text-destructive"
                  : "border-ink-100 bg-card text-ink-700 hover:border-destructive hover:text-destructive"
              }`}
            >
              {fav ? <CheckCircle2 size={20} /> : <Heart size={20} />}
            </Button>
          </div> <div className="mt-2 flex flex-wrap items-center gap-3">
  <Button
    variant="unstyled"
    size="unstyled"
    type="button"
    onClick={handleShare}
    className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-green-500 bg-green-50 px-4 py-3 text-sm font-bold text-green-700"
  >
    <Share2 size={18} /> مشاركة عبر واتساب
  </Button>
  <Button
    variant="unstyled"
    size="unstyled"
    type="button"
    onClick={handleCopyLink}
    className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink-100 bg-card px-4 py-3 text-sm font-bold text-ink-700"
  >
    <Link2 size={18} /> نسخ الرابط
  </Button>
</div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Truck, text: "شحن سريع 2-4 أيام" },
              { icon: ShieldCheck, text: "منتج أصلي مضمون" },
              { icon: RotateCcw, text: "إرجاع خلال 14 يوم" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-xs font-semibold text-ink-700"
              >
                <Icon size={18} className="shrink-0 text-brand-600" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>
      <StoreReviews productId={product.id} />
    </div>
  );
}
