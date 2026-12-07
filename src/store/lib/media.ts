import { supabase } from "@/integrations/supabase/client";

export const MEDIA_BUCKET = "store-media";
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

/** Uploads an image to the private media bucket and returns a long-lived signed https URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("الملف ليس صورة");
  if (file.size > 10 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 10 ميجابايت");
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) throw new Error("تعذر رفع الصورة: لا تملك صلاحية أو انقطع الاتصال");
  const signed = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, TEN_YEARS);
  if (signed.error || !signed.data) throw new Error("تعذر إنشاء رابط الصورة");
  return signed.data.signedUrl;
}

/** Path inside the bucket for a signed URL we issued, or null for external images. */
export function mediaPath(url: string): string | null {
  const m = url.match(/\/object\/sign\/store-media\/([^?]+)/);
  return m?.[1] ? decodeURIComponent(m[1]) : null;
}

export async function removeImage(url: string) {
  const p = mediaPath(url);
  if (p) await supabase.storage.from(MEDIA_BUCKET).remove([p]);
}
