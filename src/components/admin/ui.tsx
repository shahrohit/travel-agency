"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { uploadImage, type ActionResult } from "@/lib/actions/admin";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Input, Label, Textarea } from "../ui/form";

/** Runs a server action, shows a toast, and refreshes the route on success. */
export function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, opts: { onSuccess?: (r: ActionResult) => void; refresh?: boolean } = {}) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          toast.success(r.message);
          opts.onSuccess?.(r);
          if (opts.refresh !== false) router.refresh();
        } else toast.error(r.message);
      } catch (e) {
        if ((e as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) throw e;
        toast.error("Something went wrong. Please try again.");
      }
    });
  return { pending, run };
}

export function Card({ title, description, children, className, actions }: { title?: string; description?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <label className={cn("inline-flex cursor-pointer select-none items-center gap-3 text-sm", disabled && "opacity-50")}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-primary" : "bg-border")}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow", checked ? "right-0.5" : "left-0.5")} />
      </button>
      {label && <span className="font-medium">{label}</span>}
    </label>
  );
}

/** URL field with upload button and preview. */
export function ImageInput({ value, onChange, label = "Image", className }: { value: string | null | undefined; onChange: (v: string) => void; label?: string; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    const r = await uploadImage(fd);
    setBusy(false);
    if (r.ok && r.url) onChange(r.url);
    else toast.error(r.message);
  };
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="flex gap-3">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-border bg-muted">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-6 text-muted-foreground" />
          )}
          {busy && <span className="absolute inset-0 grid place-items-center bg-black/40"><Loader2 className="size-5 animate-spin text-white" /></span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
              <ImagePlus /> Upload
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
                <X /> Remove
              </Button>
            )}
          </div>
          <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
      </div>
    </div>
  );
}

/** Generic editable list with add / remove / reorder. */
export function ListEditor<T>({
  items,
  onChange,
  create,
  render,
  addLabel = "Add item",
  empty = "Nothing added yet.",
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  addLabel?: string;
  empty?: string;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {!items.length && <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">{empty}</p>}
      <AnimatePresence initial={false}>
        {items.map((item, i) => (
          <motion.div key={i} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="flex gap-2 rounded-xl border border-border bg-background p-3">
            <div className="min-w-0 flex-1">{render(item, (patch) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x))), i)}</div>
            <div className="flex shrink-0 flex-col gap-1">
              <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp /></IconBtn>
              <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}><ArrowDown /></IconBtn>
              <IconBtn label="Remove" onClick={() => onChange(items.filter((_, k) => k !== i))} danger><Trash2 /></IconBtn>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, create()])}>
        <Plus /> {addLabel}
      </Button>
    </div>
  );
}

/** One-line-per-item textarea for simple string lists. */
export function LinesInput({ value, onChange, rows = 5, placeholder }: { value: string[]; onChange: (v: string[]) => void; rows?: number; placeholder?: string }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Textarea
      rows={rows}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split("\n"));
      }}
    />
  );
}

export function IconBtn({ children, label, onClick, disabled, danger }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn("grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted disabled:opacity-30 [&_svg]:size-4", danger && "hover:bg-danger/10 hover:text-danger")}
    >
      {children}
    </button>
  );
}

/** Delete button that asks for confirmation first. */
export function ConfirmDelete({ onConfirm, label = "Delete", what, size = "sm" }: { onConfirm: () => void; label?: string; what: string; size?: "sm" | "icon" }) {
  const [asking, setAsking] = useState(false);
  if (asking)
    return (
      <span className="inline-flex items-center gap-1">
        <Button type="button" variant="danger" size="sm" onClick={() => { setAsking(false); onConfirm(); }}>Delete {what}?</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAsking(false)}>Cancel</Button>
      </span>
    );
  return size === "icon" ? (
    <IconBtn label={`${label} ${what}`} onClick={() => setAsking(true)} danger><Trash2 /></IconBtn>
  ) : (
    <Button type="button" variant="ghost" size="sm" className="text-danger hover:bg-danger/10" onClick={() => setAsking(true)}>
      <Trash2 /> {label}
    </Button>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    contacted: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    closed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    published: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    draft: "bg-muted text-muted-foreground",
    approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  };
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", map[status] ?? "bg-muted")}>{status}</span>;
}

/** Sticky save bar for long forms. */
export function SaveBar({ pending, onCancel, label = "Save changes" }: { pending: boolean; onCancel?: () => void; label?: string }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex justify-end gap-2 border-t border-border bg-background/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />} {label}
      </Button>
    </div>
  );
}
