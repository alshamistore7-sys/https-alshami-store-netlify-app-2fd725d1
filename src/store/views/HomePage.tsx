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

export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products, profile, categories, catalog } = useShop();
  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const featured = products.filter((p) => p.isFeatured);
  const offers = products.filter((p) => p.oldPrice && p.oldPrice > p.price);

  return (
    <div>
      <section className="store-hero">
        <img src={heroImage} alt={`عطر من ${profile.name}`} fetchPriority="high" />
        <div className="container-shop">
          <div className="hero-copy">
            <span className="hero-kicker">
              <Sparkles size={16} /> إصدارات جديدة حصرياً
            </span>
            <h1 className="mt-4">{profile.name}</h1>
            <p>{profile.tagline}</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="shop" size="unstyled" onClick={() => onCategoryClick("all")}>
                تسوّق الآن <ArrowLeft size={18} />
              </Button>
              <Link to="/category/8c656b62-6809-45da-a642-011c51756213" className="btn-outline">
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

      <section className="container-shop py-12">
        <SectionTitle kicker="تسوّق حسب القسم" title="أقسام المتجر" />
        <CircleCategories items={categories.filter((c) => !c.parent_id)} onPick={onCategoryClick} />
      </section>

      <section className="container-shop py-8">
        <SectionTitle kicker="اختيار العملاء" title="الأكثر مبيعاً" />
        <HorizontalSlider>
          {bestSellers.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <StoreBanners placement="home" />
      {catalog.brands.length > 0 && (
        <section className="container-shop py-8">
          <SectionTitle kicker="علامات مختارة" title="الماركات" />
          <div className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 py-6 scroll-smooth snap-x snap-mandatory sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:justify-center md:px-0">
            {catalog.brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/brand/${brand.id}`}
                className="flex w-28 shrink-0 snap-start flex-col items-center gap-3 transition-transform active:scale-95"
              >
                {brand.image && (
                  <img
                    src={brand.image}
                    alt={brand.name}
                    loading="lazy"
                    className="h-20 w-20 object-contain"
                  />
                )}
                <span className="text-center font-bold">{brand.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-shop py-8">
        <SectionTitle kicker="وصل حديثاً" title="أحدث المنتجات" />
        <HorizontalSlider>
          {newArrivals.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <section className="container-shop py-8">
        <SectionTitle kicker="مختارات ذهبية" title="المنتجات المميزة" />
        <HorizontalSlider>
          {featured.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <section className="container-shop py-8 pb-16">
        <SectionTitle kicker="وفّر أكثر" title="العروض والخصومات" />
        <HorizontalSlider>
          {offers.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>
      <div className="container-shop"><StoreReviews /></div>
    </div>
  );
}

export function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-2 flex flex-col items-center gap-2 text-center">
      <span className="text-sm font-bold uppercase tracking-widest text-brand-600">{kicker}</span>
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      <span className="mt-1 h-1 w-16 rounded-full bg-gradient-to-l from-brand-600 to-brand-300" />
    </div>
  );
}
