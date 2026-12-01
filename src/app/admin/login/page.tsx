import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/admin/login-form";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  if (await auth()) redirect("/admin");
  const [{ callbackUrl }, settings] = await Promise.all([searchParams, getSettings()]);
  const safeCallback = callbackUrl?.startsWith("/admin") ? callbackUrl : "/admin";
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden bg-[#0b2a2a] lg:block">
        {settings.heroImage && <Image src={settings.heroImage} alt="" fill priority sizes="50vw" className="object-cover opacity-70" />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2a2a] via-transparent to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="font-display text-4xl font-semibold">{settings.siteName}</p>
          <p className="mt-2 text-white/75">Manage tours, inquiries and website content.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-semibold">Welcome back</h1>
          <p className="mb-8 mt-2 text-sm text-muted-foreground">Sign in to the admin portal.</p>
          <LoginForm callbackUrl={safeCallback} />
        </div>
      </div>
    </div>
  );
}
