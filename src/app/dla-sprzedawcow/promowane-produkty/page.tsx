"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TrendingUp, Eye, BarChart3 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";

const BENEFITS = [
  {
    icon: Eye,
    title: "Twoje produkty na górze",
    description:
      "Promowane oferty wyświetlają się na pierwszych miejscach wyników wyszukiwania i stron kategorii — zanim kupujący zobaczy konkurencję.",
  },
  {
    icon: TrendingUp,
    title: "Płacisz tylko za kliknięcia",
    description:
      "Model CPC oznacza, że koszt ponosisz wyłącznie wtedy, gdy ktoś naprawdę wejdzie na Twoją ofertę. Zero opłat za samo wyświetlenie.",
  },
  {
    icon: BarChart3,
    title: "Pełna kontrola budżetu",
    description:
      "Ustalasz dzienny limit wydatków i stawkę za kliknięcie. W każdej chwili możesz zmienić parametry lub wstrzymać kampanię.",
  },
];

export default function LandingPage() {
  useEffect(() => {
    trackEvent("landing_page_view", { source: "email_invite" });
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-6 py-16 md:py-24">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto mb-20">
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4">
          Nowość dla sprzedawców
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight mb-6">
          Promowane produkty — dotrzyj do kupujących jako pierwszy
        </h1>
        <p className="text-lg text-muted-foreground mb-10">
          Wyprzedź konkurencję w wynikach wyszukiwania FashionHero. Ustal
          własną stawkę i budżet — płacisz tylko za realne kliknięcia.
        </p>
        <Link
          href="/dla-sprzedawcow/promowane-produkty/konfiguracja"
          className={cn(buttonVariants({ size: "lg" }), "rounded-full px-8 h-12 text-sm font-medium uppercase tracking-wide")}
        >
          Sprawdź jak to działa
        </Link>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BENEFITS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="bg-card rounded-xl border border-border p-8"
          >
            <div className="inline-flex items-center justify-center size-12 rounded-lg bg-muted mb-5">
              <Icon className="size-6 text-foreground" />
            </div>
            <h2 className="text-base font-bold text-foreground mb-3">{title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-16">
        <Link
          href="/dla-sprzedawcow/promowane-produkty/konfiguracja"
          className={cn(buttonVariants({ size: "lg" }), "rounded-full px-8 h-12 text-sm font-medium uppercase tracking-wide")}
        >
          Sprawdź jak to działa
        </Link>
        <p className="mt-4 text-xs text-muted-foreground">
          Bezpłatny dostęp w fazie beta · Bez zobowiązań
        </p>
      </div>
    </div>
  );
}
