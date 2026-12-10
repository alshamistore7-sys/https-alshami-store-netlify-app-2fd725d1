import { useState } from "react";
import { Minus, Plus, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useShop } from "@/store/context/ShopContext";
import { availableVariants, findVariant, purchaseSelection } from "@/store/lib/variants";
import type { Product } from "@/store/types";

export function ProductOptionsDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart, cart, showToast, price } = useShop();
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [quantity, setQuantity] = useState(1);
  const selection = purchaseSelection(product, size, color);
  const existing = cart.find((item) => item.productId === product.id && item.variantId === selection.variantId)?.quantity ?? 0;
  const remaining = Math.max(0, selection.stock - existing);
  const chosen = findVariant(product, selection.variantId);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent dir="rtl" className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg pt-10">
      <DialogTitle className="text-right leading-relaxed">{product.name}</DialogTitle>
      <DialogDescription className="sr-only">خيارات المنتج والكمية</DialogDescription>
      <img src={chosen?.image ?? product.image} alt={product.name} className="mx-auto h-32 w-32 object-contain" />
      {(["size", "color"] as const).map((type) => {
        if (!(product.variants ?? []).some((v) => v.type === type)) return null;
        const options = availableVariants(product, type);
        const selected = type === "size" ? size : color;
        return <fieldset key={type} className="min-w-0">
          <legend className="mb-2 font-bold">{type === "size" ? "اختر المقاس / الحجم" : "اختر اللون"}</legend>
          <div className="flex flex-wrap gap-2">{options.map((v) => <Button key={v.id} variant={selected === v.id ? "default" : "outline"} aria-pressed={selected === v.id} className="h-auto min-h-11 whitespace-normal" onClick={() => { if (type === "size") setSize(v.id); else setColor(v.id); setQuantity(1); }}>
            {v.image && <img src={v.image} alt="" className="h-7 w-7 shrink-0 object-contain" />}{v.label}
          </Button>)}</div>
          {options.length === 0 && <p className="text-sm text-destructive">لا توجد خيارات متوفرة حالياً</p>}
        </fieldset>;
      })}
      <p className="text-xl font-bold">{price(selection.price)}</p>
      {product.oldPrice && product.oldPrice > selection.price && <p className="text-sm text-muted-foreground line-through">{price(product.oldPrice)}</p>}
      <div className="flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" aria-label="تقليل الكمية" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus size={16} /></Button>
        <span className="w-10 text-center font-bold">{quantity}</span>
        <Button variant="outline" size="icon" aria-label="زيادة الكمية" disabled={!selection.ready || quantity >= remaining} onClick={() => setQuantity((q) => Math.min(remaining, q + 1))}><Plus size={16} /></Button>
      </div>
      {selection.ready && remaining === 0 && <p className="text-sm text-destructive">الكمية المتاحة موجودة في السلة</p>}
      <Button variant="shop" size="unstyled" disabled={!selection.ready || remaining < quantity} onClick={() => { addToCart(product.id, quantity, selection.variantId); showToast("أُضيف المنتج إلى السلة"); onClose(); }}><ShoppingBasket size={18} />أضف إلى السلة</Button>
    </DialogContent>
  </Dialog>;
}