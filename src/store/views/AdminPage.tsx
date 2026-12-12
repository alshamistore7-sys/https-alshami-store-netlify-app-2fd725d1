import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  Printer,
  Save,
  Coins,
  MessageCircle,
  Database,
  Lock,
  TrendingUp,
  Users,
  FolderTree,
  Tag,
  Palette,
  Truck,
  Wallet,
  Ticket,
  Image as ImageIcon,
  Star,
  History,
} from "lucide-react";

import {
  AuditSection,
  BackupSection,
  BannersSection,
  CouponsSection,
  DeliverySection,
  OptionsSection,
  PaymentsSection,
  ReviewsSection,
  TeamSection,
} from "@/store/admin/sections";

import { useShop } from "@/store/context/ShopContext";
import { supabase } from "@/integrations/supabase/client";

import {
  dbFetchOrders,
  dbUpdateOrderStatus,
  dbFetchSettings,
  dbSaveSetting,
  dbFetchCustomersCount,
} from "@/store/lib/db";

import type { DbOrderRecord } from "@/store/lib/db";
import { StoreBrand } from "@/store/components/StoreBrand";
import { AdminShell, type AdminNavGroup } from "@/store/admin/AdminShell";
import {
  AdminIdentitySection,
  AdminCurrenciesSection,
} from "./AdminIdentitySection";
import { AdminProductsSection } from "./AdminProductsSection";
import { InventorySection } from "@/store/admin/InventorySection";
import { BulkPricingSection } from "@/store/admin/BulkPricingSection";
import CategoriesPage from "./CategoriesPage";
import { StatusBadge, statusLabel } from "./CustomerPages";

import {
  sectionAccess,
  type StoreRole,
  type StaffPermission,
} from "@/store/lib/admin-access";

import {
  AdminEditContext,
  useAdminEdit,
} from "@/store/admin/AccessContext";

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function orderDateKey(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return localDateKey(date);
}

function safeText(value: unknown): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character] ?? character,
  );
}

/* -------------------------------------------------------------------------- */
/*                                Admin Login                                 */
/* -------------------------------------------------------------------------- */

export function AdminLoginPage({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const { showToast, refreshAdmin, profile } = useShop();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!supabase) {
      setError("قاعدة البيانات غير متاحة حالياً");
      return;
    }

    setLoading(true);

    const { data, error: authError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    setLoading(false);

    if (authError) {
      setError("بيانات الدخول غير صحيحة");
      return;
    }

    const { data: role } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user?.id ?? "")
      .maybeSingle();

    if (!role) {
      await supabase.auth.signOut();
      setError("هذا الحساب لا يملك صلاحيات إدارية");
      return;
    }

    await refreshAdmin();

    showToast("تم تسجيل دخول الإدارة");
    onSuccess();
  };

  return (
    <div className="container-shop flex min-h-[70vh] items-center justify-center py-12">
      <div className="card-shop w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-ink-900 text-brand-400">
            <Lock size={24} />
          </span>

          <h1 className="text-2xl font-bold">دخول الإدارة</h1>

          <p className="mt-2 text-sm text-ink-700/80">
            هذه المنطقة مخصصة لفريق {profile.name} فقط
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="البريد الإلكتروني الإداري"
            className="input-shop"
            dir="ltr"
            required
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            className="input-shop"
            dir="ltr"
            required
          />

          {error && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}

          <Button
            variant="unstyled"
            size="unstyled"
            type="submit"
            disabled={loading}
            className="btn-gold w-full"
          >
            {loading ? "جارٍ التحقق..." : "دخول"}
          </Button>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Navigation                                    */
/* -------------------------------------------------------------------------- */

const NAV = [
  { id: "dashboard", label: "لوحة المعلومات", icon: LayoutDashboard },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "inventory", label: "متابعة المخزون", icon: Package },
  { id: "bulk-pricing", label: "التعديل الجماعي للأسعار", icon: Coins },
  { id: "orders", label: "الطلبات", icon: ShoppingCart },
  { id: "categories", label: "الأقسام", icon: FolderTree },
  { id: "brands", label: "الماركات", icon: Tag },
  { id: "options", label: "الألوان والمقاسات", icon: Palette },
  { id: "delivery", label: "التوصيل", icon: Truck },
  { id: "payments", label: "طرق الدفع", icon: Wallet },
  { id: "coupons", label: "الكوبونات", icon: Ticket },
  { id: "banners", label: "البانرات والعروض", icon: ImageIcon },
  { id: "reviews", label: "التقييمات", icon: Star },
  { id: "team", label: "المستخدمون والصلاحيات", icon: Users },
  { id: "audit", label: "سجل التدقيق", icon: History },
  { id: "reports", label: "التقارير والأرباح", icon: BarChart3 },
  { id: "marketing", label: "التسويق والإعلانات", icon: TrendingUp },
  { id: "whatsapp", label: "إعدادات واتساب", icon: MessageCircle },
  { id: "currencies", label: "العملات", icon: Coins },
  { id: "backup", label: "النسخ والتصدير", icon: Database },
  { id: "appearance", label: "المظهر والواجهة", icon: Settings },
  { id: "settings", label: "الإعدادات", icon: Settings },
] as const;

