import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "@/store/components/Link";

export function LoginPage({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useShop();
  const [mode, setMode] = useState<"login" | "register" | "reset" | "setup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setMode("setup");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setMode("setup");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const redirect = window.location.origin + "/login";
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirect,
        });
        if (error) throw error;
        setMessage("إذا كان البريد مسجلاً فستصلك رسالة لتأكيد ملكيته واختيار كلمة مرور جديدة.");
      } else if (mode === "setup") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("تم تعيين كلمة المرور");
        onSuccess();
      } else if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: redirect },
        });
        if (error) throw error;
        setMessage("افتح رسالة التأكيد في بريدك لإكمال إنشاء الحساب.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onSuccess();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر تسجيل الدخول");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin + "/login",
    });
    if (result.error) setMessage(result.error.message);
    else if (!result.redirected) onSuccess();
    setBusy(false);
  }
  return (
    <section className="form-page">
      <h1>
        {mode === "setup"
          ? "اختيار كلمة مرور جديدة"
          : mode === "reset"
            ? "استعادة الحساب"
            : mode === "register"
              ? "إنشاء حساب جديد"
              : "تسجيل الدخول"}
      </h1>
      {user && mode !== "setup" && (
        <p className="mt-4">
          أهلاً {user.name} —{" "}
          <Link to="/account" className="text-primary">
            حسابي
          </Link>
        </p>
      )}
      <div className="segmented">
        <Button
          variant={mode === "login" ? "default" : "outline"}
          onClick={() => {
            setMode("login");
            setMessage("");
          }}
        >
          دخول
        </Button>
        <Button
          variant={mode === "register" ? "default" : "outline"}
          onClick={() => {
            setMode("register");
            setMessage("");
          }}
        >
          حساب جديد
        </Button>
      </div>
      <form onSubmit={submit}>
        {mode === "register" && (
          <label>
            الاسم الكامل
            <input
              className="input-shop"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        )}
        {mode !== "setup" && (
          <label>
            البريد الإلكتروني
            <input
              type="email"
              dir="ltr"
              required
              className="input-shop"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        {mode !== "reset" && (
          <label>
            كلمة المرور
            <input
              type="password"
              dir="ltr"
              required
              minLength={6}
              className="input-shop"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {message && (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
        <Button variant="shop" size="unstyled" type="submit" disabled={busy}>
          {busy
            ? "جارٍ المتابعة..."
            : mode === "reset"
              ? "إرسال رابط التحقق"
              : mode === "setup"
                ? "حفظ كلمة المرور"
                : mode === "register"
                  ? "إنشاء الحساب"
                  : "تسجيل الدخول"}
        </Button>
      </form>
      <Button
        variant="link"
        className="mt-3"
        onClick={() => {
          setMode("reset");
          setMessage("");
        }}
      >
        نسيت كلمة المرور؟
      </Button>
      {(mode === "login" || mode === "register") && (
        <div className="mt-6 flex flex-col gap-3">
          <Button variant="google" disabled={busy} onClick={() => social("google")}>
            <GoogleMark />
            المتابعة باستخدام Google
          </Button>
          <Button
            variant="outline"
            className="h-11"
            disabled={busy}
            onClick={() => social("lovable")}
          >
            <LovableMark className="size-[18px]" />
            المتابعة باستخدام Lovable
          </Button>
        </div>
      )}
      <p className="mt-6 text-xs text-muted-foreground">
        بالمتابعة توافق على <Link to="/policy/terms">الشروط والأحكام</Link> و
        <Link to="/policy/privacy">سياسة الخصوصية</Link>.
      </p>
    </section>
  );
}
function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}
