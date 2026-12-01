import { count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { requireAdmin } from "@/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { db } from "@/db";
import { enquiries, reviews } from "@/db/schema";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [[e], [r]] = await Promise.all([
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select({ n: count() }).from(reviews).where(eq(reviews.approved, false)),
  ]);
  return (
    <div className="min-h-screen bg-muted/40">
      <AdminSidebar user={user} counts={{ enquiries: e.n, reviews: r.n }} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
