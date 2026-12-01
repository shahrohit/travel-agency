import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState, PageHero } from "@/components/site/blocks";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { Container } from "@/components/ui/misc";
import { getSettings, listBlogCategories, listPosts } from "@/lib/queries";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Travel Blog" };

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [posts, categories, settings] = await Promise.all([listPosts({ category }), listBlogCategories(), getSettings()]);
  const [first, ...rest] = posts;
  return (
    <>
      <PageHero title="Stories from the trail" subtitle="Guides, tips and inspiration for travelling in Nepal and the Himalayas." image={first?.coverImage ?? settings.heroImage} crumbs={[{ label: "Blog" }]} />
      <Container className="py-14">
        <div className="mb-10 flex flex-wrap gap-2">
          {[{ slug: undefined, name: "All posts" }, ...categories].map((c) => (
            <Link
              key={c.name}
              href={c.slug ? `/blog?category=${c.slug}` : "/blog"}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
              )}
            >
              {c.name}
            </Link>
          ))}
        </div>
        {!first ? (
          <EmptyState title="No posts yet" />
        ) : (
          <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <StaggerItem className="md:col-span-2 lg:col-span-3">
              <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-2">
                <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-80">
                  {first.coverImage && <Image src={first.coverImage} alt="" fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                </div>
                <div className="flex flex-col justify-center p-8 lg:p-12">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">{first.categoryName} · {formatDate(first.publishedAt)}</p>
                  <h2 className="mt-3 font-display text-3xl font-semibold leading-tight group-hover:text-primary">{first.title}</h2>
                  <p className="mt-3 text-muted-foreground">{first.excerpt}</p>
                  <span className="mt-6 text-sm font-semibold text-primary">Read article →</span>
                </div>
              </Link>
            </StaggerItem>
            {rest.map((p) => (
              <StaggerItem key={p.id}>
                <Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {p.coverImage && <Image src={p.coverImage} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">{p.categoryName} · {formatDate(p.publishedAt)}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug group-hover:text-primary">{p.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Container>
    </>
  );
}
