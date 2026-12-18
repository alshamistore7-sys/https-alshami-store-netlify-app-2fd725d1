import { useState } from "react";
import {
  Pencil,
  Plus,
  Trash2,
  Save,
  X,
  FileText,
  Coins,
  ImageIcon,
  Palette,
  Eye,
  EyeOff,
  CheckCircle2,
  Package,
  AlertTriangle,
  Search,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import type { Product } from "@/store/types";
import { useAdminEdit } from "@/store/admin/AccessContext";
import { accountingAmount, editorAmount } from "@/store/admin/product-pricing";
import { ImageUploader } from "@/store/components/ImageUploader";
import { VariantsEditor } from "@/store/admin/VariantsEditor";
import { PageHeader, StatCard, EmptyState, ScrollRow, adminInput } from "@/store/admin/AdminUI";

type EditorTab = "basic" | "pricing" | "images" | "options";
const EDITOR_TABS: { id: EditorTab; label: string; icon: typeof FileText }[] = [
  { id: "basic", label: "البيانات الأساسية", icon: FileText },
  { id: "pricing", label: "الأسعار والمخزون", icon: Coins },
  { id: "images", label: "معرض الصور", icon: ImageIcon },
  { id: "options", label: "الألوان والمقاسات", icon: Palette },
];

type VisibilityFilter = "all" | "active" | "hidden" | "out-of-stock";

export function AdminProductsSection() {
  const {
    adminProducts,
    products,
    upsertProduct,
    deleteProduct,
    toggleProductVisibility,
    price,
    showToast,
    profile,
    categories,
    currencies,
    currency,
  } = useShop();

  const allProducts = adminProducts ?? products ?? [];
  const canEdit = useAdminEdit();
  const [draft, setDraft] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [tab, setTab] = useState<EditorTab>("basic");
  const [search, setSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [inputCurrency, setInputCurrency] = useState(currency);

  const selectedCurrency = currencies.items.find((c) => c.code === inputCurrency && c.enabled);
  const rate = selectedCurrency?.rate ?? 1;
  const currencyLabel = selectedCurrency?.label ?? "ريال سعودي";

  // إحصائيات المنتجات لبطاقات KPI
  const totalCount = allProducts.length;
  const activeCount = allProducts.filter((p) => p.isActive ?? true).length;
  const hiddenCount = totalCount - activeCount;
  const outOfStockCount = allProducts.filter((p) => (p.stock ?? 0) <= 0).length;

  const open = (p: Product) => {
    setTab("basic");
    setDraft({ ...p, isActive: p.isActive ?? true });
  };

  const create = () =>
    open({
      id: crypto.randomUUID(),
      name: "",
      brand: profile.name,
      category: categories[0]?.id ?? "fragrances",
      price: 0,
      stock: 10,
      inStock: true,
      isActive: true,
      featured: false,
      rating: 5,
      reviewsCount: 0,
      tags: [],
      images: [],
      image: "",
      ingredients: "",
      usageInstructions: "",
    });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || busy || !canEdit) return;
    setBusy(true);
    try {
      await upsertProduct(draft);
      showToast("تم حفظ المنتج بنجاح");
      setDraft(null);
    } catch {
      showToast("تعذر حفظ المنتج");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleVisibility = async (p: Product) => {
    if (!canEdit || togglingId) return;
    const currentActive = p.isActive ?? true;
    const nextActive = !currentActive;
    setTogglingId(p.id);
    try {
      await toggleProductVisibility(p.id, nextActive);
      showToast(nextActive ? "تم إظهار المنتج للعملاء" : "تم إخفاء المنتج من المتجر");
    } catch {
      showToast("تعذر تغيير حالة ظهور المنتج");
    } finally {
      setTogglingId(null);
    }
  };

  const remove = async (id: string) => {
    if (!canEdit) return;
    if (!confirm("هل أنت متأكد من إخفاء هذا المنتج من المتجر؟")) return;
    await deleteProduct(id);
    showToast("تم إخفاء المنتج");
  };

  // فلترة المنتجات
  const filteredProducts = allProducts.filter((p) => {
    const isItemActive = p.isActive ?? true;
    const isOut = (p.stock ?? 0) <= 0;

    if (visibilityFilter === "active" && !isItemActive) return false;
    if (visibilityFilter === "hidden" && isItemActive) return false;
    if (visibilityFilter === "out-of-stock" && !isOut) return false;

    if (categoryFilter !== "all" && p.category !== categoryFilter && p.subCategory !== categoryFilter) {
      return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q);
      const matchCategory = p.category?.toLowerCase().includes(q);
      return matchName || matchSku || matchCategory;
    }

    return true;
  });

  return (
    <section className="space-y-6" dir="rtl">
      <PageHeader
        icon={Package}
        title="إدارة المنتجات والمخزون"
        subtitle={`إجمالي المنتجات المسجلة في المتجر: ${totalCount} منتج`}
        actions={
          <Button
            onClick={create}
            disabled={!canEdit}
            className="gap-2 bg-[#157a7d] text-white hover:bg-[#0f5e61]"
          >
            <Plus className="h-4 w-4" />
            إضافة منتج جديد
          </Button>
        }
      />

      {/* بطاقات KPI الأربعة بأسلوب إيهاب ستور */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="إجمالي المنتجات" value={totalCount} icon={Package} tone="default" />
        <StatCard label="المعروضة للعملاء" value={activeCount} icon={CheckCircle2} tone="primary" />
        <StatCard label="المخفية من المتجر" value={hiddenCount} icon={EyeOff} tone="warning" />
        <StatCard label="نفد المخزون" value={outOfStockCount} icon={AlertTriangle} tone="danger" />
      </div>

      {/* شريط الفلترة والبحث المتقدم */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="ابحث باسم المنتج أو الباركود (SKU)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${adminInput} pr-9`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`${adminInput} w-auto`}
            >
              <option value="all">كل الأقسام</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 border-t border-border/60 pt-3">
          <ScrollRow>
            {(
              [
                { id: "all", label: "كل المنتجات", count: totalCount },
                { id: "active", label: "ظاهرة فقط", count: activeCount },
                { id: "hidden", label: "مخفية فقط", count: hiddenCount },
                { id: "out-of-stock", label: "نفد المخزون", count: outOfStockCount },
              ] as const
            ).map((filterItem) => (
              <button
                key={filterItem.id}
                type="button"
                onClick={() => setVisibilityFilter(filterItem.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  visibilityFilter === filterItem.id
                    ? "bg-[#157a7d] text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                <span>{filterItem.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    visibilityFilter === filterItem.id ? "bg-white/20 text-white" : "bg-background/80"
                  }`}
                >
                  {filterItem.count}
                </span>
              </button>
            ))}
          </ScrollRow>
        </div>
      </div>

      {/* نافذة تعديل / إضافة المنتج المنبثقة بأسلوب المودال */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
              <h2 className="text-base font-extrabold text-foreground">
                {allProducts.some((x) => x.id === draft.id) ? "تعديل بيانات المنتج" : "إضافة منتج جديد"}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setDraft(null)} className="rounded-xl">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* أزرار التبويبات الأربعة */}
            <div className="no-scrollbar -mx-2 mb-6 flex gap-1.5 overflow-x-auto px-2 pb-1">
              {EDITOR_TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      active ? "bg-[#157a7d] text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={save} className="space-y-4">
              {/* التبويب 1: البيانات الأساسية */}
              {tab === "basic" && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">اسم المنتج *</label>
                    <input
                      type="text"
                      className={adminInput}
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">القسم الرئيسي *</label>
                      <select
                        className={adminInput}
                        value={draft.category}
                        onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                        required
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">الباركود / الرمز (SKU)</label>
                      <input
                        type="text"
                        className={adminInput}
                        value={draft.sku ?? ""}
                        onChange={(e) => setDraft({ ...draft, sku: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">وصف المنتج</label>
                    <textarea
                      rows={3}
                      className={adminInput}
                      value={draft.description ?? ""}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">المكونات والتركيبة</label>
                      <textarea
                        rows={2}
                        className={adminInput}
                        value={draft.ingredients ?? ""}
                        onChange={(e) => setDraft({ ...draft, ingredients: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">طريقة الاستخدام</label>
                      <textarea
                        rows={2}
                        className={adminInput}
                        value={draft.usageInstructions ?? ""}
                        onChange={(e) => setDraft({ ...draft, usageInstructions: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* التبويب 2: الأسعار والمخزون */}
              {tab === "pricing" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-muted/40 p-3 text-xs">
                    <span className="font-bold text-muted-foreground">عملة إدخال السعر:</span>
                    <select
                      value={inputCurrency}
                      onChange={(e) => setInputCurrency(e.target.value)}
                      className="rounded-lg border border-border bg-background px-2 py-1 text-xs font-bold"
                    >
                      {currencies.items
                        .filter((c) => c.enabled)
                        .map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label} ({c.code})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">
                        سعر البيع الأساسي ({currencyLabel}) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className={adminInput}
                        value={editorAmount(draft.price, rate)}
                        onChange={(e) =>
                          setDraft({ ...draft, price: accountingAmount(parseFloat(e.target.value) || 0, rate) })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">
                        سعر الخصم / السعر القديم ({currencyLabel})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className={adminInput}
                        value={draft.originalPrice ? editorAmount(draft.originalPrice, rate) : ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            originalPrice: e.target.value
                              ? accountingAmount(parseFloat(e.target.value) || 0, rate)
                              : undefined,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-muted-foreground">الكمية في المخزون *</label>
                      <input
                        type="number"
                        className={adminInput}
                        value={draft.stock ?? 0}
                        onChange={(e) => setDraft({ ...draft, stock: parseInt(e.target.value) || 0 })}
                        required
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-foreground">
                        <input
                          type="checkbox"
                          checked={draft.inStock}
                          onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
                          className="h-4 w-4 rounded text-[#157a7d]"
                        />
                        <span>متوفر للشراء فوراً</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* التبويب 3: معرض الصور */}
              {tab === "images" && (
                <div className="space-y-3">
                  <ImageUploader
                    label="صور المنتج (الصورة الأولى تعتبر الأساسية)"
                    folder="products"
                    value={draft.images}
                    onChange={(images) => setDraft({ ...draft, images, image: images[0] ?? "" })}
                  />
                </div>
              )}

              {/* التبويب 4: الألوان والمقاسات */}
              {tab === "options" && (
                <div className="space-y-3">
                  <VariantsEditor
                    inputRate={rate}
                    currencyLabel={currencyLabel}
                    value={draft.variants ?? []}
                    onChange={(variants) => setDraft({ ...draft, variants })}
                  />
                </div>
              )}

              {/* أزرار الحفظ والإلغاء */}
              <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
                <Button variant="outline" type="button" onClick={() => setDraft(null)} className="rounded-xl">
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={busy || !canEdit}
                  className="gap-2 rounded-xl bg-[#157a7d] text-white hover:bg-[#0f5e61]"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ التعديلات</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* قائمة شبكة بطاقات المنتجات المحدثة */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((p) => {
          const isItemActive = p.isActive ?? true;
          const isOut = (p.stock ?? 0) <= 0;

          return (
            <div
              key={p.id}
              className={`flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:shadow-md ${
                !isItemActive ? "opacity-75" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-muted text-[10px] text-muted-foreground">
                    بدون صورة
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {isItemActive ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        ظاهر
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
                        <EyeOff className="h-3 w-3" />
                        مخفي
                      </span>
                    )}

                    {isOut && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#6e2246]/10 px-2 py-0.5 text-[11px] font-bold text-[#6e2246]">
                        نفدت الكمية
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1 truncate text-sm font-bold text-foreground" title={p.name}>
                    {p.name}
                  </h3>

                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xs font-extrabold text-[#6e2246]">{price(p.price)}</span>
                    <span className="text-[11px] text-muted-foreground">· المخزون: {p.stock ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* أزرار الإجراءات السريعة في أسفل كل بطاقة */}
              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                <Button
                  variant={isItemActive ? "outline" : "shop"}
                  size="sm"
                  onClick={() => handleToggleVisibility(p)}
                  disabled={!canEdit || togglingId === p.id}
                  className="gap-1.5 rounded-xl text-xs"
                >
                  {isItemActive ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                      إخفاء
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      إظهار
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-xl"
                    onClick={() => open(p)}
                    disabled={!canEdit}
                    title="تعديل المنتج"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-xl text-destructive hover:bg-destructive/10"
                    onClick={() => remove(p.id)}
                    disabled={!canEdit}
                    title="إخفاء المنتج"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <EmptyState
          icon={Package}
          title="لا توجد منتجات مطابقة للبحث"
          hint="جرّب تغيير كلمات البحث أو إلغاء تحديد خيارات التصفية الحالية."
        />
      )}
    </section>
  );
}
