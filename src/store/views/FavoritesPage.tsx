import { Heart, ArrowLeft } from "lucide-react";
import { Link } from "@/store/components/Link";
import { ProductCard } from "@/store/components/ProductCard";
import { useShop } from "@/store/context/ShopContext";

export function FavoritesPage() {
  const { products, favorites } = useShop();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="container-shop py-12">
      <div className="mb-10 text-center">
        <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-destructive/10 text-destructive">
          <Heart size={28} />
        </span>

        <h1 className="text-3xl font-bold">قائمة المفضلة</h1>

        <p className="mt-2 text-ink-700/80">
          {favProducts.length > 0
            ? `${favProducts.length} منتج محفوظ`
            : "لم تحفظ أي منتجات بعد"}
        </p>
      </div>

      {favProducts.length === 0 ? (
        <div className="card-shop mx-auto max-w-md p-10 text-center">
          <p className="text-ink-700/80">
            اضغط على أيقونة القلب في أي منتج لحفظه هنا والعودة إليه لاحقاً.
          </p>

          <Link to="/" className="btn-gold mt-6">
            استعرض المنتجات
            <ArrowLeft size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {favProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
