import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBanner, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { Container, Markdown } from "@/components/ui/misc";
import { getPost, getSettings, listPosts } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt ?? undefined, openGraph: { images: post.coverImage ? [post.coverImage] : [] } } : {};
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [more, settings] = await Promise.all([listPosts({ limit: 4 }), getSettings()]);
  return (
    <>
      <PageHero
        title={post.title}
        subtitle={`${post.author ?? ""}${post.author ? " · " : ""}${formatDate(post.publishedAt)}`}
        image={post.coverImage}
        crumbs={[{ href: "/blog", label: "Blog" }, ...(post.category ? [{ href: `/blog?category=${post.category.slug}`, label: post.category.name }] : [])]}
      />
      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_300px]">
        <Reveal>
          <article className="max-w-3xl">
            {post.excerpt && <p className="mb-8 text-xl leading-relaxed text-muted-foreground">{post.excerpt}</p>}
            <Markdown className="text-[17px]">{post.content}</Markdown>
          </article>
        </Reveal>
        <aside className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">More stories</p>
          {more.filter((p) => p.slug !== post.slug).slice(0, 3).map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40">
              <p className="text-xs text-primary">{p.categoryName}</p>
              <p className="mt-1 font-semibold leading-snug">{p.title}</p>
            </Link>
          ))}
        </aside>
      </Container>
      <CtaBanner title={settings.ctaTitle} text={settings.ctaText} image={post.coverImage} />
    </>
  );
}
