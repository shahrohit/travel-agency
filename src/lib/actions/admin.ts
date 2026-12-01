"use server";

import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq, ne } from "drizzle-orm";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, signIn, signOut } from "@/auth";
import { db } from "@/db";
import * as s from "@/db/schema";
import { IMAGE_TYPES, UPLOAD_ROOT } from "@/lib/uploads";
import { slugify } from "@/lib/utils";

export type ActionResult = { ok: boolean; message: string; id?: number; url?: string };

const ok = (message: string, extra: Partial<ActionResult> = {}): ActionResult => ({ ok: true, message, ...extra });
const fail = (message: string): ActionResult => ({ ok: false, message });
const firstIssue = (e: z.ZodError) => {
  const i = e.issues[0];
  return `${i.path.join(".") || "Form"}: ${i.message}`;
};
const refresh = () => revalidatePath("/", "layout");

function isDuplicate(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "ER_DUP_ENTRY";
}
function dbError(e: unknown) {
  const cause = (e as { cause?: unknown })?.cause ?? e;
  if (isDuplicate(cause)) return fail("That slug or email is already in use. Please choose another.");
  console.error(e);
  return fail("Something went wrong while saving. Please try again.");
}

/* ---------------------------------- Auth ---------------------------------- */

export async function login(_: string | null, formData: FormData): Promise<string | null> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? "").toLowerCase(),
      password: formData.get("password"),
      redirectTo: String(formData.get("callbackUrl") || "/admin"),
    });
    return null;
  } catch (e) {
    if (e instanceof AuthError) return "Invalid email or password.";
    throw e; // let Next.js handle the redirect
  }
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}

/* --------------------------------- Uploads --------------------------------- */

export async function uploadImage(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) return fail("No file selected.");
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return fail("Please upload a JPG, PNG, WebP, GIF or AVIF image.");
  if (file.size > 8 * 1024 * 1024) return fail("Images must be smaller than 8 MB.");
  const d = new Date();
  const dir = path.join(String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, "0"));
  const name = `${randomUUID()}.${ext}`;
  await mkdir(path.join(UPLOAD_ROOT, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_ROOT, dir, name), Buffer.from(await file.arrayBuffer()));
  return ok("Image uploaded.", { url: `/uploads/${dir.split(path.sep).join("/")}/${name}` });
}

/* ---------------------------------- Tours ---------------------------------- */

const optStr = z.string().trim().max(500).optional().nullable().transform((v) => v || null);
const optText = z.string().trim().optional().nullable().transform((v) => v || null);
const optId = z.number().int().positive().optional().nullable().transform((v) => v || null);
const money = z
  .union([z.string(), z.number()])
  .optional()
  .nullable()
  .transform((v) => (v === "" || v == null ? null : String(Number(v))))
  .refine((v) => v === null || !Number.isNaN(Number(v)), "Must be a number");

const tourSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(3, "Title is required").max(255),
  slug: z.string().trim().max(191).optional(),
  summary: optStr,
  overview: optText,
  destinationId: optId,
  activityId: optId,
  regionId: optId,
  durationDays: z.number().int().min(1).max(120),
  durationLabel: optStr,
  difficulty: z.string().trim().min(1).max(60),
  maxElevation: optStr,
  bestSeason: optStr,
  transportation: optStr,
  tripType: optStr,
  startEnd: optStr,
  accommodation: optStr,
  meals: optStr,
  permits: optStr,
  groupSize: optStr,
  price: money,
  oldPrice: money,
  priceOnRequest: z.boolean(),
  coverImage: optStr,
  mapImage: optStr,
  highlights: z.array(z.string().trim()).transform((a) => a.filter(Boolean)),
  inclusions: z
    .array(z.object({ title: z.string().trim(), items: z.array(z.string().trim()) }))
    .transform((g) => g.map((x) => ({ ...x, items: x.items.filter(Boolean) })).filter((x) => x.title || x.items.length)),
  exclusions: z.array(z.string().trim()).transform((a) => a.filter(Boolean)),
  importantInfo: optText,
  featured: z.boolean(),
  published: z.boolean(),
  metaTitle: optStr,
  metaDescription: optStr,
  images: z.array(z.object({ url: z.string().trim().min(1), alt: optStr })),
  itinerary: z.array(
    z.object({
      title: z.string().trim().min(1, "Each itinerary day needs a title"),
      altitude: optStr,
      duration: optStr,
      meals: optStr,
      description: optText,
    }),
  ),
  faqs: z.array(z.object({ question: z.string().trim().min(1, "FAQ question is required"), answer: z.string().trim().min(1, "FAQ answer is required") })),
  sections: z.array(z.object({ title: z.string().trim().min(1, "Section title is required"), content: z.string().trim().min(1, "Section content is required") })),
});
export type TourInput = z.input<typeof tourSchema>;

