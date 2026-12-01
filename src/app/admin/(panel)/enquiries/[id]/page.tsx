import { eq } from "drizzle-orm";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryActions } from "@/components/admin/enquiry-post";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { Card, StatusPill } from "@/components/admin/ui";
import { db } from "@/db";
import { enquiries, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Inquiry" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const q = await db.query.enquiries.findFirst({ where: eq(enquiries.id, id) });
  if (!q) notFound();
  const tour = q.tourId ? await db.query.tours.findFirst({ where: eq(tours.id, q.tourId), columns: { slug: true, id: true } }) : null;

  const rows: [string, React.ReactNode][] = [
    ["Name", q.name],
    ["Email", <a key="e" href={`mailto:${q.email}`} className="text-primary hover:underline">{q.email}</a>],
    ["Phone", q.phone],
    ["Country", q.country],
    ["Trip", q.tourTitle && (tour ? <Link key="t" href={`/admin/tours/${tour.id}`} className="text-primary hover:underline">{q.tourTitle}</Link> : q.tourTitle)],
    ["Subject", q.subject],
    ["Preferred date", q.travelDate],
    ["Travellers", q.travelers],
    ["Type", <span key="ty" className="capitalize">{q.type}</span>],
    ["Received", q.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })],
  ];

  return (
    <>
      <Link href="/admin/enquiries" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All inquiries</Link>
      <AdminPageHeader title={`Inquiry #${q.id}`} description={q.tourTitle ?? q.subject ?? "General inquiry"} actions={<StatusPill status={q.status} />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card title="Details">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[160px_1fr]">
              {rows.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title="Message">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{q.message || <span className="text-muted-foreground">No message.</span>}</p>
          </Card>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            {q.emailSent ? <CheckCircle2 className="size-4 text-primary" /> : <XCircle className="size-4 text-danger" />}
            {q.emailSent ? "Email notification sent." : "Email notification failed — check your SMTP settings in .env."}
          </p>
        </div>
        <EnquiryActions id={q.id} status={q.status} notes={q.adminNotes ?? ""} email={q.email} phone={q.phone} name={q.name} tourTitle={q.tourTitle} />
      </div>
    </>
  );
}
