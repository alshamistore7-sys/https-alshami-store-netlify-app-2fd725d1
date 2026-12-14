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
import { getWhatsAppLink } from "@/components/whatsapp";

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
  const variants = useMemo(() => availableVariants(product), [product]);
  const hasVariants = variants.length > 0;

  const sizeOptions = useMemo(() => {
    const list: string[] = [];
    for (const v of variants) {
      if (v.size && !list.includes(v.size)) list.push(v.size);
    }
    return list;
  }, [variants]);

  const colorOptions = useMemo(() => {
    const list: Array<{ name: string; colorCode?: string; image?: string }> = [];
    for (const v of variants) {
      if (v.color && !list.some((c) => c.name === v.color)) {
        list.push({
          name: v.color,
          colorCode: v.color_code || undefined,
          image: v.color_image || v.image || undefined,
        });
      }
    }
    return list;
  }, [variants]);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "ingredients" | "usage" | "reviews">("desc");

  // التحديد التلقائي للخيار الأول عند التحميل
  useEffect(() => {
    if (sizeOptions.length > 0 && !selectedSize) {
      setSelectedSize(sizeOptions[0] ?? null);
    }
    if (colorOptions.length > 0 && !selectedColor) {
      setSelectedColor(colorOptions[0]?.name ?? null);
    }
  }, [sizeOptions, colorOptions, selectedSize, selectedColor]);

  // إغلاق نافذة التكبير بالزر Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
    };
    if (isZoomOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isZoomOpen]);

  const chosen = useMemo(
    () => findVariant(product, selectedSize, selectedColor),
    [product, selectedSize, selectedColor]
  );

  const variantId = chosen?.id;
  const unitPrice = effectivePrice(product, variantId);
  const oldPrice = product.compare_at_price && product.compare_at_price > unitPrice ? product.compare_at_price : null;
  const discountPercent = oldPrice ? Math.round(((oldPrice - unitPrice) / oldPrice) * 100) : 0;
  const savings = oldPrice ? oldPrice - unitPrice : 0;

  // فحص المخزون والتوفر
  const stockCount = chosen ? (chosen.stock ?? 0) : (product.stock ?? 0);
  const isAvailable = stockCount > 0;
  const optionsReady = sizeOptions.length === 0 || selectedSize !== null;
  const colorsReady = colorOptions.length === 0 || selectedColor !== null;

  // معرض الصور
  const galleryImages = useMemo(() => {
    const list: string[] = [];
    if (chosen?.image) list.push(chosen.image);
    if (product.image && !list.includes(product.image)) list.push(product.image);
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list;
  }, [product, chosen]);

  // إذا تغير الخيار ولديه صورة خاصة، انتقل إليها
  useEffect(() => {
    if (chosen?.image) {
      const idx = galleryImages.indexOf(chosen.image);
      if (idx !== -1) setActiveImage(idx);
    }
  }, [chosen, galleryImages]);

  // بيانات التصنيف والماركة
  const categoryName = useMemo(() => {
    if (!product.category_id) return null;
    return categories.find((c) => c.id === product.category_id)?.name ?? null;
  }, [product.category_id, categories]);

  const brandName = product.brand || null;
  const isFav = isFavorite(product.id);

  // مشاركة رابط المنتج
  const handleShare = async () => {
    const url = typeof window !== "undefined" ? productUrl(window.location.origin, product.id) : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: product.short_description || product.name,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("تم نسخ رابط المنتج إلى الحافظة ✓");
      }
    } catch {
      showToast("تعذر نسخ الرابط");
    }
  };

  // رابط واتساب للطلب المباشر
  const handleWhatsAppOrder = () => {
    const url = typeof window !== "undefined" ? productUrl(window.location.origin, product.id) : "";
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

    const rawPhone = profile.whatsapp || profile.phone;
    const waLink = getWhatsAppLink(rawPhone, msg) || `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waLink, "_blank", "noopener,noreferrer");
  };

  // إضافة للسلة
  const handleAddToCart = () => {
    if (!isAvailable || !optionsReady || !colorsReady) return;
    addToCart(product.id, quantity, variantId);
    showToast(`تمت إضافة ${quantity} إلى السلة ✓`);
  };

  const handleQtyMinus = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleQtyPlus = () => {
    if (quantity < stockCount) setQuantity((q) => q + 1);
  };

  return (
    <div className="pd-page" dir="rtl">
      {/* شريط مسار التنقل (Breadcrumb) */}
      <nav className="pd-breadcrumb" aria-label="مسار التنقل">
        <Link to="/">الرئيسية</Link>
        <span>/</span>
        {categoryName && (
          <>
            <Link to={`/category/${product.category_id}`}>{categoryName}</Link>
            <span>/</span>
          </>
        )}
        <span className="current">{product.name}</span>
      </nav>

      <div className="pd-container">
        <div className="pd-layout">
          {/* قسم المعرض والصور */}
          <div className="pd-gallery">
            <div
              className="pd-main-image-wrap"
              onClick={() => setIsZoomOpen(true)}
              role="button"
              tabIndex={0}
              aria-label="تكبير صورة المنتج"
              onKeyDown={(e) => e.key === "Enter" && setIsZoomOpen(true)}
            >
              <img
                src={galleryImages[activeImage] ?? profile.logoUrl}
                alt={product.name}
                className="pd-main-image"
                loading="eager"
              />
              <button
                type="button"
                className="pd-zoom-btn"
                title="تكبير الصورة"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomOpen(true);
                }}
              >
                <ZoomIn size={18} />
              </button>
              {galleryImages.length > 1 && (
                <div className="pd-image-counter">
                  <span>{activeImage + 1}</span> / <span>{galleryImages.length}</span>
                </div>
              )}
            </div>

            {/* الصور المصغرة */}
            {galleryImages.length > 1 && (
              <div className="pd-thumbnails">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`pd-thumb ${idx === activeImage ? "active" : ""}`}
                    onClick={() => setActiveImage(idx)}
                    title={`صورة ${idx + 1}`}
                  >
                    <img src={img} alt={`${product.name} - ${idx + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* قسم تفاصيل المنتج والطلب */}
          <div className="pd-info">
            {/* الشارات العلوية */}
            <div className="pd-badges">
              {categoryName && <span className="pd-badge category">{categoryName}</span>}
              {brandName && <span className="pd-badge brand">{brandName}</span>}
              {product.is_featured && <span className="pd-badge new">مميز</span>}
            </div>

            {/* العنوان وأزرار المشاركة والمفضلة */}
            <div className="pd-title-row">
              <h1 className="pd-title">{product.name}</h1>
              <div className="pd-title-actions">
                <button
                  type="button"
                  className={`pd-action-icon-btn ${isFav ? "active-fav" : ""}`}
                  onClick={() => toggleFavorite(product.id)}
                  title={isFav ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                >
                  <Heart size={20} fill={isFav ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  className="pd-action-icon-btn"
                  onClick={handleShare}
                  title="مشاركة المنتج"
                >
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            {/* صندوق السعر والخصم */}
            <div className="pd-pricing-box">
              <div className="pd-price-row">
                <div className="pd-current-price">{formatPrice(unitPrice)}</div>
                {oldPrice && (
                  <>
                    <div className="pd-old-price">{formatPrice(oldPrice)}</div>
                    <div className="pd-discount-badge">{discountPercent}% خصم</div>
                  </>
                )}
              </div>
              {savings > 0 && (
                <div className="pd-saving-row">
                  <span>وفرت:</span>
                  <span>{formatPrice(savings)}</span>
                </div>
              )}
              {quantity > 1 && (
                <div className="pd-total-row">
                  <span className="pd-total-label">إجمالي الكمية ({quantity}):</span>
                  <span className="pd-total-value">{formatPrice(unitPrice * quantity)}</span>
                </div>
              )}
            </div>

            {/* خيارات الحجم إن وجدت */}
            {sizeOptions.length > 0 && (
              <div className="pd-variant-group">
                <div className="pd-variant-label">الحجم / السعة:</div>
                <div className="pd-variant-chips">
                  {sizeOptions.map((sz) => {
                    const match = variants.find((v) => v.size === sz);
                    const isActive = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`pd-chip ${isActive ? "active" : ""}`}
                        onClick={() => setSelectedSize(sz)}
                      >
                        <span>{sz}</span>
                        {match?.price && match.price !== product.price && (
                          <span className="pd-chip-price">({formatPrice(match.price)})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* خيارات اللون إن وجدت */}
            {colorOptions.length > 0 && (
              <div className="pd-variant-group">
                <div className="pd-variant-label">اللون:</div>
                <div className="pd-variant-chips">
                  {colorOptions.map((col) => {
                    const isActive = selectedColor === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        className={`pd-chip-color ${isActive ? "active" : ""}`}
                        onClick={() => setSelectedColor(col.name)}
                      >
                        {col.image ? (
                          <img src={col.image} alt={col.name} className="pd-color-swatch-img" />
                        ) : col.colorCode ? (
                          <span
                            className="pd-color-swatch"
                            style={{ backgroundColor: col.colorCode }}
                          />
                        ) : null}
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* مؤشر حالة التوفر */}
            <div className="pd-stock-row">
              <span
                className={`pd-stock-indicator ${isAvailable ? "in-stock" : "out-stock"}`}
              />
              <span className={`pd-stock-text ${isAvailable ? "" : "out"}`}>
                {isAvailable ? "متوفر في المخزن" : "غير متوفر حالياً"}
              </span>
            </div>

            {/* صف أزرار الشراء المشترك: السلة + العداد + زر واتساب */}
            <div className="pd-actions-row">
              <div className="pd-split-cart-btn">
                <button
                  type="button"
                  className="pd-split-add"
                  disabled={!isAvailable}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} />
                  <span>إضافة للسلة</span>
                </button>
                <div className="pd-split-qty">
                  <button
                    type="button"
                    className="pd-split-qty-btn"
                    disabled={!isAvailable || quantity <= 1}
                    onClick={handleQtyMinus}
                    title="تقليل الكمية"
                  >
                    -
                  </button>
                  <input
                    type="text"
                    className="pd-split-qty-input"
                    value={quantity}
                    readOnly
                  />
                  <button
                    type="button"
                    className="pd-split-qty-btn"
                    disabled={!isAvailable || quantity >= stockCount}
                    onClick={handleQtyPlus}
                    title="زيادة الكمية"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* زر واتساب للطلب السريع */}
              <button
                type="button"
                className="pd-btn-whatsapp"
                disabled={!isAvailable}
                onClick={handleWhatsAppOrder}
                title="طلب مباشر عبر واتساب"
              >
                <svg
                  className="pd-wa-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2ZM12.05 20.16C10.57 20.16 9.12 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.68 12.05 3.68C14.25 3.68 16.32 4.54 17.88 6.1C19.44 7.66 20.29 9.72 20.29 11.92C20.28 16.46 16.59 20.16 12.05 20.16ZM16.57 14.37C16.32 14.25 15.1 13.65 14.88 13.57C14.65 13.49 14.49 13.45 14.32 13.7C14.16 13.95 13.69 14.5 13.54 14.67C13.4 14.83 13.25 14.85 13 14.73C12.75 14.61 11.95 14.35 11 13.51C10.26 12.85 9.76 12.04 9.61 11.79C9.47 11.54 9.6 11.4 9.72 11.28C9.83 11.17 9.97 10.99 10.1 10.84C10.22 10.7 10.26 10.59 10.35 10.43C10.43 10.26 10.39 10.12 10.33 10C10.26 9.88 9.77 8.67 9.57 8.17C9.37 7.68 9.16 7.75 9.01 7.74H8.53C8.36 7.74 8.09 7.8 7.87 8.05C7.64 8.3 7 8.9 7 10.12C7 11.34 7.89 12.52 8.01 12.68C8.14 12.85 9.76 15.35 12.24 16.42C12.83 16.68 13.29 16.83 13.65 16.94C14.24 17.13 14.78 17.1 15.21 17.04C15.69 16.97 16.68 16.44 16.89 15.86C17.09 15.27 17.09 14.77 17.03 14.67C16.97 14.56 16.82 14.5 16.57 14.37Z" />
                </svg>
                <span>طلب سريع</span>
              </button>
            </div>

            {/* شارات الثقة */}
            <div className="pd-trust-badges">
              <div className="pd-trust-item">
                <Truck size={22} />
                <span>توصيل سريع وموثوق</span>
              </div>
              <div className="pd-trust-item">
                <ShieldCheck size={22} />
                <span>منتجات أصلية 100%</span>
              </div>
              <div className="pd-trust-item">
                <CreditCard size={22} />
                <span>دفع آمن عند الاستلام</span>
              </div>
            </div>
          </div>
        </div>

        {/* قسم التبويبات والمحتوى التفصيلي */}
        <div className="pd-tabs-section">
          <div className="pd-tabs-header">
            <button
              type="button"
              className={`pd-tab-btn ${activeTab === "desc" ? "active" : ""}`}
              onClick={() => setActiveTab("desc")}
            >
              <FileText size={16} />
              <span>الوصف</span>
            </button>
            {product.ingredients && (
              <button
                type="button"
                className={`pd-tab-btn ${activeTab === "ingredients" ? "active" : ""}`}
                onClick={() => setActiveTab("ingredients")}
              >
                <FlaskConical size={16} />
                <span>المكونات والتركيبة</span>
              </button>
            )}
            {product.usage && (
              <button
                type="button"
                className={`pd-tab-btn ${activeTab === "usage" ? "active" : ""}`}
                onClick={() => setActiveTab("usage")}
              >
                <Sparkles size={16} />
                <span>طريقة الاستخدام</span>
              </button>
            )}
            <button
              type="button"
              className={`pd-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <span>التقييمات</span>
            </button>
          </div>

          <div className="pd-tabs-body">
            {activeTab === "desc" && (
              <div className="pd-tab-panel">
                <div className="pd-text-content">
                  {product.description || product.short_description || "لا يوجد وصف متاح لهذا المنتج حالياً."}
                </div>
              </div>
            )}

            {activeTab === "ingredients" && product.ingredients && (
              <div className="pd-tab-panel">
                <div className="pd-text-content">{product.ingredients}</div>
              </div>
            )}

            {activeTab === "usage" && product.usage && (
              <div className="pd-tab-panel">
                <div className="pd-text-content">{product.usage}</div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="pd-tab-panel">
                <StoreReviews productId={product.id} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* نافذة التكبير للصور (Zoom Modal) */}
      {isZoomOpen && (
        <div
          className="pd-zoom-modal"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="pd-close-zoom"
            onClick={() => setIsZoomOpen(false)}
            title="إغلاق"
          >
            <X size={24} />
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