export async function saveTour(input: TourInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = tourSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, images, itinerary, faqs, sections, slug, ...data } = parsed.data;
  const values = {
    ...data,
    slug: slugify(slug || data.title),
    durationLabel: data.durationLabel || (data.durationDays === 1 ? "1 Day" : `${data.durationDays} Days`),
    coverImage: data.coverImage || images[0]?.url || null,
  };
  try {
    const tourId = await db.transaction(async (tx) => {
      let tid = id;
      if (tid) await tx.update(s.tours).set(values).where(eq(s.tours.id, tid));
      else [{ id: tid }] = await tx.insert(s.tours).values(values).$returningId();
      const t = tid!;
      await Promise.all([
        tx.delete(s.tourImages).where(eq(s.tourImages.tourId, t)),
        tx.delete(s.itineraryDays).where(eq(s.itineraryDays.tourId, t)),
        tx.delete(s.tourFaqs).where(eq(s.tourFaqs.tourId, t)),
        tx.delete(s.tourSections).where(eq(s.tourSections.tourId, t)),
      ]);
      if (images.length) await tx.insert(s.tourImages).values(images.map((x, i) => ({ ...x, tourId: t, sortOrder: i })));
      if (itinerary.length) await tx.insert(s.itineraryDays).values(itinerary.map((x, i) => ({ ...x, tourId: t, day: i + 1 })));
      if (faqs.length) await tx.insert(s.tourFaqs).values(faqs.map((x, i) => ({ ...x, tourId: t, sortOrder: i })));
      if (sections.length) await tx.insert(s.tourSections).values(sections.map((x, i) => ({ ...x, tourId: t, sortOrder: i })));
      return t;
    });
    refresh();
    return ok(id ? "Tour updated." : "Tour created.", { id: tourId });
  } catch (e) {
    return dbError(e);
  }
}

export async function deleteTour(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.tours).where(eq(s.tours.id, id));
  refresh();
  return ok("Tour deleted.");
}

export async function setTourFlag(id: number, field: "featured" | "published", value: boolean): Promise<ActionResult> {
  await requireAdmin();
  await db.update(s.tours).set({ [field]: value }).where(eq(s.tours.id, id));
  refresh();
  return ok(value ? `Tour ${field === "published" ? "published" : "featured"}.` : `Tour ${field === "published" ? "hidden" : "unfeatured"}.`);
}

export async function duplicateTour(id: number): Promise<ActionResult> {
  await requireAdmin();
  const t = await db.query.tours.findFirst({ where: eq(s.tours.id, id), with: { images: true, itinerary: true, faqs: true, sections: true } });
  if (!t) return fail("Tour not found.");
  const { id: _i, createdAt: _c, updatedAt: _u, images, itinerary, faqs, sections, ...rest } = t;
  void [_i, _c, _u];
  return saveTour({
    ...rest,
    title: `${rest.title} (copy)`,
    slug: `${rest.slug}-copy-${Date.now().toString(36)}`,
    published: false,
    highlights: rest.highlights ?? [],
    inclusions: rest.inclusions ?? [],
    exclusions: rest.exclusions ?? [],
    images: images.map(({ url, alt }) => ({ url, alt })),
    itinerary: itinerary.sort((a, b) => a.day - b.day).map(({ title, altitude, duration, meals, description }) => ({ title, altitude, duration, meals, description })),
    faqs: faqs.map(({ question, answer }) => ({ question, answer })),
    sections: sections.map(({ title, content }) => ({ title, content })),
  });
}

/* ------------------------ Destinations / activities / regions ------------------------ */

const taxTables = { destination: s.destinations, activity: s.activities, region: s.regions } as const;
export type TaxKind = keyof typeof taxTables;

const taxSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2, "Name is required").max(120),
  slug: z.string().trim().max(160).optional(),
  tagline: optStr,
  description: optText,
  image: optStr,
  featured: z.boolean(),
  sortOrder: z.number().int().default(0),
});
export type TaxInput = z.input<typeof taxSchema>;

export async function saveTaxonomy(kind: TaxKind, input: TaxInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = taxSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, slug, ...data } = parsed.data;
  const table = taxTables[kind];
  const values = { ...data, slug: slugify(slug || data.name) };
  try {
    if (id) await db.update(table).set(values).where(eq(table.id, id));
    else await db.insert(table).values(values);
    refresh();
    return ok("Saved.");
  } catch (e) {
    return dbError(e);
  }
}

