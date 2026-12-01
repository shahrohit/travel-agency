import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { pickFilters, TourListing } from "@/components/site/tour-listing";
import { Container } from "@/components/ui/misc";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "All Trips", description: "Browse all our treks, tours and adventures." };

export default async function ToursPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [sp, settings] = await Promise.all([searchParams, getSettings()]);
  return (
    <>
      <PageHero
        title="Find your next adventure"
        subtitle="Treks, day tours and multi-country journeys — filter by destination, activity or trip length."
        image={settings.heroImage}
        crumbs={[{ label: "All trips" }]}
      />
      <Container className="py-12">
        <TourListing filters={pickFilters(sp)} />
      </Container>
    </>
  );
}