type NavId = (typeof NAV)[number]["id"];

const NAV_GROUPS: AdminNavGroup<NavId>[] = [
  { label: "الرئيسية", icon: LayoutDashboard, ids: ["dashboard"] },
  { label: "الكتالوج والمنتجات", icon: Package, ids: ["products", "inventory", "bulk-pricing", "categories", "brands", "options"] },
  { label: "المبيعات والتوصيل", icon: ShoppingCart, ids: ["orders", "delivery", "payments"] },
  { label: "العروض والتسويق", icon: Ticket, ids: ["coupons", "banners", "marketing", "whatsapp"] },
  { label: "التقييمات", icon: Star, ids: ["reviews"] },
  { label: "الفريق والأمان", icon: Users, ids: ["team", "audit"] },
  { label: "المالية والتقارير", icon: BarChart3, ids: ["reports", "currencies"] },
  { label: "المظهر والإعدادات", icon: Settings, ids: ["appearance", "settings", "backup"] },
];

const TAB_SECTIONS: Record<NavId, string> = {
  dashboard: "orders",
  products: "products",
  inventory: "products",
  "bulk-pricing": "products",
  orders: "orders",
  categories: "catalog",
  brands: "catalog",
  options: "catalog",
  delivery: "delivery",
  payments: "payments",
  coupons: "marketing",
  banners: "marketing",
  reviews: "reviews",
  team: "users",
  audit: "users",
  reports: "orders",
  marketing: "settings",
  whatsapp: "settings",
  currencies: "settings",
  backup: "settings",
  appearance: "settings",
  settings: "settings",
};

const EDIT_RESTRICTED_TABS: NavId[] = [
  "marketing",
  "whatsapp",
  "currencies",
  "appearance",
  "settings",
  "team",
];

/* -------------------------------------------------------------------------- */
/*                            Admin Dashboard                                 */
/* -------------------------------------------------------------------------- */

