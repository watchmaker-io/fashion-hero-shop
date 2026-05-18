# PRD: Sponsored Listings — Fake Door Prototype
**FashionHero | Discovery Phase | Luty 2026**

---

## 1. Problem

FashionHero (2.4M kupujących, 4200 merchantów) opiera się na jednym silniku przychodu — prowizji. Merchantom z rank GMV 100–500 brakuje narzędzi do walki o widoczność w rosnącym marketplace. FashionHero potrzebuje walidacji, czy model CPC (cost-per-click) na poziomie kategorii jest mechanizmem, który merchantom średniej półki zrozumieją i za który zapłacą — zanim Marek zainwestuje 4–6 tygodni w budowę silnika aukcyjnego.

---

## 2. Target User

**Merchant średniej półki** — sprzedawca z rank GMV 100–500, który chce rosnąć, ale nie ma leverage do negocjacji warunków prowizji z platformą. Przykład: Anna, właścicielka sklepu "Modne Sukienki", sprzedaje 80–120 sukienek miesięcznie.

---

## 3. Solution

Fake door: 4-ekranowy flow konfiguracji kampanii CPC dla merchantów, poprzedzony mailingiem z zaproszeniem. Prototype nie uruchamia żadnej realnej aukcji — zbiera intent i emituje eventy do `console.debug`. Walidujemy popyt przed budową.

**Flow:** Landing → Konfigurator → Potwierdzenie → (Post-signup survey — osobny zakres)

---

## 4. Routing i dostęp

Prototype żyje jako osobna gałąź stron w aplikacji Next.js — **bez żadnych linków z istniejących stron FashionHero** (header, footer, mega-menu, strona główna, kolekcje, PDP). Dostęp wyłącznie przez bezpośredni URL z mailingu.

| Ekran | Ścieżka |
|-------|---------|
| Landing | `/dla-sprzedawcow/promowane-produkty` |
| Konfigurator | `/dla-sprzedawcow/promowane-produkty/konfiguracja` |
| Potwierdzenie | `/dla-sprzedawcow/promowane-produkty/potwierdzenie` |

Strony **nie używają** komponentu `Shell` (brak headera, footera, koszyka, wishlisty). Mają własny minimalistyczny layout — logo FashionHero + ewentualne CTA powrotu, bez nawigacji marketplace.

---

## 5. Design System — użycie istniejących komponentów

Prototype korzysta z tych samych tokenów i prymitywów co reszta projektu — żadnych nowych klas globalnych ani inline styles.

### Tokeny (z `globals.css`)

| Token | Wartość | Użycie |
|-------|---------|--------|
| `--primary` / `bg-primary` | `#212121` | CTA buttons (default variant) |
| `--background` | `#ece9e2` | tło stron |
| `--card` | `#ffffff` | karty korzyści, panel konfiguratora |
| `--muted-foreground` | `#6b6b6b` | tekst pomocniczy |
| `--border` | `#cdcdcd` | obramowania inputów, kart |
| `--destructive` | `#e31919` | błędy walidacji |
| `--radius` (`0.375rem`) | — | border-radius przez `rounded-lg` / `rounded-xl` |
| `--font-sans` | Geist / system-ui | wszystkie fonty |

### Komponenty do użycia

| Komponent | Skąd | Zastosowanie |
|-----------|------|-------------|
| `Button` (default) | `@/components/ui/button` | CTA "Sprawdź jak to działa", "Dołącz do beta" |
| `Button` (outline) | `@/components/ui/button` | akcje drugorzędne, "Wróć" |
| Tailwind utility classes | `globals.css` + Tailwind v4 | layout, spacing, typografia |

### Nowe prymitywy UI (do zbudowania w ramach tego feature'a)

Jeśli projekt nie ma jeszcze poniższych komponentów z Radix/Base UI — należy je dodać do `src/components/ui/` zgodnie ze stylem istniejącego `button.tsx`:

| Komponent | Użycie |
|-----------|--------|
| `Slider` | suwak stawki CPC (0,20–1,50 PLN) |
| `Select` / `Dropdown` | wybór kategorii |
| `Input` | pole budżetu dziennego |

---

## 6. Functional Requirements

