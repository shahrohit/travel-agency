import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { ContactAside } from "@/components/site/contact-aside";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Reveal } from "@/components/site/motion";
import { Container } from "@/components/ui/misc";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero title="Get in touch" subtitle="Questions about a trip, a custom itinerary or anything else — we'd love to hear from you." image={settings.heroImage} crumbs={[{ label: "Contact" }]} />
      <Container className="grid gap-10 py-16 lg:grid-cols-[1fr_380px]">
        <Reveal className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <h2 className="font-display text-3xl font-semibold">Send us a message</h2>
          <p className="mb-8 mt-2 text-muted-foreground">We reply to every message within 24 hours.</p>
          <EnquiryForm type="contact" showSubject />
        </Reveal>
        <div className="space-y-4">
          <ContactAside settings={settings} />
          <Reveal delay={0.2} className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3 p-5">
              <MapPin className="size-5 text-primary" />
              <span className="text-sm font-semibold">{settings.address}</span>
            </div>
            {settings.mapEmbedUrl && (
              <iframe src={settings.mapEmbedUrl} title="Office location map" className="h-64 w-full border-0" loading="lazy" />
            )}
          </Reveal>
        </div>
      </Container>
    </>
  );
}
