import { useMemo, useState, useEffect, useRef } from "react";
import {
  Heart,
  Share2,
  ZoomIn,
  X,
  Truck,
  ShieldCheck,
  CreditCard,
  FileText,
  FlaskConical,
  Sparkles,
  ShoppingBag,
  Check,
} from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { StoreReviews } from "@/store/components/StoreReviews";
import { availableVariants, effectivePrice, findVariant } from "@/store/lib/variants";
import type { Product } from "@/store/types";
import { productUrl } from "@/store/lib/product-sharing";
import { normalizeWhatsApp } from "@/components/whatsapp";

export function ProductPage({ product }: { product: Product }) {
  const {
    addToCart,
    toggleFavorite,
    isFavorite,
    showToast,
    price: formatPrice,
    categories,
    profile,
  } = useShop();

  // خيارات المنتج (الحجم واللون)
  const sizeVariants = useMemo(() => availableVariants(product, "size"), [product]);
  const colorVariants = useMemo(() => availableVariants(product, "color"), [product]);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(sizeVariants[0]?.id);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(colorVariants[0]?.id);
  const variantId = [selectedSize, selectedColor].filter(Boolean).join("|") || undefined;
  const chosen = findVariant(product, variantId);

  // السعر والحسابات
  const unitPrice = effectivePrice(product, variantId);
  const oldPrice = product.oldPrice && product.oldPrice > unitPrice ? product.oldPrice : undefined;
  const discountPercent = oldPrice ? Math.round(((oldPrice - unitPrice) / oldPrice) * 100) : 0;
  const savingAmount = oldPrice ? oldPrice - unitPrice : 0;

  // معرض الصور
  const variantImage = chosen?.image;
  const galleryImages = useMemo(() => {
    if (variantImage) {
      return [variantImage, ...product.images.filter((i) => i !== variantImage)];
    }
    return product.images.length > 0 ? product.images : [profile.logoUrl];
  }, [variantImage, product.images, profile.logoUrl]);

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "ingredients" | "usage">("description");

  // المخزون والجاهزية
  const category = categories.find((c) => c.id === product.category);
  const fav = isFavorite(product.id);
  const optionsReady =
    !(product.variants ?? []).some((v) => v.type === "size") || Boolean(selectedSize);
  const colorsReady =
    !(product.variants ?? []).some((v) => v.type === "color") || Boolean(selectedColor);
  const maxStock = Math.min(99, product.stock ?? 0, chosen?.stock ?? product.stock ?? 0);
  const isAvailable = Boolean(product.inStock && maxStock > 0);

  // إعادة ضبط الصورة والكمية عند تغير الخيار
  const pickVariant = (id: string) => {
    if (colorVariants.some((v) => v.id === id)) {
      setSelectedColor(id);
      setActiveImage(0);
    } else {
      setSelectedSize(id);
      setActiveImage(0);
    }
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (maxStock > 0 && next > maxStock) return maxStock;
      return next;
    });
  };

  // إغلاق نافذة التكبير بالزر Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
    };
    if (isZoomOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isZoomOpen]);

  // المشاركة ونسخ الرابط
  const handleShare = async () => {
    const url = typeof window !== "undefined" ? productUrl(window.location.origin, product.id) : "";
    const shareData = {
      title: product.name,
      text: `شاهد ${product.name} في الشامي ستور`,
      url,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          await fallbackCopy(url);
        }
      }
    } else {
      await fallbackCopy(url);
    }
  };

  const fallbackCopy = async (url: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast("تم نسخ رابط المنتج ✓");
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("تم نسخ رابط المنتج ✓");
      }
    } catch {
      showToast("تعذر نسخ الرابط");
    }
  };

  // رابط واتساب للطلب المباشر
  const handleWhatsAppOrder = () => {
    const url = typeof window !== "undefined" ? productUrl(window.location.origin, product.id) : "";
    const waNumber = normalizeWhatsApp(profile.whatsapp) || normalizeWhatsApp(profile.phone);
    const totalPrice = unitPrice * quantity;

    let msg = "مرحباً، أرغب بطلب المنتج التالي:\n\n";
    msg += `🛍️ *${product.name}*\n`;
    if (chosen?.label) {
      msg += `🏷️ الخيار: ${chosen.label}\n`;
    }
    msg += `📦 الكمية: ${quantity}\n`;
    msg += `💰 سعر الوحدة: ${formatPrice(unitPrice)}\n`;
    msg += `💵 الإجمالي: ${formatPrice(totalPrice)}\n`;
    msg += `🔗 رابط المنتج: ${url}`;

    const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
    window.open(waLink, "_blank", "noopener,noreferrer");
  };

  // إضافة للسلة
  const handleAddToCart = () => {
    if (!isAvailable || !optionsReady || !colorsReady) return;
    addToCart(product.id, quantity, variantId);
    showToast(`تمت إضافة ${quantity} إلى السلة ✓`);
  };

  return (
    <div className="pd-page">
      {/* مسار التنقل (Breadcrumb) */}
      <nav className="pd-breadcrumb" aria-label="مسار التنقل">
        <Link to="/">الرئيسية</Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/category/${product.category}`}>{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="current">{product.name}</span>
      </nav>

      <main className="pd-container">
        <div className="pd-layout">
          {/* قسم معرض الصور */}
          <section className="pd-gallery">
            <div
              className="pd-main-image-wrap"
              onClick={() => setIsZoomOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setIsZoomOpen(true);
              }}
              aria-label="تكبير الصورة"
            >
              <button
                type="button"
                className="pd-zoom-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomOpen(true);
                }}
                aria-label="تكبير"
              >
                <ZoomIn size={18} />
              </button>

              <div className="pd-image-counter">
                <span>{activeImage + 1}</span> / <span>{galleryImages.length}</span>
              </div>

              <img
                src={galleryImages[activeImage] ?? profile.logoUrl}
                alt={product.name}
                className="pd-main-image"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="pd-thumbnails">
                {galleryImages.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`pd-thumb ${idx === activeImage ? "active" : ""}`}
                    aria-label={`صورة ${idx + 1}`}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* قسم معلومات المنتج والخيارات والشراء */}
          <section className="pd-info">
            {/* الشارات (القسم والماركة) */}
            <div className="pd-badges">
              {category && <span className="pd-badge category">{category.name}</span>}
              {product.brand && (
                <span className="pd-badge brand">
                  <Sparkles size={14} className="pd-brand-logo" />
                  {product.brand}
                </span>
              )}
              {product.isNew && <span className="pd-badge new">وصل حديثاً</span>}
            </div>

            {/* العنوان وزر المشاركة والمفضلة */}
            <div className="pd-title-row">
              <h1 className="pd-title">{product.name}</h1>
              <div className="pd-title-actions">
                <button
                  type="button"
                  className="pd-action-icon-btn"
                  onClick={handleShare}
                  aria-label="مشاركة المنتج"
                  title="مشاركة المنتج"
                >
                  <Share2 size={18} />
                </button>
                <button
                  type="button"
                  className={`pd-action-icon-btn ${fav ? "active-fav" : ""}`}
                  onClick={() => {
                    toggleFavorite(product.id);
                    showToast(fav ? "تمت الإزالة من المفضلة" : "أُضيف إلى المفضلة");
                  }}
                  aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                  title={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                >
                  <Heart size={18} className={fav ? "fill-current" : ""} />
                </button>
              </div>
            </div>

            {/* صندوق السعر والتوفير */}
            <div className="pd-pricing-box">
              <div className="pd-price-row">
                <span className="pd-current-price">{formatPrice(unitPrice)}</span>
                {oldPrice && (
                  <>
                    <span className="pd-old-price">{formatPrice(oldPrice)}</span>
                    <span className="pd-discount-badge">-{discountPercent}%</span>
                  </>
                )}
              </div>

              {oldPrice && savingAmount > 0 && (
                <div className="pd-saving-row">
                  <Check size={16} />
                  <span>توفير {formatPrice(savingAmount)}</span>
                </div>
              )}

              <div className="pd-total-row">
                <span className="pd-total-label">الإجمالي</span>
                <span className="pd-total-value">{formatPrice(unitPrice * quantity)}</span>
              </div>
            </div>

            {/* خيارات الحجم إن وجدت */}
            {sizeVariants.length > 0 && (
              <div className="pd-variant-group">
                <span className="pd-variant-label">اختر الحجم:</span>
                <div className="pd-variant-chips">
                  {sizeVariants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => pickVariant(v.id)}
                      className={`pd-chip ${selectedSize === v.id ? "active" : ""}`}
                    >
                      {v.label}
                      {v.price !== undefined && v.price !== product.price && (
                        <span className="pd-chip-price">({formatPrice(v.price)})</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* خيارات اللون إن وجدت */}
            {colorVariants.length > 0 && (
              <div className="pd-variant-group">
                <span className="pd-variant-label">اختر اللون:</span>
                <div className="pd-variant-chips">
                  {colorVariants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => pickVariant(v.id)}
                      className={`pd-chip-color ${selectedColor === v.id ? "active" : ""}`}
                      aria-label={v.label}
                    >
                      {v.image ? (
                        <img src={v.image} alt="" className="pd-color-swatch-img" />
                      ) : (
                        <span
                          className="pd-color-swatch"
                          style={{ backgroundColor: v.colorHex || "#ccc" }}
                        />
                      )}
                      <span>{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* مؤشر حالة التوفر في المخزون (نص فقط دون فضح عدد القطع) */}
            <div className="pd-stock-row">
              <span className={`pd-stock-indicator ${isAvailable ? "in-stock" : "out-stock"}`} />
              <span className={`pd-stock-text ${isAvailable ? "" : "out"}`}>
                {isAvailable ? "متوفر" : "غير متوفر"}
              </span>
            </div>

            {/* صف الأزرار التفاعلي: أضف للسلة والعداد + زر واتساب */}
            <div className="pd-actions-row">
              <div className="pd-split-cart-btn">
                <button
                  type="button"
                  className="pd-split-add"
                  disabled={!isAvailable || !optionsReady || !colorsReady}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} />
                  <span>{isAvailable ? "أضف للسلة" : "نفدت الكمية"}</span>
                </button>
                <div className="pd-split-qty">
                  <button
                    type="button"
                    className="pd-split-qty-btn"
                    disabled={quantity <= 1 || !isAvailable}
                    onClick={() => handleQuantityChange(-1)}
                    aria-label="تقليل"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    className="pd-split-qty-input"
                    value={quantity}
                    readOnly
                    aria-label="الكمية"
                  />
                  <button
                    type="button"
                    className="pd-split-qty-btn"
                    disabled={quantity >= maxStock || !isAvailable}
                    onClick={() => handleQuantityChange(1)}
                    aria-label="زيادة"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="pd-btn-whatsapp"
                disabled={!isAvailable}
                onClick={handleWhatsAppOrder}
                title="طلب مباشر عبر واتساب"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="pd-wa-icon">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <span>واتساب</span>
              </button>
            </div>

            {/* شارات الثقة */}
            <div className="pd-trust-badges">
              <div className="pd-trust-item">
                <Truck size={22} />
                <span>شحن سريع</span>
              </div>
              <div className="pd-trust-item">
                <ShieldCheck size={22} />
                <span>أصلي 100%</span>
              </div>
              <div className="pd-trust-item">
                <CreditCard size={22} />
                <span>دفع آمن</span>
              </div>
            </div>
          </section>
        </div>

        {/* قسم التبويبات الثلاثة: الوصف، المكونات، طريقة الاستخدام */}
        <section className="pd-tabs-section">
          <div className="pd-tabs-header">
            <button
              type="button"
              className={`pd-tab-btn ${activeTab === "description" ? "active" : ""}`}
              onClick={() => setActiveTab("description")}
            >
              <FileText size={17} />
              <span>الوصف</span>
            </button>
            {product.ingredients?.trim() && (
              <button
                type="button"
                className={`pd-tab-btn ${activeTab === "ingredients" ? "active" : ""}`}
                onClick={() => setActiveTab("ingredients")}
              >
                <FlaskConical size={17} />
                <span>المكونات</span>
              </button>
            )}
            {product.usage?.trim() && (
              <button
                type="button"
                className={`pd-tab-btn ${activeTab === "usage" ? "active" : ""}`}
                onClick={() => setActiveTab("usage")}
              >
                <Sparkles size={17} />
                <span>طريقة الاستخدام</span>
              </button>
            )}
          </div>

          <div className="pd-tabs-body">
            {activeTab === "description" && (
              <div className="pd-tab-panel active">
                <p className="pd-text-content">{product.description}</p>
                {product.notes.length > 0 && (
                  <div className="pd-notes-wrap">
                    <span className="pd-notes-label">الملاحظات العطرية:</span>
                    <div className="pd-notes-list">
                      {product.notes.map((n) => (
                        <span key={n} className="pd-note-tag">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "ingredients" && product.ingredients?.trim() && (
              <div className="pd-tab-panel active">
                <p className="pd-text-content">{product.ingredients}</p>
              </div>
            )}

            {activeTab === "usage" && product.usage?.trim() && (
              <div className="pd-tab-panel active">
                <p className="pd-text-content">{product.usage}</p>
              </div>
            )}
          </div>
        </section>

        {/* تقييمات المنتج */}
        <StoreReviews productId={product.id} />
      </main>

      {/* نافذة التكبير (Modal Zoom) */}
      {isZoomOpen && (
        <div
          className="pd-zoom-modal active"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="تكبير الصورة"
        >
          <button
            type="button"
            className="pd-close-zoom"
            onClick={() => setIsZoomOpen(false)}
            aria-label="إغلاق التكبير"
          >
            <X size={26} />
          </button>
          <img
            src={galleryImages[activeImage] ?? profile.logoUrl}
            alt={product.name}
            className="pd-zoomed-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
