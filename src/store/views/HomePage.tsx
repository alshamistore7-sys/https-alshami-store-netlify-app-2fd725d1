import { useRef, useState, useEffect } from "react";
import type { MouseEvent, CSSProperties } from "react";
import { ArrowLeft, Sparkles, Award, Gem } from "lucide-react";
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
import {
  heroBannersQuery,
  defaultHeroSettings,
} from "@/store/lib/hero-banner";

function BrandsSlider({
  brands,
}: {
  brands: ReturnType<typeof useShop>["catalog"]["brands"];
}) {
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

export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products, profile, categories, catalog } = useShop();

  const { data: heroSettings = defaultHeroSettings } =
    useQuery(heroBannersQuery);

  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const featured = products.filter((p) => p.isFeatured);
  const offers = products.filter((p) => p.oldPrice && p.oldPrice > p.price);

  const activeBanners = heroSettings.banners
    .filter((banner) => banner.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!heroSettings.autoRotate || activeBanners.length <= 1) {
      setCurrentIndex(0);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % activeBanners.length);
    }, heroSettings.rotateIntervalSec * 1000);

    return () => window.clearInterval(interval);
  }, [
    heroSettings.autoRotate,
    heroSettings.rotateIntervalSec,
    activeBanners.length,
  ]);

  useEffect(() => {
    if (currentIndex >= activeBanners.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, activeBanners.length]);

  const selectedBanner = activeBanners.find(
    (banner) => banner.id === heroSettings.activeBannerId,
  );

  const currentBanner = heroSettings.autoRotate
    ? activeBanners[currentIndex] || selectedBanner
    : selectedBanner || activeBanners[0];

  const desktopImage = currentBanner?.desktopImageUrl || heroImage;
  const mobileImage = currentBanner?.mobileImageUrl || "";

  const desktopPosition =
    currentBanner?.desktopPosition || "center 55%";

  const mobilePosition =
    currentBanner?.mobilePosition || "35% center";

  const heroStyle = {
    "--hero-desktop-min-height": `${heroSettings.desktopHeight || 390}px`,
    "--hero-mobile-min-height": `${heroSettings.mobileHeight || 290}px`,
    "--hero-image-position-desktop": desktopPosition,
    "--hero-image-position-mobile": mobilePosition,
  } as CSSProperties;

  return (
    <div>
      <section className="store-hero" style={heroStyle}>
        <picture>
          {mobileImage && (
            <source
              media="(max-width: 640px)"
              srcSet={mobileImage}
            />
          )}

          <img
            src={desktopImage}
            alt={`واجهة ${profile.name}`}
            fetchPriority="high"
            style={{
              objectPosition: desktopPosition,
            }}
          />
        </picture>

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

      {/* أقسام المتجر الرئيسية */}
      <section className="container-shop py-12">
        <SectionTitle
          kicker="تسوّق حسب القسم"
          title="أقسام المتجر"
        />

        <CircleCategories
          items={categories.filter((category) => !category.parent_id)}
          onPick={onCategoryClick}
        />
      </section>

      {/* الأكثر مبيعاً */}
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

      <StoreBanners placement="home" />

      {/* الماركات */}
      {catalog.brands.length > 0 && (
        <section className="container-shop py-8">
          <SectionTitle
            kicker="علامات مختارة"
            title="الماركات"
          />

          <BrandsSlider brands={catalog.brands} />
        </section>
      )}

      {/* أحدث المنتجات */}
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

      {/* المنتجات المميزة */}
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

      {/* العروض والخصومات */}
      <section className="container-shop py-8 pb-16">
        <SectionTitle
          kicker="وفّر أكثر"
          title="العروض والخصومات"
        />

        <HorizontalSlider>
          {offers.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </HorizontalSlider>
      </section>

      <div className="container-shop">
        <StoreReviews />
      </div>
    </div>
  );
}

export function SectionTitle({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  return (
    <div className="mb-2 flex flex-col items-center gap-2 text-center">
      <span className="text-sm font-bold uppercase tracking-widest text-brand-600">
        {kicker}
      </span>

      <h2 className="text-3xl font-bold sm:text-4xl">
        {title}
      </h2>

      <span className="mt-1 h-1 w-16 rounded-full bg-gradient-to-l from-brand-600 to-brand-300" />
    </div>
  );
}
