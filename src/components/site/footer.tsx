import { Mail, MapPin, Mountain, Phone } from "lucide-react";
import Link from "next/link";
import type { SiteSettings } from "@/db/schema";
import { listActivities, listDestinations, listFooterPages } from "@/lib/queries";
import { Container } from "../ui/misc";
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsappIcon, YoutubeIcon } from "./social-icons";

export async function Footer({ settings }: { settings: SiteSettings }) {
  const [pages, destinations, activities] = await Promise.all([
    listFooterPages(),
    listDestinations(true),
    listActivities(true),
  ]);
  const socials = [
    { href: settings.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.youtube, label: "YouTube", Icon: YoutubeIcon },
    { href: settings.tiktok, label: "TikTok", Icon: TiktokIcon },
    { href: settings.whatsapp && `https://wa.me/${settings.whatsapp}`, label: "WhatsApp", Icon: WhatsappIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative overflow-hidden bg-[#0b2a2a] text-white/75">
      <svg className="absolute inset-x-0 top-0 h-24 w-full text-white/[0.03]" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 100 L180 30 L320 80 L520 10 L700 70 L880 20 L1060 75 L1260 15 L1440 60 V0 H0Z" />
      </svg>
      <Container className="relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <span className="grid size-10 place-items-center rounded-xl bg-primary"><Mountain className="size-5" /></span>
            <span className="font-display text-xl font-semibold">{settings.siteName}</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{settings.tagline}</p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="size-4 shrink-0 text-accent" />{settings.address}</li>
            <li><a className="flex gap-3 hover:text-white" href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone className="size-4 text-accent" />{settings.phone}</a></li>
            <li><a className="flex gap-3 hover:text-white" href={`mailto:${settings.email}`}><Mail className="size-4 text-accent" />{settings.email}</a></li>
          </ul>
          <div className="mt-6 flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full bg-white/5 transition hover:-translate-y-0.5 hover:bg-accent hover:text-accent-foreground">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <FooterCol title="Destinations" links={destinations.map((d) => ({ href: `/destinations/${d.slug}`, label: d.name }))} />
        <FooterCol title="Activities" links={activities.map((d) => ({ href: `/activities/${d.slug}`, label: d.name }))} />
        <FooterCol
          title="Company"
          links={[
            ...pages.map((p) => ({ href: `/pages/${p.slug}`, label: p.title })),
            { href: "/reviews", label: "Customer Reviews" },
            { href: "/faqs", label: "FAQs" },
            { href: "/blog", label: "Travel Blog" },
            { href: "/contact", label: "Contact Us" },
          ]}
        />
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <div className="flex gap-4">
            {settings.tripadvisor && <a href={settings.tripadvisor} target="_blank" rel="noreferrer" className="hover:text-white">TripAdvisor</a>}
            {settings.googleReviews && <a href={settings.googleReviews} target="_blank" rel="noreferrer" className="hover:text-white">Google Reviews</a>}
          </div>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-white">{title}</h3>
      <ul className="mt-5 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block transition hover:translate-x-1 hover:text-accent">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
