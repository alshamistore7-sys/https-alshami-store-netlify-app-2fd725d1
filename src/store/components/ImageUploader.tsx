import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/store/lib/media";

/** Multi-image picker: upload from phone/computer, replace, delete and reorder. */
export function ImageUploader({
  value,
  onChange,
  folder,
  multiple = true,
  label = "الصور",
}: {
  value: string[];
  onChange: (next: string[]) => void;
  folder: string;
  multiple?: boolean;
  label?: string;
}) {
  const addRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replaceAt, setReplaceAt] = useState<number | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadImage(f, folder));
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الرفع");
    }
    setBusy(false);
  }
  async function replace(files: FileList | null) {
    const f = files?.[0];
    if (!f || replaceAt === null) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImage(f, folder);
      onChange(value.map((v, i) => (i === replaceAt ? url : v)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الرفع");
    }
    setBusy(false);
    setReplaceAt(null);
  }
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    const a = next[i];
    const b = next[j];
    if (a === undefined || b === undefined) return;
    next[i] = b;
    next[j] = a;
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2 text-sm font-semibold">
      <span>{label}</span>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src + i} className="flex w-24 flex-col gap-1 rounded-xl border border-ink-100 bg-card p-1">
            <img src={src} alt={`صورة ${i + 1}`} className="h-20 w-full rounded-lg object-cover" />
            <div className="flex justify-between">
              {multiple && (
                <>
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6" aria-label="تقديم" onClick={() => move(i, -1)}><ArrowUp /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6" aria-label="تأخير" onClick={() => move(i, 1)}><ArrowDown /></Button>
                </>
              )}
               <Button type="button" variant="ghost" size="icon" className="h-6 w-6" disabled={busy} aria-label="استبدال" onClick={() => { setReplaceAt(i); replaceRef.current?.click(); }}><RefreshCw /></Button>
               <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" disabled={busy} aria-label="حذف الصورة" onClick={() => onChange(value.filter((_, k) => k !== i))}><Trash2 /></Button>
            </div>
          </div>
        ))}
        {(multiple || value.length === 0) && (
          <Button type="button" variant="outline" className="h-24 w-24 flex-col" disabled={busy} onClick={() => addRef.current?.click()}>
            <ImagePlus />
            {busy ? "جارٍ الرفع..." : "رفع صورة"}
          </Button>
        )}
      </div>
      <input ref={addRef} type="file" accept="image/*" multiple={multiple} hidden aria-label={`رفع ${label}`} onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
      <input ref={replaceRef} type="file" accept="image/*" hidden aria-label="استبدال الصورة" onChange={(e) => { void replace(e.target.files); e.target.value = ""; }} />
      {error && <span className="text-destructive">{error}</span>}
    </div>
  );
}
