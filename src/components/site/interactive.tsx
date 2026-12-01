"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, Expand, Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/* ------------------------------ Accordion ------------------------------ */

export function Accordion({
  items,
  defaultOpen = [],
  allowToggleAll,
}: {
  items: { id: string | number; title: React.ReactNode; meta?: React.ReactNode; content: React.ReactNode }[];
  defaultOpen?: (string | number)[];
  allowToggleAll?: boolean;
}) {
  const [open, setOpen] = useState<Set<string | number>>(new Set(defaultOpen));
  const toggle = (id: string | number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOpen = open.size === items.length;
  return (
    <div>
      {allowToggleAll && (
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            className="text-sm font-semibold text-primary hover:underline"
            onClick={() => setOpen(allOpen ? new Set() : new Set(items.map((i) => i.id)))}
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}
      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {items.map((it) => {
          const isOpen = open.has(it.id);
          return (
            <div key={it.id}>
              <button
                type="button"
                onClick={() => toggle(it.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-muted/60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{it.title}</span>
                  {it.meta && <span className="mt-1 block text-xs text-muted-foreground">{it.meta}</span>}
                </span>
                <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border transition", isOpen && "border-primary bg-primary text-primary-foreground")}>
                  {isOpen ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{it.content}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ Gallery ------------------------------ */

export function Gallery({ images, title }: { images: { url: string; alt?: string | null }[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const close = useCallback(() => setIndex(null), []);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, go]);

  if (!images.length) return null;
  const shown = images.slice(0, 5);
  return (
    <>
      <div className="grid h-[320px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:h-[440px]">
        {shown.map((img, i) => (
          <button
            key={img.url + i}
            type="button"
            onClick={() => setIndex(i)}
            className={cn(
              "group relative overflow-hidden bg-muted",
              i === 0 ? "col-span-4 row-span-2 sm:col-span-2" : "hidden sm:block",
              shown.length === 2 && i === 1 && "sm:col-span-2 sm:row-span-2",
              shown.length === 3 && i > 0 && "sm:col-span-2",
              shown.length === 4 && i === 3 && "sm:col-span-2",
            )}
          >
            <Image src={img.url} alt={img.alt ?? title} fill priority={i === 0} sizes={i === 0 ? "(min-width:640px) 50vw, 100vw" : "25vw"} className="object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/15" />
            {i === shown.length - 1 && (
              <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow">
                <Expand className="size-3.5" /> View {images.length} photos
              </span>
            )}
          </button>
        ))}
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {index !== null && (
              <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={close}
                role="dialog"
                aria-modal
                aria-label="Photo gallery"
              >
                <button type="button" onClick={close} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close"><X /></button>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-6" aria-label="Previous photo"><ChevronLeft /></button>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-6" aria-label="Next photo"><ChevronRight /></button>
                <motion.div key={index} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative h-[75vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
                  <Image src={images[index].url.replace(/w=\d+/, "w=2000")} alt={images[index].alt ?? title} fill sizes="100vw" className="object-contain" />
                </motion.div>
                <p className="absolute bottom-6 text-sm text-white/70">{index + 1} / {images.length}</p>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

/* ------------------------------ Modal ------------------------------ */

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal
            aria-label={title}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-background p-6 shadow-2xl sm:rounded-3xl sm:p-8"
            data-lenis-prevent
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold">{title}</h2>
              <button type="button" onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted" aria-label="Close"><X className="size-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ------------------------------ Section nav (scroll spy) ------------------------------ */

export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -60% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [items]);
  return (
    <nav className="sticky top-16 z-30 -mx-4 border-b border-border bg-background/90 px-4 backdrop-blur-xl lg:top-20" aria-label="Trip sections">
      <ul className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={cn(
                "relative block whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition",
                active === i.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active === i.id && <motion.span layoutId="section-pill" className="absolute inset-0 -z-10 rounded-full bg-primary" />}
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function ReadMore({ children, lines = 6 }: { children: React.ReactNode; lines?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className={cn("relative", !open && "overflow-hidden")} style={open ? undefined : { maxHeight: `${lines * 1.75}em` }}>
        {children}
        {!open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />}
      </div>
      <button type="button" onClick={() => setOpen(!open)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
        {open ? "Show less" : "Read more"} <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
      </button>
    </div>
  );
}
