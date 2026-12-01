import { desc, eq, like, or } from "drizzle-orm";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { ToursTable } from "@/components/admin/tours-table";
import { ButtonLink } from "@/components/ui/button";
import { db } from "@/db";
import { activities, destinations, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Tours" };

export default async function AdminTours({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const rows = await db
    .select({
      id: tours.id,
      title: tours.title,
      slug: tours.slug,
      coverImage: tours.coverImage,
      durationLabel: tours.durationLabel,
      price: tours.price,
      priceOnRequest: tours.priceOnRequest,
      featured: tours.featured,
      published: tours.published,
      updatedAt: tours.updatedAt,
      destination: destinations.name,
      activity: activities.name,
    })
    .from(tours)
    .leftJoin(destinations, eq(tours.destinationId, destinations.id))
    .leftJoin(activities, eq(tours.activityId, activities.id))
    .where(q ? or(like(tours.title, `%${q}%`), like(destinations.name, `%${q}%`), like(activities.name, `%${q}%`)) : undefined)
    .orderBy(desc(tours.updatedAt));
  return (
    <>
      <AdminPageHeader title="Tours" description={`${rows.length} tours`} actions={<ButtonLink href="/admin/tours/new"><Plus /> New tour</ButtonLink>} />
      <ToursTable rows={rows} q={q ?? ""} />
    </>
  );
}
