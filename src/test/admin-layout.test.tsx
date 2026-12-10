import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StoreLayout } from "@/store/components/StoreLayout";
import { defaultProfile } from "@/store/lib/settings";

const state = vi.hoisted(() => ({ pathname: "/admin" }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ navigate: vi.fn() }), useRouterState: () => state.pathname }));
vi.mock("@/store/context/ShopContext", () => ({ useShop: () => ({ toast: null, showToast: vi.fn(), profile: defaultProfile }) }));
vi.mock("@/store/components/Header", () => ({ Header: () => <header data-testid="store-header" /> }));
vi.mock("@/store/components/Footer", () => ({ Footer: () => <footer data-testid="store-footer" /> }));
vi.mock("@/store/components/BottomNav", () => ({ BottomNav: () => <nav data-testid="store-bottom" /> }));
vi.mock("@/components/FloatingWhatsApp", () => ({ FloatingWhatsApp: () => <a data-testid="store-whatsapp" /> }));
vi.mock("@/store/components/ProductCard", () => ({ Toast: () => null }));
afterEach(cleanup);

describe("Independent administration layout", () => {
  it.each(["/admin", "/admin/orders"])("excludes every storefront control at %s", (path) => {
    state.pathname = path;
    render(<StoreLayout><div data-testid="admin-content" /></StoreLayout>);
    expect(screen.getByTestId("admin-content")).toBeInTheDocument();
    for (const name of ["header", "footer", "bottom", "whatsapp"]) expect(screen.queryByTestId(`store-${name}`)).not.toBeInTheDocument();
  });
  it.each(["/", "/account", "/administrator"])("preserves storefront layout at %s", (path) => {
    state.pathname = path;
    render(<StoreLayout><div /></StoreLayout>);
    for (const name of ["header", "footer", "bottom", "whatsapp"]) expect(screen.getByTestId(`store-${name}`)).toBeInTheDocument();
  });
});