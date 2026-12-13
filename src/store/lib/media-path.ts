const CATALOG_FOLDERS = ["products/", "variants/", "categories/", "brands/"];

/** True for a catalog file path inside the store-media bucket. */
export function isCatalogMediaPath(path: string) {
  return CATALOG_FOLDERS.some((f) => path.startsWith(f)) && !path.includes("..") && /^[\w\-./]+$/.test(path);
}

/** Display URL for a stored image value: catalog paths go through /media, full URLs stay as they are. */
export function mediaSrc(value: string | null | undefined): string {
  if (!value) return "";
  return isCatalogMediaPath(value) ? `/media/${value}` : value;
}

/** Value to store for an image shown via mediaSrc: keeps the bucket path, not the display URL. */
export function storedMedia(value: string | null | undefined): string {
  if (!value) return "";
  return value.startsWith("/media/") && isCatalogMediaPath(value.slice(7)) ? value.slice(7) : value;
}
