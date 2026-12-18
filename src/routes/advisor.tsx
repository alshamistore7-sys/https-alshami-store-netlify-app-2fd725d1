import { createFileRoute } from "@tanstack/react-router";
import { ShoppingAdvisor } from "@/store/components/advisor/ShoppingAdvisor";
import { pageHead, profileFromMatches } from "@/store/metadata";

export const Route = createFileRoute("/advisor")({
  head: ({ matches }) => pageHead("مستشار التسوق الذكي", "صف احتياجك وميزانيتك واحصل على اقتراحات من كتالوج الشامي ستور للعطور والتجميل.", false, profileFromMatches(matches)),
  component: AdvisorPage,
});
function AdvisorPage() {
  return <section dir="rtl" className="container-shop py-8"><div className="mx-auto max-w-2xl"><h1 className="text-2xl font-extrabold text-secondary">مستشارك لاختيار المنتجات</h1><p className="mt-3 text-sm leading-7 text-muted-foreground">اختيارات تناسب احتياجك وعملتك وميزانيتك، من منتجات متجرنا المتوفرة.</p><ShoppingAdvisor initialOpen /></div></section>;
}
