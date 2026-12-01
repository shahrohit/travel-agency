"use client";

import { Copy, ExternalLink, Pencil, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteTour, duplicateTour, setTourFlag } from "@/lib/actions/admin";
import { formatPrice } from "@/lib/utils";
import { ConfirmDelete, IconBtn, Switch, useAction } from "./ui";

type Row = {
  id: number;
  title: string;
  slug: string;
  coverImage: string | null;
  durationLabel: string | null;
  price: string | null;
  priceOnRequest: boolean;
  featured: boolean;
  published: boolean;
  destination: string | null;
  activity: string | null;
};

export function ToursTable({ rows, q }: { rows: Row[]; q: string }) {
  const router = useRouter();
  const { run } = useAction();
  const [search, setSearch] = useState(q);
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/admin/tours${search ? `?q=${encodeURIComponent(search)}` : ""}`);
        }}
        className="border-b border-border p-4"
      >
        <label className="relative block max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tours, destinations…" className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </label>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Tour</th>
              <th className="px-3 py-3 font-semibold">Duration</th>
              <th className="px-3 py-3 font-semibold">Price</th>
              <th className="px-3 py-3 font-semibold">Published</th>
              <th className="px-3 py-3 font-semibold">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((t) => (
              <tr key={t.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {t.coverImage ? <img src={t.coverImage.replace(/w=\d+/, "w=160")} alt="" className="size-12 shrink-0 rounded-lg object-cover" /> : <span className="size-12 shrink-0 rounded-lg bg-muted" />}
                    <div className="min-w-0">
                      <Link href={`/admin/tours/${t.id}`} className="font-semibold hover:text-primary">{t.title}</Link>
                      <p className="text-xs text-muted-foreground">{[t.destination, t.activity].filter(Boolean).join(" · ")}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-muted-foreground">{t.durationLabel}</td>
                <td className="px-3 py-3">{t.priceOnRequest ? <span className="text-muted-foreground">On request</span> : formatPrice(t.price) ?? "—"}</td>
                <td className="px-3 py-3"><Switch checked={t.published} onChange={(v) => run(() => setTourFlag(t.id, "published", v))} /></td>
                <td className="px-3 py-3"><Switch checked={t.featured} onChange={(v) => run(() => setTourFlag(t.id, "featured", v))} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/tours/${t.id}`} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted" title="Edit" aria-label={`Edit ${t.title}`}><Pencil className="size-4" /></Link>
                    <IconBtn label="Duplicate" onClick={() => run(() => duplicateTour(t.id))}><Copy /></IconBtn>
                    <a href={`/tours/${t.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted" title="View on site" aria-label="View on site"><ExternalLink className="size-4" /></a>
                    <ConfirmDelete size="icon" what="tour" onConfirm={() => run(() => deleteTour(t.id))} />
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No tours found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
