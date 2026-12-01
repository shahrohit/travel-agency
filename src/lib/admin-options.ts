import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { activities, destinations, regions } from "@/db/schema";

/** Dropdown options for the tour editor. */
export async function getTaxonomyOptions() {
  const [d, a, r] = await Promise.all([
    db.select({ id: destinations.id, name: destinations.name }).from(destinations).orderBy(asc(destinations.name)),
    db.select({ id: activities.id, name: activities.name }).from(activities).orderBy(asc(activities.name)),
    db.select({ id: regions.id, name: regions.name }).from(regions).orderBy(asc(regions.name)),
  ]);
  return { destinations: d, activities: a, regions: r };
}
