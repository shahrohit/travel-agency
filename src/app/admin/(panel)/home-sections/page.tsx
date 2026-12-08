import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { HomeSectionsManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { homeSectionTours, homeSections, tours } from "@/db/schema";

export const metadata: Metadata = { title: "Homepage sections" };

export default async function Page() {
  const [sections, tourList] = await Promise.all([
    db.select().from(homeSections).orderBy(asc(homeSections.sortOrder)),
    db
      .select({ id: tours.id, title: tours.title })
      .from(tours)
      .orderBy(asc(tours.title)),
  ]);
  const links = await db.select().from(homeSectionTours).orderBy(asc(homeSectionTours.sortOrder));
  return (
    <>
      <AdminPageHeader
        title="Homepage sections"
        description="Choose which tour rows appear on the homepage, and in what order."
      />
      <HomeSectionsManager
        tours={tourList}
        sections={sections.map((s) => ({
          ...s,
          tourIds: links.filter((l) => l.sectionId === s.id).map((l) => l.tourId),
        }))}
      />
    </>
  );
}
