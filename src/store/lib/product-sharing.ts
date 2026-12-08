/** Preserve the existing identifier route; never route shared links through the home page. */
export function productUrl(origin: string, id: string): string {
  return new URL(`/product/${encodeURIComponent(id)}`, origin).href;
}
export function whatsappShareUrl(url: string, name: string, price: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${name}\n${price}\n${url}`)}`;
}
export function productExcerpt(description: string, price: string): string {
  return `${price} — ${description.replace(/\s+/g, " ").trim().slice(0, 170)}`;
}