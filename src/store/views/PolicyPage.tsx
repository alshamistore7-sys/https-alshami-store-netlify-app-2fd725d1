import { useShop } from "@/store/context/ShopContext";
import { Link } from "@/store/components/Link";
import { ArrowLeft } from "lucide-react";

const policyContent: Record<string, { title: string; body: string[] }> = {
  privacy: {
    title: "سياسة الخصوصية",
    body: [
      "نحن في {store} نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. نجمع فقط البيانات الضرورية لمعالجة طلبك: الاسم، رقم الجوال، العنوان، والبريد الإلكتروني.",
      "لا نشارك بياناتك مع أي طرف ثالث لأغراض تسويقية، ويقتصر استخدامها على تنفيذ الطلبات وتحسين تجربتك في المتجر.",
      "تُحفظ بيانات الدفع مشفرة عبر بوابات دفع آمنة معتمدة، ولا نحتفظ بأرقام البطاقات على أنظمتنا.",
      "يمكنك في أي وقت طلب حذف بياناتك أو تعديلها بالتواصل معنا عبر البريد الإلكتروني أو الهاتف.",
    ],
  },
  returns: {
    title: "سياسة الاستبدال والإرجاع",
    body: [
      "يمكنك إرجاع أو استبدال أي منتج خلال 14 يوماً من تاريخ الاستلام، بشرط أن يكون بحالته الأصلية وبتغليفه الكامل وغير مستخدم.",
      "لأسباب صحية، لا يمكن إرجاع المكياج المفتوح ومنتجات العناية بالبشرة التي تم استخدامها.",
      "في حال وصول المنتج تالفاً أو مخالفاً للوصف، نتحمل كامل تكاليف الشحن والاستبدال.",
      "تتم عملية استرداد المبلغ خلال 3-7 أيام عمل من استلام المنتج المرجع.",
    ],
  },
  shipping: {
    title: "سياسة الشحن والتوصيل",
    body: [
      "نوفر التوصيل لجميع مدن المملكة العربية السعودية عبر شركات شحن موثوقة.",
      "مدة التوصيل المتوقعة من 2 إلى 4 أيام عمل داخل المدن الرئيسية، ومن 3 إلى 6 أيام لبقية المناطق.",
      "الشحن مجاني للطلبات التي تتجاوز 300 ريال سعودي، وتُطبق رسوم رمزية قدرها 25 ريالاً لما دون ذلك.",
      "ستصلك رسالة نصية برقم التتبع فور شحن طلبك لتتمكن من متابعته لحظة بلحظة.",
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    body: [
      "باستخدامك موقع {store} فإنك توافق على هذه الشروط. المحتوى والصور والتصميم مملوكة بالكامل لـ{store} ولا يجوز استخدامها دون إذن.",
      "الأسعار المعروضة بالريال السعودي وتشمل جميع الضرائب. نحتفظ بحق تعديل الأسعار والعروض في أي وقت دون إشعار مسبق.",
      "قد يؤدي عدم استلام الطلب بعد ثلاث محاولات توصل إلى إلغائه تلقائياً مع استرداد المبلغ مطروحاً منه رسوم الشحن.",
      "تخضع هذه الشروط لأنظمة المملكة العربية السعودية، وأي نزاع يُحال إلى الجهات المختصة.",
    ],
  },
};

export function PolicyPage({ policyId }: { policyId: string }) {
  const { profile } = useShop();
  const policy = policyContent[policyId];

  if (!policy) {
    return (
      <div className="container-shop py-24 text-center">
        <h1 className="text-3xl font-bold">الصفحة غير موجودة</h1>
        <Link to="/" className="btn-gold mt-8">
          العودة للرئيسية
          <ArrowLeft size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-shop max-w-3xl py-14">
      <nav className="mb-8 flex items-center gap-2 text-sm text-ink-700/70">
        <Link to="/" className="hover:text-brand-600">
          الرئيسية
        </Link>
        <span>/</span>
        <span className="font-bold text-ink-900">{policy.title}</span>
      </nav>
      <h1 className="mb-8 text-4xl font-bold">{policy.title}</h1>
      <div className="card-shop flex flex-col gap-6 p-8 text-lg leading-relaxed text-ink-700/90">
        {policy.body.map((paragraph, i) => (
          <p key={i}>{paragraph.replaceAll("{store}", profile.name)}</p>
        ))}
      </div>
    </div>
  );
}
