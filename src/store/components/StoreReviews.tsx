import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquarePlus, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";
import { StarRating } from "./ProductCard";

/** تاريخ ثابت الشكل على الخادم والمتصفح (سنة/شهر/يوم). */
function reviewDate(value: string | null | undefined) {
  return value ? value.slice(0, 10).replaceAll("-", "/") : "";
}

export function StoreReviews({ productId }: { productId?: string }) {
  const { catalog, user } = useShop();
  const client = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const reviews = catalog.reviews.filter((r) => r.product_id === (productId ?? null));
  const average = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("reviews").insert({
        user_id: user.id,
        product_id: productId ?? null,
        author_name: user.name,
        rating,
        comment: comment.trim(),
        status: "pending",
      });
      if (error) throw error;
      setComment("");
      setFormOpen(false);
      setMessage("تم إرسال تقييمك، وسيظهر بعد مراجعته من المتجر");
      await client.invalidateQueries({ queryKey: ["public-catalog"] });
    } catch {
      setMessage("تعذر إرسال التقييم، حاول مرة أخرى");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="py-6" aria-labelledby="reviews-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="reviews-title" className="text-lg font-extrabold text-secondary sm:text-xl">
          {productId ? "التقييمات وآراء العملاء" : "آراء عملائنا"}
        </h2>
        {user ? (
          <button
            type="button"
            onClick={() => setFormOpen((open) => !open)}
            aria-expanded={formOpen}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-brand-700"
          >
            <MessageSquarePlus size={15} />
            أضف تقييمك
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary px-3.5 py-2 text-xs font-bold text-primary transition-colors hover:bg-accent"
          >
            <MessageSquarePlus size={15} />
            سجّل الدخول لإضافة تقييمك
          </Link>
        )}
      </div>

      {/* متوسط التقييم وعدد التقييمات */}
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-brand-50 p-3">
        <span className="text-2xl font-black text-secondary">{average.toFixed(1)}</span>
        <div className="flex flex-col gap-0.5">
          <StarRating rating={average} size={16} />
          <span className="text-xs font-semibold text-muted-foreground">
            {reviews.length === 0 ? "لا توجد تقييمات بعد" : `${reviews.length} تقييم`}
          </span>
        </div>
      </div>

      {/* نموذج إضافة تقييم */}
      {user && formOpen && (
        <form
          onSubmit={submit}
          className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
        >
          <div>
            <span id="rating-label" className="text-sm font-bold text-foreground">
              تقييمك بالنجوم
            </span>
            <div role="radiogroup" aria-labelledby="rating-label" className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} من 5 نجوم`}
                  onClick={() => setRating(n)}
                  className="rounded-md p-1 transition-transform active:scale-90"
                >
                  <Star
                    size={26}
                    className={
                      n <= rating ? "fill-brand-400 text-brand-400" : "fill-ink-100 text-ink-100"
                    }
                  />
                </button>
              ))}
            </div>
          </div>
          <label className="text-sm font-bold text-foreground">
            رأيك في المنتج
            <textarea
              required
              minLength={3}
              maxLength={2000}
              rows={4}
              placeholder="اكتب تجربتك مع المنتج..."
              className="input-shop mt-2 font-normal"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="self-start rounded-xl bg-secondary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "جارٍ الإرسال..." : "إرسال التقييم"}
          </button>
        </form>
      )}

      {message && (
        <p role="status" className="mt-3 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-brand-700">
          {message}
        </p>
      )}

      {/* قائمة المراجعات */}
      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {productId ? "كن أول من يقيّم هذا المنتج." : "لا توجد تقييمات منشورة بعد."}
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {reviews.slice(0, 20).map((review) => (
            <li key={review.id} className="rounded-xl border border-border bg-card p-3.5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-foreground">{review.author_name}</h3>
                  <time className="text-[11px] text-muted-foreground">{reviewDate(review.created_at)}</time>
                </div>
                <StarRating rating={review.rating} size={14} />
              </div>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-foreground">
                {review.comment}
              </p>
              {review.reply && (
                <p className="mt-2 whitespace-pre-line rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
                  رد المتجر: {review.reply}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
