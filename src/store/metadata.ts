import { heroImage } from "@/store/data/images";
export function pageHead(title: string, description: string, cover = false) {
  const fullTitle = title === "دار العنبر" ? title : title + " | دار العنبر";
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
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
