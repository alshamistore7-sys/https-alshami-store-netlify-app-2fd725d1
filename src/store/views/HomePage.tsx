import { useRef, useState, useEffect } from "react";
import type { MouseEvent } from "react";
import {
  ArrowLeft,
  Sparkles,
  Award,
  Gem,
  ChevronRight,
  ChevronLeft,
  Gift,
  Truck,
  ShieldCheck,
  Headphones,
  Crown,
  Star,
  Flame,
  Tag,
  BadgePercent,
} from "lucide-react";
import { Link } from "@/store/components/Link";
import { ProductCard } from "@/store/components/ProductCard";
import { HorizontalSlider, CircleCategories } from "@/store/components/HorizontalSlider";
import { useShop } from "@/store/context/ShopContext";
import { StoreBanners } from "@/store/components/StoreBanners";
import { StoreReviews } from "@/store/components/StoreReviews";
import type { CategoryId } from "@/store/types";
import { heroImage } from "@/store/data/images";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { heroBannersQuery, defaultHeroSettings } from "@/store/lib/hero-banner";

/* ================= 1. شريط الماركات الأفقي مع ميزة السحب ================= */
function BrandsSlider({ brands }: { brands: ReturnType<typeof useShop>["catalog"]["brands"] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);
  const [isGrabbing, setIsGrabbing] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const preventImageDrag = (event: DragEvent) => {
      event.preventDefault();
    };

    el.addEventListener("dragstart", preventImageDrag);

    return () => {
      el.removeEventListener("dragstart", preventImageDrag);
    };
  }, []);

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;

    const el = containerRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = event.clientX;
    startScrollLeftRef.current = el.scrollLeft;
    setIsGrabbing(true);
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;

    if (!isDraggingRef.current || !el) return;

    const deltaX = event.clientX - startXRef.current;

    if (Math.abs(deltaX) > 4) {
      hasDraggedRef.current = true;
    }

    el.scrollLeft = startScrollLeftRef.current - deltaX;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
    setIsGrabbing(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onClickCapture={(event) => {
        if (hasDraggedRef.current) {
          event.preventDefault();
          event.stopPropagation();
          hasDraggedRef.current = false;
        }
      }}
      className={`no-scrollbar -mx-4 flex flex-nowrap items-stretch gap-4 overflow-x-auto px-4 py-4 scroll-smooth select-none sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 ${
        isGrabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{ touchAction: "pan-x" }}
    >
      {brands.map((brand) => (
        <Link
          key={brand.id}
          to={`/brand/${brand.id}`}
          className="group flex w-32 shrink-0 flex-col items-center justify-between gap-2.5 rounded-2xl border border-border/60 bg-card p-3 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-400 hover:shadow-md active:scale-95 sm:w-36"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-background/80 p-2 sm:h-24 sm:w-24">
            {brand.image ? (
              <img
                src={brand.image}
                alt={brand.name}
                loading="lazy"
                draggable={false}
                className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <span className="text-2xl font-bold text-brand-600">
                {brand.name.slice(0, 1)}
              </span>
            )}
          </div>

          <span className="w-full truncate text-center text-xs font-bold text-ink-900 transition-colors group-hover:text-brand-600 sm:text-sm">
            {brand.name}
          </span>
        </Link>
      ))}
    </div>
  );
}

/* ================= 2. شريط العروض والإعلانات المتحرك بسلاسة (Ads Marquee) ================= */
function AdsMarquee() {
  const ads = [
    {
      title: "خصومات حصرية لفترة محدودة",
      subtitle: "وفّر أكثر مع باقات العطور المختارة",
      icon: Gift,
      link: "/offers",
      btnText: "تصفح العروض",
      theme: "maroon-theme",
    },
    {
      title: "توصيل سريع وآمن لجميع المناطق",
      subtitle: "شحن موثوق وتغليف محكم يحمي طلبك",
      icon: Truck,
      link: "/category/all",
      btnText: "تسوّق الآن",
      theme: "",
    },
    {
      title: "منتجات أصلية 100% ومضمونة",
      subtitle: "عطور وتجميل من مصادرها الرسمية المعتمدة",
      icon: ShieldCheck,
      link: "/category/all",
      btnText: "اكتشف الجودة",
      theme: "dark-teal",
    },
    {
      title: "تغليف هدايا فاخر مخصص",
      subtitle: "أضف لمسة راقية لمناسباتك المميزة",
      icon: Gem,
      link: "/category/all",
      btnText: "اختر هديتك",
      theme: "maroon-theme",
    },
  ];

  return (
    <div className="ads-marquee-viewport my-4" aria-label="شريط العروض والخدمات">
      <div className="ads-marquee-track flex gap-4">
        {[...ads, ...ads].map((ad, idx) => {
          const Icon = ad.icon;
          return (
            <div key={idx} className="promo-slide-card shrink-0">
              <div className="p-info flex flex-col gap-1">
                <h4 className="text-xs font-bold text-ink-900">{ad.title}</h4>
                <p className="text-[11px] text-ink-700/80">{ad.subtitle}</p>
                <Link
                  to={ad.link}
                  className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-[10px] font-bold text-white transition-opacity hover:opacity-90"
                >
                  {ad.btnText} <ChevronLeft size={12} />
                </Link>
              </div>
              <div className="p-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 3. شريط الثقة والضمانات (Trust Strip) ================= */
function TrustStrip() {
  const items = [
    { icon: Gift, title: "عروض وخصومات", desc: "أسعار تنافسية ومميزة" },
    { icon: Award, title: "منتج أصلي 100%", desc: "ضمان الجودة والأصالة" },
    { icon: ShieldCheck, title: "دفع آمن ومتعدد", desc: "طرق دفع مرنة وموثوقة" },
    { icon: Headphones, title: "دعم فني متواصل", desc: "خدمة عملاء على مدار الساعة" },
  ];

  return (
    <section className="container-shop py-6">
      <div className="trust-strip-container">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex flex-col items-center gap-2 p-3 text-center sm:flex-row sm:text-right"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon size={22} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-ink-900 sm:text-sm">{item.title}</h4>
                <p className="text-[11px] text-ink-700/70">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ================= 4. البانر الجمالي الترويجي (Beauty Banner) ================= */
function BeautyBanner() {
  return (
    <section className="container-shop py-4">
      <div className="beauty-banner-wrap">
        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold text-brand-700 backdrop-blur-sm">
            <Sparkles size={13} /> عناية متكاملة
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-[#55233F] sm:text-3xl">
            جمالك .. اهتمامنا
          </h3>
          <p className="mt-1.5 text-xs text-ink-700 sm:text-sm">
            أرقى العطور العالمية ومستحضرات التجميل والعناية الأصلية المختارة بعناية لتبرز ألقكِ
            وحضوركِ في كل مناسبة.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/category/all"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#55233F] px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#431b32] hover:shadow-md"
            >
              تسوّقي المنتجات <ArrowLeft size={14} />
            </Link>
            <Link
              to="/offers"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white/80 px-4 py-2 text-xs font-bold text-ink-900 backdrop-blur-sm transition-colors hover:bg-white"
            >
              <BadgePercent size={14} className="text-brand-600" /> عروض العناية
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 5. المكون الرئيسي للصفحة الرئيسية ================= */
export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products, profile, categories, catalog } = useShop();
  const { data: heroSettings = defaultHeroSettings } = useQuery(heroBannersQuery);

  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const featured = products.filter((p) => p.isFeatured);
  const offers = products.filter((p) => p.oldPrice && p.oldPrice > p.price);

  // إعداد الشرائح النشطة
  const activeBanners = heroSettings.banners.filter((b) => b.isActive);
  const [currentIndex, setCurrentIndex] = useState(0);

  // التبديل التلقائي إذا كان مفعلاً ومعه احترام تقليل الحركة
  useEffect(() => {
    if (!heroSettings.autoRotate || activeBanners.length <= 1) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, (heroSettings.rotateIntervalSec || 5) * 1000);

    return () => clearInterval(interval);
  }, [heroSettings.autoRotate, heroSettings.rotateIntervalSec, activeBanners.length]);

  // البانر المعروض حالياً
  const currentBanner =
    (heroSettings.autoRotate
      ? activeBanners[currentIndex]
      : activeBanners.find((b) => b.id === heroSettings.activeBannerId)) ||
    activeBanners[0] || {
      desktopImageUrl: heroImage,
      mobileImageUrl: "",
      desktopPosition: "center 55%",
      mobilePosition: "35% center",
    };

  const desktopMinHeight = heroSettings.desktopHeight || 390;
  const mobileMinHeight = heroSettings.mobileHeight || 290;

  const nextBanner = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const prevBanner = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  return (
    <div>
      {/* 1. السلايدر الإعلاني الكبير (Hero Banner) */}
      <section
        className="store-hero relative"
        style={
          {
            "--hero-desktop-min-height": `${desktopMinHeight}px`,
            "--hero-mobile-min-height": `${mobileMinHeight}px`,
          } as React.CSSProperties
        }
      >
        <picture>
          {currentBanner.mobileImageUrl && (
            <source
              media="(max-width: 640px)"
              srcSet={currentBanner.mobileImageUrl}
            />
          )}
          <img
            src={currentBanner.desktopImageUrl}
            alt={`عطر من ${profile.name}`}
            fetchPriority="high"
            style={{
              objectPosition:
                typeof window !== "undefined" &&
                window.innerWidth <= 640 &&
                currentBanner.mobilePosition
                  ? currentBanner.mobilePosition
                  : currentBanner.desktopPosition || "center 55%",
            }}
          />
        </picture>

        {activeBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevBanner}
              aria-label="الشريحة السابقة"
              className="absolute right-3 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-all hover:bg-black/60 sm:h-10 sm:w-10"
            >
              <ChevronRight size={20} />
            </button>
            <button
              type="button"
              onClick={nextBanner}
              aria-label="الشريحة التالية"
              className="absolute left-3 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-all hover:bg-black/60 sm:h-10 sm:w-10"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {activeBanners.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`الانتقال للشريحة ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex ? "w-6 bg-brand-500" : "w-2 bg-white/70"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        <div className="container-shop">
          <div className="hero-copy">
            <span className="hero-kicker">
              <Sparkles size={16} /> إصدارات جديدة حصرياً
            </span>

            <h1 className="mt-4">{profile.name}</h1>
            <p>{profile.tagline}</p>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="shop"
                size="unstyled"
                onClick={() => onCategoryClick("all")}
              >
                تسوّق الآن <ArrowLeft size={18} />
              </Button>

              <Link
                to="/category/8c656b62-6809-45da-a642-011c51756213"
                className="btn-outline"
              >
                عطور نسائية
              </Link>
            </div>

            <div className="hero-trust">
              <span>
                <Award size={17} /> منتج أصلي 100%
              </span>

              <span>
                <Gem size={17} /> تغليف هدايا فاخر
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. أقسام المتجر الرئيسية */}
      <section className="container-shop py-10">
        <SectionTitle
          kicker="تسوّق حسب القسم"
          title="أقسام المتجر"
        />

        <CircleCategories
          items={categories.filter((category) => !category.parent_id)}
          onPick={onCategoryClick}
        />
      </section>

      {/* 3. شريط العروض والإعلانات الترويجي المتحرك */}
      <div className="container-shop">
        <AdsMarquee />
      </div>

      {/* 4. أقسام الماركات */}
      {catalog.brands.length > 0 && (
        <section className="container-shop py-8">
          <SectionTitle
            kicker="علامات مختارة"
            title="أقسام الماركات"
          />

          <BrandsSlider brands={catalog.brands} />
        </section>
      )}

      {/* 5. الأكثر مبيعاً */}
      <section className="container-shop py-8">
        <SectionTitle
          kicker="اختيار العملاء"
          title="الأكثر مبيعاً"
        />

        <HorizontalSlider>
          {bestSellers.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </HorizontalSlider>
      </section>

      {/* البانرات الوسطى للواجهة إن وُجدت */}
      <StoreBanners placement="home" />

      {/* 6. أحدث المنتجات */}
      <section className="container-shop py-8">
        <SectionTitle
          kicker="وصل حديثاً"
          title="أحدث المنتجات"
        />

        <HorizontalSlider>
          {newArrivals.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </HorizontalSlider>
      </section>

      {/* 7. العروض والتخفيضات */}
      <section className="container-shop py-8">
        <SectionTitle
          kicker="وفّر أكثر"
          title="العروض والتخفيضات"
        />

        <HorizontalSlider>
          {offers.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </HorizontalSlider>
      </section>

      {/* 8. شريط الثقة والضمانات */}
      <TrustStrip />

      {/* 9. المنتجات المميزة */}
      <section className="container-shop py-8">
        <SectionTitle
          kicker="مختارات ذهبية"
          title="المنتجات المميزة"
        />

        <HorizontalSlider>
          {featured.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </HorizontalSlider>
      </section>

      {/* 10. بانر الجمال الترويجي */}
      <BeautyBanner />

      {/* 11. تقييمات العملاء */}
      <div className="container-shop pb-12">
        <StoreReviews />
      </div>
    </div>
  );
}

/* ================= 6. عنوان الأقسام مع الخط الزخرفي ================= */
export function SectionTitle({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  return (
    <div className="mb-4 flex flex-col items-center gap-1.5 text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-brand-600 sm:text-sm">
        {kicker}
      </span>

      <h2 className="text-2xl font-extrabold text-ink-900 sm:text-3xl lg:text-4xl">
        {title}
      </h2>

      <span className="mt-1 h-1 w-16 rounded-full bg-gradient-to-l from-brand-600 to-brand-300" />
    </div>
  );
}
