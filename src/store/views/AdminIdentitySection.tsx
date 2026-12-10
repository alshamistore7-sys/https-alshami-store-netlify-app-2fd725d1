export function AdminIdentitySection() {
  const { profile, refreshSettings, showToast } = useShop();

  const [draft, setDraft] = useState(profile);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview("");
      return;
    }

    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const field = (
    key: keyof StoreProfile,
    label: string,
    multiline = false,
  ) => (
    <label
      className="flex min-w-0 flex-col gap-2 text-sm font-semibold"
      key={key}
    >
      {label}

      {multiline ? (
        <textarea
          aria-label={label}
          className="input-shop min-h-28"
          value={String(draft[key] ?? "")}
          onChange={(e) =>
            setDraft({ ...draft, [key]: e.target.value })
          }
        />
      ) : (
        <input
          aria-label={label}
          className="input-shop"
          value={String(draft[key] ?? "")}
          onChange={(e) => {
            setDraft({ ...draft, [key]: e.target.value });

            if (key === "logoUrl") {
              setLogoFile(null);
            }
          }}
        />
      )}
    </label>
  );

  function selectLogo(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("يرجى اختيار ملف صورة");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 10 ميجابايت");
      return;
    }

    setError("");
    setLogoFile(file);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const initial = profileSchema.safeParse(draft);

    if (!initial.success) {
      setError(initial.error.issues[0]?.message ?? "راجع البيانات");
      return;
    }

    setBusy(true);

    try {
      let nextProfile = initial.data;

      if (logoFile) {
        const logoUrl = await uploadImage(logoFile, "products");

        nextProfile = {
          ...initial.data,
          logoUrl,
        };
      }

      const parsed = profileSchema.safeParse(nextProfile);

      if (!parsed.success) {
        throw new Error(
          parsed.error.issues[0]?.message ?? "بيانات الشعار غير صالحة",
        );
      }

      const ok = await dbSaveSetting("store_profile", parsed.data);

      if (!ok) {
        throw new Error("تعذر حفظ الإعدادات؛ تحقق من صلاحية الحساب");
      }

      setDraft(parsed.data);
      setLogoFile(null);

      await refreshSettings();
      showToast("تم حفظ هوية المتجر والشعار بنجاح");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الحفظ");
    } finally {
      setBusy(false);
    }
  }

  const displayedLogo = logoPreview || draft.logoUrl;

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-8">
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">المظهر والواجهة</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          {field("name", "اسم المتجر")}
          {field("tagline", "وصف المتجر")}

          <div className="flex flex-col gap-3 text-sm font-semibold">
            <span>شعار المتجر</span>

            <div className="flex flex-wrap items-center gap-4">
              {displayedLogo ? (
                <img
                  src={displayedLogo}
                  alt="معاينة شعار المتجر"
                  className="h-24 w-24 rounded-full border bg-white p-2 object-contain"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border bg-card">
                  <Image className="text-muted-foreground" />
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2">
                  <Image size={18} />
                  رفع شعار من الهاتف

                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={busy}
                    onChange={(e) => {
                      selectLogo(e.target.files?.[0]);
                      e.currentTarget.value = "";
                    }}
                  />
                </label>

                {logoFile && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => setLogoFile(null)}
                  >
                    إلغاء الصورة المختارة
                  </Button>
                )}

                {draft.logoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      setLogoFile(null);
                      setDraft({ ...draft, logoUrl: "" });
                    }}
                  >
                    <X size={16} />
                    إزالة الشعار
                  </Button>
                )}
              </div>
            </div>

            {logoFile && (
              <p className="text-xs text-muted-foreground">
                تمت معاينة الصورة. سيُرفع الشعار عند الضغط على حفظ هوية المتجر.
              </p>
            )}
          </div>

          {field("logoUrl", "رابط الشعار (https)")}
          {field("faviconUrl", "رابط أيقونة الموقع (https)")}

          <label className="flex flex-col gap-2 text-sm font-semibold">
            اللون الرئيسي
            <input
              aria-label="اللون الرئيسي"
              type="color"
              className="h-11 w-20 cursor-pointer rounded border bg-card"
              value={draft.primaryColor}
              onChange={(e) =>
                setDraft({ ...draft, primaryColor: e.target.value })
              }
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold">
            اللون الثانوي
            <input
              aria-label="اللون الثانوي"
              type="color"
              className="h-11 w-20 cursor-pointer rounded border bg-card"
              value={draft.secondaryColor}
              onChange={(e) =>
                setDraft({ ...draft, secondaryColor: e.target.value })
              }
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold">
            خط المتجر
            <select
              className="input-shop"
              value={draft.font}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  font: e.target.value as StoreProfile["font"],
                })
              }
            >
              <option value="Cairo">القاهرة</option>
              <option value="Tajawal">تجوال</option>
              <option value="Marhey">مرحي</option>
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-6">
          {(
            [
              ["backgroundColor", "لون الخلفية"],
              ["accentColor", "لون اللمسات الذهبية"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex flex-col gap-2 text-sm font-semibold"
            >
              {label}
              <input
                aria-label={label}
                type="color"
                className="h-11 w-20 cursor-pointer rounded border bg-card"
                value={draft[key]}
                onChange={(e) =>
                  setDraft({ ...draft, [key]: e.target.value })
                }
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
