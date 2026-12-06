import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  Twitter,
  Facebook,
  CreditCard,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { StoreBrand } from "./StoreBrand";
import { Link } from "./Link";
import { categories } from "@/store/data/catalog";

export function Footer() {
  const { profile } = useShop();
  const policies = [
    { label: "من نحن", to: "/about" },
    { label: "سياسة الخصوصية", to: "/policy/privacy" },
    { label: "سياسة الاستبدال والإرجاع", to: "/policy/returns" },
    { label: "سياسة الشحن والتوصيل", to: "/policy/shipping" },
    { label: "الشروط والأحكام", to: "/policy/terms" },
  ];

  return (
    <footer className="mt-20 bg-ink-900 text-brand-100/80">
      <div className="border-b border-primary-foreground/10">
        <div className="container-shop grid grid-cols-2 gap-4 py-8 text-center md:grid-cols-4">
          {[
            { icon: Truck, title: "شحن سريع", text: "لجميع مناطق المملكة" },
            { icon: CreditCard, title: "دفع آمن", text: "الدفع عند الاستلام" },
            { icon: ShieldCheck, title: "منتجات أصلية", text: "ضمان الجودة 100%" },
            { icon: RotateCcw, title: "إرجاع مرن", text: "خلال 14 يوماً" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col items-center gap-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-card/5 text-brand-400">
                <Icon size={22} />
              </span>
              <span className="font-bold text-primary-foreground">{title}</span>
              <span className="text-xs">{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="container-shop grid gap-10 py-12 md:grid-cols-4">
        <div className="flex flex-col gap-4">
          <StoreBrand />
          <p className="text-sm leading-relaxed">{profile.tagline}</p>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-primary-foreground">الأقسام</h4>
          <ul className="flex flex-col gap-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.id}`} className="transition-colors hover:text-brand-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-primary-foreground">السياسات</h4>
          <ul className="flex flex-col gap-2.5 text-sm">
            {policies.map((p) => (
              <li key={p.to}>
                <Link to={p.to} className="transition-colors hover:text-brand-300">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-primary-foreground">تواصل معنا</h4>
          <ul className="flex flex-col gap-3 text-sm">
            {profile.phone && (
              <li className="flex gap-2">
                <Phone size={16} />
                <a dir="ltr" href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}>
                  {profile.phone}
                </a>
              </li>
            )}
            {profile.email && (
              <li className="flex min-w-0 gap-2">
                <Mail size={16} />
                <a className="break-all" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </li>
            )}
            {profile.address && (
              <li className="flex gap-2">
                <MapPin size={16} />
                <span>{profile.address}</span>
              </li>
            )}
            {profile.whatsapp && (
              <li>
                <a
                  href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  واتساب
                </a>
              </li>
            )}
            {[
              { key: "instagram", label: "إنستغرام" },
              { key: "facebook", label: "فيسبوك" },
              { key: "x", label: "إكس" },
              { key: "tiktok", label: "تيك توك" },
            ].map(({ key, label }) => {
              const url = profile[key as "instagram" | "facebook" | "x" | "tiktok"];
              return url ? (
                <li key={key}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} {profile.name} — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
