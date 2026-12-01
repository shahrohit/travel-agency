import type { Metadata } from "next";
import { CtaBanner, PageHero } from "@/components/site/blocks";
import { Accordion } from "@/components/site/interactive";
import { Reveal } from "@/components/site/motion";
import { Container, Markdown } from "@/components/ui/misc";
import { getSettings, listFaqs } from "@/lib/queries";

export const metadata: Metadata = { title: "FAQs" };

export default async function FaqsPage() {
  const [faqs, settings] = await Promise.all([listFaqs(), getSettings()]);
  return (
    <>
      <PageHero title="Frequently asked questions" subtitle="Everything you need to know before you travel." image={settings.heroImage} crumbs={[{ label: "FAQs" }]} />
      <Container className="max-w-3xl py-16">
        <Reveal>
          <Accordion defaultOpen={faqs[0] ? [faqs[0].id] : []} items={faqs.map((f) => ({ id: f.id, title: f.question, content: <Markdown>{f.answer}</Markdown> }))} />
        </Reveal>
      </Container>
      <CtaBanner title="Still have questions?" text="Send us a message and a travel expert will get back to you within 24 hours." image={settings.heroImage} />
    </>
  );
}
