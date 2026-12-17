import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type ReactNode } from "react";
import { Header } from "@/store/components/Header";
import { HomePage } from "@/store/views/HomePage";
import { formatPriceIn } from "@/store/lib/currency";
import { normalizeSettings } from "@/store/lib/settings";
import type { Product } from "@/store/types";

const state = vi.hoisted(() => ({ currency: "YER" }));
const product: Product = {
  id: "currency-product", name: "منتج اختبار العملة", price: 100, oldPrice: 120,
  brand: "AS", category: "a", description: "", notes: [], image: "", images: [],
  size: "", rating: 0, reviewsCount: 0, inStock: true,
  isBestSeller: true, isNew: true, isFeatured: true,
};
const currencies = normalizeSettings({}).currencies;
vi.mock("@/store/context/ShopContext", () => ({
  useShop: () => ({
    products: [product], categories: [], catalog: { brands: [] },
    currency: state.currency, currencies: {
      ...currencies, items: currencies.items.map(c => ({ ...c, enabled: c.code !== "AED" })),
    },
    price: (amount: number) => formatPriceIn(amount, state.currency, { YER: 140 }),
    setCurrency: (code: string) => { state.currency = code; },
    addToCart: vi.fn(), toggleFavorite: vi.fn(), isFavorite: () => false, showToast: vi.fn(),
    cartCount: 0, favorites: [], user: null,
  }),
}));
vi.mock("@/store/components/Link", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/store/components/StoreReviews", () => ({ StoreReviews: () => null }));
vi.mock("@/store/lib/hero-banner", () => ({
  defaultHeroSettings: { banners: [] },
  heroBannersQuery: { queryKey: ["currency-test-hero"], queryFn: async () => ({ banners: [] }) },
}));
function openHome() {
  const client = new QueryClient();
  return render(<QueryClientProvider client={client}><HomePage onCategoryClick={() => {}} /></QueryClientProvider>);
}
beforeEach(() => { state.currency = "YER"; });
afterEach(cleanup);

describe("Customer-selected storefront currency", () => {
  it("defaults to Yemeni rial and converts current and old prices in every home card", () => {
    expect(currencies.defaultCode).toBe("YER");
    const view = openHome();
    expect(screen.getAllByText("١٤٬٠٠٠ ر.ي")).toHaveLength(4);
    expect(screen.getAllByText("١٦٬٨٠٠ ر.ي")).toHaveLength(4);
    state.currency = "SAR";
    view.rerender(<QueryClientProvider client={new QueryClient()}><HomePage onCategoryClick={() => {}} /></QueryClientProvider>);
    expect(screen.getAllByText("١٠٠ ر.س")).toHaveLength(4);
    expect(screen.getAllByText("١٢٠ ر.س")).toHaveLength(4);
    expect(screen.queryByText("١٤٬٠٠٠ ر.ي")).not.toBeInTheDocument();
    expect(product.price).toBe(100);
  });
  it("converts live search prices using the selected currency", () => {
    const view = render(<Header onSearch={() => {}} />);
    fireEvent.change(screen.getByPlaceholderText("ابحث عن منتج أو ماركة..."), { target: { value: product.name } });
    expect(screen.getByText("١٤٬٠٠٠ ر.ي")).toBeInTheDocument();
    state.currency = "USD";
    view.rerender(<Header onSearch={() => {}} />);
    expect(screen.getByText("٢٦٫٦ $")).toBeInTheDocument();
    expect(screen.queryByText("١٤٬٠٠٠ ر.ي")).not.toBeInTheDocument();
  });
  it("offers only enabled currencies", () => {
    render(<Header onSearch={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "القائمة الرئيسية" }));
    expect(screen.getByRole("button", { name: "ر.ي YER" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ر.س SAR" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "د.إ AED" })).not.toBeInTheDocument();
  });
});