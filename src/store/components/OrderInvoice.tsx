import { useMemo } from "react";
import { ArrowLeft, CheckCircle2, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/store/components/Link";

export interface OrderInvoiceItem {
  productId: string;
  name: string;
  image: string;
  variantLabel: string;
  quantity: number;
  unitPriceSar: number;
}

export interface OrderInvoiceData {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  address: string;
  paymentMethod: string;
  notes: string;
  currencyCode: string;
  currencyLabel: string;
  currencySymbol: string;
  exchangeRate: number;
  items: OrderInvoiceItem[];
  subtotalSar: number;
  discountSar: number;
  shippingSar: number;
  totalSar: number;
}

interface OrderInvoiceProps {
  invoice: OrderInvoiceData;
  store: {
    name: string;
    logoUrl: string;
    tagline: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
  };
}

function formatAmount(amountSar: number, invoice: OrderInvoiceData) {
  const amount = amountSar * invoice.exchangeRate;
  const rounded =
    invoice.currencyCode === "YER"
      ? Math.round(amount)
      : Math.round(amount * 100) / 100;

  return `${rounded.toLocaleString("ar-EG")} ${invoice.currencySymbol}`;
}

function normalizeWhatsApp(raw: string): string | null {
  const digits = raw
    .replace(/[٠-٩]/g, (n) => String("٠١٢٣٤٥٦٧٨٩".indexOf(n)))
    .replace(/[۰-۹]/g, (n) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(n)))
    .replace(/[^\d]/g, "");

  let value = digits;

  if (value.startsWith("00967")) value = value.slice(5);
  else if (value.startsWith("967")) value = value.slice(3);
  else if (value.startsWith("0")) value = value.slice(1);

  if (/^7[01378]\d{7}$/.test(value)) return `967${value}`;

  return null;
}

