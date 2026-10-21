---
doc: checklist
status: approved
---

# Build Checklist

Build mode: fast

## Slices

- [x] **1. You can add a task and it appears as a row**
  Becomes usable: A running Next.js dashboard on a dark page with an add-task form (description, start time, end time); submitting adds the task and it appears as a row showing description + `start → end` to the second. Nothing persists yet.
  Why now: Proves the whole path end to end on the first slice — scaffold, form, task state, row render — so every later slice has somewhere to land. The dashboard entry is the unique kernel (`scope.md > The Unique Kernel`).
  PRD ref: `prd.md > The Core Journey` (steps 1-4), `prd.md > Screens and Layout`, `prd.md > Features and Behavior > Adding a task`
  Spec ref: `spec.md > Components` (Page, Add Task Form, Task List and Row, Storage helpers), `spec.md > File Structure`, `spec.md > Look and Feel`
  Build: Scaffold the project per the spec's file structure (Next.js latest App Router + TypeScript + Tailwind, dark theme), add the add-task form and the task list rendering newest-first with `HH:MM:SS` formatting, combining date+time into ISO via `combineDateAndTime`. Empty state placeholder. No persistence yet.
  Verify (mechanical): Run `npm run dev` and confirm it starts with no errors; load `http://localhost:3000`, add a task with a description and start/end times, and confirm it renders as a row with both times to the second; reload with no state and confirm the empty-state placeholder shows.
  Learner check: Open the dashboard, add a task with its description and times, and check the row — does the list feel like the Notion-style dashboard you pictured?
  Commit: `Add dashboard with add-task form and task list`

- [x] **2. You can edit and delete tasks**
  Becomes usable: Click a row to edit its description or times (save/cancel), or delete it — the list updates immediately.
  Why now: The PRD now includes edit and delete (`prd.md > Features and Behavior > Editing a task`, `Deleting a task`); a manual dashboard needs correction and removal, so this lands before persistence.
  PRD ref: `prd.md > Features and Behavior > Editing a task`, `prd.md > Features and Behavior > Deleting a task`, `prd.md > States and Boundaries` (editing state, invalid add)
  Spec ref: `spec.md > Components` (Task List and Row), `spec.md > Important Failure Modes`
  Build: Make each row switch to editable fields (description, start, end) with save/cancel, and add a delete control; validate on save (empty description, invalid times, end before start) and keep the list order stable.
  Verify (mechanical): Add a task, edit its description and times and confirm the row updates; delete a row and confirm it disappears; try saving an end time earlier than the start and confirm it is rejected.
  Learner check: Edit one task's times and delete another — did both behave the way you expected?
  Commit: `Add inline edit and delete for tasks`

- [x] **3. Tasks survive a refresh**
  Becomes usable: Tasks are still in the list after reloading or reopening the page, because they're saved in the browser.
  Why now: Persistence is the last piece the PRD promises (`prd.md > States and Boundaries` — persistence); it's low-risk and leaves the PoC complete.
  PRD ref: `prd.md > States and Boundaries` (persistence)
  Spec ref: `spec.md > Data Model`, `spec.md > Components` (Storage helpers), `spec.md > Important Failure Modes`
  Build: Add `loadEntries`/`saveEntries` in `lib/entries.ts` wrapping `localStorage` under the `secondlog.entries` key; initialize state from storage on mount, write the full array on every add, edit, and delete, and treat a read failure as an empty list rather than crashing.
  Verify (mechanical): Add two tasks, reload the page, and confirm both are re-rendered newest-first from `localStorage`; confirm a blocked/failed read falls back to the empty state without an error.
  Learner check: Add a task, refresh the page, and confirm your task is still there.
  Commit: `Persist tasks to localStorage`

## Hands-on Checkpoints

<!-- Plan early feedback where it can shape the remaining build and a final review.
     Add an integrated core-journey checkpoint only if it offers distinct value.
     A single-slice build may cover early feedback and final review in one session;
     record that here rather than inventing separate passes or extra slices.
     At each planned checkpoint, the learner tries the app and gives feedback.
     Check a box only after the learner reports back and issues are resolved. -->

- [x] Early usable behavior explored — after slice 2 (core loop closes: start, stop, entry visible)
- [x] Final kick-the-tires exploration and feedback completed

## Final Review

