import { MessageCircle } from "lucide-react";
import { Link } from "./Link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer mt-5 border-t-4 border-[#157a7d] bg-gradient-to-b from-[#0e2c2f] to-[#081b1d] px-4 pt-6 pb-20 text-[#d6e6e8] lg:pb-6">
      <div className="mx-auto max-w-[480px] sm:max-w-xl md:max-w-3xl">
        {/* هوية المتجر */}
        <div className="footer-brand mb-5 text-center">
          <h4 className="text-base font-extrabold tracking-wide text-white">
            Alshami Store | الشامي ستور
          </h4>
          <p className="mt-1 text-xs text-[#a2c4c7]">
            وجهتك الأولى للعطور الفاخرة والتجميل والعناية الأصلية 100%
          </p>
        </div>

        {/* شبكة الروابط السريعة والسياسات */}
        <div className="footer-links-grid mb-5 grid grid-cols-2 gap-4 text-right text-xs">
          <div>
            <h5 className="mb-2.5 font-bold text-white">روابط سريعة</h5>
            <ul className="flex flex-col gap-1.5 text-[#b9d5d8]">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  الأكثر مبيعاً
                </Link>
              </li>
              <li>
                <Link to="/category/all" className="transition-colors hover:text-white">
                  وصل حديثاً
                </Link>
              </li>
              <li>
                <Link to="/offers" className="transition-colors hover:text-white">
                  العروض والتخفيضات
                </Link>
              </li>
              <li>
                <Link to="/account" className="transition-colors hover:text-white">
                  حسابي / طلباتي
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="mb-2.5 font-bold text-white">السياسات</h5>
            <ul className="flex flex-col gap-1.5 text-[#b9d5d8]">
              <li>
                <Link to="/policy/privacy" className="transition-colors hover:text-white">
                  سياسة الخصوصية
                </Link>
              </li>
                            <li>
                <Link to="/return-policy" className="transition-colors hover:text-white">
                  سياسة الإلغاء والإرجاع
                </Link>
              </li>

              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  منتج أصلي ومضمون
                </Link>
              </li>
              <li>
                <Link to="/policy/terms" className="transition-colors hover:text-white">
                  شروط الاستخدام
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* زر واتساب المباشر العريض الأخضر كما في لقطة الشاشة */}
        <div className="footer-contact-box mb-4">
          <a
            href="https://wa.me/967779771624"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-wa-btn flex w-full items-center justify-between rounded-xl bg-[#25D366] px-4 py-2.5 font-bold text-white shadow-md transition-all hover:bg-[#20ba5a] active:scale-98"
          >
            <span className="flex items-center gap-2 text-xs">
              <MessageCircle size={18} />
              واتساب مباشر
            </span>
            <span dir="ltr" className="text-xs font-extrabold tracking-wider">
              779771624
            </span>
          </a>
        </div>

        {/* سطر الحقوق */}
        <div className="footer-bottom border-t border-white/10 pt-3 text-center text-[10px] text-[#7da0a3]">
          © {currentYear} Alshami Store - جميع الحقوق محفوظة | متجر العطور والتجميل
        </div>
      </div>
    </footer>
  );
}
