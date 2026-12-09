/**
 * نطاقات معتمدة لكل منصة — مطابقة دقيقة.
 */
const SOCIAL_ALLOWLIST: Record<string, Set<string>> = {
  instagram: new Set(["instagram.com", "www.instagram.com"]),
  facebook: new Set([
    "facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com",
    "fb.com", "www.fb.com",
  ]),
  tiktok: new Set(["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]),
  x: new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"]),
};

export type SocialPlatform = "instagram" | "facebook" | "tiktok" | "x";

/**
 * يتحقق من رابط اجتماعي لكل منصة محددة.
 * يرفض: HTTP، credentials، منافذ غير افتراضية، ونطاقات غير مطابقة.
 */
export function isValidSocialUrl(
  raw: string | null | undefined,
  platform: SocialPlatform
): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;

  // HTTPS فقط
  if (!/^https:\/\//i.test(trimmed)) return false;

  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return false;
    if (u.username || u.password) return false;
    if (u.port !== "") return false; // رفض أي منفذ صريح

    const hostname = u.hostname.toLowerCase();
    const allowed = SOCIAL_ALLOWLIST[platform];
    if (!allowed) return false;
    if (!allowed.has(hostname)) return false;

    return true;
  } catch {
    return false;
  }
}

/**
 * يتحقق من رابط واتساب أو يحوّل رقماً إلى رابط.
 * 
 * الصيغ المدعومة:
 * - https://wa.me/<number> (رقم دولي بدون رموز، 7-15 رقماً)
 * - https://api.whatsapp.com/send?phone=<number> (رقم دولي بدون رموز، 7-15 رقماً)
 * - https://chat.whatsapp.com/<code> أو /invite/<code> (رمز دعوة صالح)
 * - رقم خام (يمني محلي، يمني مع 0، يمني دولي، أو دولي عام)
 * 
 * يرفض: HTTP، credentials، منافذ غير افتراضية، نطاقات أخرى، روابط ناقصة.
 */
export function getWhatsAppLink(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1) رابط كامل
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);

      // HTTPS فقط
      if (u.protocol !== "https:") return null;

      // رفض credentials
      if (u.username || u.password) return null;

      // رفض المنافذ غير الافتراضية
      if (u.port !== "") return null;

      const host = u.hostname.toLowerCase();
      const path = u.pathname;

      // ===== wa.me =====
      if (host === "wa.me") {
        // المسار يجب أن يكون /<رقم> (7-15 رقماً)
        const match = path.match(/^\/(\d{7,15})\/?$/);
        if (!match) return null;
        return `https://wa.me/${match[1]}`;
      }

      // ===== api.whatsapp.com =====
      if (host === "api.whatsapp.com") {
        // المسار يجب أن يكون /send
        if (path.replace(/\/$/, "") !== "/send") return null;

        // يجب وجود معامل phone برقم صالح (7-15 رقماً)
        const phone = u.searchParams.get("phone");
        if (!phone || !/^\d{7,15}$/.test(phone)) return null;

        return `https://api.whatsapp.com/send?phone=${phone}`;
      }

      // ===== chat.whatsapp.com =====
      if (host === "chat.whatsapp.com") {
        // المسار: /<code> أو /invite/<code>
        // الرمز: أحرف وأرقام وشرطات سفلية، بطول معقول (20-25)
        const match = path.match(/^(?:\/invite)?\/([A-Za-z0-9_-]{20,25})\/?$/);
        if (!match) return null;
        return `https://chat.whatsapp.com/${match[1]}`;
      }

      // أي نطاق آخر مرفوض
      return null;
    } catch {
      return null;
    }
  }

  // 2) رقم خام — صيغة صارمة
  if (!/^\+?[\d\s\-()]{6,20}$/.test(trimmed)) return null;

  let digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;

  // إزالة 00 الدولية
  if (digits.startsWith("00")) digits = digits.slice(2);

  // يمني محلي (9 أرقام يبدأ بـ 7)
  if (digits.length === 9 && digits.startsWith("7")) {
    return `https://wa.me/967${digits}`;
  }

  // يمني مع 0 (10 أرقام يبدأ بـ 07)
  if (digits.length === 10 && digits.startsWith("07")) {
    return `https://wa.me/967${digits.slice(1)}`;
  }

  // يمني دولي كامل (967 + 9 أرقام)
  if (digits.length === 12 && digits.startsWith("967")) {
    return `https://wa.me/${digits}`;
  }

  // دولي عام (10-15 رقماً)
  if (digits.length >= 10 && digits.length <= 15) {
    return `https://wa.me/${digits}`;
  }

  return null;
}

/**
 * ينشئ رابط tel: بعد التحقق الصارم.
 */
export function getPhoneLink(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (!/^\+?[\d\s\-()]{6,20}$/.test(trimmed)) return null;

  const plusCount = (trimmed.match(/\+/g) || []).length;
  if (plusCount > 1) return null;
  if (plusCount === 1 && !trimmed.startsWith("+")) return null;

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 15) return null;

  const normalized = trimmed.startsWith("+") ? `+${digitsOnly}` : digitsOnly;
  return `tel:${normalized}`;
    }
