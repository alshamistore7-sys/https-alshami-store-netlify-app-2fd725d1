import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
  Bell,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  LogOut,
  MapPin,
  Phone,
  User as UserIcon,
  ShieldCheck,
} from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "@/store/components/Link";
import {
  dbFetchNotifications,
  dbMarkNotificationRead,
  dbFetchMyOrders,
  dbFetchOrders,
} from "@/store/lib/db";
import { supabase } from "@/integrations/supabase/client";

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export function statusLabel(s: string): string {
  return STATUS_LABELS[s] ?? s;
}

export function NotificationsPage() {
  const { user, price } = useShop();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dbFetchNotifications(user?.id).then((list) => {
      setItems(list as NotificationRow[]);
      setLoading(false);
    });
  }, [user?.id]);

  return (
    <div className="container-shop py-12 pb-28 lg:pb-12">
      <div className="mb-10 text-center">
        <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-700">
          <Bell size={26} />
        </span>
        <h1 className="text-3xl font-bold">الإشعارات</h1>
        <p className="mt-2 text-ink-700/80">آخر التحديثات الخاصة بطلباتك والمتجر</p>
      </div>

      {loading ? (
        <p className="text-center text-ink-700/70">جارٍ التحميل...</p>
      ) : items.length === 0 ? (
        <div className="card-shop mx-auto max-w-md p-10 text-center">
          <p className="font-bold text-ink-900">لا توجد إشعارات بعد</p>
          <p className="mt-2 text-sm text-ink-700/70">ستظهر هنا تحديثات الطلبات والعروض الجديدة.</p>
        </div>
      ) : (
        <div className="mx-auto flex max-w-xl flex-col gap-3">
          {items.map((n) => (
            <Button
              variant="unstyled"
              size="unstyled"
              key={n.id}
              type="button"
              onClick={() => {
                dbMarkNotificationRead(n.id);
                setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
              }}
              className={`card-shop p-5 text-right transition-all ${n.is_read ? "opacity-70" : "border-brand-300 shadow-gold"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-bold text-ink-900">
                    {n.type === "order" && <Package size={16} className="text-brand-600" />}
                    {n.title}
                  </div>
                  <p className="mt-1 text-sm text-ink-700/80">{n.body}</p>
                </div>
                {!n.is_read && (
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" />
                )}
              </div>
              <div className="mt-2 text-xs text-ink-700/50">
                {new Date(n.created_at).toLocaleDateString("ar", { dateStyle: "medium" })}
              </div>
            </Button>
          ))}
        </div>
      )}
      {!user && (
        <p className="mt-8 text-center text-sm text-ink-700/70">
          سجّلي الدخول لعرض إشعارات طلباتك — أو تصفح{" "}
          <Link to="/" className="font-bold text-brand-700">
            المتجر
          </Link>
        </p>
      )}
      <p className="mt-4 text-center text-xs text-ink-700/50">
        الأسعار معروضة بـ {price(1).split(" ")[1]}
      </p>
    </div>
  );
}

export function MyOrdersPage() {
  const { user, products, price } = useShop();
  const [orders, setOrders] = useState<import("@/store/lib/db").DbOrderRecord[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id || user.id.startsWith("u-")) {
      setLoading(false);
      setOrders([]);
      return;
    }
    dbFetchMyOrders(user.id).then((list) => {
      setOrders(list ?? []);
      setLoading(false);
    });
  }, [user?.id]);

  if (!user || user.id.startsWith("u-")) {
    return (
      <div className="container-shop py-16 text-center pb-28 lg:pb-16">
        <Package size={40} className="mx-auto mb-4 text-brand-600" />
        <h1 className="text-2xl font-bold">طلباتي السابقة</h1>
        <p className="mt-3 text-ink-700/80">سجّل الدخول بحسابك لعرض طلباتك السابقة وتتبعها.</p>
        <Link to="/login" className="btn-gold mt-6 inline-flex">
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  if (loading) return <p className="py-20 text-center text-ink-700/70">جارٍ التحميل...</p>;

  return (
    <div className="container-shop py-12 pb-28 lg:pb-12">
      <h1 className="mb-2 text-3xl font-bold">طلباتي السابقة</h1>
      <p className="mb-10 text-ink-700/80">{orders?.length ?? 0} طلب</p>

      {!orders || orders.length === 0 ? (
        <div className="card-shop mx-auto max-w-md p-10 text-center">
          <p className="font-bold">لا توجد طلبات بعد</p>
          <Link to="/" className="btn-gold mt-4 inline-flex">
            ابدأ التسوق
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((o) => (
            <div key={o.id} className="card-shop p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span dir="ltr" className="break-all font-extrabold text-brand-700">
                    #{o.order_number}
                  </span>
                  <span className="text-sm text-ink-700/70">
                    {new Date(o.created_at).toLocaleDateString("ar", { dateStyle: "medium" })}
                  </span>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-3 flex flex-col gap-1.5 border-t border-dashed border-ink-100 pt-3 text-sm">
                {o.order_items?.map((it, i) => {
                  const prod =
                    products.find((p) => p.id === it.product_id) ??
                    products.find((p) => p.name === it.product_name);
                  return (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        {prod?.image && (
                          <img
                            src={it.image ?? prod.image}
                            alt=""
                            className="h-9 w-9 rounded-lg object-cover"
                          />
                        )}
                        <span>
                          {it.product_name}
                          {it.variant_label && (
                            <span className="text-ink-700/60"> — {it.variant_label}</span>
                          )}
                        </span>
                      </span>
                      <span className="font-bold">×{it.quantity}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex justify-between border-t border-ink-100 pt-3 font-extrabold">
                <span>الإجمالي</span>
                <span className="text-brand-700">{price(o.total)}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-[#f0f4f5]">
  {/* زر تتبع الطلب */}
  <Link
    to={`/track?order=${o.order_number}`}
    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#eef6f7] py-2 text-xs font-bold text-[#0f5e61] hover:bg-[#e0f0f2]"
  >
    <Truck size={15} />
    تتبع الطلب
  </Link>

  {/* زر الإلغاء (متاح فقط قبل الشحن) */}
  {(o.status === "pending" || o.status === "confirmed" || o.status === "preparing") && (
    <a
      href={`https://wa.me/967779771624?text=${encodeURIComponent(
        `مرحباً الشامي ستور، أود إلغاء الطلب رقم #${o.order_number}`
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#fbebee] px-3 py-2 text-xs font-bold text-[#6e2246] hover:bg-[#f6dbe1]"
    >
      <XCircle size={14} />
      طلب إلغاء الطلب
    </a>
  )}

  {/* زر الإرجاع والاستبدال (بعد الاستلام والشحن) */}
  {(o.status === "delivered" || o.status === "shipped") && (
    <a
      href={`https://wa.me/967779771624?text=${encodeURIComponent(
        `مرحباً الشامي ستور، أود طلب استبدال أو إرجاع للطلب رقم #${o.order_number}`
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#f2f8f9] px-3 py-2 text-xs font-bold text-[#157a7d] hover:bg-[#e5f1f3]"
    >
      طلب إرجاع / استبدال
    </a>
  )}
</div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; icon: typeof Clock }> = {
    pending: { color: "bg-muted text-brand-700", icon: Clock },
    confirmed: { color: "bg-info-soft text-info", icon: CheckCircle2 },
    preparing: { color: "bg-info-soft text-info", icon: Package },
    shipped: { color: "bg-info-soft text-info", icon: Truck },
    delivered: { color: "bg-success-soft text-success", icon: CheckCircle2 },
    cancelled: { color: "bg-destructive/10 text-destructive", icon: XCircle },
  };
  const { color, icon: Icon } = map[status] ?? { color: "bg-muted text-foreground", icon: Clock };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${color}`}
    >
      <Icon size={13} />
      {statusLabel(status)}
    </span>
  );
}

export function AccountPage() {
  const { user, isOwner, favorites, cartCount, signOut, showToast } = useShop();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    if (user?.email && supabase) {
      supabase
        .from("customers")
        .select("phone, default_address")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setPhone(data.phone ?? "");
            setAddress(data.default_address ?? "");
          }
        });
    }
  }, [user?.id, user?.email]);

  const saveProfile = async () => {
    if (!user || user.id.startsWith("u-") || !supabase) {
      showToast("الحفظ يتطلب تسجيل الدخول بحساب حقيقي");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("customers").upsert(
      {
        user_id: user.id,
        name,
        email: user.email,
        phone,
        default_address: address,
      },
      { onConflict: "user_id" },
    );
    setSaving(false);
    showToast(error ? "تعذر الحفظ — حاول مرة أخرى" : "تم حفظ بياناتك");
  };

  if (!user) {
    return (
      <div className="container-shop py-16 text-center pb-28 lg:pb-16">
        <UserIcon size={40} className="mx-auto mb-4 text-brand-600" />
        <h1 className="text-2xl font-bold">حسابي</h1>
        <p className="mx-auto mt-3 max-w-sm text-ink-700/80">
          سجّل الدخول أو أنشئ حساباً لمتابعة طلباتك وحفظ بياناتك.
        </p>
        <Link to="/login" className="btn-gold mt-8 inline-flex">
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  return (
    <div className="container-shop py-12 pb-28 lg:pb-12">
      <div className="mx-auto max-w-lg">
        <div className="card-shop p-8 text-center">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="mx-auto mb-4 h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-brand-100 font-display text-2xl font-bold text-brand-700">
              {user.name.charAt(0)}
            </span>
          )}
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="mt-1 text-sm text-ink-700/70" dir="ltr">
            {user.email}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Link
              to="/favorites"
              className="rounded-2xl bg-muted p-4 transition-colors hover:bg-brand-100"
            >
              <div className="text-2xl font-extrabold text-brand-700">{favorites.length}</div>
              <div className="text-xs font-semibold text-ink-700">المفضلة</div>
            </Link>
            <Link
              to="/cart"
              className="rounded-2xl bg-muted p-4 transition-colors hover:bg-brand-100"
            >
              <div className="text-2xl font-extrabold text-brand-700">{cartCount}</div>
              <div className="text-xs font-semibold text-ink-700">سلة التسوق</div>
            </Link>
          </div>
        </div>

        {isOwner && (
          <section className="card-shop mt-6 flex flex-col gap-4 p-6" aria-label="إدارة المتجر">
            <span className="flex items-center gap-2 text-sm font-bold text-primary">
              <ShieldCheck size={20} /> المدير العام (Owner)
            </span>
            <Button asChild variant="shop" className="w-full">
              <Link to="/admin">دخول لوحة التحكم</Link>
            </Button>
          </section>
        )}

        <div className="card-shop mt-6 flex flex-col gap-4 p-6">
          <h2 className="text-lg font-bold">البيانات الشخصية</h2>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            الاسم
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-shop"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            رقم الهاتف
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-shop"
              dir="ltr"
              placeholder="05xxxxxxxx"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            عنوان التوصيل الافتراضي
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className="input-shop resize-none"
              placeholder="المدينة، الحي، الشارع"
            />
          </label>
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={saveProfile}
            disabled={saving}
            className="btn-gold w-full"
          >
            {saving ? "جارٍ الحفظ..." : "حفظ البيانات"}
          </Button>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Link
            to="/orders"
            className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card transition-colors hover:bg-muted"
          >
            <Package size={18} className="text-brand-600" />
            <span className="font-bold">طلباتي السابقة</span>
          </Link>
          <Link
            to="/track"
            className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card transition-colors hover:bg-muted"
          >
            <Truck size={18} className="text-brand-600" />
            <span className="font-bold">تتبع طلب</span>
          </Link>
          <Link
            to="/notifications"
            className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card transition-colors hover:bg-muted"
          >
            <Bell size={18} className="text-brand-600" />
            <span className="font-bold">الإشعارات</span>
          </Link>
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={() => {
              signOut();
              showToast("تم تسجيل الخروج");
            }}
            className="flex items-center gap-3 rounded-2xl bg-card p-4 text-destructive shadow-card transition-colors hover:bg-destructive/10"
          >
            <LogOut size={18} />
            <span className="font-bold">تسجيل الخروج</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { profile } = useShop();
  const rows = [
    { title: "الهاتف", value: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, "")}` },
    {
      title: "واتساب",
      value: profile.whatsapp,
      href: `https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`,
    },
    { title: "البريد الإلكتروني", value: profile.email, href: `mailto:${profile.email}` },
    { title: "العنوان", value: profile.address, href: "" },
    { title: "إنستغرام", value: profile.instagram, href: profile.instagram },
    { title: "فيسبوك", value: profile.facebook, href: profile.facebook },
    { title: "إكس", value: profile.x, href: profile.x },
    { title: "تيك توك", value: profile.tiktok, href: profile.tiktok },
  ].filter((r) => r.value);
  return (
    <section className="container-shop max-w-3xl py-12">
      <h1 className="mb-3 text-3xl font-bold">التواصل معنا</h1>
      <p className="mb-8 text-muted-foreground">{profile.name}</p>
      <dl className="divide-y border-y">
        {rows.map((r) => (
          <div key={r.title} className="grid gap-2 py-5 sm:grid-cols-3">
            <dt className="font-bold">{r.title}</dt>
            <dd className="break-words sm:col-span-2">
              {r.href ? (
                <a
                  className="break-all text-brand-700"
                  href={r.href}
                  target={r.href.startsWith("https") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                >
                  {r.value}
                </a>
              ) : (
                r.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {profile.hours && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold">أوقات العمل</h2>
          <p className="whitespace-pre-wrap">{profile.hours}</p>
        </div>
      )}
    </section>
  );
}
