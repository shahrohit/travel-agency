import "server-only";
import {
  and,
  asc,
  avg,
  count,
  desc,
  eq,
  gt,
  like,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import {
  activities,
  blogCategories,
  destinations,
  faqs,
  homeSections,
  pages,
  posts,
  regions,
  reviews,
  settings,
  tours,
  type SiteSettings,
} from "@/db/schema";

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Himalayan Bliss",
  tagline: "",
  heroTitle: "Find your trail in the Himalayan Bliss",
  heroSubtitle: "",
  heroImage: "",
  address: "",
  phone: "",
  whatsapp: "",
  email: "",
  enquiryEmail: "",
  facebook: "",
  instagram: "",
  youtube: "",
  tiktok: "",
  tripadvisor: "",
  googleReviews: "",
  mapEmbedUrl: "",
  ctaTitle: "Plan your next journey",
  ctaText: "",
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const row = await db.query.settings.findFirst({ where: eq(settings.id, 1) });
  return { ...DEFAULT_SETTINGS, ...(row?.data ?? {}) };
});

/** Fields needed to render a tour card, plus its rating. */
const ratingSq = db
  .select({
    tourId: reviews.tourId,
    rating: avg(reviews.rating).as("rating"),
    reviewCount: count(reviews.id).as("review_count"),
  })
  .from(reviews)
  .where(eq(reviews.approved, true))
  .groupBy(reviews.tourId)
  .as("r");

function cardSelect() {
  return db
    .select({
      id: tours.id,
      title: tours.title,
      slug: tours.slug,
      summary: tours.summary,
      coverImage: tours.coverImage,
      durationDays: tours.durationDays,
      durationLabel: tours.durationLabel,
      difficulty: tours.difficulty,
      price: tours.price,
      oldPrice: tours.oldPrice,
      priceOnRequest: tours.priceOnRequest,
      destinationName: destinations.name,
      activityName: activities.name,
      regionName: regions.name,
      rating: ratingSq.rating,
      reviewCount: ratingSq.reviewCount,
    })
    .from(tours)
    .leftJoin(destinations, eq(tours.destinationId, destinations.id))
    .leftJoin(activities, eq(tours.activityId, activities.id))
    .leftJoin(regions, eq(tours.regionId, regions.id))
    .leftJoin(ratingSq, eq(ratingSq.tourId, tours.id));
}

export type TourCardData = Awaited<
  ReturnType<ReturnType<typeof cardSelect>["execute"]>
>[number];

export type TourFilters = {
  q?: string;
  destination?: string;
  activity?: string;
  region?: string;
  duration?: string;
  sort?: string;
};

export async function searchTours(f: TourFilters = {}, limit?: number) {
  const where: SQL[] = [eq(tours.published, true)];
  if (f.q) {
    const term = `%${f.q}%`;
    where.push(or(like(tours.title, term), like(tours.summary, term))!);
  }
  if (f.destination) where.push(eq(destinations.slug, f.destination));
  if (f.activity) where.push(eq(activities.slug, f.activity));
  if (f.region) where.push(eq(regions.slug, f.region));
  if (f.duration === "up-to-10") where.push(lte(tours.durationDays, 10));
  if (f.duration === "11-15")
    where.push(and(gt(tours.durationDays, 10), lte(tours.durationDays, 15))!);
  if (f.duration === "16-plus") where.push(gt(tours.durationDays, 15));

  const order =
    f.sort === "price-asc"
      ? [sql`${tours.price} is null`, asc(tours.price)]
      : f.sort === "price-desc"
        ? [desc(tours.price)]
        : f.sort === "duration"
          ? [asc(tours.durationDays)]
          : [desc(tours.featured), desc(tours.createdAt)];

  const q = cardSelect()
    .where(and(...where))
    .orderBy(...order);
  return limit ? q.limit(limit) : q;
}

export async function getHomeSections() {
  const sections = await db.query.homeSections.findMany({
    where: eq(homeSections.active, true),
    orderBy: asc(homeSections.sortOrder),
    with: { tours: { columns: { tourId: true, sortOrder: true } } },
  });
  const ids = [
    ...new Set(sections.flatMap((s) => s.tours.map((t) => t.tourId))),
  ];
  const cards = ids.length
    ? await cardSelect().where(
        and(
          eq(tours.published, true),
          sql`${tours.id} in (${sql.join(
            ids.map((i) => sql`${i}`),
            sql`, `,
          )})`,
        ),
      )
    : [];
  const byId = new Map(cards.map((c) => [c.id, c]));
  return sections.map((s) => ({
    ...s,
    tours: [...s.tours]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((t) => byId.get(t.tourId))
      .filter((t): t is TourCardData => Boolean(t)),
  }));
}

export async function getTourBySlug(slug: string) {
  const tour = await db.query.tours.findFirst({
    where: and(eq(tours.slug, slug), eq(tours.published, true)),
    with: {
      destination: true,
      activity: true,
      region: true,
      images: { orderBy: (t, { asc }) => asc(t.sortOrder) },
      itinerary: { orderBy: (t, { asc }) => asc(t.day) },
      faqs: { orderBy: (t, { asc }) => asc(t.sortOrder) },
      sections: { orderBy: (t, { asc }) => asc(t.sortOrder) },
      reviews: {
        where: (r, { eq }) => eq(r.approved, true),
        orderBy: (r, { desc }) => desc(r.createdAt),
      },
    },
  });
  return tour ?? null;
}

