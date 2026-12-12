import { getRouteApi } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import { filterInventory, INVENTORY_PAGE_SIZE, inventoryCsv, inventoryQuantity, inventoryStatus, inventorySummary, safeStockFilter } from "./inventory";

const STATUS_LABELS = { out: "نفد", low: "منخفض (1–5)", available: "متوفر (أكثر من 5)" };

export function InventorySection() {
  const { products, price, showToast } = useShop();
  const client = useQueryClient();
  const route = getRouteApi("/admin");
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const [refreshing, setRefreshing] = useState(false);
  const summary = inventorySummary(products);
  const filtered = filterInventory(products, search.q ?? "", safeStockFilter(search.stock));
  const pages = Math.max(1, Math.ceil(filtered.length / INVENTORY_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.isFinite(search.page) ? Math.floor(search.page ?? 1) : 1));
  const visible = filtered.slice((page - 1) * INVENTORY_PAGE_SIZE, page * INVENTORY_PAGE_SIZE);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await client.refetchQueries({ queryKey: ["products"], type: "active" }, { throwOnError: true });
    } catch {
      showToast("تعذر تحديث المخزون؛ البيانات السابقة ما زالت ظاهرة");
    } finally {
      setRefreshing(false);
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([inventoryCsv(filtered)], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "alshami-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="تقرير المخزون" className="space-y-5">
      <p className="text-sm text-muted-foreground">متابعة المنتجات النشطة فقط. كميات الخيارات مستقلة ولا تُجمع مع كمية المنتج. القيمة تقديرية بسعر بيع المنتج، وليست ربحاً أو قيمة محاسبية.</p>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[["إجمالي قطع المنتجات", summary.units], ["منتجات متوفرة", summary.available], ["مخزون منخفض (1–5)", summary.low], ["منتجات نفدت", summary.out]].map(([label, count]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{count}</p></div>
        ))}
      </div>
      <p>قيمة كميات المنتجات بسعر البيع: <strong>{price(summary.saleValue)}</strong></p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-2 text-sm"><span>بحث المخزون</span><input className="input-shop w-full" placeholder="اسم المنتج أو SKU أو الباركود" value={search.q ?? ""} onChange={(event) => { const q = event.target.value; void navigate({ search: (previous) => ({ ...previous, q, page: 1 }) }); }} /></label>
        <label className="space-y-2 text-sm"><span>حالة الكمية</span><select className="input-shop w-full" value={safeStockFilter(search.stock)} onChange={(event) => { const stock = event.target.value; void navigate({ search: (previous) => ({ ...previous, stock, page: 1 }) }); }}><option value="all">كل الكميات</option><option value="low">منخفض (1–5)</option><option value="out">نفد</option><option value="available">متوفر (أكثر من 5)</option></select></label>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" disabled={refreshing} onClick={() => { void refresh(); }}>{refreshing ? "جارٍ تحديث المخزون..." : "تحديث المخزون"}</Button>
        <Button variant="outline" disabled={!filtered.length} onClick={download}>تصدير النتائج CSV</Button>
        <Button variant="outline" onClick={() => { void navigate({ search: { section: "products" } }); }}>فتح محرر المنتجات</Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">النتائج: {filtered.length} منتج — الصفحة {page} من {pages}</p>
      <ul aria-label="منتجات المخزون" className="space-y-3">
        {visible.map((product) => (
          <li key={product.id} className="min-w-0 rounded-xl border border-border bg-card p-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0"><h2 className="break-words font-bold">{product.name}</h2><p className="mt-1 break-words text-sm text-muted-foreground">SKU: {product.sku || "غير مسجل"} — الباركود: {product.barcode || "غير مسجل"}</p><p className="mt-1 text-sm">سعر البيع: {price(product.price)}</p></div>
              <div className="space-y-1 text-sm"><p>كمية المنتج: <strong>{inventoryQuantity(product.stock)}</strong></p><p>{STATUS_LABELS[inventoryStatus(product.stock)]}</p><p>إتاحة البيع: {product.inStock ? "متاح" : "غير متاح"}</p></div>
            </div>
            {!!product.variants?.length && <details className="mt-3 border-t border-border pt-3"><summary className="cursor-pointer text-sm font-semibold">مخزون الخيارات ({product.variants.length})</summary><ul className="mt-3 space-y-2">{product.variants.map((variant) => <li key={variant.id} className="break-words text-sm">{variant.type === "size" ? "مقاس" : "لون"}: {variant.label} — الكمية: {inventoryQuantity(variant.stock)} — {STATUS_LABELS[inventoryStatus(variant.stock)]} — إتاحة الخيار: {variant.available ? "متاح" : "غير متاح"}</li>)}</ul></details>}
          </li>
        ))}
      </ul>
      {!filtered.length && <p>لا توجد منتجات مطابقة للبحث وحالة الكمية.</p>}
      <div className="flex gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => { void navigate({ search: (previous) => ({ ...previous, page: page - 1 }) }); }}>الصفحة السابقة</Button><Button variant="outline" disabled={page >= pages} onClick={() => { void navigate({ search: (previous) => ({ ...previous, page: page + 1 }) }); }}>الصفحة التالية</Button></div>
      <p className="text-sm text-muted-foreground">التقرير لا يغير الكميات. التعديل من محرر المنتجات حسب الصلاحيات الحالية؛ ملف CSV يشمل كل نتائج البحث وخياراتها بالريال السعودي.</p>
    </section>
  );
}