import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActivity, getDestination, getRegion, getSettings, listActivities, listDestinations, listRegions } from "@/lib/queries";
import { Container, Markdown } from "../ui/misc";
import { CtaBanner, PageHero, TaxonomyCard } from "./blocks";
import { Reveal, Stagger, StaggerItem } from "./motion";
import { pickFilters, TourListing } from "./tour-listing";

export type Kind = "destination" | "activity" | "region";

const config = {
  destination: { base: "/destinations", plural: "Destinations", list: listDestinations, get: getDestination, title: "Where to go", subtitle: "From the lakes of Pokhara to the monasteries of Bhutan — explore trips by destination." },
  activity: { base: "/activities", plural: "Activities", list: listActivities, get: getActivity, title: "Things to do", subtitle: "Trekking, paragliding, rafting, biking and more — choose your kind of adventure." },
  region: { base: "/regions", plural: "Trekking regions", list: listRegions, get: getRegion, title: "Trekking regions of Nepal", subtitle: "Every region has its own character. Find the trail that fits you." },
} as const;

export async function TaxonomyIndex({ kind }: { kind: Kind }) {
  const c = config[kind];
  const [items, settings] = await Promise.all([c.list(), getSettings()]);
  return (
    <>
      <PageHero title={c.title} subtitle={c.subtitle} image={items[0]?.image ?? settings.heroImage} crumbs={[{ label: c.plural }]} />
      <Container className="py-16">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d) => (
            <StaggerItem key={d.id}>
              <TaxonomyCard href={`${c.base}/${d.slug}`} name={d.name} image={d.image} tagline={d.tagline} tripCount={d.tripCount} className="aspect-[4/3]" />
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
      <CtaBanner title={settings.ctaTitle} text={settings.ctaText} image={settings.heroImage} />
    </>
  );
}

export async function taxonomyMetadata(kind: Kind, slug: string): Promise<Metadata> {
  const item = await config[kind].get(slug);
  return item ? { title: item.name, description: item.tagline ?? undefined } : {};
}

export async function TaxonomyDetail({ kind, slug, searchParams }: { kind: Kind; slug: string; searchParams: Record<string, string | string[] | undefined> }) {
  const c = config[kind];
  const item = await c.get(slug);
  if (!item) notFound();
  return (
    <>
      <PageHero title={item.name} subtitle={item.tagline} image={item.image} crumbs={[{ href: c.base, label: c.plural }, { label: item.name }]} />
      <Container className="py-12">
        {item.description && (
          <Reveal className="mb-12 max-w-3xl">
            <Markdown className="text-lg text-muted-foreground">{item.description}</Markdown>
          </Reveal>
        )}
        <TourListing filters={pickFilters(searchParams)} fixed={{ [kind]: slug }} />
      </Container>
    </>
  );
}
