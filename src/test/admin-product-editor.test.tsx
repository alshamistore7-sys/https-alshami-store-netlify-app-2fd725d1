import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminProductsSection } from "@/store/views/AdminProductsSection";

const state = vi.hoisted(() => ({ save: vi.fn(), toast: vi.fn(), canEdit: true }));
vi.mock("@/store/admin/AccessContext", () => ({ useAdminEdit: () => state.canEdit }));
vi.mock("@/store/components/ImageUploader", () => ({ ImageUploader: () => null }));
vi.mock("@/store/context/ShopContext", () => ({
  useShop: () => ({
    products: [{ id: "ehab-1", name: "منتج إيهاب", category: "cat-1", brand: "ماركة إيهاب", brandId: "brand-1", description: "الوصف المستورد", price: 82.142857, costPrice: 50, oldPrice: 100, stock: 10, notes: ["ميزة أصلية"], size: "", inStock: true, images: ["original.webp"], image: "", variants: [{ id: "variant-1", type: "size", label: "437مل", price: 98.571429, stock: 4, available: true }] }],
    categories: [{ id: "cat-1", name: "قسم إيهاب" }],
    catalog: { brands: [{ id: "brand-1", name: "ماركة إيهاب" }], categories: [{ id: "cat-1", name: "قسم إيهاب", parent_id: null }, { id: "sub-1", name: "قسم فرعي", parent_id: "cat-1" }] },
    currencies: { items: [{ code: "SAR", label: "ريال سعودي", rate: 1, enabled: true }, { code: "YER", label: "ريال يمني", rate: 140, enabled: true }] },
    currency: "YER", profile: { name: "الشامي" }, price: (n: number) => String(n),
    upsertProduct: state.save, deleteProduct: vi.fn(), showToast: state.toast,
  }),
}));

async function edit() {
  render(<AdminProductsSection />);
  fireEvent.click(screen.getByRole("button", { name: "تعديل منتج إيهاب" }));
}
afterEach(cleanup);
beforeEach(() => { state.canEdit = true; state.save.mockReset().mockResolvedValue(true); state.toast.mockReset(); });

describe("EHab-compatible product editing with existing storage", () => {
  it("changing input currency keeps saved prices, description, images and options unchanged", async () => {
    await edit();
    expect(Number((screen.getByLabelText("سعر البيع (ريال يمني)") as HTMLInputElement).value)).toBeCloseTo(11500, 3);
    fireEvent.change(screen.getByLabelText("عملة إدخال الأسعار"), { target: { value: "SAR" } });
    expect(screen.getByLabelText("سعر البيع (ريال سعودي)")).toHaveValue(82.142857);
    fireEvent.click(screen.getByRole("button", { name: "حفظ المنتج" }));
    await waitFor(() => expect(state.save).toHaveBeenCalledOnce());
    expect(state.save.mock.calls[0]?.[0]).toMatchObject({ price: 82.142857, costPrice: 50, oldPrice: 100, description: "الوصف المستورد", images: ["original.webp"], notes: ["ميزة أصلية"], variants: [{ id: "variant-1", price: 98.571429 }] });
  });

  it("saves YER inputs as SAR, including option and cost prices, using the same rate", async () => {
    await edit();
    fireEvent.change(screen.getByLabelText("سعر البيع (ريال يمني)"), { target: { value: "11500" } });
    fireEvent.change(screen.getByLabelText("سعر الشراء (ريال يمني)"), { target: { value: "7000" } });
    fireEvent.change(screen.getByLabelText("السعر قبل الخصم (ريال يمني)"), { target: { value: "14000" } });
    fireEvent.change(screen.getByLabelText("سعر الخيار"), { target: { value: "13800" } });
    fireEvent.change(screen.getByLabelText("القسم الفرعي"), { target: { value: "sub-1" } });
    fireEvent.click(screen.getByRole("button", { name: "حفظ المنتج" }));
    await waitFor(() => expect(state.save).toHaveBeenCalledOnce());
    expect(state.save.mock.calls[0]?.[0]).toMatchObject({ price: 82.142857, costPrice: 50, oldPrice: 100, subcategoryId: "sub-1", variants: [{ price: 98.571429 }] });
  });

  it("saves ingredients and usage as separate fields", async () => {
    await edit();
    fireEvent.change(screen.getByLabelText("المكونات"), { target: { value: "ماء، كحول" } });
    fireEvent.change(screen.getByLabelText("طريقة الاستخدام"), { target: { value: "رشّ على المعصم" } });
    fireEvent.click(screen.getByRole("button", { name: "حفظ المنتج" }));
    await waitFor(() => expect(state.save).toHaveBeenCalledOnce());
    expect(state.save.mock.calls[0]?.[0]).toMatchObject({ ingredients: "ماء، كحول", usage: "رشّ على المعصم", description: "الوصف المستورد", notes: ["ميزة أصلية"] });
  });

  it("keeps draft visible and allows retry when saving fails", async () => {
    state.save.mockRejectedValueOnce(new Error("offline"));
    await edit();
    fireEvent.click(screen.getByRole("button", { name: "حفظ المنتج" }));
    await waitFor(() => expect(state.toast).toHaveBeenCalledWith("تعذر حفظ المنتج؛ بياناتك ما زالت في المحرر"));
    expect(screen.getByLabelText("الوصف")).toHaveValue("الوصف المستورد");
    expect(screen.getByRole("button", { name: "حفظ المنتج" })).toBeEnabled();
  });

  it("retains read-only edit restrictions", () => {
    state.canEdit = false;
    render(<AdminProductsSection />);
    expect(screen.getByRole("button", { name: "منتج جديد" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "تعديل منتج إيهاب" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "حذف منتج إيهاب" })).toBeDisabled();
  });
});