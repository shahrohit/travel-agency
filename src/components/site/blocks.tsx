import { ArrowRight, ChevronRight, Clock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { TourCardData } from "@/lib/queries";
import { cn, formatPrice } from "@/lib/utils";
import { ButtonLink } from "../ui/button";
import { Container, DifficultyBadge, Stars } from "../ui/misc";
import { Reveal } from "./motion";

export function PageHero({
  title,
  subtitle,
  image,
  crumbs = [],
  children,
  size = "md",
}: {
  title: string;
  subtitle?: string | null;
  image?: string | null;
  crumbs?: { href?: string; label: string }[];
  children?: React.ReactNode;
  size?: "md" | "lg";
}) {
  return (
    <section className={cn("relative isolate flex items-end overflow-hidden bg-[#0b2a2a] text-white", size === "lg" ? "min-h-[62vh]" : "min-h-[46vh]")}>
      {image && (
        <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover animate-[heroZoom_20s_ease-out_forwards]" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/40" />
      <Container className="pb-12 pt-32 lg:pt-40">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-white/75">
            <Link href="/" className="hover:text-white">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" />
                {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <Reveal>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight text-balance sm:text-5xl lg:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-base text-white/80 sm:text-lg">{subtitle}</p>}
        </Reveal>
        {children}
      </Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel = "View all",
  center,
}: {
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  href?: string | null;
  linkLabel?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={cn("mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", center && "items-center text-center sm:flex-col sm:items-center")}>
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow && (
          <p className={cn("mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary", center && "justify-center")}>
            <span className="h-px w-8 bg-accent" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl font-semibold leading-tight text-balance sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 text-muted-foreground">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary">
          {linkLabel}
          <span className="grid size-8 place-items-center rounded-full border border-primary/30 transition group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowRight className="size-4" />
          </span>
        </Link>
      )}
    </Reveal>
  );
}

export function PriceTag({ tour, className }: { tour: Pick<TourCardData, "price" | "oldPrice" | "priceOnRequest">; className?: string }) {
  const price = formatPrice(tour.price);
  if (tour.priceOnRequest || !price)
    return (
      <div className={className}>
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Price</p>
        <p className="font-semibold text-foreground">On request</p>
      </div>
    );
  return (
    <div className={className}>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">From</p>
      <p className="flex items-baseline gap-2">
        <span className="text-xl font-bold text-primary">{price}</span>
        {tour.oldPrice && <span className="text-sm text-muted-foreground line-through">{formatPrice(tour.oldPrice)}</span>}
      </p>
    </div>
  );
}

export function TourCard({ tour, priority }: { tour: TourCardData; priority?: boolean }) {
  const rating = tour.rating ? Number(tour.rating) : 0;
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {tour.coverImage && (
          <Image
            src={tour.coverImage}
            alt={tour.title}
            fill
            priority={priority}
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <DifficultyBadge value={tour.difficulty} className="absolute left-4 top-4 shadow" />
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow backdrop-blur">
          <Clock className="size-3.5" /> {tour.durationLabel ?? `${tour.durationDays} Days`}
        </span>
        <span className="absolute bottom-4 left-4 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-white">
          <MapPin className="size-3.5" /> {tour.regionName ?? tour.destinationName}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-primary">{tour.activityName}</span>
          {rating > 0 && (
            <span className="flex items-center gap-1">
              <Stars value={rating} size={12} /> {rating.toFixed(1)} ({tour.reviewCount})
            </span>
          )}
        </div>
        <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug transition group-hover:text-primary">{tour.title}</h3>
        {tour.summary && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{tour.summary}</p>}
        <div className="mt-auto flex items-end justify-between border-t border-border pt-4">
          <PriceTag tour={tour} />
          <span className="flex items-center gap-1 text-sm font-semibold text-primary">
            Details <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function TaxonomyCard({
  href,
  name,
  image,
  tagline,
  tripCount,
  className,
}: {
  href: string;
  name: string;
  image?: string | null;
  tagline?: string | null;
  tripCount?: number;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group relative block overflow-hidden rounded-3xl bg-muted", className)}>
      {image && (
        <Image src={image} alt={name} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-110" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition group-hover:from-black/90" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        {tripCount !== undefined && (
          <span className="mb-2 inline-block rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur">
            {tripCount} {tripCount === 1 ? "trip" : "trips"}
          </span>
        )}
        <h3 className="font-display text-2xl font-semibold">{name}</h3>
        {tagline && (
          <p className="mt-1 max-h-0 overflow-hidden text-sm text-white/80 opacity-0 transition-all duration-500 group-hover:max-h-20 group-hover:opacity-100">
            {tagline}
          </p>
        )}
      </div>
    </Link>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
      <p className="font-display text-2xl">{title}</p>
      {text && <p className="mt-2 text-muted-foreground">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function CtaBanner({ title, text, image }: { title: string; text: string; image?: string | null }) {
  return (
    <section className="py-20">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#0b2a2a] px-6 py-16 text-center text-white sm:px-16">
            {image && <Image src={image} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-40" />}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b2a2a] via-[#0b2a2a]/70 to-transparent" />
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold sm:text-5xl">{title}</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">{text}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/enquiry" variant="accent" size="lg">Send an inquiry</ButtonLink>
              <ButtonLink href="/contact" variant="glass" size="lg">Contact us</ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
