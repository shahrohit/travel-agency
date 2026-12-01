import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  return (
    <>
      <AdminPageHeader title="Site settings" description="Contact details, homepage hero, social links and where inquiries are sent." />
      <SettingsForm initial={await getSettings()} />
    </>
  );
}
