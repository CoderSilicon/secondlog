---
doc: checklist
status: approved
---

# Build Checklist

Build mode: fast

## Slices

- [ ] **1. You can type a task and watch a live timer run**
  Becomes usable: A running Next.js app on a dark page where you type a task and hit start; the timer counts up and shows the exact start timestamp. Nothing is saved yet.
  Why now: The live timer is the unique kernel (`scope.md > The Unique Kernel`), so it lands first — scaffold, input, start control, and the ticking clock all prove the core idea end to end.
  PRD ref: `prd.md > The Core Journey` (steps 1-4), `prd.md > Screens and Layout`
  Spec ref: `spec.md > Components` (Page, Task Input + Start/Stop control, Timer Display), `spec.md > File Structure`, `spec.md > Look and Feel`
  Build: Scaffold the project per the spec's file structure (Next.js latest App Router + TypeScript + Tailwind, dark theme), add the task input + start control and the timer display that counts elapsed time up and shows the start timestamp while running.
  Verify (mechanical): Run `npm run dev` and confirm it starts with no errors; load `http://localhost:3000`, type a description, click start, and confirm the elapsed counter increments and the start timestamp is shown.
  Learner check: Open the app, type a task, hit start, and watch the counter — does the dark, minimal page feel like the stopwatch you pictured?
  Commit: `Add dark page with task input and live timer`

- [ ] **2. Stopping saves an entry to the log**
  Becomes usable: Hit stop and the finished entry — description + exact `start → end` — appears at the top of the log, newest first. Empty state shows a placeholder before anything is logged.
  Why now: This closes the core loop (`scope.md > The Core Loop`); the precision payoff only exists once stop produces a visible, second-precision entry.
  PRD ref: `prd.md > The Core Journey` (step 5), `prd.md > Features and Behavior > The log`, `prd.md > States and Boundaries` (empty state, after stop)
  Spec ref: `spec.md > Components` (Entry Log, Storage helpers), `spec.md > Data Model`
  Build: Add the entry log component rendering newest-first with `HH:MM:SS` formatting, the empty-state placeholder, and the stop handler that builds `{ id, description, startDate, endDate }` and prepends it to in-memory state. Use the `formatTime` helper from `lib/entries.ts`.
  Verify (mechanical): Load the app, start and stop a task, and confirm an entry renders at the top with description and both timestamps to the second; reload with no saved state and confirm the empty-state placeholder shows.
  Learner check: Start and stop a couple of tasks and check the log — are the exact start and end times shown the way you wanted?
  Commit: `Stop adds a dated entry to the log`

- [ ] **3. Starting a new task auto-stops the running one**
  Becomes usable: While a task runs, starting another stops the first (saving it) and begins the new one — timestamps never overlap.
  Why now: This is the one non-obvious behavior in the loop (`prd.md > Features and Behavior > Starting a task while another is running`); getting the state transition right now keeps the log honest before persistence locks it in.
  PRD ref: `prd.md > Features and Behavior > Starting a task while another is running`, `prd.md > States and Boundaries` (single task at a time)
  Spec ref: `spec.md > The Core Journey Through the System` (step 4)
  Build: Make start, when a task is already running, first finalize the running entry (with its real end time) into the log and then start the new one; keep the start/stop button labels consistent with the state.
  Verify (mechanical): Start task A, let it run, then start task B; confirm A appears in the log with a real end time and B is now running, with no overlapping ranges.
  Learner check: Start one task, then start another without stopping — did the first one land in the log and the second take over?
  Commit: `Auto-stop the previous task when a new one starts`

- [ ] **4. Entries survive a refresh**
  Becomes usable: Entries are still in the log after reloading or reopening the page, because they're saved in the browser.
  Why now: Persistence is the last piece the PRD promises (`prd.md > States and Boundaries` — persistence); it's low-risk and leaves the PoC complete.
  PRD ref: `prd.md > States and Boundaries` (persistence)
  Spec ref: `spec.md > Data Model`, `spec.md > Components` (Storage helpers), `spec.md > Important Failure Modes`
  Build: Add `loadEntries`/`saveEntries` in `lib/entries.ts` wrapping `localStorage` under the `secondlog.entries` key; initialize state from storage on mount, write the full array on every stop, and treat a read failure as an empty list rather than crashing.
  Verify (mechanical): Add two entries, reload the page, and confirm both are re-rendered newest-first from `localStorage`; confirm a blocked/failed read falls back to the empty state without an error.
  Learner check: Add an entry, refresh the page, and confirm your entry is still there.
  Commit: `Persist entries to localStorage`

## Hands-on Checkpoints

<!-- Plan early feedback where it can shape the remaining build and a final review.
     Add an integrated core-journey checkpoint only if it offers distinct value.
     A single-slice build may cover early feedback and final review in one session;
     record that here rather than inventing separate passes or extra slices.
     At each planned checkpoint, the learner tries the app and gives feedback.
     Check a box only after the learner reports back and issues are resolved. -->

- [ ] Early usable behavior explored — after slice 2 (core loop closes: start, stop, entry visible)
- [ ] Final kick-the-tires exploration and feedback completed

## Final Review

<!-- Add agreed revision tasks as unchecked boxes here. Track findings and verification
     briefly so a fresh session can resume. No changes needed is a valid recorded result.
     Complete the box below only after all agreed revisions are verified, committed,
     retried by the learner, and they explicitly confirm readiness. -->

- [ ] Final review complete — feedback resolved and learner confirms ready to ship

## Code Tour and App Map

<!-- This heading is retained for routing compatibility. After final revisions,
     both modes get one 3–5 minute learning wrap-up, shorter if practice already happened.
     Guided code route by default for newcomers; a focused alternative for familiar
     plan-first users. Never require both. Record actual evidence, not claimed mastery.
     Keep personal reflection in the ignored profile, not this public record.
     Honor completed older code tours/maps; don't reopen them for new fields. -->

- [ ] Learning activity complete — guided route, focused alternative, prior practice connected, or brief recap
- [ ] Optional edit and transfer reflection addressed — offered/declined/already covered/not applicable as appropriate
- [ ] `devpost/app-map.html` generated from finished code, checked, and shown, including a project-grounded practice to reuse

Activity and evidence: [what actually happened; real document/test/code references; unfinished work if interrupted]
Route and stops: [actual paths and symbols; guided stops completed, or reference-only route]
Edit outcome: [tried/kept/reverted/declined/not applicable; verification if changed]
Reflection: [offered/answered/declined/already covered — personal answer belongs only in the ignored profile]
Activity mode: [live app and editor, explicit static fallback, focused alternative, prior practice, or recap]

## Revisions

<!-- Leave this section empty when you write the checklist — no placeholder bullet.
     `5-build` appends a bullet here when implementation contradicts an assumption
     in the plan, in the form:

       - [What changed] — [what the build discovered that made the original plan wrong].

     One bullet per revision, no dates. This is how plan adaptation gets recorded,
     and it replaces any separate log. -->
