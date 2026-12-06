import type { Product, ProductVariant } from "@/store/types";

export function findVariant(product: Product, variantId?: string): ProductVariant | undefined {
  if (!variantId) return undefined;
  return product.variants?.find((v) => v.id === variantId);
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
  return (product.variants ?? []).filter((v) => v.type === type && v.available);
}

export function totalStock(product: Product): number {
  const variants = product.variants ?? [];
  if (variants.length === 0) return product.inStock ? 99 : 0;
  return variants.reduce((sum, v) => (v.available ? sum + v.stock : sum), 0);
}
