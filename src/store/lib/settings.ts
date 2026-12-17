import { z } from "zod";
import logoAsset from "@/assets/alshami-official-logo.jpg.asset.json";
import { CURRENCIES } from "./currency";
export const STORE_NAME = "الشامي ستور للعطور والتجميل";
const imageUrl = z
  .string()
  .max(2048)
  .refine(
    (v) => !v || /^https:\/\//.test(v) || /^\/__l5e\/assets-v1\/[a-f0-9-]+\/[^\s]+$/.test(v),
    "رابط الصورة يجب أن يبدأ بـ https://",
  );
const socialUrl = z
  .string()
  .max(2048)
  .refine((v) => !v || /^https:\/\//.test(v), "رابط التواصل يجب أن يبدأ بـ https://");
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  logoUrl: imageUrl,
  faviconUrl: imageUrl,
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  font: z.enum(["Cairo", "Marhey", "Tajawal"]),
  tagline: z.string().max(500),
  aboutTitle: z.string().max(150),
  aboutText: z.string().max(10000),
  phone: z.string().max(60),
  whatsapp: z.string().max(60),
  email: z.union([z.literal(""), z.string().email()]),
  address: z.string().max(1000),
  hours: z.string().max(1000),
  instagram: socialUrl,
  facebook: socialUrl,
  x: socialUrl,
  tiktok: socialUrl,
});
export type StoreProfile = z.infer<typeof profileSchema>;
export const defaultProfile: StoreProfile = {
  name: STORE_NAME,
  logoUrl: logoAsset.url,
  faviconUrl: logoAsset.url,
  primaryColor: "#168F8F",
  secondaryColor: "#55233F",
  backgroundColor: "#FFFFFF",
  accentColor: "#168F8F",
  font: "Cairo",
  tagline: "عطور ومستحضرات تجميل وعناية مختارة بجودة أصلية وذوق راقٍ.",
  aboutTitle: "من نحن",
  aboutText: "الشامي ستور للعطور والتجميل؛ وجهتك للعطور ومستحضرات التجميل والعناية بالبشرة والشعر.",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  x: "",
  tiktok: "",
};
export const currenciesSchema = z
  .object({
    defaultCode: z.string().regex(/^[A-Z]{3}$/),
    items: z
      .array(
        z.object({
          code: z.string().regex(/^[A-Z]{3}$/),
          label: z.string().trim().min(1).max(80),
          symbol: z.string().trim().min(1).max(12),
          rate: z.number().finite().positive().max(1e9),
          enabled: z.boolean(),
        }),
      )
      .min(1)
      .max(50),
  })
  .superRefine((v, ctx) => {
    if (new Set(v.items.map((c) => c.code)).size !== v.items.length)
      ctx.addIssue({ code: "custom", message: "رمز العملة مكرر" });
    if (!v.items.some((c) => c.code === v.defaultCode && c.enabled))
      ctx.addIssue({ code: "custom", message: "العملة الرئيسية يجب أن تكون مفعلة" });
    if (!v.items.some((c) => c.code === "SAR" && c.rate === 1 && c.enabled))
      ctx.addIssue({
        code: "custom",
        message: "الريال السعودي مرجع الأسعار الحالية ويجب أن يبقى مفعلاً بسعر صرف 1",
      });
  });
export type StoreCurrencies = z.infer<typeof currenciesSchema>;
export function normalizeSettings(settings: Record<string, unknown>) {
  const contact =
    settings["contact"] && typeof settings["contact"] === "object"
      ? (settings["contact"] as Record<string, unknown>)
      : {};
  const raw =
    settings["store_profile"] && typeof settings["store_profile"] === "object"
      ? (settings["store_profile"] as Record<string, unknown>)
      : {};
  const profile = profileSchema.safeParse({ ...defaultProfile, ...contact, ...raw });
  const rates =
    settings["rates"] && typeof settings["rates"] === "object"
      ? (settings["rates"] as Record<string, number>)
      : {};
    const fallback = {
    defaultCode: typeof settings["currency"] === "string" ? settings["currency"] : "YER",
    items: CURRENCIES.map((c) => ({
      ...c,
      rate: c.code === "SAR" ? 1 : (rates[c.code] ?? c.rate),
      enabled: true,
    })),
  };
  const currencies = currenciesSchema.safeParse(settings["currencies"] ?? fallback);
  return {
    profile: profile.success ? profile.data : defaultProfile,
    currencies: currencies.success ? currencies.data : { ...fallback, defaultCode: "YER" },
  };
}
export function displayBrand(brand: string, name: string) {
  return brand === STORE_NAME || brand === "دار العنبر" ? name : brand;
}
