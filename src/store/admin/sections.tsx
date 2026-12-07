import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useShop } from "@/store/context/ShopContext";
import { CrudSection, type CrudConfig, type Row } from "./CrudSection";

const s = (v: unknown) => (v == null ? "" : String(v));
const dateRange = (r: Row) => [r["starts_at"] ? "من " + new Date(s(r["starts_at"])).toLocaleDateString("ar") : "", r["ends_at"] ? "إلى " + new Date(s(r["ends_at"])).toLocaleDateString("ar") : ""].filter(Boolean).join(" ");

function useOptions(table: string, label = "name") {
  const [opts, setOpts] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    void (supabase as unknown as { from: (t: string) => { select: (c: string) => Promise<{ data: Row[] | null }> } })
      .from(table)
      .select(`id,${label}`)
      .then(({ data }) => setOpts((data ?? []).map((r) => ({ value: r.id, label: s(r[label]) }))));
  }, [table, label]);
  return opts;
}

export function CategoriesSection() {
  const cats = useOptions("categories");
  const cfg: CrudConfig = {
    table: "categories",
    title: "الأقسام الرئيسية والفرعية",
    fields: [
      { key: "id", label: "المعرّف (إنجليزي بدون مسافات)", type: "text", required: true },
      { key: "name", label: "اسم القسم", type: "text", required: true },
      { key: "parent_id", label: "القسم الرئيسي (اتركه فارغاً للقسم الرئيسي)", type: "select", options: cats },
      { key: "description", label: "الوصف", type: "textarea" },
      { key: "image", label: "صورة القسم", type: "image" },
      { key: "is_visible", label: "ظاهر في المتجر", type: "bool" },
    ],
    defaults: { id: "", name: "", parent_id: null, is_visible: true },
    display: (r) => s(r["name"]),
    sub: (r) => (r["parent_id"] ? "فرعي من: " + (cats.find((c) => c.value === r["parent_id"])?.label ?? "") : "قسم رئيسي"),
  };
  return <CrudSection config={cfg} />;
}

export function BrandsSection() {
  return (
    <CrudSection
      config={{
        table: "brands",
        title: "الماركات والعلامات التجارية",
        fields: [
          { key: "name", label: "اسم الماركة", type: "text", required: true },
          { key: "image", label: "شعار الماركة", type: "image" },
          { key: "is_visible", label: "ظاهرة", type: "bool" },
        ],
        defaults: { name: "", is_visible: true },
        display: (r) => s(r["name"]),
      }}
    />
  );
}

export function OptionsSection() {
  const [kind, setKind] = useState<"color" | "size">("color");
  return (
    <CrudSection
      extraTop={
        <div className="flex gap-2">
          <Button variant={kind === "color" ? "default" : "outline"} onClick={() => setKind("color")}>الألوان</Button>
          <Button variant={kind === "size" ? "default" : "outline"} onClick={() => setKind("size")}>المقاسات</Button>
        </div>
      }
      config={{
        table: "product_options",
        title: "الألوان والمقاسات",
        filter: { kind },
        fields: [
          { key: "label", label: "الاسم", type: "text", required: true },
          ...(kind === "color" ? [{ key: "color_hex", label: "كود اللون مثل #6b2f4f", type: "text" as const }] : []),
          { key: "is_visible", label: "ظاهر", type: "bool" },
        ],
        defaults: { label: "", is_visible: true },
        display: (r) => s(r["label"]),
        sub: (r) => s(r["color_hex"]),
      }}
    />
  );
}

