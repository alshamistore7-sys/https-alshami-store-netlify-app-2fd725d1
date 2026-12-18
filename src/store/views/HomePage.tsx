import { useState, useEffect } from "react";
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
  Gift,
  ShieldCheck,
  Headphones,
  Check,
  Award,
} from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { useQuery } from "@tanstack/react-query";
import { heroBannersQuery, defaultHeroSettings } from "@/store/lib/hero-banner";
import type { CategoryId, Product } from "@/store/types";
import { heroImage } from "@/store/data/images";
import { ShoppingAdvisor } from "@/store/components/advisor/ShoppingAdvisor";
import { StoreReviews } from "@/store/components/StoreReviews";

/* ================= بطاقة المنتج المدمجة للشبكة (3 أعمدة) ================= */
function CompactProductCard({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, showToast, price: formatPrice } = useShop();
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
            isFav ? "text-[#6e2246]" : "text-[#888888] hover:text-[#6e2246]"
          }`}
        >
          <Heart size={16} fill={isFav ? "#6e2246" : "none"} />
        </button>

        {hasDiscount && (
          <span className="p-discount absolute top-0 right-0 z-10 rounded-full bg-[#157a7d] px-1.5 py-0.5 text-[9px] font-bold text-white">
            -{discountPct}%
          </span>
        )}

        <Link to={`/product/${product.id}`} className="block w-full text-center">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="p-img mx-auto my-1.5 h-19 w-19 rounded-lg object-contain transition-transform duration-200 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <span className="p-img mx-auto my-1.5 flex h-19 w-19 items-center justify-center rounded-lg bg-[#f2f9fa] text-[#157a7d]">
              <Sparkles size={22} />
            </span>
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-end">
        <Link to={`/product/${product.id}`} className="block">
          <h4 className="p-title line-clamp-2 min-h-[32px] text-center text-[11px] font-bold text-[#1f282a] transition-colors group-hover:text-[#157a7d]">
            {product.name}
          </h4>
        </Link>

        <div className="p-prices my-1 flex items-baseline justify-center gap-1.5">
          <span className="text-xs font-extrabold text-[#157a7d]">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="p-old text-[10px] text-[#8a9699] line-through">
              {formatPrice(product.oldPrice ?? 0)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`p-add-btn flex w-full items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold text-white transition-all active:scale-95 ${
            added ? "bg-[#0f5e61]" : "bg-[#157a7d] hover:bg-[#0f5e61]"
          }`}
        >
          {added ? (
            <>
              <Check size={13} /> تم الإضافة
            </>
          ) : (
            <>
              <ShoppingCart size={13} /> أضف للسلة
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ================= بطاقة المنتج الأفقية ================= */
function HorizontalProductCard({ product }: { product: Product }) {
  const { addToCart, toggleFavorite, isFavorite, showToast, price: formatPrice } = useShop();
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
    <div className="horiz-p-card group relative flex w-[122px] shrink-0 flex-col justify-between rounded-2xl border border-[#e8eff1] bg-white p-2 shadow-[0_3px_8px_rgba(0,0,0,0.025)] transition-all hover:border-[#157a7d]/40">
      <div className="relative">
        <button
          type="button"
          aria-label="المفضلة"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          className={`absolute top-0 left-0 z-10 p-1 ${
            isFav ? "text-[#6e2246]" : "text-[#888888] hover:text-[#6e2246]"
          }`}
        >
          <Heart size={15} fill={isFav ? "#6e2246" : "none"} />
        </button>

        {hasDiscount && (
          <span className="absolute top-0 right-0 z-10 rounded-full bg-[#157a7d] px-1 py-0.5 text-[8px] font-bold text-white">
            -{discountPct}%
          </span>
        )}

        <Link to={`/product/${product.id}`} className="block">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="mx-auto my-1 h-18 w-18 rounded-lg object-contain transition-transform group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <span className="mx-auto my-1 flex h-18 w-18 items-center justify-center rounded-lg bg-[#f2f9fa] text-[#157a7d]">
              <Sparkles size={20} />
            </span>
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-end">
        <Link to={`/product/${product.id}`} className="block">
          <h4 className="line-clamp-1 text-center text-[11px] font-bold text-[#1f282a]">
            {product.name}
          </h4>
        </Link>

        <div className="my-1 flex items-baseline justify-center gap-1 text-[11px] font-extrabold text-[#157a7d]">
          <span>{formatPrice(product.price)}</span>
          {hasDiscount && (
            <span className="text-[9px] text-[#8a9699] line-through">
              {formatPrice(product.oldPrice ?? 0)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`flex w-full items-center justify-center gap-1 rounded-full py-1 text-[10px] font-bold text-white transition-all active:scale-95 ${
            added ? "bg-[#0f5e61]" : "bg-[#157a7d] hover:bg-[#0f5e61]"
          }`}
        >
          {added ? "تم" : "أضف"}
        </button>
      </div>
    </div>
  );
}

/* ================= 1. سلايدر الهيرو الرئيسي ================= */
function HeroSlider() {
  const { data: heroSettings = defaultHeroSettings } = useQuery(heroBannersQuery);
  const activeBanners = heroSettings.banners.filter((b) => b.isActive);

  const fallbackSlides = [
    {
      title: "بشرة أكثر نضارة",
      subtitle: "عناية طبية متكاملة",
      btnText: "اكتشف المزيد",
      link: "/category/all",
      image: heroImage,
    },
    {
      title: "عطور ملكية فاخرة",
      subtitle: "ثبات وفوحان يدوم طويلاً",
      btnText: "تسوق العطور",
      link: "/category/all",
      image: heroImage,
    },
  ];

  const slides = activeBanners.length > 0
    ? activeBanners.map((b) => ({
        title: b.title || "عناية فاخرة",
        subtitle: "جمالك يستحق الأفضل",
        btnText: "اكتشف المزيد",
        link: "/category/all",
        image: b.desktopImageUrl || b.mobileImageUrl || heroImage,
      }))
    : fallbackSlides;

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="hero-banner relative mb-3.5 h-44 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#bce8ec] via-[#e3f6f8] to-[#c2e6e9] shadow-[0_6px_18px_rgba(15,94,97,0.07)]">
      {slides.map((s, idx) => (
        <div
          key={idx}
          className={`hero-slide absolute inset-0 flex items-center justify-between p-4 transition-opacity duration-500 ${
            idx === current ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <div className="hero-text z-10 w-[56%] text-center">
            <h2 className="mb-0.5 text-lg font-extrabold text-[#111111]">{s.title}</h2>
            <h3 className="mb-2.5 text-sm font-extrabold text-[#0f5e61]">{s.subtitle}</h3>
            <Link
              to={s.link}
              className="hero-btn inline-flex items-center gap-1.5 rounded-full bg-[#6e2246] px-4 py-1.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(110,34,70,0.3)] hover:bg-[#8b2e59]"
            >
              {s.btnText} <ChevronLeft size={13} />
            </Link>
          </div>

          <div className="hero-img flex h-full w-[44%] items-center justify-center">
            <img
              src={s.image}
              alt={s.title}
              className="max-h-36 max-w-full rounded-xl object-contain drop-shadow-[0_8px_12px_rgba(15,94,97,0.22)]"
            />
          </div>
        </div>
      ))}

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="السابق"
            onClick={() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length)}
            className="slider-arrow absolute top-1/2 right-2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            aria-label="التالي"
            onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
            className="slider-arrow absolute top-1/2 left-2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
          >
            <ChevronLeft size={14} />
          </button>

          <div className="slider-dots absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === current ? "w-4 bg-[#157a7d]" : "w-1.5 bg-black/20"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ================= 3. شريط العروض المتحرك ================= */
function PromoAdsMarquee() {
  const cards = [
    {
      id: 1,
      title: "خصم إضافي بكوبون",
      code: "SHAMI10",
      btn: "اطلب الآن",
      bg: "bg-[#fbeff4] border border-[#f5d5e2]",
      textColor: "text-[#6e2246]",
      btnBg: "bg-[#6e2246] text-white",
    },
    {
      id: 2,
      title: "عروض مميزة وحصرية",
      badge: "خصم يصل إلى 30%",
      btn: "تصفح العروض",
      bg: "bg-[#eaf6f7] border border-[#d2ecf0]",
      textColor: "text-[#0f5e61]",
      btnBg: "bg-[#157a7d] text-white",
    },
    {
      id: 3,
      title: "منتج أصلي ومضمون 100%",
      badge: "جودة معتمدة",
      btn: "اعرف المزيد",
      bg: "bg-[#eaf6f7] border border-[#d2ecf0]",
      textColor: "text-[#0f5e61]",
      btnBg: "bg-[#157a7d] text-white",
    },
    {
      id: 4,
      title: "توصيل سريع وآمن",
      badge: "لجميع المحافظات",
      btn: "تسوق الآن",
      bg: "bg-[#fbeff4] border border-[#f5d5e2]",
      textColor: "text-[#6e2246]",
      btnBg: "bg-[#6e2246] text-white",
    },
  ];

  return (
    <div className="ads-marquee-viewport my-2.5 w-full overflow-hidden">
      <div className="ads-marquee-track flex w-max gap-3">
        {[...cards, ...cards].map((c, i) => (
          <div
            key={i}
            className={`promo-slide-card flex h-17 w-60 shrink-0 items-center justify-between rounded-2xl px-3 py-2 shadow-sm ${c.bg}`}
          >
            <div>
              <p className={`text-[11px] font-extrabold ${c.textColor}`}>
                {c.code ? `${c.code} ${c.title}` : c.title}
              </p>
              {c.badge && (
                <span className="text-[10px] font-semibold text-[#555555]">
                  {c.badge}
                </span>
              )}
            </div>
            <Link
              to="/offers"
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${c.btnBg}`}
            >
              {c.btn}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= 8. شريط الثقة ================= */
function TrustStrip() {
  const items = [
    { title: "عروض وخصومات", desc: "مميزة وحصرية", icon: Gift },
    { title: "دفع آمن", desc: "ومتعدد الطرق", icon: ShieldCheck },
    { title: "منتج أصلي", desc: "100% ومضمون", icon: Award },
    { title: "دعم فني", desc: "على مدار الساعة", icon: Headphones },
  ];

  return (
    <div className="trust-strip my-3.5 grid grid-cols-4 rounded-2xl border border-[#e1f0f2] bg-[#f2f9fa] py-2.5 px-1 text-center">
      {items.map((it, idx) => {
        const Icon = it.icon;
        return (
          <div
            key={idx}
            className={`trust-item flex flex-col items-center gap-1 px-1 ${
              idx !== items.length - 1 ? "border-l border-[#cfe5e8]" : ""
            }`}
          >
            <Icon size={16} className="text-[#157a7d]" />
            <span className="text-[10px] font-bold text-[#111111] leading-tight">{it.title}</span>
            <span className="text-[9px] text-[#666666] leading-tight">{it.desc}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ================= 10. بانر جمالك .. اهتمامنا ================= */
function BeautyBanner() {
  return (
    <div className="beauty-banner relative mb-4 flex h-24 w-full items-center justify-between overflow-hidden rounded-2xl border border-[#e0eff1] bg-gradient-to-r from-[#d7eef1] via-[#eef8f9] to-[#d2e9ec] px-4 shadow-sm">
      <div className="z-10 text-right">
        <h3 className="text-base font-extrabold text-[#6e2246] sm:text-lg">
          جمالك .. اهتمامنا
        </h3>
        <p className="text-[11px] font-semibold text-[#0f5e61]">
          أفضل منتجات العناية بالبشرة والشعر المختارة بعناية
        </p>
      </div>

      <img
        src={heroImage}
        alt="جمالك اهتمامنا"
        className="beauty-face h-full w-32 object-cover object-center"
      />
    </div>
  );
}

/* ================= الصفحة الرئيسية ================= */
export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products, categories, catalog } = useShop();

  const activeProducts = products.filter((p) => p.isActive !== false);

  const bestSellers = activeProducts.filter((p) => p.isBestSeller);
  const newArrivals = activeProducts.filter((p) => p.isNew);
  const offers = activeProducts.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const featured = activeProducts.filter((p) => p.isFeatured);

  return (
    <div className="main-content mx-auto w-full max-w-[480px] bg-white px-3.5 pt-2.5 pb-20 sm:max-w-xl md:max-w-3xl lg:max-w-5xl">
      <HeroSlider />
      <ShoppingAdvisor />

      {/* أقسام المتجر */}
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

      {/* شريط الإعلانات المتحرك */}
      <PromoAdsMarquee />

      {/* أقسام الماركات */}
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

      {/* الأكثر مبيعاً */}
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

      <div className="best-grid grid grid-cols-3 gap-2">
        {(bestSellers.length > 0 ? bestSellers : activeProducts).slice(0, 9).map((prod) => (
          <CompactProductCard key={prod.id} product={prod} />
        ))}
      </div>

      {/* منتجات جديدة */}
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

      <div className="static-scroll flex gap-2 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {(newArrivals.length > 0 ? newArrivals : activeProducts.slice(3)).slice(0, 12).map((prod) => (
          <HorizontalProductCard key={prod.id} product={prod} />
        ))}
      </div>

      {/* العروض والتخفيضات */}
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

      <div className="static-scroll flex gap-2 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {(offers.length > 0 ? offers : activeProducts).slice(0, 12).map((prod) => (
          <HorizontalProductCard key={prod.id} product={prod} />
        ))}
      </div>

      {/* شريط الثقة */}
      <TrustStrip />

      {/* منتجات مميزة */}
      {featured.length > 0 && (
        <>
          <div className="sec-header mt-4 mb-2 flex items-center justify-between">
            <h3 className="sec-title flex items-center gap-1.5 text-sm font-extrabold text-[#111111] sm:text-base">
              <Award size={16} className="text-[#157a7d]" /> منتجات مميزة أخرى
            </h3>
          </div>
          <div className="best-grid grid grid-cols-3 gap-2">
            {featured.slice(0, 6).map((prod) => (
              <CompactProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </>
      )}

      {/* بانر جمالك */}
      <BeautyBanner />

      {/* تقييمات العملاء */}
      <div className="mt-4">
        <StoreReviews />
      </div>
    </div>
  );
}

/* ================= مكوّن عنوان الأقسام المطلوب لبقية الصفحات ================= */
export function SectionTitle({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  return (
    <div className="mb-4 flex flex-col items-center gap-1.5 text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-[#157a7d] sm:text-sm">
        {kicker}
      </span>
      <h2 className="text-2xl font-extrabold text-[#111111] sm:text-3xl">
        {title}
      </h2>
      <span className="mt-1 h-1 w-16 rounded-full bg-gradient-to-l from-[#157a7d] to-[#6e2246]" />
    </div>
  );
}
