import { and, count, desc, eq, like, or } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-post";
import { AdminSearch } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };

const PAGE = 25;
type Status = "new" | "contacted" | "closed";

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const status = (["new", "contacted", "closed"] as const).includes(sp.status as Status) ? (sp.status as Status) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const term = sp.q?.trim();
  const where = and(
    status ? eq(enquiries.status, status) : undefined,
    term ? or(like(enquiries.name, `%${term}%`), like(enquiries.email, `%${term}%`), like(enquiries.tourTitle, `%${term}%`)) : undefined,
  );
  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(enquiries).where(where).orderBy(desc(enquiries.createdAt)).limit(PAGE).offset((page - 1) * PAGE),
    db.select({ n: count() }).from(enquiries).where(where),
    db.select({ status: enquiries.status, n: count() }).from(enquiries).groupBy(enquiries.status),
  ]);
  const total = counts.reduce((a, c) => a + c.n, 0);
  const pages = Math.max(1, Math.ceil(n / PAGE));
  const qs = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams(Object.entries({ status, q: term, ...patch }).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
    return `/admin/enquiries${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <AdminPageHeader title="Inquiries" description="Every form submission from the website. Each one was also emailed to your inquiry address." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 text-sm">
          {[{ v: undefined, l: "All", c: total }, ...(["new", "contacted", "closed"] as const).map((s) => ({ v: s, l: s, c: counts.find((x) => x.status === s)?.n ?? 0 }))].map((t) => (
            <Link key={t.l} href={qs({ status: t.v, page: undefined })} className={cn("whitespace-nowrap rounded-full px-4 py-1.5 font-semibold capitalize", status === t.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {t.l} <span className="opacity-70">{t.c}</span>
            </Link>
          ))}
        </div>
        <AdminSearch base="/admin/enquiries" value={term ?? ""} placeholder="Search name, email or trip…" extra={{ status }} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">From</th>
                <th className="px-3 py-3 font-semibold">Trip / subject</th>
                <th className="px-3 py-3 font-semibold">Travel date</th>
                <th className="px-3 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((q) => (
                <tr key={q.id} className={cn("hover:bg-muted/40", q.status === "new" && "font-medium")}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${q.id}`} className="flex items-center gap-2 font-semibold hover:text-primary">
                      {q.status === "new" && <span className="size-2 rounded-full bg-accent" />}
                      {q.name}
                    </Link>
                    <p className="text-xs font-normal text-muted-foreground">{q.email}{q.country ? ` · ${q.country}` : ""}</p>
                  </td>
                  <td className="max-w-64 truncate px-3 py-3">{q.tourTitle ?? q.subject ?? <span className="text-muted-foreground">{q.type === "contact" ? "Contact message" : "General inquiry"}</span>}</td>
                  <td className="px-3 py-3 text-muted-foreground">{q.travelDate ?? "—"}{q.travelers ? ` · ${q.travelers} pax` : ""}</td>
                  <td className="px-3 py-3 text-muted-foreground">{formatDate(q.createdAt)}</td>
                  <td className="px-4 py-3"><EnquiryStatusSelect id={q.id} status={q.status} /></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="px-4 py-14 text-center text-muted-foreground">No inquiries found.</td></tr>}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
            <span className="text-muted-foreground">Page {page} of {pages}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={qs({ page: page - 1 })} className="rounded-lg border border-border px-3 py-1.5 hover:bg-muted">Previous</Link>}
              {page < pages && <Link href={qs({ page: page + 1 })} className="rounded-lg border border-border px-3 py-1.5 hover:bg-muted">Next</Link>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
