import { Button } from "@/components/ui/button";
import { useRef, useState, useEffect } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function HorizontalSlider({ children }: { children: ReactNode[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft < -4);
    setCanNext(Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [children.length]);

  const scrollBy = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 pt-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
      >
        {children.map((child, i) => (
          <div key={i} className="w-[240px] shrink-0 snap-start sm:w-[260px]">
            {child}
          </div>
        ))}
      </div>

      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="السابق"
        className={`absolute -right-4 top-1/2 hidden -translate-y-1/2 place-items-center rounded-full bg-card text-ink-900 shadow-lift transition-all hover:bg-brand-400 lg:grid ${
          canPrev ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ width: 44, height: 44 }}
      >
        <ChevronRight size={20} />
      </Button>
      <Button
        variant="unstyled"
        size="unstyled"
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="التالي"
        className={`absolute -left-4 top-1/2 hidden -translate-y-1/2 place-items-center rounded-full bg-card text-ink-900 shadow-lift transition-all hover:bg-brand-400 lg:grid ${
          canNext ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ width: 44, height: 44 }}
      >
        <ChevronLeft size={20} />
      </Button>
    </div>
  );
}

export function CircleCategories({
  items,
  onPick,
}: {
  items: { id: import("@/store/types").CategoryId; name: string; image: string }[];
  onPick: (id: import("@/store/types").CategoryId) => void;
}) {
  return (
    <div className="relative">
      <div className="no-scrollbar -mx-4 flex snap-x gap-6 overflow-x-auto px-4 pb-3 pt-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:justify-center lg:px-0">
        {items.map((c) => (
          <Button
            variant="unstyled"
            size="unstyled"
            key={c.id}
            type="button"
            onClick={() => onPick(c.id)}
            className="group flex w-24 shrink-0 snap-start flex-col items-center gap-3 sm:w-28"
          >
            <span className="rounded-full bg-gradient-to-br from-brand-300 to-brand-600 p-[3px] shadow-gold transition-transform duration-300 group-hover:scale-105">
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="h-24 w-24 rounded-full border-4 border-background object-cover sm:h-28 sm:w-28"
              />
            </span>
            <span className="text-center text-sm font-bold text-ink-900 transition-colors group-hover:text-brand-600">
              {c.name}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
