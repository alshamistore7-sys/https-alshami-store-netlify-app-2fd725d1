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
import { Link } from "./Link";
import { categories } from "@/store/data/catalog";

export function Footer() {
  const policies = [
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
          <div className="flex items-center gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 font-display text-xl font-bold text-ink-900">
              ع
            </span>
            <span className="font-display text-2xl font-bold text-primary-foreground">
              دار <span className="text-gradient-gold">العنبر</span>
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            وجهتك الأولى للعطور الفاخرة ومستحضرات التجميل والعناية بالبشرة والشعر. جودة أصلية وذوق
            راقٍ.
          </p>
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
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="text-brand-400" />
              <span dir="ltr">+966 55 000 0000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-brand-400" />
              <span>hello@dar-alanbar.sa</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-1 text-brand-400" />
              <span>الرياض، طريق الملك فهد، برج العنبر، الدور 12</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} دار العنبر — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
