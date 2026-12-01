"use client";

import { ArrowDown, ArrowUp, Check, EyeOff, Loader2, Pencil, Plus, Search, Star, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { SiteSettings } from "@/db/schema";
import {
  changePassword,
  deleteBlogCategory,
  deleteFaq,
  deleteHomeSection,
  deletePage,
  deleteReview,
  deleteTaxonomy,
  deleteUser,
  saveBlogCategory,
  saveFaq,
  saveHomeSection,
  savePage,
  saveReview,
  saveSettings,
  saveTaxonomy,
  saveUser,
  setReviewApproved,
  type HomeSectionInput,
  type PageInput,
  type ReviewInput,
  type TaxInput,
  type TaxKind,
} from "@/lib/actions/admin";
import { cn, formatDate, slugify } from "@/lib/utils";
import { Modal } from "../site/interactive";
import { Button } from "../ui/button";
import { Input, Select, Textarea } from "../ui/form";
import { Stars } from "../ui/misc";
import { Card, ConfirmDelete, Field, IconBtn, ImageInput, Switch, StatusPill, useAction } from "./ui";

/* Shared modal-form wrapper */
function FormModal({ open, onClose, title, onSubmit, pending, children }: { open: boolean; onClose: () => void; title: string; onSubmit: () => void; pending: boolean; children: React.ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        {children}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save</Button>
        </div>
      </form>
    </Modal>
  );
}

/* --------------------------- Destinations / activities / regions --------------------------- */

type TaxRow = TaxInput & { id: number; tripCount: number };

export function TaxonomyManager({ kind, label, rows }: { kind: TaxKind; label: string; rows: TaxRow[] }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<TaxInput | null>(null);
  const set = (patch: Partial<TaxInput>) => setEdit((e) => (e ? { ...e, ...patch } : e));
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEdit({ name: "", slug: "", tagline: "", description: "", image: "", featured: true, sortOrder: rows.length })}>
          <Plus /> Add {label.toLowerCase()}
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-[16/9] bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.image && <img src={r.image.replace(/w=\d+/, "w=600")} alt="" className="size-full object-cover" />}
              {r.featured && <span className="absolute left-3 top-3 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">Featured</span>}
            </div>
            <div className="flex items-start justify-between gap-2 p-4">
              <div className="min-w-0">
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.tripCount} trips · /{r.slug}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <IconBtn label="Edit" onClick={() => setEdit({ ...r })}><Pencil /></IconBtn>
                <ConfirmDelete size="icon" what={label.toLowerCase()} onConfirm={() => run(() => deleteTaxonomy(kind, r.id))} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`} pending={pending} onSubmit={() => edit && run(() => saveTaxonomy(kind, edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *"><Input value={edit.name} onChange={(e) => set({ name: e.target.value })} required /></Field>
              <Field label="Slug" hint="Leave blank to generate from the name"><Input value={edit.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} /></Field>
            </div>
            <Field label="Tagline"><Input value={edit.tagline ?? ""} onChange={(e) => set({ tagline: e.target.value })} /></Field>
            <Field label="Description" hint="Shown above the trip list. Markdown supported."><Textarea rows={4} value={edit.description ?? ""} onChange={(e) => set({ description: e.target.value })} /></Field>
            <ImageInput value={edit.image} onChange={(image) => set({ image })} />
            <div className="flex flex-wrap items-center gap-6">
              <Switch checked={edit.featured} onChange={(featured) => set({ featured })} label="Show on homepage / footer" />
              <label className="flex items-center gap-2 text-sm">Sort order <Input type="number" className="h-9 w-20" value={edit.sortOrder ?? 0} onChange={(e) => set({ sortOrder: Number(e.target.value) })} /></label>
            </div>
          </>
        )}
      </FormModal>
    </>
  );
}

/* --------------------------------- Homepage sections --------------------------------- */

type SectionRow = HomeSectionInput & { id: number };

export function HomeSectionsManager({ sections, tours }: { sections: SectionRow[]; tours: { id: number; title: string }[] }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<HomeSectionInput | null>(null);
  const [q, setQ] = useState("");
  const set = (patch: Partial<HomeSectionInput>) => setEdit((e) => (e ? { ...e, ...patch } : e));
  const titleOf = useMemo(() => new Map(tours.map((t) => [t.id, t.title])), [tours]);
  const moveSection = (i: number, d: number) => {
    const a = sections[i];
    const b = sections[i + d];
    if (!a || !b) return;
    run(async () => {
      await saveHomeSection({ ...a, sortOrder: b.sortOrder ?? i + d });
      return saveHomeSection({ ...b, sortOrder: a.sortOrder ?? i });
    });
  };
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEdit({ eyebrow: "", title: "", subtitle: "", linkUrl: "", active: true, sortOrder: (sections.at(-1)?.sortOrder ?? 0) + 1, tourIds: [] })}>
          <Plus /> Add section
        </Button>
      </div>
      <div className="space-y-3">
        {sections.map((s, i) => (
          <div key={s.id} className={cn("flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm", !s.active && "opacity-60")}>
            <div className="flex flex-col">
              <IconBtn label="Move up" onClick={() => moveSection(i, -1)} disabled={i === 0}><ArrowUp /></IconBtn>
              <IconBtn label="Move down" onClick={() => moveSection(i, 1)} disabled={i === sections.length - 1}><ArrowDown /></IconBtn>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">{s.eyebrow}</p>
              <p className="font-semibold">{s.title}</p>
              <p className="truncate text-xs text-muted-foreground">{s.tourIds.length} tours: {s.tourIds.map((id) => titleOf.get(id)).join(", ")}</p>
            </div>
            <Switch checked={s.active} onChange={(active) => run(() => saveHomeSection({ ...s, active }))} />
            <IconBtn label="Edit" onClick={() => setEdit({ ...s })}><Pencil /></IconBtn>
            <ConfirmDelete size="icon" what="section" onConfirm={() => run(() => deleteHomeSection(s.id))} />
          </div>
        ))}
      </div>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit section" : "New section"} pending={pending} onSubmit={() => edit && run(() => saveHomeSection(edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Small heading"><Input value={edit.eyebrow ?? ""} onChange={(e) => set({ eyebrow: e.target.value })} placeholder="Curated adventures" /></Field>
              <Field label="Title *"><Input value={edit.title} onChange={(e) => set({ title: e.target.value })} required /></Field>
            </div>
            <Field label="Subtitle"><Input value={edit.subtitle ?? ""} onChange={(e) => set({ subtitle: e.target.value })} /></Field>
            <Field label='"View all" link' hint="e.g. /activities/trekking"><Input value={edit.linkUrl ?? ""} onChange={(e) => set({ linkUrl: e.target.value })} /></Field>
            <Field label="Tours in this section" hint="Click to add. Use the arrows to reorder.">
              <ul className="mb-3 space-y-1">
                {edit.tourIds.map((id, i) => (
                  <li key={id} className="flex items-center gap-2 rounded-lg bg-primary-soft px-3 py-1.5 text-sm">
                    <span className="flex-1">{titleOf.get(id)}</span>
                    <IconBtn label="Move up" disabled={i === 0} onClick={() => { const t = [...edit.tourIds]; [t[i - 1], t[i]] = [t[i], t[i - 1]]; set({ tourIds: t }); }}><ArrowUp /></IconBtn>
                    <IconBtn label="Remove" onClick={() => set({ tourIds: edit.tourIds.filter((x) => x !== id) })} danger><X /></IconBtn>
                  </li>
                ))}
              </ul>
              <Input placeholder="Search tours to add…" value={q} onChange={(e) => setQ(e.target.value)} />
              <ul className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-border" data-lenis-prevent>
                {tours
                  .filter((t) => !edit.tourIds.includes(t.id) && t.title.toLowerCase().includes(q.toLowerCase()))
                  .map((t) => (
                    <li key={t.id}>
                      <button type="button" onClick={() => set({ tourIds: [...edit.tourIds, t.id] })} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted">
                        <Plus className="size-4 text-primary" /> {t.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </Field>
            <Switch checked={edit.active} onChange={(active) => set({ active })} label="Visible on homepage" />
          </>
        )}
      </FormModal>
    </>
  );
}

/* --------------------------------------- Reviews --------------------------------------- */

type ReviewRow = ReviewInput & { id: number; email: string | null; createdAt: Date; tourTitle: string | null };

export function ReviewsManager({ rows, tours, filter }: { rows: ReviewRow[]; tours: { id: number; title: string }[]; filter: string }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<ReviewInput | null>(null);
  const set = (patch: Partial<ReviewInput>) => setEdit((e) => (e ? { ...e, ...patch } : e));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full border border-border bg-card p-1 text-sm">
          {[["", "All"], ["pending", "Awaiting approval"], ["approved", "Approved"]].map(([v, l]) => (
            <Link key={v} href={`/admin/reviews${v ? `?filter=${v}` : ""}`} className={cn("rounded-full px-4 py-1.5 font-semibold", filter === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{l}</Link>
          ))}
        </div>
        <Button onClick={() => setEdit({ name: "", location: "", rating: 5, title: "", content: "", approved: true, tourId: null })}><Plus /> Add review</Button>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{r.name}</p>
                  <StatusPill status={r.approved ? "approved" : "pending"} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {[r.location, r.email, formatDate(r.createdAt), r.tourTitle].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Stars value={r.rating} />
            </div>
            {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
            <p className="mt-1 text-sm text-muted-foreground">{r.content}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {r.approved ? (
                <Button size="sm" variant="outline" onClick={() => run(() => setReviewApproved(r.id, false))}><EyeOff /> Hide</Button>
              ) : (
                <Button size="sm" onClick={() => run(() => setReviewApproved(r.id, true))}><Check /> Approve</Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setEdit({ ...r })}><Pencil /> Edit</Button>
              <ConfirmDelete what="review" onConfirm={() => run(() => deleteReview(r.id))} />
            </div>
          </div>
        ))}
        {!rows.length && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No reviews here.</p>}
      </div>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit review" : "New review"} pending={pending} onSubmit={() => edit && run(() => saveReview(edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *"><Input value={edit.name} onChange={(e) => set({ name: e.target.value })} required /></Field>
              <Field label="Location"><Input value={edit.location ?? ""} onChange={(e) => set({ location: e.target.value })} /></Field>
              <Field label="Rating">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => set({ rating: n })} aria-label={`${n} stars`}>
                      <Star className={cn("size-6", n <= Number(edit.rating) ? "fill-accent text-accent" : "text-muted-foreground/40")} />
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Trip">
                <Select value={edit.tourId ?? ""} onChange={(e) => set({ tourId: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">General</option>
                  {tours.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="Title"><Input value={edit.title ?? ""} onChange={(e) => set({ title: e.target.value })} /></Field>
            <Field label="Review *"><Textarea rows={5} value={edit.content} onChange={(e) => set({ content: e.target.value })} /></Field>
            <Switch checked={edit.approved} onChange={(approved) => set({ approved })} label="Approved (visible on site)" />
          </>
        )}
      </FormModal>
    </>
  );
}

/* --------------------------------------- Blog categories --------------------------------------- */

export function CategoriesManager({ rows }: { rows: { id: number; name: string; slug: string; posts: number }[] }) {
  const { pending, run } = useAction();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  return (
    <Card title="Categories">
      <ul className="mb-4 space-y-1">
        {rows.map((c) => (
          <li key={c.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted">
            {editing?.id === c.id ? (
              <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); run(() => saveBlogCategory(editing), { onSuccess: () => setEditing(null) }); }}>
                <Input className="h-9" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus />
                <Button size="sm" type="submit" disabled={pending}>Save</Button>
              </form>
            ) : (
              <>
                <span className="flex-1 text-sm">{c.name} <span className="text-muted-foreground">({c.posts})</span></span>
                <IconBtn label="Rename" onClick={() => setEditing({ id: c.id, name: c.name })}><Pencil /></IconBtn>
                <ConfirmDelete size="icon" what="category" onConfirm={() => run(() => deleteBlogCategory(c.id))} />
              </>
            )}
          </li>
        ))}
      </ul>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => saveBlogCategory({ name }), { onSuccess: () => setName("") }); }}>
        <Input className="h-9" placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} />
        <Button size="sm" type="submit" disabled={pending || !name.trim()}><Plus /> Add</Button>
      </form>
    </Card>
  );
}

/* --------------------------------------- Pages --------------------------------------- */

export function PagesManager({ rows }: { rows: (PageInput & { id: number; updatedAt: Date })[] }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<PageInput | null>(null);
  const set = (patch: Partial<PageInput>) => setEdit((e) => (e ? { ...e, ...patch } : e));
  return (
    <>
      <div className="mb-4 flex justify-end"><Button onClick={() => setEdit({ title: "", slug: "", content: "", showInFooter: true, published: true })}><Plus /> New page</Button></div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <ul className="divide-y divide-border">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.title}</p>
                <a href={`/pages/${p.slug}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">/pages/{p.slug}</a>
              </div>
              <StatusPill status={p.published ? "published" : "draft"} />
              <span className="text-xs text-muted-foreground">Updated {formatDate(p.updatedAt)}</span>
              <IconBtn label="Edit" onClick={() => setEdit({ ...p })}><Pencil /></IconBtn>
              <ConfirmDelete size="icon" what="page" onConfirm={() => run(() => deletePage(p.id))} />
            </li>
          ))}
        </ul>
      </div>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit page" : "New page"} pending={pending} onSubmit={() => edit && run(() => savePage(edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title *"><Input value={edit.title} onChange={(e) => set({ title: e.target.value })} required /></Field>
              <Field label="Slug"><Input value={edit.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} /></Field>
            </div>
            <Field label="Content *" hint="Markdown: ## Heading, **bold**, - list, [link](https://…)"><Textarea rows={14} value={edit.content} onChange={(e) => set({ content: e.target.value })} className="font-mono text-[13px]" /></Field>
            <div className="flex flex-wrap gap-6">
              <Switch checked={edit.published} onChange={(published) => set({ published })} label="Published" />
              <Switch checked={edit.showInFooter} onChange={(showInFooter) => set({ showInFooter })} label="Show link in footer" />
            </div>
          </>
        )}
      </FormModal>
    </>
  );
}

