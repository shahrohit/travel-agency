import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { PostForm } from "@/components/admin/enquiry-post";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { blogCategories } from "@/db/schema";

export const metadata: Metadata = { title: "New post" };

export default async function Page() {
  const categories = await db.select({ id: blogCategories.id, name: blogCategories.name }).from(blogCategories).orderBy(asc(blogCategories.name));
  return (
    <>
      <AdminPageHeader title="New post" />
      <PostForm categories={categories} initial={{ title: "", slug: "", excerpt: "", content: "", coverImage: "", categoryId: null, author: "", published: true, publishedAt: new Date().toISOString().slice(0, 10) }} />
    </>
  );
}
