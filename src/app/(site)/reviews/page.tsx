import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/blocks";
import { ReviewForm } from "@/components/site/enquiry-form";
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { Container, Stars } from "@/components/ui/misc";
import { db } from "@/db";
import { tours } from "@/db/schema";
import { getReviewStats, getSettings, listApprovedReviews } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Customer Reviews" };

export default async function ReviewsPage() {
  const [reviews, stats, settings, tourList] = await Promise.all([
    listApprovedReviews(),
    getReviewStats(),
    getSettings(),
    db.select({ id: tours.id, title: tours.title }).from(tours).where(eq(tours.published, true)).orderBy(asc(tours.title)),
  ]);
  return (
    <>
      <PageHero title="Traveller reviews" subtitle="Real stories from guests who explored the Himalayas with us." image={settings.heroImage} crumbs={[{ label: "Reviews" }]}>
        <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/10 px-5 py-2.5 backdrop-blur">
          <Stars value={stats.average} size={18} />
          <span className="font-semibold">{stats.average.toFixed(1)} / 5</span>
          <span className="text-white/70">· {stats.count} reviews</span>
        </div>
      </PageHero>
      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_420px]">
        <Stagger className="columns-1 gap-5 md:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid">
          {reviews.map((r) => (
            <StaggerItem key={r.id}>
              <figure className="rounded-3xl border border-border bg-card p-6">
                <Stars value={r.rating} />
                {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
                <blockquote className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.content}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-sm">
                  <span className="grid size-10 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{r.name[0]}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{r.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {r.location} · {formatDate(r.createdAt)}
                    </span>
                    {r.tour && <Link href={`/tours/${r.tour.slug}`} className="block truncate text-xs text-primary hover:underline">{r.tour.title}</Link>}
                  </span>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal>
          <div id="write" className="sticky top-28 scroll-mt-28 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Share your experience</h2>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">Travelled with us? We&apos;d love to hear about it.</p>
            <ReviewForm tours={tourList} />
          </div>
        </Reveal>
      </Container>
    </>
  );
}
