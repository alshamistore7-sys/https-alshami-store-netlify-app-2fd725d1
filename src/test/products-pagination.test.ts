import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { dbFetchProducts, dbToggleProductVisibility, dbDeleteProduct } from "@/store/lib/db";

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

describe("visibility and original soft deletion writes", () => {
  it.each([true, false])("changes only is_active to %s for visibility", async (active) => {
    const eq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn().mockReturnValue({ eq });
    vi.mocked(supabase.from).mockReturnValue({ update } as never);
    expect(await dbToggleProductVisibility("product-1", active)).toBe(true);
    expect(update).toHaveBeenCalledWith({ is_active: active });
    expect(eq).toHaveBeenCalledWith("id", "product-1");
  });

  it("retains original soft deletion without a physical delete", async () => {
    const eq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn().mockReturnValue({ eq });
    const physicalDelete = vi.fn();
    vi.mocked(supabase.from).mockReturnValue({ update, delete: physicalDelete } as never);
    expect(await dbDeleteProduct("product-1")).toBe(true);
    expect(update).toHaveBeenCalledWith({ is_active: false });
    expect(physicalDelete).not.toHaveBeenCalled();
  });
});
