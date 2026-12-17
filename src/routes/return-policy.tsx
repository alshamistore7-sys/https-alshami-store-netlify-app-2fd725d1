import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@/store/components/Link";
import { pageHead, profileFromMatches } from "@/store/metadata";
import {
  XCircle,
  RotateCcw,
  Coins,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  Phone,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/return-policy")({
  head: ({ matches }) =>
    pageHead(
      "سياسة الإلغاء والإرجاع",
      "شروط تنظيم إلغاء الطلبات وإرجاع المنتجات في الشامي ستور للعطور والتجميل",
      false,
      profileFromMatches(matches),
    ),
  component: ReturnPolicyPage,
});

function ReturnPolicyPage() {
  const whatsappUrl = "https://wa.me/967779771624";

  return (
    <div className="min-h-screen bg-[#f8fafb] py-6 pb-28 text-[#1f2a2d] lg:py-10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {/* زر العودة */}
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#157a7d] hover:underline"
        >
          <ArrowRight size={14} />
          العودة للرئيسية
        </Link>

        {/* ترويسة الصفحة */}
        <div className="mb-6 text-center">
          <span className="inline-block rounded-full bg-[#e6f4f5] px-3 py-1 text-[11px] font-extrabold text-[#157a7d]">
            الشامي ستور | Alshami Store
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0e2c2f] sm:text-3xl">
            سياسة الإلغاء والإرجاع
          </h1>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-[#55696d] sm:text-sm">
            راحتك أولويتنا – هذه الشروط تنظّم إلغاء الطلبات وإرجاع المنتجات لضمان حقك وحقنا.
          </p>
        </div>

        {/* البطاقات الخمس الرئيسية */}
        <div className="flex flex-col gap-4">
          {/* 1) إلغاء الطلب */}
          <section className="rounded-2xl border border-[#e8f1f2] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fbebee] text-[#6e2246]">
                <XCircle size={22} />
              </span>
              <h2 className="text-base font-extrabold text-[#0e2c2f]">
                1) إلغاء الطلب
              </h2>
            </div>
            <ul className="mt-3 space-y-2 pr-2 text-xs font-medium leading-relaxed text-[#425458] sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>يمكنك إلغاء الطلب مجاناً ما دام في حالة <strong>«جديد»</strong> أو <strong>«قيد المراجعة»</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>بعد شحن الطلب لا يمكن الإلغاء، ويمكن رفضه عند الاستلام مع تحمّل رسوم التوصيل.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>للإلغاء تواصل معنا عبر واتساب مع ذكر رقم الطلب.</span>
              </li>
            </ul>
          </section>

          {/* 2) الإرجاع والاستبدال */}
          <section className="rounded-2xl border border-[#e8f1f2] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f4f5] text-[#157a7d]">
                <RotateCcw size={22} />
              </span>
              <h2 className="text-base font-extrabold text-[#0e2c2f]">
                2) الإرجاع والاستبدال
              </h2>
            </div>
            <ul className="mt-3 space-y-2 pr-2 text-xs font-medium leading-relaxed text-[#425458] sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>مدة الإرجاع <strong>3 أيام</strong> من تاريخ الاستلام.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>يجب أن يكون المنتج بحالته الأصلية وبغلافه غير مفتوح.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>منتجات العناية والمكياج والعطور المفتوحة لا تُرجع لأسباب صحية.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>الاستبدال متاح إذا وصل المنتج تالفاً أو مختلفاً عن الطلب، ونتحمل نحن تكلفة الشحن في هذه الحالة.</span>
              </li>
            </ul>
          </section>

          {/* 3) استرداد المبلغ */}
          <section className="rounded-2xl border border-[#e8f1f2] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2f7f8] text-[#0f5e61]">
                <Coins size={22} />
              </span>
              <h2 className="text-base font-extrabold text-[#0e2c2f]">
                3) استرداد المبلغ
              </h2>
            </div>
            <ul className="mt-3 space-y-2 pr-2 text-xs font-medium leading-relaxed text-[#425458] sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>يتم الاسترداد خلال <strong>3 أيام عمل</strong> بعد فحص المنتج المرتجع.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>يُعاد المبلغ بنفس وسيلة الدفع أو كرصيد داخل المتجر حسب رغبتك.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>رسوم التوصيل غير مستردة إلا إذا كان الخطأ من المتجر.</span>
              </li>
            </ul>
          </section>

          {/* 4) مشاركة البيانات مع Meta */}
          <section className="rounded-2xl border border-[#e8f1f2] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf2f8] text-[#1e5c8a]">
                <ShieldCheck size={22} />
              </span>
              <h2 className="text-base font-extrabold text-[#0e2c2f]">
                4) مشاركة البيانات مع Meta (فيسبوك وإنستغرام)
              </h2>
            </div>
            <ul className="mt-3 space-y-2 pr-2 text-xs font-medium leading-relaxed text-[#425458] sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>عند إتمام الطلب يمكنك اختيار السماح لنا بمشاركة بيانات الشراء مع Meta لقياس أداء إعلاناتنا فقط، والاختيار غير إلزامي.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>عند موافقتك وبعد تأكيد الدفع نرسل: رقم الطلب، قيمته وعملته، ورقم هاتفك وبريدك بصيغة مشفّرة.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>لا نرسل أي بيانات إذا لم توافق، ولا يؤثر الرفض على طلبك.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>يمكنك سحب الموافقة في أي وقت بمراسلتنا عبر واتساب، ولن تُرسل بيانات طلباتك اللاحقة.</span>
              </li>
            </ul>
          </section>

          {/* 5) ضمان الأصالة */}
          <section className="rounded-2xl border border-[#e8f1f2] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0f9f2] text-[#1b7a3a]">
                <CheckCircle2 size={22} />
              </span>
              <h2 className="text-base font-extrabold text-[#0e2c2f]">
                5) ضمان الأصالة
              </h2>
            </div>
            <ul className="mt-3 space-y-2 pr-2 text-xs font-medium leading-relaxed text-[#425458] sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>كل المنتجات أصلية 100% ومن مصادر معتمدة وموثوقة.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#157a7d]" />
                <span>في حال ثبوت خلاف ذلك نسترد المبلغ كاملاً مع رسوم التوصيل.</span>
              </li>
            </ul>
          </section>

          {/* ملاحظة سفلية داخل صندوق بإطار متقطع */}
          <div className="rounded-2xl border-2 border-dashed border-[#d4e4e6] bg-[#f2f8f9] p-4 text-center sm:p-5">
            <p className="text-xs font-bold text-[#0e2c2f] sm:text-sm">
              لأي استفسار حول طلبك تواصل معنا عبر واتساب وسنساعدك فوراً 💛
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#20ba5a]"
              >
                <MessageCircle size={16} />
                <span>واتساب: 779771624</span>
              </a>
              <a
                href="tel:779771624"
                className="inline-flex items-center gap-2 rounded-xl border border-[#c7dfe2] bg-white px-4 py-2 text-xs font-bold text-[#0e2c2f] hover:bg-gray-50"
              >
                <Phone size={14} />
                <span>اتصال مباشر</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
