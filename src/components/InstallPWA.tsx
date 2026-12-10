import { useEffect, useState } from "react";
import { Download, Share, MoreVertical, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;

  const ua = navigator.userAgent;

  if (/iphone|ipad|ipod/i.test(ua)) return true;

  return (
    navigator.maxTouchPoints > 1 &&
    /macintosh|mac os x/i.test(ua)
  );
}

function isSafariOnIOS(): boolean {
  if (typeof navigator === "undefined" || !isIOS()) return false;

  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/(crios|fxios|edgios)/i.test(ua);
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;

  if (typeof window.matchMedia === "function") {
    if (window.matchMedia("(display-mode: standalone)").matches) return true;
    if (window.matchMedia("(display-mode: fullscreen)").matches) return true;
    if (window.matchMedia("(display-mode: minimal-ui)").matches) return true;
  }

  return (window.navigator as NavigatorWithStandalone).standalone === true;
}

export function InstallPWA({
  variant = "inline",
}: {
  variant?: "inline" | "footer";
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [isInstalled, setIsInstalled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsInstalled(isStandalone());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!mounted || isInstalled) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setIsOpen(false);
      }
    } catch (error) {
      console.warn("Install prompt failed:", error);
    } finally {
      setDeferredPrompt(null);
    }
  };

  const isIOSDevice = isIOS();
  const isSafariIOS = isSafariOnIOS();

  const buttonClass =
    variant === "footer"
      ? "inline-flex items-center justify-center gap-2 rounded-full bg-[#e4d4a7] px-6 py-2.5 text-sm font-bold text-[#2b2723] transition hover:bg-[#d4bf8a]"
      : "flex w-full items-center justify-center gap-2 rounded-lg bg-[#287b79] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1f6361]";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={buttonClass}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Download className="h-4 w-4" />
        تثبيت التطبيق
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-pwa-title"
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-right text-[#524a43] shadow-2xl"
            dir="rtl"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="إغلاق"
              className="absolute left-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>

            <h3 id="install-pwa-title" className="mb-4 pl-8 text-lg font-bold text-[#6b2f4f]">
              تثبيت الشامي ستور
            </h3>

            {deferredPrompt ? (
              <>
                <p className="mb-5 text-sm leading-7">
                  أضف متجرنا إلى شاشة هاتفك لتتمكن من الوصول إليه بسهولة.
                </p>

                <button
                  type="button"
                  onClick={handleInstall}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#287b79] px-4 py-3 font-bold text-white"
                >
                  <Download size={18} />
                  تثبيت التطبيق الآن
                </button>
              </>
            ) : isIOSDevice && isSafariIOS ? (
              <div className="text-sm leading-8">
                <p className="mb-2">لإضافة المتجر إلى الشاشة الرئيسية:</p>
                <p className="flex items-center gap-2">
                  1. اضغط زر المشاركة
                  <Share className="h-5 w-5 text-[#287b79]" />
                </p>
                <p>2. اختر «إضافة إلى الشاشة الرئيسية».</p>
                <p>3. اضغط «إضافة» لإكمال العملية.</p>
              </div>
            ) : isIOSDevice ? (
              <p className="text-sm leading-8">
                افتح الموقع في متصفح Safari، ثم اضغط زر المشاركة واختر «إضافة إلى الشاشة الرئيسية».
              </p>
            ) : (
              <div className="text-sm leading-8">
                <p className="mb-2">لتثبيت المتجر على هاتفك:</p>
                <p className="flex items-center gap-2">
                  1. افتح قائمة المتصفح
                  <MoreVertical className="h-5 w-5 text-[#287b79]" />
                </p>
                <p>2. اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» إذا ظهر الخيار.</p>
                <p>3. أكّد الإضافة.</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-5 w-full rounded-xl border border-[#e9e4db] px-4 py-2.5 text-sm font-bold hover:bg-gray-50"
            >
              إغلاق
            </button>
          </section>
        </div>
      )}
    </>
  );
}
