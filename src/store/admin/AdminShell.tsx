import { useState, useMemo, useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Eye,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ShieldCheck,
  ExternalLink,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { StoreBrand } from "@/store/components/StoreBrand";
import type { StoreRole } from "@/store/lib/admin-access";

export type AdminNavItem<T extends string> = { id: T; label: string; icon: LucideIcon };
export type AdminNavGroup<T extends string> = { label: string; icon: LucideIcon; ids: readonly T[] };

const ROLE_LABELS: Record<string, string> = {
  owner: "المدير العام (Owner)",
  admin: "مدير (Admin)",
  staff: "موظف (Staff)",
  viewer: "مشاهد (Viewer)",
};

export function AdminShell<T extends string>({
  items,
  groups,
  activeId,
  onSelect,
  role,
  onSignOut,
  children,
}: {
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // فلترة عناصر البحث السريع
  const filteredSearchItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [items, searchQuery]);

  // اختصار Ctrl+K لفتح البحث السريع مثل إيهاب ستور
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeItem = items.find((item) => item.id === activeId);

  const navigation = (
    <nav aria-label="أقسام لوحة التحكم" className="space-y-4 p-3">
      {groups.map(({ label, icon: Icon, ids }, index) => {
        const entries = items.filter((item) => ids.includes(item.id));
        if (!entries.length) return null;
        const expanded = !closedGroups.includes(label);
        const hasActive = entries.some((item) => item.id === activeId);

        return (
          <div key={label} className="rounded-xl border border-border/40 bg-card/60 p-1.5 shadow-xs">
            <button
              type="button"
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-right text-xs font-bold transition-colors ${
                hasActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-expanded={expanded}
              aria-controls={`admin-group-${index}`}
              onClick={() =>
                setClosedGroups((prev) =>
                  expanded ? [...prev, label] : prev.filter((v) => v !== label),
                )
              }
            >
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-primary/10 text-primary">
                  <Icon size={14} aria-hidden="true" />
                </span>
                <span>{label}</span>
              </div>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
              />
            </button>

            <div
              id={`admin-group-${index}`}
              className={`grid transition-[grid-template-rows] duration-200 ${
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="mt-1 space-y-0.5 border-r-2 border-primary/20 pr-1.5">
                  {entries.map(({ id, label: itemLabel, icon: ItemIcon }) => {
                    const isSelected = id === activeId;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-current={isSelected ? "page" : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-primary font-bold text-primary-foreground shadow-xs"
                            : "text-foreground/80 hover:bg-accent hover:text-foreground"
                        }`}
                        onClick={() => {
                          onSelect(id);
                          setMobileOpen(false);
                        }}
                      >
                        <ItemIcon size={15} aria-hidden="true" />
                        <span className="flex-1 truncate">{itemLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div dir="rtl" className="min-h-dvh bg-[#f8fbfc]">
      {/* الشريط العلوي على نمط إيهاب ستور (AdminHeader) */}
      <header
        aria-label="الشريط العلوي للإدارة"
        className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-card px-4 py-2.5 shadow-xs"
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9 text-foreground"
            aria-label="فتح قائمة الإدارة"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex h-9 w-9 text-foreground"
            aria-label={desktopOpen ? "طي قائمة الإدارة" : "توسيع قائمة الإدارة"}
            onClick={() => setDesktopOpen(!desktopOpen)}
          >
            <SlidersHorizontal size={18} />
          </Button>

          <div className="flex items-center gap-2 border-r border-border pr-3">
            <StoreBrand />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
              <ShieldCheck size={12} />
              {role ? ROLE_LABELS[role] ?? role : "مدير المتجر"}
            </span>
          </div>
        </div>

        {/* أدوات الهيدر السريعة */}
        <div className="flex items-center gap-2">
          {/* زر البحث السريع المماثل لمتجر إيهاب */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden md:flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground transition-all"
          >
            <Search size={14} />
            <span>بحث سريع في الأقسام...</span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              Ctrl+K
            </kbd>
          </button>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 text-muted-foreground"
            onClick={() => setSearchOpen(true)}
            aria-label="بحث سريع"
          >
            <Search size={18} />
          </Button>

          {/* زر التنبيهات */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-muted-foreground hover:text-foreground"
              aria-label="تنبيهات المتجر"
            >
              <Bell size={18} />
            </Button>
          </div>

          {/* زر معاينة المتجر */}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-primary/30 text-xs font-semibold text-primary hover:bg-primary/10"
          >
            <Link to="/">
              <Eye size={14} />
              <span className="hidden sm:inline">معاينة المتجر</span>
              <ExternalLink size={11} className="opacity-70" />
            </Link>
          </Button>

          {/* تسجيل الخروج */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-destructive hover:bg-destructive/10"
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            onClick={onSignOut}
          >
            <LogOut size={18} />
          </Button>
        </div>
      </header>

      {/* المحتوى والقائمة الجانبية */}
      <div className="flex items-start">
        {desktopOpen && (
          <aside className="sticky top-[53px] hidden max-h-[calc(100dvh-53px)] w-64 shrink-0 overflow-y-auto border-l border-border/80 bg-card/95 lg:block">
            <div className="p-3 pb-0 text-[11px] font-bold text-muted-foreground">
              لوحة التحكم والإدارة
            </div>
            {navigation}
          </aside>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                {activeItem?.label ?? "لوحة التحكم الإدارية"}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                إدارة {activeItem?.label ?? "المتجر"} وإعداداته الخاصة بمتجر الشامي ستور
              </p>
            </div>
          </div>

          {children}
        </main>
      </div>

      {/* القائمة الجانبية للجوال */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          dir="rtl"
          className="w-[min(88vw,19rem)] overflow-y-auto p-0 [&>button]:hidden"
        >
          <div className="flex items-center justify-between border-b border-border p-4 bg-card">
            <SheetTitle className="text-sm font-bold">قائمة الإدارة</SheetTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              aria-label="إغلاق قائمة الإدارة"
              onClick={() => setMobileOpen(false)}
            >
              <X size={16} />
            </Button>
          </div>
          {navigation}
        </SheetContent>
      </Sheet>

      {/* نافذة البحث السريع المنبثقة (Quick Search Modal) */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative mb-3 flex items-center gap-2 border-b border-border pb-3">
              <Search size={18} className="text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن أي قسم في لوحة الإدارة..."
                className="w-full bg-transparent text-sm font-medium outline-hidden"
                autoFocus
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSearchOpen(false)}
              >
                <X size={14} />
              </Button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1">
              {filteredSearchItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  لا يوجد قسم يطابق بحثك
                </p>
              ) : (
                filteredSearchItems.map(({ id, label, icon: ItemIcon }) => (
                  <button
                    key={id}
                    type="button"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-xs font-medium hover:bg-accent transition-colors"
                    onClick={() => {
                      onSelect(id);
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                  >
                    <ItemIcon size={15} className="text-primary" />
                    <span className="flex-1">{label}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
