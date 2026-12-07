import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ImageUploader } from "@/store/components/ImageUploader";
import { useShop } from "@/store/context/ShopContext";
import { useQueryClient } from "@tanstack/react-query";
import { useAdminEdit } from "./AccessContext";

export type Row = Record<string, unknown> & { id: string };
export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "bool" | "image" | "select" | "datetime" | "list";
  options?: { value: string; label: string }[];
  required?: boolean;
};
export type CrudConfig = {
  table: string;
  title: string;
  fields: Field[];
  defaults: Record<string, unknown>;
  display: (r: Row) => string;
  sub?: (r: Row) => string;
  filter?: Record<string, string | null>;
  orderBy?: string;
  sortable?: boolean;
  visibilityKey?: string;
  readOnly?: boolean;
  editOnly?: boolean;
  onOpen?: (r: Row) => void;
  openLabel?: string;
};

type Q = {
  select: (c: string) => Q;
  order: (c: string, o?: { ascending: boolean }) => Q;
  eq: (c: string, v: unknown) => Q;
  is: (c: string, v: null) => Q;
  insert: (v: unknown) => Q;
  update: (v: unknown) => Q;
  delete: () => Q;
  then: Promise<{ data: unknown; error: { message: string } | null }>["then"];
};
const db = supabase as unknown as { from: (t: string) => Q };

const toLocal = (v: unknown) => (typeof v === "string" && v ? new Date(v).toISOString().slice(0, 16) : "");

