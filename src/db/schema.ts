import { relations, sql } from "drizzle-orm";
import {
  boolean,
  decimal,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";

const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .onUpdateNow(),
};

/* ----------------------------- Admin users ----------------------------- */

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 191 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["admin", "editor"]).notNull().default("admin"),
  ...timestamps,
});

/* ---------------------------- Taxonomies ---------------------------- */

export const destinations = mysqlTable("destinations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  tagline: varchar("tagline", { length: 255 }),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  featured: boolean("featured").notNull().default(false),
  sortOrder: int("sort_order").notNull().default(0),
  ...timestamps,
});

export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  tagline: varchar("tagline", { length: 255 }),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  featured: boolean("featured").notNull().default(false),
  sortOrder: int("sort_order").notNull().default(0),
  ...timestamps,
});

export const regions = mysqlTable("regions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  tagline: varchar("tagline", { length: 255 }),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  featured: boolean("featured").notNull().default(false),
  sortOrder: int("sort_order").notNull().default(0),
  ...timestamps,
});

/* -------------------------------- Tours -------------------------------- */

export type InclusionGroup = { title: string; items: string[] };

export const difficulties = [
  "Easy",
  "Easy / Moderate",
  "Moderate",
  "Moderately difficult",
  "Strenuous",
] as const;

export const tours = mysqlTable(
  "tours",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 191 }).notNull().unique(),
    summary: varchar("summary", { length: 500 }),
    overview: text("overview"),
    destinationId: int("destination_id").references(() => destinations.id, {
      onDelete: "set null",
    }),
    activityId: int("activity_id").references(() => activities.id, {
      onDelete: "set null",
    }),
    regionId: int("region_id").references(() => regions.id, {
      onDelete: "set null",
    }),
    durationDays: int("duration_days").notNull().default(1),
    durationLabel: varchar("duration_label", { length: 60 }),
    difficulty: varchar("difficulty", { length: 60 })
      .notNull()
      .default("Moderate"),
    maxElevation: varchar("max_elevation", { length: 120 }),
    bestSeason: varchar("best_season", { length: 120 }),
    transportation: varchar("transportation", { length: 120 }),
    tripType: varchar("trip_type", { length: 120 }),
    startEnd: varchar("start_end", { length: 120 }),
    accommodation: varchar("accommodation", { length: 160 }),
    meals: varchar("meals", { length: 120 }),
    permits: varchar("permits", { length: 255 }),
    groupSize: varchar("group_size", { length: 60 }),
    price: decimal("price", { precision: 10, scale: 2 }),
    oldPrice: decimal("old_price", { precision: 10, scale: 2 }),
    priceOnRequest: boolean("price_on_request").notNull().default(false),
    coverImage: varchar("cover_image", { length: 500 }),
    mapImage: varchar("map_image", { length: 500 }),
    highlights: json("highlights").$type<string[]>(),
    inclusions: json("inclusions").$type<InclusionGroup[]>(),
    exclusions: json("exclusions").$type<string[]>(),
    importantInfo: text("important_info"),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: varchar("meta_description", { length: 500 }),
    ...timestamps,
  },
  (t) => [
    index("tours_destination_idx").on(t.destinationId),
    index("tours_activity_idx").on(t.activityId),
    index("tours_region_idx").on(t.regionId),
  ],
);

export const tourImages = mysqlTable("tour_images", {
  id: int("id").autoincrement().primaryKey(),
  tourId: int("tour_id")
    .notNull()
    .references(() => tours.id, { onDelete: "cascade" }),
  url: varchar("url", { length: 500 }).notNull(),
  alt: varchar("alt", { length: 255 }),
  sortOrder: int("sort_order").notNull().default(0),
});

export const itineraryDays = mysqlTable("itinerary_days", {
  id: int("id").autoincrement().primaryKey(),
  tourId: int("tour_id")
    .notNull()
    .references(() => tours.id, { onDelete: "cascade" }),
  day: int("day").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  altitude: varchar("altitude", { length: 120 }),
  duration: varchar("duration", { length: 120 }),
  meals: varchar("meals", { length: 60 }),
  description: text("description"),
});

export const tourFaqs = mysqlTable("tour_faqs", {
  id: int("id").autoincrement().primaryKey(),
  tourId: int("tour_id")
    .notNull()
    .references(() => tours.id, { onDelete: "cascade" }),
  question: varchar("question", { length: 500 }).notNull(),
  answer: text("answer").notNull(),
  sortOrder: int("sort_order").notNull().default(0),
});

/** Long-form guide sections on the tour page (difficulty, packing list, seasons…). */
export const tourSections = mysqlTable("tour_sections", {
  id: int("id").autoincrement().primaryKey(),
  tourId: int("tour_id")
    .notNull()
    .references(() => tours.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  sortOrder: int("sort_order").notNull().default(0),
});

/* ----------------------------- Home page ----------------------------- */

export const homeSections = mysqlTable("home_sections", {
  id: int("id").autoincrement().primaryKey(),
  eyebrow: varchar("eyebrow", { length: 120 }),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 500 }),
  linkUrl: varchar("link_url", { length: 255 }),
  sortOrder: int("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const homeSectionTours = mysqlTable(
  "home_section_tours",
  {
    sectionId: int("section_id")
      .notNull()
      .references(() => homeSections.id, { onDelete: "cascade" }),
    tourId: int("tour_id")
      .notNull()
      .references(() => tours.id, { onDelete: "cascade" }),
    sortOrder: int("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.sectionId, t.tourId] })],
);

/* --------------------------- Reviews & enquiries --------------------------- */

export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  tourId: int("tour_id").references(() => tours.id, { onDelete: "set null" }),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 191 }),
  location: varchar("location", { length: 120 }),
  rating: tinyint("rating").notNull().default(5),
  title: varchar("title", { length: 255 }),
  content: text("content").notNull(),
  approved: boolean("approved").notNull().default(false),
  ...timestamps,
});