### 6.1 Ekran 1 — Landing Page (`/dla-sprzedawcow/promowane-produkty`)

| # | Requirement |
|---|-------------|
| L1 | Hero section: nagłówek + jednozdaniowy opis propozycji wartości |
| L2 | 3 benefit cards w układzie responsywnym (1 kolumna mobile / 3 desktop) |
| L3 | CTA przycisk: **"Sprawdź jak to działa"** → przejście do konfiguratora |
| L4 | Event `landing_page_view` wysyłany przy załadowaniu strony |

### 6.2 Ekran 2 — Konfigurator (`/dla-sprzedawcow/promowane-produkty/konfiguracja`)

| # | Requirement |
|---|-------------|
| K1 | Dropdown wyboru kategorii: **Sukienki, Buty, Torebki, Sportswear, Bielizna** |
| K2 | Slider stawki CPC: zakres **0,20–1,50 PLN**, default **0,45 PLN**, krok 0,01 PLN |
| K3 | Input budżetu dziennego: zakres **10–500 PLN** |
| K4 | Live estymacja: `floor(budżet / stawka * 0.7)` — aktualizacja przy każdej zmianie |
| K5 | Wyświetlanie: **"Szacowane kliknięcia/dzień: ~{N}"** |
| K6 | CTA przycisk: **"Dołącz do beta"** → przejście do potwierdzenia |
| K7 | Event `config_started` po pierwszej interakcji z konfiguratorem |
| K8 | Event `bid_changed` przy każdej zmianie slidera |
| K9 | Event `budget_set` przy każdej zmianie budżetu |

### 6.3 Ekran 3 — Potwierdzenie (`/dla-sprzedawcow/promowane-produkty/potwierdzenie`)

| # | Requirement |
|---|-------------|
| P1 | Komunikat: **"Damy znać w 2–3 tygodnie"** |
| P2 | Podsumowanie konfiguracji: kategoria, stawka CPC, budżet dzienny |
| P3 | Event `waitlist_signup` z pełnym payloadem konfiguracji |

---

## 7. Analytics — Schemat eventów

Eventy są docelowymi zdarzeniami analitycznymi wysyłanymi do `console.debug` w przeglądarce. Schemat jest ostateczny — nazwy eventów, pola i format payloadu nie są robocze, lecz docelowe kontrakty danych. W przyszłości zostaną podpięte pod realne narzędzie analityczne (np. Amplitude, Segment) przez podmianę jednej funkcji pomocniczej — bez zmiany callsites.

### Wymagany format

```ts
console.debug('<feature>_event', {
  event: '<event_name>',
  userId: string,       // ID merchanta (mock: 'test_merchant_001')
  timestamp: string,    // ISO 8601, np. '2026-02-15T14:23:11Z'
  payload: { ... }
})
```

### Tabela eventów

| Event | Kiedy | Payload |
|-------|-------|---------|
| `landing_page_view` | Załadowanie landing page | `{ source: string }` |
| `config_started` | Pierwsza interakcja z konfiguratorem | `{}` |
| `bid_changed` | Zmiana slidera stawki | `{ category: string, proposedBid: number, previousBid: number }` |
| `budget_set` | Zmiana pola budżetu | `{ dailyBudget: number }` |
| `waitlist_signup` | Klik "Dołącz do beta" | `{ category: string, bid: number, dailyBudget: number, estimatedClicks: number }` |

### Przykład poprawnego eventu

```ts
console.debug('sponsored_listings_event', {
  event: 'bid_changed',
  userId: 'test_merchant_001',
  timestamp: '2026-02-15T14:23:11Z',
  payload: {
    category: 'Sukienki',
    proposedBid: 0.60,
    previousBid: 0.45
  }
})
```

### Implementacja

Eventy wywoływać przez jedną funkcję pomocniczą w `src/lib/analytics.ts`:

```ts
export function trackEvent(event: string, payload: Record<string, unknown>) {
  console.debug('sponsored_listings_event', {
    event,
    userId: 'test_merchant_001',
    timestamp: new Date().toISOString(),
    payload,
  })
}
```

---

## 8. Non-Functional Requirements

