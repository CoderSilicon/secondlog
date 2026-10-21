# SecondLog

**A minimal, local-first log of what you did and exactly when — to the second.**

SecondLog is a single-screen task dashboard. You add a task with its start and end time, and it appears as a row in a calm, dark list you can edit, delete, and export. There is no timer to start, no account to create, and no data leaving your machine.

## What it does

- **Log a task** — a title, an optional description, and a start and end date + time, precise to the second.
- **Read the list** — every entry on one page, newest first, times shown in tabular monospace.
- **Fix mistakes** — edit any row inline (or cancel), delete a row.
- **Keep it** — entries persist in the browser's `localStorage` and survive a refresh.
- **Take it out** — export everything as JSON or CSV from the Export menu.

Deliberately not included: no accounts, no projects/tags/clients, no live stopwatch, no charts or reports, no server. A log that stays exact is a log that stays small.

## Running it

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The server is bound to the loopback address, so it is reachable from this machine only.

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

`localStorage` is per-origin, and `http://127.0.0.1:3000` and `http://localhost:3000` are different origins — stay on one URL, or the log will look empty on the other. Use **Export → JSON** to move entries across.

## How it works

The whole app is one client-rendered page. The interesting logic lives in `app/lib/entries.ts`:

- `combineDateAndTime(dateStr, timeStr)` turns a `YYYY-MM-DD` date plus an `HH:MM:SS` time into an ISO timestamp, and rejects values that don't round-trip (e.g. `2026-02-30`).
- `isValidRange(startIso, endIso)` enforces that an entry can't end before it starts — crossing midnight is fine, since the end has its own date.
- `formatTime(iso)` / `dateFromIso(iso)` format a stored ISO string back for display and for the edit form.
- `toCsv(entries)` renders the list as CSV, quoting any cell that contains a comma, quote, or newline.

Entries are stored as `{ id, title, description, startDate, endDate }` under the single `localStorage` key `secondlog.entries`. `page.tsx` holds them in React state and writes the full array back to storage on every add, edit, and delete; a read failure is treated as an empty list rather than an error. Nothing is sent anywhere — there is no backend.

## Security and privacy

The app is local by construction, and that is enforced rather than promised:

- **No network at runtime.** There is no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or beacon anywhere in `app/`; fonts are self-hosted at build time.
- **Loopback only.** The server binds `127.0.0.1`, so it is not reachable from the network.
- **Your entries never reach the server.** They live in `localStorage` and are read back by the browser.
- **No accounts, cookies, analytics, or third-party scripts**, and a CSP of `default-src 'self'` would block them if one were added.
- Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and the CSP) are set in `next.config.ts`.

[`SECURITY.md`](SECURITY.md) covers the guarantees, what they do *not* protect against, and how to verify them. [`docs/architecture.md`](docs/architecture.md) covers the component map, the data flow, and the trust boundary.

## Project structure

```
app/
├── layout.tsx              # Root layout, fonts, dark theme, metadata
├── page.tsx                # The single dashboard: form + list (client component)
├── globals.css             # Tailwind base styles
├── lib/entries.ts          # Entry type, validation, formatting, CSV, storage helpers
└── components/
    ├── AddTaskForm.tsx     # Title, description, start/end date + time, "Log task"
    ├── TaskList.tsx        # Rows, inline edit, delete, empty state
    ├── ExportMenu.tsx      # JSON / CSV export
    └── icons.tsx           # Inline SVG icons
docs/architecture.md        # How the app is put together and why it cannot phone home
devpost/                    # Planning documents: scope, PRD, spec, build checklist, app map
```

Built with [Next.js](https://nextjs.org) (App Router), [React](https://react.dev), TypeScript, and [Tailwind CSS](https://tailwindcss.com).

## Planning documents

The `devpost/` folder keeps the project's planning trail — the scope, PRD, technical spec, build checklist, and a generated app map. It stays in the repository because it shows how the app was designed, and it helps anyone picking the project up later.

## License

[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — © 2026 CoderSilicon.

You are free to share and adapt this project for **non-commercial** purposes, as long as you give appropriate credit. Commercial use is not permitted. The full terms are in [LICENSE](LICENSE).

GitHub only auto-detects a fixed set of licences, and CC BY-NC is not one of them, so this repository shows no licence badge in the sidebar — the terms live in `LICENSE` and here.
