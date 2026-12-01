import { asc, count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { TaxonomyManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { activities, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Activities" };

export default async function Page() {
  const rows = await db
    .select({
      id: activities.id,
      name: activities.name,
      slug: activities.slug,
      tagline: activities.tagline,
      description: activities.description,
      image: activities.image,
      featured: activities.featured,
      sortOrder: activities.sortOrder,
      tripCount: count(tours.id),
    })
    .from(activities)
    .leftJoin(tours, eq(tours.activityId, activities.id))
    .groupBy(activities.id)
    .orderBy(asc(activities.sortOrder), asc(activities.name));
  return (
    <>
      <AdminPageHeader title="Activities" description="Used to group tours on the website and in the menu." />
      <TaxonomyManager kind="activity" label="Activity" rows={rows} />
    </>
  );
}
