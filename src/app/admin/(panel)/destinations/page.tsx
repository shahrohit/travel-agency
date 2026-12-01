import { asc, count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { TaxonomyManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { destinations, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Destinations" };

export default async function Page() {
  const rows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      slug: destinations.slug,
      tagline: destinations.tagline,
      description: destinations.description,
      image: destinations.image,
      featured: destinations.featured,
      sortOrder: destinations.sortOrder,
      tripCount: count(tours.id),
    })
    .from(destinations)
    .leftJoin(tours, eq(tours.destinationId, destinations.id))
    .groupBy(destinations.id)
    .orderBy(asc(destinations.sortOrder), asc(destinations.name));
  return (
    <>
      <AdminPageHeader title="Destinations" description="Used to group tours on the website and in the menu." />
      <TaxonomyManager kind="destination" label="Destination" rows={rows} />
    </>
  );
}
