import { useState } from "react";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { StatusBadge } from "./CustomerPages";

export function TrackOrderPage() {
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
    setBusy(true);
    setMessage("");
    const { data, error } = await supabase.rpc("track_order", { number, phone });
    setBusy(false);
    setResult(data as typeof result);
    if (error || !data) setMessage("لم نجد طلباً يطابق رقم الطلب والهاتف");
  }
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
            onChange={(e) => setNumber(e.target.value)}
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
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </label>
        <Button variant="shop" size="unstyled" disabled={busy}>
          {busy ? "جارٍ البحث..." : "بحث"}
        </Button>
      </form>
      {message && <p className="mt-6 text-destructive">{message}</p>}
      {result && (
        <div className="mt-8 border-t pt-6">
          <p className="mb-4 font-bold" dir="ltr">
            {result.order_number}
          </p>
          <StatusBadge status={result.status} />
          <p className="mt-4 text-sm text-muted-foreground">
            {new Date(result.created_at).toLocaleDateString("ar")}
          </p>
        </div>
      )}
    </section>
  );
}
