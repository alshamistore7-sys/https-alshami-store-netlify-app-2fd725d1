import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { findVariant } from "@/store/lib/variants";
import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Banknote, Package, ArrowLeft } from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { SHIPPING_COST, SHIPPING_FREE_THRESHOLD } from "./CartPage";
import { normalizeYemenPhone } from "@/store/lib/catalog-rules";
export { normalizeYemenPhone } from "@/store/lib/catalog-rules";

type Zone = { id: string; parent_id: string | null; name: string; level: string; fee: number | null; eta: string | null };
type Pay = { id: string; name: string; description: string | null; logo: string | null; instructions: string | null; account_details: string | null; kind: string };
const levelLabel: Record<string, string> = { governorate: "المحافظة", district: "المديرية", area: "المنطقة", neighborhood: "الحي" };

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
  const [zones, setZones] = useState<Zone[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [path, setPath] = useState<string[]>([]);
  const [zoneInfo, setZoneInfo] = useState<{ fee: number | null; eta: string | null } | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [configReady, setConfigReady] = useState(false);
  const [configError, setConfigError] = useState("");
  useEffect(() => {
    void Promise.all([
      supabase.from("delivery_zones").select("id,parent_id,name,level,fee,eta").eq("is_visible", true).order("sort_order").order("name"),
      supabase.from("payment_methods").select("id,name,description,logo,instructions,account_details,kind").eq("is_visible", true).order("sort_order"),
    ]).then(([z, p]) => {
      if (z.error || p.error) { setConfigError("تعذر تحميل التوصيل والدفع، أعد تحميل الصفحة"); return; }
      setZones((z.data ?? []) as Zone[]); setPays((p.data ?? []) as Pay[]); setConfigReady(true);
    }).catch(() => setConfigError("تعذر الاتصال، أعد تحميل الصفحة"));
  }, []);
  const zoneId = path[path.length - 1] ?? "";
  useEffect(() => {
    setZoneInfo(null);
    if (!zoneId) return;
    let active = true;
    void supabase.rpc("zone_fee", { zone: zoneId }).then(({ data, error }) => { if (active) { setZoneInfo(error ? null : (data as { fee: number | null; eta: string | null } | null) ?? null); } });
    return () => { active = false; };
  }, [zoneId]);
  useEffect(() => { setCoupon(null); setCouponMsg(""); }, [JSON.stringify(cart), cartTotal]);
  const levels: Zone[][] = [];
  for (let i = 0; i <= path.length; i++) {
    const parent = i === 0 ? null : path[i - 1];
    const opts = zones.filter((z) => z.parent_id === parent);
    if (opts.length) levels.push(opts); else break;
  }
  const zonePathNames = path.map((id) => zones.find((z) => z.id === id)?.name ?? "").filter(Boolean);
  const discount = coupon?.discount ?? 0;
  const shipping = zoneInfo?.fee != null ? Number(zoneInfo.fee) : cartTotal >= SHIPPING_FREE_THRESHOLD || cartTotal === 0 ? 0 : SHIPPING_COST;
  const grand = cartTotal - discount + shipping;
  const applyCoupon = async () => {
    setCouponMsg("");
    const { data, error: e } = await supabase.rpc("preview_coupon", { coupon_code: couponCode, items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, ...(i.variantId ? { variantId: i.variantId } : {}) })) });
    const r = data as { ok: boolean; discount?: number; code?: string; error?: string } | null;
    if (e || !r?.ok) { setCoupon(null); setCouponMsg(r?.error ?? "تعذر التحقق من الكوبون"); return; }
    setCoupon({ code: r.code ?? couponCode, discount: Number(r.discount ?? 0) });
    setCouponMsg("تم تطبيق الكوبون");
  };

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    phone: "",
    address: "",
    paymentId: "",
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
    if (!configReady || configError) return setError(configError || "انتظر تحميل التوصيل والدفع");
    if (form.fullName.trim().length < 2) return setError("يرجى إدخال الاسم الكامل");
    const phone = normalizeYemenPhone(form.phone);
    if (!phone) return setError("يرجى إدخال رقم جوال يمني صحيح (مثال: 771234567)");
    if (zones.length && levels.length > path.length && path.length === 0) return setError("اختر المحافظة");
    if (zones.length && !zoneId) return setError("اختر منطقة التوصيل");
    if (zoneId && !zoneInfo) return setError("انتظر التحقق من رسوم التوصيل أو اختر منطقة أخرى");
    if (!form.paymentId && pays.length) return setError("اختر طريقة الدفع");
    if (form.address.trim().length < 5) return setError("يرجى إدخال العنوان بالتفصيل");
    if (busy) return;
    setBusy(true);
    const { data, error: saveError } = await supabase.rpc("place_order", {
      input: {
        customerName: form.fullName,
        customerPhone: phone,
        customerEmail: user?.email ?? "",
        city: zonePathNames[0] ?? "اليمن",
        ...(zoneId ? { zoneId } : {}),
        ...(form.paymentId ? { paymentMethodId: form.paymentId } : { payment: "cod" }),
        ...(coupon ? { coupon: coupon.code } : {}),
        address: form.address,
        notes: form.notes,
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
      {configError && <p role="alert" className="mb-4 text-destructive">{configError}</p>}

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
                placeholder="مثال: سارة أحمد"
                className="input-shop"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              رقم الجوال
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="7xxxxxxxx"
                className="input-shop"
                dir="ltr"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {levels.map((opts, i) => (
              <label key={i} className="flex flex-col gap-2 text-sm font-semibold">
                {levelLabel[opts[0]?.level ?? ""] ?? "المنطقة"}
                <select
                  aria-label={levelLabel[opts[0]?.level ?? ""] ?? "المنطقة"}
                  value={path[i] ?? ""}
                  onChange={(e) => setPath([...path.slice(0, i), ...(e.target.value ? [e.target.value] : [])])}
                  className="input-shop"
                >
                  <option value="">{i === 0 ? "اختر" : "الكل / بدون تحديد"}</option>
                  {opts.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {zoneInfo?.eta && <p className="text-sm text-ink-700/80">مدة التوصيل المتوقعة: {zoneInfo.eta}</p>}
          <div className="grid gap-5">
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
            {pays.map((m) => (
              <Button
                variant="unstyled"
                size="unstyled"
                key={m.id}
                type="button"
                onClick={() => setForm({ ...form, paymentId: m.id })}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-right transition-all duration-300 ${
                  form.paymentId === m.id ? "border-brand-400 bg-brand-50 shadow-gold" : "border-ink-100 bg-card hover:border-brand-200"
                }`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-ink-700">
                  {m.logo ? <img src={m.logo} alt="" className="h-full w-full object-contain" /> : m.kind === "cod" ? <Banknote size={18} /> : <CreditCard size={18} />}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-ink-900">{m.name}</span>
                  {m.description && <span className="block text-xs text-ink-700/70">{m.description}</span>}
                </span>
              </Button>
            ))}
          </div>
          {(() => {
            const m = pays.find((x) => x.id === form.paymentId);
            return m && (m.instructions || m.account_details) ? (
              <div className="rounded-2xl bg-muted p-4 text-sm">
                {m.instructions && <p className="whitespace-pre-line">{m.instructions}</p>}
                {m.account_details && <p className="mt-2 whitespace-pre-line font-bold" dir="auto">{m.account_details}</p>}
              </div>
            ) : null;
          })()}

          <div className="flex flex-col gap-2 text-sm font-semibold">
            كوبون الخصم (اختياري)
            <div className="flex gap-2">
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="input-shop flex-1" dir="ltr" aria-label="كود الكوبون" />
              <Button type="button" variant="outline" onClick={applyCoupon} disabled={!couponCode.trim()}>تطبيق</Button>
            </div>
            {couponMsg && <span className={coupon ? "text-brand-700" : "text-destructive"}>{couponMsg}</span>}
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
            disabled={busy || !configReady || Boolean(configError) || Boolean(zoneId && !zoneInfo)}
            className="btn-gold w-full sm:w-auto sm:self-start"
          >
            {busy ? "جارٍ حفظ الطلب..." : "تأكيد الطلب"} — {formatPrice(grand)}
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
            {discount > 0 && (
              <div className="flex justify-between text-brand-700">
                <span>الخصم ({coupon?.code})</span>
                <span className="font-bold">- {formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-700/80">التوصيل</span>
              <span className="font-bold">{shipping === 0 ? "مجاني" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-bold">الإجمالي</span>
              <span className="font-extrabold text-brand-700">
                {formatPrice(grand)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
