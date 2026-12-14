import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { heroImage } from "@/store/data/images";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export const heroBannerItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  desktopImageUrl: z.string().min(1),
  mobileImageUrl: z.string().optional().default(""),
  desktopPosition: z.string().default("center 55%"),
  mobilePosition: z.string().default("35% center"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().default(0),
});

export type HeroBannerItem = z.infer<typeof heroBannerItemSchema>;

export const heroBannerSettingsSchema = z.object({
  banners: z.array(heroBannerItemSchema).min(1),
  activeBannerId: z.string().default("default"),
  autoRotate: z.boolean().default(false),
  rotateIntervalSec: z.number().min(2).max(60).default(5),
  mobileHeight: z.number().min(240).max(450).default(290),
  desktopHeight: z.number().min(320).max(600).default(390),
});

export type HeroBannerSettings = z.infer<typeof heroBannerSettingsSchema>;

/* -------------------------------------------------------------------------- */
/*                                  Defaults                                  */
/* -------------------------------------------------------------------------- */

export const DEFAULT_BANNER_ID = "default";

export const defaultBannerItem: HeroBannerItem = {
  id: DEFAULT_BANNER_ID,
  title: "الواجهة الافتراضية الأصلية",
  desktopImageUrl: heroImage,
  mobileImageUrl: "",
  desktopPosition: "center 55%",
  mobilePosition: "35% center",
  isActive: true,
  sortOrder: 0,
};

export const defaultHeroSettings: HeroBannerSettings = {
  banners: [defaultBannerItem],
  activeBannerId: DEFAULT_BANNER_ID,
  autoRotate: false,
  rotateIntervalSec: 5,
  mobileHeight: 290,
  desktopHeight: 390,
};

/* -------------------------------------------------------------------------- */
/*                                Parser Helper                               */
/* -------------------------------------------------------------------------- */

export function parseHeroSettings(raw: unknown): HeroBannerSettings {
  if (!raw || typeof raw !== "object") {
    return defaultHeroSettings;
  }

  const parsed = heroBannerSettingsSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }

  return defaultHeroSettings;
}

/* -------------------------------------------------------------------------- */
/*                                Query Options                               */
/* -------------------------------------------------------------------------- */

export const heroBannersQuery = queryOptions({
  queryKey: ["hero-banners"],
  queryFn: async (): Promise<HeroBannerSettings> => {
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "hero_banners")
        .maybeSingle();

      if (error || !data?.value) {
        return defaultHeroSettings;
      }

      return parseHeroSettings(data.value);
    } catch {
      return defaultHeroSettings;
    }
  },
  staleTime: 30_000,
});
