---
doc: scope
status: approved
---

# SecondLog (working name)

A minimal task timer: type what you're doing, hit start, hit stop — the app records exactly when it started and ended, down to the second.

## The Unique Kernel
Friction-free precision. One input field and a start/stop control; no projects, tags, clients, or configuration to think about. The payoff is the exact record: what was done, between which precise seconds.

## Who It's For
Someone who wants an exact, no-fuss record of how they spent their time — precise enough to name the seconds — and doesn't want the overhead of a full time-tracking system. They open it, name the task, and go.

## The Core Loop
Open the app → type a short task description → hit start → work → hit stop → the finished entry (description + exact start and end timestamps) appears in a running log. Repeat. They come back because it's the fastest way to get an exact record without thinking about the tool.

## Inspiration & Identity
Minimal, instant, clinical precision. The interface should feel like a stopwatch that happens to take notes — nothing between the user and the running timer.

## Why This Matters to the Learner
Wants a tool that is "specific, minimal and exact without needing to think much of tasks" — an exercise in building something deliberately small and fast, and in practicing logic building and working with AI.

## What "Working" Looks Like
Someone opens the app, types "review PR #42", hits start — the timer visibly runs. They hit stop. The entry lands in a list showing "review PR #42 — 14:03:27 → 14:47:12", exact to the second. Starting another task takes a couple of seconds. The "oh, that's cool" beat: seeing the exact second-precision timestamps stack up in the log with zero setup.

## The POC Boundary
- One page: timer input + start/stop + log of past entries
- Task description (text)
- Automatic start/end timestamps, displayed to the second
- Entries persist (survive a page refresh)
- Instant, responsive UI (Next.js App Router + Tailwind)

## Later
- Editing or deleting entries
- Tags, projects, or categories
- Stats/aggregates (totals per day, per task type)
- Accounts / multi-user
- Export (CSV, etc.)
- Deployment

## Explicitly Cut
- **Configuration of any kind** — projects, clients, tags: directly contradicts the minimal kernel
- **Accounts/auth** — single-user local proof of concept; auth would eat the whole budget
- **Stats and reporting** — interesting later, not needed to prove the core loop
- **Mobile app** — web app only; a responsive page covers the demo
