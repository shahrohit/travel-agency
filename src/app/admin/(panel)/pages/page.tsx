import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { PagesManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { pages } from "@/db/schema";

export const metadata: Metadata = { title: "Pages" };

export default async function Page() {
  const rows = await db.select().from(pages).orderBy(asc(pages.id));
  return (
    <>
      <AdminPageHeader title="Pages" description="About, terms and other content pages." />
      <PagesManager rows={rows} />
    </>
  );
}
