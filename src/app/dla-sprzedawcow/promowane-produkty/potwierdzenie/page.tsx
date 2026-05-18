"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";

export default function ConfirmationPage() {
  const firedRef = useRef(false);

  useEffect(() => {
    if (!firedRef.current) {
      firedRef.current = true;
      trackEvent("waitlist_signup", {
        source: "confirmation_page_view",
      });
    }
  }, []);

  return (
    <div className="mx-auto max-w-lg px-6 py-16 md:py-28 text-center">
      <div className="inline-flex items-center justify-center size-16 rounded-full bg-muted mb-8">
        <CheckCircle2 className="size-8 text-foreground" />
      </div>

      <h1 className="text-3xl font-bold text-foreground mb-4">
        Jesteś na liście!
      </h1>
      <p className="text-lg text-muted-foreground mb-2">
        Damy znać w ciągu 2–3 tygodni.
      </p>
      <p className="text-sm text-muted-foreground mb-12">
        Kiedy Promowane Produkty trafią do beta, dostaniesz od nas maila z
        zaproszeniem. Twoja konfiguracja jest zapisana — nie musisz nic więcej
        robić.
      </p>

      <div className="bg-card rounded-xl border border-border px-6 py-6 text-left mb-10">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-4">
          Co dalej?
        </p>
        <ul className="space-y-3 text-sm text-foreground">
          <li className="flex gap-3">
            <span className="mt-0.5 size-5 shrink-0 inline-flex items-center justify-center rounded-full bg-muted text-foreground text-xs font-bold">
              1
            </span>
            Analizujemy zainteresowanie ze strony sprzedawców.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 size-5 shrink-0 inline-flex items-center justify-center rounded-full bg-muted text-foreground text-xs font-bold">
              2
            </span>
            Uruchamiamy pilota z wybranymi sklepami z listy.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 size-5 shrink-0 inline-flex items-center justify-center rounded-full bg-muted text-foreground text-xs font-bold">
              3
            </span>
            Kontaktu&shy;jemy się mailowo z datą startu dla Twojego sklepu.
          </li>
        </ul>
      </div>

      <Link
        href="/"
        className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-8")}
      >
        Wróć do FashionHero
      </Link>
    </div>
  );
}
