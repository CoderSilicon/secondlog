---
doc: spec
status: approved
---

# SecondLog — Technical Spec

## How This Works, In Plain Language
The whole app is one web page built with Next.js and styled with Tailwind. The page has three parts: a field to type what you're doing, a start/stop button with a live timer, and a log of finished entries below.

When you type a task and hit start, the page records the current time as the start timestamp and begins counting elapsed seconds on screen. Hit stop, and it records the end time. Both timestamps are saved — along with your description — into the browser's `localStorage` (a sticky note the browser keeps for this site). Nothing is sent to a server; the entries are just kept in your browser and read back the next time you open the page.

There is no backend, no database, and no accounts. The interesting logic — start/stop, auto-stopping the previous task, formatting times to the second — all lives in the page itself, in the browser.

Why this shape rather than something more elaborate: the PRD's kernel is precision and zero friction. A server, database, or auth system would add setup and failure modes without proving anything the timer doesn't already prove.

## The Core Journey Through the System
PRD ref: `prd.md > The Core Journey`.

1. User opens the page in their browser. The app reads `localStorage`; if no entries exist, the log shows the empty-state placeholder.
2. User types "review PR #42" and hits start. The page stores the description in memory and captures `startDate = new Date()`. A `setInterval` updates the elapsed counter every ~250ms.
3. User hits stop. The page captures `endDate = new Date()`, builds an entry `{ id, description, startDate, endDate }`, prepends it to the entries list, and writes the updated list to `localStorage`. The timer resets to idle.
4. User types a new task and hits start while another is running (or hits start with a new description): the running task is stopped first — its entry is saved with its real end time — then the new one starts. Timestamps never overlap.
5. User refreshes the page: entries are read back from `localStorage` and rendered, newest first, times formatted `HH:MM:SS`.

## Stack
- **Next.js (latest, App Router)** — learner's choice from onboarding. https://nextjs.org/docs
- **React** (bundled with Next.js) — the timer and log are client-side interactive UI, so the main page will be a client component (`"use client"`).
- **TypeScript** — accepted at spec; Next.js scaffolds it by default. Rationale: catches timestamp-shape bugs at compile time while practicing logic building.
- **Tailwind CSS** — learner's choice. Dark theme utilities. https://tailwindcss.com
- No other runtime dependencies. No UI kit, no state library, no date library — `Date` and `Intl` (or manual padding) are enough for second formatting.

## Where It Runs and How Someone Tries It
- Runs locally in a browser: Node.js (v20+ recommended for latest Next.js) and `npm install` once.
- Start: `npm run dev` → open `http://localhost:3000`.
- Demo recording: local app is sufficient. Record typing a task, watching the live counter, stopping, seeing the exact `14:03:27 → 14:47:12` entry, and refreshing to show persistence. Submission needs the video + public GitHub repo; deployment optional, revisit in `6-ship`.

## Look and Feel
Carried from `prd.md > Look and Feel` and `scope.md > Inspiration & Identity`:
- Dark theme, minimal, clinical precision — "a stopwatch that happens to take notes."
- Single centered column, generous spacing, no clutter. Timer number prominent while running; log rows dense and scannable.
- Tailwind dark palette (e.g., near-black background, high-contrast text, one restrained accent for the running state). Typography: clean system or default Next.js font stack; timer digits optionally tabular-nums for stability.
- Copy is terse and factual: "No tasks yet", start/stop labels — no marketing voice.

## Components

### Page (`app/page.tsx`)
The single route. Renders the three sections and owns all client state. `"use client"` component.
PRD ref: `prd.md > Screens and Layout`.

### Task Input + Start/Stop control
Text field for the description and one primary button. Button reads "Start" when idle, "Stop" while running. Start is a no-op (or disabled) when the description is empty. While running, the field can stay editable — the entry uses the description as it was when started (or at stop; fixed during build, consistent behavior). Serves `prd.md > Logging a task` and `Starting a task while another is running`.

### Timer Display
Shows elapsed time counting up (`HH:MM:SS`) and the start timestamp while a task runs; idle/empty otherwise.
PRD ref: `prd.md > Logging a task`.

