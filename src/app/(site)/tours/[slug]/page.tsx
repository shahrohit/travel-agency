import {
  Bed,
  Bus,
  CalendarRange,
  Check,
  Clock,
  Flag,
  Gauge,
  Info,
  MapPin,
  Mountain,
  ScrollText,
  Sun,
  Users,
  Utensils,
  X,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TourCard } from "@/components/site/blocks";
import { Accordion, Gallery, ReadMore, SectionNav } from "@/components/site/interactive";
import { Reveal } from "@/components/site/motion";
import { TourEnquiry } from "@/components/site/tour-enquiry";
import { Container, DifficultyBadge, Markdown, Stars } from "@/components/ui/misc";
import { getSettings, getSimilarTours, getTourBySlug } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tour = await getTourBySlug((await params).slug);
  if (!tour) return {};
  return {
    title: tour.metaTitle || tour.title,
    description: tour.metaDescription || tour.summary || undefined,
    openGraph: { images: tour.coverImage ? [tour.coverImage] : [] },
  };
}

export default async function TourPage({ params }: Props) {
  const tour = await getTourBySlug((await params).slug);
  if (!tour) notFound();
  const [similar, settings] = await Promise.all([getSimilarTours(tour.id, tour.activityId, tour.regionId), getSettings()]);

  const rating = tour.reviews.length ? tour.reviews.reduce((a, r) => a + r.rating, 0) / tour.reviews.length : 0;
  const images = tour.images.length ? tour.images : tour.coverImage ? [{ url: tour.coverImage, alt: tour.title }] : [];

  const facts = [
    { Icon: Clock, label: "Duration", value: tour.durationLabel ?? `${tour.durationDays} days` },
    { Icon: Gauge, label: "Difficulty", value: tour.difficulty },
    { Icon: Mountain, label: "Max elevation", value: tour.maxElevation },
    { Icon: Sun, label: "Best season", value: tour.bestSeason },
    { Icon: Bus, label: "Transportation", value: tour.transportation },
    { Icon: Flag, label: "Trip type", value: tour.tripType },
    { Icon: MapPin, label: "Starts / ends", value: tour.startEnd },
    { Icon: Bed, label: "Accommodation", value: tour.accommodation },
    { Icon: Utensils, label: "Meals", value: tour.meals },
    { Icon: ScrollText, label: "Permits", value: tour.permits },
    { Icon: Users, label: "Group size", value: tour.groupSize },
  ].filter((f) => f.value);

  const nav = [
    { id: "overview", label: "Overview" },
    tour.itinerary.length ? { id: "itinerary", label: "Itinerary" } : null,
    { id: "includes", label: "Includes" },
    tour.sections.length ? { id: "guide", label: "Travel guide" } : null,
    tour.faqs.length ? { id: "faqs", label: "FAQs" } : null,
    { id: "reviews", label: "Reviews" },
  ].filter(Boolean) as { id: string; label: string }[];

  const crumbs = [
    tour.destination && { href: `/destinations/${tour.destination.slug}`, label: tour.destination.name },
    tour.activity && { href: `/activities/${tour.activity.slug}`, label: tour.activity.name },
  ].filter(Boolean) as { href: string; label: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    image: tour.coverImage,
    ...(tour.price && !tour.priceOnRequest ? { offers: { "@type": "Offer", price: tour.price, priceCurrency: "USD" } } : {}),
    ...(rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.toFixed(1), reviewCount: tour.reviews.length } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="bg-[#0b2a2a] pb-10 pt-24 text-white lg:pt-32">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-2">/ <Link href={c.href} className="hover:text-white">{c.label}</Link></span>
            ))}
          </nav>
          <Reveal>
            <h1 className="max-w-4xl font-display text-3xl font-semibold leading-tight text-balance sm:text-5xl">{tour.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
              <DifficultyBadge value={tour.difficulty} />
              {tour.region && <Link href={`/regions/${tour.region.slug}`} className="rounded-full bg-white/10 px-3 py-1 font-medium hover:bg-white/20">{tour.region.name}</Link>}
              <span className="flex items-center gap-1.5 text-white/80"><Clock className="size-4" />{tour.durationLabel}</span>
              {rating > 0 && (
                <a href="#reviews" className="flex items-center gap-2 text-white/80 hover:text-white">
                  <Stars value={rating} /> {rating.toFixed(1)} ({tour.reviews.length} {tour.reviews.length === 1 ? "review" : "reviews"})
                </a>
              )}
            </div>
          </Reveal>
        </Container>
      </div>

      <Container className="pb-28 pt-8 lg:pb-20">
        <Reveal>
          <Gallery images={images} title={tour.title} />
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            <SectionNav items={nav} />

            {/* Quick facts */}
            <section id="overview" className="scroll-mt-40 pt-10">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {facts.map(({ Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-5" /></span>
                    <span className="min-w-0">
                      <span className="block text-xs text-muted-foreground">{label}</span>
                      <span className="block text-sm font-semibold leading-snug">{value}</span>
                    </span>
                  </div>
                ))}
              </div>

              <h2 className="mt-12 font-display text-3xl font-semibold">About this trip</h2>
              <div className="mt-4">
                <ReadMore lines={8}>
                  <Markdown>{tour.overview ?? tour.summary ?? ""}</Markdown>
                </ReadMore>
              </div>

              {!!tour.highlights?.length && (
                <div className="mt-10 rounded-3xl bg-primary-soft p-6 sm:p-8">
                  <h3 className="font-display text-2xl font-semibold">Trip highlights</h3>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {tour.highlights.map((h) => (
                      <li key={h} className="flex gap-3 text-sm">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" /></span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Itinerary */}
            {tour.itinerary.length > 0 && (
              <section id="itinerary" className="scroll-mt-40 pt-16">
                <h2 className="font-display text-3xl font-semibold">Itinerary</h2>
                <div className="mt-6">
                  <Accordion
                    allowToggleAll
                    defaultOpen={[tour.itinerary[0].id]}
                    items={tour.itinerary.map((d) => ({
                      id: d.id,
                      title: (
                        <span className="flex items-start gap-3">
                          <span className="shrink-0 rounded-lg bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">Day {d.day}</span>
                          <span>{d.title}</span>
                        </span>
                      ),
                      meta: [d.altitude && `⛰ ${d.altitude}`, d.duration && `⏱ ${d.duration}`, d.meals && `🍽 ${d.meals}`].filter(Boolean).join("   ·   ") || undefined,
                      content: <Markdown>{d.description ?? ""}</Markdown>,
                    }))}
                  />
                </div>
                {tour.mapImage && (
                  <div className="mt-8">
                    <h3 className="mb-3 text-lg font-semibold">Trip map</h3>
                    <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-border">
                      <Image src={tour.mapImage} alt={`${tour.title} map`} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Inclusions */}
            <section id="includes" className="scroll-mt-40 pt-16">
              <h2 className="font-display text-3xl font-semibold">What&apos;s included</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-border bg-card p-6">
                  <h3 className="flex items-center gap-2 font-semibold text-primary"><Check className="size-5" /> Included</h3>
                  <div className="mt-4 space-y-5">
                    {(tour.inclusions ?? []).map((g) => (
                      <div key={g.title}>
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{g.title}</p>
                        <ul className="mt-2 space-y-2">
                          {g.items.map((i) => (
                            <li key={i} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{i}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl border border-border bg-card p-6">
                  <h3 className="flex items-center gap-2 font-semibold text-danger"><X className="size-5" /> Not included</h3>
                  <ul className="mt-4 space-y-2">
                    {(tour.exclusions ?? []).map((i) => (
                      <li key={i} className="flex gap-2 text-sm"><X className="mt-0.5 size-4 shrink-0 text-danger" />{i}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {tour.importantInfo && (
                <div className="mt-6 flex gap-4 rounded-3xl border border-accent/40 bg-accent/10 p-6">
                  <Info className="size-6 shrink-0 text-accent" />
                  <div>
                    <h3 className="font-semibold">Important information</h3>
                    <Markdown className="mt-1 text-sm text-muted-foreground">{tour.importantInfo}</Markdown>
                  </div>
                </div>
              )}
            </section>

            {/* Guide sections */}
            {tour.sections.length > 0 && (
              <section id="guide" className="scroll-mt-40 pt-16">
                <h2 className="font-display text-3xl font-semibold">Travel guide</h2>
                <div className="mt-6">
                  <Accordion items={tour.sections.map((s) => ({ id: s.id, title: s.title, content: <Markdown>{s.content}</Markdown> }))} />
                </div>
              </section>
            )}

            {/* FAQs */}
            {tour.faqs.length > 0 && (
              <section id="faqs" className="scroll-mt-40 pt-16">
                <h2 className="font-display text-3xl font-semibold">Frequently asked questions</h2>
                <div className="mt-6">
                  <Accordion items={tour.faqs.map((f) => ({ id: f.id, title: f.question, content: <Markdown>{f.answer}</Markdown> }))} />
                </div>
              </section>
            )}

            {/* Reviews */}
            <section id="reviews" className="scroll-mt-40 pt-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-3xl font-semibold">Reviews</h2>
                <Link href="/reviews#write" className="text-sm font-semibold text-primary hover:underline">Write a review</Link>
              </div>
              {tour.reviews.length ? (
                <div className="mt-6 space-y-4">
                  {tour.reviews.map((r) => (
                    <figure key={r.id} className="rounded-3xl border border-border bg-card p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <figcaption className="flex items-center gap-3">
                          <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{r.name[0]}</span>
                          <span>
                            <span className="block font-semibold">{r.name}</span>
                            <span className="block text-xs text-muted-foreground">{r.location} · {formatDate(r.createdAt)}</span>
                          </span>
                        </figcaption>
                        <Stars value={r.rating} />
                      </div>
                      {r.title && <p className="mt-4 font-semibold">{r.title}</p>}
                      <blockquote className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.content}</blockquote>
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-muted-foreground">No reviews yet — be the first to share your experience.</p>
              )}
            </section>
          </div>

          <aside>
            <TourEnquiry
              tour={{ id: tour.id, title: tour.title, price: tour.price, oldPrice: tour.oldPrice, priceOnRequest: tour.priceOnRequest, durationLabel: tour.durationLabel }}
              whatsapp={settings.whatsapp}
            />
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="pt-20">
            <h2 className="flex items-center gap-3 font-display text-3xl font-semibold"><CalendarRange className="size-7 text-primary" /> Similar trips</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((t) => <TourCard key={t.id} tour={t} />)}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
