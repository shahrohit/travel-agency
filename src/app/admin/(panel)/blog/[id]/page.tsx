import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/enquiry-post";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { db } from "@/db";
import { blogCategories, posts } from "@/db/schema";

export const metadata: Metadata = { title: "Edit post" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [post, categories] = await Promise.all([
    db.query.posts.findFirst({ where: eq(posts.id, id) }),
    db.select({ id: blogCategories.id, name: blogCategories.name }).from(blogCategories).orderBy(asc(blogCategories.name)),
  ]);
  if (!post) notFound();
  return (
    <>
      <AdminPageHeader title="Edit post" description={post.title} />
      <PostForm
        categories={categories}
        initial={{ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverImage: post.coverImage, categoryId: post.categoryId, author: post.author, published: post.published, publishedAt: post.publishedAt.toISOString().slice(0, 10) }}
      />
    </>
  );
}
