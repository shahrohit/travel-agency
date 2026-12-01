import type { Metadata } from "next";
import { TaxonomyIndex } from "@/components/site/taxonomy-pages";

export const metadata: Metadata = { title: "Trekking Regions" };

export default function Page() {
  return <TaxonomyIndex kind="region" />;
}
