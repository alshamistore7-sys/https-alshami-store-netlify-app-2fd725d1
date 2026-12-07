export function isCurrentOffer(row: { is_visible: boolean; starts_at: string | null; ends_at: string | null }, now = Date.now()) {
  return row.is_visible && (!row.starts_at || Date.parse(row.starts_at) <= now) && (!row.ends_at || Date.parse(row.ends_at) >= now);
}

export function categoryBranch(id: string, categories: { id: string; parent_id: string | null }[]): Set<string> {
  const ids = new Set([id]);
  let previous = 0;
  while (ids.size !== previous) {
    previous = ids.size;
    for (const category of categories) if (category.parent_id && ids.has(category.parent_id)) ids.add(category.id);
  }
  return ids;
}

export function normalizeYemenPhone(raw: string): string | null {
  const digits = raw.replace(/[٠-٩]/g, (n) => String("٠١٢٣٤٥٦٧٨٩".indexOf(n))).replace(/[۰-۹]/g, (n) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(n)));
  const value = digits.replace(/[\s-]/g, "").replace(/^(\+967|00967)/, "").replace(/^0/, "");
  return /^7[01378]\d{7}$/.test(value) ? `+967${value}` : null;
}