/** Database-backed list/editor; the database policies decide who may change rows. */
export function CrudSection({ config, extraTop }: { config: CrudConfig; extraTop?: React.ReactNode }) {
  const { showToast } = useShop();
  const client = useQueryClient();
  const readOnly = config.readOnly || !useAdminEdit();
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const vis = config.visibilityKey ?? "is_visible";

  async function load() {
    let q = db.from(config.table).select("*");
    for (const [k, v] of Object.entries(config.filter ?? {})) q = v === null ? q.is(k, null) : q.eq(k, v);
    q = q.order(config.orderBy ?? (config.sortable === false ? "created_at" : "sort_order"), { ascending: config.sortable !== false });
    const { data, error } = await q;
    if (error) showToast("تعذر التحميل: " + error.message);
    setRows((data as Row[] | null) ?? []);
  }
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.table, JSON.stringify(config.filter)]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    const { id, created_at: _c, ...rest } = draft as Row & { created_at?: unknown };
    void _c;
    const payload: Record<string, unknown> = config.editOnly ? {} : { ...rest };
    for (const f of config.fields) {
      payload[f.key] = draft[f.key];
      if (f.type === "datetime") payload[f.key] = payload[f.key] ? new Date(String(payload[f.key])).toISOString() : null;
      if (f.type === "number" && (payload[f.key] === "" || payload[f.key] === undefined)) payload[f.key] = null;
    }
    if (config.table === "categories" && !editingId) payload["id"] = id;
    const res = editingId ? await db.from(config.table).update(payload).eq("id", editingId) : await db.from(config.table).insert({ ...config.filter, ...payload });
    setBusy(false);
    if (res.error) return showToast("لم يُحفظ: " + res.error.message);
    showToast("تم الحفظ");
    setDraft(null);
    void client.invalidateQueries({ queryKey: ["public-catalog"] });
    void load();
  }
  async function remove(r: Row) {
    if (!window.confirm(`حذف «${config.display(r)}» نهائياً؟`)) return;
    const res = await db.from(config.table).delete().eq("id", r.id);
    showToast(res.error ? "لم يُحذف: " + res.error.message : "تم الحذف");
    void load();
  }
  async function patch(r: Row, p: Record<string, unknown>) {
    const res = await db.from(config.table).update(p).eq("id", r.id);
    if (res.error) showToast("لم يُحفظ: " + res.error.message);
    void client.invalidateQueries({ queryKey: ["public-catalog"] });
    void load();
  }
  async function move(i: number, d: number) {
    const a = rows[i];
    const b = rows[i + d];
    if (!a || !b) return;
    const first = await db.from(config.table).update({ sort_order: Number(b["sort_order"]) }).eq("id", a.id);
    const second = await db.from(config.table).update({ sort_order: Number(a["sort_order"]) }).eq("id", b.id);
    if (first.error || second.error) showToast("تعذر تغيير الترتيب");
    void client.invalidateQueries({ queryKey: ["public-catalog"] });
    void load();
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{config.title}</h2>
        {!readOnly && !config.editOnly && (
          <Button variant="shop" size="unstyled" onClick={() => { setEditingId(null); setDraft({ ...config.defaults, ...(config.sortable === false ? {} : { sort_order: rows.length }) }); }}>
            <Plus />
            إضافة
          </Button>
        )}
      </div>
      {extraTop}
      {draft && (
        <form className="admin-editor" onSubmit={save}>
          {config.fields.map((f) => {
            const v = draft[f.key];
            const set = (nv: unknown) => setDraft({ ...draft, [f.key]: nv });
            if (f.type === "image")
              return <ImageUploader key={f.key} label={f.label} folder={config.table} multiple={false} value={typeof v === "string" && v ? [v] : []} onChange={(l) => set(l[0] ?? null)} />;
            if (f.type === "bool")
              return (
                <label key={f.key} className="flex items-center gap-2">
                  <input type="checkbox" checked={Boolean(v)} onChange={(e) => set(e.target.checked)} />
                  {f.label}
                </label>
              );
            return (
              <label key={f.key}>
                {f.label}
                {f.type === "textarea" ? (
                  <textarea className="input-shop" value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                ) : f.type === "select" ? (
                  <select className="input-shop" required={f.required} value={String(v ?? "")} onChange={(e) => set(e.target.value || null)}>
                    <option value="">—</option>
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === "list" ? (
                  <select multiple className="input-shop min-h-28" value={Array.isArray(v) ? (v as string[]) : []} onChange={(e) => set(Array.from(e.target.selectedOptions).map((o) => o.value))}>
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input
                    className="input-shop"
                    required={f.required}
                    type={f.type === "number" ? "number" : f.type === "datetime" ? "datetime-local" : "text"}
                    step={f.type === "number" ? "0.01" : undefined}
                    value={f.type === "datetime" ? toLocal(v) : String(v ?? "")}
                    onChange={(e) => set(f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
                  />
                )}
              </label>
            );
          })}
          <div className="flex gap-3">
            <Button variant="shop" size="unstyled" disabled={busy}><Save />حفظ</Button>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}><X />إلغاء</Button>
          </div>
        </form>
      )}
      {rows.length === 0 && <p className="card-shop p-6 text-center text-ink-700/70">لا توجد عناصر بعد.</p>}
      <div className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={r.id} className="card-shop flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="flex min-w-0 flex-1 basis-40 items-center gap-3">
              {typeof r["image"] === "string" && r["image"] ? <img src={r["image"]} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" /> : typeof r["logo"] === "string" && r["logo"] ? <img src={r["logo"]} alt="" className="h-12 w-12 shrink-0 rounded-lg object-contain" /> : null}
              <div className="min-w-0">
                <div className="truncate font-bold">{config.display(r)}</div>
                {config.sub && <div className="truncate text-xs text-ink-700/70">{config.sub(r)}</div>}
              </div>
            </div>
            <div className="flex shrink-0 items-center">
            {config.onOpen && <Button variant="outline" size="sm" onClick={() => config.onOpen?.(r)}>{config.openLabel ?? "فتح"}</Button>}
            {!readOnly && (
              <div className="flex shrink-0 items-center">
                {config.sortable !== false && (
                  <>
                    <Button variant="ghost" size="icon" aria-label="تقديم" onClick={() => void move(i, -1)}><ArrowUp /></Button>
                    <Button variant="ghost" size="icon" aria-label="تأخير" onClick={() => void move(i, 1)}><ArrowDown /></Button>
                  </>
                )}
                {vis in r && (
                  <Button variant="ghost" size="icon" aria-label={r[vis] ? "إخفاء" : "إظهار"} onClick={() => void patch(r, { [vis]: !r[vis] })}>
                    {r[vis] ? <Eye /> : <EyeOff />}
                  </Button>
                )}
                <Button variant="ghost" size="icon" aria-label={`تعديل ${config.display(r)}`} onClick={() => { setEditingId(r.id); setDraft(r); }}><Pencil /></Button>
                <Button variant="ghost" size="icon" className="text-destructive" aria-label={`حذف ${config.display(r)}`} onClick={() => void remove(r)}><Trash2 /></Button>
              </div>
            )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
