import { FloatingActions } from "@/components/site/floating-actions";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { SmoothScroll } from "@/components/site/motion";
import { getMenuData, getSettings } from "@/lib/queries";

// Content is managed in the admin portal, so render on each request.
export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menu] = await Promise.all([getSettings(), getMenuData()]);
  return (
    <>
      <SmoothScroll />
      <Header menu={menu} settings={settings} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} />
      <FloatingActions whatsapp={settings.whatsapp} />
    </>
  );
}
