import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FolderTree, Tags, Plus, Edit, Trash2, X, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAdminEdit } from "@/store/admin/AccessContext";

type Category = {
  id: string; name: string; parent_id: string | null; type: string; description: string | null;
  icon: string | null; color: string | null; image: string | null; sort_order: number; is_visible: boolean;
  seo_title: string | null; seo_description: string | null; seo_keywords: string | null;
};
type Brand = {
  id: string; name: string; slug: string | null; category_id: string | null; description: string | null;
  image: string | null; icon: string | null; color: string | null; sort_order: number; is_visible: boolean;
  seo_title: string | null; seo_description: string | null;
};
type Form = Record<string, string | number | boolean | null>;
type Tab = "categories" | "brands";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const input = "w-full rounded-lg border border-gray-300 p-2.5 outline-hidden focus:border-[#3A9D9D] focus:ring-1 focus:ring-[#3A9D9D]";
const emptyCategory: Form = { id: "", name: "", parent_id: "", type: "product", description: "", icon: "", color: "#3A9D9D", image: "", sort_order: 0, is_visible: true, seo_title: "", seo_description: "", seo_keywords: "" };
const emptyBrand: Form = { name: "", slug: "", category_id: "", description: "", icon: "", color: "#3A9D9D", image: "", sort_order: 0, is_visible: true, seo_title: "", seo_description: "" };

function friendly(msg: string) {
  if (/duplicate key|unique/i.test(msg)) return "الرابط مستخدم مسبقاً، اختر رابطاً آخر.";
  if (/cycle|circular|نفسه|حلقة/i.test(msg)) return "لا يمكن ربط القسم بنفسه أو بأحد أقسامه الفرعية.";
  if (/foreign key/i.test(msg)) return "لا يمكن تنفيذ العملية لوجود بيانات مرتبطة.";
  if (/permission|row-level security|policy/i.test(msg)) return "لا تملك صلاحية تنفيذ هذه العملية.";
  return msg;
}

/** Returns ids of `id` and all its descendants, to block cyclic parents in the picker. */
function descendants(cats: Category[], id: string) {
  const out = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of cats) if (c.parent_id && out.has(c.parent_id) && !out.has(c.id)) { out.add(c.id); grew = true; }
  }
  return out;
}

