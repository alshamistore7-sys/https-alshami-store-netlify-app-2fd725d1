import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { rowsToCsv } from "@/store/lib/backup";

const TABLES = ["products", "categories", "brands", "product_options", "orders", "order_items", "order_events", "customers", "coupons", "banners", "reviews", "delivery_zones", "payment_methods", "app_settings", "audit_logs"] as const;
const LABELS = ["المنتجات", "الأقسام", "الماركات", "الألوان والمقاسات", "الطلبات", "عناصر الطلبات", "سجل الطلبات", "العملاء", "الكوبونات", "البانرات", "التقييمات", "مناطق التوصيل", "طرق الدفع", "الإعدادات", "سجل التدقيق"];
export function AdminRecoverySection() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function download(table: (typeof TABLES)[number]) {
    setBusy(true); setMessage("");
    try {
      const { data: role, error: roleError } = await supabase.rpc("admin_role");
      if (roleError || role !== "owner") throw new Error("التصدير للمدير العام فقط");
      const rows: Record<string, unknown>[] = [];
      for (let from = 0; ; from += 500) {
        const { data, error } = await supabase.from(table).select("*").order(table === "app_settings" ? "key" : "id").range(from, from + 499);
        if (error) throw new Error("تعذر التصدير، لم يتم تنزيل ملف ناقص");
        rows.push(...(data as Record<string, unknown>[]));
        if (data.length < 500) break;
      }
      const url = URL.createObjectURL(new Blob([rowsToCsv(rows)], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a"); a.href = url; a.download = `alshami-${table}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`تم تصدير ${rows.length} سجل. هذا تصدير جدول وليس نسخة استعادة كاملة.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "تعذر التصدير"); }
    finally { setBusy(false); }
  }
  return <section className="flex flex-col gap-6">
    <h2 className="text-xl font-bold">النسخ الاحتياطي والاستعادة الآمنة</h2>
    <div className="border-y py-5">
      <h3 className="mb-3 font-bold">نسخة كاملة تشمل حسابات المستخدمين</h3>
      <p>من More ← Database ← Manage ← Settings، اختر Export project data ثم Export data، وفي بطاقة Database اختر Export ثم Start export. نزّل النسخة من رابط البريد أو من More ← Storage.</p>
      <p className="mt-3">تشمل بنية قاعدة البيانات وبياناتها وحسابات المستخدمين مع كلمات المرور المشفّرة. لا تشمل الصور والملفات، أو الأسرار، أو إعدادات مزودي تسجيل الدخول أو ملفات الوظائف.</p>
      <p className="mt-3">نزّل ملفات الصور والملفات الأخرى بشكل مستقل من More ← Storage، واحتفظ بملفات المشروع في المستودع. لا تُشارك النسخة مع غير المخوّلين.</p>
    </div>
    <div className="border-b pb-5">
      <h3 className="mb-3 font-bold">الاستعادة</h3>
      <p>النسخ اليومية متاحة من More ← Database ← Manage ← Backups. استعادة لقطة يومية تُرجع قاعدة المشروع نفسها، بما فيها البنية والبيانات، وتفقد التغييرات بعد توقيت اللقطة. صدّر الحالة الحالية أولاً؛ قد تتوقف قاعدة البيانات لبضع دقائق، ويجب فحص توافق المتجر بعدها.</p>
      <p className="mt-3">النسخ اليومية والتصدير لا يحفظان ملفات التخزين. لا توجد استعادة للحظة زمنية عشوائية أو استعادة جزئية من هذه الشاشة. استيراد ملف JSON مباشرة إلى الطلبات معطّل لحماية المخزون والعلاقات والصلاحيات.</p>
    </div>
    <h3 className="font-bold">تصدير جدول CSV — ليس نسخة كاملة</h3>
    <div className="flex flex-wrap gap-3">{TABLES.map((table, index) => <Button key={table} variant="outline" disabled={busy} onClick={() => void download(table)}><Download />{LABELS[index]}</Button>)}</div>
    {message && <p role="status">{message}</p>}
  </section>;
}