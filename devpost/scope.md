---
doc: scope
status: approved
---

# SecondLog (working name)

A minimal task dashboard: enter any task with its description and the exact time it started and ended, down to the second — all in one place.

## The Unique Kernel
A minimal, no-fuss dashboard to record any task with its exact start and end time. A single screen where tasks live as rows — description plus precise times — with nothing to configure and nothing hidden.

## Who It's For
Someone who wants an exact, no-fuss record of what they did and when — precise enough to name the seconds — entered directly on one screen, without the overhead of a full time-tracking system.

## The Core Loop
Open the dashboard → add a task (description + its start and end times) → it appears as a row in the list → review, edit, or remove rows as needed. They come back because it's the fastest way to keep an exact task record visible in one place.

## Inspiration & Identity
Notion-style: a clean, calm workspace where tasks are rows in a list, entered from a form at the top. Minimal and clinical precision — the exactness of the times is what stands out, not chrome.

## Why This Matters to the Learner
Wants a tool that is "specific, minimal and exact without needing to think much of tasks" — an exercise in building something deliberately small and fast, and in practicing logic building and working with AI.

## What "Working" Looks Like
Someone opens the dashboard, enters "review PR #42" with a start and end time, and it appears as a row showing "review PR #42 — 14:03:27 → 14:47:12", exact to the second. They add a few more the same way. The "oh, that's cool" beat: a clean list of second-precision task records accumulated in one place with zero setup, each editable or removable.

## The POC Boundary
- One dashboard page: an add-task form on top + a list of task rows below
- Each task: description, start time, end time — entered manually
- Times displayed to the second
- Edit and delete rows
- Tasks persist (survive a page refresh)
- Instant, responsive UI (Next.js App Router + Tailwind), dark theme

## Later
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
