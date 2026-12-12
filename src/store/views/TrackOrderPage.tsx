import { useState } from "react";
import { Truck, CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { StatusBadge, statusLabel } from "./CustomerPages";
import { normalizeYemenPhone } from "@/store/lib/catalog-rules";
import { getWhatsAppLink } from "@/components/whatsapp";
import { useShop } from "@/store/context/ShopContext";

const steps = ["pending", "confirmed", "preparing", "shipped", "delivered"];

function isTrackingResult(value: unknown): value is { order_number: string; status: string; created_at: string } {
  if (!value || typeof value !== "object") return false;
  return "order_number" in value && typeof value.order_number === "string"
    && "status" in value && typeof value.status === "string"
    && "created_at" in value && typeof value.created_at === "string"
    && Number.isFinite(Date.parse(value.created_at));
}

export function TrackOrderPage() {
  const { profile } = useShop();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    order_number: string;
    status: string;
    created_at: string;
  } | null>(null);
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setResult(null);
    const normalizedPhone = normalizeYemenPhone(phone);
    if (!number.trim() || !normalizedPhone) {
      setMessage("أدخل رقم الطلب ورقم جوال يمني صحيح");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await supabase.rpc("track_order", { number: number.trim(), phone: normalizedPhone });
      if (error || !isTrackingResult(data)) {
        setMessage("لم نجد طلباً يطابق رقم الطلب والهاتف");
        return;
      }
      setResult(data);
    } catch {
      setMessage("تعذر الاتصال، حاول مجدداً");
    } finally {
      setBusy(false);
    }
  }
  const currentStep = result ? steps.indexOf(result.status) : -1;
  const whatsappUrl = result ? getWhatsAppLink(profile.whatsapp, `مرحباً، أود الاستفسار عن الطلب رقم ${result.order_number}`) : null;
  return (
    <section className="form-page">
      <Truck className="mb-4 text-primary" size={36} />
      <h1>تتبع الطلبات</h1>
      <form onSubmit={submit}>
        <label>
          رقم الطلب
          <input
            className="input-shop"
            dir="ltr"
            value={number}
            disabled={busy}
            onChange={(e) => { setNumber(e.target.value); setResult(null); setMessage(""); }}
            required
          />
        </label>
        <label>
          رقم الجوال المسجل في الطلب
          <input
            className="input-shop"
            dir="ltr"
            type="tel"
            value={phone}
            disabled={busy}
            onChange={(e) => { setPhone(e.target.value); setResult(null); setMessage(""); }}
            required
          />
        </label>
        <Button variant="shop" size="unstyled" disabled={busy}>
          {busy ? "جارٍ البحث..." : "بحث"}
        </Button>
      </form>
      {message && <p role="alert" className="mt-6 text-destructive">{message}</p>}
      {result && (
        <div className="mt-8 border-t pt-6">
          <p className="mb-4 font-bold" dir="ltr">
            {result.order_number}
          </p>
          <StatusBadge status={result.status} />
          <p className="mt-4 text-sm text-muted-foreground">
            تاريخ الطلب: {new Date(result.created_at).toLocaleDateString("ar")}
          </p>
          {currentStep >= 0 && (
            <ol aria-label="مراحل الطلب" className="mt-6 space-y-4">
              {steps.map((step, index) => (
                <li key={step} aria-current={index === currentStep ? "step" : undefined} className="flex items-center gap-3">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${index <= currentStep ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    {index < currentStep ? <CheckCircle2 size={18} aria-hidden="true" /> : index + 1}
                  </span>
                  <span className={index === currentStep ? "font-bold text-primary" : "text-muted-foreground"}>
                    {statusLabel(step)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {whatsappUrl && (
            <Button variant="outline" className="mt-6 gap-2" asChild>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} /> استفسار عبر واتساب
              </a>
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
