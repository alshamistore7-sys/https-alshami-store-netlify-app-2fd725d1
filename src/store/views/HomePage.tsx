import { useState, useEffect, useRef } from "react";
import {
  Heart,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Layers,
  Crown,
  Star,
  Sparkles,
  Tag,
  Flame,
  Gift,
  Award,
  ShieldCheck,
  Headphones,
  Truck,
  Check,
} from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { useQuery } from "@tanstack/react-query";
import { heroBannersQuery, defaultHeroSettings } from "@/store/lib/hero-banner";
import type { CategoryId, Product } from "@/store/types";
import { heroImage } from "@/store/data/images";
import { StoreReviews } from "@/store/components/StoreReviews";

/* ================= بطاقة المنتج المدمجة للشبكة (3 أعمدة) ================= */
function CompactProductCard({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, formatPrice, showToast } = useShop();
  const [added, setAdded] = useState(false);
  const isFav = isFavorite(product.id);

  const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
  const discountPct = hasDiscount
    ? Math.round((((product.oldPrice ?? 0) - product.price) / (product.oldPrice ?? 1)) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, 1);
    showToast(`تمت إضافة ${product.name} إلى السلة`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="p-card group relative flex flex-col justify-between rounded-2xl border border-[#e8eff1] bg-white p-2 shadow-[0_4px_10px_rgba(0,0,0,0.025)] transition-all hover:-translate-y-0.5 hover:border-[#157a7d]/40 hover:shadow-md">
      {/* الجزء العلوي: المفضلة والخصم والصورة */}
      <div className="p-top relative flex flex-col items-center">
        <button
          type="button"
          aria-label="إضافة إلى المفضلة"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          className={`p-wish absolute top-0 left-0 z-10 p-1 transition-colors ${
            isFav ? "text-[#e11d48]" : "text-ink-400 hover:text-[#e11d48]"
          }`}
        >
          <Heart size={16} className={isFav ? "fill-current" : ""} />
        </button>

        {hasDiscount && (
          <span
            className={`p-discount absolute top-0 right-0 z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs ${
              discountPct >= 20 ? "bg-[#6e2246]" : "bg-[#157a7d]"
            }`}
          >
            -{discountPct}%
          </span>
        )}

        <Link to={`/product/${product.id}`} className="block w-full pt-1">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center sm:h-28 sm:w-28">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
        </Link>
      </div>

      {/* اسم المنتج */}
      <Link
        to={`/product/${product.id}`}
        className="p-title mt-1.5 block truncate text-center text-[11px] font-bold text-[#1f282a] transition-colors hover:text-[#157a7d] sm:text-xs"
        title={product.name}
      >
        {product.name}
      </Link>

      {/* الأسعار */}
      <div className="p-prices my-1 flex items-baseline justify-center gap-1.5">
        <span className="p-new text-xs font-extrabold text-[#0f5e61] sm:text-sm">
          {formatPrice(product.price)}
        </span>
        {hasDiscount && product.oldPrice && (
          <span className="p-old text-[10px] text-[#8a9699] line-through sm:text-xs">
            {formatPrice(product.oldPrice)}
          </span>
        )}
      </div>

      {/* زر أضف للسلة المدمج */}
      <button
        type="button"
        onClick={handleAdd}
        className={`p-add-btn flex w-full items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold text-white transition-all active:scale-95 ${
          added ? "bg-[#25D366]" : "bg-[#157a7d] hover:bg-[#0f5e61]"
        }`}
      >
        {added ? (
          <>
            <Check size={12} /> تم الإضافة
          </>
        ) : (
          <>
            <ShoppingCart size={12} /> أضف للسلة
          </>
        )}
      </button>
    </div>
  );
}

