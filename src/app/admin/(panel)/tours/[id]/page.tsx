import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { TourForm } from "@/components/admin/tour-form";
import { db } from "@/db";
import { tours } from "@/db/schema";
import { getTaxonomyOptions } from "@/lib/admin-options";

export const metadata: Metadata = { title: "Edit tour" };

export default async function EditTour({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [tour, options] = await Promise.all([
    db.query.tours.findFirst({
      where: eq(tours.id, id),
      with: {
        images: { orderBy: (t, { asc }) => asc(t.sortOrder) },
        itinerary: { orderBy: (t, { asc }) => asc(t.day) },
        faqs: { orderBy: (t, { asc }) => asc(t.sortOrder) },
        sections: { orderBy: (t, { asc }) => asc(t.sortOrder) },
      },
    }),
    getTaxonomyOptions(),
  ]);
  if (!tour) notFound();
  const { createdAt: _c, updatedAt: _u, ...t } = tour;
  void [_c, _u];
  return (
    <>
      <AdminPageHeader title={t.title} description="Edit tour" />
      <TourForm
        options={options}
        initial={{
          ...t,
          highlights: t.highlights ?? [],
          inclusions: t.inclusions ?? [],
          exclusions: t.exclusions ?? [],
          images: t.images.map(({ url, alt }) => ({ url, alt })),
          itinerary: t.itinerary.map(({ title, altitude, duration, meals, description }) => ({ title, altitude, duration, meals, description })),
          faqs: t.faqs.map(({ question, answer }) => ({ question, answer })),
          sections: t.sections.map(({ title, content }) => ({ title, content })),
        }}
      />
    </>
  );
}
