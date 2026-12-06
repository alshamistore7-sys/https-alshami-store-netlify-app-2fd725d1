import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { findVariant } from "@/store/lib/variants";
import { shippingCost } from "@/store/lib/rules";

export { SHIPPING_FREE_THRESHOLD, SHIPPING_COST } from "@/store/lib/rules";
import { SHIPPING_FREE_THRESHOLD } from "@/store/lib/rules";

export function CartPage({ onCheckout }: { onCheckout: () => void }) {
  const {
    cart,
    products,
    setQuantity,
    removeFromCart,
    cartTotal,
    user,
    price: formatPrice,
  } = useShop();
  const items = cart
    .map((item) => ({ item, product: products.find((p) => p.id === item.productId) }))
    .filter((x): x is { item: (typeof cart)[number]; product: (typeof products)[number] } =>
      Boolean(x.product),
    );

  const shipping = shippingCost(cartTotal);

  if (items.length === 0) {
    return (
      <div className="container-shop py-24 text-center">
        <span className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-brand-600">
          <ShoppingBag size={40} />
        </span>
        <h1 className="text-3xl font-bold">سلتك فارغة</h1>
        <p className="mx-auto mt-3 max-w-sm text-ink-700/80">
          لم تضف أي منتجات بعد. استعرض أقسام المتجر واختر ما يناسب ذوقك.
        </p>
        <Link to="/" className="btn-gold mt-8">
          ابدأ التسوّق
          <ArrowLeft size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-shop py-12">
      <h1 className="mb-2 text-3xl font-bold">سلة المشتريات</h1>
      <p className="mb-10 text-ink-700/80">لديك {items.length} منتج في السلة</p>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          {items.map(({ item, product }) => {
            const variant = findVariant(product, item.variantId);
            const unitPrice = variant?.price ?? product.price;
            return (
              <div
                key={`${product.id}-${item.variantId ?? "base"}`}
                className="cart-row card-shop flex items-center gap-4 p-4"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="shrink-0 overflow-hidden rounded-2xl bg-muted"
                >
                  <img
                    src={variant?.image ?? product.image}
                    alt={product.name}
                    className="h-24 w-24 object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-xs font-semibold text-brand-600">{product.brand}</span>
                  <Link
                    to={`/product/${product.id}`}
                    className="font-bold leading-snug hover:text-brand-600"
                  >
                    {product.name}
                  </Link>
                  {variant && (
                    <span className="text-xs font-semibold text-ink-700">
                      {variant.type === "size" ? "الحجم" : "اللون"}: {variant.label}
                    </span>
                  )}
                  {!variant && <span className="text-sm text-ink-700/70">{product.size}</span>}
                  <span className="text-lg font-extrabold text-ink-900">
                    {formatPrice(unitPrice)}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center gap-1 rounded-full border border-ink-100 bg-card p-1">
                    <Button
                      variant="unstyled"
                      size="unstyled"
                      type="button"
                      onClick={() => setQuantity(product.id, item.quantity - 1, item.variantId)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"
                      aria-label="تقليل الكمية"
                    >
                      <Minus size={14} />
                    </Button>
                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                    <Button
                      variant="unstyled"
                      size="unstyled"
                      type="button"
                      onClick={() => setQuantity(product.id, item.quantity + 1, item.variantId)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"
                      aria-label="زيادة الكمية"
                    >
                      <Plus size={14} />
                    </Button>
                  </div>
                  <Button
                    variant="unstyled"
                    size="unstyled"
                    type="button"
                    onClick={() => removeFromCart(product.id, item.variantId)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-destructive hover:underline"
                  >
                    <Trash2 size={14} />
                    إزالة
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="card-shop h-fit p-6 lg:sticky lg:top-32">
          <h2 className="mb-6 text-xl font-bold">ملخص الطلب</h2>
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-700/80">المجموع الفرعي</span>
              <span className="font-bold">{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-700/80">الشحن</span>
              <span className="font-bold">{shipping === 0 ? "مجاني" : formatPrice(shipping)}</span>
            </div>
            {shipping > 0 && (
              <p className="rounded-xl bg-brand-50 p-3 text-xs font-semibold text-brand-700">
                أضف منتجات بقيمة {formatPrice(SHIPPING_FREE_THRESHOLD - cartTotal)} للحصول على شحن
                مجاني
              </p>
            )}
            <div className="my-2 border-t border-dashed border-ink-100" />
            <div className="flex justify-between text-lg">
              <span className="font-bold">الإجمالي</span>
              <span className="font-extrabold text-brand-700">
                {formatPrice(cartTotal + shipping)}
              </span>
            </div>
          </div>
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={onCheckout}
            className="btn-gold mt-6 w-full"
          >
            متابعة إتمام الطلب
            <ArrowLeft size={18} />
          </Button>
          {!user && (
            <p className="mt-4 text-center text-xs text-ink-700/70">
              لديك حساب؟{" "}
              <Link to="/login" className="font-bold text-brand-700 hover:underline">
                سجّل الدخول
              </Link>{" "}
              لتتبع طلباتك بسهولة
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
