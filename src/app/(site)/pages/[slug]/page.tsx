import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBanner, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { Container, Markdown } from "@/components/ui/misc";
import { getPage, getSettings } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return page ? { title: page.title } : {};
}

export default async function StaticPage({ params }: Props) {
  const [page, settings] = await Promise.all([getPage((await params).slug), getSettings()]);
  if (!page) notFound();
  return (
    <>
      <PageHero title={page.title} image={settings.heroImage} crumbs={[{ label: page.title }]} />
      <Container className="max-w-3xl py-16">
        <Reveal>
          <Markdown className="text-[17px]">{page.content}</Markdown>
        </Reveal>
      </Container>
      <CtaBanner title={settings.ctaTitle} text={settings.ctaText} image={settings.heroImage} />
    </>
  );
}
