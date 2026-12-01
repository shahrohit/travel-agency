"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BookOpen,
  ExternalLink,
  FileText,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Map,
  MapPin,
  Menu,
  Mountain,
  Settings,
  Star,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/lib/actions/admin";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "../site/theme-toggle";

const groups = [
  { label: "Overview", items: [{ href: "/admin", label: "Dashboard", Icon: LayoutDashboard }, { href: "/admin/enquiries", label: "Inquiries", Icon: Inbox, badge: "enquiries" as const }] },
  {
    label: "Trips",
    items: [
      { href: "/admin/tours", label: "Tours", Icon: Mountain },
      { href: "/admin/destinations", label: "Destinations", Icon: MapPin },
      { href: "/admin/activities", label: "Activities", Icon: Activity },
      { href: "/admin/regions", label: "Trekking regions", Icon: Map },
      { href: "/admin/home-sections", label: "Homepage sections", Icon: LayoutTemplate },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/reviews", label: "Reviews", Icon: Star, badge: "reviews" as const },
      { href: "/admin/blog", label: "Blog", Icon: BookOpen },
      { href: "/admin/pages", label: "Pages", Icon: FileText },
      { href: "/admin/faqs", label: "FAQs", Icon: HelpCircle },
    ],
  },
  { label: "System", items: [{ href: "/admin/settings", label: "Site settings", Icon: Settings }, { href: "/admin/users", label: "Users", Icon: Users }] },
];

export function AdminSidebar({ user, counts }: { user: { name?: string | null; email?: string | null }; counts: { enquiries: number; reviews: number } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex h-16 items-center gap-2.5 px-5">
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><Mountain className="size-5" /></span>
        <span className="font-display text-lg font-semibold">Admin</span>
      </Link>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map(({ href, label, Icon, ...rest }) => {
                const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
                const badge = "badge" in rest && rest.badge ? counts[rest.badge] : 0;
                return (
                  <li key={href}>
                    <Link href={href} className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition", active ? "text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                      {active && <motion.span layoutId="admin-nav" className="absolute inset-0 -z-10 rounded-xl bg-primary-soft" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                      <Icon className="size-4" />
                      <span className="flex-1">{label}</span>
                      {badge > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">{badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
          <ExternalLink className="size-4" /> View website
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{user.name?.[0] ?? "A"}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
          <form action={logout}>
            <button type="submit" className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-danger" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">{nav}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-muted" aria-label="Open menu"><Menu className="size-5" /></button>
        <span className="font-display font-semibold">Admin</span>
        <ThemeToggle />
      </header>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 bg-card shadow-2xl lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-10 place-items-center rounded-lg hover:bg-muted" aria-label="Close menu"><X className="size-5" /></button>
              {nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
