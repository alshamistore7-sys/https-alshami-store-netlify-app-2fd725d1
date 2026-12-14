import { useState, useEffect } from "react";
import {
  Save,
  Image as ImageIcon,
  Upload,
  Plus,
  Trash2,
  Check,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Smartphone,
  Monitor,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/store/context/ShopContext";
import { dbSaveSetting } from "@/store/lib/db";
import { uploadImage } from "@/store/lib/media";
import {
  heroBannersQuery,
  defaultHeroSettings,
  defaultBannerItem,
  type HeroBannerItem,
  type HeroBannerSettings,
} from "@/store/lib/hero-banner";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function AdminHeroBannerSection() {
  const { showToast, profile } = useShop();
  const queryClient = useQueryClient();
  const { data: remoteSettings, isLoading } = useQuery(heroBannersQuery);

  const [settings, setSettings] = useState<HeroBannerSettings>(defaultHeroSettings);
  const [selectedId, setSelectedId] = useState<string>("default");
  const [busy, setBusy] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (remoteSettings) {
      setSettings(remoteSettings);
      if (remoteSettings.banners.length > 0) {
        setSelectedId(remoteSettings.activeBannerId || (remoteSettings.banners[0]?.id ?? "default"));
      }
    }
  }, [remoteSettings]);

  const activeBanner =
    settings.banners.find((b) => b.id === selectedId) ??
    settings.banners[0] ??
    defaultBannerItem;

  function updateCurrentBanner(patch: Partial<HeroBannerItem>) {
    setSettings((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === activeBanner.id ? { ...b, ...patch } : b)),
    }));
  }

  async function handleFileUpload(file: File, target: "desktop" | "mobile") {
    if (!file.type.startsWith("image/")) {
      setError("الملف المختار ليس صورة صالحة");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 10 ميجابايت");
      return;
    }

    setError("");
    if (target === "desktop") setUploadingDesktop(true);
    else setUploadingMobile(true);

    try {
      const signedUrl = await uploadImage(file, "banners");
      if (target === "desktop") {
        updateCurrentBanner({ desktopImageUrl: signedUrl });
        showToast("تم رفع صورة الكمبيوتر بنجاح");
      } else {
        updateCurrentBanner({ mobileImageUrl: signedUrl });
        showToast("تم رفع صورة الهاتف بنجاح");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر رفع الصورة");
    } finally {
      if (target === "desktop") setUploadingDesktop(false);
      else setUploadingMobile(false);
    }
  }

  function handleAddBanner() {
    const newId = "banner-" + Date.now();
    const newItem: HeroBannerItem = {
      id: newId,
      title: `بانر إضافي ${settings.banners.length + 1}`,
      desktopImageUrl: activeBanner.desktopImageUrl || defaultBannerItem.desktopImageUrl,
      mobileImageUrl: "",
      desktopPosition: "center 55%",
      mobilePosition: "35% center",
      isActive: true,
      sortOrder: settings.banners.length,
    };

    setSettings((prev) => ({
      ...prev,
      banners: [...prev.banners, newItem],
    }));
    setSelectedId(newId);
    showToast("تمت إضافة شريحة بانر جديدة");
  }

  function handleDeleteBanner(id: string) {
    if (settings.banners.length <= 1) {
      setError("لا يمكن حذف البانر الأخير في المتجر لضمان عدم ترك الواجهة فارغة");
      return;
    }

    const filtered = settings.banners.filter((b) => b.id !== id);
    const nextActive = filtered[0]?.id;
    if (!nextActive) return;

    setSettings((prev) => ({
      ...prev,
      banners: filtered,
      activeBannerId: prev.activeBannerId === id ? nextActive : prev.activeBannerId,
    }));

    if (selectedId === id) {
      setSelectedId(nextActive);
    }
    showToast("تم حذف البانر");
  }

  function handleMove(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= settings.banners.length) return;

    const list = [...settings.banners];
    const temp = list[index];
    const target = list[targetIndex];
    if (!temp || !target) return;
    list[index] = target;
    list[targetIndex] = temp;

    const reordered = list.map((item, idx) => ({ ...item, sortOrder: idx }));
    setSettings((prev) => ({ ...prev, banners: reordered }));
  }

  async function handleSave() {
    setError("");
    setBusy(true);

    try {
      const payload: HeroBannerSettings = {
        ...settings,
        banners: settings.banners.map((b, idx) => ({ ...b, sortOrder: idx })),
      };

      const ok = await dbSaveSetting("hero_banners", payload);
      if (!ok) {
        throw new Error("تعذر حفظ إعدادات البانر في قاعدة البيانات");
      }

      await queryClient.invalidateQueries({ queryKey: ["hero-banners"] });
      await queryClient.invalidateQueries({ queryKey: ["store-settings"] });

      showToast("تم حفظ واجهة الصفحة الرئيسية بنجاح");
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ أثناء الحفظ");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return <p className="p-8 text-center text-muted-foreground">جارٍ تحميل إعدادات الواجهة...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-ink-900">إدارة واجهة الصفحة الرئيسية</h2>
          <p className="text-sm text-muted-foreground">
            التحكم بصور خلفية واجهة المتجر وارتفاعها، وصور الهاتف والكمبيوتر، والتبديل التلقائي.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleAddBanner} disabled={busy}>
            <Plus size={16} /> إضافة شريحة
          </Button>

          <Button variant="shop" size="sm" onClick={handleSave} disabled={busy}>
            <Save size={16} /> {busy ? "جارٍ الحفظ..." : "حفظ التغييرات"}
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-semibold text-destructive">
          {error}
        </div>
      )}

      {/* شريط اختيار وإدارة شرائح البانر */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold text-ink-900">قائمة الشرائح ({settings.banners.length})</span>
          <span className="text-xs text-muted-foreground">حدد شريحة لتعديل صورتها أو تعيينها كنشطة</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {settings.banners.map((b, index) => {
            const isSelected = b.id === selectedId;
            const isMainActive = b.id === settings.activeBannerId;

            return (
              <div
                key={b.id}
                onClick={() => setSelectedId(b.id)}
                className={`relative flex cursor-pointer flex-col gap-2.5 rounded-xl border p-3 transition-all ${
                  isSelected
                    ? "border-brand-600 bg-brand-50/40 shadow-sm ring-2 ring-brand-500/20"
                    : "border-border/60 bg-background hover:border-border"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-ink-900">{b.title}</span>
                  <div className="flex items-center gap-1">
                    {isMainActive && (
                      <span className="rounded-md bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        النشطة
                      </span>
                    )}
                    {!b.isActive && (
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        معطلة
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative h-20 w-full overflow-hidden rounded-lg border bg-muted/40">
                  <img
                    src={b.desktopImageUrl}
                    alt={b.title}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: b.desktopPosition }}
                  />
                </div>

                <div className="mt-1 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMove(index, "up");
                      }}
                      title="تحريك لأعلى"
                    >
                      <MoveUp size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === settings.banners.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMove(index, "down");
                      }}
                      title="تحريك لأسفل"
                    >
                      <MoveDown size={14} />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-brand-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSettings((p) => ({ ...p, activeBannerId: b.id }));
                        showToast(`تم تعيين "${b.title}" كصورة رئيسية`);
                      }}
                      title="تعيين كصورة رئيسية نشطة"
                    >
                      <Check size={14} />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      disabled={settings.banners.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteBanner(b.id);
                      }}
                      title="حذف البانر"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* تفاصيل وتعديل الشريحة المحددة */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
          <h3 className="text-lg font-bold text-ink-900">تعديل الشريحة: {activeBanner.title}</h3>

          <div className="space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              اسم تعريفي للشريحة
              <input
                className="input-shop"
                value={activeBanner.title}
                onChange={(e) => updateCurrentBanner({ title: e.target.value })}
              />
            </label>

            {/* رفع صورة الكمبيوتر */}
            <div className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Monitor size={16} /> صورة الكمبيوتر والشاشات الكبيرة
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  className="input-shop text-xs ltr"
                  placeholder="رابط الصورة أو مسار التخزين"
                  value={activeBanner.desktopImageUrl}
                  onChange={(e) => updateCurrentBanner({ desktopImageUrl: e.target.value })}
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold hover:bg-muted">
                  <Upload size={14} />
                  {uploadingDesktop ? "جارٍ الرفع..." : "رفع من الجهاز"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={uploadingDesktop || busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "desktop");
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>موضع الصورة:</span>
                <select
                  className="rounded-lg border bg-background px-2 py-1 text-xs"
                  value={activeBanner.desktopPosition}
                  onChange={(e) => updateCurrentBanner({ desktopPosition: e.target.value })}
                >
                  <option value="center 55%">وسط (الافتراضي 55%)</option>
                  <option value="center center">وسط تام</option>
                  <option value="center top">أعلى الوسط</option>
                  <option value="center bottom">أسفل الوسط</option>
                </select>
              </div>
            </div>

            {/* رفع صورة الهاتف المستقلة */}
            <div className="space-y-2 border-t pt-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Smartphone size={16} /> صورة الهاتف المحمول (اختيارية)
              </span>
              <p className="text-xs text-muted-foreground">
                إذا تركت فارغة، سيتم استخدام صورة الكمبيوتر مع ملاءمة العرض تلقائياً.
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  className="input-shop text-xs ltr"
                  placeholder="رابط صورة الهاتف"
                  value={activeBanner.mobileImageUrl || ""}
                  onChange={(e) => updateCurrentBanner({ mobileImageUrl: e.target.value })}
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold hover:bg-muted">
                  <Upload size={14} />
                  {uploadingMobile ? "جارٍ الرفع..." : "رفع للهاتف"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={uploadingMobile || busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "mobile");
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>موضع صورة الهاتف:</span>
                <select
                  className="rounded-lg border bg-background px-2 py-1 text-xs"
                  value={activeBanner.mobilePosition}
                  onChange={(e) => updateCurrentBanner({ mobilePosition: e.target.value })}
                >
                  <option value="35% center">35% وسط (الافتراضي)</option>
                  <option value="center center">وسط تام</option>
                  <option value="top center">أعلى</option>
                  <option value="bottom center">أسفل</option>
                </select>
              </div>
            </div>

            {/* تفعيل أو تعطيل الشريحة */}
            <div className="flex items-center justify-between border-t pt-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border"
                  checked={activeBanner.isActive}
                  onChange={(e) => updateCurrentBanner({ isActive: e.target.checked })}
                />
                تفعيل عرض هذه الشريحة
              </label>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSettings((p) => ({ ...p, activeBannerId: activeBanner.id }));
                  showToast("تم تعيين الشريحة كافتراضية");
                }}
              >
                تعيين كنشطة أولاً
              </Button>
            </div>
          </div>
        </div>

        {/* إعدادات العرض والتبديل التلقائي والمعاينة */}
        <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
          <h3 className="text-lg font-bold text-ink-900">إعدادات الحركة والارتفاع</h3>

          <div className="space-y-4">
            <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-bold">
                <span className="flex items-center gap-2">
                  <RotateCw size={18} className="text-brand-600" />
                  تفعيل التبديل التلقائي بين الشرائح
                </span>
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded border-border text-brand-600"
                  checked={settings.autoRotate}
                  onChange={(e) => setSettings({ ...settings, autoRotate: e.target.checked })}
                />
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                عند الإيقاف، تُعرض فقط الصورة المحددة كـ «نشطة». النظام يحترم تلقائياً خيار تقليل الحركة للمستخدمين.
              </p>

              {settings.autoRotate && (
                <div className="mt-4 flex items-center gap-3 border-t pt-3 text-sm">
                  <span>مدة التبديل بين الصور:</span>
                  <input
                    type="number"
                    min="2"
                    max="60"
                    className="input-shop w-20 text-center"
                    value={settings.rotateIntervalSec}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        rotateIntervalSec: Math.max(2, Number(e.target.value) || 5),
                      })
                    }
                  />
                  <span className="text-xs text-muted-foreground">ثوانٍ</span>
                </div>
              )}
            </div>

            {/* ضبط الارتفاع المصغر */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                ارتفاع الهاتف (الافتراضي 290px)
                <input
                  type="number"
                  min="240"
                  max="420"
                  className="input-shop"
                  value={settings.mobileHeight}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      mobileHeight: Number(e.target.value) || 290,
                    })
                  }
                />
                <span className="text-[10px] text-muted-foreground">نطاق ملائم: 280–320 بكسل</span>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                ارتفاع الكمبيوتر (الافتراضي 390px)
                <input
                  type="number"
                  min="320"
                  max="550"
                  className="input-shop"
                  value={settings.desktopHeight}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      desktopHeight: Number(e.target.value) || 390,
                    })
                  }
                />
                <span className="text-[10px] text-muted-foreground">نطاق ملائم: 380–410 بكسل</span>
              </label>
            </div>

            {/* صندوق معاينة فورية مصغرة */}
            <div className="space-y-1.5 border-t pt-3">
              <span className="text-xs font-bold text-ink-900">معاينة الواجهة قبل الحفظ:</span>
              <div
                className="relative flex w-full items-center overflow-hidden rounded-xl border bg-ink-950 p-4 text-white shadow-inner"
                style={{ height: "180px" }}
              >
                <img
                  src={activeBanner.desktopImageUrl}
                  alt="معاينة"
                  className="absolute inset-0 h-full w-full object-cover opacity-60"
                  style={{ objectPosition: activeBanner.desktopPosition }}
                />
                <div className="relative z-10 max-w-xs space-y-1">
                  <span className="text-[10px] font-bold text-brand-200">إصدارات جديدة حصرياً</span>
                  <h4 className="text-base font-extrabold">{profile.name}</h4>
                  <p className="line-clamp-2 text-[11px] text-brand-50">{profile.tagline}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