export async function deleteTaxonomy(kind: TaxKind, id: number): Promise<ActionResult> {
  await requireAdmin();
  const table = taxTables[kind];
  await db.delete(table).where(eq(table.id, id));
  refresh();
  return ok("Deleted. Tours that used it are kept but no longer linked.");
}

/* ------------------------------ Home sections ------------------------------ */

const homeSchema = z.object({
  id: z.number().int().positive().optional(),
  eyebrow: optStr,
  title: z.string().trim().min(2, "Title is required").max(255),
  subtitle: optStr,
  linkUrl: optStr,
  sortOrder: z.number().int().default(0),
  active: z.boolean(),
  tourIds: z.array(z.number().int().positive()),
});
export type HomeSectionInput = z.input<typeof homeSchema>;

export async function saveHomeSection(input: HomeSectionInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = homeSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, tourIds, ...data } = parsed.data;
  await db.transaction(async (tx) => {
    let sid = id;
    if (sid) await tx.update(s.homeSections).set(data).where(eq(s.homeSections.id, sid));
    else [{ id: sid }] = await tx.insert(s.homeSections).values(data).$returningId();
    await tx.delete(s.homeSectionTours).where(eq(s.homeSectionTours.sectionId, sid!));
    if (tourIds.length) await tx.insert(s.homeSectionTours).values(tourIds.map((t, i) => ({ sectionId: sid!, tourId: t, sortOrder: i })));
  });
  refresh();
  return ok("Section saved.");
}

export async function deleteHomeSection(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.homeSections).where(eq(s.homeSections.id, id));
  refresh();
  return ok("Section deleted.");
}

/* -------------------------------- Enquiries -------------------------------- */

export async function updateEnquiry(id: number, data: { status?: "new" | "contacted" | "closed"; adminNotes?: string }): Promise<ActionResult> {
  await requireAdmin();
  await db.update(s.enquiries).set(data).where(eq(s.enquiries.id, id));
  revalidatePath("/admin", "layout");
  return ok("Inquiry updated.");
}

export async function deleteEnquiry(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.enquiries).where(eq(s.enquiries.id, id));
  revalidatePath("/admin", "layout");
  return ok("Inquiry deleted.");
}

/* --------------------------------- Reviews --------------------------------- */

const reviewSchema = z.object({
  id: z.number().int().positive().optional(),
  tourId: optId,
  name: z.string().trim().min(2).max(120),
  location: optStr,
  rating: z.number().int().min(1).max(5),
  title: optStr,
  content: z.string().trim().min(5, "Review text is required"),
  approved: z.boolean(),
});
export type ReviewInput = z.input<typeof reviewSchema>;

export async function saveReview(input: ReviewInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, ...data } = parsed.data;
  if (id) await db.update(s.reviews).set(data).where(eq(s.reviews.id, id));
  else await db.insert(s.reviews).values(data);
  refresh();
  return ok("Review saved.");
}

export async function setReviewApproved(id: number, approved: boolean): Promise<ActionResult> {
  await requireAdmin();
  await db.update(s.reviews).set({ approved }).where(eq(s.reviews.id, id));
  refresh();
  return ok(approved ? "Review approved." : "Review hidden.");
}

export async function deleteReview(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.reviews).where(eq(s.reviews.id, id));
  refresh();
  return ok("Review deleted.");
}

/* ----------------------------------- Blog ----------------------------------- */

const postSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(3, "Title is required").max(255),
  slug: z.string().trim().max(191).optional(),
  excerpt: optStr,
  content: z.string().trim().min(1, "Content is required"),
  coverImage: optStr,
  categoryId: optId,
  author: optStr,
  published: z.boolean(),
  publishedAt: z.string().optional(),
});
export type PostInput = z.input<typeof postSchema>;

export async function savePost(input: PostInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, slug, publishedAt, ...data } = parsed.data;
  const values = { ...data, slug: slugify(slug || data.title), publishedAt: publishedAt ? new Date(publishedAt) : new Date() };
  try {
    let pid = id;
    if (pid) await db.update(s.posts).set(values).where(eq(s.posts.id, pid));
    else [{ id: pid }] = await db.insert(s.posts).values(values).$returningId();
    refresh();
    return ok(id ? "Post updated." : "Post created.", { id: pid });
  } catch (e) {
    return dbError(e);
  }
}

export async function deletePost(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.posts).where(eq(s.posts.id, id));
  refresh();
  return ok("Post deleted.");
}

export async function saveBlogCategory(input: { id?: number; name: string }): Promise<ActionResult> {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2) return fail("Category name is required.");
  try {
    if (input.id) await db.update(s.blogCategories).set({ name, slug: slugify(name) }).where(eq(s.blogCategories.id, input.id));
    else await db.insert(s.blogCategories).values({ name, slug: slugify(name) });
    refresh();
    return ok("Category saved.");
  } catch (e) {
    return dbError(e);
  }
}

