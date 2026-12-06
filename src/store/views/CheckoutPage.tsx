import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { findVariant } from "@/store/lib/variants";
import { useState } from "react";
import { CheckCircle2, CreditCard, Banknote, Package, ArrowLeft } from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { SHIPPING_COST, SHIPPING_FREE_THRESHOLD } from "./CartPage";

const cities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "أبها",
  "تبوك",
  "بريدة",
  "الطائف",
];

export function CheckoutPage() {
  const {
    cart,
    products,
    cartTotal,
    user,
    clearCart,
    showToast,
    currency,
    price: formatPrice,
    profile,
  } = useShop();
  const items = cart
    .map((item) => ({ item, product: products.find((p) => p.id === item.productId) }))
    .filter((x): x is { item: (typeof cart)[number]; product: (typeof products)[number] } =>
      Boolean(x.product),
    );
  const shipping = cartTotal >= SHIPPING_FREE_THRESHOLD || cartTotal === 0 ? 0 : SHIPPING_COST;

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    phone: "",
    city: cities[0] ?? "الرياض",
    address: "",
    payment: "cod" as "cod" | "card",
    notes: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const [orderId, setOrderId] = useState<string | null>(null);

  if (orderId) {
    return (
      <div className="container-shop py-20 text-center">
        <span className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-brand-700">
          <CheckCircle2 size={44} />
        </span>
        <h1 className="text-3xl font-bold">تم استلام طلبك بنجاح!</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-700/85">
          شكراً لثقتك بـ{profile.name}. رقم طلبك هو{" "}
          <span className="font-extrabold text-brand-700">#{orderId}</span> — سيتواصل معك فريقنا
          لتأكيد التفاصيل قريباً.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/" className="btn-gold">
            مواصلة التسوّق
            <ArrowLeft size={18} />
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-shop py-24 text-center">
        <span className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-brand-600">
          <Package size={40} />
        </span>
        <h1 className="text-3xl font-bold">لا يوجد طلب لإتمامه</h1>
        <p className="mt-3 text-ink-700/80">أضف منتجات إلى سلتك أولاً ثم عد لإتمام الطلب.</p>
        <Link to="/" className="btn-gold mt-8">
          ابدأ التسوّق
          <ArrowLeft size={18} />
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.fullName.trim().length < 2) return setError("يرجى إدخال الاسم الكامل");
    if (!/^0?5\d{8}$/.test(form.phone.replace(/\s/g, "")))
      return setError("يرجى إدخال رقم جوال سعودي صحيح (مثال: 0512345678)");
    if (form.address.trim().length < 10) return setError("يرجى إدخال العنوان بالتفصيل");
    if (busy) return;
    setBusy(true);
    const { data, error: saveError } = await supabase.rpc("place_order", {
      input: {
        customerName: form.fullName,
        customerPhone: form.phone.replace(/\s/g, ""),
        customerEmail: user?.email ?? "",
        city: form.city,
        address: form.address,
        notes: form.notes,
        payment: form.payment,
        currency,
        idempotencyKey: key,
        items: cart.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          ...(i.variantId ? { variantId: i.variantId } : {}),
        })),
      },
    });
    setBusy(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    const result = data as { ok: boolean; orderNumber: string };
    if (!result?.ok) {
      setError("تعذر حفظ الطلب، حاول مرة أخرى");
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    clearCart();
    setOrderId(result.orderNumber);
    showToast("تم حفظ طلبك بنجاح");
  };

  return (
    <div className="container-shop py-12">
      <h1 className="mb-2 text-3xl font-bold">إتمام الطلب</h1>
      <p className="mb-10 text-ink-700/80">خطوة أخيرة ويصلك طلبك إلى باب منزلك</p>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={submit} className="card-shop flex flex-col gap-5 p-6 lg:col-span-2">
          <h2 className="text-xl font-bold">بيانات التوصيل</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              الاسم الكامل
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="مثال: نورة العتيبي"
                className="input-shop"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              رقم الجوال
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="05xxxxxxxx"
                className="input-shop"
                dir="ltr"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              المدينة
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-shop"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              العنوان بالتفصيل
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="الحي، الشارع، رقم المبنى"
                className="input-shop"
              />
            </label>
          </div>

          <h2 className="mt-2 text-xl font-bold">طريقة الدفع</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                id: "cod" as const,
                icon: Banknote,
                title: "الدفع عند الاستلام",
                desc: "ادفع نقداً عند وصول الطلب",
              },
              {
                id: "card" as const,
                icon: CreditCard,
                title: "بطاقة بنكية",
                desc: "غير مفعّل حالياً",
              },
            ].map(({ id, icon: Icon, title, desc }) => (
              <Button
                variant="unstyled"
                size="unstyled"
                key={id}
                disabled={id === "card"}
                type="button"
                onClick={() => setForm({ ...form, payment: id })}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-right transition-all duration-300 ${
                  form.payment === id
                    ? "border-brand-400 bg-brand-50 shadow-gold"
                    : "border-ink-100 bg-card hover:border-brand-200"
                }`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${form.payment === id ? "bg-brand-400 text-ink-900" : "bg-muted text-ink-700"}`}
                >
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block font-bold text-ink-900">{title}</span>
                  <span className="block text-xs text-ink-700/70">{desc}</span>
                </span>
              </Button>
            ))}
          </div>

          <label className="flex flex-col gap-2 text-sm font-semibold">
            ملاحظات إضافية (اختياري)
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="أي تفاصيل تساعد مندوب التوصيل..."
              rows={3}
              className="input-shop resize-none"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}

          <Button
            variant="unstyled"
            size="unstyled"
            type="submit"
            disabled={busy}
            className="btn-gold w-full sm:w-auto sm:self-start"
          >
            {busy ? "جارٍ حفظ الطلب..." : "تأكيد الطلب"} — {formatPrice(cartTotal + shipping)}
          </Button>
        </form>

        <aside className="card-shop h-fit p-6 lg:sticky lg:top-32">
          <h2 className="mb-6 text-xl font-bold">ملخص الطلب</h2>
          <div className="flex max-h-64 flex-col gap-4 overflow-y-auto pl-1">
            {items.map(({ item, product }) => {
              const variant = findVariant(product, item.variantId);
              const unitPrice = variant?.price ?? product.price;
              return (
                <div
                  key={`${product.id}-${item.variantId ?? "base"}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={variant?.image ?? product.image}
                    alt={product.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div className="flex-1 text-sm">
                    <div className="font-bold leading-snug">{product.name}</div>
                    {variant && (
                      <div className="text-xs text-ink-700/70">
                        {variant.type === "size" ? "الحجم" : "اللون"}: {variant.label}
                      </div>
                    )}
                    <div className="text-ink-700/70">الكمية: {item.quantity}</div>
                  </div>
                  <span className="text-sm font-bold">
                    {formatPrice(unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-dashed border-ink-100 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-700/80">المجموع الفرعي</span>
              <span className="font-bold">{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-700/80">الشحن</span>
              <span className="font-bold">{shipping === 0 ? "مجاني" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-bold">الإجمالي</span>
              <span className="font-extrabold text-brand-700">
                {formatPrice(cartTotal + shipping)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
