/**
 * النطاقات المعتمدة لمواقع التواصل الاجتماعي.
 */
const SOCIAL_ALLOWLIST: Record<string, Set<string>> = {
  instagram: new Set(["instagram.com", "www.instagram.com"]),
  facebook: new Set([
    "facebook.com",
    "www.facebook.com",
    "m.facebook.com",
    "web.facebook.com",
    "fb.com",
    "www.fb.com",
  ]),
  tiktok: new Set([
    "tiktok.com",
    "www.tiktok.com",
    "vm.tiktok.com",
    "vt.tiktok.com",
  ]),
  x: new Set([
    "x.com",
    "www.x.com",
    "twitter.com",
    "www.twitter.com",
    "mobile.twitter.com",
  ]),
};

export type SocialPlatform = "instagram" | "facebook" | "tiktok" | "x";

/**
 * التحقق من صحة رابط التواصل الاجتماعي.
 */
export function isValidSocialUrl(
  raw: string | null | undefined,
  platform: SocialPlatform,
): boolean {
  if (!raw || typeof raw !== "string") return false;

  const trimmed = raw.trim();
  if (!/^https:\/\//i.test(trimmed)) return false;

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    if (url.port !== "") return false;

    return SOCIAL_ALLOWLIST[platform]?.has(url.hostname.toLowerCase()) ?? false;
  } catch {
    return false;
  }
}

/**
 * إنشاء رابط واتساب مع رسالة اختيارية.
 */
export function getWhatsAppLink(
  raw: string | null | undefined,
  message?: string,
): string | null {
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (!trimmed) return null;

  let baseUrl: string | null = null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);

      if (url.protocol !== "https:") return null;
      if (url.username || url.password) return null;
      if (url.port !== "") return null;

      const host = url.hostname.toLowerCase();
      const path = url.pathname;

      if (host === "wa.me") {
        const match = path.match(/^\/(\d{7,15})\/?$/);
        if (!match) return null;

        baseUrl = `https://wa.me/${match[1]}`;
      } else if (host === "api.whatsapp.com") {
        if (path.replace(/\/$/, "") !== "/send") return null;

        const phone = url.searchParams.get("phone");
        if (!phone || !/^\d{7,15}$/.test(phone)) return null;

        baseUrl = `https://wa.me/${phone}`;
      } else if (host === "chat.whatsapp.com") {
        const match = path.match(
          /^(?:\/invite)?\/([A-Za-z0-9_-]{20,25})\/?$/,
        );
        if (!match) return null;

        return `https://chat.whatsapp.com/${match[1]}`;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  } else {
    if (!/^\+?[\d\s-()]{6,20}$/.test(trimmed)) return null;

    let digits = trimmed.replace(/\D/g, "");
    if (!digits) return null;

    if (digits.startsWith("00")) digits = digits.slice(2);

    if (digits.length === 9 && digits.startsWith("7")) {
      digits = `967${digits}`;
    } else if (digits.length === 10 && digits.startsWith("07")) {
      digits = `967${digits.slice(1)}`;
    } else if (!(digits.length === 12 && digits.startsWith("967"))) {
      if (digits.length < 10 || digits.length > 15) return null;
    }

    baseUrl = `https://wa.me/${digits}`;
  }

  if (!baseUrl) return null;

  return message
    ? `${baseUrl}?text=${encodeURIComponent(message)}`
    : baseUrl;
}

/**
 * إنشاء رابط اتصال هاتفي بعد التحقق من الرقم.
 */
export function getPhoneLink(
  raw: string | null | undefined,
): string | null {
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();

  if (!/^\+?[\d\s-()]{6,20}$/.test(trimmed)) return null;

  const plusCount = (trimmed.match(/\+/g) ?? []).length;
  if (plusCount > 1) return null;
  if (plusCount === 1 && !trimmed.startsWith("+")) return null;

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;

  return `tel:${trimmed.startsWith("+") ? `+${digits}` : digits}`;
}
