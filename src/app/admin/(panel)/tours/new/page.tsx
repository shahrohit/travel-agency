import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { emptyTour, TourForm } from "@/components/admin/tour-form";
import { getTaxonomyOptions } from "@/lib/admin-options";

export const metadata: Metadata = { title: "New tour" };

export default async function NewTour() {
  return (
    <>
      <AdminPageHeader title="New tour" description="Fill in the tabs below, then create the tour." />
      <TourForm initial={emptyTour} options={await getTaxonomyOptions()} />
    </>
  );
}