export async function getSimilarTours(
  tourId: number,
  activityId: number | null,
  regionId: number | null,
) {
  const match = [
    activityId ? eq(tours.activityId, activityId) : undefined,
    regionId ? eq(tours.regionId, regionId) : undefined,
  ].filter(Boolean) as SQL[];
  return cardSelect()
    .where(
      and(
        eq(tours.published, true),
        ne(tours.id, tourId),
        match.length ? or(...match) : undefined,
      ),
    )
    .orderBy(desc(tours.featured))
    .limit(3);
}

type TaxTable = typeof destinations | typeof activities | typeof regions;
async function listTaxonomy(
  table: TaxTable,
  fk:
    | typeof tours.destinationId
    | typeof tours.activityId
    | typeof tours.regionId,
  featuredOnly = false,
) {
  return db
    .select({
      id: table.id,
      name: table.name,
      slug: table.slug,
      tagline: table.tagline,
      image: table.image,
      tripCount: sql<number>`count(${tours.id})`.mapWith(Number),
    })
    .from(table)
    .leftJoin(tours, and(eq(fk, table.id), eq(tours.published, true)))
    .where(featuredOnly ? eq(table.featured, true) : undefined)
    .groupBy(table.id)
    .orderBy(asc(table.sortOrder), asc(table.name));
}

export const listDestinations = (featured = false) =>
  listTaxonomy(destinations, tours.destinationId, featured);
export const listActivities = (featured = false) =>
  listTaxonomy(activities, tours.activityId, featured);
export const listRegions = (featured = false) =>
  listTaxonomy(regions, tours.regionId, featured);

export const getDestination = (slug: string) =>
  db.query.destinations.findFirst({ where: eq(destinations.slug, slug) });
export const getActivity = (slug: string) =>
  db.query.activities.findFirst({ where: eq(activities.slug, slug) });
export const getRegion = (slug: string) =>
  db.query.regions.findFirst({ where: eq(regions.slug, slug) });

/** Destinations / activities / regions with their tours, for the mega menu. */
export const getMenuData = cache(async () => {
  const [d, a, r, t] = await Promise.all([
    listDestinations(),
    listActivities(),
    listRegions(),
    db
      .select({
        title: tours.title,
        slug: tours.slug,
        destinationId: tours.destinationId,
        activityId: tours.activityId,
        regionId: tours.regionId,
      })
      .from(tours)
      .where(eq(tours.published, true))
      .orderBy(desc(tours.featured), asc(tours.title)),
  ]);
  const pick = (key: "destinationId" | "activityId" | "regionId", id: number) =>
    t
      .filter((x) => x[key] === id)
      .slice(0, 6)
      .map(({ title, slug }) => ({ title, slug }));
  return {
    destinations: d.map((x) => ({ ...x, tours: pick("destinationId", x.id) })),
    activities: a.map((x) => ({ ...x, tours: pick("activityId", x.id) })),
    regions: r.map((x) => ({ ...x, tours: pick("regionId", x.id) })),
  };
});
export type MenuData = Awaited<ReturnType<typeof getMenuData>>;

export async function listApprovedReviews(limit?: number) {
  const q = db.query.reviews.findMany({
    where: eq(reviews.approved, true),
    orderBy: desc(reviews.createdAt),
    with: { tour: { columns: { title: true, slug: true } } },
    limit,
  });
  return q;
}

export async function getReviewStats() {
  const [row] = await db
    .select({ avg: avg(reviews.rating), n: count() })
    .from(reviews)
    .where(eq(reviews.approved, true));
  return { average: row?.avg ? Number(row.avg) : 0, count: row?.n ?? 0 };
}

export async function listPosts(
  opts: { category?: string; limit?: number } = {},
) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      categoryName: blogCategories.name,
      categorySlug: blogCategories.slug,
    })
    .from(posts)
    .leftJoin(blogCategories, eq(posts.categoryId, blogCategories.id))
    .where(
      and(
        eq(posts.published, true),
        opts.category ? eq(blogCategories.slug, opts.category) : undefined,
      ),
    )
    .orderBy(desc(posts.publishedAt))
    .limit(opts.limit ?? 100);
}

export const listBlogCategories = () =>
  db.select().from(blogCategories).orderBy(asc(blogCategories.name));

export async function getPost(slug: string) {
  return (
    (await db.query.posts.findFirst({
      where: and(eq(posts.slug, slug), eq(posts.published, true)),
      with: { category: true },
    })) ?? null
  );
}

export const getPage = (slug: string) =>
  db.query.pages.findFirst({
    where: and(eq(pages.slug, slug), eq(pages.published, true)),
  });

export const listFooterPages = cache(() =>
  db
    .select({ title: pages.title, slug: pages.slug })
    .from(pages)
    .where(and(eq(pages.published, true), eq(pages.showInFooter, true)))
    .orderBy(asc(pages.id)),
);

export const listFaqs = () =>
  db.select().from(faqs).orderBy(asc(faqs.sortOrder));

export async function getStats() {
  const [[t], [d]] = await Promise.all([
    db.select({ n: count() }).from(tours).where(eq(tours.published, true)),
    db.select({ n: count() }).from(destinations),
  ]);
  return { tours: t.n, destinations: d.n };
}
