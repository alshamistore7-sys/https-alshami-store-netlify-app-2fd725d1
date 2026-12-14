import { Phone, Mail, MapPin } from "lucide-react";
import { useShop } from "@/store/context/ShopContext";
import { StoreBrand } from "./StoreBrand";
import { Link } from "./Link";
import { InstallPWA } from "@/components/InstallPWA";
import {
  getWhatsAppLink,
  getPhoneLink,
  isValidSocialUrl,
} from "@/components/whatsapp";

type SocialKey = "instagram" | "facebook" | "x" | "tiktok";

const SOCIALS: Array<{ key: SocialKey; label: string }> = [
  { key: "instagram", label: "إنستغرام" },
  { key: "facebook", label: "فيسبوك" },
  { key: "x", label: "إكس" },
  { key: "tiktok", label: "تيك توك" },
];

function SocialIcon({
  name,
  className,
}: {
  name: SocialKey;
  className?: string;
}) {
  switch (name) {
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );

    case "facebook":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );

    case "tiktok":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );

    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );

    default:
      return null;
  }
}

export function Footer() {
  const { profile } = useShop();

  const whatsappLink = getWhatsAppLink(profile.whatsapp);
  const phoneLink = getPhoneLink(profile.phone);

  const validSocials = SOCIALS.filter(({ key }) =>
    isValidSocialUrl(profile[key], key)
  );

  const policies = [
    { label: "من نحن", to: "/about" },
    { label: "سياسة الخصوصية", to: "/policy/privacy" },
    { label: "سياسة الاستبدال والإرجاع", to: "/policy/returns" },
    { label: "سياسة الشحن والتوصيل", to: "/policy/shipping" },
    { label: "الشروط والأحكام", to: "/policy/terms" },
  ];

  return (
    <footer className="mt-20 bg-[#55233F] text-white">
      <div className="container-shop grid gap-10 py-12 md:grid-cols-3">
        {/* هوية المتجر */}
        <div className="flex flex-col gap-4">
          <div className="text-white [&_.store-brand-name]:text-white">
            <StoreBrand />
          </div>
          <p className="text-sm leading-relaxed text-white/85">
            {profile.tagline}
          </p>
        </div>

        {/* السياسات */}
        <div>
          <h4 className="mb-4 font-bold text-[#168F8F]">
            السياسات
          </h4>

          <ul className="flex flex-col gap-2.5 text-sm">
            {policies.map((policy) => (
              <li key={policy.to}>
                <Link
                  to={policy.to}
                  className="text-white/85 transition-colors hover:text-[#168F8F]"
                >
                  {policy.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* التواصل */}
        <div>
          <h4 className="mb-4 font-bold text-[#168F8F]">
            تواصل معنا
          </h4>

          <ul className="flex flex-col gap-3 text-sm text-white/85">
            {profile.phone && phoneLink && (
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-[#168F8F] shrink-0" />
                <a dir="ltr" href={phoneLink} className="transition-colors hover:text-[#168F8F]">
                  {profile.phone}
                </a>
              </li>
            )}

            {profile.email && (
              <li className="flex min-w-0 items-center gap-2">
                <Mail size={16} className="text-[#168F8F] shrink-0" />
                <a
                  className="break-all transition-colors hover:text-[#168F8F]"
                  href={`mailto:${profile.email}`}
                >
                  {profile.email}
                </a>
              </li>
            )}

            {profile.address && (
              <li className="flex items-start gap-2">
                <MapPin size={16} className="text-[#168F8F] shrink-0 mt-0.5" />
                <span>{profile.address}</span>
              </li>
            )}

            {whatsappLink && (
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#168F8F] transition-colors hover:text-white"
                >
                  واتساب المتجر المباشر
                </a>
              </li>
            )}
          </ul>

          {validSocials.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-4 font-bold text-[#168F8F]">
                تابعنا على
              </h4>

              <div className="flex items-center gap-4">
                {validSocials.map(({ key, label }) => {
                  const url = profile[key];
                  if (!url) return null;

                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="text-white/80 transition-colors hover:text-[#168F8F]"
                    >
                      <SocialIcon
                        name={key}
                        className="h-5 w-5"
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* تثبيت المتجر */}
      <div className="border-t border-white/10 bg-[#491c35]">
        <div className="container-shop flex flex-col items-center gap-3 py-8 text-center">
          <h4 className="font-bold text-white">
            ثبّت متجرنا على هاتفك
          </h4>

          <p className="text-xs text-white/80">
            تسوّق بسهولة وابقَ على اطلاع بالعروض
          </p>

          <InstallPWA variant="footer" />
        </div>
      </div>

      {/* حقوق المتجر */}
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/70">
        © {new Date().getFullYear()} {profile.name} — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
