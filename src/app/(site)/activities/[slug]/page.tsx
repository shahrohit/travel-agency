import { TaxonomyDetail, taxonomyMetadata } from "@/components/site/taxonomy-pages";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  return taxonomyMetadata("activity", (await params).slug);
}

export default async function Page({ params, searchParams }: Props) {
  return <TaxonomyDetail kind="activity" slug={(await params).slug} searchParams={await searchParams} />;
}
