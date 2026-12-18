import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, ArrowLeft, LoaderCircle, ShoppingBasket, Package, X, Wallet, ShieldCheck } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Link } from "@/store/components/Link";
import { useShop } from "@/store/context/ShopContext";
import { ProductOptionsDialog } from "@/store/components/ProductOptionsDialog";
import { recommendProducts } from "@/lib/advisor.functions";
import { advisorInput } from "@/lib/advisor";
import type { Product } from "@/store/types";

export function ShoppingAdvisor({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [needs, setNeeds] = useState("");
  const [budget, setBudget] = useState("");
  const [validation, setValidation] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const { currency, currencies, price } = useShop();
  const call = useServerFn(recommendProducts);
  const mutation = useMutation({ mutationFn: call, retry: false });
  const currentCurrency = currencies.items.find((c) => c.code === currency);
  const result = mutation.data?.currency === currency ? mutation.data : undefined;
  useEffect(() => { setBudget(""); setValidation(""); }, [currency]);

  return <>
    <button type="button" onClick={() => setOpen(true)} className="my-4 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-primary/20 bg-accent p-4 text-right transition-colors hover:border-primary" aria-label="افتح مستشار التسوق الذكي">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Sparkles size={22} /></span>
      <span className="min-w-0"><span className="block text-sm font-extrabold text-secondary">محتار إيش تختار؟</span><span className="mt-1 block text-xs leading-6 text-muted-foreground">صف احتياجك وميزانيتك، ومستشارك الذكي يساعدك</span></span>
      <ArrowLeft size={18} className="shrink-0 text-primary" />
    </button>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" dir="rtl" className="inset-x-0 mx-auto flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-3xl border-border bg-background p-0 [&>button]:hidden">
        <div className="shrink-0 border-b border-border px-5 pt-4 pb-4">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><SheetTitle className="flex items-center gap-2 text-right text-xl font-extrabold text-secondary"><Sparkles size={22} className="shrink-0 text-primary" />مستشار التسوق الذكي</SheetTitle>
              <SheetDescription className="mt-2 text-right leading-6">اختيارات من منتجات المتجر، على قدر احتياجك وميزانيتك.</SheetDescription></div>
            <SheetClose asChild><Button variant="ghost" size="icon" aria-label="إغلاق المستشار" className="shrink-0"><X size={20} /></Button></SheetClose>
          </div>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-8">
          <form onSubmit={(event) => {
            event.preventDefault();
            const parsed = advisorInput.safeParse({ needs, currency, budget: budget.trim() ? Number(budget) : null });
            if (!parsed.success) { setValidation("اكتب وصفاً واضحاً (5–800 حرف) وميزانية أكبر من صفر، أو اترك الميزانية فارغة."); return; }
            setValidation(""); mutation.mutate({ data: parsed.data });
          }} className="space-y-4">
            <div><label htmlFor="advisor-needs" className="mb-2 block text-sm font-bold">ما الذي تبحث عنه؟</label>
              <textarea id="advisor-needs" value={needs} onChange={(e) => setNeeds(e.target.value)} maxLength={800} rows={3} required disabled={mutation.isPending} placeholder="مثلاً: بشرتي جافة وأبحث عن مرطب مناسب للاستخدام اليومي" className="w-full resize-y rounded-xl border border-border bg-card p-3 text-sm leading-7 outline-hidden focus:ring-2 focus:ring-primary" /></div>
            <div className="flex flex-wrap gap-2">{["ترطيب البشرة", "العناية بالشعر", "عطر للمناسبات"].map((text) => <button key={text} type="button" disabled={mutation.isPending} onClick={() => setNeeds(`أبحث عن منتجات مناسبة لـ${text}`)} className="rounded-full border border-border bg-accent px-3 py-2 text-xs font-bold text-primary disabled:opacity-50">{text}</button>)}</div>
            <div><label htmlFor="advisor-budget" className="mb-2 flex items-center gap-2 text-sm font-bold"><Wallet size={16} className="text-primary" />ميزانيتك القصوى ({currentCurrency?.label ?? currency})</label>
              <input id="advisor-budget" inputMode="decimal" type="number" min="0.01" max="1000000000" step="any" value={budget} onChange={(e) => setBudget(e.target.value)} disabled={mutation.isPending} placeholder="اختياري — بدون حد للميزانية" className="w-full rounded-xl border border-border bg-card p-3 text-sm outline-hidden focus:ring-2 focus:ring-primary" />
              <p className="mt-2 text-xs leading-6 text-muted-foreground">الميزانية لمجموع المنتجات المقترحة، بدون رسوم التوصيل.</p></div>
            <p className="flex items-start gap-2 rounded-xl bg-accent p-3 text-xs leading-6 text-muted-foreground"><ShieldCheck size={17} className="mt-1 shrink-0 text-primary" />عند طلب الاقتراح نرسل وصف احتياجك ومعلومات المنتجات إلى AI Gateway. لا تكتب معلومات شخصية. الاقتراحات للتسوق وليست استشارة طبية.</p>
            {validation && <p role="alert" className="text-sm text-secondary">{validation}</p>}
            <Button type="submit" disabled={mutation.isPending} className="h-12 w-full rounded-xl text-sm font-bold">{mutation.isPending ? <><LoaderCircle className="animate-spin" />جارٍ البحث عن منتجات تناسبك…</> : <><Sparkles />اقترح لي منتجات</>}</Button>
          </form>
          {mutation.isPending && <p role="status" className="mt-4 text-center text-xs leading-6 text-muted-foreground">نراجع الكتالوج والأسعار والمخزون. قد يستغرق الاقتراح بعض الوقت؛ لا حاجة لإعادة الضغط.</p>}
          {mutation.isError && <p role="alert" className="mt-4 rounded-xl border border-border p-4 text-sm text-secondary">تعذر الاتصال بالمستشار. احتفظنا بوصفك؛ حاول لاحقاً.</p>}
          {result && !mutation.isPending && <div className="mt-6 space-y-4" aria-live="polite">
            {result.error ? <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm text-secondary">{result.error}</p> : <>
              <h2 className="text-lg font-extrabold text-secondary">اقتراحات تناسبك</h2>
              <p className="whitespace-pre-line text-sm leading-7 text-foreground">{result.summary}</p>
              {result.items.map(({ product, reason, budgetPrice }) => <article key={product.id} className="rounded-2xl border border-border bg-card p-3">
                <div className="grid grid-cols-[76px_minmax(0,1fr)] items-start gap-3">
                  <Link to={`/product/${product.id}`} className="flex h-20 w-full items-center justify-center rounded-xl bg-accent">{product.image ? <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full rounded-xl object-contain" /> : <Package className="text-primary" />}</Link>
                  <div className="min-w-0"><Link to={`/product/${product.id}`} className="block text-sm font-bold leading-6 text-foreground">{product.name}</Link><p className="mt-1 text-xs text-muted-foreground">{product.brand}</p><p className="mt-2 font-extrabold text-secondary">{price(product.price)}</p></div>
                </div>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">{reason}</p>
                {Boolean(product.variants?.length) && <p className="mt-2 text-xs leading-6 text-primary">مع الخيارات المتوفرة: بحد أقصى {price(budgetPrice)}</p>}
                <Button variant="outline" className="mt-3 h-11 w-full rounded-xl border-primary/30 text-primary" onClick={() => setSelected(product)}><ShoppingBasket />{product.variants?.length ? "اختر الخيارات وأضف للسلة" : "أضف للسلة"}</Button>
              </article>)}
              {result.items.length > 0 ? <div className="rounded-2xl bg-accent p-4"><p className="flex justify-between gap-2 text-sm font-bold"><span>إجمالي المنتجات بحد أقصى</span><span className="text-secondary">{price(result.totalSar)}</span></p><p className="mt-2 text-xs leading-6 text-muted-foreground">وحدة واحدة لكل منتج. التوفر والسعر النهائي يُتحقق منهما عند إتمام الطلب.</p></div> : <Button asChild variant="outline" className="w-full"><Link to="/category/all" onClick={() => setOpen(false)}>عرض كل المنتجات</Link></Button>}
            </>}
            <Link to="/advisor" className="block text-center text-xs text-primary underline" onClick={() => setOpen(false)}>الرابط المباشر للمستشار</Link>
          </div>}
        </div>
      </SheetContent>
    </Sheet>
    {selected && <ProductOptionsDialog product={selected} onClose={() => setSelected(null)} />}
  </>;
}
