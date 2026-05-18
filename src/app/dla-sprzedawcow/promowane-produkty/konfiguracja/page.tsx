"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  SliderRoot,
  SliderControl,
  SliderTrack,
  SliderIndicator,
  SliderThumb,
} from "@/components/ui/slider";
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "@/components/ui/select";
import { trackEvent } from "@/lib/analytics";

const CATEGORIES = [
  "Sukienki",
  "Buty",
  "Torebki",
  "Sportswear",
  "Bielizna",
];

const DEFAULT_BID = 0.45;
const DEFAULT_BUDGET = 50;

function formatPln(value: number) {
  return value.toLocaleString("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " PLN";
}

export default function ConfiguratorPage() {
  const router = useRouter();
  const [category, setCategory] = useState<string>("");
  const [bid, setBid] = useState(DEFAULT_BID);
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const [budgetInput, setBudgetInput] = useState(String(DEFAULT_BUDGET));
  const [budgetError, setBudgetError] = useState("");
  const interactedRef = useRef(false);

  const estimatedClicks = Math.floor((budget / bid) * 0.7);

  function fireConfigStarted() {
    if (!interactedRef.current) {
      interactedRef.current = true;
      trackEvent("config_started", {});
    }
  }

  function handleCategoryChange(value: string | null) {
    if (!value) return;
    fireConfigStarted();
    setCategory(value);
  }

  function handleBidChange(value: number | readonly number[]) {
    const newBid = typeof value === "number" ? value : value[0];
    fireConfigStarted();
    trackEvent("bid_changed", {
      category,
      proposedBid: newBid,
      previousBid: bid,
    });
    setBid(newBid);
  }

  function handleBudgetInput(e: React.ChangeEvent<HTMLInputElement>) {
    fireConfigStarted();
    const raw = e.target.value;
    setBudgetInput(raw);
    const parsed = parseInt(raw, 10);
    if (isNaN(parsed) || parsed < 10 || parsed > 500) {
      setBudgetError("Podaj budżet od 10 do 500 PLN");
    } else {
      setBudgetError("");
      setBudget(parsed);
      trackEvent("budget_set", { dailyBudget: parsed });
    }
  }

  function handleSubmit() {
    if (!category) return;
    trackEvent("waitlist_signup", {
      category,
      bid,
      dailyBudget: budget,
      estimatedClicks,
    });
    router.push("/dla-sprzedawcow/promowane-produkty/potwierdzenie");
  }

  const canSubmit = category !== "" && !budgetError;

  return (
    <div className="mx-auto max-w-xl px-6 py-12 md:py-20">
      <h1 className="text-3xl font-bold text-foreground mb-2">
        Skonfiguruj kampanię
      </h1>
      <p className="text-muted-foreground mb-10">
        Dobierz kategorię, stawkę i budżet. Możesz je zmienić w każdej chwili.
      </p>

      <div className="space-y-8">
        {/* Category */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Kategoria produktów
          </label>
          <SelectRoot<string>
            value={category || null}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Wybierz kategorię…" />
            </SelectTrigger>
            <SelectPopup>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectPopup>
          </SelectRoot>
        </div>

        {/* Bid slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">
              Stawka za kliknięcie (CPC)
            </label>
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {formatPln(bid)}
            </span>
          </div>
          <SliderRoot
            min={0.2}
            max={1.5}
            step={0.01}
            value={bid}
            onValueChange={handleBidChange}
          >
            <SliderControl>
              <SliderTrack>
                <SliderIndicator />
              </SliderTrack>
              <SliderThumb />
            </SliderControl>
          </SliderRoot>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0,20 PLN</span>
            <span>1,50 PLN</span>
          </div>
        </div>

        {/* Budget input */}
        <div className="space-y-2">
          <label
            htmlFor="budget"
            className="text-sm font-medium text-foreground"
          >
            Budżet dzienny (PLN)
          </label>
          <div className="relative">
            <input
              id="budget"
              type="number"
              min={10}
              max={500}
              value={budgetInput}
              onChange={handleBudgetInput}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              aria-describedby={budgetError ? "budget-error" : undefined}
              aria-invalid={!!budgetError}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              PLN
            </span>
          </div>
          {budgetError ? (
            <p id="budget-error" className="text-xs text-destructive">
              {budgetError}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">Zakres: 10–500 PLN</p>
          )}
        </div>

        {/* Estimation */}
        <div className="rounded-xl bg-secondary border border-border px-6 py-5">
          <p className="text-sm text-muted-foreground mb-1">
            Szacowane kliknięcia/dzień
          </p>
          <p className="text-3xl font-bold text-foreground">
            ~{estimatedClicks.toLocaleString("pl-PL")}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Przy budżecie {formatPln(budget)} i stawce {formatPln(bid)}/klik
          </p>
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          size="lg"
          className="w-full rounded-full h-12 text-sm font-medium uppercase tracking-wide"
        >
          Dołącz do beta
        </Button>

        {!category && (
          <p className="text-center text-xs text-muted-foreground">
            Wybierz kategorię, żeby kontynuować
          </p>
        )}
      </div>
    </div>
  );
}
