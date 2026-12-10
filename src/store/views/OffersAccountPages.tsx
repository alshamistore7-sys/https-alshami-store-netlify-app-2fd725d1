import { Tag } from "lucide-react";
import { ProductCard } from "@/store/components/ProductCard";
import { useShop } from "@/store/context/ShopContext";
import { StoreBanners } from "@/store/components/StoreBanners";

export function OffersPage() {
  const { products } = useShop();

  const offers = products.filter(
    (p) => p.oldPrice && p.oldPrice > p.price,
  );

  return (
    <div className="container-shop py-12 pb-24 lg:pb-12">
      <div className="mb-10 text-center">
        <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-700">
          <Tag size={28} />
        </span>

        <h1 className="text-3xl font-bold">
          العروض والخصومات
        </h1>

        <p className="mt-2 text-ink-700/80">
          منتجات بأسعار مخفضة لفترة محدودة
        </p>
      </div>

      <StoreBanners placement="offers" />

      {offers.length === 0 ? (
        <div className="card-shop mx-auto max-w-md p-10 text-center">
          <p className="text-ink-700/80">
            لا توجد عروض حالياً — تابعنا قريباً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {offers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
