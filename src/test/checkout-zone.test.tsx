import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({ supabase: mocks }));
vi.mock("@/store/components/OrderInvoice", () => ({ OrderInvoice: () => null }));
vi.mock("@/store/components/Link", () => ({ Link: () => null }));
vi.mock("@/store/views/CartPage", () => ({ SHIPPING_COST: 25, SHIPPING_FREE_THRESHOLD: 300 }));
vi.mock("@/store/context/ShopContext", () => ({
  useShop: () => ({
    cart: [{ productId: "product-1", quantity: 1 }],
    products: [{ id: "product-1", name: "عطر", price: 100, image: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==", variants: [] }],
    cartTotal: 100,
    user: null,
    clearCart: vi.fn(),
    showToast: vi.fn(),
    currency: "SAR",
    price: (amount: number) => String(amount),
    profile: {},
    currencies: { items: [{ code: "SAR", label: "ريال سعودي", symbol: "ر.س", rate: 1, enabled: true }] },
  }),
}));

import { CheckoutPage } from "@/store/views/CheckoutPage";

type ZoneResponse = { data: { fee: number; eta: string } | null; error: { message: string } | null };

// The SDK builder is a thenable, not a full Promise: deliberately omit catch.
function thenable(promise: Promise<ZoneResponse>) {
  return { then: promise.then.bind(promise) };
}

async function selectZone() {
  render(<CheckoutPage />);
  const select = await screen.findByRole("combobox", { name: "المحافظة" });
  await waitFor(() => expect(select.querySelectorAll("option")).toHaveLength(2));
  fireEvent.change(select, { target: { value: "zone-1" } });
}

describe("Checkout delivery fee SDK thenable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mocks.from.mockImplementation(() => {
      const response = Promise.resolve({
        data: [{ id: "zone-1", parent_id: null, name: "صنعاء", level: "governorate", fee: 40, eta: "" }],
        error: null,
      });
      const chain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        then: response.then.bind(response),
      };
      return chain;
    });
  });
  afterEach(cleanup);

  it("awaits a builder without catch and uses the returned fee of 40", async () => {
    mocks.rpc.mockReturnValue(thenable(Promise.resolve({ data: { fee: 40, eta: "" }, error: null })));
    await selectZone();
    await waitFor(() => expect(screen.getByRole("button", { name: /تأكيد الطلب/ })).toBeEnabled());
    expect(screen.getByRole("button", { name: /تأكيد الطلب/ })).toHaveTextContent("140");
    expect(mocks.rpc).toHaveBeenCalledWith("zone_fee", { zone: "zone-1" });
  });

  it("keeps submission disabled when the RPC returns an error", async () => {
    mocks.rpc.mockReturnValue(thenable(Promise.resolve({ data: null, error: { message: "unavailable" } })));
    await selectZone();
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledOnce());
    expect(screen.getByRole("button", { name: /تأكيد الطلب/ })).toBeDisabled();
  });

  it("handles a network rejection without an unhandled promise", async () => {
    mocks.rpc.mockImplementation(() => thenable(Promise.reject(new Error("network"))));
    await selectZone();
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledOnce());
    expect(screen.getByRole("button", { name: /تأكيد الطلب/ })).toBeDisabled();
  });

  it("ignores a stale response after the selection is cleared", async () => {
    let resolve: ((value: ZoneResponse) => void) | undefined;
    mocks.rpc.mockReturnValue(thenable(new Promise<ZoneResponse>((done) => { resolve = done; })));
    await selectZone();
    fireEvent.change(screen.getByRole("combobox", { name: "المحافظة" }), { target: { value: "" } });
    await act(async () => { resolve?.({ data: { fee: 40, eta: "" }, error: null }); });
    expect(screen.getByRole("button", { name: /تأكيد الطلب/ })).toHaveTextContent("125");
  });
  it("copies saved account details without submitting an order", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    mocks.from.mockImplementation(() => {
      const response = Promise.resolve({ data: [{ id: "bank-1", name: "تحويل بنكي", kind: "bank", account_details: "Account 123456", instructions: "" }], error: null });
      return { select() { return this; }, eq() { return this; }, order() { return this; }, then: response.then.bind(response) };
    });
    render(<CheckoutPage />);
    fireEvent.click(await screen.findByRole("button", { name: "تحويل بنكي" }));
    fireEvent.click(screen.getByRole("button", { name: "نسخ بيانات الحساب" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("Account 123456"));
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

});