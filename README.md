<h1 align="center">🛡️ SapaGuard Web</h1>

<p align="center">
  <b>Track your money before Sapa tracks you.</b><br/>
  An offline-first, Naira-first budget tracker for young Nigerians, in the browser.
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white"/>
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white"/>
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss&logoColor=white"/>
  <img alt="IndexedDB" src="https://img.shields.io/badge/Storage-IndexedDB%20(Dexie)-10B981"/>
  <img alt="Tests" src="https://img.shields.io/badge/Tests-Vitest%20%2B%20Playwright-A3E635"/>
  <img alt="License" src="https://img.shields.io/badge/License-MIT-F43F5E"/>
</p>

<p align="center">
  <a href="https://YOUR_GITHUB_USERNAME.github.io/sapaguard-web/"><b>▶ Live demo</b></a> ·
  <a href="https://github.com/YOUR_GITHUB_USERNAME/sapaguard">📱 Mobile app (Flutter)</a>
</p>

<p align="center"><img src="docs/screenshots/dashboard-desktop.png" alt="SapaGuard dashboard: balance, Sapa Shield risk meter, spending donut and transaction list" width="760"/></p>

---

## Contents

1. [What it is](#what-it-is)
2. [Features](#features)
3. [Tech stack and why](#tech-stack-and-why)
4. [Getting started](#getting-started)
5. [Project structure](#project-structure)
6. [Architecture](#architecture)
7. [Key design decisions](#key-design-decisions)
8. [Data model](#data-model)
9. [Accessibility](#accessibility)
10. [Testing strategy](#testing-strategy)
11. [CI/CD and deployment](#cicd-and-deployment)
12. [Relationship to the mobile app](#relationship-to-the-mobile-app)
13. [Known limitations and roadmap](#known-limitations-and-roadmap)

---

## What it is

**Sapa** is Nigerian slang for being broke, usually at the end of the month after the salary has run out. SapaGuard helps you see it coming.

Generic budget apps don't fit how money moves for many young Nigerians:

- **Black Tax**: regular support to parents and siblings, which is expected rather than optional.
- **"Urgent 2k"**: small, frequent requests from friends and family that add up quietly.
- **Owambe and Asoebi**: parties and the matching outfits they require.
- **Japa Fund**: saving to relocate abroad, which should be tracked as saving, not as spending.

SapaGuard has categories for all of these and a **Sapa Shield** that compares how fast you're spending with how fast the month is passing.

This is the **web version** of the [SapaGuard Flutter app](https://github.com/YOUR_GITHUB_USERNAME/sapaguard). Both apps share the same rules (see [Relationship to the mobile app](#relationship-to-the-mobile-app)). Like the mobile app it is **private by design**: no accounts, no server and no analytics. Everything is stored in your browser.

## Features

| | |
|---|---|
| ₦ **Naira-first money** | Stored as whole kobo (integers) and shown as `₦15,500.00`. User input is parsed without ever going through floating point. |
| 🛡️ **Sapa Shield** | Risk level (Low / Medium / High) comparing budget used with month elapsed, plus a daily spending allowance ("~₦5.8K/day"). |
| 📊 **Sapa Meter bars** | Animated progress bars for the monthly budget (with a "today" marker) and for a separate **Urgent 2k & Black Tax cap**. |
| 🍩 **Spending donut** | Hand-built SVG chart with no chart library. Hover a segment or tab through the legend to inspect a category. |
| 🗓️ **Month switcher** | Browse earlier months. Past months show a final verdict rather than "days to go". |
| ✏️ **Add / edit / delete** | Validated form in an accessible modal. Deleting shows an **Undo** toast. On phones, tap a row to edit it. |
| 💾 **Offline-first** | All data lives in IndexedDB, survives reloads, and syncs across open tabs automatically. |
| 🌗 **Dark-first theme** | Obsidian and mint palette shared with the mobile app, a light mode, and no flash of the wrong theme on load. |
| 🎬 **Demo data** | First visit loads a realistic month. "Reset demo data" and "Erase everything" are in the footer. |

<p align="center">
  <img src="docs/screenshots/log-transaction.png" alt="The Log a transaction dialog on desktop" width="520"/>
  &nbsp;
  <img src="docs/screenshots/dashboard-mobile.png" alt="The dashboard on a phone" width="220"/>
</p>

## Tech stack and why

| Tool | Role | Why this one |
|---|---|---|
| **TypeScript 7** (strict) | Language | Catches mistakes at compile time. `strict` plus `noUncheckedIndexedAccess` means array and object lookups are treated as possibly `undefined`. |
| **React 19** | UI | Most widely used UI library. Hooks keep stateful logic in small, reusable functions. |
| **Vite 8** | Dev server and bundler | Starts instantly, hot-reloads on save, and produces an optimised static build. |
| **Tailwind CSS 4** | Styling | Design tokens (colours, font) are defined once in CSS (`@theme`) and used as classes, so no separate stylesheets to keep in sync. |
| **Dexie 4** | IndexedDB wrapper | IndexedDB's raw API is callback-based and verbose. Dexie adds promises, typed tables and **live queries**. |
| **Vitest** + **Testing Library** | Unit and integration tests | Shares Vite's config, so tests compile exactly like the app. Testing Library queries by role and label, the way users and screen readers find things. |
| **fake-indexeddb** | Test database | A spec-complete in-memory IndexedDB, so data-layer tests run real queries in Node. |
| **Playwright** | End-to-end tests | Drives real Chromium on a desktop and a phone-sized screen against the production build. |
| **Oxlint** | Linting | A Rust-based linter, much faster than ESLint, with React hook rules. |
| **GitHub Actions** | CI/CD | Lint, typecheck, test and build on every push. Deploys to GitHub Pages from `main`. |

What I chose **not** to add, and why:

- **No Redux, Zustand or React Query.** The database is the single source of truth and live queries push changes into React (see [decision 3](#3-the-database-is-the-state)). Adding a store would mean keeping two copies of the data in sync.
- **No chart library.** The donut is about 100 lines of SVG. A library such as Recharts would add roughly 100 KB to show one chart.
- **No form library.** The forms are small. Validation is plain functions that are easy to test (see [decision 6](#6-validation-as-pure-functions-returning-a-discriminated-union)).
- **No component library.** Native elements (`<dialog>`, `<select>`, `<input type="date">`) are accessible by default and keep the bundle small.

## Getting started

You need **Node.js 24 or newer** (`.nvmrc` pins Node 26 LTS). Check with `node -v`. On a Mac without Node, the simplest way to get it is the installer at [nodejs.org](https://nodejs.org).

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/sapaguard-web.git
cd sapaguard-web
npm install
npm run dev          # http://localhost:5173
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload. |
| `npm run build` | Typecheck, then build the production site into `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run Oxlint. |
| `npm run typecheck` | Run the TypeScript compiler without emitting files. |
| `npm test` | Run all unit and integration tests once. |
| `npm run test:watch` | Re-run tests on save. |
| `npm run test:coverage` | Tests plus a coverage report in `coverage/`. |
| `npm run test:e2e` | Build, serve and run Playwright end-to-end tests. Run `npx playwright install chromium` once first. |
| `npm run check` | Lint, typecheck and test in one go. Run it before you push. |

## Project structure

The layout is **feature-first**, matching the Flutter app: code is grouped by what it does for the user rather than by file type.

```
src/
├── main.tsx                 # Entry: seeds demo data, requests persistent storage, mounts <App/>
├── App.tsx                  # Page shell: owns UI state (month, open dialog, toast) and wires features together
├── index.css                # Tailwind import + design tokens (@theme) + base styles
│
├── domain/                  # Pure TypeScript business logic. No React, no database.
│   ├── money.ts             #   Kobo type, formatting, float-free input parsing
│   ├── categories.ts        #   Categories and payment sources (as const + derived types)
│   ├── transaction.ts       #   Transaction / NewTransaction types
│   ├── dates.ts             #   Month keys, month ranges, date-input helpers, day labels
│   ├── sapaShield.ts        #   The risk algorithm and its messages
│   └── summary.ts           #   Rolls a month of transactions into dashboard totals
│
├── data/                    # Persistence. The only code that touches IndexedDB.
│   ├── db.ts                #   Dexie schema (tables + indexes)
│   ├── repository.ts        #   All reads and writes: CRUD, budget inheritance, demo seeding
│   └── seed.ts              #   Demo month, dated relative to today
│
├── hooks/                   # React glue
│   ├── useMonthData.ts      #   Live queries: a month's transactions and budget
│   └── useTheme.ts          #   Dark/light theme persisted in localStorage
│
├── components/              # Generic, reusable UI (knows nothing about money)
│   ├── Card.tsx  Dialog.tsx  Field.tsx  ProgressBar.tsx  Toast.tsx  ErrorBoundary.tsx
│
├── features/
│   ├── dashboard/           # BalanceCard, SapaShield, SpendingDonut (+ donutGeometry), MonthSwitcher
│   ├── transactions/        # TransactionList, TransactionForm, transactionValidation
│   └── budget/              # BudgetForm, budgetValidation
│
└── test/setup.ts            # Test environment: jest-dom matchers, fake IndexedDB, <dialog> shim

e2e/smoke.spec.ts            # Playwright tests (desktop + mobile)
.github/workflows/           # ci.yml (checks) and deploy.yml (GitHub Pages)
```

Unit tests sit next to the file they test (`money.ts` → `money.test.ts`).

**Dependency rule:** `components` and `domain` never import from `features`, and `domain` imports nothing from React or `data`. Dependencies point inward only, so the core logic can be tested, or moved, on its own.

## Architecture

```mermaid
flowchart TD
  subgraph UI["UI (React)"]
    App["App.tsx<br/>month · dialog · toast state"]
    F["features/*<br/>dashboard · transactions · budget"]
    C["components/*<br/>Card · Dialog · Field · ProgressBar · Toast"]
  end
  H["hooks/useMonthData<br/>useLiveQuery"]
  D["domain/*<br/>pure functions: money · dates · summary · sapaShield"]
  R["data/repository.ts<br/>reads + writes"]
  DB[("IndexedDB<br/>'sapaguard' database<br/>(in the browser)")]

  App --> F --> C
  App -->|"derives totals & risk"| D
  F -->|"validation"| D
  App --> H -->|"read"| R
  F -. "events" .-> App
  App -->|"write"| R
  R --> DB
  DB -. "change notification" .-> H
```

### What happens when you add a transaction

1. **Click "+ Add transaction".** `App` sets `dialog = { kind: 'transaction' }`. The `<Dialog>` calls the native `showModal()` and focuses the Amount field.
2. **Type and submit.** `TransactionForm` holds raw strings in state. On submit it calls `validateTransactionForm(values)`, a **pure function** that returns either `{ ok: true, value }` or `{ ok: false, errors }`.
3. **If invalid**, errors show under each field (`aria-invalid` and `aria-describedby` are wired up) and focus moves to the first bad field. Nothing is saved.
4. **If valid**, `App.saveTransaction()` calls `repository.addTransaction()`. That adds a `crypto.randomUUID()` id and a `createdAt` time, then writes to IndexedDB.
5. **Nothing else needs to happen.** Dexie notices the write overlaps the range that `useLiveQuery` is watching (this month's `occurredAt` range), re-runs the query and hands React the new array.
6. React re-renders. `summarizeMonth()` and `assessSapaRisk()` recompute (memoised with `useMemo`), so the balance, Sapa Shield, donut and list all update together.
7. A toast confirms: *Logged "Bolt to Yaba"*.

There is no "refresh after save" code anywhere. Any write, from any component or even another browser tab, updates every view that depends on it.

## Key design decisions

These are the choices I'd expect to be asked about, with the reasoning behind each.

### 1. Money is stored as integer kobo

```ts
0.1 + 0.2              // 0.30000000000000004
10 + 20                // 30 (as kobo, exact)
```

JavaScript numbers are binary floating point, which can't represent most decimal fractions exactly. Adding many naira amounts as floats slowly builds up errors. So **every amount is an integer number of kobo** (₦1 = 100 kobo). We divide by 100 only when formatting for display (`formatNaira`). The `Kobo` type alias documents this everywhere it's used.

The same goes for user input. `parseNairaInput("0.29")` doesn't do `0.29 * 100`, which gives `28.999999999999996`. It splits the string at the decimal point with a regular expression and builds the integer `0 * 100 + 29 = 29`. It also rejects anything that isn't exactly representable (`Number.isSafeInteger`).

### 2. Offline-first with IndexedDB, not localStorage

| | localStorage | IndexedDB |
|---|---|---|
| API | Synchronous: blocks the main thread | Asynchronous |
| Size | About 5 MB | Hundreds of MB or more |
| Data | Strings only (`JSON.stringify` everything) | Structured objects |
| Queries | None: load everything and filter | **Indexes**: "transactions where `occurredAt` is in December" |
| Transactions | No | Yes: atomic multi-step writes |

The month view queries the `occurredAt` index with a **half-open range** `[start of month, start of next month)`. That never misses the last millisecond of a month and never double-counts midnight.

Browsers may clear "best-effort" storage when the disk is low, so `main.tsx` calls `navigator.storage.persist()` to ask for durable storage. localStorage is still used for one thing: the theme. The theme has to be read synchronously in a `<script>` before React loads (see [decision 9](#9-theming-without-a-flash)).

### 3. The database *is* the state

`useLiveQuery(() => listTransactionsForMonth(month), [month])` subscribes a component to a query. Dexie records which tables and key ranges the query read and re-runs it when a write touches them. That's why the app needs no global store. `App` holds only **UI state**: which month is shown, which dialog is open, and the current toast. **Domain data** lives in IndexedDB. Derived numbers such as totals and risk are computed from it with pure functions, never stored. Avoiding stored copies means a whole class of "the list and the total disagree" bugs can't happen.

### 4. Pure domain layer, kept separate from React

Everything in `src/domain/` is plain TypeScript functions over plain data, with no hooks, DOM or database. As a result:

- the important rules (money parsing, risk levels, monthly totals) have fast, exhaustive unit tests (about 50 tests that run in under a second);
- the logic matches the Flutter app line for line and could be shared, or rewritten in Rust/WebAssembly, without touching the UI;
- components stay small and mostly concerned with layout.

### 5. The Sapa Shield algorithm

```
elapsed   = today's day / days in month           e.g. 13 / 31 = 0.42
used      = budget spent / monthly budget         e.g. ₦140,300 / ₦250,000 = 0.56

used ≥ 1                     → HIGH    ("Sapa don land")
used > elapsed + 0.15        → HIGH    (more than 15 points ahead of the calendar)
used > elapsed               → MEDIUM  (ahead of the calendar)
otherwise                    → LOW     (on or behind pace)

per-day allowance = floor(remaining / days left including today)
```

In the demo month, 56% of the budget is used by 13 December, when 42% of the month has passed. That's 14 points ahead, so **Medium**: *"Omo, chill on the dispatch riders."*

Details worth knowing:

- **Savings don't count as spending.** A Japa Fund top-up lowers your balance but not your budget, because the money was moved, not spent (`summarizeMonth`).
- **Floor, not round**, for the daily allowance, so following it exactly can never take you over budget.
- **Ratios are guarded** (`safeRatio`): a ₦0 budget doesn't divide by zero, and huge overspends are capped at 150% so the bars stay sane.
- **Past months** are judged as of their last day. **Future months** are judged as of day 1 (`referenceDate`).
- One deliberate change from the first Flutter version: using 100% or more of the budget is always **High**, even on the last day of the month.

### 6. Validation as pure functions returning a discriminated union

```ts
type ValidationResult =
  | { ok: true;  value: NewTransaction }
  | { ok: false; errors: Partial<Record<keyof TransactionFormValues, string>> }
```

The form keeps **raw strings**, exactly what's in the inputs. Typed values exist only after validation succeeds. Because of the union, TypeScript won't let the caller read `value` without first checking `ok`. All errors are reported at once, per field, and the rules are tested without rendering anything.

### 7. Budgets carry forward, with string-sortable month keys

Budgets are stored per month under keys like `'2026-12'`. Because the month is zero-padded, **string order is the same as date order** (`'2025-12' < '2026-02' < '2026-10'`). So "the most recent budget before this month" is a single index query:

```ts
db.budgets.where('month').below('2026-12').last()
```

A month uses its own budget, otherwise the last one set before it, otherwise the default. The UI says which ("Carried over from your last budget").

### 8. A hand-built SVG donut

Each segment is the **same circle** drawn with a dash pattern:

- `stroke-dasharray = "<segment length> <circumference>"` draws one dash as long as the category's share of the ring;
- `stroke-dashoffset = -<sum of previous lengths>` slides it round to start where the previous segment ended;
- the group is rotated −90° so the first segment starts at 12 o'clock.

The geometry lives in `donutGeometry.ts` and is separate from rendering. The legend is a list of real `<button>`s, so keyboard users can explore the chart too.

### 9. Theming without a flash

Tailwind's `dark:` variant is tied to a `.dark` class on `<html>`. React loads after the first paint, so a light-mode user would briefly see the dark theme. A tiny inline `<script>` in `index.html` reads the saved theme from localStorage and sets the class **before** the page is painted. After that, `useTheme` keeps the class and storage in sync.

### 10. TypeScript without `enum`

The project compiles with `erasableSyntaxOnly`: only TypeScript syntax that can simply be deleted to get JavaScript is allowed. `enum` produces runtime code, so it's out. Categories use the modern pattern instead:

```ts
export const CATEGORIES = { transport: { label: 'Transport / Bolt & Fuel', group: 'everyday', … }, … }
  as const satisfies Record<string, CategoryMeta>
export type CategoryId = keyof typeof CATEGORIES   // 'transport' | 'data' | …
```

`as const` keeps the literal types, `satisfies` checks the shape without widening it, and the union type is derived from the data, so it can't drift out of sync.

### 11. Dates in local time, stored as epoch milliseconds

- `occurredAt` is a number (milliseconds since 1970). That's cheap to index, compare and sort, and has no time-zone ambiguity in storage.
- "This month" is computed in the **user's local time zone**, because that's the month they live in.
- Dates picked in `<input type="date">` are saved at **local noon**, so a daylight-saving shift can't push them into the previous or next day.
- `fromDateInputValue('2026-02-31')` returns `null` instead of silently rolling over to 3 March as `new Date` would.
- Editing a transaction without changing its date keeps its original time of day.

### 12. Seeding demo data safely

On first visit `ensureDemoData()` writes a demo month **inside one IndexedDB transaction** that first checks a `demoSeededAt` flag. That makes check-then-write atomic: React StrictMode (which deliberately runs effects twice in development) or two open tabs can't seed twice. There's a test for exactly that. It uses a flag rather than "is the table empty?", so a user who deletes everything doesn't get the demo back.

## Data model

```ts
interface Transaction {
  id: string              // crypto.randomUUID()
  title: string
  amountKobo: number      // integer, always > 0; direction comes from isIncome
  isIncome: boolean
  categoryId: CategoryId  // 'transport' | 'data' | 'chow' | 'bills' | 'family' | 'urgent2k' | 'owambe' | 'gifts' | 'japa' | 'income'
  source: PaymentSource   // 'bankTransfer' | 'cash' | 'card' | 'ussd'
  occurredAt: number      // epoch ms (indexed)
  note?: string
  createdAt: number       // epoch ms
}

interface BudgetRow { month: string /* 'YYYY-MM' */; totalKobo: number; blackTaxCapKobo: number }
interface SettingRow { key: string; value: string }
```

IndexedDB schema (`src/data/db.ts`), version 1:

| Table | Primary key | Indexes | Used for |
|---|---|---|---|
| `transactions` | `id` | `occurredAt`, `categoryId` | Month range queries |
| `budgets` | `month` | (primary key) | Exact month, and "latest before" |
| `settings` | `key` | | `demoSeededAt` flag |

Schema changes are added as `db.version(2).stores(...).upgrade(...)`. Version 1 is never edited, so existing users' data migrates.

| Category group | Categories | Counts against budget? | Counts against Black Tax cap? |
|---|---|---|---|
| Everyday | Transport, Data & Airtime, Chow, Bills / NEPA | ✅ | |
| Black Tax & Urgent 2k | Family Support, Urgent 2k, Asoebi / Owambe, Gifts | ✅ | ✅ |
| Savings | Japa Fund | ❌ (money moved, not spent) | |
| Income | Salary & Income | n/a | |

## Accessibility

- **Native `<dialog>` with `showModal()`**: focus moves into the dialog and is trapped there, Esc closes it, the page behind becomes inert, and focus returns to the button that opened it. No focus-trap library needed.
- **Every input has a `<label>`**. Errors are linked with `aria-describedby` and flagged with `aria-invalid`. On a failed submit, focus jumps to the first invalid field.
- **Progress bars** use `role="progressbar"` with `aria-valuenow` and a readable `aria-valuetext` such as "₦67K / ₦60K".
- **The donut chart** has `role="img"` and a text summary ("Spending by category: Family Support 25%, …"), and the legend works from the keyboard.
- **Toasts** use a persistent `role="status"` live region, so screen readers announce them.
- **Icon-only buttons** have specific labels such as `Delete "Bolt to Yaba"`, not just "Delete".
- Amounts announce whether they're income or an expense (screen-reader-only text), not just a colour.
- Clear `:focus-visible` outlines, `prefers-reduced-motion` respected on animations, and `inputMode="decimal"` brings up the number pad on phones.

## Testing strategy

```
          ┌──────────────┐
          │  E2E (10)    │  Playwright · real Chromium · desktop + Pixel 7
          ├──────────────┤
          │ Integration  │  Whole <App/> in jsdom + fake IndexedDB (7)
          ├──────────────┤
          │    Unit      │  domain/, validation, repository (69)
          └──────────────┘
```

| Layer | What it proves | Example |
|---|---|---|
| **Unit: domain** | The rules are right, including edge cases | `parseNairaInput('0.29') === 29`, leap years, DST-safe dates, every risk boundary, ₦0 budget |
| **Unit: repository** | Queries and indexes behave against a real IndexedDB implementation | Month ranges exclude neighbouring months; budget inheritance ignores *later* months; concurrent seeding writes once |
| **Integration: App** | Features work together the way a user experiences them | Add → list and balance update; invalid submit shows errors and saves nothing; delete → Undo restores; shrinking the budget raises the alarm |
| **E2E: Playwright** | It works in a real browser, on desktop and mobile | Data survives a reload; dialog focus and Esc; theme persists; **nothing is wider than a phone screen** |

Current coverage is about **89% of statements** (`npm run test:coverage`).

Integration tests find elements **by role and accessible name** (`getByRole('button', { name: 'Undo' })`), not by CSS classes. That checks the accessibility too, and the tests don't break when the styling changes. `App` accepts an optional `today` prop so date-dependent tests are deterministic.

The E2E suite has already caught real bugs during development: a dialog autofocus race on mobile, and a CSS grid item (`min-width: auto`) that made the page wider than a phone screen. The last test exists to stop that coming back.

## CI/CD and deployment

**`ci.yml`** runs on every push and pull request:

1. `npm ci`: exact install from the lockfile
2. Lint → typecheck → unit and integration tests with coverage → production build
3. A separate job installs Chromium and runs the Playwright suite, uploading the HTML report if anything fails

**`deploy.yml`** builds and publishes to **GitHub Pages** on every push to `main`. Pages serves the site under `/<repo-name>/`, so the build sets `BASE_PATH` and `vite.config.ts` uses it as Vite's `base`.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The output is a static site (HTML, JS, CSS and fonts) with no backend, so it can also be hosted on Netlify, Vercel or Cloudflare Pages without changes. The production bundle is about 110 KB of JavaScript gzipped. Fonts are self-hosted through Fontsource, so the page makes no requests to Google and nothing leaves the device.

## Relationship to the mobile app

| Concept | Flutter app (`sapaguard`) | Web app (this repo) |
|---|---|---|
| Language | Dart | TypeScript |
| UI | Flutter widgets | React components + Tailwind |
| State | Riverpod (planned) | Live queries on IndexedDB |
| Storage | Drift / SQLite on device | Dexie / IndexedDB in browser |
| Money | `int` kobo | `number` kobo (integers only) |
| Categories | Dart `enum SapaCategory` | `as const` object + derived union type |
| Sapa Shield | `SapaRiskMeter` widget | `assessSapaRisk()` pure function + `SapaShield` component |
| Charts | `fl_chart` | Hand-written SVG |
| Tests | `flutter test` | Vitest + Testing Library + Playwright |

Same palette (`#0D0F12` obsidian, `#10B981` mint, `#A3E635` lime, `#F43F5E` coral), same font (Plus Jakarta Sans), same demo month, same thresholds.

## Known limitations and roadmap

Limitations, deliberately accepted for now:

- **Data is per browser.** Clearing site data, or switching browsers or devices, starts fresh. There is no sync, because that would need a server, which conflicts with "no accounts".
- **Not an installable PWA yet.** It works offline once loaded, but there's no service worker to load it offline from a cold start.
- **"Today" is fixed when the page loads.** A tab left open past midnight keeps yesterday's date until it's refreshed.
- English and Naira only.

Next steps:

- [ ] **PWA**: service worker and web app manifest, so it's installable and fully offline
- [ ] **Export and import** to CSV or JSON, giving users a backup and a way to move between devices without a server
- [ ] **Sapa Audit Report**: a printable monthly statement (the mobile app's PDF feature)
- [ ] **Recurring transactions** (rent, subscriptions, monthly family support)
- [ ] **Optional end-to-end-encrypted sync**, so the server only ever stores ciphertext
- [ ] **Rust → WebAssembly** for the domain layer, so one implementation of the money and risk rules is shared by web and mobile

## License

[MIT](LICENSE) © 2026 Toyyibat Abdulkareem