export function PaymentsSection() {
  return (
    <CrudSection
      extraTop={<p className="text-sm text-ink-700/70">طرق الدفع هنا يدوية (تحويل أو عند الاستلام)؛ لا يتم خصم أي مبلغ إلكترونياً دون ربط مزود دفع.</p>}
      config={{
        table: "payment_methods",
        title: "طرق الدفع",
        fields: [
          { key: "name", label: "اسم الطريقة", type: "text", required: true },
          { key: "kind", label: "النوع", type: "select", required: true, options: [{ value: "cod", label: "الدفع عند الاستلام" }, { value: "manual", label: "تحويل / دفع يدوي" }] },
          { key: "description", label: "الوصف", type: "text" },
          { key: "logo", label: "الشعار", type: "image" },
          { key: "instructions", label: "تعليمات الدفع", type: "textarea" },
          { key: "account_details", label: "بيانات التحويل", type: "textarea" },
          { key: "is_visible", label: "مفعّلة وتظهر للعميل", type: "bool" },
        ],
        defaults: { name: "", kind: "manual", is_visible: true },
        display: (r) => s(r["name"]),
        sub: (r) => (r["kind"] === "cod" ? "عند الاستلام" : "تحويل يدوي"),
      }}
    />
  );
}

const LEVELS = ["governorate", "district", "area", "neighborhood"] as const;
const LEVEL_AR = { governorate: "المحافظات", district: "المديريات", area: "المناطق", neighborhood: "الأحياء" } as const;
export function DeliverySection() {
  const [trail, setTrail] = useState<{ id: string; name: string }[]>([]);
  const level = LEVELS[Math.min(trail.length, 3)] ?? "governorate";
  const parent = trail[trail.length - 1]?.id ?? null;
  return (
    <CrudSection
      extraTop={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Button variant="link" onClick={() => setTrail([])}>اليمن</Button>
          {trail.map((t, i) => (
            <span key={t.id} className="flex items-center"><ChevronLeft size={14} /><Button variant="link" onClick={() => setTrail(trail.slice(0, i + 1))}>{t.name}</Button></span>
          ))}
          <span className="text-ink-700/70">— رسوم فارغة = تأخذ رسوم المستوى الأعلى، و0 = توصيل مجاني.</span>
        </div>
      }
      config={{
        table: "delivery_zones",
        title: "التوصيل: " + LEVEL_AR[level],
        ...(trail.length < 3 ? { onOpen: (r: Row) => setTrail([...trail, { id: r.id, name: s(r["name"]) }]), openLabel: "الفروع" } : {}),
        filter: { parent_id: parent, level },
        fields: [
          { key: "name", label: "الاسم", type: "text", required: true },
          { key: "fee", label: "رسوم التوصيل (ريال سعودي)", type: "number" },
          { key: "eta", label: "مدة التوصيل المتوقعة", type: "text" },
          { key: "is_visible", label: "متاحة للتوصيل", type: "bool" },
        ],
        defaults: { name: "", fee: "", eta: "", is_visible: true },
        display: (r) => s(r["name"]),
        sub: (r) => `${r["fee"] == null ? "رسوم موروثة" : Number(r["fee"]) === 0 ? "مجاني" : r["fee"] + " ر.س"}${r["eta"] ? " · " + s(r["eta"]) : ""}`,
      }}
    />
  );
}

export function CouponsSection() {
  const products = useOptions("products");
  const cats = useOptions("categories");
  return (
    <CrudSection
      config={{
        table: "coupons",
        title: "الكوبونات والخصومات",
        sortable: false,
        fields: [
          { key: "code", label: "كود الكوبون", type: "text", required: true },
          { key: "title", label: "عنوان العرض", type: "text" },
          { key: "discount_type", label: "نوع الخصم", type: "select", required: true, options: [{ value: "percent", label: "نسبة مئوية %" }, { value: "fixed", label: "مبلغ ثابت (ر.س)" }] },
          { key: "value", label: "قيمة الخصم", type: "number", required: true },
          { key: "min_subtotal", label: "الحد الأدنى للطلب (ر.س)", type: "number" },
          { key: "product_ids", label: "منتجات مشمولة (فارغ = الكل)", type: "list", options: products },
          { key: "category_ids", label: "أقسام مشمولة (فارغ = الكل)", type: "list", options: cats },
          { key: "starts_at", label: "تاريخ البداية", type: "datetime" },
          { key: "ends_at", label: "تاريخ النهاية", type: "datetime" },
          { key: "max_uses", label: "أقصى عدد استخدامات", type: "number" },
          { key: "is_visible", label: "مفعّل", type: "bool" },
        ],
        defaults: { code: "", discount_type: "percent", value: 10, min_subtotal: 0, product_ids: [], category_ids: [], is_visible: true },
        display: (r) => s(r["code"]),
        sub: (r) => `${r["discount_type"] === "percent" ? r["value"] + "%" : r["value"] + " ر.س"} · استُخدم ${s(r["used_count"])} ${dateRange(r)}`,
      }}
    />
  );
}

