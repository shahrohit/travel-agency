import type { Metadata } from "next";
import { FaqsManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { listFaqs } from "@/lib/queries";

export const metadata: Metadata = { title: "FAQs" };

export default async function Page() {
  return (
    <>
      <AdminPageHeader title="FAQs" description="Questions shown on the website's FAQ page. Tour-specific FAQs are edited on each tour." />
      <FaqsManager rows={await listFaqs()} />
    </>
  );
}
