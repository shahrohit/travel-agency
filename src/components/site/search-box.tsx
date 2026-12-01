"use client";

import { CalendarDays, Compass, MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Opt = { slug: string; name: string };

export const durationOptions = [
  { value: "", label: "Any duration" },
  { value: "up-to-10", label: "Up to 10 days" },
  { value: "11-15", label: "11 to 15 days" },
  { value: "16-plus", label: "16+ days" },
];

export function SearchBox({ destinations, activities, className }: { destinations: Opt[]; activities: Opt[]; className?: string }) {
  const router = useRouter();
  const [v, setV] = useState({ destination: "", activity: "", duration: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams(Object.entries(v).filter(([, x]) => x));
    router.push(`/tours${p.size ? `?${p}` : ""}`);
  };
  const fields = [
    { key: "destination" as const, label: "Destination", Icon: MapPin, options: [{ value: "", label: "All destinations" }, ...destinations.map((d) => ({ value: d.slug, label: d.name }))] },
    { key: "activity" as const, label: "Activity", Icon: Compass, options: [{ value: "", label: "All activities" }, ...activities.map((d) => ({ value: d.slug, label: d.name }))] },
    { key: "duration" as const, label: "Duration", Icon: CalendarDays, options: durationOptions },
  ];
  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid gap-2 rounded-3xl border border-white/25 bg-white/15 p-2 shadow-2xl backdrop-blur-xl md:grid-cols-[1fr_1fr_1fr_auto]",
        className,
      )}
    >
      {fields.map(({ key, label, Icon, options }) => (
        <label key={key} className="group flex items-center gap-3 rounded-2xl bg-white px-4 py-2.5 text-slate-900 transition focus-within:ring-4 focus-within:ring-accent/40 dark:bg-slate-900 dark:text-white">
          <Icon className="size-5 shrink-0 text-primary" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
            <select
              value={v[key]}
              onChange={(e) => setV({ ...v, [key]: e.target.value })}
              className="-ml-1 w-full cursor-pointer appearance-none bg-transparent text-sm font-semibold outline-none"
            >
              {options.map((o) => (
                <option key={o.value} value={o.value} className="text-slate-900">{o.label}</option>
              ))}
            </select>
          </span>
        </label>
      ))}
      <button type="submit" className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-7 font-semibold text-accent-foreground transition hover:brightness-105 active:scale-[0.98] md:h-auto">
        <Search className="size-5" /> Find my trip
      </button>
    </form>
  );
}