<!-- Add agreed revision tasks as unchecked boxes here. Track findings and verification
     briefly so a fresh session can resume. No changes needed is a valid recorded result.
     Complete the box below only after all agreed revisions are verified, committed,
     retried by the learner, and they explicitly confirm readiness. -->

- [x] Start/end get their own date + time, entered with selectable native pickers (`type="date"`, `type="time" step="1"`) instead of typed `HH:MM:SS`; cross-midnight ranges now supported. Verified: `tsc` clean, `next build` passes, pickers present in served HTML, cross-midnight validation returns valid. Commit `Use date/time pickers for start and end`.
- [x] Distinguish the editing row from read-only rows without over-styling; make the task list scrollable with a thin, distinct scrollbar rather than a hidden or heavy one. Verified: `tsc`/`lint`/`build` clean, `scrollbar-thin` utility emitted, dev server renders. Commits `Make edit-row UI distinct...`, `Subtle edit-row styling...`, `Show thin distinct scrollbar...`.
- [x] Add per-row duration, running total, and JSON/CSV export, then rework per feedback (remove duration/total that cluttered the layout; replace two export links with one Export menu placed beside the title, away from the list header). Verified: `tsc`/`lint`/`build` clean, helper logic tested (duration/total/CSV quoting), dev server renders with no hydration/snapshot errors. Commits `Add per-row duration...`, `Remove per-row duration and running total...`, `Replace export links with a single Export menu beside the title`.
- [x] Final review complete — feedback resolved and learner confirms ready to ship

## Code Tour and App Map

<!-- This heading is retained for routing compatibility. After final revisions,
     both modes get one 3–5 minute learning wrap-up, shorter if practice already happened.
     Guided code route by default for newcomers; a focused alternative for familiar
     plan-first users. Never require both. Record actual evidence, not claimed mastery.
     Keep personal reflection in the ignored profile, not this public record.
     Honor completed older code tours/maps; don't reopen them for new fields. -->

- [x] Learning activity complete — guided route, focused alternative, prior practice connected, or brief recap
- [x] Optional edit and transfer reflection addressed — offered/declined/already covered/not applicable as appropriate
- [x] `devpost/app-map.html` generated from finished code, checked, and shown, including a project-grounded practice to reuse

Activity and evidence: Focused alternative (learner is an experienced plan-first dev, so a redundant guided tour was skipped). Anchored on the real `useSyncExternalStore` snapshot-loop bug (`The result of getSnapshot should be cached to avoid an infinite loop` in `app/page.tsx`) — the fix and its Node-script check of the snapshot invariant (stable reference when unchanged, new reference only on change). Connected it to two more verification moments in this build: `toCsv` escaping checked against commas/quotes/newlines, and `isValidRange`/`combineDateAndTime` checked against cross-midnight ranges (`app/lib/entries.ts`).
Route and stops: Reference route recorded non-interactively — `AddTaskForm.tsx → handleSubmit` → `page.tsx → handleAdd/getSnapshot` → `lib/entries.ts → loadEntries/saveEntries` → `TaskList.tsx` row render / `EditableRow`. All paths and symbols verified present in source.
Edit outcome: Not applicable — no hands-on edit performed (focused alternative; learner already exercised these paths while testing the app).
Reflection: Offered — optional transfer question ("what would you do differently next time you start with an agent?"); learner did not write an answer this session.
Activity mode: Focused alternative, with an evidence-based recap and the app map.
Map: `devpost/app-map.html`, generated from post-revision code at commit `29673b7`, all referenced paths/symbols verified against source.

## Revisions

<!-- Leave this section empty when you write the checklist — no placeholder bullet.
     `5-build` appends a bullet here when implementation contradicts an assumption
     in the plan, in the form:

       - [What changed] — [what the build discovered that made the original plan wrong].

     One bullet per revision, no dates. This is how plan adaptation gets recorded,
     and it replaces any separate log. -->

    - Next.js 16 refuses to prerender a `new Date()` call during render in a client component (`todayDateStr()` as the date field's initial state broke `next build`). The build discovered it via the production build's prerender error; fixed by defaulting the date inside a `useEffect` instead of during render.
    - Added per-row duration, a running total of the tasks currently shown, and JSON/CSV export — post-slice value additions requested by the learner during the build. These sit inside the kernel (they only derive from the logged start/end times, no new data). No planning document contradicted the timeout; `prd.md` and `spec.md` updated to include them.