export async function deleteBlogCategory(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.blogCategories).where(eq(s.blogCategories.id, id));
  refresh();
  return ok("Category deleted.");
}

/* ----------------------------------- Pages ----------------------------------- */

const pageSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(2, "Title is required").max(255),
  slug: z.string().trim().max(191).optional(),
  content: z.string().trim().min(1, "Content is required"),
  showInFooter: z.boolean(),
  published: z.boolean(),
});
export type PageInput = z.input<typeof pageSchema>;

export async function savePage(input: PageInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = pageSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, slug, ...data } = parsed.data;
  try {
    let pid = id;
    const values = { ...data, slug: slugify(slug || data.title) };
    if (pid) await db.update(s.pages).set(values).where(eq(s.pages.id, pid));
    else [{ id: pid }] = await db.insert(s.pages).values(values).$returningId();
    refresh();
    return ok("Page saved.", { id: pid });
  } catch (e) {
    return dbError(e);
  }
}

export async function deletePage(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.pages).where(eq(s.pages.id, id));
  refresh();
  return ok("Page deleted.");
}

/* ----------------------------------- FAQs ----------------------------------- */

export async function saveFaq(input: { id?: number; question: string; answer: string; sortOrder?: number }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z
    .object({ id: z.number().optional(), question: z.string().trim().min(3, "Question is required"), answer: z.string().trim().min(1, "Answer is required"), sortOrder: z.coerce.number().int().default(0) })
    .safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, ...data } = parsed.data;
  if (id) await db.update(s.faqs).set(data).where(eq(s.faqs.id, id));
  else await db.insert(s.faqs).values(data);
  refresh();
  return ok("FAQ saved.");
}

export async function deleteFaq(id: number): Promise<ActionResult> {
  await requireAdmin();
  await db.delete(s.faqs).where(eq(s.faqs.id, id));
  refresh();
  return ok("FAQ deleted.");
}

/* --------------------------------- Settings --------------------------------- */

export async function saveSettings(data: s.SiteSettings): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z
    .object(Object.fromEntries(Object.keys(data).map((k) => [k, z.string().trim().max(1000)])) as Record<keyof s.SiteSettings, z.ZodString>)
    .safeParse(data);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  if (parsed.data.enquiryEmail && !z.string().email().safeParse(parsed.data.enquiryEmail).success) {
    return fail("Inquiry email must be a valid email address.");
  }
  await db.insert(s.settings).values({ id: 1, data: parsed.data }).onDuplicateKeyUpdate({ set: { data: parsed.data } });
  refresh();
  return ok("Settings saved.");
}

/* ----------------------------------- Users ----------------------------------- */

const userSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().toLowerCase().email("Valid email required"),
  role: z.enum(["admin", "editor"]),
  password: z.string().optional(),
});

export async function saveUser(input: z.input<typeof userSchema>): Promise<ActionResult> {
  const me = await requireAdmin();
  if (me.role !== "admin") return fail("Only admins can manage users.");
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, password, ...data } = parsed.data;
  if ((!id || password) && (!password || password.length < 8)) return fail("Password must be at least 8 characters.");
  try {
    const values = { ...data, ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}) };
    if (id) await db.update(s.users).set(values).where(eq(s.users.id, id));
    else await db.insert(s.users).values({ ...values, passwordHash: values.passwordHash! });
    revalidatePath("/admin/users");
    return ok("User saved.");
  } catch (e) {
    return dbError(e);
  }
}

export async function deleteUser(id: number): Promise<ActionResult> {
  const me = await requireAdmin();
  if (me.role !== "admin") return fail("Only admins can manage users.");
  if (String(id) === me.id) return fail("You can't delete your own account.");
  const others = await db.select({ id: s.users.id }).from(s.users).where(and(ne(s.users.id, id), eq(s.users.role, "admin")));
  if (!others.length) return fail("At least one admin account must remain.");
  await db.delete(s.users).where(eq(s.users.id, id));
  revalidatePath("/admin/users");
  return ok("User deleted.");
}

export async function changePassword(input: { current: string; next: string }): Promise<ActionResult> {
  const me = await requireAdmin();
  if (input.next.length < 8) return fail("New password must be at least 8 characters.");
  const user = await db.query.users.findFirst({ where: eq(s.users.id, Number(me.id)) });
  if (!user || !(await bcrypt.compare(input.current, user.passwordHash))) return fail("Current password is incorrect.");
  await db.update(s.users).set({ passwordHash: await bcrypt.hash(input.next, 10) }).where(eq(s.users.id, user.id));
  return ok("Password changed.");
}
