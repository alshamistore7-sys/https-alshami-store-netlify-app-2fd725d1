import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { findVariant, effectivePrice, variantLabel } from "@/store/lib/variants";
import { useEffect, useState } from "react";
import { CreditCard, Banknote, Package, Copy } from "lucide-react";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { SHIPPING_COST, SHIPPING_FREE_THRESHOLD } from "./CartPage";
import { normalizeYemenPhone } from "@/store/lib/catalog-rules";
import {
  OrderInvoice,
  type OrderInvoiceData,
} from "@/store/components/OrderInvoice";

export { normalizeYemenPhone } from "@/store/lib/catalog-rules";

type Zone = {
  id: string;
  parent_id: string | null;
  name: string;
  level: string;
  fee: number | null;
  eta: string | null;
};

type Pay = {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  instructions: string | null;
  account_details: string | null;
  kind: string;
};

type CompletedInvoice = {
  key: string;
  invoice: OrderInvoiceData;
};

const levelLabel: Record<string, string> = {
  governorate: "المحافظة",
  district: "المديرية",
  area: "المنطقة",
  neighborhood: "الحي",
};

const INVOICE_STORAGE_KEY = "alshami-completed-invoice";
const ORDER_KEY_STORAGE = "alshami-order-idempotency-key";

