import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Eye, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { StoreBrand } from "@/store/components/StoreBrand";
import type { StoreRole } from "@/store/lib/admin-access";

export type AdminNavItem<T extends string> = { id: T; label: string; icon: LucideIcon };
export type AdminNavGroup<T extends string> = { label: string; icon: LucideIcon; ids: readonly T[] };

const ROLE_LABELS = { owner: "المدير العام (Owner)", admin: "مدير (Admin)", staff: "موظف (Staff)", viewer: "مشاهد (Viewer)" };

export function AdminShell<T extends string>({ items, groups, activeId, onSelect, role, onSignOut, children }: {
  items: readonly AdminNavItem<T>[];
  groups: readonly AdminNavGroup<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  role: StoreRole;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [closedGroups, setClosedGroups] = useState<string[]>([]);

  const navigation = (
    <nav aria-label="أقسام لوحة التحكم" className="space-y-3 p-3">
      {groups.map(({ label, icon: Icon, ids }, index) => {
        const entries = items.filter((item) => ids.includes(item.id));
        if (!entries.length) return null;
        const expanded = !closedGroups.includes(label);
        const active = entries.some((item) => item.id === activeId);
        return (
          <div key={label}>
            <Button variant="ghost" className={`h-auto min-h-11 w-full justify-start whitespace-normal text-right ${active ? "text-primary" : "text-muted-foreground"}`} aria-expanded={expanded} aria-controls={`admin-group-${index}`} onClick={() => setClosedGroups((previous) => expanded ? [...previous, label] : previous.filter((value) => value !== label))}>
              <Icon aria-hidden="true" /><span className="flex-1">{label}</span>
              <ChevronDown className={`transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
            </Button>
            <div id={`admin-group-${index}`} inert={!expanded} className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <div className="mr-5 space-y-1 border-r border-border pr-2">
                  {entries.map(({ id, label: itemLabel, icon: ItemIcon }) => (
                    <Button key={id} variant="ghost" aria-current={id === activeId ? "page" : undefined} className={`h-auto min-h-11 w-full justify-start whitespace-normal text-right ${id === activeId ? "bg-accent font-bold text-accent-foreground" : "text-foreground"}`} onClick={() => { onSelect(id); setMobileOpen(false); }}>
                      <ItemIcon aria-hidden="true" />{itemLabel}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div dir="rtl" className="min-h-dvh bg-background">
      <header aria-label="الشريط العلوي للإدارة" className="sticky top-0 z-30 grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-3 border-b border-border bg-card px-4 py-3 lg:flex">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="فتح قائمة الإدارة" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}><Menu /></Button>
        <Button variant="ghost" size="icon" className="hidden lg:inline-flex" aria-label={desktopOpen ? "طي قائمة الإدارة" : "توسيع قائمة الإدارة"} aria-expanded={desktopOpen} onClick={() => setDesktopOpen(!desktopOpen)}><Menu /></Button>
        <div className="min-w-0 flex-1"><StoreBrand /><p className="mt-1 text-sm text-muted-foreground">لوحة التحكم {role ? `— ${ROLE_LABELS[role]}` : ""}</p></div>
        <Button asChild variant="outline" size="sm" className="col-start-2 row-start-2 justify-self-start"><Link to="/"><Eye />معاينة المتجر</Link></Button>
        <Button variant="ghost" size="icon" className="col-start-3 row-start-1" aria-label="تسجيل الخروج" title="تسجيل الخروج" onClick={onSignOut}><LogOut /></Button>
      </header>
      <div className="flex items-start">
        {desktopOpen && <aside className="sticky top-24 hidden max-h-[calc(100dvh-6rem)] w-72 shrink-0 overflow-y-auto border-l border-border bg-card lg:block">{navigation}</aside>}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <h1 className="mb-6 text-2xl font-bold">{items.find((item) => item.id === activeId)?.label ?? "لوحة التحكم الإدارية"}</h1>
          {children}
        </main>
      </div>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" dir="rtl" aria-describedby={undefined} className="w-[min(88vw,20rem)] overflow-y-auto p-0 [&>button]:hidden">
          <div className="flex items-center justify-between border-b border-border p-4">
            <SheetTitle>قائمة الإدارة</SheetTitle>
            <Button variant="ghost" size="icon" aria-label="إغلاق قائمة الإدارة" onClick={() => setMobileOpen(false)}><X /></Button>
          </div>
          {navigation}
        </SheetContent>
      </Sheet>
    </div>
  );
}