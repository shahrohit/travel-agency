"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { Select } from "../ui/form";
import { durationOptions } from "./search-box";

type Opt = { slug: string; name: string };

export function TourFilters({
  destinations,
  activities,
  regions,
  hide = [],
  total,
}: {
  destinations: Opt[];
  activities: Opt[];
  regions: Opt[];
  hide?: ("destination" | "activity" | "region")[];
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const set = (key: string, value: string) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value);
    else p.delete(key);
    start(() => router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };

  // Debounced text search
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== q) set("q", q);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const active = ["destination", "activity", "region", "duration", "q"].filter((k) => params.get(k));

  const selects = [
    { key: "destination", label: "All destinations", options: destinations },
    { key: "activity", label: "All activities", options: activities },
    { key: "region", label: "All regions", options: regions },
  ].filter((s) => !hide.includes(s.key as never));

  return (
    <div className={cn("rounded-3xl border border-border bg-card p-4 shadow-sm transition", pending && "opacity-70")}>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search trips…"
            aria-label="Search trips"
            className="h-11 w-full rounded-xl border border-border bg-background pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </label>
        {selects.map((s) => (
          <Select key={s.key} aria-label={s.label} value={params.get(s.key) ?? ""} onChange={(e) => set(s.key, e.target.value)} className="bg-background">
            <option value="">{s.label}</option>
            {s.options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
          </Select>
        ))}
        <Select aria-label="Duration" value={params.get("duration") ?? ""} onChange={(e) => set("duration", e.target.value)} className="bg-background">
          {durationOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="flex items-center gap-2 text-muted-foreground">
          <SlidersHorizontal className="size-4" />
          <span><strong className="text-foreground">{total}</strong> {total === 1 ? "trip" : "trips"} found</span>
          {active.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                start(() => router.replace(pathname, { scroll: false }));
              }}
              className="ml-2 inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-border"
            >
              <X className="size-3" /> Clear filters
            </button>
          )}
        </p>
        <label className="flex items-center gap-2 text-muted-foreground">
          Sort by
          <select
            value={params.get("sort") ?? ""}
            onChange={(e) => set("sort", e.target.value)}
            className="rounded-lg bg-transparent font-semibold text-foreground outline-none"
          >
            <option value="">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="duration">Shortest first</option>
          </select>
        </label>
      </div>
    </div>
  );
}
