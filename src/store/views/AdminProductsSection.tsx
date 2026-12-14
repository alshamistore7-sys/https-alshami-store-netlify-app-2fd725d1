import { ImageUploader } from "@/store/components/ImageUploader";
import { VariantsEditor } from "@/store/admin/VariantsEditor";
import { useState } from "react";
import { Pencil, Plus, Trash2, Save, X, FileText, Coins, ImageIcon, Palette, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import type { Product } from "@/store/types";
import { useAdminEdit } from "@/store/admin/AccessContext";
import { accountingAmount, editorAmount } from "@/store/admin/product-pricing";

type EditorTab = "basic" | "pricing" | "images" | "options";
const EDITOR_TABS: { id: EditorTab; label: string; icon: typeof FileText }[] = [
  { id: "basic", label: "البيانات الأساسية", icon: FileText },
  { id: "pricing", label: "الأسعار والمخزون", icon: Coins },
  { id: "images", label: "الصور العامة", icon: ImageIcon },
  { id: "options", label: "الألوان والمقاسات", icon: Palette },
];

type VisibilityFilter = "all" | "active" | "hidden";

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
    catalog,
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
  const [inputCurrency, setInputCurrency] = useState(currency);
  const selectedCurrency = currencies.items.find((c) => c.code === inputCurrency && c.enabled);
  const rate = selectedCurrency?.rate ?? 1;
  const currencyLabel = selectedCurrency?.label ?? "ريال سعودي";

  const open = (p: Product) => {
    setTab("basic");
    setDraft({ ...p, isActive: p.isActive ?? true });
  };

  const create = () =>
    open({
      id: crypto.randomUUID(),
      name: "",
      brand: profile.name,
      category: categories[0]?.id ?? "",
      price: 0,
      costPrice: 0,
      stock: 99,
      rating: 5,
      reviewsCount: 0,
      image: "",
      images: [],
      description: "",
      notes: [],
      size: "",
      inStock: true,
      isActive: true,
      variants: [],
    });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !canEdit || busy) return;
    if (!draft.name.trim() || !draft.category) {
      setTab("basic");
      showToast("أدخل اسم المنتج واختر القسم");
      return;
    }
    setBusy(true);
    try {
      const ok = await upsertProduct(draft);
      showToast(ok ? "تم حفظ المنتج" : "تعذر حفظ المنتج");
      if (ok) setDraft(null);
    } catch {
      showToast("تعذر حفظ المنتج؛ بياناتك ما زالت في المحرر");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleVisibility(product: Product) {
    if (!canEdit || togglingId) return;
    const currentActive = product.isActive ?? true;
    const nextState = !currentActive;
    setTogglingId(product.id);
    try {
      const ok = await toggleProductVisibility(product.id, nextState);
      if (ok) {
        showToast(nextState ? `تم إظهار المنتج للعملاء: ${product.name}` : `تم إخفاء المنتج من العملاء: ${product.name}`);
      } else {
        showToast("تعذر تحديث حالة الظهور");
      }
    } catch {
      showToast("حدث خطأ أثناء تحديث حالة الظهور");
    } finally {
      setTogglingId(null);
    }
  }

  async function remove(id: string) {
    if (!canEdit) return;
    if (!window.confirm("تنفيذ الحذف البرمجي الأصلي لهذا المنتج؟ سيُخفى من العملاء دون حذف بياناته أو صوره أو مخزونه. يستخدم الحذف الأصلي حالة الإخفاء نفسها، ويمكن إظهاره مجدداً من قائمة المخفية.")) return;
    const ok = await deleteProduct(id);
    showToast(ok ? "تم حذف المنتج" : "تعذر الحذف");
  }

  const activeCount = allProducts.filter((p) => (p.isActive ?? true)).length;
  const hiddenCount = allProducts.filter((p) => !(p.isActive ?? true)).length;

  const filteredProducts = allProducts.filter((p) => {
    const matchesSearch = p.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) ||
      (p.sku && p.sku.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
    if (!matchesSearch) return false;

    const isActive = p.isActive ?? true;
    if (visibilityFilter === "active") return isActive;
    if (visibilityFilter === "hidden") return !isActive;
    return true;
  });

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="shop" size="unstyled" onClick={create} disabled={!canEdit}>
            <Plus />
            منتج جديد
          </Button>
          <input
            aria-label="البحث في المنتجات"
            className="input-shop max-w-sm"
            placeholder="ابحث بالاسم أو الرمز..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* فلاتر حالة الظهور داخل لوحة التحكم فقط */}
        <div className="flex items-center gap-1.5 rounded-xl border bg-secondary/30 p-1 text-xs">
          <button
            type="button"
            onClick={() => setVisibilityFilter("all")}
            className={`rounded-lg px-2.5 py-1 font-bold transition ${visibilityFilter === "all" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            الكل ({allProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter("active")}
            className={`rounded-lg px-2.5 py-1 font-bold transition ${visibilityFilter === "active" ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            الظاهرة فقط ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter("hidden")}
            className={`rounded-lg px-2.5 py-1 font-bold transition ${visibilityFilter === "hidden" ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            المخفية فقط ({hiddenCount})
          </button>
        </div>
      </div>

      <p className="mb-4 text-xs text-muted-foreground">
        إخفاء/إظهار يغيّر ظهور المنتج للعملاء فقط. زر السلة ينفّذ الحذف البرمجي الأصلي بعد التأكيد، دون حذف البيانات أو الصور أو المخزون. كلاهما يستخدم حالة الإخفاء نفسها؛ لذلك تظهر المنتجات المحذوفة برمجياً ضمن المخفية ويمكن إظهارها مجدداً.
      </p>

      {draft && (
        <form className="admin-editor" onSubmit={save}>
          <div className="col-span-full min-w-0 border-b pb-3">
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">
                {allProducts.some((p) => p.id === draft.id) ? `تعديل منتج: ${draft.name || "بدون اسم"}` : "إضافة منتج جديد"}
              </h2>
              <p className="text-xs text-muted-foreground text-pretty">البيانات الأساسية، الأسعار والمخزون، الصور، والألوان والمقاسات</p>
            </div>
          </div>
          <div role="tablist" aria-label="أقسام بيانات المنتج" className="col-span-full flex min-w-0 flex-wrap gap-1 rounded-2xl border bg-secondary/40 p-1">
            {EDITOR_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${tab === t.id ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <t.icon className="h-3.5 w-3.5" /> {t.label}
                {t.id === "images" ? ` (${draft.images.length})` : t.id === "options" ? ` (${draft.variants?.length ?? 0})` : ""}
              </button>
            ))}
          </div>

          <div role="tabpanel" className={tab === "basic" ? "col-span-full grid min-w-0 gap-4 sm:grid-cols-2" : "hidden"}>
            <label>
              اسم المنتج
              <input
                className="input-shop"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              العلامة التجارية
              <input
                className="input-shop"
                value={draft.brand}
                onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
              />
            </label>
            <label>
              القسم
              <select
                className="input-shop"
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as Product["category"] })
                }
              >
                <option value="">اختر القسم</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              القسم الفرعي
              <select
                className="input-shop"
                value={draft.subcategoryId ?? ""}
                onChange={(e) => setDraft({ ...draft, subcategoryId: e.target.value || undefined })}
              >
                <option value="">بدون قسم فرعي</option>
                {catalog.categories
                  .filter((c) => c.parent_id === draft.category || c.id === draft.subcategoryId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
              </select>
            </label>
            <label>
              الماركة المسجلة
              <select
                className="input-shop"
                value={draft.brandId ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    brandId: e.target.value || undefined,
                    brand: catalog.brands.find((b) => b.id === e.target.value)?.name ?? draft.brand,
                  })
                }
              >
                <option value="">بدون ماركة مسجلة</option>
                {catalog.brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>
            <label>
              رمز المنتج
              <input
                className="input-shop"
                value={draft.sku ?? ""}
                onChange={(e) => setDraft({ ...draft, sku: e.target.value })}
              />
            </label>
            <label>
              الباركود
              <input
                className="input-shop"
                dir="ltr"
                value={draft.barcode ?? ""}
                onChange={(e) => setDraft({ ...draft, barcode: e.target.value })}
              />
            </label>
            <label>
              الحجم
              <input
                className="input-shop"
                value={draft.size}
                onChange={(e) => setDraft({ ...draft, size: e.target.value })}
              />
            </label>
            <label className="col-span-full">
              الوصف
              <textarea
                className="input-shop"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </label>
            <label className="col-span-full">
              المكونات
              <textarea
                className="input-shop"
                value={draft.ingredients ?? ""}
                onChange={(e) => setDraft({ ...draft, ingredients: e.target.value })}
              />
            </label>
            <label className="col-span-full">
              طريقة الاستخدام
              <textarea
                className="input-shop"
                value={draft.usage ?? ""}
                onChange={(e) => setDraft({ ...draft, usage: e.target.value })}
              />
            </label>
            <label className="col-span-full">
              المميزات (فاصلة بين كل ميزة)
              <input
                className="input-shop"
                value={draft.notes.join("،")}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value.split("،") })}
              />
            </label>
          </div>

          <div role="tabpanel" className={tab === "pricing" ? "col-span-full grid min-w-0 gap-4 sm:grid-cols-2" : "hidden"}>
            <label>
              عملة إدخال الأسعار
              <select className="input-shop" value={selectedCurrency?.code ?? "SAR"} onChange={(e) => setInputCurrency(e.target.value)}>
                {currencies.items.filter((c) => c.enabled).map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </label>
            <p className="col-span-full text-sm text-muted-foreground">
              تُعرض أسعار البيع والشراء والخيارات بالعملة المختارة وتُحفظ بالريال السعودي. تغيير العملة لا يغيّر السعر المحفوظ. سعر الصرف: {rate} لكل ريال سعودي.
            </p>
            <label>
              سعر البيع ({currencyLabel})
              <input
                type="number"
                min="0"
                step="any"
                className="input-shop"
                value={editorAmount(draft.price, rate)}
                onChange={(e) => setDraft({ ...draft, price: accountingAmount(e.target.value, rate) })}
              />
            </label>
            <label>
              سعر الشراء ({currencyLabel})
              <input
                type="number"
                min="0"
                step="any"
                className="input-shop"
                value={editorAmount(draft.costPrice ?? 0, rate)}
                onChange={(e) => setDraft({ ...draft, costPrice: accountingAmount(e.target.value, rate) })}
              />
            </label>
            <label>
              السعر قبل الخصم ({currencyLabel})
              <input
                type="number"
                min="0"
                step="any"
                className="input-shop"
                value={draft.oldPrice == null ? "" : editorAmount(draft.oldPrice, rate)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    oldPrice: e.target.value ? accountingAmount(e.target.value, rate) : undefined,
                  })
                }
              />
            </label>
            <label>
              الكمية
              <input
                type="number"
                min="0"
                className="input-shop"
                value={draft.stock ?? 0}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    stock: Number(e.target.value),
                    inStock: Number(e.target.value) > 0,
                  })
                }
              />
            </label>
            {(draft.costPrice ?? 0) > 0 && (() => {
              const sale = draft.price;
              const profit = sale - (draft.costPrice ?? 0);
              return (
                <div className="col-span-full rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
                  <span className="font-bold">المؤشر المالي للقطعة: </span>
                  سعر البيع {price(sale)} − سعر الشراء {price(draft.costPrice ?? 0)} ={" "}
                  <strong>صافي الربح {price(profit)}</strong>
                  {sale > 0 && <span className="ms-2 rounded-md bg-emerald-500/20 px-2 py-0.5 font-bold">هامش {Math.round((profit / sale) * 100)}%</span>}
                </div>
              );
            })()}
            <div className="col-span-full rounded-2xl border bg-secondary/20 p-4">
              <p className="mb-3 text-xs font-bold">حالة العرض والترويج</p>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-primary">
                  <input
                    type="checkbox"
                    checked={draft.isActive ?? true}
                    onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                  />{" "}
                  ظاهر في واجهة المتجر للعملاء
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={draft.isNew ?? false}
                    onChange={(e) => setDraft({ ...draft, isNew: e.target.checked })}
                  />{" "}
                  جديد
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={draft.isBestSeller ?? false}
                    onChange={(e) => setDraft({ ...draft, isBestSeller: e.target.checked })}
                  />{" "}
                  الأكثر مبيعاً
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={draft.isFeatured ?? false}
                    onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                  />{" "}
                  مميز
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={draft.inStock}
                    onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
                  />{" "}
                  متوفر
                </label>
              </div>
            </div>
          </div>

          <div role="tabpanel" className={tab === "images" ? "col-span-full grid min-w-0 gap-4" : "hidden"}>
            <ImageUploader
              label="صور المنتج (الأولى هي الرئيسية)"
              folder="products"
              value={draft.images}
              onChange={(images) => setDraft({ ...draft, images, image: images[0] ?? "" })}
            />
          </div>

          <div role="tabpanel" className={tab === "options" ? "col-span-full grid min-w-0 gap-4" : "hidden"}>
            <VariantsEditor
              inputRate={rate}
              currencyLabel={currencyLabel}
              value={draft.variants ?? []}
              onChange={(variants) => setDraft({ ...draft, variants })}
            />
          </div>

          <div className="flex gap-3">
            <Button variant="shop" size="unstyled" disabled={busy || !canEdit}>
              <Save />
              حفظ المنتج
            </Button>
            <Button variant="outline" type="button" onClick={() => setDraft(null)}>
              <X />
              إلغاء
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y border-y">
        {filteredProducts.map((p) => {
          const isItemActive = p.isActive ?? true;
          return (
            <div
              key={p.id}
              className={`flex flex-wrap items-center gap-4 py-4 transition ${!isItemActive ? "bg-muted/30 opacity-75" : ""}`}
            >
              {p.image ? (
                <img src={p.image} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-secondary text-xs text-muted-foreground">
                  بدون صورة
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold">{p.name}</h3>
                  {isItemActive ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      ظاهر للعملاء
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <EyeOff className="h-3 w-3" />
                      مخفي من المتجر
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {price(p.price)} · الكمية: {p.stock ?? 0} {p.sku ? `· الرمز: ${p.sku}` : ""}
                </p>
              </div>

              {/* زر الإخفاء / الإظهار المباشر بنقرة واحدة داخل لوحة التحكم فقط */}
              <Button
                variant={isItemActive ? "outline" : "shop"}
                size="sm"
                onClick={() => handleToggleVisibility(p)}
                disabled={!canEdit || togglingId === p.id}
                title={isItemActive ? "إخفاء المنتج من واجهة العملاء" : "إظهار المنتج في واجهة العملاء"}
                className="gap-1.5 text-xs"
              >
                {isItemActive ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    إخفاء
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    إظهار
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                title="تعديل"
                aria-label={"تعديل " + p.name}
                onClick={() => open(p)}
                disabled={!canEdit}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="الحذف البرمجي الأصلي (دون حذف البيانات)"
                aria-label={"حذف " + p.name}
                onClick={() => remove(p.id)}
                disabled={!canEdit}
              >
                <Trash2 />
              </Button>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            لا توجد منتجات مطابقة لخيارات البحث أو التصفية الحالية.
          </div>
        )}
      </div>
    </section>
  );
}
