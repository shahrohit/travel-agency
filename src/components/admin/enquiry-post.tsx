"use client";

import { ExternalLink, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEnquiry, deletePost, savePost, updateEnquiry, type PostInput } from "@/lib/actions/admin";
import { cn, slugify } from "@/lib/utils";
import { Button } from "../ui/button";
import { Input, Select, Textarea } from "../ui/form";
import { Card, ConfirmDelete, Field, ImageInput, SaveBar, Switch, useAction } from "./ui";

const statuses = ["new", "contacted", "closed"] as const;

export function EnquiryActions({ id, status, notes, email, phone, name, tourTitle }: { id: number; status: (typeof statuses)[number]; notes: string; email: string; phone: string | null; name: string; tourTitle: string | null }) {
  const router = useRouter();
  const { pending, run } = useAction();
  const [n, setN] = useState(notes);
  const subject = encodeURIComponent(`Re: your inquiry${tourTitle ? ` — ${tourTitle}` : ""}`);
  const wa = phone?.replace(/[^\d]/g, "");
  return (
    <div className="space-y-6">
      <Card title="Reply">
        <div className="flex flex-col gap-2">
          <a href={`mailto:${email}?subject=${subject}&body=${encodeURIComponent(`Hi ${name.split(" ")[0]},\n\n`)}`} className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><Mail className="size-4" /> Reply by email</a>
          {phone && <a href={`tel:${phone}`} className="flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold hover:bg-muted"><Phone className="size-4" /> Call</a>}
          {wa && wa.length > 7 && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold hover:bg-muted"><MessageCircle className="size-4" /> WhatsApp</a>}
        </div>
      </Card>
      <Card title="Status">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
          {statuses.map((s) => (
            <button key={s} type="button" disabled={pending} onClick={() => run(() => updateEnquiry(id, { status: s }))} className={cn("rounded-lg py-2 text-sm font-semibold capitalize transition", status === s ? "bg-card shadow" : "text-muted-foreground hover:text-foreground")}>{s}</button>
          ))}
        </div>
      </Card>
      <Card title="Internal notes" description="Only visible to your team.">
        <Textarea rows={5} value={n} onChange={(e) => setN(e.target.value)} />
        <Button size="sm" className="mt-3" disabled={pending || n === notes} onClick={() => run(() => updateEnquiry(id, { adminNotes: n }))}>
          {pending && <Loader2 className="animate-spin" />} Save notes
        </Button>
      </Card>
      <ConfirmDelete what="inquiry" onConfirm={() => run(() => deleteEnquiry(id), { onSuccess: () => router.push("/admin/enquiries") })} />
    </div>
  );
}

export function EnquiryStatusSelect({ id, status }: { id: number; status: (typeof statuses)[number] }) {
  const { pending, run } = useAction();
  return (
    <select
      aria-label="Status"
      value={status}
      disabled={pending}
      onChange={(e) => run(() => updateEnquiry(id, { status: e.target.value as (typeof statuses)[number] }))}
      className="rounded-lg border border-border bg-background px-2 py-1 text-xs font-semibold capitalize"
    >
      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

export function PostForm({ initial, categories }: { initial: PostInput; categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const { pending, run } = useAction();
  const [v, setV] = useState(initial);
  const set = (patch: Partial<PostInput>) => setV((p) => ({ ...p, ...patch }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => savePost(v), { onSuccess: (r) => !v.id && r.id && router.replace(`/admin/blog/${r.id}`) }); }}>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <div className="space-y-4">
              <Field label="Title *"><Input value={v.title} onChange={(e) => set({ title: e.target.value })} onBlur={() => !v.slug && v.title && set({ slug: slugify(v.title) })} required /></Field>
              <Field label="Slug" hint={`/blog/${v.slug || "…"}`}><Input value={v.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} /></Field>
              <Field label="Excerpt"><Textarea rows={2} value={v.excerpt ?? ""} onChange={(e) => set({ excerpt: e.target.value })} maxLength={500} /></Field>
              <Field label="Content *" hint="Markdown: ## Heading, **bold**, - list, [link](https://…)"><Textarea rows={20} value={v.content} onChange={(e) => set({ content: e.target.value })} className="font-mono text-[13px]" /></Field>
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing">
            <div className="space-y-4">
              <Switch checked={v.published} onChange={(published) => set({ published })} label="Published" />
              <Field label="Publish date"><Input type="date" value={v.publishedAt ?? ""} onChange={(e) => set({ publishedAt: e.target.value })} /></Field>
              <Field label="Category">
                <Select value={v.categoryId ?? ""} onChange={(e) => set({ categoryId: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">— None —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Author"><Input value={v.author ?? ""} onChange={(e) => set({ author: e.target.value })} /></Field>
            </div>
          </Card>
          <Card title="Cover image"><ImageInput label="Image" value={v.coverImage} onChange={(coverImage) => set({ coverImage })} /></Card>
          {v.id && (
            <div className="flex items-center justify-between">
              <a href={`/blog/${v.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-primary"><ExternalLink className="size-4" /> View</a>
              <ConfirmDelete what="post" onConfirm={() => run(() => deletePost(v.id!), { onSuccess: () => router.push("/admin/blog") })} />
            </div>
          )}
        </div>
      </div>
      <SaveBar pending={pending} label={v.id ? "Save post" : "Create post"} onCancel={() => router.push("/admin/blog")} />
    </form>
  );
}
