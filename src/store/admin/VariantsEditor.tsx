import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/store/components/ImageUploader";
import type { ProductVariant } from "@/store/types";
import { accountingAmount, editorAmount } from "./product-pricing";

/** Sizes and colors of one product, each with its own price, stock and image. */
export function VariantsEditor({ value, onChange, inputRate = 1, currencyLabel = "ريال سعودي" }: { value: ProductVariant[]; onChange: (v: ProductVariant[]) => void; inputRate?: number; currencyLabel?: string }) {
  const set = (i: number, patch: Partial<ProductVariant>) => onChange(value.map((v, k) => (k === i ? { ...v, ...patch } : v)));
  const add = (type: ProductVariant["type"]) =>
    onChange([...value, { id: `v-${Date.now().toString(36)}`, type, label: "", stock: 0, available: true }]);
  return (
    <div className="flex flex-col gap-3 text-sm font-semibold">
      <span>المقاسات والألوان (سعر ومخزون وصورة لكل خيار) — {currencyLabel}</span>
      {value.map((v, i) => (
        <div key={v.id} className="grid gap-2 rounded-xl border border-ink-100 p-3 sm:grid-cols-6">
          <select className="input-shop" value={v.type} aria-label="نوع الخيار" onChange={(e) => set(i, { type: e.target.value as ProductVariant["type"] })}>
            <option value="size">مقاس</option>
            <option value="color">لون</option>
          </select>
          <input className="input-shop" placeholder="الاسم مثل 50 مل أو أحمر" aria-label="اسم الخيار" value={v.label} onChange={(e) => set(i, { label: e.target.value })} />
          {v.type === "color" ? (
            <input type="color" className="input-shop h-11" aria-label="لون الخيار" value={v.colorHex ?? "#6b2f4f"} onChange={(e) => set(i, { colorHex: e.target.value })} />
          ) : (
            <input type="number" min="0" step="any" className="input-shop" placeholder="السعر (اختياري)" aria-label="سعر الخيار" value={v.price == null ? "" : editorAmount(v.price, inputRate)} onChange={(e) => set(i, e.target.value ? { price: accountingAmount(e.target.value, inputRate) } : { price: undefined })} />
          )}
          <input type="number" min="0" className="input-shop" placeholder="المخزون" aria-label="مخزون الخيار" value={v.stock} onChange={(e) => set(i, { stock: Number(e.target.value) })} />
          <label className="flex items-center gap-2"><input type="checkbox" checked={v.available} onChange={(e) => set(i, { available: e.target.checked })} />متاح</label>
          <Button type="button" variant="ghost" className="text-destructive" onClick={() => onChange(value.filter((_, k) => k !== i))}><Trash2 />حذف</Button>
          <div className="sm:col-span-6">
            <ImageUploader label="صورة الخيار" folder="variants" multiple={false} value={v.image ? [v.image] : []} onChange={(imgs) => set(i, imgs[0] ? { image: imgs[0] } : { image: undefined })} />
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => add("size")}><Plus />إضافة مقاس</Button>
        <Button type="button" variant="outline" onClick={() => add("color")}><Plus />إضافة لون</Button>
      </div>
    </div>
  );
}
