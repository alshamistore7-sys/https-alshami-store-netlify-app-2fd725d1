import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useQueryClient, useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { CartItem, Product, User } from "@/store/types";
import {
  productQuery,
  adminProductsQuery,
  dbUpsertProduct,
  dbDeleteProduct,
  dbToggleProductVisibility,
  publicSettingsQuery,
} from "@/store/lib/db";
import { effectivePrice, findVariant } from "@/store/lib/variants";
import { normalizeSettings, displayBrand } from "@/store/lib/settings";
import { formatPriceIn, type CurrencyCode } from "@/store/lib/currency";
import { publicCatalogQuery } from "@/store/lib/catalog-query";
import type { StoreRole } from "@/store/lib/admin-access";

function useShopState() {
  const { data: rawProducts } = useSuspenseQuery(productQuery);
  const { data: settings } = useSuspenseQuery(publicSettingsQuery);
  const { data: catalog } = useSuspenseQuery(publicCatalogQuery);
  const { profile, currencies } = normalizeSettings(settings);

  // منتجات واجهة العملاء (فقط النشطة والمعروضة)
  const products = rawProducts.map((p) => {
    const reviews = catalog.reviews.filter((r) => r.product_id === p.id);
    return {
      ...p,
      brand: catalog.brands.find((b) => b.id === p.brandId)?.name ?? displayBrand(p.brand, profile.name),
      rating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : p.rating,
      reviewsCount: reviews.length,
    };
  });

  const client = useQueryClient();
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [resolvedRole, setResolvedRole] = useState<{ userId: string; role: StoreRole } | null>(null);
  const userRole = resolvedRole?.userId === user?.id ? resolvedRole?.role ?? null : null;

  useEffect(() => {
    let active = true;
    setResolvedRole(null);
    if (!user) return;
    const userId = user.id;
    void Promise.resolve(supabase.rpc("admin_role")).then(({ data, error }) => {
      if (!active || error) return;
      const role = data === "owner" || data === "admin" || data === "staff" || data === "viewer" ? data : null;
      setResolvedRole({ userId, role });
    }).catch(() => { /* Fail closed: never display owner controls on an error. */ });
    return () => { active = false; };
  }, [user?.id]);

  // استعلام منتجات لوحة الإدارة الكاملة (الظاهرة والمخفية معاً)
  const { data: rawAdminProducts } = useQuery({
    ...adminProductsQuery,
    enabled: Boolean(isAdmin || userRole),
  });

  const adminProducts = (rawAdminProducts ?? rawProducts).map((p) => {
    const reviews = catalog.reviews.filter((r) => r.product_id === p.id);
    return {
      ...p,
      brand: catalog.brands.find((b) => b.id === p.brandId)?.name ?? displayBrand(p.brand, profile.name),
      rating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : p.rating,
      reviewsCount: reviews.length,
    };
  });

  const [authReady, setAuthReady] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(currencies.defaultCode);
  const customRates = Object.fromEntries(currencies.items.map((c) => [c.code, c.rate]));
  const refreshSettings = async () => {
    await client.invalidateQueries({ queryKey: ["store-settings"] });
    await router.invalidate();
  };
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshAdmin = useCallback(async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) {
      setIsAdmin(false);
      return;
    }
    const { data } = await supabase.rpc("is_admin");
    setIsAdmin(data === true);
  }, []);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("amber-cart") ?? "[]"));
      setFavorites(JSON.parse(localStorage.getItem("amber-favorites") ?? "[]"));
      const saved = localStorage.getItem("amber-currency");
      if (saved) setCurrency(JSON.parse(saved));
    } catch {
      /* damaged guest storage is ignored */
    }
    setHydrated(true);

    const apply = (u: import("@supabase/supabase-js").User | null) => {
      setUser(
        u?.email_confirmed_at
          ? {
              id: u.id,
              email: u.email ?? "",
              name: String(
                u.user_metadata["full_name"] ??
                  u.user_metadata["name"] ??
                  u.email?.split("@")[0] ??
                  "عميل",
              ),
              avatarUrl: u.user_metadata["avatar_url"] as string | undefined,
            }
          : null,
      );
      setAuthReady(true);
      setIsAdmin(false);
      if (u?.email_confirmed_at) {
        setTimeout(() => {
          void refreshAdmin();
          void supabase.rpc("link_imported_identity");
        }, 0);
      }
    };
    void supabase.auth.getSession().then(({ data }) => apply(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      apply(session?.user ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, [refreshAdmin]);

  useEffect(() => {
    if (!currencies.items.some((c) => c.code === currency && c.enabled))
      setCurrency(currencies.defaultCode);
  }, [currencies, currency]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("amber-cart", JSON.stringify(cart));
      localStorage.setItem("amber-favorites", JSON.stringify(favorites));
      localStorage.setItem("amber-currency", JSON.stringify(currency));
    }
  }, [cart, favorites, currency, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const addToCart = (productId: string, quantity = 1, variantId?: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product?.inStock) return;
    setCart((prev) => {
      const found = prev.find((i) => i.productId === productId && i.variantId === variantId);
      const max = findVariant(product, variantId)?.stock ?? product.stock ?? 99;
      if (found)
        return prev.map((i) =>
          i === found ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i,
        );
      return [
        ...prev,
        { productId, quantity: Math.min(max, quantity), ...(variantId ? { variantId } : {}) },
      ];
    });
  };

  const removeFromCart = (productId: string, variantId?: string) =>
    setCart((p) => p.filter((i) => !(i.productId === productId && i.variantId === variantId)));

  const setQuantity = (productId: string, quantity: number, variantId?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    const p = products.find((p) => p.id === productId);
    const max = p ? (findVariant(p, variantId)?.stock ?? p.stock ?? 99) : 0;
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantId === variantId
          ? { ...i, quantity: Math.min(max, quantity) }
          : i,
      ),
    );
  };

  const upsertProduct = async (p: Product) => {
    const ok = await dbUpsertProduct(p);
    if (ok) {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["products"] }),
        client.invalidateQueries({ queryKey: ["admin-products"] }),
      ]);
    }
    return ok;
  };

  const deleteProduct = async (id: string) => {
    const ok = await dbDeleteProduct(id);
    if (ok) {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["products"] }),
        client.invalidateQueries({ queryKey: ["admin-products"] }),
      ]);
    }
    return ok;
  };

  const toggleProductVisibility = async (id: string, nextActiveState: boolean) => {
    const ok = await dbToggleProductVisibility(id, nextActiveState);
    if (ok) {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["products"] }),
        client.invalidateQueries({ queryKey: ["admin-products"] }),
      ]);
    }
    return ok;
  };

  return {
    catalog,
    categories: catalog.categories.map((c) => ({
      ...c,
      description: c.description ?? "",
      image: c.image ?? products.find((p) => p.category === c.id)?.image ?? profile.logoUrl,
    })),
    products,
    adminProducts,
    cart,
    favorites,
    user,
    isAdmin,
    userRole,
    isOwner: userRole === "owner",
    authReady,
    refreshAdmin,
    currency,
    setCurrency,
    customRates,
    profile,
    currencies,
    refreshSettings,
    toast,
    showToast: setToast,
    dbReady: true,
    unreadNotifications,
    setUnreadNotifications,
    addToCart,
    removeFromCart,
    setQuantity,
    upsertProduct,
    deleteProduct,
    toggleProductVisibility,
    clearCart: () => setCart([]),
    toggleFavorite: (id: string) =>
      setFavorites((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
    isFavorite: (id: string) => favorites.includes(id),
    signOut: () => {
      setUser(null);
      setIsAdmin(false);
      void supabase.auth.signOut();
    },
    price: (n: number) => formatPriceIn(n, currency, customRates, currencies.items),
    cartCount: cart.reduce((s, i) => s + i.quantity, 0),
    cartTotal: cart.reduce((s, i) => {
      const p = products.find((p) => p.id === i.productId);
      return s + (p ? effectivePrice(p, i.variantId) * i.quantity : 0);
    }, 0),
  };
}

const ShopContext = createContext<ReturnType<typeof useShopState> | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const state = useShopState();
  return <ShopContext.Provider value={state}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("ShopProvider required");
  return ctx;
}

export function formatPrice(amount: number) {
  return formatPriceIn(amount, "SAR");
}
