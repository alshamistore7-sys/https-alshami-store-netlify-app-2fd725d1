import { useEffect, useMemo, useState } from "react";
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
  ZoomIn,
  X,
  FileText,
  FlaskConical,
  Sparkles,
  Check,
} from "lucide-react";

import { StarRating } from "@/store/components/ProductCard";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { StoreReviews } from "@/store/components/StoreReviews";
import {
  availableVariants,
  effectivePrice,
  findVariant,
} from "@/store/lib/variants";
import type { Product } from "@/store/types";
import {
  productUrl,
  whatsappShareUrl,
} from "@/store/lib/product-sharing";
import { normalizeWhatsApp } from "@/components/whatsapp";

type ProductTab = "description" | "ingredients" | "usage";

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

  // خيارات المنتج
  const sizeVariants = useMemo(
    () => availableVariants(product, "size"),
    [product],
  );

  const colorVariants = useMemo(
    () => availableVariants(product, "color"),
    [product],
  );

  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    () => sizeVariants[0]?.id,
  );

  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    () => colorVariants[0]?.id,
  );

  const variantId =
    [selectedSize, selectedColor].filter(Boolean).join("|") || undefined;

  const chosen = findVariant(product, variantId);

  // السعر
  const unitPrice = effectivePrice(product, variantId);

  const oldPrice =
    product.oldPrice && product.oldPrice > unitPrice
      ? product.oldPrice
      : undefined;

  const discountPercent = oldPrice
    ? Math.round(((oldPrice - unitPrice) / oldPrice) * 100)
    : 0;

  const savingAmount = oldPrice ? oldPrice - unitPrice : 0;

  // معرض الصور
  const variantImage = chosen?.image;

  const galleryImages = useMemo(() => {
    const images = variantImage
      ? [variantImage, ...(product.images ?? []).filter((image) => image !== variantImage)]
      : (product.images ?? []).filter(Boolean);

    if (images.length > 0) {
      return images;
    }

    return profile.logoUrl ? [profile.logoUrl] : [];
  }, [variantImage, product.images, profile.logoUrl]);

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<ProductTab>("description");

  // بيانات المنتج
  const category = categories.find(
    (item) => item.id === product.category,
  );

  const fav = isFavorite(product.id);

  // التحقق من الخيارات المطلوبة
  const hasSizeVariants = (product.variants ?? []).some(
    (variant) => variant.type === "size",
  );

  const hasColorVariants = (product.variants ?? []).some(
    (variant) => variant.type === "color",
  );

  const optionsReady = !hasSizeVariants || Boolean(selectedSize);
  const colorsReady = !hasColorVariants || Boolean(selectedColor);

  // حساب المخزون
  // عند عدم وجود قيمة stock للمنتج نستخدم مخزون الخيار أو الحد الافتراضي للسلة.
  const variantStock = chosen?.stock ?? product.stock ?? 99;

  const maxQuantity = Math.max(
    0,
    Math.min(99, variantStock),
  );

  const isAvailable = Boolean(
    product.inStock &&
    optionsReady &&
    colorsReady &&
    maxQuantity > 0,
  );

  // إعادة ضبط الصفحة عند الانتقال إلى منتج آخر
  useEffect(() => {
    setSelectedSize(
      availableVariants(product, "size")[0]?.id,
    );

    setSelectedColor(
      availableVariants(product, "color")[0]?.id,
    );

    setActiveImage(0);
    setQuantity(1);
    setIsZoomOpen(false);
    setActiveTab("description");
  }, [product.id]);

  // التأكد من أن الصورة المختارة ما زالت ضمن المعرض
  useEffect(() => {
    setActiveImage((current) =>
      Math.min(current, Math.max(0, galleryImages.length - 1)),
    );
  }, [galleryImages.length]);

  // منع تجاوز المخزون عند تغيير الخيار
  useEffect(() => {
    setQuantity((current) =>
      Math.max(1, Math.min(current, Math.max(1, maxQuantity))),
    );
  }, [maxQuantity]);

  // التكبير وإغلاق النافذة
  useEffect(() => {
    if (!isZoomOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsZoomOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isZoomOpen]);

  // اختيار الحجم أو اللون
  const pickVariant = (id: string) => {
    if (colorVariants.some((variant) => variant.id === id)) {
      setSelectedColor(id);
    } else if (sizeVariants.some((variant) => variant.id === id)) {
      setSelectedSize(id);
    }

    setActiveImage(0);
    setQuantity(1);
  };

  // تغيير الكمية
  const handleQuantityChange = (delta: number) => {
    setQuantity((current) => {
      const next = current + delta;

      if (next < 1) return 1;
      if (next > maxQuantity) return maxQuantity;

      return next;
    });
  };

  // رابط المنتج
  const getProductUrl = () => {
    if (typeof window === "undefined") return "";

    return productUrl(window.location.origin, product.id);
  };

  // مشاركة المنتج عبر واتساب
  const handleShare = () => {
    const url = getProductUrl();

    if (!url) {
      showToast("تعذر إنشاء رابط المنتج");
      return;
    }

    const shareUrl = whatsappShareUrl(
      url,
      product.name,
      formatPrice(unitPrice),
    );

    window.open(
      shareUrl,
      "_blank",
      "noopener,noreferrer",
    );
  };

  // نسخ رابط المنتج
  const handleCopyLink = async () => {
    const url = getProductUrl();

    if (!url) {
      showToast("تعذر إنشاء رابط المنتج");
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");

        textarea.value = url;
        textarea.style.position = "absolute";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);
        textarea.select();

        const copied = document.execCommand("copy");

        document.body.removeChild(textarea);

        if (!copied) {
          throw new Error("Copy failed");
        }
      }

      showToast("تم نسخ رابط المنتج!");
    } catch {
      showToast("تعذر نسخ الرابط");
    }
  };

  // إضافة المنتج للسلة
  const handleAddToCart = () => {
    if (!isAvailable) {
      showToast("يرجى التأكد من توفر المنتج واختيار الخيارات المطلوبة");
      return;
    }

    addToCart(product.id, quantity, variantId);

    showToast(`تمت إضافة ${quantity} إلى السلة`);
  };

  // رقم واتساب
  const normalizedWhatsApp =
    normalizeWhatsApp(profile.whatsapp) ||
    normalizeWhatsApp(profile.phone);

  const whatsappNumber = String(normalizedWhatsApp ?? "").replace(
    /\D/g,
    "",
  );

  const hasWhatsAppNumber =
    whatsappNumber.length >= 8 &&
    whatsappNumber.length <= 15;

  // الطلب المباشر عبر واتساب
  const handleWhatsAppOrder = () => {
    if (!hasWhatsAppNumber) {
      showToast("رقم واتساب المتجر غير متوفر حالياً");
      return;
    }

    if (!isAvailable) {
      showToast("المنتج غير متوفر حالياً");
      return;
    }

    const url = getProductUrl();
    const totalPrice = unitPrice * quantity;

    let message = "مرحباً، أرغب بطلب المنتج التالي:\n\n";

    message += `🛍️ *${product.name}*\n`;

    if (chosen?.label) {
      message += `🏷️ الخيار: ${chosen.label}\n`;
    }

    message += `📦 الكمية: ${quantity}\n`;
    message += `💰 سعر الوحدة: ${formatPrice(unitPrice)}\n`;
    message += `💵 الإجمالي: ${formatPrice(totalPrice)}\n`;

    if (url) {
      message += `🔗 رابط المنتج: ${url}`;
    }

    const whatsappUrl =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const currentImage =
    galleryImages[activeImage] || profile.logoUrl || "";

  return (
    <div className="pd-page">
      {/* مسار التنقل */}
      <nav
        className="pd-breadcrumb"
        aria-label="مسار التنقل"
      >
        <Link to="/">الرئيسية</Link>

        <span>/</span>

        {category && (
          <>
            <Link to={`/category/${product.category}`}>
              {category.name}
            </Link>

            <span>/</span>
          </>
        )}

        <span className="current">
          {product.name}
        </span>
      </nav>

      <main className="pd-container">
        <div className="pd-layout">
          {/* معرض الصور */}
          <section className="pd-gallery">
            <div
              className="pd-main-image-wrap"
              onClick={() => {
                if (currentImage) setIsZoomOpen(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();

                  if (currentImage) setIsZoomOpen(true);
                }
              }}
              aria-label="تكبير صورة المنتج"
            >
              {currentImage && (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="pd-main-image"
                />
              )}

              <button
                type="button"
                className="pd-zoom-btn"
                onClick={(event) => {
                  event.stopPropagation();

                  if (currentImage) setIsZoomOpen(true);
                }}
                aria-label="تكبير الصورة"
              >
                <ZoomIn size={18} />
              </button>

              {galleryImages.length > 0 && (
                <div className="pd-image-counter">
                  <span>{activeImage + 1}</span>
                  {" / "}
                  <span>{galleryImages.length}</span>
                </div>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="pd-thumbnails">
                {galleryImages.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`pd-thumb ${
                      index === activeImage ? "active" : ""
                    }`}
                    aria-label={`عرض الصورة ${index + 1}`}
                    aria-pressed={index === activeImage}
                  >
                    <img
                      src={src}
                      alt=""
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* معلومات المنتج */}
          <section className="pd-info">
            {/* الشارات */}
            <div className="pd-badges">
              {category && (
                <span className="pd-badge category">
                  {category.name}
                </span>
              )}

              {product.brand && (
                <span className="pd-badge brand">
                  <Sparkles size={14} />
                  {product.brand}
                </span>
              )}

              {product.isNew && (
                <span className="pd-badge new">
                  وصل حديثاً
                </span>
              )}
            </div>

            {/* العنوان والأزرار */}
            <div className="pd-title-row">
              <h1 className="pd-title">
                {product.name}
              </h1>

              <div className="pd-title-actions">
                <button
                  type="button"
                  className="pd-action-icon-btn"
                  onClick={handleShare}
                  aria-label="مشاركة المنتج عبر واتساب"
                  title="مشاركة المنتج"
                >
                  <Share2 size={18} />
                </button>

                <button
                  type="button"
                  className={`pd-action-icon-btn ${
                    fav ? "active-fav" : ""
                  }`}
                  onClick={() => {
                    toggleFavorite(product.id);

                    showToast(
                      fav
                        ? "تمت الإزالة من المفضلة"
                        : "أُضيف إلى المفضلة",
                    );
                  }}
                  aria-label={
                    fav
                      ? "إزالة من المفضلة"
                      : "إضافة إلى المفضلة"
                  }
                  title="المفضلة"
                >
                  <Heart
                    size={18}
                    className={fav ? "fill-current" : ""}
                  />
                </button>
              </div>
            </div>

            {/* التقييمات الأصلية */}
            <div className="pd-rating-row">
              <StarRating
                rating={product.rating}
                size={18}
              />

              <span className="pd-rating-number">
                {product.rating}
              </span>

              <span className="pd-rating-count">
                ({product.reviewsCount} تقييم)
              </span>
            </div>

            {/* السعر */}
            <div className="pd-pricing-box">
              <div className="pd-price-row">
                <span className="pd-current-price">
                  {formatPrice(unitPrice)}
                </span>

                {oldPrice && (
                  <>
                    <span className="pd-old-price">
                      {formatPrice(oldPrice)}
                    </span>

                    <span className="pd-discount-badge">
                      -{discountPercent}%
                    </span>
                  </>
                )}
              </div>

              {oldPrice && savingAmount > 0 && (
                <div className="pd-saving-row">
                  <Check size={16} />

                  <span>
                    توفير {formatPrice(savingAmount)}
                  </span>
                </div>
              )}

              <div className="pd-total-row">
                <span className="pd-total-label">
                  الإجمالي
                </span>

                <span className="pd-total-value">
                  {formatPrice(unitPrice * quantity)}
                </span>
              </div>
            </div>

            {/* خيارات الحجم */}
            {sizeVariants.length > 0 && (
              <div className="pd-variant-group">
                <span className="pd-variant-label">
                  اختر الحجم:
                </span>

                <div className="pd-variant-chips">
                  {sizeVariants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => pickVariant(variant.id)}
                      className={`pd-chip ${
                        selectedSize === variant.id ? "active" : ""
                      }`}
                      aria-pressed={selectedSize === variant.id}
                    >
                      {variant.label}

                      {variant.price !== undefined &&
                        variant.price !== product.price && (
                          <span className="pd-chip-price">
                            ({formatPrice(variant.price)})
                          </span>
                        )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* خيارات اللون */}
            {colorVariants.length > 0 && (
              <div className="pd-variant-group">
                <span className="pd-variant-label">
                  اختر اللون:
                </span>

                <div className="pd-variant-chips">
                  {colorVariants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => pickVariant(variant.id)}
                      className={`pd-chip-color ${
                        selectedColor === variant.id ? "active" : ""
                      }`}
                      aria-label={variant.label}
                      aria-pressed={selectedColor === variant.id}
                    >
                      {variant.image ? (
                        <img
                          src={variant.image}
                          alt=""
                          className="pd-color-swatch-img"
                        />
                      ) : (
                        <span
                          className="pd-color-swatch"
                          style={{
                            backgroundColor:
                              variant.colorHex || "#ccc",
                          }}
                        />
                      )}

                      <span>{variant.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* حالة المخزون */}
            <div className="pd-stock-row">
              <span
                className={`pd-stock-indicator ${
                  isAvailable ? "in-stock" : "out-stock"
                }`}
              />

              <span
                className={`pd-stock-text ${
                  isAvailable ? "" : "out"
                }`}
              >
                {isAvailable ? "متوفر" : "غير متوفر"}
              </span>
            </div>

            {/* الكمية والسلة وواتساب */}
            <div className="pd-actions-row">
              <div className="pd-split-cart-btn">
                <button
                  type="button"
                  className="pd-split-add"
                  disabled={!isAvailable}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} />

                  <span>
                    {isAvailable
                      ? "أضف للسلة"
                      : "نفدت الكمية"}
                  </span>
                </button>

                <div className="pd-split-qty">
                  <button
                    type="button"
                    className="pd-split-qty-btn"
                    disabled={quantity <= 1 || !isAvailable}
                    onClick={() => handleQuantityChange(-1)}
                    aria-label="تقليل الكمية"
                  >
                    <Minus size={16} />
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
                    disabled={
                      quantity >= maxQuantity || !isAvailable
                    }
                    onClick={() => handleQuantityChange(1)}
                    aria-label="زيادة الكمية"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="pd-btn-whatsapp"
                disabled={!isAvailable || !hasWhatsAppNumber}
                onClick={handleWhatsAppOrder}
                title="طلب مباشر عبر واتساب"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="pd-wa-icon"
                  aria-hidden="true"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>

                <span>واتساب</span>
              </button>
            </div>

            {/* مشاركة الرابط ونسخه */}
            <div className="pd-share-row">
              <button
                type="button"
                onClick={handleShare}
                className="pd-share-button"
              >
                <Share2 size={18} />
                مشاركة عبر واتساب
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="pd-copy-button"
              >
                <Link2 size={18} />
                نسخ الرابط
              </button>
            </div>

            {/* شارات الثقة الأصلية */}
            <div className="pd-trust-badges">
              <div className="pd-trust-item">
                <Truck size={22} />
                <span>شحن سريع 2-4 أيام</span>
              </div>

              <div className="pd-trust-item">
                <ShieldCheck size={22} />
                <span>منتج أصلي مضمون</span>
              </div>

              <div className="pd-trust-item">
                <RotateCcw size={22} />
                <span>إرجاع خلال 14 يوم</span>
              </div>
            </div>
          </section>
        </div>

        {/* تبويبات تفاصيل المنتج */}
        <section className="pd-tabs-section">
          <div className="pd-tabs-header">
            <button
              type="button"
              className={`pd-tab-btn ${
                activeTab === "description" ? "active" : ""
              }`}
              onClick={() => setActiveTab("description")}
              aria-pressed={activeTab === "description"}
            >
              <FileText size={17} />
              <span>الوصف</span>
            </button>

            {product.ingredients?.trim() && (
              <button
                type="button"
                className={`pd-tab-btn ${
                  activeTab === "ingredients" ? "active" : ""
                }`}
                onClick={() => setActiveTab("ingredients")}
                aria-pressed={activeTab === "ingredients"}
              >
                <FlaskConical size={17} />
                <span>المكونات</span>
              </button>
            )}

            {product.usage?.trim() && (
              <button
                type="button"
                className={`pd-tab-btn ${
                  activeTab === "usage" ? "active" : ""
                }`}
                onClick={() => setActiveTab("usage")}
                aria-pressed={activeTab === "usage"}
              >
                <Sparkles size={17} />
                <span>طريقة الاستخدام</span>
              </button>
            )}
          </div>

          <div className="pd-tabs-body">
            {activeTab === "description" && (
              <div className="pd-tab-panel active">
                <p className="pd-text-content">
                  {product.description}
                </p>

                {product.notes.length > 0 && (
                  <div className="pd-notes-wrap">
                    <span className="pd-notes-label">
                      الملاحظات العطرية:
                    </span>

                    <div className="pd-notes-list">
                      {product.notes.map((note, index) => (
                        <span
                          key={`${note}-${index}`}
                          className="pd-note-tag"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "ingredients" &&
              product.ingredients?.trim() && (
                <div className="pd-tab-panel active">
                  <p className="pd-text-content">
                    {product.ingredients}
                  </p>
                </div>
              )}

            {activeTab === "usage" &&
              product.usage?.trim() && (
                <div className="pd-tab-panel active">
                  <p className="pd-text-content">
                    {product.usage}
                  </p>
                </div>
              )}
          </div>
        </section>

        {/* تقييمات المنتج */}
        <StoreReviews productId={product.id} />
      </main>

      {/* نافذة تكبير الصورة */}
      {isZoomOpen && currentImage && (
        <div
          className="pd-zoom-modal active"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="تكبير صورة المنتج"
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
            src={currentImage}
            alt={product.name}
            className="pd-zoomed-img"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
            }
