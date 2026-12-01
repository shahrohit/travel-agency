"use client";

import { motion } from "motion/react";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { difficulties, type InclusionGroup } from "@/db/schema";
import { saveTour, type TourInput } from "@/lib/actions/admin";
import { cn, slugify } from "@/lib/utils";
import { Input, Select, Textarea } from "../ui/form";
import { Card, ConfirmDelete, Field, ImageInput, LinesInput, ListEditor, SaveBar, Switch, useAction } from "./ui";
import { deleteTour } from "@/lib/actions/admin";

type Opt = { id: number; name: string };
export type TourFormValue = Omit<TourInput, "highlights" | "inclusions" | "exclusions" | "images" | "itinerary" | "faqs" | "sections"> & {
  highlights: string[];
  inclusions: InclusionGroup[];
  exclusions: string[];
  images: { url: string; alt?: string | null }[];
  itinerary: { title: string; altitude?: string | null; duration?: string | null; meals?: string | null; description?: string | null }[];
  faqs: { question: string; answer: string }[];
  sections: { title: string; content: string }[];
};

export const emptyTour: TourFormValue = {
  title: "",
  slug: "",
  summary: "",
  overview: "",
  destinationId: null,
  activityId: null,
  regionId: null,
  durationDays: 1,
  durationLabel: "",
  difficulty: "Moderate",
  maxElevation: "",
  bestSeason: "",
  transportation: "",
  tripType: "",
  startEnd: "",
  accommodation: "",
  meals: "",
  permits: "",
  groupSize: "",
  price: "",
  oldPrice: "",
  priceOnRequest: false,
  coverImage: "",
  mapImage: "",
  highlights: [],
  inclusions: [{ title: "Included", items: [] }],
  exclusions: [],
  importantInfo: "",
  featured: false,
  published: true,
  metaTitle: "",
  metaDescription: "",
  images: [],
  itinerary: [],
  faqs: [],
  sections: [],
};

const tabs = ["Basics", "Trip facts", "Pricing & photos", "Itinerary", "Inclusions", "Guide & FAQs", "SEO"] as const;