function createOrderKey(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const values = new Uint8Array(16);
      crypto.getRandomValues(values);
      return Array.from(values, (value) =>
        value.toString(16).padStart(2, "0"),
      ).join("");
    }
  } catch {
    // Use the fallback below.
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

function readStoredInvoice(): CompletedInvoice | null {
  try {
    const raw = sessionStorage.getItem(INVOICE_STORAGE_KEY);
    if (!raw) return null;

    const value = JSON.parse(raw) as CompletedInvoice;

    if (
      !value ||
      typeof value.key !== "string" ||
      !value.invoice ||
      typeof value.invoice.orderNumber !== "string"
    ) {
      return null;
    }

    return value;
  } catch {
    return null;
  }
}

function readOrderKey(): string {
  try {
    const existing = sessionStorage.getItem(ORDER_KEY_STORAGE);
    if (existing) return existing;

    const next = createOrderKey();
    sessionStorage.setItem(ORDER_KEY_STORAGE, next);
    return next;
  } catch {
    return createOrderKey();
  }
}

function saveCompletedInvoice(value: CompletedInvoice) {
  try {
    sessionStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // The invoice remains available in React state for the current page.
  }
}

function formatCurrencyAmount(
  amountSar: number,
  currencyCode: string,
  currencySymbol: string,
  rate: number,
): string {
  const converted = amountSar * rate;
  const rounded =
    currencyCode === "YER"
      ? Math.round(converted)
      : Math.round(converted * 100) / 100;

  return `${rounded.toLocaleString("ar-EG")} ${currencySymbol}`;
}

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
    currencies,
  } = useShop();

  const items = cart
    .map((item) => ({
      item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter(
      (
        x,
      ): x is {
        item: (typeof cart)[number];
        product: (typeof products)[number];
      } => Boolean(x.product),
    );

  const [zones, setZones] = useState<Zone[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [path, setPath] = useState<string[]>([]);
  const [zoneInfo, setZoneInfo] = useState<{
    fee: number | null;
    eta: string | null;
  } | null>(null);

  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);

  const [configReady, setConfigReady] = useState(false);
  const [configError, setConfigError] = useState("");

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    phone: "",
    address: "",
    paymentId: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [key] = useState(() => readOrderKey());

  const [completed, setCompleted] = useState<CompletedInvoice | null>(() => {
    const saved = readStoredInvoice();
    return saved?.key === readOrderKey() ? saved : null;
  });

  useEffect(() => {
    void Promise.all([
      supabase
        .from("delivery_zones")
        .select("id,parent_id,name,level,fee,eta")
        .eq("is_visible", true)
        .order("sort_order")
        .order("name"),
      supabase
        .from("payment_methods")
        .select(
          "id,name,description,logo,instructions,account_details,kind",
        )
        .eq("is_visible", true)
        .order("sort_order"),
    ])
      .then(([z, p]) => {
        if (z.error || p.error) {
          setConfigError("تعذر تحميل التوصيل والدفع، أعد تحميل الصفحة");
          return;
        }

        setZones((z.data ?? []) as Zone[]);
        setPays((p.data ?? []) as Pay[]);
        setConfigReady(true);
      })
      .catch(() => setConfigError("تعذر الاتصال، أعد تحميل الصفحة"));
  }, []);

  const zoneId = path[path.length - 1] ?? "";

  useEffect(() => {
    setZoneInfo(null);

    if (!zoneId) return;

    let active = true;

    const fetchZone = async () => {
      try {
        const { data, error: zoneError } = await supabase.rpc("zone_fee", {
          zone: zoneId,
        });
        if (active) {
          setZoneInfo(
            zoneError
              ? null
              : (data as {
                  fee: number | null;
                  eta: string | null;
                } | null) ?? null,
          );
        }
      } catch {
        if (active) setZoneInfo(null);
      }
    };

    void fetchZone();

    return () => {
      active = false;
    };
  }, [zoneId]);

  useEffect(() => {
    setCoupon(null);
    setCouponMsg("");
  }, [JSON.stringify(cart), cartTotal]);

  const levels: Zone[][] = [];

  for (let i = 0; i <= path.length; i++) {
    const parent = i === 0 ? null : path[i - 1];
    const options = zones.filter((z) => z.parent_id === parent);

    if (options.length) levels.push(options);
    else break;
  }

  const zonePathNames = path
    .map((id) => zones.find((z) => z.id === id)?.name ?? "")
    .filter(Boolean);

  const discount = coupon?.discount ?? 0;

  const shipping =
    zoneInfo?.fee != null
      ? Number(zoneInfo.fee)
      : cartTotal >= SHIPPING_FREE_THRESHOLD || cartTotal === 0
        ? 0
        : SHIPPING_COST;

  const grand = cartTotal - discount + shipping;

  const selectedCurrency = currencies.items.find(
    (item) => item.code === currency && item.enabled,
  );

  const applyCoupon = async () => {
    setCouponMsg("");
    setCouponBusy(true);

    try {
      const { data, error: couponError } = await supabase.rpc(
        "preview_coupon",
        {
          coupon_code: couponCode,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            ...(item.variantId ? { variantId: item.variantId } : {}),
          })),
        },
      );

      const result = data as {
        ok: boolean;
        discount?: number;
        code?: string;
        error?: string;
      } | null;

      if (couponError || !result?.ok) {
        setCoupon(null);
        setCouponMsg(result?.error ?? "تعذر التحقق من الكوبون");
        return;
      }

      const amount = Number(result.discount ?? 0);

      if (!Number.isFinite(amount) || amount < 0) {
        setCoupon(null);
        setCouponMsg("قيمة الخصم غير صالحة");
        return;
      }

      setCoupon({
        code: result.code ?? couponCode,
        discount: amount,
      });

      setCouponMsg("تم تطبيق الكوبون");
    } catch {
      setCoupon(null);
      setCouponMsg("تعذر الاتصال للتحقق من الكوبون");
    } finally {
      setCouponBusy(false);
    }
  };

  if (completed) {
    return (
      <OrderInvoice
        invoice={completed.invoice}
        store={{
          name: profile.name,
          logoUrl: profile.logoUrl,
          tagline: profile.tagline,
          phone: profile.phone,
          whatsapp: profile.whatsapp,
          email: profile.email,
          address: profile.address,
        }}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-shop py-24 text-center">
        <span className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-brand-600">
          <Package size={40} />
        </span>

        <h1 className="text-3xl font-bold">لا يوجد طلب لإتمامه</h1>

        <p className="mt-3 text-ink-700/80">
          أضف منتجات إلى سلتك أولاً ثم عد لإتمام الطلب.
        </p>

        <Link to="/" className="btn-gold mt-8">
          ابدأ التسوق
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (busy) return;

    if (!configReady || configError) {
      setError(configError || "انتظر تحميل التوصيل والدفع");
      return;
    }

    if (form.fullName.trim().length < 2) {
      setError("يرجى إدخال الاسم الكامل");
      return;
    }

    const phone = normalizeYemenPhone(form.phone);

    if (!phone) {
      setError("يرجى إدخال رقم جوال يمني صحيح (مثال: 771234567)");
      return;
    }

    if (zones.length && levels.length > path.length && path.length === 0) {
      setError("اختر المحافظة");
      return;
    }

    if (zones.length && !zoneId) {
      setError("اختر منطقة التوصيل");
      return;
    }

    if (zoneId && !zoneInfo) {
      setError("انتظر التحقق من رسوم التوصيل أو اختر منطقة أخرى");
      return;
    }

    if (!form.paymentId && pays.length) {
      setError("اختر طريقة الدفع");
      return;
    }

    if (form.address.trim().length < 5) {
      setError("يرجى إدخال العنوان بالتفصيل");
      return;
    }

    if (!selectedCurrency || !Number.isFinite(selectedCurrency.rate) || selectedCurrency.rate <= 0) {
      setError("العملة المختارة غير متاحة حالياً، اختر عملة أخرى");
      return;
    }

    const invoiceItems = items.map(({ item, product }) => {
      const variant = findVariant(product, item.variantId);

      return {
        productId: product.id,
        name: product.name,
        image: variant?.image ?? product.image,
        variantLabel: variantLabel(product, item.variantId),
        quantity: item.quantity,
        unitPriceSar: effectivePrice(product, item.variantId),
      };
    });

    if (
      invoiceItems.some(
        (item) =>
          !Number.isFinite(item.unitPriceSar) ||
          item.unitPriceSar < 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1,
      )
    ) {
      setError("تعذر التحقق من أسعار المنتجات أو كمياتها");
      return;
    }

    setBusy(true);

    try {
      const { data, error: saveError } = await supabase.rpc("place_order", {
        input: {
          customerName: form.fullName,
          customerPhone: phone,
          customerEmail: user?.email ?? "",
          city: zonePathNames[0] ?? "اليمن",
          ...(zoneId ? { zoneId } : {}),
          ...(form.paymentId
            ? { paymentMethodId: form.paymentId }
            : { payment: "cod" }),
          ...(coupon ? { coupon: coupon.code } : {}),
          address: form.address,
          notes: form.notes,
          currency,
          idempotencyKey: key,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            ...(item.variantId ? { variantId: item.variantId } : {}),
          })),
        },
      });

      if (saveError) {
        setError(saveError.message || "تعذر حفظ الطلب، حاول مرة أخرى");
        return;
      }

      const result = data as {
        ok?: boolean;
        orderNumber?: string;
        total?: number;
        discount?: number;
        shipping?: number;
      } | null;

      if (!result?.ok || !result.orderNumber) {
        setError("تعذر تأكيد حفظ الطلب، حاول مرة أخرى");
        return;
      }

      const serverTotal = Number(result.total);
      const serverDiscount = Number(result.discount);
      const serverShipping = Number(result.shipping);

      /*
       * لا ننشئ فاتورة مؤكدة من قيم السلة الحالية إذا كانت استجابة
       * place_order لا تحتوي على إجماليات الطلب.
       *
       * هذا مهم خصوصاً عند إعادة الطلب نفسه بعد انقطاع الاتصال،
       * لأن استجابة duplicate قد تحتوي على رقم الطلب فقط.
       */
      if (
        !Number.isFinite(serverTotal) ||
        !Number.isFinite(serverDiscount) ||
        !Number.isFinite(serverShipping) ||
        serverTotal < 0 ||
        serverDiscount < 0 ||
        serverShipping < 0
      ) {
        setError(
          `تم العثور على الطلب رقم #${result.orderNumber}، لكن تفاصيل إجمالياته غير متاحة في استجابة النظام. لا نريد عرض فاتورة بمبالغ غير مؤكدة. يرجى الاحتفاظ برقم الطلب والتواصل مع المتجر لتأكيد الفاتورة.`,
        );
        return;
      }

      const subtotalSar = cartTotal;
      const exchangeRate = selectedCurrency.rate;

      const invoice: OrderInvoiceData = {
        orderNumber: result.orderNumber,
        createdAt: new Date().toISOString(),
        customerName: form.fullName.trim(),
        customerPhone: phone,
        customerEmail: user?.email ?? "",
        city: zonePathNames[0] ?? "اليمن",
        address: form.address.trim(),
        paymentMethod:
          pays.find((method) => method.id === form.paymentId)?.name ??
          "الدفع عند الاستلام",
        notes: form.notes.trim(),
        currencyCode: selectedCurrency.code,
        currencyLabel: selectedCurrency.label,
        currencySymbol: selectedCurrency.symbol,
        exchangeRate,
        items: invoiceItems,
        subtotalSar,
        discountSar: serverDiscount,
        shippingSar: serverShipping,
        totalSar: serverTotal,
      };

      const completedInvoice: CompletedInvoice = {
        key,
        invoice,
      };

      saveCompletedInvoice(completedInvoice);

      window.scrollTo({ top: 0, behavior: "instant" });

      clearCart();
      setCompleted(completedInvoice);
      showToast("تم حفظ طلبك بنجاح");
    } catch {
      /*
       * نحتفظ بمفتاح idempotency نفسه حتى تتمكن إعادة المحاولة
       * من استكمال الطلب نفسه بدلاً من إنشاء مفتاح جديد.
       */
      setError(
        "حدث خطأ أثناء الاتصال. لم نغيّر مفتاح الطلب؛ يمكنك إعادة المحاولة للتحقق من حالة الطلب.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-shop py-12">
      <h1 className="mb-2 text-3xl font-bold">إتمام الطلب</h1>

      <p className="mb-10 text-ink-700/80">
        خطوة أخيرة ويصلك طلبك إلى باب منزلك
      </p>

      {configError && (
        <p role="alert" className="mb-4 text-destructive">
          {configError}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={submit}
          className="card-shop flex flex-col gap-5 p-6 lg:col-span-2"
        >
          <h2 className="text-xl font-bold">بيانات التوصيل</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              الاسم الكامل
              <input
                type="text"
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                placeholder="مثال: سارة أحمد"
                className="input-shop"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              رقم الجوال
              <input
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
                placeholder="7xxxxxxxx"
                className="input-shop"
                dir="ltr"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {levels.map((options, index) => (
              <label
                key={index}
                className="flex flex-col gap-2 text-sm font-semibold"
              >
                {levelLabel[options[0]?.level ?? ""] ?? "المنطقة"}

                <select
                  aria-label={
                    levelLabel[options[0]?.level ?? ""] ?? "المنطقة"
                  }
                  value={path[index] ?? ""}
                  onChange={(e) =>
                    setPath([
                      ...path.slice(0, index),
                      ...(e.target.value ? [e.target.value] : []),
                    ])
                  }
                  className="input-shop"
                >
                  <option value="">
                    {index === 0 ? "اختر" : "الكل / بدون تحديد"}
                  </option>

                  {options.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {zoneInfo?.eta && (
            <p className="text-sm text-ink-700/80">
              مدة التوصيل المتوقعة: {zoneInfo.eta}
            </p>
          )}

          <label className="flex flex-col gap-2 text-sm font-semibold">
            العنوان بالتفصيل
            <input
              type="text"
              value={form.address}
              onChange={(e) =>
                setForm({ ...form, address: e.target.value })
              }
              placeholder="الحي، الشارع، رقم المبنى"
              className="input-shop"
            />
          </label>

          <h2 className="mt-2 text-xl font-bold">طريقة الدفع</h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {pays.map((method) => (
              <Button
                variant="unstyled"
                size="unstyled"
                key={method.id}
                type="button"
                onClick={() =>
                  setForm({ ...form, paymentId: method.id })
                }
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-right transition-all duration-300 ${
                  form.paymentId === method.id
                    ? "border-brand-400 bg-brand-50 shadow-gold"
                    : "border-ink-100 bg-card hover:border-brand-200"
                }`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-ink-700">
                  {method.logo ? (
                    <img
                      src={method.logo}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  ) : method.kind === "cod" ? (
                    <Banknote size={18} />
                  ) : (
                    <CreditCard size={18} />
                  )}
                </span>

                <span className="min-w-0">
                  <span className="block font-bold text-ink-900">
                    {method.name}
                  </span>

                  {method.description && (
                    <span className="block text-xs text-ink-700/70">
                      {method.description}
                    </span>
                  )}
                </span>
              </Button>
            ))}
          </div>

          {(() => {
            const method = pays.find(
              (item) => item.id === form.paymentId,
            );

            return method &&
              (method.instructions || method.account_details) ? (
              <div className="rounded-2xl bg-muted p-4 text-sm">
                {method.instructions && (
                  <p className="whitespace-pre-line">
                    {method.instructions}
                  </p>
                )}

                {method.account_details && (
                  <div className="mt-2">
                    <p className="whitespace-pre-line break-words font-bold" dir="auto">
                      {method.account_details}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3 gap-2"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(method.account_details ?? "");
                          showToast("تم نسخ بيانات الحساب");
                        } catch {
                          showToast("تعذر النسخ، يمكنك تحديد بيانات الحساب ونسخها يدوياً");
                        }
                      }}
                    >
                      <Copy size={16} />
                      نسخ بيانات الحساب
                    </Button>
                  </div>
                )}
              </div>
            ) : null;
          })()}

          <div className="flex flex-col gap-2 text-sm font-semibold">
            كوبون الخصم (اختياري)

            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="input-shop flex-1"
                dir="ltr"
                aria-label="كود الكوبون"
              />

              <Button
                type="button"
                variant="outline"
                onClick={applyCoupon}
                disabled={!couponCode.trim() || couponBusy}
              >
                {couponBusy ? "جارٍ التحقق..." : "تطبيق"}
              </Button>
            </div>

            {couponMsg && (
              <span
                className={
                  coupon ? "text-brand-700" : "text-destructive"
                }
              >
                {couponMsg}
              </span>
            )}
          </div>

          <label className="flex flex-col gap-2 text-sm font-semibold">
            ملاحظات إضافية (اختياري)

            <textarea
              value={form.notes}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value })
              }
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
            disabled={
              busy ||
              !configReady ||
              Boolean(configError) ||
              Boolean(zoneId && !zoneInfo)
            }
            className="btn-gold w-full sm:w-auto sm:self-start"
          >
            {busy ? "جارٍ حفظ الطلب..." : "تأكيد الطلب"} —{" "}
            {formatPrice(grand)}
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
                    <div className="font-bold leading-snug">
                      {product.name}
                    </div>

                    {variant && (
                      <div className="text-xs text-ink-700/70">
                        {variant.type === "size" ? "الحجم" : "اللون"}:{" "}
                        {variant.label}
                      </div>
                    )}

                    <div className="text-ink-700/70">
                      الكمية: {item.quantity}
                    </div>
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
                <span className="font-bold">
                  - {formatPrice(discount)}
                </span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-ink-700/80">التوصيل</span>
              <span className="font-bold">
                {shipping === 0 ? "مجاني" : formatPrice(shipping)}
              </span>
            </div>

            <div className="flex justify-between text-lg">
              <span className="font-bold">الإجمالي</span>
              <span className="font-extrabold text-brand-700">
                {formatPrice(grand)}
              </span>
            </div>

            {selectedCurrency && (
              <p className="border-t border-dashed border-ink-100 pt-3 text-xs text-ink-700/70">
                العملة المختارة: {selectedCurrency.label}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
  }