export function BannersSection() {
  return (
    <CrudSection
      config={{
        table: "banners",
        title: "البانرات والعروض الموسمية",
        fields: [
          { key: "title", label: "العنوان", type: "text", required: true },
          { key: "subtitle", label: "النص الفرعي", type: "text" },
          { key: "image", label: "صورة البانر", type: "image" },
          { key: "link", label: "الرابط عند الضغط (مثل /offers)", type: "text" },
          { key: "placement", label: "المكان", type: "select", required: true, options: [{ value: "home", label: "الصفحة الرئيسية" }, { value: "offers", label: "صفحة العروض" }] },
          { key: "starts_at", label: "تاريخ البداية", type: "datetime" },
          { key: "ends_at", label: "تاريخ النهاية", type: "datetime" },
          { key: "is_visible", label: "ظاهر", type: "bool" },
        ],
        defaults: { title: "", placement: "home", is_visible: true },
        display: (r) => s(r["title"]),
        sub: (r) => dateRange(r),
      }}
    />
  );
}

export function ReviewsSection() {
  const [status, setStatus] = useState("pending");
  return (
    <CrudSection
      extraTop={
        <div className="flex gap-2">
          {[["pending", "بانتظار الاعتماد"], ["approved", "منشورة"], ["hidden", "مخفية"]].map(([v, l]) => (
            <Button key={v} variant={status === v ? "default" : "outline"} onClick={() => setStatus(v ?? "pending")}>{l}</Button>
          ))}
        </div>
      }
      config={{
        table: "reviews",
        title: "التقييمات والآراء",
        sortable: false,
        orderBy: "created_at",
        filter: { status },
        visibilityKey: "_none",
        fields: [
          { key: "status", label: "الحالة", type: "select", required: true, options: [{ value: "pending", label: "بانتظار الاعتماد" }, { value: "approved", label: "معتمد ومنشور" }, { value: "hidden", label: "مخفي" }] },
          { key: "reply", label: "رد المتجر", type: "textarea" },
        ],
        defaults: { status: "pending" },
        display: (r) => `${"★".repeat(Number(r["rating"] ?? 0))} ${s(r["author_name"])}`,
        sub: (r) => `${r["product_id"] ? "منتج: " + s(r["product_id"]) : "تقييم المتجر"} — ${s(r["comment"])}`,
      }}
    />
  );
}

