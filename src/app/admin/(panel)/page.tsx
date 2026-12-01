import { count, desc, eq, gte, sql } from "drizzle-orm";
import { ArrowRight, Inbox, Mountain, Plus, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Card, StatusPill } from "@/components/admin/ui";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { ButtonLink } from "@/components/ui/button";
import { db } from "@/db";
import { enquiries, reviews, tours } from "@/db/schema";
import { formatDate } from "@/lib/utils";

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 86400000);
  const [[t], [e], [eNew], [e30], [r], [rPending], latest, popular, daily] = await Promise.all([
    db.select({ n: count() }).from(tours).where(eq(tours.published, true)),
    db.select({ n: count() }).from(enquiries),
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select({ n: count() }).from(enquiries).where(gte(enquiries.createdAt, since)),
    db.select({ n: count() }).from(reviews).where(eq(reviews.approved, true)),
    db.select({ n: count() }).from(reviews).where(eq(reviews.approved, false)),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(6),
    db
      .select({ title: enquiries.tourTitle, n: count() })
      .from(enquiries)
      .where(sql`${enquiries.tourTitle} is not null`)
      .groupBy(enquiries.tourTitle)
      .orderBy(desc(count()))
      .limit(5),
    db
      .select({ day: sql<string>`date(${enquiries.createdAt})`.as("day"), n: count() })
      .from(enquiries)
      .where(gte(enquiries.createdAt, new Date(Date.now() - 14 * 86400000)))
      .groupBy(sql`day`),
  ]);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), n: daily.find((x) => String(x.day).slice(0, 10) === key)?.n ?? 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.n));

  const stats = [
    { label: "Published tours", value: t.n, Icon: Mountain, href: "/admin/tours" },
    { label: "New inquiries", value: eNew.n, sub: `${e.n} total`, Icon: Inbox, href: "/admin/enquiries?status=new" },
    { label: "Inquiries (30 days)", value: e30.n, Icon: TrendingUp, href: "/admin/enquiries" },
    { label: "Reviews", value: r.n, sub: rPending.n ? `${rPending.n} awaiting approval` : undefined, Icon: Star, href: "/admin/reviews" },
  ];

  return (
    <>
      <AdminPageHeader title="Dashboard" description="An overview of your website activity." actions={<ButtonLink href="/admin/tours/new"><Plus /> New tour</ButtonLink>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, href }) => (
          <Link key={label} href={href} className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-4" /></span>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
            {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Inquiries — last 14 days">
          <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Bar chart of inquiries per day">
            {days.map((d) => (
              <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
                <div className="rounded-t-md bg-primary/80 transition group-hover:bg-primary" style={{ height: `${Math.max(2, (d.n / max) * 100)}%` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background group-hover:block">
                  {d.label}: {d.n}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{days[0].label}</span><span>{days[13].label}</span></div>
        </Card>
        <Card title="Most requested trips">
          {popular.length ? (
            <ol className="space-y-3">
              {popular.map((p, i) => (
                <li key={p.title} className="flex items-center gap-3 text-sm">
                  <span className="grid size-6 place-items-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  <span className="font-semibold">{p.n}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">No tour inquiries yet.</p>
          )}
        </Card>
      </div>

      <Card title="Latest inquiries" className="mt-6" actions={<Link href="/admin/enquiries" className="flex items-center gap-1 text-sm font-semibold text-primary">View all <ArrowRight className="size-4" /></Link>}>
        {latest.length ? (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[560px] text-sm">
              <tbody className="divide-y divide-border">
                {latest.map((q) => (
                  <tr key={q.id} className="hover:bg-muted/50">
                    <td className="px-5 py-3 sm:px-6">
                      <Link href={`/admin/enquiries/${q.id}`} className="font-semibold hover:text-primary">{q.name}</Link>
                      <p className="text-xs text-muted-foreground">{q.email}</p>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{q.tourTitle ?? q.subject ?? (q.type === "contact" ? "Contact message" : "General inquiry")}</td>
                    <td className="px-3 py-3 text-muted-foreground">{formatDate(q.createdAt)}</td>
                    <td className="px-5 py-3 text-right sm:px-6"><StatusPill status={q.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No inquiries yet. They&apos;ll appear here as soon as someone submits the form.</p>
        )}
      </Card>
    </>
  );
}