| Constraint | Detail |
|------------|--------|
| Auth | Brak — prototype bez logowania |
| Backend / API | Brak — wyłącznie frontend mock |
| Nawigacja z marketplace | Brak linków z headera, footera, mega-menu, strony głównej, kolekcji, PDP |
| Płatności / billing | Nie |
| Email / SMS / push | Nie |
| Admin dashboard | Nie — `console.debug` jest jedynym "backoffice" |
| Copy | Wyłącznie polski UI (kod może być po angielsku) |
| Mock data | Polskie nazwy: Anna Kowalska, "Modne Sukienki" — nie generic placeholdery |

---

## 9. Success Metrics

| # | Metryka | Próg sukcesu | Źródło |
|---|---------|-------------|--------|
| 1 | CTR mailingu | ≥ 30% (≥ 120 / 400 merchantów) | event `landing_page_view` |
| 2 | Engagement w konfiguratorze | ≥ 20% odwiedzających ustawia bid > 0 | event `bid_changed` |
| 3 | Waitlist signup | ≥ 12 merchantów | event `waitlist_signup` |
| 4 | Mediana budżetu dziennego | > 30 PLN | payload `dailyBudget` w signupach |
| 5 | Qualitative "aha" | ≥ 3 konkretne use case'y | ankieta post-signup |

---

## 10. Decision Framework

### 🟢 GO — buduj pełną wersję
**Warunek:** ≥ 12 signupów **AND** mediana budżetu > 30 PLN/dzień **AND** ≥ 3 "aha" w ankiecie

**Następny krok:** Q2 2026 — MVP CPC engine (Marek, ~4–6 tyg.), pilot na 20 merchantach z waitlist

---

### 🟡 PIVOT — jest popyt, nie na CPC
**Warunek A:** 6–11 signupów (popyt wąski)  
**Warunek B:** ≥ 12 signupów, ale mediana budżetu < 30 PLN (brak zaufania do aukcji)

**Następny krok:** Marzec 2026 — second fake door: **flat-fee 200 PLN/mies** za promocję w kategorii

---

### 🔴 KILL
**Warunek:** < 6 signupów **AND/OR** < 10% CTR mailingu

**Następny krok:** Powrót do listy alternatywnych source'ów przychodu (subscription, listing fee, value-added services). Sponsored Listings off the table ≥ 12 miesięcy.

---

### Plan B: szara strefa CTR (10–19%)
Jeśli CTR = 32–80 merchantów: **przedłuż okno do 14 dni** przed decyzją.

Powód: top merchantów nie monitoruje maila codziennie; luty = fashion peak może zaniżyć baseline reakcji.

Po 14 dniach: < 12 signupów → KILL, ≥ 12 → GO/PIVOT wg mediany budżetu.

---

## 11. Test Setup

| Parametr | Wartość |
|----------|---------|
| Grupa testowa | 400 merchantów (rank GMV 100–500) |
| Kanał | Mailing z bezpośrednim linkiem do landing page |
| Okno testowe | 7 dni od wysyłki (Plan B: +7 dni) |
| Termin startu | Luty 2026 |

---

## 12. Out of Scope

- Realna aukcja CPC / ekspozycja w wynikach wyszukiwania
- Logika targetowania / keyword bidding (tylko kategoria + bid)
- Integracja z katalogiem produktów merchanta
- Mierzenie CTR promowanych pozycji (nic nie jest promowane)
- Conversion rate kupujących — to test merchant-side, nie buyer-side
- Revenue impact — fake door nie ma realnego revenue
- Ankieta post-signup (osobny zakres)

---

## 13. Przykładowy User Journey (happy path)

> Anna wchodzi na landing page przez link z mailingu → klika "Sprawdź jak to działa" → wybiera kategorię "Sukienki" → przesuwa slider z 0,45 na 0,60 PLN → ustawia budżet 80 PLN → widzi "Szacowane kliknięcia/dzień: ~93" → klika "Dołącz do beta" → ekran potwierdzenia "Damy znać w 2–3 tygodnie".
>
> W konsoli przeglądarki: 5 eventów w kolejności: `landing_page_view` → `config_started` → `bid_changed` → `budget_set` → `waitlist_signup`.

---

*Źródła: `project-config-fashionhero.md`, `feature-spec-sponsored-listings.md`, `success-criteria-sponsored-listings.md`*
