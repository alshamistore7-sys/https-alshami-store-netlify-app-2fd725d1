import { heroImage } from "@/store/data/images";
import { defaultProfile, type StoreProfile } from "@/store/lib/settings";
export function profileFromMatches(matches: readonly { loaderData?: unknown }[]): StoreProfile {
  for (const match of matches) {
    const data = match.loaderData;
    if (data && typeof data === "object" && "profile" in data) return data.profile as StoreProfile;
  }
  return defaultProfile;
}
export function pageHead(
  title: string,
  description: string,
  cover = false,
  profile = defaultProfile,
) {
  const fullTitle =
    title === "الرئيسية" || title === defaultProfile.name
      ? profile.name
      : title + " | " + profile.name;
  const text = description.replaceAll(defaultProfile.name, profile.name);
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: text },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: text },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(cover && heroImage.startsWith("https://")
        ? [
            { property: "og:image", content: heroImage },
            { name: "twitter:image", content: heroImage },
          ]
        : []),
    ],
  };
}
