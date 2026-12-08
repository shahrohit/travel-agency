import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { HomeSectionsManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { homeSections, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Homepage sections" };

export default async function Page() {
  const [sections, tourList] = await Promise.all([
    db.query.homeSections.findMany({
      orderBy: asc(homeSections.sortOrder),
      with: { tours: true },
    }),
    db
      .select({ id: tours.id, title: tours.title })
      .from(tours)
      .orderBy(asc(tours.title)),
  ]);
  return (
    <>
      <AdminPageHeader
        title="Homepage sections"
        description="Choose which tour rows appear on the homepage, and in what order."
      />
      <HomeSectionsManager
        tours={tourList}
        sections={sections.map(({ tours: t, ...s }) => ({
          ...s,
          tourIds: [...t]
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((x) => x.tourId),
        }))}
      />
    </>
  );
}
