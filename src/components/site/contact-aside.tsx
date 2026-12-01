import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/db/schema";
import { Reveal } from "./motion";

export function ContactAside({ settings }: { settings: SiteSettings }) {
  const items = [
    { Icon: Phone, label: "Call us", value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    { Icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    settings.whatsapp && { Icon: MessageCircle, label: "WhatsApp", value: `+${settings.whatsapp}`, href: `https://wa.me/${settings.whatsapp}` },
    { Icon: Clock, label: "Response time", value: "Within 24 hours" },
  ].filter(Boolean) as { Icon: typeof Phone; label: string; value: string; href?: string }[];
  return (
    <Reveal delay={0.1} className="space-y-4">
      {items.map(({ Icon, label, value, href }) => {
        const inner = (
          <>
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Icon className="size-5" /></span>
            <span>
              <span className="block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
              <span className="block font-semibold">{value}</span>
            </span>
          </>
        );
        return href ? (
          <a key={label} href={href} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">{inner}</a>
        ) : (
          <div key={label} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">{inner}</div>
        );
      })}
    </Reveal>
  );
}