export default function CategoriesPage({ initialTab = "categories" }: { initialTab?: Tab }) {
  const canEdit = useAdminEdit();
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: "category" | "brand"; editingId: string | null } | null>(null);
  const [form, setForm] = useState<Form>(emptyCategory);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  useEffect(() => setActiveTab(initialTab), [initialTab]);
  useEffect(() => { void loadData(); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);

  const showToast = (msg: string, type: "success" | "error") => setToast({ msg, type });

  async function loadData() {
    setLoading(true);
    const [c, b] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order").order("name"),
      supabase.from("brands").select("*").order("sort_order").order("name"),
    ]);
    if (c.error || b.error) showToast(friendly((c.error ?? b.error)!.message), "error");
    setCategories((c.data ?? []) as Category[]);
    setBrands((b.data ?? []) as Brand[]);
    setLoading(false);
  }

  const set = (k: string, v: Form[string]) => setForm((f) => ({ ...f, [k]: v }));

  function openModal(type: "category" | "brand", item: Category | Brand | null = null) {
    const base = type === "category" ? emptyCategory : emptyBrand;
    const next: Form = { ...base };
    if (item) for (const k of Object.keys(base)) next[k] = (item as unknown as Form)[k] ?? (typeof base[k] === "boolean" || typeof base[k] === "number" ? base[k] : "");
    setForm(next);
    setModal({ type, editingId: item?.id ?? null });
  }

  const text = (k: string) => { const v = String(form[k] ?? "").trim(); return v === "" ? null : v; };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    const name = text("name");
    if (!name) return showToast("الاسم مطلوب", "error");
    const sort_order = Number.isFinite(Number(form["sort_order"])) ? Math.trunc(Number(form["sort_order"])) : 0;
    setSaving(true);
    let error: { message: string } | null = null;
    if (modal.type === "category") {
      const id = modal.editingId ?? String(form["id"] ?? "").trim().toLowerCase();
      if (!SLUG.test(id)) { setSaving(false); return showToast("الرابط يجب أن يكون بأحرف إنجليزية صغيرة وأرقام وشرطات فقط", "error"); }
      const parent_id = text("parent_id");
      if (parent_id && descendants(categories, id).has(parent_id)) { setSaving(false); return showToast(friendly("cycle"), "error"); }
      const payload = { name, parent_id, type: String(form["type"] || "product"), description: text("description"), icon: text("icon"), color: text("color"), image: text("image"), sort_order, is_visible: Boolean(form["is_visible"]), seo_title: text("seo_title"), seo_description: text("seo_description"), seo_keywords: text("seo_keywords") };
      ({ error } = modal.editingId
        ? await supabase.from("categories").update(payload).eq("id", modal.editingId)
        : await supabase.from("categories").insert({ ...payload, id }));
    } else {
      const slug = text("slug")?.toLowerCase() ?? null;
      if (slug && !SLUG.test(slug)) { setSaving(false); return showToast("الرابط يجب أن يكون بأحرف إنجليزية صغيرة وأرقام وشرطات فقط", "error"); }
      const payload = { name, slug, category_id: text("category_id"), description: text("description"), icon: text("icon"), color: text("color"), image: text("image"), sort_order, is_visible: Boolean(form["is_visible"]), seo_title: text("seo_title"), seo_description: text("seo_description") };
      ({ error } = modal.editingId
        ? await supabase.from("brands").update(payload).eq("id", modal.editingId)
        : await supabase.from("brands").insert(payload));
    }
    setSaving(false);
    if (error) return showToast(friendly(error.message), "error");
    showToast("تم الحفظ بنجاح!", "success");
    setModal(null);
    void loadData();
  }

  async function count(q: PromiseLike<{ count: number | null; error: { message: string } | null }>) {
    const { count: n, error } = await q;
    if (error) throw new Error(friendly(error.message));
    return n ?? 0;
  }

  async function handleDelete(id: string, type: "category" | "brand") {
    if (!confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      if (type === "category") {
        if (await count(supabase.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id))) throw new Error("لا يمكن الحذف لوجود أقسام فرعية مرتبطة.");
        if (await count(supabase.from("products").select("id", { count: "exact", head: true }).or(`category.eq.${id},subcategory_id.eq.${id}`))) throw new Error("لا يمكن الحذف لوجود منتجات مرتبطة.");
        if (await count(supabase.from("brands").select("id", { count: "exact", head: true }).eq("category_id", id))) throw new Error("لا يمكن الحذف لوجود ماركات مرتبطة بهذا القسم.");
        const { error, count: deleted } = await supabase.from("categories").delete({ count: "exact" }).eq("id", id);
        if (error) throw new Error(friendly(error.message));
        if (!deleted) throw new Error("لم يتم الحذف؛ تحقق من صلاحياتك.");
      } else {
        if (await count(supabase.from("products").select("id", { count: "exact", head: true }).eq("brand_id", id))) throw new Error("لا يمكن الحذف لوجود منتجات مرتبطة بهذه الماركة.");
        const { error, count: deleted } = await supabase.from("brands").delete({ count: "exact" }).eq("id", id);
        if (error) throw new Error(friendly(error.message));
        if (!deleted) throw new Error("لم يتم الحذف؛ تحقق من صلاحياتك.");
      }
      showToast("تم الحذف بنجاح", "success");
      void loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "تعذر الحذف", "error");
    }
  }

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "";
  // Parents first, children right after them.
  const ordered: { cat: Category; depth: number }[] = [];
  const walk = (parent: string | null, depth: number, seen: Set<string>) => {
    for (const c of categories.filter((x) => (x.parent_id ?? null) === parent)) {
      if (seen.has(c.id)) continue; seen.add(c.id); ordered.push({ cat: c, depth }); walk(c.id, depth + 1, seen);
    }
  };
  const seen = new Set<string>();
  walk(null, 0, seen);
  for (const c of categories) if (!seen.has(c.id)) ordered.push({ cat: c, depth: 0 });

  const blocked = modal?.type === "category" && modal.editingId ? descendants(categories, modal.editingId) : new Set<string>();
  const imageKey = "image";

  const Status = ({ on }: { on: boolean }) => (
    <span className={`rounded-md px-2 py-1 text-xs font-medium ${on ? "bg-[#3A9D9D]/10 text-[#3A9D9D]" : "bg-gray-100 text-gray-500"}`}>{on ? "ظاهر" : "مخفي"}</span>
  );
  const Actions = ({ onEdit, onDelete, label }: { onEdit: () => void; onDelete: () => void; label: string }) => canEdit ? (
    <div className="flex shrink-0 justify-center gap-2">
      <button type="button" aria-label={`تعديل ${label}`} onClick={onEdit} className="rounded-lg bg-[#3A9D9D]/10 p-2 text-[#3A9D9D] transition hover:bg-[#3A9D9D]/20"><Edit className="h-4 w-4" /></button>
      <button type="button" aria-label={`حذف ${label}`} onClick={onDelete} className="rounded-lg bg-[#8B3A3A]/10 p-2 text-[#8B3A3A] transition hover:bg-[#8B3A3A]/20"><Trash2 className="h-4 w-4" /></button>
    </div>
  ) : null;

  const rows = activeTab === "categories"
    ? ordered.map(({ cat, depth }) => ({ id: cat.id, name: cat.name, depth, slug: cat.id, sub: cat.parent_id ? `فرعي من: ${catName(cat.parent_id)}` : "قسم رئيسي", visible: cat.is_visible, color: cat.color, edit: () => openModal("category", cat), del: () => void handleDelete(cat.id, "category") }))
    : brands.map((b) => ({ id: b.id, name: b.name, depth: 0, slug: b.slug ?? "—", sub: b.category_id ? `القسم: ${catName(b.category_id)}` : "بدون قسم", visible: b.is_visible, color: b.color, edit: () => openModal("brand", b), del: () => void handleDelete(b.id, "brand") }));

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 rounded-2xl bg-[#FCFBF7] p-3 text-gray-800 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold text-[#8B3A3A]">التصنيفات</h1>
          <p className="mt-1 text-sm text-gray-500">إدارة الأقسام والماركات في الشامي ستور</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => openModal(activeTab === "categories" ? "category" : "brand")} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#8B3A3A] px-4 py-2.5 text-white shadow-md transition hover:bg-[#722e2e]">
            <Plus className="h-5 w-5" /> <span>إضافة {activeTab === "categories" ? "قسم" : "ماركة"}</span>
          </button>
        )}
      </div>

      <div role="tablist" className="flex rounded-t-2xl border-b border-gray-200 bg-white px-2 shadow-sm">
        {(["categories", "brands"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={activeTab === t} type="button" onClick={() => setActiveTab(t)} className={`flex items-center gap-2 px-4 py-4 font-medium transition sm:px-6 ${activeTab === t ? "border-b-2 border-[#3A9D9D] text-[#3A9D9D]" : "text-gray-500 hover:text-gray-800"}`}>
            {t === "categories" ? <FolderTree className="h-5 w-5" /> : <Tags className="h-5 w-5" />} {t === "categories" ? "الأقسام" : "الماركات"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-b-2xl border border-t-0 border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">جاري التحميل...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-gray-500">لا توجد عناصر بعد</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {rows.map((r) => (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 transition hover:bg-gray-50 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto]">
                <div className="flex min-w-0 items-center gap-2" style={{ paddingInlineStart: r.depth * 20 }}>
                  {r.depth > 0 && <span className="shrink-0 text-gray-300">↳</span>}
                  {r.color && <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: r.color }} />}
                  <div className="min-w-0">
                    <p className="truncate font-bold">{r.name}</p>
                    <p className="truncate text-xs text-gray-500">{r.sub}</p>
                  </div>
                </div>
                <p className="hidden truncate text-sm text-gray-500 sm:block" dir="ltr">{r.slug}</p>
                <div className="hidden sm:block"><Status on={r.visible} /></div>
                <Actions label={r.name} onEdit={r.edit} onDelete={r.del} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label={`${modal.editingId ? "تعديل" : "إضافة"} ${modal.type === "category" ? "قسم" : "ماركة"}`} className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl border-b bg-[#FCFBF7] p-4">
              <h2 className="text-lg font-bold text-[#8B3A3A]">{modal.editingId ? "تعديل" : "إضافة"} {modal.type === "category" ? "قسم" : "ماركة"}</h2>
              <button type="button" aria-label="إغلاق" onClick={() => setModal(null)} className="text-gray-400 hover:text-[#8B3A3A]"><X className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleSave} className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="block text-sm font-medium">الاسم <span className="text-[#8B3A3A]">*</span>
                  <input required value={String(form["name"] ?? "")} onChange={(e) => set("name", e.target.value)} className={`${input} mt-1`} />
                </label>
                <label className="block text-sm font-medium">الرابط (Slug) {modal.type === "category" && <span className="text-[#8B3A3A]">*</span>}
                  <input dir="ltr" required={modal.type === "category"} disabled={modal.type === "category" && !!modal.editingId} placeholder="women-perfumes" value={String(form[modal.type === "category" ? "id" : "slug"] ?? "")} onChange={(e) => set(modal.type === "category" ? "id" : "slug", e.target.value)} className={`${input} mt-1 disabled:bg-gray-100`} />
                  {modal.type === "category" && modal.editingId && <span className="mt-1 block text-xs text-gray-500">رابط القسم ثابت حتى لا تتعطل الروابط الحالية.</span>}
                </label>
                {modal.type === "category" ? (
                  <>
                    <label className="block text-sm font-medium">القسم الأب
                      <select value={String(form["parent_id"] ?? "")} onChange={(e) => set("parent_id", e.target.value)} className={`${input} mt-1`}>
                        <option value="">بدون قسم أب (رئيسي)</option>
                        {categories.filter((c) => !blocked.has(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                    <label className="block text-sm font-medium">نوع القسم
                      <select value={String(form["type"] ?? "product")} onChange={(e) => set("type", e.target.value)} className={`${input} mt-1`}>
                        <option value="product">منتجات</option><option value="blog">مقالات</option><option value="mixed">مختلط</option>
                      </select>
                    </label>
                  </>
                ) : (
                  <label className="block text-sm font-medium">القسم المرتبط
                    <select value={String(form["category_id"] ?? "")} onChange={(e) => set("category_id", e.target.value)} className={`${input} mt-1`}>
                      <option value="">بدون ربط</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                )}
                <label className="block text-sm font-medium">حالة الظهور
                  <select value={form["is_visible"] ? "true" : "false"} onChange={(e) => set("is_visible", e.target.value === "true")} className={`${input} mt-1`}>
                    <option value="true">ظاهر</option><option value="false">مخفي</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">الترتيب
                  <input type="number" value={Number(form["sort_order"] ?? 0)} onChange={(e) => set("sort_order", e.target.value === "" ? 0 : parseInt(e.target.value, 10))} className={`${input} mt-1`} />
                </label>
                <label className="block text-sm font-medium">الأيقونة (اسم أو رمز)
                  <input value={String(form["icon"] ?? "")} onChange={(e) => set("icon", e.target.value)} className={`${input} mt-1`} />
                </label>
              </div>
              <label className="block text-sm font-medium">الوصف
                <textarea rows={2} value={String(form["description"] ?? "")} onChange={(e) => set("description", e.target.value)} className={`${input} mt-1`} />
              </label>
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4 md:grid-cols-3">
                <label className="block text-sm font-medium md:col-span-2">رابط الصورة ({modal.type === "category" ? "غلاف" : "شعار"})
                  <input dir="ltr" placeholder="https://..." value={String(form[imageKey] ?? "")} onChange={(e) => set(imageKey, e.target.value)} className={`${input} mt-1 text-sm`} />
                </label>
                <label className="block text-sm font-medium">اللون
                  <input type="color" value={String(form["color"] || "#3A9D9D")} onChange={(e) => set("color", e.target.value)} className="mt-1 h-[42px] w-full cursor-pointer rounded-lg border border-gray-300 bg-white p-1" />
                </label>
              </div>
              <div className="space-y-3 rounded-xl border border-[#3A9D9D]/20 bg-[#3A9D9D]/5 p-4">
                <h3 className="text-sm font-bold text-[#3A9D9D]">إعدادات SEO</h3>
                <input aria-label="عنوان SEO" placeholder="عنوان SEO" value={String(form["seo_title"] ?? "")} onChange={(e) => set("seo_title", e.target.value)} className={`${input} text-sm`} />
                <textarea aria-label="وصف SEO" placeholder="وصف SEO" rows={2} value={String(form["seo_description"] ?? "")} onChange={(e) => set("seo_description", e.target.value)} className={`${input} text-sm`} />
                {modal.type === "category" && <input aria-label="كلمات مفتاحية" placeholder="كلمات مفتاحية مفصولة بفواصل" value={String(form["seo_keywords"] ?? "")} onChange={(e) => set("seo_keywords", e.target.value)} className={`${input} text-sm`} />}
              </div>
              <div className="flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={() => setModal(null)} className="rounded-xl border border-gray-300 px-6 py-2.5 font-medium transition hover:bg-gray-50">إلغاء</button>
                <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-[#8B3A3A] px-6 py-2.5 font-bold text-white shadow-md transition hover:bg-[#722e2e] disabled:opacity-50">
                  {saving ? "جاري الحفظ..." : <><Save className="h-4 w-4" /> حفظ</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className={`fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-xl px-6 py-3 text-white shadow-2xl ${toast.type === "success" ? "bg-[#3A9D9D]" : "bg-[#8B3A3A]"}`}>
          {toast.type === "success" ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