/* --------------------------------------- FAQs --------------------------------------- */

export function FaqsManager({ rows }: { rows: { id: number; question: string; answer: string; sortOrder: number }[] }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<{ id?: number; question: string; answer: string; sortOrder: number } | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end"><Button onClick={() => setEdit({ question: "", answer: "", sortOrder: rows.length })}><Plus /> Add FAQ</Button></div>
      <div className="space-y-3">
        {rows.map((f) => (
          <div key={f.id} className="flex gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{f.question}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{f.answer}</p>
            </div>
            <IconBtn label="Edit" onClick={() => setEdit({ ...f })}><Pencil /></IconBtn>
            <ConfirmDelete size="icon" what="FAQ" onConfirm={() => run(() => deleteFaq(f.id))} />
          </div>
        ))}
      </div>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit FAQ" : "New FAQ"} pending={pending} onSubmit={() => edit && run(() => saveFaq(edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <>
            <Field label="Question *"><Input value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} required /></Field>
            <Field label="Answer *"><Textarea rows={5} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} /></Field>
            <Field label="Sort order"><Input type="number" className="w-28" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </>
        )}
      </FormModal>
    </>
  );
}

/* --------------------------------------- Settings --------------------------------------- */

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const { pending, run } = useAction();
  const [v, setV] = useState(initial);
  const f = (k: keyof SiteSettings, label: string, hint?: string, area?: boolean) => (
    <Field label={label} hint={hint}>
      {area ? <Textarea rows={3} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <Input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
    </Field>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveSettings(v)); }} className="space-y-6">
      <Card title="Inquiry emails" description="Every inquiry form submission is emailed to this address and saved under Inquiries.">
        <div className="grid gap-4 sm:grid-cols-2">{f("enquiryEmail", "Send inquiries to", "The guest also receives a confirmation copy.")}</div>
      </Card>
      <Card title="Brand">
        <div className="grid gap-4 sm:grid-cols-2">
          {f("siteName", "Site name")}
          {f("tagline", "Tagline")}
        </div>
      </Card>
      <Card title="Homepage hero">
        <div className="grid gap-4">
          {f("heroTitle", "Hero title")}
          {f("heroSubtitle", "Hero subtitle", undefined, true)}
          <ImageInput label="Hero image" value={v.heroImage} onChange={(heroImage) => setV({ ...v, heroImage })} />
          <div className="grid gap-4 sm:grid-cols-2">
            {f("ctaTitle", "Call-to-action title")}
            {f("ctaText", "Call-to-action text")}
          </div>
        </div>
      </Card>
      <Card title="Contact details">
        <div className="grid gap-4 sm:grid-cols-2">
          {f("address", "Address")}
          {f("phone", "Phone")}
          {f("email", "Public email")}
          {f("whatsapp", "WhatsApp number", "Digits only, with country code, e.g. 9779800000000")}
          <div className="sm:col-span-2">{f("mapEmbedUrl", "Map embed URL", "Shown on the contact page (Google Maps or OpenStreetMap embed link)")}</div>
        </div>
      </Card>
      <Card title="Social & review links">
        <div className="grid gap-4 sm:grid-cols-2">
          {f("facebook", "Facebook")}
          {f("instagram", "Instagram")}
          {f("youtube", "YouTube")}
          {f("tiktok", "TikTok")}
          {f("tripadvisor", "TripAdvisor")}
          {f("googleReviews", "Google reviews")}
        </div>
      </Card>
      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-border bg-background/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save settings</Button>
      </div>
    </form>
  );
}

