# SecondLog

**Log what you did and exactly when — to the second. It stays with you.**

SecondLog is a private, offline activity log for your own machine. You add a task with its start and end time, and it appears as a row in a calm, dark list you can edit, delete, and export. There is no timer to start, no account to create — and nothing ever leaves your computer. No cloud, no sync, no localhost server, not even a web page: just a native desktop app and one JSON file that belongs to you.

## What it does

- **Quick capture in the title field** — type one line like `wrote spec 9:15-10:40` or `email Sam yesterday 14:00-14:20` and the date/time fields are filled from it. Add a description in `${...}`, e.g. `wrote spec ${drafted the API section} 9:15-10:40`. Add `today`, `yesterday`, or a `YYYY-MM-DD` date; ranges crossing midnight roll over to the next day. Without a time range, the title, description, and date/time fields behave exactly as before.
- **Log an entry** — a title, an optional description, and a start and end date + time, precise to the second.
- **Read the log** — every entry on one page, newest first, with dates and 12-hour times (AM/PM) in monospace, plus each entry's duration.
- **Fix mistakes** — edit any row inline (or cancel), delete a row.
- **Keep it** — entries persist in `%LOCALAPPDATA%\SecondLog\entries.json`, a plain file on your disk that survives restarts.
- **Take it out** — export everything as JSON or CSV from the Export menu, to wherever you choose.

Deliberately not included: no accounts, no cloud, no sync, no projects/tags/clients, no live stopwatch, no charts or reports, no server, no web UI. A log that stays exact is a log that stays small — and a log that stays yours is a log that stays private.

## Running it

Requires the .NET 10 SDK (or newer).

```bash
dotnet run
```

Or build and run the executable:

```bash
dotnet build -c Release
dotnet bin/Release/net10.0/SecondLog.dll
# or publish a self-contained exe:
dotnet publish -c Release -r win-x64 --self-contained
```

Entries live in `%LOCALAPPDATA%\SecondLog\entries.json` — one JSON file, the only thing the app ever writes. Use **Export → JSON** to move entries to another machine.

## How it works

The whole app is one window. The interesting logic lives in `Services/EntryLogic.cs`:

- `CombineDateAndTime(dateStr, timeStr)` turns a `YYYY-MM-DD` date plus an `HH:MM:SS` time into an ISO timestamp, and rejects values that don't round-trip (e.g. `2026-02-30`).
- `ParseQuickEntry(input)` pulls a title, an optional `${...}` description, an optional relative or ISO date, and a clock range (`9:15-10:40`, `9am-9:15am`, `14:00 to 14:20`) out of one line, returning a validated start/end pair. The add form runs it only when the title contains a clock range; otherwise `ParseTitleShortcut` just lifts `${...}` into the description.
- `IsValidRange(startIso, endIso)` enforces that an entry can't end before it starts — crossing midnight is fine, since the end has its own date.
- `FormatTime12(iso)` / `FormatDateShort(iso)` render the start and end in the list; `DateFromIso(iso)` and `TimeFromIso(iso)` feed the edit form.
- `ToCsv(entries)` renders the list as CSV, quoting any cell that contains a comma, quote, or newline.

`EntryStore` reads and writes the whole array as pretty-printed JSON under `%LOCALAPPDATA%\SecondLog\entries.json`; a read failure is treated as an empty list rather than an error, and write failures are swallowed so the session continues in memory. `MainViewModel` holds the entries and writes the full array back on every add, edit, and delete.

## Security and privacy

The app is private by construction — not by policy, by architecture:

- **No network at runtime.** The app code contains no `HttpClient`, `WebRequest`, `Socket`, or any other network API. There is nothing to send data with.
- **No server at all.** Unlike a localhost web app, this process opens no ports and listens on no address — there is no `127.0.0.1:3000` to squat on.
- **No web view.** The UI is rendered natively by Avalonia; no browser engine, no HTML, no JavaScript.
- **Your entries never leave the machine.** They live in one JSON file under your user profile, written and read by the app itself.
- **No accounts, cookies, analytics, telemetry, or third-party code at runtime.** NuGet packages are only used at build time.

[`SECURITY.md`](SECURITY.md) covers the guarantees, what they do *not* protect against, and how to verify them. [`ARCHITECTURE.md`](ARCHITECTURE.md) covers the component map, the data flow, and the trust boundary.

## Project structure

```
├── Program.cs               # App entry point (Avalonia builder)
├── App.axaml(.cs)           # Application: dark Fluent theme
├── SecondLog.slnx           # Solution: app + tests
├── Models/Entry.cs          # Entry record
├── Services/
│   ├── EntryLogic.cs        # Parse, validate, format, CSV — pure logic
│   └── EntryStore.cs        # JSON file persistence
├── ViewModels/
│   ├── MainViewModel.cs     # Add form, list, export commands
│   ├── EntryItemViewModel.cs# Row display + inline edit state
│   └── TitleSegment.cs      # ${...} title segments
├── Views/MainWindow.axaml(.cs)  # The single window (custom chrome, DateOffsetConverter)
├── tests/SecondLog.Tests/   # xUnit tests for EntryLogic (dotnet test)
└── devpost/                 # Planning documents: scope, PRD, spec, build checklist
```

Built with [.NET](https://dotnet.microsoft.com/) and [Avalonia UI](https://avaloniaui.net/). Licensed under [MIT](LICENSE) — see [`CONTRIBUTING.md`](CONTRIBUTING.md) to get involved and [`ACCESSIBILITY.md`](ACCESSIBILITY.md) for the current accessibility posture.
