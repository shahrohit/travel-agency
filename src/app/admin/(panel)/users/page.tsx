import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { requireAdmin } from "@/auth";
import { UsersManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { users } from "@/db/schema";

export const metadata: Metadata = { title: "Users" };

export default async function Page() {
  const me = await requireAdmin();
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt }).from(users).orderBy(asc(users.name));
  return (
    <>
      <AdminPageHeader title="Users" description="People who can sign in to this admin portal." />
      <UsersManager rows={rows} meId={me.id ?? ""} isAdmin={me.role === "admin"} />
    </>
  );
}
