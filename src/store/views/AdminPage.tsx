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
import { AdminHeroBannerSection } from "./AdminHeroBannerSection";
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
  { id: "hero-banner", label: "إدارة واجهة الصفحة الرئيسية", icon: ImageIcon },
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
  { label: "المظهر والإعدادات", icon: Settings, ids: ["hero-banner", "appearance", "settings", "backup"] },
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
  "hero-banner": "settings",
  appearance: "settings",
  settings: "settings",
};

const EDIT_RESTRICTED_TABS: NavId[] = [
  "marketing",
  "whatsapp",
  "currencies",
  "hero-banner",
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
    (o) => o.status !== "delivered" && o.status !== "cancelled",
  );

  const deliveredOrders = orders.filter(
    (o) => o.status === "delivered",
  );

  const revenue = deliveredOrders.reduce(
    (sum, o) => sum + (o.total || 0),
    0,
  );

  const cost = deliveredOrders.reduce(
    (sum, o) => sum + (o.total_cost || 0),
    0,
  );

  const profit = revenue - cost;

  const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0).length;

  const canEditCurrentTab = access(tab).edit;
  const showEditWarning =
    EDIT_RESTRICTED_TABS.includes(tab) && !canEditCurrentTab;

  return (
    <AdminShell
      groups={NAV_GROUPS}
      items={visibleNav}
      activeId={tab}
      onSelect={setTab}
      role={role}
      onSignOut={signOut}
    >
      {showEditWarning && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/60 p-3 text-xs text-brand-800">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            أنت في وضع العرض فقط لهذا القسم. لا تملك صلاحية تعديل هذه الإعدادات.
          </span>
        </div>
      )}

      {accessReady && (
        <AdminEditContext.Provider value={canEditCurrentTab}>
          <fieldset
            disabled={showEditWarning}
            className="contents [&:disabled]:pointer-events-none [&:disabled]:opacity-75"
          >
            {tab === "dashboard" && (
              <DashboardOverview
                orders={orders}
                activeOrders={activeOrders}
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
            {tab === "hero-banner" && <AdminHeroBannerSection />}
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
  value: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="card-shop flex items-center justify-between p-5">
      <div className="flex flex-col gap-1">
        <span className="text-xs text-ink-700/70">{label}</span>

        <span className="text-2xl font-black">{value}</span>
      </div>

      <span
        className={`grid h-12 w-12 place-items-center rounded-2xl ${
          accent ?? "bg-brand-50 text-brand-700"
        }`}
      >
        {icon}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Dashboard Overview                             */
/* -------------------------------------------------------------------------- */

function DashboardOverview({
  orders,
  activeOrders,
  revenue,
  cost,
  profit,
  customersCount,
  outOfStock,
  activeOrdersCount,
  totalProducts,
}: {
  orders: DbOrderRecord[];
  activeOrders: DbOrderRecord[];
  revenue: number;
  cost: number;
  profit: number;
  customersCount: number;
  outOfStock: number;
  activeOrdersCount: number;
  totalProducts: number;
}) {
  const { price } = useShop();

  const totalOrders = orders.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ShoppingCart size={22} />}
          label="الطلبات النشطة"
          value={activeOrdersCount}
          accent="bg-blue-50 text-blue-700"
        />

        <StatCard
          icon={<Coins size={22} />}
          label="إجمالي المبيعات (المسلّمة)"
          value={price(revenue)}
          accent="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          icon={<BarChart3 size={22} />}
          label="صافي الأرباح (المسلّمة)"
          value={price(profit)}
          accent="bg-brand-50 text-brand-700"
        />

        <StatCard
          icon={<Users size={22} />}
          label="العملاء المسجلون"
          value={customersCount}
          accent="bg-purple-50 text-purple-700"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">إجمالي الطلبات</span>

          <p className="mt-2 text-2xl font-black">{totalOrders}</p>

          <span className="mt-1 block text-xs text-ink-700/60">
            يشمل كافة الحالات منذ الافتتاح
          </span>
        </div>

        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">المنتجات في الكتالوج</span>

          <p className="mt-2 text-2xl font-black">{totalProducts}</p>

          <span className="mt-1 block text-xs text-ink-700/60">
            منتجات معروضة ومخزنة
          </span>
        </div>

        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">منتجات نفدت من المخزون</span>

          <p
            className={`mt-2 text-2xl font-black ${
              outOfStock > 0 ? "text-destructive" : "text-success"
            }`}
          >
            {outOfStock}
          </p>

          <span className="mt-1 block text-xs text-ink-700/60">
            {outOfStock > 0 ? "تحتاج لإعادة توريد قريباً" : "المخزون متوفر بالكامل"}
          </span>
        </div>
      </div>

      <div className="card-shop p-6">
        <h3 className="mb-4 text-base font-bold">آخر الطلبات النشطة</h3>

        {activeOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-700/70">
            لا توجد طلبات قيد المعالجة حالياً — كل الطلبات مكتملة أو معالجة
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-shop">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العميل</th>
                  <th>الهاتف</th>
                  <th>الإجمالي</th>
                  <th>طريقة الدفع</th>
                  <th>الحالة</th>
                </tr>
              </thead>

              <tbody>
                {activeOrders.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono text-xs font-bold text-brand-700">
                      {o.order_number}
                    </td>

                    <td className="font-medium">{o.customer_name}</td>

                    <td className="font-mono text-xs" dir="ltr">
                      {o.customer_phone}
                    </td>

                    <td className="font-bold">{price(o.total)}</td>

                    <td className="text-xs">
                      {o.payment_method === "cod" ? "عند الاستلام" : "تحويل بنكي"}
                    </td>

                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Admin Orders Section                            */
/* -------------------------------------------------------------------------- */

export function AdminOrdersSection({
  orders,
  onRefresh,
}: {
  orders: DbOrderRecord[];
  onRefresh: () => void;
}) {
  const { price, showToast } = useShop();
  const canEdit = useAdminEdit();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<DbOrderRecord | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) {
      return false;
    }

    if (!query.trim()) {
      return true;
    }

    const q = query.toLowerCase();

    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.includes(q) ||
      o.city.toLowerCase().includes(q)
    );
  });

  const changeStatus = async (
    orderId: string,
    nextStatus: DbOrderRecord["status"],
  ) => {
    setSavingId(orderId);

    const ok = await dbUpdateOrderStatus(orderId, nextStatus);

    setSavingId(null);

    if (ok) {
      showToast("تم تحديث حالة الطلب");
      onRefresh();
    } else {
      showToast("تعذر تحديث حالة الطلب");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search
              size={18}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-700/50"
            />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث برقم الطلب، العميل، الهاتف، أو المدينة..."
              className="input-shop pr-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-shop w-auto"
          >
            <option value="all">كل الحالات ({orders.length})</option>
            <option value="pending">قيد الانتظار</option>
            <option value="processing">جاري التجهيز</option>
            <option value="shipped">تم الشحن</option>
            <option value="delivered">تم التسليم</option>
            <option value="cancelled">ملغي</option>
          </select>
        </div>

        <span className="text-xs text-ink-700/70">
          المعروض: {filtered.length} من أصل {orders.length}
        </span>
      </div>

      <div className="card-shop overflow-x-auto p-0">
        <table className="table-shop">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>التاريخ</th>
              <th>العميل</th>
              <th>المدينة / العنوان</th>
              <th>طريقة الدفع</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-sm text-ink-700/70"
                >
                  لا توجد طلبات مطابقة للبحث أو التصفية
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id}>
                  <td className="font-mono text-xs font-bold text-brand-700">
                    {order.order_number}
                  </td>

                  <td className="text-xs text-ink-700/80">
                    {new Date(order.created_at).toLocaleDateString("ar-SA", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>

                  <td>
                    <div className="flex flex-col">
                      <span className="font-bold">{order.customer_name}</span>

                      <span className="font-mono text-xs text-ink-700/70" dir="ltr">
                        {order.customer_phone}
                      </span>
                    </div>
                  </td>

                  <td className="text-xs">
                    <span className="font-semibold">{order.city}</span>
                    <span className="block text-ink-700/70">
                      {order.address}
                    </span>
                  </td>

                  <td className="text-xs">
                    {order.payment_method === "cod"
                      ? "الدفع عند الاستلام"
                      : "تحويل بنكي"}
                  </td>

                  <td className="font-bold">{price(order.total)}</td>

                  <td>
                    <select
                      value={order.status}
                      disabled={savingId === order.id || !canEdit}
                      onChange={(e) =>
                        changeStatus(
                          order.id,
                          e.target.value as DbOrderRecord["status"],
                        )
                      }
                      className="rounded-lg border border-ink-100 bg-white px-2 py-1 text-xs font-semibold focus:border-brand-500 focus:outline-none disabled:opacity-60"
                    >
                      <option value="pending">قيد الانتظار</option>
                      <option value="processing">جاري التجهيز</option>
                      <option value="shipped">تم الشحن</option>
                      <option value="delivered">تم التسليم</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </td>

                  <td>
                    <Button
                      variant="unstyled"
                      size="unstyled"
                      onClick={() => setSelectedOrder(order)}
                      className="btn-outline-gold px-3 py-1 text-xs"
                    >
                      تفاصيل
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <OrderViewDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={async (status) => {
            await changeStatus(selectedOrder.id, status);
            setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Order View Dialog                               */
/* -------------------------------------------------------------------------- */

function OrderViewDialog({
  order,
  onClose,
  onStatusChange,
}: {
  order: DbOrderRecord;
  onClose: () => void;
  onStatusChange: (status: DbOrderRecord["status"]) => void;
}) {
  const { profile, showToast } = useShop();

  const print = () => {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      showToast("يرجى السماح بالنوافذ المنبثقة للطباعة");
      return;
    }

    const itemsRows = order.order_items
      .map(
        (item) => `
          <tr>
            <td>${safeText(item.product_name)}</td>
            <td>${safeText(item.quantity)}</td>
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

    const html = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8" />
          <title>فاتورة طلب ${safeText(order.order_number)}</title>
          <style>
            body {
              font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
              padding: 32px;
              color: #1a1a1a;
            }
            .header {
              display: flex;
              justify-content: space-between;
              border-bottom: 2px solid #8B3A3A;
              padding-bottom: 16px;
              margin-bottom: 24px;
            }
            .brand {
              font-size: 20px;
              font-weight: bold;
              color: #8B3A3A;
            }
            .meta {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              background: #faf8f5;
              padding: 16px;
              border-radius: 8px;
              margin-bottom: 24px;
              font-size: 13px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            th, td {
              border: 1px solid #e5e5e5;
              padding: 10px;
              text-align: right;
              font-size: 13px;
            }
            th {
              background: #8B3A3A;
              color: white;
            }
            .totals {
              width: 300px;
              margin-right: auto;
              font-size: 14px;
            }
            .totals div {
              display: flex;
              justify-content: space-between;
              padding: 6px 0;
            }
            .grand-total {
              border-top: 2px solid #8B3A3A;
              font-weight: bold;
              font-size: 16px;
              color: #8B3A3A;
            }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">${safeText(profile.name)}</div>
              <div style="font-size: 12px; color: #666; margin-top: 4px;">
                فاتورة شراء رسمية
              </div>
            </div>
            <div style="text-align: left; font-size: 13px;">
              <div><strong>رقم الطلب:</strong> ${safeText(order.order_number)}</div>
              <div><strong>التاريخ:</strong> ${new Date(order.created_at).toLocaleDateString("ar-SA")}</div>
            </div>
          </div>

          <div class="meta">
            <div>
              <div><strong>العميل:</strong> ${safeText(order.customer_name)}</div>
              <div><strong>الهاتف:</strong> ${safeText(order.customer_phone)}</div>
              ${order.customer_email ? `<div><strong>البريد:</strong> ${safeText(order.customer_email)}</div>` : ""}
            </div>
            <div>
              <div><strong>المدينة:</strong> ${safeText(order.city)}</div>
              <div><strong>العنوان:</strong> ${safeText(order.address)}</div>
              <div><strong>طريقة الدفع:</strong> ${
                order.payment_method === "cod" ? "الدفع عند الاستلام" : "تحويل بنكي"
              }</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>المنتج</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="totals">
            <div>
              <span>المجموع الفرعي:</span>
              <span>${Number(order.subtotal ?? 0).toFixed(2)} ${safeText(order.currency)}</span>
            </div>
            <div>
              <span>رسوم التوصيل:</span>
              <span>${Number(order.shipping ?? 0).toFixed(2)} ${safeText(order.currency)}</span>
            </div>
            ${
              order.discount && order.discount > 0
                ? `<div><span>الخصم:</span><span>-${Number(order.discount).toFixed(2)} ${safeText(order.currency)}</span></div>`
                : ""
            }
            <div class="grand-total">
              <span>الإجمالي النهائي:</span>
              <span>${Number(order.total ?? 0).toFixed(2)} ${safeText(order.currency)}</span>
            </div>
          </div>

          ${
            order.notes
              ? `<div style="margin-top: 24px; padding: 12px; background: #fffbe6; border-radius: 6px; font-size: 12px;"><strong>ملاحظات العميل:</strong> ${safeText(order.notes)}</div>`
              : ""
          }

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="card-shop max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-ink-100 pb-4">
          <div>
            <span className="font-mono text-xs font-bold text-brand-700">
              #{order.order_number}
            </span>

            <h3 className="text-lg font-bold">تفاصيل الطلب</h3>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="unstyled"
              size="unstyled"
              onClick={print}
              className="btn-outline-gold flex items-center gap-1 px-3 py-1.5 text-xs"
            >
              <Printer size={14} />
              <span>طباعة الفاتورة</span>
            </Button>

            <Button
              variant="unstyled"
              size="unstyled"
              onClick={onClose}
              className="btn-muted px-3 py-1.5 text-xs"
            >
              إغلاق
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 text-sm">
          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2">
            <div>
              <span className="text-xs text-ink-700/70">بيانات العميل:</span>
              <p className="font-bold">{order.customer_name}</p>
              <p className="font-mono text-xs" dir="ltr">
                {order.customer_phone}
              </p>
              {order.customer_email && (
                <p className="text-xs text-ink-700/80">
                  {order.customer_email}
                </p>
              )}
            </div>

            <div>
              <span className="text-xs text-ink-700/70">العنوان والتوصيل:</span>
              <p className="font-bold">{order.city}</p>
              <p className="text-xs">{order.address}</p>
              <p className="mt-1 text-xs text-brand-700 font-semibold">
                {order.payment_method === "cod"
                  ? "الدفع عند الاستلام"
                  : "تحويل بنكي"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-bold">حالة الطلب:</span>

            <select
              value={order.status}
              onChange={(e) =>
                onStatusChange(e.target.value as DbOrderRecord["status"])
              }
              className="input-shop w-auto py-1.5 text-xs font-semibold"
            >
              <option value="pending">قيد الانتظار</option>
              <option value="processing">جاري التجهيز</option>
              <option value="shipped">تم الشحن</option>
              <option value="delivered">تم التسليم</option>
              <option value="cancelled">ملغي</option>
            </select>
          </div>

          <div>
            <span className="mb-2 block font-bold">المنتجات المطلوبة:</span>

            <div className="overflow-x-auto rounded-xl border border-ink-100">
              <table className="table-shop">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>الكمية</th>
                    <th>السعر</th>
                    <th>الإجمالي</th>
                  </tr>
                </thead>

                <tbody>
                  {order.order_items.map((item, index) => (
                    <tr key={index}>
                      <td className="font-medium">{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>
                        {item.unit_price} {order.currency}
                      </td>
                      <td className="font-bold">
                        {(item.unit_price * item.quantity).toFixed(2)}{" "}
                        {order.currency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-1 rounded-xl bg-brand-50/50 p-4 text-xs font-medium text-ink-900">
            <div className="flex justify-between">
              <span>المجموع الفرعي:</span>
              <span>
                {order.subtotal} {order.currency}
              </span>
            </div>

            <div className="flex justify-between">
              <span>رسوم التوصيل:</span>
              <span>
                {order.shipping} {order.currency}
              </span>
            </div>

            {order.discount > 0 && (
              <div className="flex justify-between text-destructive">
                <span>الخصم:</span>
                <span>
                  -{order.discount} {order.currency}
                </span>
              </div>
            )}

            <div className="flex justify-between border-t border-ink-200/50 pt-2 text-sm font-bold text-brand-700">
              <span>الإجمالي:</span>
              <span>
                {order.total} {order.currency}
              </span>
            </div>
          </div>

          {order.notes && (
            <div className="rounded-xl bg-muted/60 p-3 text-xs">
              <span className="font-bold">ملاحظات العميل:</span>
              <p className="mt-1">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Reports Section                               */
/* -------------------------------------------------------------------------- */

export function ReportsSection({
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
  products: any[];
}) {
  const { price } = useShop();

  const [dateFilter, setDateFilter] = useState<"all" | "today" | "week" | "month">("all");

  const now = new Date();
  const todayKey = localDateKey(now);

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  const startOfMonth = new Date(now);
  startOfMonth.setDate(now.getDate() - 30);

  const filteredOrders = orders.filter((o) => {
    if (dateFilter === "all") return true;

    const orderKey = orderDateKey(o.created_at);
    if (!orderKey) return false;

    if (dateFilter === "today") {
      return orderKey === todayKey;
    }

    if (dateFilter === "week") {
      return new Date(o.created_at) >= startOfWeek;
    }

    if (dateFilter === "month") {
      return new Date(o.created_at) >= startOfMonth;
    }

    return true;
  });

  const periodDelivered = filteredOrders.filter(
    (o) => o.status === "delivered",
  );

  const periodRevenue = periodDelivered.reduce(
    (sum, o) => sum + (o.total || 0),
    0,
  );

  const periodCost = periodDelivered.reduce(
    (sum, o) => sum + (o.total_cost || 0),
    0,
  );

  const periodProfit = periodRevenue - periodCost;

  const itemSalesMap = new Map<
    string,
    { title: string; count: number; revenue: number }
  >();

  periodDelivered.forEach((o) => {
    o.order_items.forEach((item) => {
      const existing = itemSalesMap.get(item.product_id ?? item.product_name) ?? {
        title: item.product_name,
        count: 0,
        revenue: 0,
      };

      existing.count += item.quantity;
      existing.revenue += item.unit_price * item.quantity;

      itemSalesMap.set(item.product_id ?? item.product_name, existing);
    });
  });

  const topSelling = Array.from(itemSalesMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">تقارير المبيعات والأرباح</h3>

        <div className="flex items-center gap-2">
          <Button
            variant="unstyled"
            size="unstyled"
            onClick={() => setDateFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              dateFilter === "all" ? "bg-brand-700 text-white" : "btn-muted"
            }`}
          >
            الكل
          </Button>

          <Button
            variant="unstyled"
            size="unstyled"
            onClick={() => setDateFilter("today")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              dateFilter === "today" ? "bg-brand-700 text-white" : "btn-muted"
            }`}
          >
            اليوم
          </Button>

          <Button
            variant="unstyled"
            size="unstyled"
            onClick={() => setDateFilter("week")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              dateFilter === "week" ? "bg-brand-700 text-white" : "btn-muted"
            }`}
          >
            آخر 7 أيام
          </Button>

          <Button
            variant="unstyled"
            size="unstyled"
            onClick={() => setDateFilter("month")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              dateFilter === "month" ? "bg-brand-700 text-white" : "btn-muted"
            }`}
          >
            آخر 30 يوماً
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">
            مبيعات الفترة (الطلبات المسلّمة)
          </span>

          <p className="mt-2 text-2xl font-black text-emerald-600">
            {price(periodRevenue)}
          </p>

          <span className="mt-1 block text-xs text-ink-700/60">
            عدد الطلبات المسلّمة: {periodDelivered.length}
          </span>
        </div>

        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">
            تكلفة البضاعة المباعة
          </span>

          <p className="mt-2 text-2xl font-black text-destructive">
            {price(periodCost)}
          </p>

          <span className="mt-1 block text-xs text-ink-700/60">
            بحسب أسعار التكلفة المسجلة
          </span>
        </div>

        <div className="card-shop p-5">
          <span className="text-xs text-ink-700/70">
            صافي أرباح الفترة
          </span>

          <p className="mt-2 text-2xl font-black text-brand-700">
            {price(periodProfit)}
          </p>

          <span className="mt-1 block text-xs text-ink-700/60">
            هامش الربح:{" "}
            {periodRevenue > 0
              ? `${((periodProfit / periodRevenue) * 100).toFixed(1)}%`
              : "0%"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-shop p-6">
          <h4 className="mb-4 text-base font-bold">المنتجات الأكثر مبيعاً</h4>

          {topSelling.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-700/70">
              لا توجد مبيعات مسلّمة في الفترة المحددة
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {topSelling.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b border-ink-100 pb-2 text-sm last:border-none"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                      {index + 1}
                    </span>

                    <span className="font-semibold">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-ink-700/70">
                      {item.count} قطعة
                    </span>

                    <span className="font-bold text-brand-700">
                      {price(item.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-shop p-6">
          <h4 className="mb-4 text-base font-bold">الملخص المالي الشامل</h4>

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span>إجمالي المبيعات منذ البداية</span>
              <span className="font-bold text-emerald-600">
                {price(revenue)}
              </span>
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

            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-ink-700/70">
              * يتم حساب الأرباح بناءً على الطلبات التي وصلت حالتها إلى
              «تم التسليم» فقط لضمان دقة الأرقام وعدم احتساب المرتجعات أو
              الملغاة.
            </p>
          </div>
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

  const [snapPixel, setSnapPixel] = useState("");
  const [tiktokPixel, setTiktokPixel] = useState("");
  const [metaPixel, setMetaPixel] = useState("");
  const [googleAnalytics, setGoogleAnalytics] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dbFetchSettings().then((s) => {
      setSnapPixel(typeof s["snap_pixel"] === "string" ? s["snap_pixel"] : "");
      setTiktokPixel(typeof s["tiktok_pixel"] === "string" ? s["tiktok_pixel"] : "");
      setMetaPixel(typeof s["meta_pixel"] === "string" ? s["meta_pixel"] : "");
      setGoogleAnalytics(typeof s["google_analytics"] === "string" ? s["google_analytics"] : "");
    });
  }, []);

  const save = async () => {
    setSaving(true);

    const ok = await dbSaveSetting("pixels", {
      snap_pixel: snapPixel.trim(),
      tiktok_pixel: tiktokPixel.trim(),
      meta_pixel: metaPixel.trim(),
      google_analytics: googleAnalytics.trim(),
    });

    setSaving(false);

    if (ok) {
      showToast("تم حفظ معرفات التتبع والإعلانات");
    } else {
      showToast("تعذر حفظ الإعدادات");
    }
  };

  return (
    <div className="card-shop mx-auto flex max-w-xl flex-col gap-5 p-6">
      <div>
        <h3 className="text-xl font-bold">بكسل التتبع والمنصات الإعلانية</h3>

        <p className="mt-1 text-xs text-ink-700/70">
          أدخل معرّفات التتبع لمنصات التواصل لقياس أداء الحملات التسويقية
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            سناب شات بكسل (Snapchat Pixel ID)
          </label>

          <input
            type="text"
            value={snapPixel}
            onChange={(e) => setSnapPixel(e.target.value)}
            placeholder="مثال: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className="input-shop"
            dir="ltr"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            تيك توك بكسل (TikTok Pixel ID)
          </label>

          <input
            type="text"
            value={tiktokPixel}
            onChange={(e) => setTiktokPixel(e.target.value)}
            placeholder="مثال: C1234567890ABCDEF"
            className="input-shop"
            dir="ltr"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            ميتا بكسل - فيسبوك وإنستغرام (Meta Pixel ID)
          </label>

          <input
            type="text"
            value={metaPixel}
            onChange={(e) => setMetaPixel(e.target.value)}
            placeholder="مثال: 123456789012345"
            className="input-shop"
            dir="ltr"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            معرف تحليلات جوجل (Google Analytics 4 - Measurement ID)
          </label>

          <input
            type="text"
            value={googleAnalytics}
            onChange={(e) => setGoogleAnalytics(e.target.value)}
            placeholder="مثال: G-XXXXXXXXXX"
            className="input-shop"
            dir="ltr"
          />
        </div>

        <Button
          variant="unstyled"
          size="unstyled"
          onClick={save}
          disabled={saving}
          className="btn-gold mt-2 flex items-center justify-center gap-2"
        >
          <Save size={18} />
          <span>{saving ? "جارٍ الحفظ..." : "حفظ معرفات التتبع"}</span>
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              WhatsApp Section                              */
/* -------------------------------------------------------------------------- */

function WhatsAppSection() {
  const { showToast } = useShop();

  const [phone, setPhone] = useState("");
  const [orderTemplate, setOrderTemplate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dbFetchSettings().then((s) => {
      setPhone(typeof s["whatsapp_number"] === "string" ? s["whatsapp_number"] : "");
      setOrderTemplate(
        typeof s["whatsapp_order_msg"] === "string" ? s["whatsapp_order_msg"] :
          "مرحباً، أود متابعة طلبي رقم: {order_number}",
      );
    });
  }, []);

  const save = async () => {
    setSaving(true);

    const ok = await dbSaveSetting("whatsapp", {
      whatsapp_number: phone.trim(),
      whatsapp_order_msg: orderTemplate.trim(),
    });

    setSaving(false);

    if (ok) {
      showToast("تم حفظ إعدادات واتساب");
    } else {
      showToast("تعذر حفظ الإعدادات");
    }
  };

  return (
    <div className="card-shop mx-auto flex max-w-xl flex-col gap-5 p-6">
      <div>
        <h3 className="text-xl font-bold">ربط وإشعارات واتساب</h3>

        <p className="mt-1 text-xs text-ink-700/70">
          تخصيص رقم خدمة العملاء ورسائل الطلبات التي تُرسل عبر واتساب
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            رقم واتساب المعتمد (مع المفتاح الدولي بدون + أو أصفار)
          </label>

          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="مثال: 967770000000 أو 966500000000"
            className="input-shop"
            dir="ltr"
          />

          <span className="mt-1 block text-[11px] text-ink-700/60">
            يُستخدم في زر المساعدة السريعة وتواصل العملاء
          </span>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            قالب رسالة الاستفسار عن الطلب
          </label>

          <textarea
            value={orderTemplate}
            onChange={(e) => setOrderTemplate(e.target.value)}
            rows={3}
            className="input-shop leading-relaxed"
          />

          <span className="mt-1 block text-[11px] text-ink-700/60">
            استخدم المتغير {"{order_number}"} وسيتم استبداله برقم الطلب تلقائياً
          </span>
        </div>

        <Button
          variant="unstyled"
          size="unstyled"
          onClick={save}
          disabled={saving}
          className="btn-gold mt-2 flex items-center justify-center gap-2"
        >
          <Save size={18} />
          <span>{saving ? "جارٍ الحفظ..." : "حفظ إعدادات واتساب"}</span>
        </Button>
      </div>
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
