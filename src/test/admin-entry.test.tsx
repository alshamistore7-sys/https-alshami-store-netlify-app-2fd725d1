import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ShopProvider, useShop } from "@/store/context/ShopContext";
import { AccountPage } from "@/store/views/CustomerPages";

const state = vi.hoisted(() => ({
  role: null as string | null,
  error: false,
  email: "alshamistore7@gmail.com",
  listener: null as null | ((event: string, session: { user: Record<string, unknown> } | null) => void),
  rpc: vi.fn(),
  adminQuery: vi.fn(),
}));
vi.mock("@tanstack/react-query", async (original) => ({
  ...await original<typeof import("@tanstack/react-query")>(),
  useSuspenseQuery: ({ queryKey }: { queryKey: string[] }) => ({ data: queryKey[0] === "products" ? [] : queryKey[0] === "store-settings" ? {} : { brands: [], categories: [], reviews: [] } }),
}));
vi.mock("@/store/lib/db", async (original) => ({
  ...await original<typeof import("@/store/lib/db")>(),
  adminProductsQuery: { queryKey: ["admin-products"], queryFn: () => { state.adminQuery(); return Promise.resolve([]); } },
}));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate: vi.fn() }), Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => <a href={to} {...props}>{children}</a> }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: {
    getSession: async () => ({ data: { session: { user: { id: "current-user", email: state.email, email_confirmed_at: "2026-12-10", user_metadata: {} } } } }),
    getUser: async () => ({ data: { user: { id: "current-user" } } }),
    onAuthStateChange: (listener: typeof state.listener) => { state.listener = listener; return { data: { subscription: { unsubscribe: vi.fn() } } }; },
    signOut: vi.fn(),
  },
  rpc: (name: string) => { state.rpc(name); return Promise.resolve({ data: name === "admin_role" ? state.role : false, error: state.error ? { message: "denied" } : null }); },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
} }));

function RoleProbe() {
  const { isOwner, userRole } = useShop();
  return <output data-testid="role">{JSON.stringify({ isOwner, userRole })}</output>;
}
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}><ShopProvider><RoleProbe /><AccountPage /></ShopProvider></QueryClientProvider>);
}

beforeEach(() => { state.role = null; state.error = false; state.email = "alshamistore7@gmail.com"; state.rpc.mockClear(); state.adminQuery.mockClear(); localStorage.clear(); });
afterEach(cleanup);

describe("Owner account entry", () => {
  it("shows entry only after the RPC confirms owner, regardless of email", async () => {
    state.role = "owner";
    state.email = "another-verified-owner@example.test";
    mount();
    await waitFor(() => expect(screen.getByTestId("role").textContent).toBe('{"isOwner":true,"userRole":"owner"}'));
    expect(state.rpc).toHaveBeenCalledWith("admin_role");
    expect(document.querySelector('a[href="/admin"]')).not.toBeNull();
    await waitFor(() => expect(state.adminQuery).toHaveBeenCalledOnce());
  });
  it.each(["admin", "staff", "viewer", null])("hides entry for %s even with the designated owner email", async (role) => {
    state.role = role;
    mount();
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith("admin_role"));
    await waitFor(() => expect(screen.getByTestId("role").textContent).toBe(JSON.stringify({ isOwner: false, userRole: role })));
    expect(document.querySelector('a[href="/admin"]')).toBeNull();
    if (role) await waitFor(() => expect(state.adminQuery).toHaveBeenCalledOnce());
    else expect(state.adminQuery).not.toHaveBeenCalled();
  });
  it("fails closed on RPC errors", async () => {
    state.role = "owner"; state.error = true;
    mount();
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith("admin_role"));
    expect(screen.getByTestId("role").textContent).toBe('{"isOwner":false,"userRole":null}');
    expect(document.querySelector('a[href="/admin"]')).toBeNull();
  });
  it("removes owner entry on sign-out", async () => {
    state.role = "owner"; mount();
    await waitFor(() => expect(document.querySelector('a[href="/admin"]')).not.toBeNull());
    act(() => state.listener?.("SIGNED_OUT", null));
    expect(document.querySelector('a[href="/admin"]')).toBeNull();
    expect(screen.getByTestId("role").textContent).toBe('{"isOwner":false,"userRole":null}');
  });
});