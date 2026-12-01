import { asc, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { ReviewsManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { reviews, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Reviews" };

export default async function Page({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter = "" } = await searchParams;
  const [rows, tourList] = await Promise.all([
    db
      .select({
        id: reviews.id,
        tourId: reviews.tourId,
        name: reviews.name,
        email: reviews.email,
        location: reviews.location,
        rating: reviews.rating,
        title: reviews.title,
        content: reviews.content,
        approved: reviews.approved,
        createdAt: reviews.createdAt,
        tourTitle: tours.title,
      })
      .from(reviews)
      .leftJoin(tours, eq(reviews.tourId, tours.id))
      .where(filter === "pending" ? eq(reviews.approved, false) : filter === "approved" ? eq(reviews.approved, true) : undefined)
      .orderBy(asc(reviews.approved), desc(reviews.createdAt)),
    db.select({ id: tours.id, title: tours.title }).from(tours).orderBy(asc(tours.title)),
  ]);
  return (
    <>
      <AdminPageHeader title="Reviews" description="Reviews submitted on the website wait here until you approve them." />
      <ReviewsManager rows={rows} tours={tourList} filter={filter} />
    </>
  );
}
