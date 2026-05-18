# ADR-001: Architektura Sponsored Listings Fake Door

**Data:** 2026-05-18
**Status:** Zaakceptowany
**Kontekst:** Feature branch `feature/sponsored-listings-fake-door`

---

## Kontekst

Budujemy fake door prototype dla Promowanych Produktów (CPC dla merchantów). Prototype musi żyć w tej samej aplikacji Next.js co marketplace, ale bez żadnych powiązań nawigacyjnych z nim — dostęp wyłącznie przez bezpośredni URL z mailingu. Eventy muszą być gotowe do podpięcia pod realne narzędzie analityczne bez zmiany callsites.

---

## Decyzje

### 1. Izolacja layoutu przez route group `(shop)`

**Problem:** Root `layout.tsx` owijał wszystkie strony w `<Shell>` (header, footer, koszyk, wishlist). Merchant pages potrzebowały własnego, minimalnego layoutu.

**Decyzja:** Przeniesiono `<Shell>` z root layoutu do nowego `src/app/(shop)/layout.tsx`. Wszystkie istniejące strony marketplace zostały przeniesione do route group `(shop)/`. Root layout zawiera teraz tylko `<html>`, `<body>`, font i `globals.css`.

**Alternatywy odrzucone:**
- Warunkowe renderowanie Shell na podstawie pathname — kruchość, coupling, logika w root layout
- Osobna aplikacja Next.js — overhead deploymentu i duplikacja design system

**Konsekwencje:**
- Merchant pages mogą mieć dowolny layout bez wpływu na marketplace
- Dodanie kolejnych izolowanych feature flows wymaga tylko nowego route group
- Istniejące URL-e marketplace nie zmieniają się (route groups są transparentne dla routera)

---

### 2. Routing merchant pages bez linków z marketplace

**Problem:** PRD wymaga, żeby do merchant pages nie można było dojść z żadnej strony marketplace (header, footer, mega-menu, homepage, kolekcje, PDP).

**Decyzja:** Strony merchant (`/dla-sprzedawcow/promowane-produkty/*`) nie mają żadnych `<Link>` ani referencji w komponentach marketplace. Dostęp wyłącznie przez bezpośredni URL.

**Konsekwencje:**
- Brak ryzyka przypadkowego odkrycia przez kupujących
- Czysty pomiar: każde `landing_page_view` pochodzi z mailingu, nie z przypadkowego kliknięcia

---

### 3. Canonical event schema w `console.debug` jako docelowy kontrakt danych

**Problem:** Eventy analityczne są w fazie discovery emitowane do `console.debug`, ale schemat musi być gotowy do podpięcia pod Amplitude / Segment bez refaktoru callsites.

**Decyzja:** Jeden plik `src/lib/analytics.ts` eksportuje `trackEvent(event, payload)`. Wszystkie callsites używają tej funkcji — nigdy bezpośrednio `console.debug`. Format eventów (nazwa, pola, typy) jest docelowym kontraktem, nie roboczym mockiem.

```ts
// Podmiana na realne narzędzie = zmiana jednej linii w analytics.ts
export function trackEvent(event: string, payload: Record<string, unknown>) {
  console.debug("sponsored_listings_event", { event, userId, timestamp, payload });
  // → amplitude.track(...) lub analytics.track(...)
}
```

**Konsekwencje:**
- Zero refaktoru callsites przy przejściu na realne narzędzie
- Nazwy eventów i pola payloadu są od razu docelowe — dane zbierane w fazie discovery są kompatybilne z przyszłym MVP

---

### 4. Nowe UI primitives na `@base-ui/react`

**Problem:** Projekt potrzebował Slider i Select, których nie było w `src/components/ui/`. Projekt używa `@base-ui/react` (już w `package.json`) dla istniejącego `Button`.

**Decyzja:** Zbudowano `src/components/ui/slider.tsx` i `src/components/ui/select.tsx` na `@base-ui/react/slider` i `@base-ui/react/select`. Styl zgodny z istniejącym `button.tsx`: Tailwind utility classes, tokeny CSS z `globals.css`, bez nowych zależności.

**Alternatywy odrzucone:**
- Natywny `<input type="range">` — brak kontroli nad stylem thumb i track bez wielu CSS hacks
- Radix UI / shadcn — projekt nie używa Radix, `@base-ui/react` jest już zainstalowany i jest następcą Radix Primitives

**Konsekwencje:**
- Spójność z istniejącym systemem komponentów
- Slider i Select dostępne do re-użycia w kolejnych feature flow'ach

---

### 5. Estymacja kliknięć jako uproszczona formuła frontendowa

**Problem:** Konfigurator musi pokazywać live estymację kliknięć bez backendu.

**Decyzja:** `estimatedClicks = Math.floor(budget / bid * 0.7)` — obliczane w React state, aktualizowane przy każdej zmianie slidera lub budżetu.

**Uzasadnienie:** Wskaźnik `0.7` to współczynnik konwersji pokazany w spec feature. Jest to celowo uproszczona estymacja — jej rola to pokazanie mechanizmu, nie dokładna prognoza. Nie symulujemy realnej aukcji.

---

## Pliki zmienione / dodane

| Plik | Zmiana |
|------|--------|
| `src/app/layout.tsx` | Usunięto `<Shell>`, uproszczono do HTML/body/font |
| `src/app/(shop)/layout.tsx` | Nowy — Shell dla stron marketplace |
| `src/app/(shop)/*/` | Przeniesiono istniejące strony marketplace do route group |
| `src/app/dla-sprzedawcow/promowane-produkty/layout.tsx` | Nowy — minimalistyczny layout merchant |
| `src/app/dla-sprzedawcow/promowane-produkty/page.tsx` | Landing page |
| `src/app/dla-sprzedawcow/promowane-produkty/konfiguracja/page.tsx` | Konfigurator |
| `src/app/dla-sprzedawcow/promowane-produkty/potwierdzenie/page.tsx` | Potwierdzenie |
| `src/lib/analytics.ts` | Nowy — `trackEvent()` helper |
| `src/components/ui/slider.tsx` | Nowy — Slider primitive |
| `src/components/ui/select.tsx` | Nowy — Select primitive |
| `docs/prds/sponsored-listings-fake-door.md` | PRD feature |
