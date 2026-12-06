import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useShop } from "@/store/context/ShopContext";
export function AdminBackupSection() {
  const { showToast } = useShop();
  const [busy, setBusy] = useState(false);
  async function download(table: "products" | "orders" | "customers" | "app_settings") {
    setBusy(true);
    const { data, error } = await supabase
      .from(table)
      .select(table === "orders" ? "*,order_items(*)" : "*")
      .order(table === "app_settings" ? "key" : "created_at")
      .limit(1000);
    setBusy(false);
    if (error) {
      showToast("تعذر التصدير");
      return;
    }
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = table + ".json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section>
      <h2 className="mb-6 text-xl">تصدير البيانات</h2>
      <div className="flex flex-wrap gap-3">
        {(["products", "orders", "customers", "app_settings"] as const).map((table, i) => (
          <Button key={table} variant="outline" disabled={busy} onClick={() => download(table)}>
            <Download />
            {["المنتجات", "الطلبات", "العملاء", "الإعدادات"][i]}
          </Button>
        ))}
      </div>
    </section>
  );
}
