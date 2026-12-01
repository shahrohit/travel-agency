import { asc, count, desc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CategoriesManager } from "@/components/admin/managers";
import { AdminPageHeader } from "@/components/admin/sidebar";
import { StatusPill } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { db } from "@/db";
import { blogCategories, posts } from "@/db/schema";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog" };

export default async function Page() {
  const [rows, cats] = await Promise.all([
    db
      .select({ id: posts.id, title: posts.title, slug: posts.slug, coverImage: posts.coverImage, published: posts.published, publishedAt: posts.publishedAt, category: blogCategories.name })
      .from(posts)
      .leftJoin(blogCategories, eq(posts.categoryId, blogCategories.id))
      .orderBy(desc(posts.publishedAt)),
    db
      .select({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug, posts: count(posts.id) })
      .from(blogCategories)
      .leftJoin(posts, eq(posts.categoryId, blogCategories.id))
      .groupBy(blogCategories.id)
      .orderBy(asc(blogCategories.name)),
  ]);
  return (
    <>
      <AdminPageHeader title="Blog" description={`${rows.length} posts`} actions={<ButtonLink href="/admin/blog/new"><Plus /> New post</ButtonLink>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <ul className="divide-y divide-border">
            {rows.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.coverImage ? <img src={p.coverImage.replace(/w=\d+/, "w=200")} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" /> : <span className="h-12 w-16 shrink-0 rounded-lg bg-muted" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.title}</span>
                    <span className="block text-xs text-muted-foreground">{p.category ?? "Uncategorised"} · {formatDate(p.publishedAt)}</span>
                  </span>
                  <StatusPill status={p.published ? "published" : "draft"} />
                </Link>
              </li>
            ))}
            {!rows.length && <li className="p-10 text-center text-muted-foreground">No posts yet.</li>}
          </ul>
        </div>
        <CategoriesManager rows={cats} />
      </div>
    </>
  );
}
