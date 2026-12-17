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
      "يمكنك إرجاع أو استبدال أي منتج خلال 3 يوماً من تاريخ الاستلام، بشرط أن يكون بحالته الأصلية وبتغليفه الكامل وغير مستخدم.",
      "لأسباب صحية، لا يمكن إرجاع المكياج المفتوح ومنتجات العناية بالبشرة التي تم استخدامها.",
      "في حال وصول المنتج تالفاً أو مخالفاً للوصف، نتحمل كامل تكاليف الشحن والاستبدال.",
      "تتم عملية استرداد المبلغ خلال 3-7 أيام عمل من استلام المنتج المرجع.",
    ],
  },
  shipping: {
      shipping: {
    title: "سياسة الشحن والتوصيل",
    body: [
      "نوفر خدمة التوصيل والشحن السريع لجميع المحافظات والمناطق في الجمهورية اليمنية عبر شبكة مندوبين وشركات نقل معتمدة.",
      "مدة التوصيل المتوقعة من 24 إلى 48 ساعة داخل أمانة العاصمة والمناطق الرئيسية، ومن 2 إلى 4 أيام لبقية المحافظات.",
      "تُحسب رسوم التوصيل بحسب المنطقة أو المحافظة وتظهر واضحة قبل تأكيد الطلب في صفحة الدفع.",
      "يصلك إشعار ومتابعة لحظية لحالة شحنتك مع إمكانية التتبع المباشر عبر رقم الطلب.",
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    body: [
      "باستخدامك موقع {store} فإنك توافق على هذه الشروط. المحتوى والصور والتصميم مملوكة بالكامل لـ{store} ولا يجوز استخدامها دون إذن.",
      "الأسعار المعروضة بالريال السعودي كعملة معتمدة للمتجر.",
      "نحرص على توصيل الطلبات لجميع مناطق اليمن بأعلى معايير الأمانة والسرعة.",
    ],
  },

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