/* ================= بطاقة المنتج الأفقية للسلايدر الجانبي ================= */
function HorizontalProductCard({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, formatPrice, showToast } = useShop();
  const [added, setAdded] = useState(false);
  const isFav = isFavorite(product.id);

  const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
  const discountPct = hasDiscount
    ? Math.round((((product.oldPrice ?? 0) - product.price) / (product.oldPrice ?? 1)) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, 1);
    showToast(`تمت إضافة ${product.name} إلى السلة`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="horiz-p-card group relative flex w-[122px] shrink-0 flex-col justify-between rounded-2xl border border-[#e6eff1] bg-white p-2 shadow-[0_4px_10px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#157a7d]/40 sm:w-[138px]">
      <div className="p-top relative flex flex-col items-center">
        <button
          type="button"
          aria-label="إضافة إلى المفضلة"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          className={`p-wish absolute top-0 left-0 z-10 p-1 transition-colors ${
            isFav ? "text-[#e11d48]" : "text-ink-400 hover:text-[#e11d48]"
          }`}
        >
          <Heart size={14} className={isFav ? "fill-current" : ""} />
        </button>

        {hasDiscount && (
          <span
            className={`p-discount absolute top-0 right-0 z-10 rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs ${
              discountPct >= 20 ? "bg-[#6e2246]" : "bg-[#157a7d]"
            }`}
          >
            -{discountPct}%
          </span>
        )}

        <Link to={`/product/${product.id}`} className="block w-full pt-1">
          <div className="relative mx-auto flex h-18 w-18 items-center justify-center sm:h-22 sm:w-22">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
        </Link>
      </div>

      <Link
        to={`/product/${product.id}`}
        className="p-title mt-1 block truncate text-center text-[11px] font-bold text-[#1f282a] transition-colors hover:text-[#157a7d]"
        title={product.name}
      >
        {product.name}
      </Link>

      <div className="p-prices my-1 flex items-baseline justify-center gap-1">
        <span className="p-new text-[11px] font-extrabold text-[#0f5e61] sm:text-xs">
          {formatPrice(product.price)}
        </span>
        {hasDiscount && product.oldPrice && (
          <span className="p-old text-[9px] text-[#8a9699] line-through">
            {formatPrice(product.oldPrice)}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className={`p-add-btn flex w-full items-center justify-center gap-1 rounded-full py-1 text-[10px] font-bold text-white transition-all active:scale-95 ${
          added ? "bg-[#25D366]" : "bg-[#157a7d] hover:bg-[#0f5e61]"
        }`}
      >
        {added ? <Check size={11} /> : <ShoppingCart size={11} />}
        <span>{added ? "أُضيف" : "أضف"}</span>
      </button>
    </div>
  );
}

/* ================= 1. سلايدر الهيرو الرئيسي المتجاوب ================= */
function HeroSlider() {
  const { data: heroSettings = defaultHeroSettings } = useQuery(heroBannersQuery);
  const activeBanners = heroSettings.banners.filter((b) => b.isActive);
  const [slideIdx, setSlideIdx] = useState(0);

  const defaultSlides = [
    {
      title: "كل ما تحتاجه",
      subtitle: "من العطور والتجميل",
      btnText: "تسوق الآن",
      link: "/category/all",
      image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=500&q=80",
    },
    {
      title: "بشرة أكثر نضارة",
      subtitle: "عناية طبية متكاملة",
      btnText: "اكتشف المزيد",
      link: "/category/all",
      image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80",
    },
  ];

  const totalSlides = activeBanners.length > 0 ? activeBanners.length : defaultSlides.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalSlides]);

  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % totalSlides);
  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);

  return (
    <section className="hero-banner relative mb-3.5 h-[172px] overflow-hidden rounded-[18px] bg-gradient-to-br from-[#bce8ec] via-[#e3f6f8] to-[#c2e6e9] shadow-[0_6px_18px_rgba(15,94,97,0.07)] sm:h-[210px]">
      {activeBanners.length > 0 ? (
        activeBanners.map((banner, idx) => (
          <div
            key={banner.id}
            className={`hero-slide absolute inset-0 flex items-center justify-between px-4 py-3.5 transition-opacity duration-500 sm:px-8 ${
              idx === slideIdx ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="hero-img flex h-full w-[44%] items-center justify-center">
              <img
                src={banner.mobileImageUrl || banner.desktopImageUrl || heroImage}
                alt="بانر الشامي ستور"
                className="max-h-[145px] max-w-full rounded-xl object-contain drop-shadow-[0_8px_12px_rgba(15,94,97,0.22)] sm:max-h-[180px]"
              />
            </div>
            <div className="hero-text z-10 flex w-[56%] flex-col items-center text-center">
              <h2 className="text-lg font-extrabold text-[#111111] sm:text-2xl">عطور أصلية فاخرة</h2>
              <h3 className="mb-2.5 text-sm font-extrabold text-[#0f5e61] sm:text-lg">الشامي ستور للتجميل</h3>
              <Link
                to="/category/all"
                className="hero-btn inline-flex items-center gap-1.5 rounded-full bg-[#6e2246] px-4 py-1.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(110,34,70,0.3)] transition-transform hover:scale-105 active:scale-95"
              >
                تسوق الآن <ChevronLeft size={13} />
              </Link>
            </div>
          </div>
        ))
      ) : (
        defaultSlides.map((slide, idx) => (
          <div
            key={idx}
            className={`hero-slide absolute inset-0 flex items-center justify-between px-4 py-3.5 transition-opacity duration-500 sm:px-8 ${
              idx === slideIdx ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="hero-img flex h-full w-[44%] items-center justify-center">
              <img
                src={slide.image}
                alt={slide.title}
                className="max-h-[145px] max-w-full rounded-xl object-cover drop-shadow-[0_8px_12px_rgba(15,94,97,0.22)] sm:max-h-[180px]"
              />
            </div>
            <div className="hero-text z-10 flex w-[56%] flex-col items-center text-center">
              <h2 className="text-lg font-extrabold text-[#111111] sm:text-2xl">{slide.title}</h2>
              <h3 className="mb-2.5 text-sm font-extrabold text-[#0f5e61] sm:text-lg">{slide.subtitle}</h3>
              <Link
                to={slide.link}
                className="hero-btn inline-flex items-center gap-1.5 rounded-full bg-[#6e2246] px-4 py-1.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(110,34,70,0.3)] transition-transform hover:scale-105 active:scale-95"
              >
                {slide.btnText} <ChevronLeft size={13} />
              </Link>
            </div>
          </div>
        ))
      )}

      {/* أزرار السلايدر */}
      <button
        type="button"
        aria-label="السابق"
        onClick={prevSlide}
        className="slider-arrow right absolute top-1/2 right-2 z-20 flex h-6.5 w-6.5 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-opacity hover:bg-black/60 sm:h-8 sm:w-8"
      >
        <ChevronRight size={14} />
      </button>
      <button
        type="button"
        aria-label="التالي"
        onClick={nextSlide}
        className="slider-arrow left absolute top-1/2 left-2 z-20 flex h-6.5 w-6.5 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-opacity hover:bg-black/60 sm:h-8 sm:w-8"
      >
        <ChevronLeft size={14} />
      </button>

      {/* نقاط المؤشر */}
      <div className="slider-dots absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`الشريحة ${i + 1}`}
            onClick={() => setSlideIdx(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === slideIdx ? "w-4 bg-[#157a7d]" : "w-1.5 bg-white/75"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

/* ================= 2. شريط العروض والإعلانات الترويجي المتحرك فقط ================= */
function PromoAdsMarquee() {
  const promoAds = [
    {
      title: "عروض حصرية حتى 30%",
      theme: "maroon-theme",
      btn: "اكتشف المزيد",
      link: "/offers",
      icon: Gift,
    },
    {
      title: "توصيل سريع لجميع المناطق",
      theme: "teal-theme",
      btn: "اعرف المزيد",
      link: "/category/all",
      icon: Truck,
    },
    {
      title: "منتج أصلي 100% ومضمون",
      theme: "dark-teal",
      btn: "تسوق الآن",
      link: "/category/all",
      icon: Award,
    },
    {
      title: "خصم إضافي بكوبون SHAMI10",
      theme: "maroon-theme",
      btn: "اطلب الآن",
      link: "/offers",
      icon: Tag,
    },
  ];

  return (
    <div className="ads-marquee-viewport my-2 w-full overflow-hidden" dir="ltr" aria-label="شريط العروض والخدمات">
      <div className="ads-marquee-track flex gap-2.5">
        {[...promoAds, ...promoAds].map((ad, idx) => {
          const Icon = ad.icon;
          return (
            <div
              key={idx}
              className={`promo-slide-card shrink-0 flex items-center justify-between w-[238px] min-h-[92px] rounded-[15px] p-2.5 border ${
                ad.theme === "maroon-theme"
                  ? "bg-gradient-to-br from-[#fdf2f7] to-[#f4dce7] border-[#f2d0de]"
                  : ad.theme === "dark-teal"
                  ? "bg-gradient-to-br from-[#0f5e61] to-[#157a7d] text-white border-[#0f5e61]"
                  : "bg-gradient-to-br from-[#eef8f9] to-[#d8eff1] border-[#e0eff1]"
              }`}
              dir="rtl"
            >
              <div className="p-info flex flex-col items-start gap-1">
                <h4
                  className={`text-[13px] font-extrabold leading-tight ${
                    ad.theme === "dark-teal"
                      ? "text-white"
                      : ad.theme === "maroon-theme"
                      ? "text-[#6e2246]"
                      : "text-[#0f5e61]"
                  }`}
                >
                  {ad.title}
                </h4>
                <Link
                  to={ad.link}
                  className={`mini-btn inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-opacity hover:opacity-90 ${
                    ad.theme === "dark-teal"
                      ? "bg-white text-[#0f5e61]"
                      : ad.theme === "maroon-theme"
                      ? "bg-[#6e2246] text-white"
                      : "bg-[#157a7d] text-white"
                  }`}
                >
                  {ad.btn} <ChevronLeft size={10} />
                </Link>
              </div>
              <div
                className={`p-icon text-3xl opacity-90 ${
                  ad.theme === "dark-teal" ? "text-[#a8e6ea]" : "text-[#6e2246]"
                }`}
              >
                <Icon size={32} strokeWidth={1.8} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 3. شريط الثقة والضمانات الرباعي ================= */
function TrustStrip() {
  const items = [
    { icon: Gift, title: "عروض وخصومات", sub: "مميزة" },
    { icon: Award, title: "منتج أصلي", sub: "100% ومضمون" },
    { icon: ShieldCheck, title: "دفع آمن", sub: "ومتعدد الطرق" },
    { icon: Headphones, title: "دعم فني", sub: "على مدار الساعة" },
  ];

  return (
    <section className="trust-strip my-3.5 grid grid-cols-4 rounded-2xl border border-[#e1f0f2] bg-[#f2f9fa] py-2.5 px-1 divide-x divide-x-reverse divide-[#cfe5e8]">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className="trust-item flex flex-col items-center text-center gap-1 px-1">
            <Icon size={20} className="text-[#0f5e61]" strokeWidth={2} />
            <span className="text-[10px] font-bold text-[#243235] leading-tight sm:text-xs">
              {item.title}
              <br />
              {item.sub}
            </span>
          </div>
        );
      })}
    </section>
  );
}

/* ================= 4. بانر الجمال الترويجي ================= */
function BeautyBanner() {
  return (
    <section className="beauty-banner mb-4 flex h-[94px] items-center justify-between overflow-hidden rounded-2xl border border-[#e0eff1] bg-gradient-to-r from-[#d7eef1] via-[#eef8f9] to-[#d2e9ec] px-4.5 sm:h-[110px] sm:px-6">
      <div className="flex flex-col items-start">
        <h3 className="text-base font-extrabold text-[#6e2246] sm:text-lg">جمالك .. اهتمامنا</h3>
        <div className="mt-1 h-0.5 w-16 rounded-full bg-[#6e2246] opacity-70" />
      </div>
      <img
        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
        alt="جمالك اهتمامنا"
        className="beauty-face h-full w-[125px] object-cover object-top [mask-image:linear-gradient(to_left,rgba(0,0,0,1)_60%,rgba(0,0,0,0)_100%)] [-webkit-mask-image:linear-gradient(to_left,rgba(0,0,0,1)_60%,rgba(0,0,0,0)_100%)] sm:w-[150px]"
      />
    </section>
  );
}

/* ================= 5. المكون الرئيسي للصفحة الرئيسية ================= */
export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products, categories, catalog } = useShop();

  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const offers = products.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const featured = products.filter((p) => p.isFeatured);

  return (
    <div className="main-content mx-auto w-full max-w-[480px] bg-white px-3.5 pt-2.5 pb-20 sm:max-w-xl md:max-w-3xl lg:max-w-5xl">
      {/* 1. سلايدر الهيرو الرئيسي */}
      <HeroSlider />

      {/* 2. أقسام المتجر (تمرير أفقي ثابت) */}
      <div className="sec-header mt-2 mb-2 flex items-center justify-between">
        <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
          <Layers size={16} className="text-[#157a7d]" /> أقسام المتجر
        </h3>
        <Link
          to="/category/all"
          className="sec-more flex items-center gap-1 text-xs font-bold text-[#0f5e61] hover:underline"
        >
          عرض الكل <ChevronLeft size={12} />
        </Link>
      </div>

      <div className="static-scroll flex gap-2.5 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {categories
          .filter((c) => !c.parent_id)
          .map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryClick(cat.id)}
              className="cat-box group flex w-24 shrink-0 flex-col items-center rounded-2xl border border-[#e0f0f2] bg-[#f2f9fa] p-2 text-center transition-all hover:border-[#157a7d] active:scale-95"
            >
              <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#d9f0f2] text-[#0f5e61] transition-transform group-hover:scale-105">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <Layers size={18} />
                )}
              </div>
              <span className="line-clamp-1 text-[11px] font-bold text-[#1f2a2d]">{cat.name}</span>
            </button>
          ))}
      </div>

      {/* 3. شريط العروض والإعلانات الترويجي المتحرك فقط */}
      <PromoAdsMarquee />

      {/* 4. أقسام الماركات (تمرير أفقي ثابت) */}
      {catalog.brands.length > 0 && (
        <>
          <div className="sec-header mt-3 mb-2 flex items-center justify-between">
            <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
              <Crown size={16} className="text-[#157a7d]" /> أقسام الماركات
            </h3>
            <span className="sec-more flex items-center gap-1 text-xs font-bold text-[#0f5e61]">
              كل الماركات <ChevronLeft size={12} />
            </span>
          </div>

          <div className="static-scroll flex gap-2.5 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
            {catalog.brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/brand/${brand.id}`}
                className="brand-card group flex w-[105px] shrink-0 flex-col items-center gap-1 rounded-2xl border border-[#e2eff1] bg-white p-2 text-center shadow-[0_3px_8px_rgba(0,0,0,0.03)] transition-all hover:border-[#157a7d] active:scale-95"
              >
                <div className="brand-logo-circle flex h-10 w-10 items-center justify-center rounded-full border border-[#bfe2e6] bg-gradient-to-br from-[#e7f5f6] to-[#d0ecee] text-xs font-extrabold text-[#0f5e61]">
                  {brand.image ? (
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-full w-full rounded-full object-contain p-1"
                    />
                  ) : (
                    brand.name.substring(0, 3).toUpperCase()
                  )}
                </div>
                <span className="w-full truncate text-[11px] font-bold text-[#222222]">
                  {brand.name}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* 5. الأكثر مبيعاً (شبكة 3 أعمدة) */}
      <div className="sec-header mt-4 mb-2 flex items-center justify-between">
        <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
          <Star size={16} className="text-[#157a7d]" /> الأكثر مبيعاً
        </h3>
        <Link
          to="/category/all"
          className="sec-more flex items-center gap-1 text-xs font-bold text-[#0f5e61] hover:underline"
        >
          عرض الكل <ChevronLeft size={12} />
        </Link>
      </div>

      <div className="best-grid grid grid-cols-3 gap-2 sm:gap-3.5">
        {(bestSellers.length > 0 ? bestSellers : products).slice(0, 6).map((product) => (
          <CompactProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* 6. منتجات جديدة (تمرير أفقي ثابت) */}
      <div className="sec-header mt-4 mb-2 flex items-center justify-between">
        <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
          <Sparkles size={16} className="text-[#157a7d]" /> منتجات جديدة
        </h3>
        <Link
          to="/category/all"
          className="sec-more flex items-center gap-1 text-xs font-bold text-[#0f5e61] hover:underline"
        >
          عرض الكل <ChevronLeft size={12} />
        </Link>
      </div>

      <div className="static-scroll flex gap-2.5 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {(newArrivals.length > 0 ? newArrivals : products).slice(0, 8).map((product) => (
          <HorizontalProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* 7. منتجات العروض والتخفيضات (تمرير أفقي ثابت) */}
      <div className="sec-header mt-4 mb-2 flex items-center justify-between">
        <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
          <Tag size={16} className="text-[#157a7d]" /> منتجات العروض والتخفيضات
        </h3>
        <Link
          to="/offers"
          className="sec-more flex items-center gap-1 text-xs font-bold text-[#0f5e61] hover:underline"
        >
          عرض الكل <ChevronLeft size={12} />
        </Link>
      </div>

      <div className="static-scroll flex gap-2.5 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {(offers.length > 0 ? offers : products).slice(0, 8).map((product) => (
          <HorizontalProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* 8. شريط الثقة (منتج أصلي 100% ومضمون بدلاً من الاسترجاع) */}
      <TrustStrip />

      {/* 9. منتجات مميزة أخرى (شبكة 3 أعمدة) */}
      <div className="sec-header mt-4 mb-2 flex items-center justify-between">
        <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
          <Flame size={16} className="text-[#157a7d]" /> منتجات مميزة أخرى
        </h3>
      </div>

      <div className="best-grid grid grid-cols-3 gap-2 sm:gap-3.5">
        {(featured.length > 0 ? featured : products).slice(0, 6).map((product) => (
          <CompactProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* 10. بانر الجمال «جمالك .. اهتمامنا» */}
      <BeautyBanner />

      {/* 11. تقييمات العملاء */}
      <div className="mt-4 border-t border-[#e8eff1] pt-4">
        <StoreReviews />
      </div>
    </div>
  );
}
