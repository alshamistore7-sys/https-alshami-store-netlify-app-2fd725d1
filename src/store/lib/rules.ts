export const SHIPPING_FREE_THRESHOLD = 300;
export const SHIPPING_COST = 25;
export function shippingCost(subtotal: number) {
  return subtotal === 0 || subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_COST;
}
