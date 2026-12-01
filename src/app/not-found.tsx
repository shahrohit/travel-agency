import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 text-center">
      <div>
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary"><Compass className="size-8" /></span>
        <p className="mt-6 font-display text-6xl font-semibold">404</p>
        <h1 className="mt-2 text-xl font-semibold">This trail doesn&apos;t lead anywhere</h1>
        <p className="mt-2 text-muted-foreground">The page you&apos;re looking for has moved or doesn&apos;t exist.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Back home</ButtonLink>
          <ButtonLink href="/tours" variant="outline">Browse trips</ButtonLink>
        </div>
      </div>
    </div>
  );
}
