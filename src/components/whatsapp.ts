export function getWhatsAppLink(
  raw: string | null | undefined,
  message?: string
): string | null {
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (!trimmed) return null;

  let baseUrl: string | null = null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);

      if (u.protocol !== "https:") return null;
      if (u.username || u.password) return null;
      if (u.port !== "") return null;

      const host = u.hostname.toLowerCase();
      const path = u.pathname;

      if (host === "wa.me") {
        const match = path.match(/^\/(\d{7,15})\/?$/);
        if (!match) return null;
        baseUrl = `https://wa.me/${match[1]}`;
      } else if (host === "api.whatsapp.com") {
        if (path.replace(/\/$/, "") !== "/send") return null;

        const phone = u.searchParams.get("phone");
        if (!phone || !/^\d{7,15}$/.test(phone)) return null;

        baseUrl = `https://wa.me/${phone}`;
      } else if (host === "chat.whatsapp.com") {
        const match = path.match(/^(?:\/invite)?\/([A-Za-z0-9_-]{20,25})\/?$/);
        if (!match) return null;

        // روابط المجموعات لا تدعم رسالة استفسار مسبقة.
        return `https://chat.whatsapp.com/${match[1]}`;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  } else {
    if (!/^\+?[\d\s\-()]{6,20}$/.test(trimmed)) return null;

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

  if (message) {
    return `${baseUrl}?text=${encodeURIComponent(message)}`;
  }

  return baseUrl;
}
