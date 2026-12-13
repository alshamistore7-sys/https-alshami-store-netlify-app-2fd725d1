import { describe, expect, it } from "vitest";
import { isCatalogMediaPath, mediaSrc, storedMedia } from "@/store/lib/media-path";

describe("catalog media paths", () => {
  it("serves stored catalog paths through the store's own media link", () => {
    expect(mediaSrc("products/a.webp")).toBe("/media/products/a.webp");
    expect(mediaSrc("https://x.test/a.png")).toBe("https://x.test/a.png");
  });
  it("saves the bucket path back, not the display link", () => {
    expect(storedMedia("/media/brands/b.webp")).toBe("brands/b.webp");
  });
  it("refuses paths outside the catalog folders", () => {
    expect(isCatalogMediaPath("orders/x.webp")).toBe(false);
    expect(isCatalogMediaPath("products/../x")).toBe(false);
  });
});
