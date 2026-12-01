import { Suspense } from "react";
import { listActivities, listDestinations, listRegions, searchTours, type TourFilters as F } from "@/lib/queries";
import { ButtonLink } from "../ui/button";
import { EmptyState, TourCard } from "./blocks";
import { Stagger, StaggerItem } from "./motion";
import { TourFilters } from "./tour-filters";

/** Filter bar + animated grid of tours. `fixed` pins a filter (e.g. on a destination page). */
export async function TourListing({ filters, fixed = {} }: { filters: F; fixed?: Partial<Pick<F, "destination" | "activity" | "region">> }) {
  const [tours, destinations, activities, regions] = await Promise.all([
    searchTours({ ...filters, ...fixed }),
    listDestinations(),
    listActivities(),
    listRegions(),
  ]);
  const key = JSON.stringify({ ...filters, ...fixed });
  return (
    <div className="space-y-8">
      <Suspense>
        <TourFilters
          destinations={destinations}
          activities={activities}
          regions={regions}
          hide={Object.keys(fixed) as ("destination" | "activity" | "region")[]}
          total={tours.length}
        />
      </Suspense>
      {tours.length ? (
        <Stagger key={key} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((t, i) => (
            <StaggerItem key={t.id}>
              <TourCard tour={t} priority={i < 3} />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <EmptyState
          title="No trips match your search"
          text="Try removing a filter — or tell us what you're looking for and we'll design a custom trip."
          action={<ButtonLink href="/enquiry" variant="accent">Request a custom trip</ButtonLink>}
        />
      )}
    </div>
  );
}

export function pickFilters(sp: Record<string, string | string[] | undefined>): F {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return { q: g("q"), destination: g("destination"), activity: g("activity"), region: g("region"), duration: g("duration"), sort: g("sort") };
}
