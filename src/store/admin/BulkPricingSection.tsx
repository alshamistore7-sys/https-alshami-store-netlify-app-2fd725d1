import { useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import { useAdminEdit } from "./AccessContext";
import { accountingAmount, editorAmount } from "./product-pricing";
import { BULK_LIMIT, BULK_PAGE_SIZE, PRICE_FIELDS, adjustSalePrice, pricePatch, priceValues, savePriceDrafts, validatePrices, type PriceDraft, type PriceField } from "./bulk-pricing";
import { updateProductPrices } from "./bulk-pricing-db";

const LABELS = { price: "سعر البيع", cost_price: "سعر الشراء", old_price: "السعر قبل الخصم" };

export function BulkPricingSection() {
  const { products, currencies, currency, price, showToast } = useShop();
  const canEdit = useAdminEdit();
  const client = useQueryClient();
  const route = getRouteApi("/admin");
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const [inputCurrency, setInputCurrency] = useState(currency);
  const selectedCurrency = currencies.items.find((item) => item.code === inputCurrency && item.enabled);
  const rate = selectedCurrency?.rate ?? 1;
  const label = selectedCurrency?.label ?? "ريال سعودي";
  const [drafts, setDrafts] = useState<Record<string, PriceDraft>>({});
  const [percent, setPercent] = useState("5");
  const [preview, setPreview] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const filtered = products.filter((product) => [product.name, product.sku, product.barcode].some((value) => value?.toLocaleLowerCase().includes((search.q ?? "").trim().toLocaleLowerCase())));
  const pages = Math.max(1, Math.ceil(filtered.length / BULK_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.isFinite(search.page) ? Math.floor(search.page ?? 1) : 1));
  const visible = filtered.slice((page - 1) * BULK_PAGE_SIZE, page * BULK_PAGE_SIZE);
  const changed = Object.values(drafts).filter((draft) => Object.keys(pricePatch(draft)).length > 0);
  const invalid = changed.some((draft) => validatePrices(draft.values));
  const mutation = useMutation({
    mutationFn: (entries: PriceDraft[]) => savePriceDrafts(entries, updateProductPrices),
    onSuccess: (results) => {
      const saved = new Set(results.filter((result) => result.ok).map((result) => result.id));
      setDrafts((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => !saved.has(id))));
      setMessages(Object.fromEntries(results.filter((result) => !result.ok).map((result) => [result.id, result.message])));
      setPreview(false);
      showToast(`حُفظ ${saved.size} منتج، وتعذر حفظ ${results.length - saved.size}. التعديلات غير المحفوظة ما زالت ظاهرة.`);
    },
    onError: () => showToast("تعذر الحفظ؛ التعديلات ما زالت ظاهرة للمراجعة"),
    onSettled: () => { void client.invalidateQueries({ queryKey: ["products"] }); },
  });
  const locked = mutation.isPending || refreshing;
  function select(id: string, checked: boolean) {
    if (!canEdit || locked) return;
    setPreview(false);
    setDrafts((previous) => {
      const next = { ...previous };
      if (!checked) delete next[id];
      else {
        const product = products.find((item) => item.id === id);
        if (product && Object.keys(next).length < BULK_LIMIT) next[id] = { original: product, values: priceValues(product) };
      }
      return next;
    });
  }
  function edit(id: string, field: PriceField, text: string) {
    setPreview(false);
    const value = text === "" ? (field === "old_price" ? null : NaN) : accountingAmount(text, rate);
    setDrafts((previous) => {
      const draft = previous[id];
      if (!draft) return previous;
      return { ...previous, [id]: { ...draft, values: { ...draft.values, [field]: value } } };
    });
  }
  async function refresh() {
    if (Object.keys(drafts).length && !window.confirm("سيتم تجاهل المسودات غير المحفوظة وجلب الأسعار الحالية. هل تريد المتابعة؟")) return;
    setRefreshing(true);
    try {
      await client.refetchQueries({ queryKey: ["products"], type: "active" }, { throwOnError: true });
      setDrafts({}); setMessages({}); setPreview(false);
    } catch { showToast("تعذر التحديث؛ لم نحذف مسوداتك"); }
    finally { setRefreshing(false); }
  }
  return <section aria-label="التعديل الجماعي للأسعار" className="space-y-5">
    <p className="text-sm text-muted-foreground">تعديل أسعار المنتجات النشطة فقط، حتى 50 منتجاً في المرة. لا يغير الكميات أو أسعار الخيارات أو الأوصاف أو الطلبات السابقة. لا يتم الحفظ إلا بعد المعاينة والتأكيد.</p>
    {!canEdit && <p role="status">العرض فقط؛ لا تملك صلاحية تعديل المنتجات.</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-2 text-sm">بحث التعديل الجماعي<input className="input-shop w-full" value={search.q ?? ""} onChange={(event) => { const q = event.target.value; void navigate({ search: (previous) => ({ ...previous, q, page: 1 }) }); }} /></label>
      <label className="space-y-2 text-sm">عملة إدخال الأسعار<select className="input-shop w-full" value={selectedCurrency?.code ?? "SAR"} disabled={locked} onChange={(event) => setInputCurrency(event.target.value)}>{currencies.items.filter((item) => item.enabled).map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select></label>
    </div>
    <p className="text-sm text-muted-foreground">سعر الصرف: {rate} لكل ريال سعودي. تغيير العملة لا يغيّر الأسعار المحفوظة. المسودات مؤقتة وتُفقد عند تحديث الصفحة أو مغادرة القسم.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm">نسبة تغيير سعر البيع (%)<input type="number" min="-100" step="any" className="input-shop w-full" value={percent} disabled={!canEdit || locked} onChange={(event) => setPercent(event.target.value)} /></label>
      <Button variant="outline" disabled={!canEdit || locked || !Object.keys(drafts).length || percent === "" || !Number.isFinite(Number(percent)) || Number(percent) < -100} onClick={() => { setDrafts((previous) => Object.fromEntries(Object.entries(previous).map(([id, draft]) => [id, adjustSalePrice(draft, Number(percent))]))); setPreview(false); }}>تطبيق النسبة على المحدد</Button>
      <Button variant="outline" disabled={locked} onClick={() => { void refresh(); }}>تحديث المنتجات</Button>
      <Button variant="outline" disabled={locked || !Object.keys(drafts).length} onClick={() => { if (window.confirm("تجاهل جميع التعديلات غير المحفوظة؟")) { setDrafts({}); setMessages({}); setPreview(false); } }}>تجاهل التعديلات</Button>
    </div>
    <p role="status">النتائج: {filtered.length} — الصفحة {page} من {pages} — المحدد: {Object.keys(drafts).length} — المعدّل: {changed.length}</p>
    <ul aria-label="منتجات التعديل الجماعي" className="space-y-3">{visible.map((product) => {
      const draft = drafts[product.id];
      const values = draft?.values ?? priceValues(product);
      return <li key={product.id} className="min-w-0 rounded-xl border border-border bg-card p-4">
        <label className="flex items-start gap-3 font-bold"><input type="checkbox" aria-label={`تحديد ${product.name}`} checked={!!draft} disabled={!canEdit || locked || (!draft && Object.keys(drafts).length >= BULK_LIMIT)} onChange={(event) => select(product.id, event.target.checked)} /><span className="min-w-0 break-words">{product.name}</span></label>
        <p className="my-2 break-words text-sm text-muted-foreground">SKU: {product.sku || "غير مسجل"} — كمية المنتج: {product.stock ?? 0} (قراءة فقط)</p>
        <div className="grid gap-3 md:grid-cols-3">{PRICE_FIELDS.map((field) => {
          const value = values[field];
          return <label key={field} className="min-w-0 text-sm">{LABELS[field]} ({label})<input aria-label={`${LABELS[field]} ${product.name}`} type="number" min="0" step="any" className="input-shop w-full" disabled={!canEdit || locked || !draft} value={value === null || !Number.isFinite(value) ? "" : editorAmount(value, rate)} onChange={(event) => edit(product.id, field, event.target.value)} /></label>;
        })}</div>
        {draft && validatePrices(draft.values) && <p role="alert" className="mt-2 text-sm text-destructive">{validatePrices(draft.values)}</p>}
        {messages[product.id] && <p role="alert" className="mt-2 text-sm text-destructive">{messages[product.id]}</p>}
      </li>;
    })}</ul>
    {!filtered.length && <p>لا توجد منتجات مطابقة.</p>}
    <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={page <= 1 || locked} onClick={() => { void navigate({ search: (previous) => ({ ...previous, page: page - 1 }) }); }}>الصفحة السابقة</Button><Button variant="outline" disabled={page >= pages || locked} onClick={() => { void navigate({ search: (previous) => ({ ...previous, page: page + 1 }) }); }}>الصفحة التالية</Button><Button variant="shop" disabled={!canEdit || locked || !changed.length || invalid} onClick={() => setPreview(true)}>معاينة التعديلات</Button></div>
    {preview && <div aria-label="معاينة الأسعار" className="space-y-3 rounded-xl border border-border bg-card p-4"><h2 className="font-bold">مراجعة قبل الحفظ ({changed.length} منتج)</h2><p className="text-sm">يُحفظ كل منتج مستقلاً؛ عند تعذر بعض المنتجات تبقى تعديلاتُها للمراجعة. لا نكتب فوق سعر تغير منذ فتح المحرر.</p><ul className="space-y-3">{changed.map((draft) => <li key={draft.original.id} className="break-words"><strong>{draft.original.name}</strong>{PRICE_FIELDS.filter((field) => field in pricePatch(draft)).map((field) => <p key={field} className="text-sm">{LABELS[field]}: {priceValues(draft.original)[field] === null ? "بدون" : price(priceValues(draft.original)[field] ?? 0)} ← {draft.values[field] === null ? "بدون" : price(draft.values[field] ?? 0)}</p>)}</li>)}</ul><Button variant="shop" disabled={!canEdit || locked || invalid || !changed.length} onClick={() => { if (canEdit && !locked) mutation.mutate(changed); }}>{mutation.isPending ? "جارٍ حفظ الأسعار..." : "تأكيد حفظ الأسعار"}</Button></div>}
    {!!Object.keys(messages).length && <p role="alert">بعض المنتجات لم تُحفظ. راجع الرسائل بجانبها، أو حدّث المنتجات لإعادة المراجعة.</p>}
  </section>;
}