### Entry Log
List of completed entries, newest first. Each row: description + `start → end` formatted to the second. Renders the empty-state placeholder when there are no entries.
PRD ref: `prd.md > The log`.

### Storage helpers (lib)
Small pure functions: `loadEntries()`, `saveEntries(entries)` wrapping `localStorage` JSON read/write, and `formatTime(date)` for `HH:MM:SS`. Pure functions keep the logic testable and are the natural place for the learner's logic-building practice.
PRD ref: `prd.md > States and Boundaries` (persistence).

## Data Model
One shape, held in `localStorage` under a single key (e.g., `secondlog.entries`):

```ts
type Entry = {
  id: string;          // e.g., crypto.randomUUID()
  description: string;
  startDate: string;   // ISO 8601, e.g., "2026-10-20T14:03:27.000Z"
  endDate: string;     // ISO 8601
};
```

- **Where it lives:** browser `localStorage` only; never sent anywhere.
- **How it updates:** in-memory React state is the source of truth while the page is open; every stop writes the full array back to `localStorage`. On mount, state is initialized from `localStorage`.
- **Coming back:** refresh or reopen → entries load and render; timer is always idle on load (a running task does not survive refresh — acceptable for the PoC, logged under Simplified).

## File Structure
```
secondlog/
├── app/
│   ├── layout.tsx        # Root layout, dark theme wrapper, metadata
│   ├── page.tsx          # The single page: input, timer, log ("use client")
│   └── globals.css       # Tailwind directives, base dark styles
├── components/
│   ├── TimerDisplay.tsx  # Elapsed counter + start timestamp
│   └── EntryLog.tsx      # List of entries + empty state
├── lib/
│   └── entries.ts        # loadEntries, saveEntries, formatTime, Entry type
├── devpost/              # Devpost learning workspace (planning docs)
├── package.json
├── tsconfig.json
├── next.config.ts
└── tailwind config (v4 CSS-first or config file, per scaffold)
```

## External Services and Dependencies
None beyond npm packages scaffolded by `create-next-app` (next, react, react-dom, typescript, tailwindcss). No APIs, no databases, no keys, no accounts.

## Important Failure Modes
- **`localStorage` unavailable or full** (private browsing edge cases) → app still runs in-memory for the session; on load failure, treat as empty list rather than crashing.
- **Empty description on start** → button disabled/no-op; nothing starts, nothing is saved.
- **Refresh mid-task** → running timer is lost (not persisted); completed entries are unaffected. Acceptable PoC tradeoff, shown in Simplified.

## What Was Simplified and Why
- **`localStorage` instead of a database/API** — persistence isn't the kernel; a file/DB would add servers and failure modes without proving the timer idea.
- **No running-task recovery across refresh** — persisting a "currently running" task adds edge cases (stale timers, clock skew) that distract from the core loop.
- **Single page, no routing** — the PRD defines one surface; extra routes would be dead weight.
- **Formatting via plain functions, no date library** — `HH:MM:SS` from two `Date`s is a good logic-building exercise and avoids a dependency.

## Decisions and Open Issues
- **Learner choices:** Next.js latest + App Router, Tailwind, dark theme, TypeScript accepted at spec, `localStorage` persistence, local-only run for the demo. All agreed in conversation.
- **Implementation-derived (not learner decisions):** ISO strings in storage, `crypto.randomUUID()`, pure helpers in `lib/entries.ts`, `setInterval` tick rate — reasonable defaults inside the agreed architecture; build may adjust details.
- **Useful unknown / learning moment:** the learner's goal is logic building. The richest logic lives in the start/stop/auto-stop state transitions and second-precision formatting — `5-build` should surface that logic for the learner to reason about, not bury it.
- **Open (non-blocking):** exact behavior of the description field while a task runs (edit allowed vs locked) — pick one consistent behavior during build; PRD doesn't constrain it.
- **Carried from `prd.md > Open Questions`:** timer visual weight — build judgment within the dark, minimal character.
