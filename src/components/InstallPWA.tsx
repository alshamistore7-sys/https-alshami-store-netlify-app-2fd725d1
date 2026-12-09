import { useEffect, useState } from "react";
import { Download, Share, MoreVertical } from "lucide-react";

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
  // iPadOS 13+ يظهر كـ MacIntel مع شاشة لمس
  if (
    typeof navigator.maxTouchPoints === "number" &&
    navigator.maxTouchPoints > 1 &&
    /macintosh|mac os x/i.test(ua)
  ) {
    return true;
  }
  return false;
}

function isSafariOnIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  if (!isIOS()) return false;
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
  
  const nav = window.navigator as NavigatorWithStandalone;
  if (nav.standalone === true) return true;
  return false;
}

export function InstallPWA({ variant = "inline" }: { variant?: "inline" | "footer" }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsInstalled(isStandalone());

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // تجنب Hydration Mismatch
  if (!mounted || isInstalled) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") setIsInstalled(true);
    } catch (err) {
      console.warn("Install prompt failed:", err);
    } finally {
      setDeferredPrompt(null);
    }
  };

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className={
          variant === "footer"
            ? "inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#e4d4a7] text-[#2b2723] text-sm font-bold hover:bg-[#d4bf8a] transition"
            : "flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-[#287b79] text-white text-sm font-bold hover:bg-[#1f6361] transition"
        }
      >
        <Download className="w-4 h-4" /> تثبيت التطبيق
      </button>
    );
  }

  const isIOSDevice = isIOS();
  const isSafariIOS = isSafariOnIOS();

  // iOS Safari: إرشادات الإضافة
  if (isIOSDevice && isSafariIOS) {
    return (
      <div className="bg-white border border-[#e9e4db] p-3 rounded-xl text-xs text-[#524a43] max-w-sm mx-auto text-right">
        <p className="mb-1 font-bold">لإضافة التطبيق:</p>
        <p className="flex items-center gap-1 flex-wrap">
          اضغط <Share className="w-3.5 h-3.5 text-[#287b79]" /> ثم "إضافة إلى الشاشة الرئيسية"
        </p>
      </div>
    );
  }

  // iOS متصفح آخر
  if (isIOSDevice && !isSafariIOS) {
    return (
      <div className="bg-white border border-[#e9e4db] p-3 rounded-xl text-xs text-[#524a43] max-w-sm mx-auto text-right">
        لإضافة التطبيق على iPhone، افتح هذا الموقع في متصفح{" "}
        <strong className="text-[#6b2f4f]">Safari</strong> ثم اضغط زر المشاركة.
      </div>
    );
  }

  // Android بدون prompt أو متصفحات أخرى
  return (
    <div className="bg-white border border-[#e9e4db] p-3 rounded-xl text-xs text-[#524a43] max-w-sm mx-auto text-right">
      <p className="flex items-center gap-1 flex-wrap">
        <MoreVertical className="w-3.5 h-3.5 text-[#287b79]" />
        افتح قائمة المتصفح واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"
      </p>
    </div>
  );
}
