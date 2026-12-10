import type { Product, ProductVariant } from "@/store/types";

export function findVariant(product: Product, variantId?: string): ProductVariant | undefined {
  if (!variantId) return undefined;
  const ids = variantId.split("|");
  const primary = product.variants?.find((v) => v.id === ids[0]);
  const color = product.variants?.find((v) => v.id === ids[1]);
  if (!primary) return undefined;
  return color
    ? {
        ...primary,
        label: primary.label + " / " + color.label,
        image: color.image ?? primary.image,
        stock: Math.min(primary.stock, color.stock),
      }
    : primary;
}

export function effectivePrice(product: Product, variantId?: string): number {
  const variant = findVariant(product, variantId);
  return variant?.price ?? product.price;
}

export function variantLabel(product: Product, variantId?: string): string {
  const variant = findVariant(product, variantId);
  return variant ? `${variant.type === "size" ? "الحجم" : "اللون"}: ${variant.label}` : "";
}

export function availableVariants(product: Product, type: "size" | "color"): ProductVariant[] {
  return (product.variants ?? []).filter((v) => v.type === type && v.available && v.stock > 0);
}

export function totalStock(product: Product): number {
  const variants = product.variants ?? [];
  if (variants.length === 0) return product.inStock ? 99 : 0;
  return variants.reduce((sum, v) => (v.available ? sum + v.stock : sum), 0);
}

export function purchaseSelection(product: Product, size?: string, color?: string) {
  const variants = product.variants ?? [];
  const selected = [size, color].filter((id): id is string => Boolean(id));
  const ready = (["size", "color"] as const).every((type) =>
    !variants.some((v) => v.type === type) || variants.some((v) =>
      v.type === type && v.id === (type === "size" ? size : color) && v.available && v.stock > 0,
    ),
  );
  const variantId = selected.join("|") || undefined;
  const stock = Math.max(0, Math.min(product.stock ?? 99, ...selected.map((id) =>
    variants.find((v) => v.id === id)?.stock ?? 0,
  )));
  return { variantId, ready: ready && product.inStock, stock, price: effectivePrice(product, variantId) };
}
