"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, Send, Star } from "lucide-react";
import { useActionState, useState } from "react";
import {
  submitEnquiry,
  submitReview,
  type FormState,
} from "@/lib/actions/enquiry";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { FieldError, Input, Label, Select, Textarea } from "../ui/form";

const Honeypot = () => (
  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
    <label>
      Website{" "}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);

function Success({
  message,
  onReset,
}: {
  message: string;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="py-8 text-center"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.1 }}
        className="mx-auto grid size-16 place-items-center rounded-full bg-primary-soft text-primary"
      >
        <CheckCircle2 className="size-8" />
      </motion.span>
      <p className="mt-4 font-display text-2xl font-semibold">Message sent</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-6"
        onClick={onReset}
      >
        Send another
      </Button>
    </motion.div>
  );
}

export function EnquiryForm({
  tour,
  type = "general",
  compact,
  showSubject,
}: {
  tour?: { id: number; title: string } | null;
  type?: "general" | "contact";
  compact?: boolean;
  showSubject?: boolean;
}) {
  const [key, setKey] = useState(0);
  return (
    <EnquiryFormInner
      key={key}
      tour={tour}
      type={type}
      compact={compact}
      showSubject={showSubject}
      onReset={() => setKey((k) => k + 1)}
    />
  );
}

function EnquiryFormInner({
  tour,
  type,
  compact,
  showSubject,
  onReset,
}: {
  tour?: { id: number; title: string } | null;
  type: string;
  compact?: boolean;
  showSubject?: boolean;
  onReset: () => void;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitEnquiry,
    null,
  );
  const err = (k: string) => state?.errors?.[k]?.[0];
  const today = new Date().toISOString().slice(0, 10);

  if (state?.ok) return <Success message={state.message} onReset={onReset} />;

  return (
    <form action={action} className="relative space-y-4" noValidate>
      <Honeypot />
      <input type="hidden" name="type" value={type} />
      {tour && <input type="hidden" name="tourId" value={tour.id} />}
      {tour && !compact && (
        <div className="rounded-xl bg-primary-soft px-4 py-3 text-sm">
          <span className="text-muted-foreground">Trip: </span>
          <span className="font-semibold text-primary">{tour.title}</span>
        </div>
      )}
      <div className={cn("grid gap-4", !compact && "sm:grid-cols-2")}>
        <div>
          <Label htmlFor="name">Full name *</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            aria-invalid={!!err("name")}
          />
          <FieldError>{err("name")}</FieldError>
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={!!err("email")}
          />
          <FieldError>{err("email")}</FieldError>
        </div>
        <div>
          <Label htmlFor="phone">Phone / WhatsApp</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <Input id="country" name="country" autoComplete="country-name" />
        </div>
        {type !== "contact" && (
          <>
            <div>
              <Label htmlFor="travelDate">Preferred travel date</Label>
              <Input
                id="travelDate"
                name="travelDate"
                type="date"
                min={today}
              />
            </div>
            <div>
              <Label htmlFor="travelers">Number of travellers</Label>
              <Select id="travelers" name="travelers" defaultValue="2">
                {Array.from({ length: 15 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                    {i === 14 ? "+" : ""}
                  </option>
                ))}
              </Select>
            </div>
          </>
        )}
      </div>
      {showSubject && (
        <div>
          <Label htmlFor="subject">Subject</Label>
          <Input id="subject" name="subject" />
        </div>
      )}
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          rows={compact ? 3 : 5}
          placeholder="Tell us about your plans, interests or any questions…"
        />
      </div>
      <AnimatePresence>
        {state && !state.ok && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>
      <Button
        type="submit"
        variant="accent"
        size="lg"
        className="w-full"
        disabled={pending}
      >
        {pending ? <Loader2 className="animate-spin" /> : <Send />}
        {pending ? "Sending…" : "Send inquiry"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        No payment required. We usually reply within 24 hours.
      </p>
    </form>
  );
}

export function ReviewForm({
  tours,
}: {
  tours: { id: number; title: string }[];
}) {
  const [key, setKey] = useState(0);
  return (
    <ReviewFormInner
      key={key}
      tours={tours}
      onReset={() => setKey((k) => k + 1)}
    />
  );
}

function ReviewFormInner({
  tours,
  onReset,
}: {
  tours: { id: number; title: string }[];
  onReset: () => void;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitReview,
    null,
  );
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const err = (k: string) => state?.errors?.[k]?.[0];
  if (state?.ok) return <Success message={state.message} onReset={onReset} />;
  return (
    <form action={action} className="relative space-y-4" noValidate>
      <Honeypot />
      <input type="hidden" name="rating" value={rating} />
      <div>
        <Label>Your rating</Label>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} stars`}
              className="transition hover:scale-110"
            >
              <Star
                className={cn(
                  "size-7",
                  n <= (hover || rating)
                    ? "fill-accent text-accent"
                    : "text-muted-foreground/40",
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="r-name">Name *</Label>
          <Input id="r-name" name="name" />
          <FieldError>{err("name")}</FieldError>
        </div>
        <div>
          <Label htmlFor="r-location">Where are you from?</Label>
          <Input id="r-location" name="location" placeholder="City, Country" />
        </div>
        <div>
          <Label htmlFor="r-email">Email (not published)</Label>
          <Input id="r-email" name="email" type="email" />
          <FieldError>{err("email")}</FieldError>
        </div>
        <div>
          <Label htmlFor="r-tour">Trip</Label>
          <Select id="r-tour" name="tourId" defaultValue="">
            <option value="">General experience</option>
            {tours.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="r-title">Title</Label>
        <Input id="r-title" name="title" placeholder="Sum up your trip" />
      </div>
      <div>
        <Label htmlFor="r-content">Your review *</Label>
        <Textarea id="r-content" name="content" rows={5} />
        <FieldError>{err("content")}</FieldError>
      </div>
      {state && !state.ok && (
        <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Send />} Submit
        review
      </Button>
    </form>
  );
}