export function AdminDashboardPage() {
  const {
    signOut,
    price,
    products,
    profile,
    user,
    showToast,
  } = useShop();

  const adminRoute = getRouteApi("/admin");
  const search = adminRoute.useSearch();
  const navigate = adminRoute.useNavigate();
  const tab = NAV.find((entry) => entry.id === search.section)?.id ?? "dashboard";
  const setTab = (next: NavId) => {
    void navigate({ search: { section: next } });
  };
  const [orders, setOrders] = useState<DbOrderRecord[]>([]);
  const [customersCount, setCustomersCount] = useState(0);
  const [role, setRole] = useState<StoreRole>(null);
  const [permissions, setPermissions] = useState<StaffPermission[]>([]);
  const [accessReady, setAccessReady] = useState(false);

  const access = (id: NavId) =>
    id === "backup"
      ? {
          view: role === "owner",
          edit: role === "owner",
        }
      : sectionAccess(role, permissions, TAB_SECTIONS[id]);

  const visibleNav = NAV.filter(({ id }) => access(id).view);

  const loadOrders = () => {
    if (!sectionAccess(role, permissions, "orders").view) {
      return;
    }

    dbFetchOrders()
      .then((list) => setOrders(list ?? []))
      .catch(() => showToast("تعذر تحميل الطلبات"));
  };

  useEffect(() => {
    let active = true;

    setAccessReady(false);
    setRole(null);
    setPermissions([]);

    Promise.all([
      supabase.rpc("admin_role"),
      supabase
        .from("staff_permissions")
        .select("section,can_edit")
        .eq("user_id", user?.id ?? ""),
    ])
      .then(([roleResult, permissionResult]) => {
        if (!active) return;

        if (roleResult.error || permissionResult.error) {
          showToast("تعذر التحقق من صلاحيات الإدارة");
          return;
        }

        setRole(roleResult.data as StoreRole);
        setPermissions(permissionResult.data ?? []);
        setAccessReady(true);
      })
      .catch(() => {
        if (!active) return;
        showToast("تعذر التحقق من صلاحيات الإدارة");
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!accessReady) return;

    loadOrders();

    if (sectionAccess(role, permissions, "customers").view) {
      dbFetchCustomersCount()
        .then(setCustomersCount)
        .catch(() => showToast("تعذر تحميل عدد العملاء"));
    }

    if (!access(tab).view) {
      setTab(visibleNav[0]?.id ?? "dashboard");
    }
  }, [accessReady, role, permissions]);

  const activeOrders = orders.filter(
    (order) =>
      order.status !== "cancelled" &&
      order.status !== "delivered",
  );

  const revenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total), 0);

  const cost = orders
    .filter((order) => order.status !== "cancelled")
    .reduce(
      (sum, order) => sum + Number(order.total_cost ?? 0),
      0,
    );

  const profit = revenue - cost;
  const outOfStock = products.filter((product) => !product.inStock).length;

  return (
    <AdminShell items={visibleNav} groups={NAV_GROUPS} activeId={tab} onSelect={setTab} role={role} onSignOut={signOut}>

      {!accessReady ? (
        <p role="status">جارٍ التحقق من الصلاحيات...</p>
      ) : !access(tab).view ? (
        <p>لا توجد أقسام مصرح بها لهذا الحساب.</p>
      ) : (
        <AdminEditContext.Provider value={access(tab).edit}>
          <fieldset
            disabled={
              !access(tab).edit &&
              EDIT_RESTRICTED_TABS.includes(tab)
            }
            className="min-w-0"
          >
            {!access(tab).edit && (
              <p className="mb-5 text-muted-foreground">
                مشاهدة فقط
              </p>
            )}

            {tab === "dashboard" && (
              <DashboardSection
                orders={orders}
                revenue={revenue}
                cost={cost}
                profit={profit}
                customersCount={customersCount}
                outOfStock={outOfStock}
                activeOrdersCount={activeOrders.length}
                totalProducts={products.length}
              />
            )}

            {tab === "products" && <AdminProductsSection />}
            {tab === "inventory" && <InventorySection />}
            {tab === "bulk-pricing" && <BulkPricingSection />}

            {tab === "orders" && (
              <AdminOrdersSection
                orders={orders}
                onRefresh={loadOrders}
              />
            )}

            {tab === "reports" && (
              <ReportsSection
                orders={orders}
                revenue={revenue}
                cost={cost}
                profit={profit}
                products={products}
              />
            )}

            {tab === "marketing" && <MarketingSection />}
            {tab === "whatsapp" && <WhatsAppSection />}
            {tab === "currencies" && <AdminCurrenciesSection />}
            {tab === "appearance" && <AdminIdentitySection />}
            {tab === "backup" && <BackupSection />}

            {(tab === "categories" || tab === "brands") && (
              <CategoriesPage initialTab={tab} />
            )}

            {tab === "options" && <OptionsSection />}
            {tab === "delivery" && <DeliverySection />}
            {tab === "payments" && <PaymentsSection />}
            {tab === "coupons" && <CouponsSection />}
            {tab === "banners" && <BannersSection />}
            {tab === "reviews" && <ReviewsSection />}
            {tab === "team" && <TeamSection />}
            {tab === "audit" && <AuditSection />}

            {tab === "settings" && (
              <SettingsSection price={price} />
            )}
          </fieldset>
        </AdminEditContext.Provider>
      )}
    </AdminShell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Stat Card                                  */
/* -------------------------------------------------------------------------- */

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`card-shop flex items-center gap-4 p-5 ${
        accent ? "border-brand-300 bg-brand-50" : ""
      }`}
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700">
        {icon}
      </span>

      <div>
        <div className="text-xs font-semibold text-ink-700/70">
          {label}
        </div>

        <div className="text-xl font-extrabold text-ink-900">
          {value}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Dashboard Section                              */