const SECTIONS = [["products", "المنتجات"], ["catalog", "الأقسام والماركات"], ["orders", "الطلبات"], ["marketing", "التسويق"], ["reviews", "التقييمات"], ["delivery", "التوصيل"], ["payments", "الدفع"], ["settings", "الإعدادات"], ["customers", "العملاء"]] as const;
type Member = { user_id: string; email: string; role: string; permissions: { section: string; can_edit: boolean }[] };
export function TeamSection() {
  const { showToast } = useShop();
  const [team, setTeam] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [perms, setPerms] = useState<Record<string, "none" | "view" | "edit">>({});
  const load = () => void supabase.rpc("admin_list_team").then(({ data, error }) => { if (error) showToast(error.message); setTeam((data as Member[] | null) ?? []); });
  useEffect(load, []);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const list = Object.entries(perms).filter(([, v]) => v !== "none").map(([section, v]) => ({ section, can_edit: v === "edit" }));
    const { error } = await supabase.rpc("admin_set_member", { member_email: email, new_role: role, perms: list });
    showToast(error ? error.message : "تم حفظ الصلاحيات");
    if (!error) { setEmail(""); setPerms({}); load(); }
  }
  const edit = (m: Member) => {
    setEmail(m.email);
    setRole(m.role);
    setPerms(Object.fromEntries(m.permissions.map((p) => [p.section, p.can_edit ? "edit" : "view"])));
  };
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">المستخدمون والصلاحيات</h2>
      <p className="text-sm text-ink-700/70">المدير العام: كل الصلاحيات · المدير: كل شيء عدا إدارة الفريق · الموظف: الأقسام المحددة فقط · المشاهد: عرض دون تعديل. يجب أن يكون للشخص حساب مؤكد البريد أولاً.</p>
      <form className="admin-editor" onSubmit={save}>
        <label>البريد الإلكتروني<input className="input-shop" dir="ltr" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>الدور
          <select className="input-shop" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="owner">مدير عام</option><option value="admin">مدير</option><option value="staff">موظف</option><option value="viewer">مشاهد فقط</option><option value="none">إزالة الصلاحيات</option>
          </select>
        </label>
        {role === "staff" && (
          <div className="grid gap-2 sm:grid-cols-3">
            {SECTIONS.map(([id, l]) => (
              <label key={id}>{l}
                <select className="input-shop" value={perms[id] ?? "none"} onChange={(e) => setPerms({ ...perms, [id]: e.target.value as "none" })}>
                  <option value="none">بدون</option><option value="view">مشاهدة فقط</option><option value="edit">مشاهدة وتعديل</option>
                </select>
              </label>
            ))}
          </div>
        )}
        <Button variant="shop" size="unstyled">حفظ</Button>
      </form>
      {team.map((m) => (
        <div key={m.user_id} className="card-shop grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
          <div className="min-w-0"><div className="truncate font-bold" dir="ltr">{m.email}</div>
            <div className="text-xs text-ink-700/70">{({ owner: "مدير عام", admin: "مدير", staff: "موظف", viewer: "مشاهد" } as Record<string, string>)[m.role] ?? m.role} {m.permissions.map((p) => `· ${SECTIONS.find((x) => x[0] === p.section)?.[1] ?? p.section}${p.can_edit ? " (تعديل)" : " (عرض)"}`).join(" ")}</div></div>
          <Button variant="outline" onClick={() => edit(m)}>تعديل</Button>
        </div>
      ))}
    </section>
  );
}

type Log = { id: number; actor_id: string | null; table_name: string; action: string; row_id: string | null; created_at: string };
export function AuditSection() {
  const [logs, setLogs] = useState<Log[]>([]);
  useEffect(() => void supabase.from("audit_logs").select("id,actor_id,table_name,action,row_id,created_at").order("created_at", { ascending: false }).limit(200).then(({ data }) => setLogs((data as Log[] | null) ?? [])), []);
  const act = { insert: "إضافة", update: "تعديل", delete: "حذف", role: "صلاحيات" } as Record<string, string>;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="mb-2 text-xl font-bold">سجل التدقيق (آخر 200 عملية)</h2>
      {logs.length === 0 && <p className="card-shop p-6 text-center">لا توجد عمليات مسجلة.</p>}
      {logs.map((l) => (
        <div key={l.id} className="card-shop flex flex-wrap justify-between gap-2 p-3 text-sm">
          <span className="font-bold">{act[l.action] ?? l.action} · {l.table_name}</span>
          <span className="truncate text-ink-700/70" dir="ltr">{l.row_id}</span>
          <span className="text-ink-700/60">{new Date(l.created_at).toLocaleString("ar")} · {l.actor_id?.slice(0, 8)}</span>
        </div>
      ))}
    </section>
  );
}

/** Tables that can be exported and restored, keyed by their primary key column. */
export const BACKUP_TABLES = [
  ["products", "المنتجات", "id"], ["categories", "الأقسام", "id"], ["brands", "الماركات", "id"], ["product_options", "الألوان والمقاسات", "id"],
  ["orders", "الطلبات", "id"], ["order_items", "عناصر الطلبات", "id"], ["customers", "العملاء", "id"], ["coupons", "الكوبونات", "id"],
  ["banners", "البانرات", "id"], ["reviews", "التقييمات", "id"], ["delivery_zones", "التوصيل", "id"], ["payment_methods", "طرق الدفع", "id"],
  ["app_settings", "الإعدادات والعملات والمظهر", "key"],
] as const;
type T = (typeof BACKUP_TABLES)[number][0];
const loose = supabase as unknown as { from: (t: string) => { select: (c: string) => { limit: (n: number) => Promise<{ data: unknown[] | null; error: { message: string } | null }> }; upsert: (v: unknown, o: { onConflict: string }) => Promise<{ error: { message: string } | null }> } };

