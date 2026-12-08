"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  Mountain,
  Phone,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/db/schema";
import type { MenuData } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { ButtonLink } from "../ui/button";
import { ThemeToggle } from "./theme-toggle";
import Image from "next/image";

type Group = MenuData["destinations"][number];
type MegaKey = "destinations" | "activities" | "regions";

const megaItems: { key: MegaKey; label: string; base: string; all: string }[] =
  [
    {
      key: "destinations",
      label: "Destinations",
      base: "/destinations",
      all: "View all destinations",
    },
    {
      key: "activities",
      label: "Activities",
      base: "/activities",
      all: "View all activities",
    },
    {
      key: "regions",
      label: "Trekking",
      base: "/regions",
      all: "View all trekking regions",
    },
  ];

const plainLinks = [
  { href: "/tours", label: "All Trips" },
  { href: "/blog", label: "Blog" },
  { href: "/pages/about-us", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({
  menu,
  settings,
}: {
  menu: MenuData;
  settings: SiteSettings;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<MegaKey | null>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const solid = scrolled || open !== null;

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      onMouseLeave={() => setOpen(null)}
    >
      {/* Top bar */}
      <div
        className={cn(
          "hidden overflow-hidden bg-[#0b2a2a] text-xs text-white/80 transition-all duration-300 lg:block",
          scrolled ? "max-h-0" : "max-h-10",
        )}
      >
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-8">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {settings.address}
            </span>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 hover:text-white"
            >
              <Phone className="size-3.5" />
              {settings.phone}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-1.5 hover:text-white"
            >
              <Mail className="size-3.5" />
              {settings.email}
            </a>
          </div>
          <div className="flex items-center gap-4">
            {settings.tripadvisor && (
              <a
                href={settings.tripadvisor}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                TripAdvisor
              </a>
            )}
            {settings.googleReviews && (
              <a
                href={settings.googleReviews}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Google Reviews
              </a>
            )}
            <Link
              href="/enquiry"
              className="rounded-full bg-accent px-3 py-1 font-semibold text-accent-foreground"
            >
              Quick Inquiry
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          "transition-all duration-300",
          solid
            ? "border-b border-border/60 bg-background/85 text-foreground shadow-[0_8px_30px_-12px_rgba(0,0,0,0.15)] backdrop-blur-xl"
            : "bg-gradient-to-b from-black/50 to-transparent text-white",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label={settings.siteName}
          >
            {/* <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <Mountain className="size-5" />
            </span> */}
            <Image
              src="/logo.png"
              alt="himalayan bliss and travels and holidays.com"
              height={100}
              width={200}
              className="object-contain w-20"
            />
            <span className="leading-tight">
              <span className="block font-display text-lg font-semibold">
                {settings.siteName.split(" ").slice(0, 2).join(" ")}
              </span>
              <span
                className={cn(
                  "block text-[10px] font-medium uppercase tracking-[0.2em]",
                  solid ? "text-muted-foreground" : "text-white/70",
                )}
              >
                {settings.siteName.split(" ").slice(2).join(" ") || "Travel"}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {megaItems.map((m) => (
              <button
                key={m.key}
                type="button"
                onMouseEnter={() => setOpen(m.key)}
                onClick={() => setOpen(open === m.key ? null : m.key)}
                aria-expanded={open === m.key}
                className={cn(
                  "flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition",
                  solid ? "hover:bg-muted" : "hover:bg-white/10",
                  open === m.key && (solid ? "bg-muted" : "bg-white/10"),
                )}
              >
                {m.label}
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform",
                    open === m.key && "rotate-180",
                  )}
                />
              </button>
            ))}
            {plainLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => setOpen(null)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  solid ? "hover:bg-muted" : "hover:bg-white/10",
                  pathname.startsWith(l.href) && "text-accent",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <ButtonLink
              href="/enquiry"
              variant="accent"
              size="sm"
              className="hidden sm:inline-flex"
            >
              Plan my trip
            </ButtonLink>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full lg:hidden"
              onClick={() => setMobile(true)}
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              key={open}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 hidden border-t border-border/60 bg-background/95 text-foreground shadow-2xl backdrop-blur-xl lg:block"
            >
              <MegaPanel
                groups={menu[open]}
                base={megaItems.find((m) => m.key === open)!.base}
                allLabel={megaItems.find((m) => m.key === open)!.all}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MobileMenu
        open={mobile}
        onClose={() => setMobile(false)}
        menu={menu}
        settings={settings}
      />
    </header>
  );
}

function MegaPanel({
  groups,
  base,
  allLabel,
}: {
  groups: Group[];
  base: string;
  allLabel: string;
}) {
  const [active, setActive] = useState(groups[0]?.id);
  const current = groups.find((g) => g.id === active) ?? groups[0];
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[280px_1fr] gap-8 px-8 py-8">
      <ul className="space-y-1 border-r border-border pr-6">
        {groups.map((g) => (
          <li key={g.id}>
            <Link
              href={`${base}/${g.slug}`}
              onMouseEnter={() => setActive(g.id)}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition",
                g.id === current?.id
                  ? "bg-primary-soft text-primary"
                  : "hover:bg-muted",
              )}
            >
              {g.name}
              <span className="text-xs text-muted-foreground">
                {g.tripCount}
              </span>
            </Link>
          </li>
        ))}
        <li className="pt-2">
          <Link
            href={base}
            className="flex items-center gap-1 px-3 text-sm font-semibold text-primary hover:underline"
          >
            {allLabel} <ArrowRight className="size-4" />
          </Link>
        </li>
      </ul>
      {current && (
        <div className="grid grid-cols-[1fr_300px] gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {current.name}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {current.tagline}
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1">
              {current.tours.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/tours/${t.slug}`}
                    className="block rounded-lg px-2 py-1.5 text-sm transition hover:bg-muted hover:text-primary"
                  >
                    {t.title}
                  </Link>
                </li>
              ))}
              {!current.tours.length && (
                <li className="px-2 text-sm text-muted-foreground">
                  New trips coming soon.
                </li>
              )}
            </ul>
            <Link
              href={`${base}/${current.slug}`}
              className="mt-4 inline-flex items-center gap-1 px-2 text-sm font-semibold text-primary hover:underline"
            >
              Explore {current.name} <ArrowRight className="size-4" />
            </Link>
          </div>
          {current.image && (
            <Link
              href={`${base}/${current.slug}`}
              className="group relative block h-56 overflow-hidden rounded-2xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.image.replace("w=1600", "w=600")}
                alt=""
                className="size-full object-cover transition duration-700 group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute bottom-4 left-4 text-lg font-semibold text-white">
                {current.name}
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  menu,
  settings,
}: {
  open: boolean;
  onClose: () => void;
  menu: MenuData;
  settings: SiteSettings;
}) {
  const [section, setSection] = useState<MegaKey | null>(null);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-[88%] max-w-sm flex-col bg-background text-foreground shadow-2xl lg:hidden"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            data-lenis-prevent
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <span className="font-display text-lg font-semibold">Menu</span>
              <button
                type="button"
                onClick={onClose}
                className="grid size-10 place-items-center rounded-full hover:bg-muted"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <Link
                href="/"
                className="block rounded-xl px-3 py-3 font-semibold hover:bg-muted"
              >
                Home
              </Link>
              {megaItems.map((m) => (
                <div key={m.key}>
                  <button
                    type="button"
                    onClick={() => setSection(section === m.key ? null : m.key)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 font-semibold hover:bg-muted"
                    aria-expanded={section === m.key}
                  >
                    {m.label}
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform",
                        section === m.key && "rotate-180",
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {section === m.key && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-3"
                      >
                        {menu[m.key].map((g) => (
                          <li key={g.id}>
                            <Link
                              href={`${m.base}/${g.slug}`}
                              className="flex justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              {g.name} <span>{g.tripCount}</span>
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href={m.base}
                            className="block px-3 py-2 text-sm font-semibold text-primary"
                          >
                            {m.all} →
                          </Link>
                        </li>
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              {plainLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block rounded-xl px-3 py-3 font-semibold hover:bg-muted"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="space-y-3 border-t border-border p-5 text-sm">
              <ButtonLink href="/enquiry" variant="accent" className="w-full">
                Plan my trip
              </ButtonLink>
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Phone className="size-4" />
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Mail className="size-4" />
                {settings.email}
              </a>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