export function TourForm({ initial, options }: { initial: TourFormValue; options: { destinations: Opt[]; activities: Opt[]; regions: Opt[] } }) {
  const router = useRouter();
  const { pending, run } = useAction();
  const [v, setV] = useState<TourFormValue>(initial);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Basics");
  const set = <K extends keyof TourFormValue>(k: K, val: TourFormValue[K]) => setV((p) => ({ ...p, [k]: val }));
  const text = (k: keyof TourFormValue) => ({
    value: (v[k] as string | null | undefined) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => saveTour({ ...v, durationDays: Number(v.durationDays) }), {
      onSuccess: (r) => {
        if (!v.id && r.id) router.replace(`/admin/tours/${r.id}`);
      },
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-border bg-muted/80 px-4 backdrop-blur lg:top-0 sm:-mx-8 sm:px-8">
        <div className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
          {tabs.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition", tab === t ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {tab === t && <motion.span layoutId="tour-tab" className="absolute inset-0 -z-10 rounded-full bg-primary" />}
              {t}
            </button>
          ))}
        </div>
      </div>

      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-6">
        {tab === "Basics" && (
          <>
            <Card title="Tour details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title *" className="sm:col-span-2">
                  <Input {...text("title")} required onBlur={() => !v.slug && v.title && set("slug", slugify(v.title))} />
                </Field>
                <Field label="URL slug" hint={`/tours/${v.slug || slugify(v.title) || "…"}`}>
                  <Input {...text("slug")} onChange={(e) => set("slug", slugify(e.target.value))} />
                </Field>
                <Field label="Difficulty">
                  <Select value={v.difficulty} onChange={(e) => set("difficulty", e.target.value)}>
                    {difficulties.map((d) => <option key={d}>{d}</option>)}
                  </Select>
                </Field>
                <Field label="Short summary" hint="Shown on tour cards and in search results." className="sm:col-span-2">
                  <Textarea rows={2} {...text("summary")} maxLength={500} />
                </Field>
                <Field label="Overview" hint="Supports Markdown: **bold**, ## headings, - lists" className="sm:col-span-2">
                  <Textarea rows={10} {...text("overview")} />
                </Field>
              </div>
            </Card>
            <Card title="Categories">
              <div className="grid gap-4 sm:grid-cols-3">
                {([["destinationId", "Destination", options.destinations], ["activityId", "Activity", options.activities], ["regionId", "Trekking region", options.regions]] as const).map(([k, label, opts]) => (
                  <Field key={k} label={label}>
                    <Select value={v[k] ?? ""} onChange={(e) => set(k, e.target.value ? Number(e.target.value) : null)}>
                      <option value="">— None —</option>
                      {opts.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </Select>
                  </Field>
                ))}
              </div>
            </Card>
            <Card title="Visibility">
              <div className="flex flex-wrap gap-8">
                <Switch checked={v.published} onChange={(x) => set("published", x)} label="Published on website" />
                <Switch checked={v.featured} onChange={(x) => set("featured", x)} label="Featured (shown first)" />
              </div>
            </Card>
          </>
        )}

        {tab === "Trip facts" && (
          <Card title="Quick facts" description="Shown in the facts grid at the top of the tour page. Leave blank to hide a fact.">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Duration (days) *"><Input type="number" min={1} value={v.durationDays} onChange={(e) => set("durationDays", Number(e.target.value))} /></Field>
              <Field label="Duration label" hint='e.g. "12–14 Days" (defaults to the number of days)'><Input {...text("durationLabel")} /></Field>
              <Field label="Max elevation"><Input {...text("maxElevation")} placeholder="5,545 m" /></Field>
              <Field label="Best season"><Input {...text("bestSeason")} placeholder="March–May, Sept–Nov" /></Field>
              <Field label="Transportation"><Input {...text("transportation")} /></Field>
              <Field label="Trip type"><Input {...text("tripType")} /></Field>
              <Field label="Starts / ends"><Input {...text("startEnd")} /></Field>
              <Field label="Accommodation"><Input {...text("accommodation")} /></Field>
              <Field label="Meals"><Input {...text("meals")} /></Field>
              <Field label="Permits"><Input {...text("permits")} /></Field>
              <Field label="Group size"><Input {...text("groupSize")} /></Field>
            </div>
          </Card>
        )}

        {tab === "Pricing & photos" && (
          <>
            <Card title="Pricing" description="Prices are shown in USD per person. There is no online booking — visitors send an inquiry.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Price from (USD)"><Input type="number" min={0} step="1" {...text("price")} disabled={v.priceOnRequest} /></Field>
                <Field label="Old price (crossed out)"><Input type="number" min={0} step="1" {...text("oldPrice")} disabled={v.priceOnRequest} /></Field>
                <div className="flex items-end pb-2"><Switch checked={v.priceOnRequest} onChange={(x) => set("priceOnRequest", x)} label="Price on request" /></div>
              </div>
            </Card>
            <Card title="Cover & map">
              <div className="grid gap-6 md:grid-cols-2">
                <ImageInput label="Cover image" value={v.coverImage} onChange={(x) => set("coverImage", x)} />
                <ImageInput label="Trip map image" value={v.mapImage} onChange={(x) => set("mapImage", x)} />
              </div>
            </Card>
            <Card title="Photo gallery" description="The first five photos appear in the gallery grid; visitors can open all of them.">
              <ListEditor
                items={v.images}
                onChange={(x) => set("images", x)}
                create={() => ({ url: "", alt: "" })}
                addLabel="Add photo"
                render={(img, update) => (
                  <div className="grid gap-3 md:grid-cols-[1fr_220px]">
                    <ImageInput label="Photo" value={img.url} onChange={(url) => update({ url })} />
                    <Field label="Alt text"><Input value={img.alt ?? ""} onChange={(e) => update({ alt: e.target.value })} /></Field>
                  </div>
                )}
              />
            </Card>
          </>
        )}

        {tab === "Itinerary" && (
          <Card title="Day-by-day itinerary" description="Days are numbered automatically in the order shown.">
            <ListEditor
              items={v.itinerary}
              onChange={(x) => set("itinerary", x)}
              create={() => ({ title: "", altitude: "", duration: "", meals: "", description: "" })}
              addLabel="Add day"
              empty="No days yet."
              render={(d, update, i) => (
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label={`Day ${i + 1} title *`} className="sm:col-span-3"><Input value={d.title} onChange={(e) => update({ title: e.target.value })} /></Field>
                  <Field label="Altitude"><Input value={d.altitude ?? ""} onChange={(e) => update({ altitude: e.target.value })} /></Field>
                  <Field label="Walking / drive time"><Input value={d.duration ?? ""} onChange={(e) => update({ duration: e.target.value })} /></Field>
                  <Field label="Meals"><Input value={d.meals ?? ""} onChange={(e) => update({ meals: e.target.value })} placeholder="B, L, D" /></Field>
                  <Field label="Description" className="sm:col-span-3"><Textarea rows={3} value={d.description ?? ""} onChange={(e) => update({ description: e.target.value })} /></Field>
                </div>
              )}
            />
          </Card>
        )}

        {tab === "Inclusions" && (
          <>
            <Card title="Trip highlights" description="One highlight per line.">
              <LinesInput value={v.highlights} onChange={(x) => set("highlights", x)} />
            </Card>
            <Card title="What's included" description="Group inclusions under headings (one item per line).">
              <ListEditor
                items={v.inclusions}
                onChange={(x) => set("inclusions", x)}
                create={() => ({ title: "", items: [] })}
                addLabel="Add group"
                render={(g, update) => (
                  <div className="space-y-3">
                    <Field label="Group heading"><Input value={g.title} onChange={(e) => update({ title: e.target.value })} placeholder="Accommodation & meals" /></Field>
                    <Field label="Items"><LinesInput rows={4} value={g.items} onChange={(items) => update({ items })} /></Field>
                  </div>
                )}
              />
            </Card>
            <Card title="Not included" description="One item per line.">
              <LinesInput value={v.exclusions} onChange={(x) => set("exclusions", x)} />
            </Card>
            <Card title="Important information">
              <Textarea rows={4} {...text("importantInfo")} />
            </Card>
          </>
        )}

        {tab === "Guide & FAQs" && (
          <>
            <Card title="Travel guide sections" description="Long-form sections such as difficulty, packing list or best season. Markdown supported.">
              <ListEditor
                items={v.sections}
                onChange={(x) => set("sections", x)}
                create={() => ({ title: "", content: "" })}
                addLabel="Add section"
                render={(s, update) => (
                  <div className="space-y-3">
                    <Field label="Heading"><Input value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
                    <Field label="Content"><Textarea rows={6} value={s.content} onChange={(e) => update({ content: e.target.value })} /></Field>
                  </div>
                )}
              />
            </Card>
            <Card title="FAQs">
              <ListEditor
                items={v.faqs}
                onChange={(x) => set("faqs", x)}
                create={() => ({ question: "", answer: "" })}
                addLabel="Add FAQ"
                render={(f, update) => (
                  <div className="space-y-3">
                    <Field label="Question"><Input value={f.question} onChange={(e) => update({ question: e.target.value })} /></Field>
                    <Field label="Answer"><Textarea rows={3} value={f.answer} onChange={(e) => update({ answer: e.target.value })} /></Field>
                  </div>
                )}
              />
            </Card>
          </>
        )}

        {tab === "SEO" && (
          <Card title="Search engines" description="Optional. Defaults to the tour title and summary.">
            <div className="space-y-4">
              <Field label="Meta title"><Input {...text("metaTitle")} maxLength={255} /></Field>
              <Field label="Meta description"><Textarea rows={3} {...text("metaDescription")} maxLength={500} /></Field>
            </div>
          </Card>
        )}
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {v.id && (
          <>
            <a href={`/tours/${v.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ExternalLink className="size-4" /> View on site</a>
            <span className="flex-1" />
            <ConfirmDelete what="tour" onConfirm={() => run(() => deleteTour(v.id!), { onSuccess: () => router.push("/admin/tours") })} />
          </>
        )}
      </div>
      <SaveBar pending={pending} label={v.id ? "Save changes" : "Create tour"} onCancel={() => router.push("/admin/tours")} />
    </form>
  );
}
