import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { dbFetchProducts } from "@/store/lib/db";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

function row(index: number) {
  return {
    id: `product-${index}`,
    name: `منتج ${index}`,
    brand: "",
    brand_id: null,
    subcategory_id: null,
    category: "skincare",
    price: 100,
    old_price: null,
    cost_price: 0,
    stock: 5,
    sku: null,
    barcode: null,
    rating: 5,
    reviews_count: 0,
    images: [],
    description: "",
    notes: [],
    variants: [],
    size_label: "",
    in_stock: true,
    is_new: false,
    is_best_seller: false,
    is_featured: false,
  };
}

describe("full catalog product loading", () => {
  beforeEach(() => vi.mocked(supabase.from).mockReset());

  it("loads every page instead of stopping at 500 products", async () => {
    const range = vi.fn()
      .mockResolvedValueOnce({ data: Array.from({ length: 500 }, (_, i) => row(i)), error: null })
      .mockResolvedValueOnce({ data: [row(500)], error: null });
    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range,
    };
    vi.mocked(supabase.from).mockReturnValue(builder as never);

    const products = await dbFetchProducts();

    expect(products).toHaveLength(501);
    expect(products[500]?.id).toBe("product-500");
    expect(range).toHaveBeenNthCalledWith(1, 0, 499);
    expect(range).toHaveBeenNthCalledWith(2, 500, 999);
  });
});