export const enquiries = mysqlTable(
  "enquiries",
  {
    id: int("id").autoincrement().primaryKey(),
    type: mysqlEnum("type", ["tour", "general", "contact"])
      .notNull()
      .default("tour"),
    tourId: int("tour_id").references(() => tours.id, { onDelete: "set null" }),
    tourTitle: varchar("tour_title", { length: 255 }),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    phone: varchar("phone", { length: 60 }),
    country: varchar("country", { length: 120 }),
    travelDate: varchar("travel_date", { length: 30 }),
    travelers: int("travelers"),
    subject: varchar("subject", { length: 255 }),
    message: text("message"),
    status: mysqlEnum("status", ["new", "contacted", "closed"])
      .notNull()
      .default("new"),
    emailSent: boolean("email_sent").notNull().default(false),
    adminNotes: text("admin_notes"),
    ...timestamps,
  },
  (t) => [index("enquiries_status_idx").on(t.status)],
);

/* --------------------------------- Blog --------------------------------- */

export const blogCategories = mysqlTable("blog_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
});

export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 191 }).notNull().unique(),
  excerpt: varchar("excerpt", { length: 500 }),
  content: text("content").notNull(),
  coverImage: varchar("cover_image", { length: 500 }),
  categoryId: int("category_id").references(() => blogCategories.id, {
    onDelete: "set null",
  }),
  author: varchar("author", { length: 120 }),
  published: boolean("published").notNull().default(true),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  ...timestamps,
});

/* ------------------------------ Static pages ------------------------------ */

export const pages = mysqlTable("pages", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 191 }).notNull().unique(),
  content: text("content").notNull(),
  showInFooter: boolean("show_in_footer").notNull().default(true),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

/** Site-wide FAQs (the /faqs page). */
export const faqs = mysqlTable("faqs", {
  id: int("id").autoincrement().primaryKey(),
  question: varchar("question", { length: 500 }).notNull(),
  answer: text("answer").notNull(),
  sortOrder: int("sort_order").notNull().default(0),
});

/* -------------------------------- Settings -------------------------------- */

export type SiteSettings = {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  enquiryEmail: string;
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  tripadvisor: string;
  googleReviews: string;
  mapEmbedUrl: string;
  ctaTitle: string;
  ctaText: string;
};

export const settings = mysqlTable("settings", {
  id: int("id").primaryKey(),
  data: json("data").$type<SiteSettings>().notNull(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .onUpdateNow(),
});

/* -------------------------------- Relations -------------------------------- */

export const toursRelations = relations(tours, ({ one, many }) => ({
  destination: one(destinations, {
    fields: [tours.destinationId],
    references: [destinations.id],
  }),
  activity: one(activities, {
    fields: [tours.activityId],
    references: [activities.id],
  }),
  region: one(regions, { fields: [tours.regionId], references: [regions.id] }),
  images: many(tourImages),
  itinerary: many(itineraryDays),
  faqs: many(tourFaqs),
  sections: many(tourSections),
  reviews: many(reviews),
}));

export const destinationsRelations = relations(destinations, ({ many }) => ({
  tours: many(tours),
}));
export const activitiesRelations = relations(activities, ({ many }) => ({
  tours: many(tours),
}));
export const regionsRelations = relations(regions, ({ many }) => ({
  tours: many(tours),
}));
export const tourImagesRelations = relations(tourImages, ({ one }) => ({
  tour: one(tours, { fields: [tourImages.tourId], references: [tours.id] }),
}));
export const itineraryRelations = relations(itineraryDays, ({ one }) => ({
  tour: one(tours, { fields: [itineraryDays.tourId], references: [tours.id] }),
}));
export const tourFaqsRelations = relations(tourFaqs, ({ one }) => ({
  tour: one(tours, { fields: [tourFaqs.tourId], references: [tours.id] }),
}));
export const tourSectionsRelations = relations(tourSections, ({ one }) => ({
  tour: one(tours, { fields: [tourSections.tourId], references: [tours.id] }),
}));
export const reviewsRelations = relations(reviews, ({ one }) => ({
  tour: one(tours, { fields: [reviews.tourId], references: [tours.id] }),
}));
export const enquiriesRelations = relations(enquiries, ({ one }) => ({
  tour: one(tours, { fields: [enquiries.tourId], references: [tours.id] }),
}));
export const homeSectionsRelations = relations(homeSections, ({ many }) => ({
  tours: many(homeSectionTours),
}));
export const homeSectionToursRelations = relations(
  homeSectionTours,
  ({ one }) => ({
    section: one(homeSections, {
      fields: [homeSectionTours.sectionId],
      references: [homeSections.id],
    }),
    tour: one(tours, {
      fields: [homeSectionTours.tourId],
      references: [tours.id],
    }),
  }),
);
export const postsRelations = relations(posts, ({ one }) => ({
  category: one(blogCategories, {
    fields: [posts.categoryId],
    references: [blogCategories.id],
  }),
}));
export const blogCategoriesRelations = relations(
  blogCategories,
  ({ many }) => ({
    posts: many(posts),
  }),
);

export type Tour = typeof tours.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type Region = typeof regions.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Page = typeof pages.$inferSelect;
