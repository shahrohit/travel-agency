"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { enquiries, reviews, tours } from "@/db/schema";
// import { renderEmail, sendMail } from "@/lib/mail";
// import { getSettings } from "@/lib/queries";

export type FormState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
} | null;

const enquirySchema = z.object({
  type: z.enum(["tour", "general", "contact"]).default("general"),
  tourId: z.coerce.number().int().positive().optional().catch(undefined),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().max(60).optional(),
  country: z.string().trim().max(120).optional(),
  travelDate: z.string().trim().max(30).optional(),
  travelers: z.coerce
    .number()
    .int()
    .min(1)
    .max(500)
    .optional()
    .catch(undefined),
  subject: z.string().trim().max(255).optional(),
  message: z.string().trim().max(5000).optional(),
  website: z.string().max(0).optional(), // honeypot — must stay empty
});

// Very small in-memory rate limit (per server instance).
const hits = new Map<string, number[]>();
function limited(key: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

async function clientIp() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}

export async function submitEnquiry(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = Object.fromEntries(
    [...formData.entries()].map(([k, v]) => [k, v === "" ? undefined : v]),
  );
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;
  if (data.website)
    return { ok: true, message: "Thank you! We'll be in touch shortly." }; // bot
  if (limited(await clientIp())) {
    return {
      ok: false,
      message: "Too many requests. Please try again in a few minutes.",
    };
  }

  let tourTitle: string | null = null;
  if (data.tourId) {
    const t = await db.query.tours.findFirst({
      where: eq(tours.id, data.tourId),
      columns: { title: true },
    });
    tourTitle = t?.title ?? null;
  }
  // const [{ id }] =
  await db
    .insert(enquiries)
    .values({
      type: data.tourId ? "tour" : data.type,
      tourId: tourTitle ? data.tourId : null,
      tourTitle,
      name: data.name,
      email: data.email,
      phone: data.phone,
      country: data.country,
      travelDate: data.travelDate,
      travelers: data.travelers,
      subject: data.subject,
      message: data.message,
    })
    .$returningId();

  // const settings = await getSettings();
  // const to = settings.enquiryEmail || process.env.ENQUIRY_TO;
  // const rows: [string, string | number | undefined | null][] = [
  //   ["Trip", tourTitle],
  //   ["Subject", data.subject],
  //   ["Name", data.name],
  //   ["Email", data.email],
  //   ["Phone", data.phone],
  //   ["Country", data.country],
  //   ["Travel date", data.travelDate],
  //   ["Travellers", data.travelers],
  //   ["Message", data.message],
  // ];

  // let emailSent = false;
  // try {
  //   if (to) {
  //     const admin = renderEmail(
  //       tourTitle ? `New inquiry: ${tourTitle}` : `New ${data.type === "contact" ? "contact message" : "trip inquiry"}`,
  //       `You received a new inquiry (#${id}) from the website. Reply to this email to respond to ${data.name} directly.`,
  //       rows,
  //     );
  //     await sendMail({ to, replyTo: data.email, subject: `[Inquiry #${id}] ${tourTitle ?? data.subject ?? "Trip inquiry"} — ${data.name}`, ...admin });
  //   }
  //   const guest = renderEmail(
  //     `Thanks for your inquiry, ${data.name.split(" ")[0]}!`,
  //     `We've received your message and a member of the ${settings.siteName} team will reply within 24 hours. Here's a copy of what you sent:`,
  //     rows,
  //     `${settings.siteName} · ${settings.address} · ${settings.phone}`,
  //   );
  //   await sendMail({ to: data.email, replyTo: to || undefined, subject: `We received your inquiry — ${settings.siteName}`, ...guest });
  //   emailSent = true;
  // } catch (e) {
  //   console.error("Failed to send enquiry email", e);
  // }
  // await db.update(enquiries).set({ emailSent }).where(eq(enquiries.id, id));

  return {
    ok: true,
    message:
      "Thank you! Your inquiry has been sent. We'll reply within 24 hours.",
  };
}

const reviewSchema = z.object({
  tourId: z.coerce.number().int().positive().optional().catch(undefined),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .optional()
    .or(z.literal("")),
  location: z.string().trim().max(120).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(255).optional(),
  content: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters")
    .max(3000),
  website: z.string().max(0).optional(),
});

export async function submitReview(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = Object.fromEntries(
    [...formData.entries()].map(([k, v]) => [k, v === "" ? undefined : v]),
  );
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }
  if (parsed.data.website)
    return { ok: true, message: "Thanks for your review!" };
  if (limited(`review:${await clientIp()}`, 3)) {
    return { ok: false, message: "Too many requests. Please try again later." };
  }
  const { website: _w, email, ...rest } = parsed.data;
  void _w;
  await db
    .insert(reviews)
    .values({ ...rest, email: email || null, approved: false });
  return {
    ok: true,
    message:
      "Thanks for your review! It will appear once our team has approved it.",
  };
}
