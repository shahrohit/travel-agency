import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { ContactAside } from "@/components/site/contact-aside";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Reveal } from "@/components/site/motion";
import { Container } from "@/components/ui/misc";
import { db } from "@/db";
import { tours } from "@/db/schema";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Send an Inquiry", description: "Tell us about your trip and we'll reply within 24 hours." };

export default async function EnquiryPage({ searchParams }: { searchParams: Promise<{ tour?: string }> }) {
  const { tour: slug } = await searchParams;
  const [settings, tour] = await Promise.all([
    getSettings(),
    slug ? db.query.tours.findFirst({ where: eq(tours.slug, slug), columns: { id: true, title: true } }) : null,
  ]);
  return (
    <>
      <PageHero title="Plan your trip with us" subtitle="Share a few details and our local travel experts will design an itinerary around you." image={settings.heroImage} crumbs={[{ label: "Inquiry" }]} />
      <Container className="grid gap-10 py-16 lg:grid-cols-[1fr_380px]">
        <Reveal className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <h2 className="font-display text-3xl font-semibold">Send an inquiry</h2>
          <p className="mb-8 mt-2 text-muted-foreground">No payment, no obligation — just a conversation about your trip.</p>
          <EnquiryForm tour={tour ?? null} />
        </Reveal>
        <ContactAside settings={settings} />
      </Container>
    </>
  );
}
