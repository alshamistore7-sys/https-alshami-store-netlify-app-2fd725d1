import { ArrowLeft, Sparkles, Award, Gem } from "lucide-react";
import { Link } from "@/store/components/Link";
import { ProductCard } from "@/store/components/ProductCard";
import { HorizontalSlider, CircleCategories } from "@/store/components/HorizontalSlider";
import { useShop } from "@/store/context/ShopContext";
import { categories } from "@/store/data/catalog";
import type { CategoryId } from "@/store/types";

import { heroImage } from "@/store/data/images";
import { Button } from "@/components/ui/button";

export function HomePage({
  onCategoryClick,
}: {
  onCategoryClick: (id: CategoryId | "all") => void;
}) {
  const { products } = useShop();
  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const featured = products.filter((p) => p.rating >= 4.8);
  const offers = products.filter((p) => p.oldPrice);

  return (
    <div>
      <section className="store-hero">
        <img src={heroImage} alt="عطر فاخر من دار العنبر" fetchPriority="high" />
        <div className="container-shop">
          <div className="hero-copy">
            <span className="hero-kicker">
              <Sparkles size={16} /> إصدارات جديدة حصرياً
            </span>
            <h1 className="mt-4">دار العنبر</h1>
            <p>
              فخامة العطور العربية بين يديك. مجموعة منتقاة من العطور ومستحضرات التجميل والعناية،
              بجودة أصلية وذوق راقٍ.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="shop" size="unstyled" onClick={() => onCategoryClick("all")}>
                تسوّق الآن <ArrowLeft size={18} />
              </Button>
              <Link to="/category/women-perfumes" className="btn-outline">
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
        <CircleCategories items={categories} onPick={onCategoryClick} />
      </section>

      <section className="container-shop py-8">
        <SectionTitle kicker="اختيار العملاء" title="الأكثر مبيعاً" />
        <HorizontalSlider>
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <section className="my-8 bg-ink-900 py-14">
        <div className="container-shop flex flex-col items-center gap-6 text-center">
          <span className="badge-shop !bg-brand-400/15 !text-brand-300">عرض هذا الأسبوع</span>
          <h2 className="max-w-2xl text-3xl font-bold text-primary-foreground sm:text-4xl">
            خصم يصل إلى <span className="text-gradient-gold">25%</span> على مجموعات العناية
          </h2>
          <p className="max-w-xl text-brand-100/70">
            وفّر أكثر عند شراء المجموعات المتكاملة للعناية بالبشرة والشعر. الكمية محدودة.
          </p>
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={() => onCategoryClick("skincare")}
            className="btn-gold"
          >
            اكتشف العروض
            <ArrowLeft size={18} />
          </Button>
        </div>
      </section>

      <section className="container-shop py-8">
        <SectionTitle kicker="وصل حديثاً" title="أحدث المنتجات" />
        <HorizontalSlider>
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <section className="container-shop py-8">
        <SectionTitle kicker="مختارات ذهبية" title="المنتجات المميزة" />
        <HorizontalSlider>
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>

      <section className="container-shop py-8 pb-16">
        <SectionTitle kicker="وفّر أكثر" title="العروض والخصومات" />
        <HorizontalSlider>
          {offers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HorizontalSlider>
      </section>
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