/* --------------------------------------- Users --------------------------------------- */

type UserRow = { id: number; name: string; email: string; role: "admin" | "editor"; createdAt: Date };

export function UsersManager({ rows, meId, isAdmin }: { rows: UserRow[]; meId: string; isAdmin: boolean }) {
  const { pending, run } = useAction();
  const [edit, setEdit] = useState<{ id?: number; name: string; email: string; role: "admin" | "editor"; password: string } | null>(null);
  const [pw, setPw] = useState({ current: "", next: "" });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card title="Team members" actions={isAdmin && <Button size="sm" onClick={() => setEdit({ name: "", email: "", role: "editor", password: "" })}><Plus /> Add user</Button>}>
        <ul className="divide-y divide-border">
          {rows.map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-3">
              <span className="grid size-10 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{u.name[0]}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{u.name} {String(u.id) === meId && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                <p className="truncate text-xs text-muted-foreground">{u.email}</p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold capitalize">{u.role}</span>
              {isAdmin && (
                <>
                  <IconBtn label="Edit" onClick={() => setEdit({ ...u, password: "" })}><Pencil /></IconBtn>
                  {String(u.id) !== meId && <ConfirmDelete size="icon" what="user" onConfirm={() => run(() => deleteUser(u.id))} />}
                </>
              )}
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Change your password">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => changePassword(pw), { onSuccess: () => setPw({ current: "", next: "" }), refresh: false }); }}>
          <Field label="Current password"><Input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label="New password" hint="At least 8 characters"><Input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
          <Button type="submit" disabled={pending || !pw.current || !pw.next} className="w-full">Update password</Button>
        </form>
      </Card>
      <FormModal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit user" : "New user"} pending={pending} onSubmit={() => edit && run(() => saveUser(edit), { onSuccess: () => setEdit(null) })}>
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required /></Field>
            <Field label="Email *"><Input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} required /></Field>
            <Field label="Role" hint="Editors manage content; only admins manage users.">
              <Select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as "admin" | "editor" })}>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
            <Field label={edit.id ? "New password" : "Password *"} hint={edit.id ? "Leave blank to keep the current password" : "At least 8 characters"}>
              <Input type="password" autoComplete="new-password" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} />
            </Field>
          </div>
        )}
      </FormModal>
    </div>
  );
}

/* --------------------------------------- Search box --------------------------------------- */

export function AdminSearch({ base, value, placeholder, extra = {} }: { base: string; value: string; placeholder: string; extra?: Record<string, string | undefined> }) {
  const router = useRouter();
  const [q, setQ] = useState(value);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const p = new URLSearchParams(Object.entries({ ...extra, q }).filter(([, v]) => v) as [string, string][]);
        router.push(`${base}${p.size ? `?${p}` : ""}`);
      }}
      className="relative max-w-sm flex-1"
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary" />
    </form>
  );
}
