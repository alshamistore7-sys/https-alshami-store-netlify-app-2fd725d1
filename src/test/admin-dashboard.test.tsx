import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { AdminDashboardPage, AdminOrdersSection } from "@/store/views/AdminPage";
import { AdminEditContext } from "@/store/admin/AccessContext";
import type { DbOrderRecord } from "@/store/lib/db";
import { defaultProfile } from "@/store/lib/settings";

const state = vi.hoisted(() => ({ role: "owner", section: "dashboard", signOut: vi.fn(), navigate: vi.fn(), orders: vi.fn(), update: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  getRouteApi: () => ({ useSearch: () => ({ section: state.section }), useNavigate: () => state.navigate }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/store/context/ShopContext", () => ({ useShop: () => ({
  products: [], profile: defaultProfile, user: { id: "verified-user" }, signOut: state.signOut, price: (value: number) => String(value), showToast: vi.fn(),
}) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: () => Promise.resolve({ data: state.role, error: null }),
  from: () => ({ select: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) }),
} }));
vi.mock("@/store/lib/db", async (original) => ({
  ...await original<typeof import("@/store/lib/db")>(),
  dbFetchOrders: () => state.orders(), dbFetchCustomersCount: () => Promise.resolve(0), dbUpdateOrderStatus: (...args: unknown[]) => state.update(...args),
}));
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); state.role = "owner"; state.section = "dashboard"; state.orders.mockResolvedValue([]); });

describe("Administration integration contracts", () => {
  it("renders the real navigation and preserves sign-out and banner access", async () => {
    render(<AdminDashboardPage />);
    await waitFor(() => expect(state.orders).toHaveBeenCalled());
    expect(screen.getByRole("heading", { name: "لوحة المعلومات" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إدارة واجهة الصفحة الرئيسية" }));
    expect(state.navigate).toHaveBeenCalledWith({ search: { section: "hero-banner" } });
    fireEvent.click(screen.getByRole("button", { name: "تسجيل الخروج" }));
    expect(state.signOut).toHaveBeenCalledOnce();
  });
  it("does not expose owner-only backup or load orders for unpermitted staff", async () => {
    state.role = "staff";
    render(<AdminDashboardPage />);
    await waitFor(() => expect(state.navigate).toHaveBeenCalled());
    expect(state.orders).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "النسخ والتصدير" })).not.toBeInTheDocument();
  });
  it("opens order details using saved order_items rather than a nonexistent items list", () => {
    const order = { id: "order-1", order_number: "SH-TEST", status: "pending", created_at: "2026-12-14", customer_name: "عميل اختباري", customer_phone: "777000000", city: "صنعاء", address: "عنوان اختباري", currency: "SAR", payment_method: "cod", total: 45, subtotal: 40, shipping: 5, discount: 0, order_items: [{ id: "line-1", product_name: "عطر اختباري", unit_price: 40, quantity: 1 }] } as DbOrderRecord;
    render(<AdminEditContext.Provider value={false}><AdminOrdersSection orders={[order]} onRefresh={vi.fn()} /></AdminEditContext.Provider>);
    fireEvent.click(screen.getByRole("button", { name: "تفاصيل" }));
    expect(screen.getByText("عطر اختباري", { exact: true })).toBeInTheDocument();
    expect(screen.getAllByRole("combobox")[1]).toBeDisabled();
  });
});