/* -------------------------------------------------------------------------- */

function DashboardSection({
  orders,
  revenue,
  cost,
  profit,
  customersCount,
  outOfStock,
  activeOrdersCount,
  totalProducts,
}: {
  orders: DbOrderRecord[];
  revenue: number;
  cost: number;
  profit: number;
  customersCount: number;
  outOfStock: number;
  activeOrdersCount: number;
  totalProducts: number;
}) {
  const { price } = useShop();

  const last7 = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - index));

    const key = localDateKey(date);

    const dayTotal = orders
      .filter(
        (order) =>
          orderDateKey(order.created_at) === key &&
          order.status !== "cancelled",
      )
      .reduce((sum, order) => sum + Number(order.total), 0);

    return {
      key,
      label: date.toLocaleDateString("ar", {
        weekday: "short",
      }),
      total: dayTotal,
    };
  });

  const maxDay = Math.max(...last7.map((day) => day.total), 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<TrendingUp size={22} />}
          label="إجمالي المبيعات"
          value={price(revenue)}
          accent
        />

        <StatCard
          icon={<ShoppingCart size={22} />}
          label="عدد الطلبات"
          value={String(orders.length)}
        />

        <StatCard
          icon={<Bell size={22} />}
          label="طلبات نشطة"
          value={String(activeOrdersCount)}
        />

        <StatCard
          icon={<Users size={22} />}
          label="عدد العملاء"
          value={String(customersCount)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Package size={22} />}
          label="المنتجات المتوفرة"
          value={String(totalProducts - outOfStock)}
        />

        <StatCard
          icon={<Package size={22} />}
          label="المنتجات النافدة"
          value={String(outOfStock)}
        />

        <StatCard
          icon={<BarChart3 size={22} />}
          label="تكلفة المبيعات"
          value={price(cost)}
        />

        <StatCard
          icon={<TrendingUp size={22} />}
          label="صافي الأرباح"
          value={price(profit)}
          accent
        />
      </div>

      <div className="card-shop p-6">
        <h3 className="mb-6 font-bold">
          المبيعات — آخر 7 أيام
        </h3>

        <div className="flex h-48 items-end gap-3">
          {last7.map((day) => (
            <div
              key={day.key}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <span className="text-[10px] font-bold text-ink-700/60">
                {day.total > 0
                  ? price(day.total).split(" ")[0]
                  : ""}
              </span>

              <div
                className="w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-500"
                style={{
                  height: `${Math.max(
                    6,
                    (day.total / maxDay) * 130,
                  )}px`,
                }}
              />

              <span className="text-[11px] font-semibold text-ink-700/70">
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-shop p-6">
        <h3 className="mb-4 font-bold">أحدث الطلبات</h3>

        <div className="flex flex-col gap-2">
          {orders.slice(0, 5).map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3 text-sm"
            >
              <span className="font-bold">
                #{order.order_number}
              </span>

              <span>{order.customer_name}</span>

              <span className="font-bold text-brand-700">
                {price(Number(order.total))}
              </span>

              <StatusBadge status={order.status} />
            </div>
          ))}

          {orders.length === 0 && (
            <p className="text-sm text-ink-700/70">
              لا توجد طلبات بعد.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Orders Section                                */
/* -------------------------------------------------------------------------- */

function AdminOrdersSection({
  orders,
  onRefresh,
}: {
  orders: DbOrderRecord[];
  onRefresh: () => void;
}) {
  const { price, showToast, profile } = useShop();
  const canEdit = useAdminEdit();

  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const query = search.trim().toLowerCase();

  const filtered = orders.filter((order) => {
    if (!query) return true;

    return (
      String(order.order_number ?? "")
        .toLowerCase()
        .includes(query) ||
      String(order.customer_name ?? "")
        .toLowerCase()
        .includes(query)
    );
  });

  const changeStatus = async (
    order: DbOrderRecord,
    status: string,
  ) => {
    const ok = await dbUpdateOrderStatus(order.id, status);

    showToast(
      ok
        ? `تم تحديث الطلب إلى: ${statusLabel(status)}`
        : "تعذر التحديث في قاعدة البيانات",
    );

    if (ok) {
      onRefresh();
    }
  };

  const printInvoice = (order: DbOrderRecord) => {
    const win = window.open("", "_blank", "width=800,height=900");

    if (!win) {
      showToast("يرجى السماح بفتح نافذة الفاتورة");
      return;
    }

    const items = (order.order_items ?? [])
      .map(
        (item) => `
          <tr>
            <td>
              ${safeText(item.product_name)}
              ${
                item.variant_label
                  ? ` — ${safeText(item.variant_label)}`
                  : ""
              }
            </td>
            <td>${Number(item.quantity ?? 0)}</td>
            <td>
              ${Number(item.unit_price ?? 0).toFixed(2)}
              ${safeText(order.currency)}
            </td>
            <td>
              ${(
                Number(item.unit_price ?? 0) *
                Number(item.quantity ?? 0)
              ).toFixed(2)}
              ${safeText(order.currency)}
            </td>
          </tr>
        `,
      )
      .join("");

    win.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <title>فاتورة ${safeText(order.order_number)}</title>
          <style>
            body {
              font-family: sans-serif;
              padding: 32px;
            }
            h1 {
              color: #87541f;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 16px;
            }
            td, th {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: right;
            }
            th {
              background: #f5ebcd;
            }
          </style>
        </head>
        <body>
          <h1>${safeText(profile.name)} — فاتورة الطلب</h1>

          <p>
            رقم الطلب:
            <b>#${safeText(order.order_number)}</b>
            |
            التاريخ:
            ${safeText(
              new Date(order.created_at).toLocaleDateString("ar"),
            )}
            <br />

            العميل:
            ${safeText(order.customer_name)}
            |
            الهاتف:
            ${safeText(order.customer_phone)}
            <br />

            العنوان:
            ${safeText(order.city)}
            —
            ${safeText(order.address)}
          </p>

          <table>
            <thead>
              <tr>
                <th>المنتج</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              ${items}
            </tbody>
          </table>

          <p style="margin-top:16px;font-size:18px">
            <b>
              الإجمالي:
              ${Number(order.total ?? 0).toFixed(2)}
              ${safeText(order.currency)}
            </b>
            (يشمل توصيل:
            ${Number(order.shipping ?? 0).toFixed(2)}
            )
          </p>
        </body>
      </html>
    `);

    win.document.close();
    win.print();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل..."
            className="input-shop !rounded-full pr-10"
          />

          <Search
            size={16}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/50"
          />
        </div>

        <Button
          variant="unstyled"
          size="unstyled"
          type="button"
          onClick={onRefresh}
          className="btn-outline !py-2 text-xs"
        >
          تحديث
        </Button>
      </div>

      {filtered.length === 0 && (
        <p className="card-shop p-8 text-center text-ink-700/70">
          لا توجد طلبات مطابقة.
        </p>
      )}

      {filtered.map((order) => (
        <div key={order.id} className="card-shop overflow-hidden">
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={() =>
              setExpanded(
                expanded === order.id ? null : order.id,
              )
            }
            className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-right hover:bg-muted/50"
          >
            <div className="flex flex-col gap-1">
              <span className="font-extrabold text-brand-700">
                #{order.order_number}
              </span>

              <span className="text-sm text-ink-700/70">
                {order.customer_name} · {order.customer_phone}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-extrabold">
                {price(Number(order.total))}
              </span>

              <StatusBadge status={order.status} />

              <span className="text-xs text-ink-700/50">
                {new Date(order.created_at).toLocaleDateString("ar")}
              </span>
            </div>
          </Button>

          {expanded === order.id && (
            <div className="border-t border-ink-100 bg-muted/30 p-5">
              <div className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  منطقة التوصيل: {order.zone_path ?? order.city}
                </div>

                <div>
                  طريقة الدفع: {order.payment_label ?? order.payment_method}
                </div>

                <div>
                  رسوم التوصيل: {price(Number(order.shipping ?? 0))}
                </div>

                {order.coupon_code && (
                  <div>
                    الكوبون: {order.coupon_code} — الخصم:
                    {price(Number(order.discount ?? 0))}
                  </div>
                )}

                <div>
                  <span className="text-ink-700/70">المدينة:</span>{" "}
                  {order.city}
                </div>

                <div>
                  <span className="text-ink-700/70">العنوان:</span>{" "}
                  {order.address}
                </div>

                {order.notes && (
                  <div className="sm:col-span-2">
                    <span className="text-ink-700/70">ملاحظات:</span>{" "}
                    {order.notes}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {(order.order_items ?? []).map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-xl bg-card px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold">
                      {item.product_name}
                    </span>

                    <span className="text-ink-700/70">
                      {item.variant_label ?? "—"}
                    </span>

                    <span>×{item.quantity}</span>

                    <span className="font-bold text-brand-700">
                      {price(
                        Number(item.unit_price) *
                          Number(item.quantity),
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[
                  "confirmed",
                  "preparing",
                  "shipped",
                  "delivered",
                  "cancelled",
                ].map((status) => (
                  <Button
                    variant="unstyled"
                    size="unstyled"
                    key={status}
                    type="button"
                    onClick={() => changeStatus(order, status)}
                    disabled={!canEdit || order.status === status}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      order.status === status
                        ? "bg-ink-900 text-brand-300"
                        : "bg-card text-ink-700 hover:bg-brand-100"
                    }`}
                  >
                    {statusLabel(status)}
                  </Button>
                ))}

                <Button
                  variant="unstyled"
                  size="unstyled"
                  type="button"
                  onClick={() => printInvoice(order)}
                  className="btn-gold !px-4 !py-2 text-xs"
                >
                  <Printer size={14} />
                  طباعة الفاتورة
                </Button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Reports Section                               */
/* -------------------------------------------------------------------------- */

function ReportsSection({
  orders,
  revenue,
  cost,
  profit,
  products,
}: {
  orders: DbOrderRecord[];
  revenue: number;
  cost: number;
  profit: number;
  products: import("@/store/types").Product[];
}) {
  const { price } = useShop();

  const now = new Date();
  const today = localDateKey(now);
  const month = today.slice(0, 7);
  const year = now.getFullYear();

  const revOn = (
    predicate: (order: DbOrderRecord) => boolean,
  ) =>
    orders
      .filter(
        (order) =>
          order.status !== "cancelled" && predicate(order),
      )
      .reduce(
        (sum, order) => sum + Number(order.total),
        0,
      );

  const profitByProduct = new Map<string, number>();

  orders
    .filter((order) => order.status !== "cancelled")
    .forEach((order) =>
      (order.order_items ?? []).forEach((item) => {
        const itemProfit =
          Number(item.unit_price) - Number(item.unit_cost);

        profitByProduct.set(
          item.product_name,
          (profitByProduct.get(item.product_name) ?? 0) +
            itemProfit * Number(item.quantity),
        );
      }),
    );

  const topProfit = [...profitByProduct.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<TrendingUp size={22} />}
          label="مبيعات اليوم"
          value={price(
            revOn(
              (order) =>
                orderDateKey(order.created_at) === today,
            ),
          )}
        />

        <StatCard
          icon={<TrendingUp size={22} />}
          label="مبيعات الشهر"
          value={price(
            revOn(
              (order) =>
                orderDateKey(order.created_at).slice(0, 7) === month,
            ),
          )}
        />

        <StatCard
          icon={<TrendingUp size={22} />}
          label="مبيعات السنة"
          value={price(
            revOn(
              (order) => {
                const date = new Date(order.created_at);

                return (
                  !Number.isNaN(date.getTime()) &&
                  date.getFullYear() === year
                );
              },
            ),
          )}
        />

        <StatCard
          icon={<BarChart3 size={22} />}
          label="صافي الأرباح"
          value={price(profit)}
          accent
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-shop p-6">
          <h3 className="mb-4 font-bold">ملخص الأرباح</h3>

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span>إجمالي المبيعات</span>
              <span className="font-bold">{price(revenue)}</span>
            </div>

            <div className="flex justify-between">
              <span>تكلفة المنتجات المباعة</span>
              <span className="font-bold text-destructive">
                ({price(cost)})
              </span>
            </div>

            <div className="flex justify-between border-t border-dashed border-ink-100 pt-3 text-base">
              <span className="font-bold">إجمالي الأرباح</span>
              <span className="font-extrabold text-brand-700">
                {price(profit)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>المصروفات (تسجيل يدوي)</span>
              <span className="font-bold">—</span>
            </div>

            <div className="flex justify-between">
              <span>صافي الأرباح بعد المصروفات</span>
              <span className="font-extrabold">{price(profit)}</span>
            </div>
          </div>
        </div>

        <div className="card-shop p-6">
          <h3 className="mb-4 font-bold">
            المنتجات الأكثر ربحاً
          </h3>

          {topProfit.length === 0 ? (
            <p className="text-sm text-ink-700/70">
              لا توجد بيانات بعد.
            </p>
          ) : (
            <div className="flex flex-col gap-2 text-sm">
              {topProfit.map(([name, amount]) => (
                <div
                  key={name}
                  className="flex justify-between rounded-xl bg-muted/60 px-4 py-2.5"
                >
                  <span className="font-semibold">{name}</span>

                  <span className="font-bold text-brand-700">
                    {price(amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card-shop p-6">
        <h3 className="mb-4 font-bold">تقرير المخزون</h3>

        <div className="flex flex-col gap-2 text-sm">
          {products.slice(0, 10).map((product) => (
            <div
              key={product.id}
              className="flex justify-between rounded-xl bg-muted/60 px-4 py-2.5"
            >
              <span className="font-semibold">{product.name}</span>

              <span
                className={
                  product.inStock
                    ? "font-bold text-success"
                    : "font-bold text-destructive"
                }
              >
                {product.inStock ? "متوفر" : "نافد"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Marketing Section                              */
/* -------------------------------------------------------------------------- */

function MarketingSection() {
  const { showToast } = useShop();

  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [pixelId, setPixelId] = useState("");
  const [gaId, setGaId] = useState("");

  useEffect(() => {
    let active = true;

    dbFetchSettings()
      .then((result) => {
        if (!active) return;

        setSettings(result);

        const marketing = result["marketing"] as
          | { pixelId?: string; gaId?: string }
          | undefined;

        setPixelId(marketing?.pixelId ?? "");
        setGaId(marketing?.gaId ?? "");
      })
      .catch(() => {
        if (active) {
          showToast("تعذر تحميل إعدادات التسويق");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const save = async () => {
    const ok = await dbSaveSetting("marketing", {
      pixelId,
      gaId,
    });

    showToast(
      ok ? "تم حفظ إعدادات التسويق" : "تعذر الحفظ",
    );

    if (ok) {
      setSettings((current) => ({
        ...current,
        marketing: { pixelId, gaId },
      }));
    }
  };

  return (
    <div className="card-shop mx-auto flex max-w-xl flex-col gap-5 p-6">
      <h3 className="text-xl font-bold">
        التسويق والإعلانات
      </h3>

      <p className="text-sm text-ink-700/70">
        معرّفات التسويق محفوظة؛ التتبع التلقائي لم يكن موصولاً في الملف المرفق.
      </p>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Meta Pixel ID

        <input
          type="text"
          value={pixelId}
          onChange={(event) => setPixelId(event.target.value)}
          className="input-shop"
          dir="ltr"
          placeholder="1234567890"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Google Analytics (GA4) ID

        <input
          type="text"
          value={gaId}
          onChange={(event) => setGaId(event.target.value)}
          className="input-shop"
          dir="ltr"
          placeholder="G-XXXXXXX"
        />
      </label>

      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={save}
        className="btn-gold"
      >
        <Save size={16} />
        حفظ الإعدادات
      </Button>

      {Boolean(settings["marketing"]) && (
        <p className="text-center text-xs text-success">
          الإعدادات محفوظة مسبقاً
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             WhatsApp Section                               */
/* -------------------------------------------------------------------------- */

function WhatsAppSection() {
  const { showToast } = useShop();

  const [phone, setPhone] = useState("");
  const [phoneId, setPhoneId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [tokenSet, setTokenSet] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [invoicesEnabled, setInvoicesEnabled] = useState(true);

  useEffect(() => {
    let active = true;

    dbFetchSettings()
      .then((settings) => {
        if (!active) return;

        const whatsapp = settings["whatsapp"] as
          | {
              phone?: string;
              phoneId?: string;
              wabaId?: string;
              tokenSet?: boolean;
              enabled?: boolean;
              invoicesEnabled?: boolean;
            }
          | undefined;

        if (whatsapp) {
          setPhone(whatsapp.phone ?? "");
          setPhoneId(whatsapp.phoneId ?? "");
          setWabaId(whatsapp.wabaId ?? "");
          setTokenSet(Boolean(whatsapp.tokenSet));
          setEnabled(whatsapp.enabled ?? true);
          setInvoicesEnabled(
            whatsapp.invoicesEnabled ?? true,
          );
        }
      })
      .catch(() => {
        if (active) {
          showToast("تعذر تحميل إعدادات واتساب");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const save = async () => {
    const ok = await dbSaveSetting("whatsapp", {
      phone,
      phoneId,
      wabaId,
      tokenSet,
      enabled,
      invoicesEnabled,
    });

    showToast(
      ok ? "تم حفظ إعدادات واتساب" : "تعذر الحفظ",
    );
  };

  const digits = phone.replace(/\D/g, "");

  const testLink =
    digits.length >= 7 && digits.length <= 15
      ? `https://wa.me/${digits}?text=${encodeURIComponent(
          "رسالة تجريبية من الشامي ستور للعطور والتجميل",
        )}`
      : null;

  return (
    <div className="card-shop mx-auto flex max-w-xl flex-col gap-5 p-6">
      <h3 className="flex items-center gap-2 text-xl font-bold">
        <MessageCircle size={20} className="text-success" />
        إعدادات واتساب
      </h3>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        رقم واتساب المتجر

        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="input-shop"
          dir="ltr"
          placeholder="9677xxxxxxxx"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        WhatsApp Phone Number ID

        <input
          type="text"
          value={phoneId}
          onChange={(event) => setPhoneId(event.target.value)}
          className="input-shop"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        WhatsApp Business Account ID

        <input
          type="text"
          value={wabaId}
          onChange={(event) => setWabaId(event.target.value)}
          className="input-shop"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Access Token

        <div className="flex items-center gap-2 rounded-2xl border border-ink-100 bg-card px-4 py-3 text-sm">
          <Lock size={14} className="text-brand-600" />

          {tokenSet
            ? "المفتاح محفوظ بأمان على الخادم"
            : "لم يُضف بعد — يُحفظ عبر متغيرات بيئة الخادم (WHATSAPP_TOKEN)"}
        </div>
      </label>

      <label className="flex items-center justify-between rounded-2xl bg-muted/60 p-4 text-sm font-bold">
        إشعارات الطلبات الجديدة

        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="h-5 w-5 accent-brand-500"
        />
      </label>

      <label className="flex items-center justify-between rounded-2xl bg-muted/60 p-4 text-sm font-bold">
        إرسال الفواتير للعملاء عبر واتساب

        <input
          type="checkbox"
          checked={invoicesEnabled}
          onChange={(event) =>
            setInvoicesEnabled(event.target.checked)
          }
          className="h-5 w-5 accent-brand-500"
        />
      </label>

      {testLink && (
        <a
          href={testLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline text-xs"
        >
          اختبار الاتصال عبر واتساب (يتطلب ضغطاً منك)
        </a>
      )}

      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={save}
        className="btn-gold"
      >
        <Save size={16} />
        حفظ الإعدادات
      </Button>

      <p className="text-sm text-muted-foreground">
        الإرسال التلقائي غير مفعّل؛ رابط المحادثة متاح.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Settings Section                              */
/* -------------------------------------------------------------------------- */

function SettingsSection({
  price,
}: {
  price: (amount: number) => string;
}) {
  const { dbReady } = useShop();

  return (
    <div className="card-shop mx-auto flex max-w-xl flex-col gap-4 p-6 text-sm">
      <h3 className="text-xl font-bold">حالة النظام</h3>

      <div className="flex items-center justify-between rounded-2xl bg-muted/60 p-4">
        <span className="font-bold">قاعدة البيانات</span>

        <span
          className={
            dbReady
              ? "font-bold text-success"
              : "font-bold text-brand-700"
          }
        >
          {dbReady
            ? "متصلة — البيانات تُحفظ فعلياً"
            : "غير متصلة — عرض محلي تجريبي"}
        </span>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-muted/60 p-4">
        <span className="font-bold">مفاتيح الخدمات الخارجية</span>

        <span className="font-bold text-muted-foreground">
          لم تُرفق مفاتيح خارجية
        </span>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-muted/60 p-4">
        <span className="font-bold">عرض الأسعار الحالي</span>

        <span className="font-bold text-brand-700">
          {price(100)}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-ink-700/60">
        الدفع الإلكتروني غير مفعّل في النسخة المرفقة. عند تفعيله لاحقاً
        ستحتاج ربط بوابة دفع (مثل Stripe أو مدى) — يمكن إعداده دون
        تغيير البنية.
      </p>
    </div>
  );
        }
