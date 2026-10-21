# Architecture

SecondLog is a statically prerendered single page. All state lives in the browser. There is no API, no database, no account system, and no third-party code at runtime.

The security consequences of this shape are described in [`../SECURITY.md`](../SECURITY.md).

## The one-paragraph version

Next.js prerenders a single page at build time and serves it. That page hydrates into a React client component that owns the whole UI and the whole state. When you log a task, the entry is validated in the browser, written to `localStorage`, and read back on the next load. The server never sees an entry, because the browser never sends one.

## Component map

| File | Role |
| --- | --- |
| `app/layout.tsx` | Root layout: fonts, dark theme, page metadata |
| `app/page.tsx` | The single dashboard. Owns the entries, wires add/update/delete to storage, renders the form, the list, and the export menu |
| `app/components/AddTaskForm.tsx` | Collects title, description, and the start/end date + time; validates on submit |
| `app/components/TaskList.tsx` | Renders the rows, the inline edit state, the empty state |
| `app/components/ExportMenu.tsx` | JSON and CSV export, built in the browser with `Blob` and `URL.createObjectURL` |
| `app/lib/entries.ts` | The `Entry` type and the pure logic: parse, validate, format, CSV, storage read/write |
| `next.config.ts` | Build configuration and the security response headers |

## Data flow

1. The form holds its own field state in React.
2. On submit, `combineDateAndTime(date, time)` turns a `YYYY-MM-DD` date plus an `HH:MM:SS` time into an ISO timestamp, rejecting values that do not round-trip (an invalid `2026-02-30` never becomes a Date). `isValidRange` rejects an end before its start. Cross-midnight ranges are valid because the end carries its own date.
3. A valid entry `{ id, title, description, startDate, endDate }` is built.
4. `saveEntries` serialises the whole array to `localStorage["secondlog.entries"]`.
5. `useSyncExternalStore` in `app/page.tsx:45` re-reads the raw string, and the list re-renders.

Nothing in that chain is asynchronous, and nothing in it leaves the page.

## Trust boundaries

There is exactly one: the browser.

- The Next.js server prerenders HTML and serves static assets. It has no database, no session store, and no request handler for application data.
- There are no route handlers (`app/api/**`), no server actions, no middleware, and no proxy.
- The server never receives an entry. A refresh re-reads entries from `localStorage`, not from the server.

## Why it cannot phone home

- No network API appears anywhere in `app/`: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or `navigator.sendBeacon`. The only browser persistence call is `localStorage` (`app/lib/entries.ts:95`, `:107`, `:116`).
- No third-party scripts, no analytics, no tag manager, no embedded frames.
- Fonts come from `next/font/google`, which downloads them **at build time** and self-hosts the `.woff2` files under the app's own origin. At runtime the page requests nothing from Google's servers.
- The CSP sets `default-src 'self'` and `connect-src 'self'`, so even an injected script could not reach another origin.
- The dev and production servers bind to `127.0.0.1` (see the `dev` and `start` scripts in `package.json`), so the app is not reachable from the network.
- The Next.js CLI can send anonymous telemetry. That is the build tool, not the app: `npx next telemetry disable`.

## Storage

```json
{
  "id": "9c1f...-...",
  "title": "Review PR #42",
  "description": "",
  "startDate": "2026-10-22T14:03:27.000Z",
  "endDate": "2026-10-22T14:47:12.000Z"
}
```

The array lives under the single key `secondlog.entries`. `loadEntries` returns an empty list if the key is missing, if the JSON is malformed, or if `localStorage` throws (private browsing, quota) — the app keeps working from memory for that session rather than crashing.

`localStorage` is per-origin, and `http://127.0.0.1:3000` and `http://localhost:3000` are different origins. Pick one URL and stay on it, or the log will look empty on the other. Use **Export → JSON** to move entries between them.

## Failure modes

| Situation | Behaviour |
| --- | --- |
| `localStorage` unavailable or full | The write is swallowed; the session continues in memory |
| Stored JSON malformed | Treated as an empty list |
| Empty title, or an unparseable date/time | The form shows an inline error and nothing is saved |
| End before start | Rejected by `isValidRange` |
| Cross-midnight range | Valid: the end has its own date |

## If you extend it

- **Sync or accounts** would add the first network path in the project, and the "nothing leaves your machine" property would stop being true by default. Make it opt-in and say so loudly in the README.
- **A live timer** would need a running interval and a "currently running" state, which the current model deliberately does not have: every entry is a completed, dated record.
- **Statistics** can be derived from the stored timestamps alone, with no new data and no new permissions.
