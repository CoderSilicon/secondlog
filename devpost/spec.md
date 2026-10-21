---
doc: spec
status: approved
---

# SecondLog — Technical Spec

## How This Works, In Plain Language
The whole app is one web page built with Next.js and styled with Tailwind. The page has two parts: a small form at the top to add a task (description, start time, end time), and a list of task rows below.

You type the description and the start and end times, hit add, and the task appears as a row in the list. You can edit a row's description or times, or delete it. Every change is saved into the browser's `localStorage` (a sticky note the browser keeps for this site). Nothing is sent to a server; the tasks are just kept in your browser and read back the next time you open the page.

There is no backend, no database, and no accounts, and no live timer — you enter the times yourself. The interesting logic — combining a date and a `HH:MM:SS` time into a real timestamp, validating the input, formatting back to the second — all lives in the page itself, in the browser.

Why this shape rather than something more elaborate: the PRD's kernel is precision and zero friction. A server, database, or auth system would add setup and failure modes without proving anything the dashboard doesn't already prove.

## The Core Journey Through the System
PRD ref: `prd.md > The Core Journey`.

1. User opens the page in their browser. The app reads `localStorage`; if no tasks exist, the list shows the empty-state placeholder.
2. User types a description and picks a start and end time in the add form.
3. On add, the page validates the input, converts the date + time into ISO timestamps, builds a task `{ id, description, startDate, endDate }`, prepends it to the list, and writes the updated list to `localStorage`.
4. User edits a row: the row switches to fields; saving updates the task (re-validating) and writes the list back to `localStorage`; canceling leaves it unchanged.
5. User deletes a row: the task is removed and the list written back to `localStorage`.
6. User refreshes the page: tasks are read back from `localStorage` and rendered, newest first, times formatted `HH:MM:SS`.

## Stack
- **Next.js (latest, App Router)** — learner's choice from onboarding. https://nextjs.org/docs
- **React** (bundled with Next.js) — the form and list are client-side interactive UI, so the main page will be a client component (`"use client"`).
- **TypeScript** — accepted at spec; Next.js scaffolds it by default. Rationale: catches timestamp-shape bugs at compile time while practicing logic building.
- **Tailwind CSS** — learner's choice. Dark theme utilities. https://tailwindcss.com
- No other runtime dependencies. No UI kit, no state library, no date library — `Date` and small helpers are enough for combining and formatting times to the second.

## Where It Runs and How Someone Tries It
- Runs locally in a browser: Node.js (v20+ recommended for latest Next.js) and `npm install` once.
- Start: `npm run dev` → open `http://localhost:3000`.
- Demo recording: local app is sufficient. Record adding a task with exact times, seeing the row `14:03:27 → 14:47:12`, editing it, deleting one, and refreshing to show persistence. Submission needs the video + public GitHub repo; deployment optional, revisit in `6-ship`.

## Look and Feel
Carried from `prd.md > Look and Feel` and `scope.md > Inspiration & Identity`:
- Dark theme, minimal, Notion-style calm — tasks as rows in a list, entered from a form above. Clinical precision: the exact times stand out.
- Single centered column, generous spacing, no clutter. Form is compact and quiet; list rows are dense and scannable with hover-revealed edit/delete controls.
- Tailwind dark palette (near-black background, high-contrast text, restrained accents). Typography: clean sans for descriptions, tabular-nums mono for the times.
- Copy is terse and factual: "No tasks yet", "Add task", "Save", "Delete" — no marketing voice.

## Components

### Page (`app/page.tsx`)
The single route. Renders the add form and the task list, and owns all client state. `"use client"` component.
PRD ref: `prd.md > Screens and Layout`.

### Add Task Form
Description input, start time input, end time input, and an add button. Validates the input; on submit builds a task with combined date+time ISO timestamps and prepends it to the list. Add disabled/no-op on empty description or missing/invalid times.
PRD ref: `prd.md > Features and Behavior > Adding a task`.

