import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useShop } from "@/store/context/ShopContext";
import { Link } from "./Link";
import { StarRating } from "./ProductCard";

export function StoreReviews({ productId }: { productId?: string }) {
  const { catalog, user } = useShop();
  const client = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const reviews = catalog.reviews.filter((r) => r.product_id === (productId ?? null));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("reviews").insert({ user_id: user.id, product_id: productId ?? null, author_name: user.name, rating, comment: comment.trim(), status: "pending" });
      if (error) throw error;
      setComment("");
      setMessage("تم إرسال تقييمك للمراجعة قبل النشر");
      await client.invalidateQueries({ queryKey: ["public-catalog"] });
    } catch { setMessage("تعذر إرسال التقييم، حاول مرة أخرى"); }
    finally { setBusy(false); }
  }
  return <section className="border-t py-8">
    <h2 className="mb-6 text-2xl font-bold">{productId ? "تقييمات المنتج" : "آراء عملائنا"}</h2>
    <div className="grid gap-6 md:grid-cols-2">
      {reviews.slice(0, 20).map((review) => <article key={review.id} className="border-b py-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{review.author_name}</h3><StarRating rating={review.rating} /></div>
        <p className="mt-3 whitespace-pre-line break-words">{review.comment}</p>
        {review.reply && <p className="mt-3 whitespace-pre-line border-r-2 border-primary pr-3 text-muted-foreground">رد المتجر: {review.reply}</p>}
      </article>)}
    </div>
    {reviews.length === 0 && <p className="text-muted-foreground">لا توجد تقييمات منشورة بعد.</p>}
    {user ? <form onSubmit={submit} className="mt-6 flex max-w-xl flex-col gap-3">
      <label className="font-semibold">تقييمك<select aria-label="عدد النجوم" className="input-shop mt-2" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} نجوم</option>)}</select></label>
      <label className="font-semibold">رأيك<textarea required minLength={3} maxLength={2000} className="input-shop mt-2" value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <Button type="submit" disabled={busy}>{busy ? "جارٍ الإرسال..." : "إرسال التقييم"}</Button>
    </form> : <Link to="/login" className="mt-5 inline-block font-bold text-primary">سجّل الدخول لإضافة تقييم</Link>}
    {message && <p role="status" className="mt-3">{message}</p>}
  </section>;
}