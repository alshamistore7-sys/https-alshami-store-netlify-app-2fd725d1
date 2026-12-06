import { useState } from "react";
import { Save, Plus, Image, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import { dbSaveSetting } from "@/store/lib/db";
import { profileSchema, currenciesSchema, type StoreProfile } from "@/store/lib/settings";

export function AdminIdentitySection() {
  const { profile, refreshSettings, showToast } = useShop();
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = (key: keyof StoreProfile, label: string, multiline = false) => (
    <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold" key={key}>
      {label}
      {multiline ? (
        <textarea
          aria-label={label}
          className="input-shop min-h-28"
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        />
      ) : (
        <input
          aria-label={label}
          className="input-shop"
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        />
      )}
    </label>
  );
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = profileSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "راجع البيانات");
      return;
    }
    setBusy(true);
    try {
      if (!(await dbSaveSetting("store_profile", parsed.data)))
        throw new Error("تعذر حفظ الإعدادات؛ تحقق من صلاحية الحساب");
      await refreshSettings();
      showToast("تم حفظ هوية المتجر");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الحفظ");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-8">
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">المظهر والواجهة</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("name", "اسم المتجر")}
          {field("tagline", "وصف المتجر")}
          {field("logoUrl", "رابط الشعار (https)")}
          {field("faviconUrl", "رابط أيقونة الموقع (https)")}
          <label className="flex flex-col gap-2 text-sm font-semibold">
            اللون الرئيسي
            <input
              aria-label="اللون الرئيسي"
              type="color"
              className="h-11 w-20 cursor-pointer rounded border bg-card"
              value={draft.primaryColor}
              onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            اللون الثانوي
            <input
              aria-label="اللون الثانوي"
              type="color"
              className="h-11 w-20 cursor-pointer rounded border bg-card"
              value={draft.secondaryColor}
              onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            خط المتجر
            <select
              className="input-shop"
              value={draft.font}
              onChange={(e) => setDraft({ ...draft, font: e.target.value as StoreProfile["font"] })}
            >
              <option value="Cairo">القاهرة</option>
              <option value="Tajawal">تجوال</option>
              <option value="Marhey">مرحي</option>
            </select>
          </label>
          <div className="flex items-center gap-3">
            {draft.logoUrl ? (
              <img className="h-16 w-16 object-contain" src={draft.logoUrl} alt="الشعار" />
            ) : (
              <Image className="text-muted-foreground" />
            )}
            <span className="break-words font-bold">{draft.name}</span>
            {draft.logoUrl && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="إزالة الشعار من الإعدادات"
                onClick={() => setDraft({ ...draft, logoUrl: "" })}
              >
                <X />
              </Button>
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-6">
          {(
            [
              ["backgroundColor", "لون الخلفية"],
              ["accentColor", "لون اللمسات الذهبية"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex flex-col gap-2 text-sm font-semibold">
              {label}
              <input
                aria-label={label}
                type="color"
                className="h-11 w-20 cursor-pointer rounded border bg-card"
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
      </section>
      <section className="space-y-5 border-t pt-6">
        <h2 className="text-xl font-bold">من نحن والمحتوى</h2>
        {field("aboutTitle", "عنوان صفحة من نحن")}
        {field("aboutText", "نص صفحة من نحن", true)}
      </section>
      <section className="space-y-5 border-t pt-6">
        <h2 className="text-xl font-bold">بيانات التواصل</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("phone", "الهاتف")}
          {field("whatsapp", "واتساب")}
          {field("email", "البريد الإلكتروني")}
          {field("address", "العنوان")}
          {field("hours", "أوقات العمل", true)}
        </div>
      </section>
      <section className="space-y-5 border-t pt-6">
        <h2 className="text-xl font-bold">روابط التواصل الاجتماعي</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("instagram", "إنستغرام")}
          {field("facebook", "فيسبوك")}
          {field("x", "إكس")}
          {field("tiktok", "تيك توك")}
        </div>
      </section>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button variant="shop" size="unstyled" type="submit" disabled={busy}>
        <Save size={18} />
        {busy ? "جارٍ الحفظ..." : "حفظ هوية المتجر"}
      </Button>
    </form>
  );
}
export function AdminCurrenciesSection() {
  const { currencies, refreshSettings, showToast } = useShop();
  const [draft, setDraft] = useState(currencies);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = currenciesSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "راجع العملات");
      return;
    }
    setBusy(true);
    try {
      if (!(await dbSaveSetting("currencies", parsed.data))) throw new Error("تعذر حفظ العملات");
      await refreshSettings();
      showToast("تم حفظ العملات وأسعار الصرف");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الحفظ");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="mx-auto max-w-4xl space-y-6" onSubmit={save}>
      <h2 className="text-2xl font-bold">العملات وأسعار الصرف</h2>
      <label className="flex max-w-sm flex-col gap-2 text-sm font-semibold">
        العملة الرئيسية للعرض
        <select
          aria-label="العملة الرئيسية للعرض"
          className="input-shop"
          value={draft.defaultCode}
          onChange={(e) => setDraft({ ...draft, defaultCode: e.target.value })}
        >
          {draft.items
            .filter((c) => c.enabled)
            .map((c) => (
              <option key={c.code} value={c.code}>
                {c.label} ({c.code})
              </option>
            ))}
        </select>
      </label>
      <p className="text-sm text-muted-foreground">
        أسعار الصرف لكل 1 ريال سعودي؛ أسعار المنتجات والطلبات السابقة محفوظة بمرجعها الحالي.
      </p>
      <div className="divide-y border-y">
        {draft.items.map((c, i) => {
          const update = (patch: Partial<typeof c>) =>
            setDraft({
              ...draft,
              items: draft.items.map((row, n) => (n === i ? { ...row, ...patch } : row)),
            });
          return (
            <div key={i} className="grid grid-cols-2 gap-3 py-5 sm:grid-cols-5">
              <label className="text-sm">
                الرمز
                <input
                  aria-label={`رمز العملة ${i + 1}`}
                  className="input-shop"
                  maxLength={3}
                  value={c.code}
                  disabled={c.code === "SAR"}
                  onChange={(e) => update({ code: e.target.value.toUpperCase() })}
                />
              </label>
              <label className="text-sm">
                الاسم
                <input
                  aria-label={`اسم العملة ${i + 1}`}
                  className="input-shop"
                  value={c.label}
                  onChange={(e) => update({ label: e.target.value })}
                />
              </label>
              <label className="text-sm">
                رمز العرض
                <input
                  aria-label={`رمز العرض ${i + 1}`}
                  className="input-shop"
                  value={c.symbol}
                  onChange={(e) => update({ symbol: e.target.value })}
                />
              </label>
              <label className="text-sm">
                سعر الصرف
                <input
                  aria-label={`سعر الصرف ${c.code}`}
                  className="input-shop"
                  type="number"
                  step="any"
                  min="0.000001"
                  disabled={c.code === "SAR"}
                  value={c.rate}
                  onChange={(e) => update({ rate: Number(e.target.value) })}
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={c.enabled}
                  disabled={c.code === "SAR" || c.code === draft.defaultCode}
                  onChange={(e) => update({ enabled: e.target.checked })}
                />
                مفعلة
              </label>
            </div>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setDraft({
              ...draft,
              items: [...draft.items, { code: "", label: "", symbol: "", rate: 1, enabled: true }],
            })
          }
        >
          <Plus size={18} />
          إضافة عملة
        </Button>
        <Button variant="shop" size="unstyled" type="submit" disabled={busy}>
          <Save size={18} />
          {busy ? "جارٍ الحفظ..." : "حفظ العملات"}
        </Button>
      </div>
    </form>
  );
}