export function OrderInvoice({ invoice, store }: OrderInvoiceProps) {
  const whatsappNumber = useMemo(
    () => normalizeWhatsApp(store.whatsapp),
    [store.whatsapp],
  );

  const whatsappMessage = useMemo(() => {
    const lines = [
      `طلب رقم: #${invoice.orderNumber}`,
      `المتجر: ${store.name}`,
      `العميل: ${invoice.customerName}`,
      `رقم الهاتف: ${invoice.customerPhone}`,
      "",
      "تفاصيل الطلب:",
      ...invoice.items.map(
        (item) =>
          `- ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""} × ${item.quantity} = ${formatAmount(item.unitPriceSar * item.quantity, invoice)}`,
      ),
      "",
      `المجموع الفرعي: ${formatAmount(invoice.subtotalSar, invoice)}`,
      `الخصم: ${formatAmount(invoice.discountSar, invoice)}`,
      `التوصيل: ${invoice.shippingSar === 0 ? "مجاني" : formatAmount(invoice.shippingSar, invoice)}`,
      `الإجمالي: ${formatAmount(invoice.totalSar, invoice)}`,
      "",
      `العنوان: ${invoice.city} - ${invoice.address}`,
      `طريقة الدفع: ${invoice.paymentMethod}`,
    ];

    if (invoice.notes) lines.push(`ملاحظات: ${invoice.notes}`);

    return lines.join("\n");
  }, [invoice, store.name]);

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  return (
    <div className="container-shop py-10">
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          #order-invoice-printable,
          #order-invoice-printable * {
            visibility: visible !important;
          }

          #order-invoice-printable {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }

          #order-invoice-printable .invoice-no-print {
            display: none !important;
          }

          #order-invoice-printable img {
            max-width: 100%;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          #order-invoice-printable .invoice-table {
            break-inside: auto;
          }

          #order-invoice-printable tr {
            break-inside: avoid;
          }
        }
      `}</style>

      <div className="mx-auto max-w-3xl">
        <div className="invoice-no-print mb-6 rounded-2xl border border-brand-200 bg-brand-50 p-5 text-center">
          <CheckCircle2 className="mx-auto mb-3 text-brand-700" size={42} />
          <h1 className="text-2xl font-extrabold text-ink-900">
            تم استلام طلبك بنجاح
          </h1>
          <p className="mt-2 text-sm text-ink-700/80">
            شكراً لثقتك بـ{store.name}. يمكنك طباعة الفاتورة أو حفظها PDF.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={() => window.print()}
              className="gap-2"
            >
              <Printer size={18} />
              طباعة / حفظ PDF
            </Button>

            {whatsappUrl && (
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => window.open(whatsappUrl, "_blank", "noopener,noreferrer")}
              >
                <Share2 size={18} />
                مشاركة عبر واتساب
              </Button>
            )}

            <Link to="/" className="btn-gold">
              مواصلة التسوق
              <ArrowLeft size={18} />
            </Link>
          </div>

          {!whatsappUrl && (
            <p className="mt-3 text-xs text-ink-700/70">
              مشاركة واتساب غير متاحة حالياً لعدم وجود رقم واتساب صالح في إعدادات المتجر.
            </p>
          )}
        </div>

        <article
          id="order-invoice-printable"
          className="rounded-2xl border border-ink-100 bg-white p-6 text-ink-900 shadow-sm sm:p-9"
          dir="rtl"
        >
          <header className="flex flex-col items-center justify-between gap-4 border-b border-dashed border-ink-200 pb-6 sm:flex-row">
            <div className="flex items-center gap-3">
              {store.logoUrl && (
                <img
                  src={store.logoUrl}
                  alt={store.name}
                  className="h-20 w-20 rounded-xl object-contain"
                />
              )}
              <div>
                <h2 className="text-xl font-extrabold">{store.name}</h2>
                {store.tagline && (
                  <p className="mt-1 max-w-xs text-xs text-gray-600">
                    {store.tagline}
                  </p>
                )}
              </div>
            </div>

            <div className="text-center sm:text-left">
              <h3 className="text-2xl font-black">فاتورة طلب</h3>
              <p className="mt-2 text-sm font-bold">
                رقم الطلب: #{invoice.orderNumber}
              </p>
              <p className="mt-1 text-xs text-gray-600">
                {new Date(invoice.createdAt).toLocaleString("ar-EG")}
              </p>
            </div>
          </header>

          <section className="grid gap-5 border-b border-dashed border-ink-200 py-6 sm:grid-cols-2">
            <div>
              <h4 className="mb-3 font-extrabold">بيانات العميل</h4>
              <p className="text-sm">{invoice.customerName}</p>
              <p className="mt-1 text-sm" dir="ltr">
                {invoice.customerPhone}
              </p>
              {invoice.customerEmail && (
                <p className="mt-1 break-all text-sm" dir="ltr">
                  {invoice.customerEmail}
                </p>
              )}
            </div>

            <div>
              <h4 className="mb-3 font-extrabold">بيانات التوصيل</h4>
              <p className="text-sm">{invoice.city}</p>
              <p className="mt-1 whitespace-pre-line text-sm">
                {invoice.address}
              </p>
              <p className="mt-2 text-sm">
                طريقة الدفع: {invoice.paymentMethod}
              </p>
            </div>
          </section>

          <section className="py-6">
            <h4 className="mb-4 font-extrabold">المنتجات</h4>

            <div className="invoice-table overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-ink-200 bg-gray-50">
                    <th className="p-3 text-right">المنتج</th>
                    <th className="p-3 text-center">الكمية</th>
                    <th className="p-3 text-center">سعر الوحدة</th>
                    <th className="p-3 text-left">الإجمالي</th>
                  </tr>
                </thead>

                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr
                      key={`${item.productId}-${index}`}
                      className="border-b border-gray-100"
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-bold">{item.name}</p>
                            {item.variantLabel && (
                              <p className="mt-1 text-xs text-gray-500">
                                {item.variantLabel}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-center">{item.quantity}</td>
                      <td className="p-3 text-center">
                        {formatAmount(item.unitPriceSar, invoice)}
                      </td>
                      <td className="p-3 text-left font-bold">
                        {formatAmount(
                          item.unitPriceSar * item.quantity,
                          invoice,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mr-auto max-w-sm border-t border-dashed border-ink-200 pt-5">
            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-gray-600">المجموع الفرعي</span>
              <span className="font-bold">
                {formatAmount(invoice.subtotalSar, invoice)}
              </span>
            </div>

            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-gray-600">الخصم</span>
              <span className="font-bold text-green-700">
                - {formatAmount(invoice.discountSar, invoice)}
              </span>
            </div>

            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-gray-600">التوصيل</span>
              <span className="font-bold">
                {invoice.shippingSar === 0
                  ? "مجاني"
                  : formatAmount(invoice.shippingSar, invoice)}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-4 border-t-2 border-ink-900 pt-4 text-lg">
              <span className="font-extrabold">الإجمالي النهائي</span>
              <span className="font-black text-brand-700">
                {formatAmount(invoice.totalSar, invoice)}
              </span>
            </div>
          </section>

          {invoice.notes && (
            <section className="mt-6 rounded-xl bg-gray-50 p-4">
              <h4 className="mb-2 text-sm font-extrabold">ملاحظات الطلب</h4>
              <p className="whitespace-pre-line text-sm">{invoice.notes}</p>
            </section>
          )}

          <footer className="mt-8 border-t border-dashed border-ink-200 pt-5 text-center text-xs text-gray-500">
            <p>شكراً لتسوقكم من {store.name}</p>
            {store.phone && (
              <p className="mt-1" dir="ltr">
                {store.phone}
              </p>
            )}
            {store.email && (
              <p className="mt-1" dir="ltr">
                {store.email}
              </p>
            )}
            {store.address && <p className="mt-1">{store.address}</p>}
            <p className="mt-3">
              العملة: {invoice.currencyLabel} ({invoice.currencyCode})
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
        }