### Task List and Row
List of tasks, newest first. Each row: description + `start → end` formatted to the second, with edit and delete controls. In edit mode the row becomes fields (description, start, end) with save/cancel. Renders the empty-state placeholder when there are no tasks.
PRD ref: `prd.md > Features and Behavior > The task list`, `prd.md > Features and Behavior > Editing a task`, `prd.md > Features and Behavior > Deleting a task`.

### Storage helpers (lib)
Small pure functions: `loadEntries()`, `saveEntries(entries)` wrapping `localStorage` JSON read/write, `formatTime(iso)` for `HH:MM:SS`, and `combineDateAndTime(dateStr, timeStr)` to turn a date + `HH:MM:SS` into an ISO string. Pure functions keep the logic testable and are the natural place for the learner's logic-building practice.
PRD ref: `prd.md > States and Boundaries` (persistence).

## Data Model
One shape, held in `localStorage` under a single key (e.g., `secondlog.entries`):

```ts
type Entry = {
  id: string;          // e.g., crypto.randomUUID()
  title: string;       // short task name
  description: string; // optional longer detail
  startDate: string;   // ISO 8601, e.g., "2026-10-20T14:03:27.000Z"
  endDate: string;     // ISO 8601
};
```

The add form and the edit fields collect a date + an `HH:MM:SS` time for each side; `combineDateAndTime` turns each into an ISO string stored here.

- **Where it lives:** browser `localStorage` only; never sent anywhere.
- **How it updates:** in-memory React state is the source of truth while the page is open; every add, edit, and delete writes the full array back to `localStorage`. On mount, state is initialized from `localStorage`.
- **Coming back:** refresh or reopen → tasks load and render; because entry is manual, there is no running state to lose.

## File Structure
```
secondlog/
├── app/
│   ├── layout.tsx        # Root layout, dark theme wrapper, metadata
│   ├── page.tsx          # The single dashboard: add form + task list ("use client")
│   └── globals.css       # Tailwind directives, base dark styles
├── components/
│   ├── AddTaskForm.tsx   # Description + start/end time inputs + add button
│   └── TaskList.tsx      # Task rows + inline edit/delete + empty state
├── lib/
│   └── entries.ts        # loadEntries, saveEntries, formatTime, combineDateAndTime, Entry type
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
- **Empty description or missing/invalid time on add or edit** → add/save disabled or no-op; nothing is saved.
- **End time before start time** → treat as invalid input and block the save (a task can't end before it starts).

## What Was Simplified and Why
- **`localStorage` instead of a database/API** — persistence isn't the kernel; a file/DB would add servers and failure modes without proving the dashboard idea.
- **Manual `HH:MM:SS` entry, no date library/date picker** — combining and validating times is a good logic-building exercise and avoids dependencies.
- **Single page, no routing** — the PRD defines one surface; extra routes would be dead weight.
- **No bulk actions, sorting, or filters** — the PoC proves entry, edit, delete, and persistence; list management is later.

## Decisions and Open Issues
- **Learner choices:** Next.js latest + App Router, Tailwind, dark theme, TypeScript accepted at spec, `localStorage` persistence, local-only run for the demo, manual entry instead of a live timer, edit + delete included. All agreed in conversation (the pivot to a manual dashboard revised earlier decisions).
- **Implementation-derived (not learner decisions):** ISO strings in storage, `crypto.randomUUID()`, pure helpers in `lib/entries.ts` — reasonable defaults inside the agreed architecture; build may adjust details.
- **Useful unknown / learning moment:** the learner's goal is logic building. The richest logic lives in combining a date + `HH:MM:SS` into a timestamp, validating it (including end-after-start), and formatting it back to the second — `5-build` should surface that logic for the learner to reason about, not bury it.
- **Open (non-blocking):** time input form (typed `HH:MM:SS` vs. a `type="time"` picker) — pick one consistent approach during build.
- **Carried from `prd.md > Open Questions`:** time input format — build judgment within the dark, minimal character.
