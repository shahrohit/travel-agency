"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Stars } from "../ui/misc";

/** Horizontally swipeable row with prev/next buttons (used for tour rows). */
export function Slider({ children, className }: { children: React.ReactNode[]; className?: string }) {
  const [ref, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const [state, setState] = useState({ prev: false, next: true });
  const update = useCallback(() => {
    if (api) setState({ prev: api.canScrollPrev(), next: api.canScrollNext() });
  }, [api]);
  useEffect(() => {
    if (!api) return;
    update();
    api.on("select", update).on("reInit", update);
  }, [api, update]);
  return (
    <div className={cn("relative", className)}>
      <div ref={ref} className="-mx-4 overflow-hidden px-4 py-2">
        <div className="flex gap-6">
          {children.map((c, i) => (
            <div key={i} className="min-w-0 shrink-0 basis-[85%] sm:basis-[46%] lg:basis-[calc(33.333%-1rem)]">
              {c}
            </div>
          ))}
        </div>
      </div>
      {(state.prev || state.next) && (
        <div className="mt-6 flex justify-end gap-2">
          <ArrowBtn onClick={() => api?.scrollPrev()} disabled={!state.prev} label="Previous"><ChevronLeft /></ArrowBtn>
          <ArrowBtn onClick={() => api?.scrollNext()} disabled={!state.next} label="Next"><ChevronRight /></ArrowBtn>
        </div>
      )}
    </div>
  );
}

function ArrowBtn({ children, onClick, disabled, label }: { children: React.ReactNode; onClick: () => void; disabled: boolean; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-border bg-card transition hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-30 disabled:hover:bg-card disabled:hover:text-foreground [&_svg]:size-5"
    >
      {children}
    </button>
  );
}

type ReviewItem = { id: number; name: string; location: string | null; rating: number; title: string | null; content: string; tour: { title: string; slug: string } | null };

export function ReviewCarousel({ reviews }: { reviews: ReviewItem[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true, align: "start" }, [Autoplay({ delay: 5000, stopOnInteraction: true })]);
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    if (!api) return;
    const on = () => setSelected(api.selectedScrollSnap());
    api.on("select", on);
    on();
  }, [api]);
  return (
    <div>
      <div ref={ref} className="overflow-hidden">
        <div className="flex">
          {reviews.map((r) => (
            <div key={r.id} className="min-w-0 shrink-0 basis-full px-3 md:basis-1/2 lg:basis-1/3">
              <figure className="flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-sm">
                <Quote className="size-8 text-accent" />
                <Stars value={r.rating} className="mt-4" />
                {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
                <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{r.content}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span className="grid size-11 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {r.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{r.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {r.location}
                      {r.tour && (
                        <>
                          {" · "}
                          <Link href={`/tours/${r.tour.slug}`} className="text-primary hover:underline">{r.tour.title}</Link>
                        </>
                      )}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 flex justify-center gap-2">
        {reviews.map((r, i) => (
          <button
            key={r.id}
            type="button"
            aria-label={`Go to review ${i + 1}`}
            onClick={() => api?.scrollTo(i)}
            className={cn("h-2 rounded-full transition-all", i === selected ? "w-8 bg-primary" : "w-2 bg-border")}
          />
        ))}
      </div>
    </div>
  );
}
