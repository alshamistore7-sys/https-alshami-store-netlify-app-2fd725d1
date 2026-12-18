import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** رأس موحد لجميع صفحات لوحة التحكم الإدارية */
export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
      <div className="flex min-w-0 items-center gap-3">
        {Icon && (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#157a7d]/10 text-[#157a7d]">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-foreground sm:text-xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** بطاقة مؤشرات الأداء والإحصائيات (KPI Stat Card) */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "primary" | "warning" | "danger";
}) {
  const tones: Record<string, string> = {
    default: "bg-card border-border",
    primary: "bg-[#e7f5f6] border-[#157a7d]/30 text-[#0f5e61]",
    warning: "bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300",
    danger: "bg-[#6e2246]/10 border-[#6e2246]/30 text-[#6e2246]",
  };

  const iconTones: Record<string, string> = {
    default: "text-[#157a7d]",
    primary: "text-[#157a7d]",
    warning: "text-amber-600",
    danger: "text-[#6e2246]",
  };

  return (
    <div className={`rounded-2xl border p-4 shadow-sm transition-all hover:shadow-md ${tones[tone]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-bold text-muted-foreground">{label}</span>
        {Icon && <Icon className={`h-4 w-4 shrink-0 ${iconTones[tone]}`} />}
      </div>
      <p className="mt-2 truncate text-2xl font-extrabold tabular-nums">{value}</p>
      {hint && <p className="mt-1 truncate text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** حالة القائمة الفارغة مع أيقونة وزر عمل */
export function EmptyState({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="my-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-4 py-12 text-center">
      {Icon && (
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-muted text-muted-foreground/70">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <p className="text-sm font-bold text-foreground">{title}</p>
      {hint && <p className="max-w-sm text-xs text-muted-foreground leading-relaxed">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** صفوف تحميل هيكلية أنيقة */
export function LoadingRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/60" />
      ))}
    </div>
  );
}

/** شريط تمرير أفقي للفلاتر دون كسر شاشات الجوال */
export function ScrollRow({ children }: { children: ReactNode }) {
  return <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">{children}</div>;
}

/** بطاقة قابلة للطي للخيارات المتقدمة */
export function CollapsibleCard({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition-all sm:p-5"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-foreground">
        <span>{title}</span>
        <span className="text-xs text-muted-foreground transition-transform duration-200 group-open:rotate-180">
          ▼
        </span>
      </summary>
      <div className="mt-4 border-t border-border/60 pt-4">{children}</div>
    </details>
  );
}

export const adminInput =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none transition focus:border-[#157a7d] focus:ring-1 focus:ring-[#157a7d]";
export const adminBtn =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition";
