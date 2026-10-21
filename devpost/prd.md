---
doc: prd
status: approved
---

# SecondLog — Product Requirements

A minimal, single-screen task dashboard for someone who wants an exact record — what was done and exactly when — entered directly, down to the second. Source: `scope.md > The Unique Kernel`, `The Core Loop`, `POC Boundary`.

## The Core Journey
1. Someone opens the app. They see a single dark page: an add-task form at the top (description, start time, end time) and a list of task rows below.
2. First use: the list is empty, showing a short placeholder ("No tasks yet").
3. They type a task description, set the start time and end time, and add it.
4. The task appears as a row in the list showing its description and `start → end` times, to the second (e.g., `review PR #42 — 14:03:27 → 14:47:12`).
5. They add more tasks the same way.
6. They can edit a row's description or times, or delete a row.
7. Success: a clean list of second-precision task records, all in one place, surviving a page refresh.

## Screens and Layout
One page, no navigation.
- **Top:** add-task form — description input, start time field, end time field, and an add button.
- **Below:** the task list — rows with description + start → end, newest first, each with edit and delete controls.

## Look and Feel
- Dark theme (learner's choice).
- Notion-style: clean, calm, minimal — tasks as rows in a list, entered from a form above. Clinical precision: the exact times are what stand out. Must not feel like a generic bloated app.
- Second-precision times displayed prominently in the list.

## Features and Behavior

### Adding a task
- User enters a description and a start and end time, then adds it.
- New task appears as a row at the top of the list, times shown to the second.
- Empty description or missing/invalid times block the add (see States and Boundaries).

### Editing a task
- User can edit an existing row's description, start time, and end time.
- Changes save back to the list and persist.

### Deleting a task
- User can remove a row; it disappears from the list and does not come back after refresh.

### The task list
- Newest first. Each row: description + start → end, exact to the second.
- Empty state: short placeholder ("No tasks yet") before anything is added.
- Tasks persist across a page refresh (same browser).

## States and Boundaries
- **Empty state** — list shows placeholder; add form is ready.
- **Invalid add** — empty description or missing/invalid times: add is disabled or no-op; nothing is saved.
- **Editing state** — a row switches to editable fields; saving updates it, canceling leaves it unchanged.
- **Persistence** — tasks survive refresh, local to the browser. Nothing leaves the machine.

## Product Decisions
- Dark theme — learner's choice; fits the precise, minimal identity.
- Manual entry, not a live timer — learner's revision: a dashboard of tasks entered with their own times, not a stopwatch.
- Edit and delete included — learner reversed the earlier cut after the pivot; a manual dashboard needs correction and removal.
- One page, everything visible — no navigation.

## What We're Building
- Single dark dashboard: add-task form (description, start, end) + task list newest-first with second-precision times.
- Edit and delete rows.
- Empty-state placeholder and invalid-input guard.
- Local persistence across refresh.

## Deferred From the POC
- **Sign-in / accounts** — explicitly optional then cut; would consume the build budget. Tasks stay local to the browser.
- **Stats/aggregates** — totals per day/task; interesting, not proof-critical.

## Possible Later Enhancements
- Accounts with sync (make "my log" follow the user).
- Edit/delete entries; tags or categories.
- Daily/weekly totals; export to CSV.

## Non-Goals
- No projects, tags, clients, or any configuration — contradicts the minimal kernel.
- No multi-user or sharing.
- No mobile app — responsive web page is enough for the demo.

## Open Questions
- Time input format (typed `HH:MM:SS` vs. a time picker) — left to build within the minimal character; either satisfies exact-to-the-second.
