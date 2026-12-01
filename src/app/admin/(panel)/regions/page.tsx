import { asc, count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { TaxonomyManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { regions, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Trekking regions" };

export default async function Page() {
  const rows = await db
    .select({
      id: regions.id,
      name: regions.name,
      slug: regions.slug,
      tagline: regions.tagline,
      description: regions.description,
      image: regions.image,
      featured: regions.featured,
      sortOrder: regions.sortOrder,
      tripCount: count(tours.id),
    })
    .from(regions)
    .leftJoin(tours, eq(tours.regionId, regions.id))
    .groupBy(regions.id)
    .orderBy(asc(regions.sortOrder), asc(regions.name));
  return (
    <>
      <AdminPageHeader title="Trekking regions" description="Used to group tours on the website and in the menu." />
      <TaxonomyManager kind="region" label="Region" rows={rows} />
    </>
  );
}
