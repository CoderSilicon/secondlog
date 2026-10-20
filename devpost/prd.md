---
doc: prd
status: approved
---

# SecondLog — Product Requirements

A minimal, single-page task timer for someone who wants an exact record — what was done, down to the second — with zero setup. Source: `scope.md > The Unique Kernel`, `The Core Loop`, `POC Boundary`.

## The Core Journey
1. Someone opens the app. They see a single dark page: a task input field, a start button, a timer area, and a log of past entries below.
2. First use: the log is empty, showing a short placeholder ("No tasks yet").
3. They type what they're doing ("review PR #42") and hit start.
4. The timer area comes alive: elapsed time counting up, plus the exact start timestamp.
5. They hit stop. The finished entry lands at the top of the log: description, start time, end time — both shown to the second (e.g., `review PR #42 — 14:03:27 → 14:47:12`).
6. To log again, they type a new task and hit start — the loop repeats in seconds.
7. Success: a stack of second-precision entries accumulated with no setup, surviving a page refresh.

## Screens and Layout
One page, no navigation.
- **Top:** task description input + start/stop button.
- **Middle:** timer area — visible while a task runs (elapsed time counting up + start timestamp).
- **Below:** log of completed entries, newest first.

## Look and Feel
- Dark theme (learner's choice).
- Minimal, instant, clinical precision — "a stopwatch that happens to take notes." Timer weight/typography left to build-time judgment within this character; must not feel like a generic bloated app.
- Second-precision times displayed prominently in the log.

## Features and Behavior

### Logging a task
- User types a description and hits start; the timer begins immediately.
- While running: elapsed time counts up and the start timestamp is shown, same interface.
- User hits stop; entry is saved with exact start and end timestamps (to the second) and appears in the log.

### Starting a task while another is running
- Starting a new task automatically stops the running one; the finished entry is saved first, then the new one begins. Timestamps never overlap.

### The log
- Newest first. Each row: description + start → end, exact to the second.
- Empty state: short placeholder ("No tasks yet") before anything is logged.
- Entries persist across a page refresh (same browser).

## States and Boundaries
- **Empty state** — log shows placeholder; timer area idle; start disabled or no-op with empty description.
- **Running state** — input/start button behave as stop; timer counts up live.
- **After stop** — entry appears at top of log; interface returns to idle.
- **Persistence** — completed entries survive refresh, local to the browser. Nothing leaves the machine.
- **Single task at a time** — enforced by auto-stop; no concurrent entries.

## Product Decisions
- Dark theme — learner's choice; fits the precision/stopwatch identity.
- Sign-in is out of the PoC entirely — learner confirmed it "passes"; recorded as a later enhancement.
- Auto-stop on new start — prevents overlapping timestamps without extra UI.
- One page, everything visible — "instantaneous UI" without navigation.

## What We're Building
- Single dark-themed page: input + start/stop, live timer (elapsed + start timestamp), log newest-first with second-precision times.
- Auto-stop behavior for consecutive tasks.
- Empty-state placeholder.
- Local persistence of entries across refresh.

## Deferred From the POC
- **Sign-in / accounts** — explicitly optional then cut; would consume the build budget. Entries stay local to the browser.
- **Edit or delete entries** — not needed to prove the kernel.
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
- Timer visual weight (big/bold vs compact) — intentionally left to build within the dark, minimal character; not blocking.
