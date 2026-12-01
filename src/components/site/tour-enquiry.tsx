"use client";

import { Check, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";
import { Button } from "../ui/button";
import { EnquiryForm } from "./enquiry-form";
import { Modal } from "./interactive";

type Props = {
  tour: { id: number; title: string; price: string | null; oldPrice: string | null; priceOnRequest: boolean; durationLabel: string | null };
  whatsapp?: string;
};

/** Sticky price card (desktop) + bottom bar (mobile), both opening the inquiry form. */
export function TourEnquiry({ tour, whatsapp }: Props) {
  const [open, setOpen] = useState(false);
  const price = tour.priceOnRequest ? null : formatPrice(tour.price);
  const priceBlock = price ? (
    <>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">Starting from</p>
      <p className="flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold text-primary">{price}</span>
        <span className="text-sm text-muted-foreground">/ person</span>
      </p>
      {tour.oldPrice && <p className="text-sm text-muted-foreground line-through">{formatPrice(tour.oldPrice)}</p>}
    </>
  ) : (
    <>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">Price</p>
      <p className="font-display text-3xl font-semibold text-primary">On request</p>
    </>
  );

  return (
    <>
      <div className="sticky top-28 hidden rounded-3xl border border-border bg-card p-6 shadow-xl shadow-black/5 lg:block">
        {priceBlock}
        <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
          {["Best price, no booking fees", "Free itinerary customisation", "Reply within 24 hours"].map((t) => (
            <li key={t} className="flex items-center gap-2"><Check className="size-4 text-primary" />{t}</li>
          ))}
        </ul>
        <Button variant="accent" size="lg" className="mt-6 w-full" onClick={() => setOpen(true)}>
          <Send /> Send inquiry
        </Button>
        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi! I'm interested in: ${tour.title}`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold transition hover:bg-muted"
          >
            <MessageCircle className="size-4" /> Ask on WhatsApp
          </a>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{price ? "From" : "Price"}</p>
          <p className="truncate text-lg font-bold text-primary">{price ?? "On request"}</p>
        </div>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Send /> Inquire
        </Button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`Inquire about ${tour.title}`}>
        <EnquiryForm tour={{ id: tour.id, title: tour.title }} />
      </Modal>
    </>
  );
}
