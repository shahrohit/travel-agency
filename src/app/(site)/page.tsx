import { ArrowRight, Award, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaBanner, SectionHeading, TaxonomyCard, TourCard } from "@/components/site/blocks";
import { ReviewCarousel, Slider } from "@/components/site/carousels";
import { Counter, Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { SearchBox } from "@/components/site/search-box";
import { Container, Stars } from "@/components/ui/misc";
import {
  getHomeSections,
  getReviewStats,
  getSettings,
  getStats,
  listActivities,
  listApprovedReviews,
  listDestinations,
  listPosts,
  listRegions,
} from "@/lib/queries";
import { cn, formatDate } from "@/lib/utils";

export default async function HomePage() {
  const [settings, sections, destinations, allDestinations, regions, activities, allActivities, reviews, reviewStats, posts, stats] =
    await Promise.all([
      getSettings(),
      getHomeSections(),
      listDestinations(true),
      listDestinations(),
      listRegions(true),
      listActivities(true),
      listActivities(),
      listApprovedReviews(8),
      getReviewStats(),
      listPosts({ limit: 3 }),
      getStats(),
    ]);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#0b2a2a] text-white">
        {settings.heroImage && (
          <Image src={settings.heroImage} alt="" fill priority sizes="100vw" className="-z-10 object-cover animate-[heroZoom_20s_ease-out_forwards]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
        <Container className="pb-24 pt-36">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-accent" /> {settings.tagline}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 max-w-4xl font-display text-5xl font-semibold leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
              {settings.heroTitle}
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-2xl text-lg text-white/85">{settings.heroSubtitle}</p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 max-w-5xl">
            <SearchBox destinations={allDestinations} activities={allActivities} />
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4 text-sm text-white/85">
              <div className="flex items-center gap-3">
                <Stars value={reviewStats.average || 5} />
                <span><strong className="text-white">{(reviewStats.average || 5).toFixed(1)}</strong> from {reviewStats.count} traveller reviews</span>
              </div>
              <div className="flex items-center gap-2"><ShieldCheck className="size-5 text-accent" /> Licensed local guides</div>
              <div className="flex items-center gap-2"><HeartHandshake className="size-5 text-accent" /> Tailor-made itineraries</div>
            </div>
          </Reveal>
        </Container>
        <div className="absolute inset-x-0 bottom-6 hidden justify-center md:flex">
          <span className="flex h-10 w-6 justify-center rounded-full border-2 border-white/50 pt-2">
            <span className="h-2 w-1 animate-bounce rounded-full bg-white" />
          </span>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-card">
        <Container className="grid grid-cols-2 gap-6 py-10 text-center md:grid-cols-4">
          {[
            { n: stats.tours, s: "+", label: "Curated trips" },
            { n: stats.destinations, s: "", label: "Destinations" },
            { n: 12, s: "+", label: "Years of experience" },
            { n: 5000, s: "+", label: "Happy travellers" },
          ].map((x) => (
            <div key={x.label}>
              <p className="font-display text-4xl font-semibold text-primary"><Counter to={x.n} suffix={x.s} /></p>
              <p className="mt-1 text-sm text-muted-foreground">{x.label}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Curated tour sections */}
      {sections.map((s, i) => (
        <section key={s.id} className={cn("py-20", i % 2 === 1 && "bg-muted/60")}>
          <Container>
            <SectionHeading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} href={s.linkUrl} linkLabel="View all packages" />
            <Reveal>
              <Slider>{s.tours.map((t, j) => <TourCard key={t.id} tour={t} priority={i === 0 && j < 3} />)}</Slider>
            </Reveal>
          </Container>
        </section>
      ))}

      {/* Destinations */}
      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="Where to go" title="Popular destinations" subtitle="From lakeside Pokhara to the monasteries of Bhutan — pick a place to start." href="/destinations" linkLabel="All destinations" />
          <Stagger className="grid auto-rows-[220px] grid-cols-2 gap-4 md:auto-rows-[260px] md:grid-cols-4">
            {destinations.slice(0, 7).map((d, i) => (
              <StaggerItem key={d.id} className={cn(i === 0 && "col-span-2 row-span-2", i === 3 && "md:col-span-2")}>
                <TaxonomyCard href={`/destinations/${d.slug}`} name={d.name} image={d.image} tagline={d.tagline} tripCount={d.tripCount} className="size-full" />
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Trekking regions */}
      <section className="relative overflow-hidden bg-[#0b2a2a] py-20 text-white">
        <Container>
          <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><span className="h-px w-8 bg-accent" />Trek regions</p>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">Popular trekking regions in Nepal</h2>
            </div>
            <Link href="/regions" className="inline-flex items-center gap-2 text-sm font-semibold text-accent">All regions <ArrowRight className="size-4" /></Link>
          </Reveal>
          <Stagger className="flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:overflow-visible">
            {regions.map((r) => (
              <StaggerItem key={r.id} className="w-64 shrink-0 snap-start lg:w-auto">
                <TaxonomyCard href={`/regions/${r.slug}`} name={r.name} image={r.image} tagline={r.tagline} tripCount={r.tripCount} className="aspect-[3/4]" />
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Activities */}
      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="Things to do" title="Choose your adventure" href="/activities" linkLabel="All activities" />
          <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {activities.map((a) => (
              <StaggerItem key={a.id}>
                <Link href={`/activities/${a.slug}`} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-3 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-xl sm:size-20">
                    {a.image && <Image src={a.image} alt="" fill sizes="80px" className="object-cover transition duration-500 group-hover:scale-110" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-tight group-hover:text-primary">{a.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{a.tripCount} trips</span>
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Why us */}
      <section className="bg-muted/60 py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image src={destinations[0]?.image ?? settings.heroImage} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 right-4 rounded-2xl bg-card p-5 shadow-2xl sm:right-[-1.5rem]">
              <p className="font-display text-3xl font-semibold text-primary">98%</p>
              <p className="text-sm text-muted-foreground">would travel with us again</p>
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow="Why travel with us" title="Local experts, every step of the way" subtitle="We're based in Pokhara and have spent years walking these trails. That means honest advice, fair prices and trips that run smoothly." />
            <Stagger className="grid gap-5 sm:grid-cols-2">
              {[
                { Icon: Award, title: "Licensed guides", text: "Government-licensed, first-aid trained and fluent in English." },
                { Icon: HeartHandshake, title: "Tailor-made", text: "Every itinerary can be adjusted to your pace, budget and dates." },
                { Icon: ShieldCheck, title: "Safety first", text: "Altitude-aware itineraries and 24/7 support while you travel." },
                { Icon: Leaf, title: "Responsible travel", text: "Fair wages, insured porters and support for local communities." },
              ].map(({ Icon, title, text }) => (
                <StaggerItem key={title} className="rounded-2xl border border-border bg-card p-5">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-5" /></span>
                  <p className="mt-4 font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="py-20">
          <Container>
            <SectionHeading eyebrow="Guest stories" title="What our travellers say" href="/reviews" linkLabel="All reviews" />
            <Reveal className="-mx-3">
              <ReviewCarousel reviews={reviews} />
            </Reveal>
          </Container>
        </section>
      )}

      {/* Blog */}
      {posts.length > 0 && (
        <section className="bg-muted/60 py-20">
          <Container>
            <SectionHeading eyebrow="From the trail" title="Travel blog" href="/blog" linkLabel="Read the blog" />
            <Stagger className="grid gap-6 md:grid-cols-3">
              {posts.map((p) => (
                <StaggerItem key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      {p.coverImage && <Image src={p.coverImage} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">{p.categoryName} · {formatDate(p.publishedAt)}</p>
                      <h3 className="mt-2 text-lg font-semibold leading-snug group-hover:text-primary">{p.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      <CtaBanner title={settings.ctaTitle} text={settings.ctaText} image={regions[1]?.image ?? settings.heroImage} />
    </>
  );
}
