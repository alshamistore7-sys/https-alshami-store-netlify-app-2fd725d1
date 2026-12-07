import { useShop } from "@/store/context/ShopContext";
import { isCurrentOffer } from "@/store/lib/catalog-rules";
import { Link } from "./Link";

export function StoreBanners({ placement }: { placement: "home" | "offers" }) {
  const { catalog } = useShop();
  return <div className="container-shop grid gap-6 py-6">
    {catalog.banners.filter((b) => b.placement === placement && isCurrentOffer(b)).map((banner) => {
      const content = <>
        {banner.image && <img src={banner.image} alt={banner.title} loading="lazy" className="aspect-[3/1] w-full object-cover" />}
        <div className="py-4"><h2 className="text-2xl font-bold">{banner.title}</h2>{banner.subtitle && <p className="mt-2 whitespace-pre-line text-muted-foreground">{banner.subtitle}</p>}</div>
      </>;
      const safeLink = banner.link?.startsWith("/") && !banner.link.startsWith("//") && !banner.link.includes("\\");
      return safeLink && banner.link ? <Link key={banner.id} to={banner.link} className="block border-b">{content}</Link> : <section key={banner.id} className="border-b">{content}</section>;
    })}
  </div>;
}