function saveFile(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BackupSection() {
  const { showToast } = useShop();
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  async function exportTables(tables: T[]) {
    setBusy(true);
    const out: Record<string, unknown[]> = {};
    for (const t of tables) {
      const { data, error } = await loose.from(t).select("*").limit(10000);
      if (error) { setBusy(false); return showToast(`تعذر تصدير ${t}: ${error.message}`); }
      out[t] = data ?? [];
    }
    const media = await supabase.storage.from("store-media").list("", { limit: 1000 });
    const files: string[] = [];
    for (const dir of media.data ?? []) {
      const sub = await supabase.storage.from("store-media").list(dir.name, { limit: 1000 });
      for (const f of sub.data ?? []) files.push(`${dir.name}/${f.name}`);
    }
    setBusy(false);
    saveFile(`alshami-backup-${tables.length > 1 ? "full" : tables[0]}-${new Date().toISOString().slice(0, 10)}.json`, { version: 1, created_at: new Date().toISOString(), tables: out, media_files: files });
    showToast("تم تنزيل النسخة الاحتياطية");
  }
  async function restore(file: File | undefined) {
    if (!file) return;
    let parsed: { tables?: Record<string, unknown[]> };
    try { parsed = JSON.parse(await file.text()) as typeof parsed; } catch { return showToast("الملف غير صالح"); }
    const tables = parsed.tables ?? {};
    const names = BACKUP_TABLES.filter(([t]) => Array.isArray(tables[t]));
    if (!names.length) return showToast("لا توجد بيانات قابلة للاستعادة في الملف");
    const summary = names.map(([t, l]) => `${l}: ${tables[t]?.length ?? 0}`).join("\n");
    if (!window.confirm(`سيتم دمج هذه السجلات (إضافة الجديد وتحديث الموجود بنفس المعرّف، دون حذف أي شيء):\n${summary}\n\nهل تريد المتابعة؟`)) return;
    setBusy(true);
    for (const [t, l, pk] of names) {
      const rows = tables[t] ?? [];
      if (!rows.length) continue;
      const { error } = await loose.from(t).upsert(rows, { onConflict: pk });
      if (error) { setBusy(false); return showToast(`توقفت الاستعادة عند ${l}: ${error.message}`); }
    }
    setBusy(false);
    showToast("تمت الاستعادة بنجاح");
  }
  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-xl font-bold">النسخ الاحتياطي والاستعادة</h2>
      <div className="flex flex-wrap gap-3">
        <Button variant="shop" size="unstyled" disabled={busy} onClick={() => void exportTables(BACKUP_TABLES.map((x) => x[0]))}><Download />نسخة شاملة</Button>
        <Button variant="outline" disabled={busy} onClick={() => fileRef.current?.click()}><Upload />استيراد واستعادة</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden aria-label="ملف النسخة الاحتياطية" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <h3 className="font-bold">نسخ مستقلة لكل قسم</h3>
      <div className="flex flex-wrap gap-2">
        {BACKUP_TABLES.map(([t, l]) => (
          <Button key={t} variant="outline" disabled={busy} onClick={() => void exportTables([t])}><Download />{l}</Button>
        ))}
      </div>
      <p className="text-sm text-ink-700/70">الاستعادة تضيف وتحدّث فقط ولا تحذف شيئاً. ملفات الصور نفسها تبقى محفوظة في مساحة التخزين، والنسخة تحتوي روابطها وقائمة بأسمائها. حسابات العملاء وكلمات المرور لا تدخل في هذا الملف.</p>
    </section>
  );
}
