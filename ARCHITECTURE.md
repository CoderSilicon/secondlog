# Architecture

SecondLog is a single-window native desktop app. All state lives on your machine — in one JSON file. There is *no API, no database, no account system, no server, no web view, and no third-party* code at runtime.

The security consequences of this shape are described in [`../SECURITY.md`](../SECURITY.md).

## The Intro

Avalonia hosts one `MainWindow` whose `DataContext` is a `MainViewModel`. When you log an entry, it is validated in the UI layer, appended to an `ObservableCollection`, serialized to JSON, and written to disk. The *file is the only copy* — a restart re-reads it.

## Files Description

| File | Role |
| --- | --- |
| `Program.cs` | Entry point; builds the Avalonia app (`UsePlatformDetect`, Inter font, trace logging) |
| `App.axaml` / `App.axaml.cs` | Application object: dark `FluentTheme`, creates `MainWindow` on startup |
| `Views/MainWindow.axaml` | The window: custom titlebar + caption buttons, add form, entry list with inline edit |
| `Views/MainWindow.axaml.cs` | `DateOffsetConverter` (`DateTime?` ↔ `DateTimeOffset?` for `CalendarDatePicker`), header drag/double-click maximize, maximize glyph swap + `WindowFrame` hide, `${...}` overlay scroll sync, `StorageProvider` injection |
| `ViewModels/MainViewModel.cs` | Owns the entry collection, add-form fields, validation, and export commands |
| `ViewModels/EntryItemViewModel.cs` | One row: display strings, duration, edit fields, save/cancel/delete commands |
| `ViewModels/TitleSegment.cs` | A title fragment (plain text or `${...}` shortcut) |
| `Models/Entry.cs` | `{ id, title, description, startDate, endDate }` — dates are ISO-8601 UTC strings |
| `Services/EntryLogic.cs` | The pure logic ported from `entries.ts`: parse, validate, format, CSV |
| `Services/EntryStore.cs` | JSON load/save at `%LOCALAPPDATA%\SecondLog\entries.json` |
| `SecondLog.csproj` | .NET 10, Avalonia 12, CommunityToolkit.Mvvm |

## Data flow

1. The form holds its own field state (`AddTitle`, `AddDescription`, `AddStartDate`, …).
2. On submit (`LogTaskCommand`), `EntryLogic.HasClockRange` decides between two paths:
   - **Quick entry**: `ParseQuickEntry` extracts title, `${...}` description, date, and clock range from one line, returning validated start/end ISO timestamps.
   - **Manual**: `ParseTitleShortcut` lifts `${...}` into the description; `CombineDateAndTime(date, time)` turns `YYYY-MM-DD` + `HH:MM:SS` into an ISO timestamp, rejecting values that do not round-trip. `IsValidRange` rejects an end before its start.
3. A valid `Entry` is built with a new GUID `id`.
4. The VM inserts it at the top of `Entries`, then `EntryStore.Save` serializes the whole array to `entries.json`.
5. The `ObservableCollection` notifies the `ItemsControl`, which re-renders.

Nothing in that chain leaves the process — there is no socket, no port, no request.

## Boundaries

There is exactly one: the user's machine.

- No `HttpClient`, `WebRequest`, `Socket`, `WebSocket`, `HttpListener`, or any other network API appears in `*.cs`.
- **No listening socket at all** — the process binds no port, so there is no localhost endpoint to reach or squat on.
- No web view, no embedded browser, no HTML/JS rendering — the UI is native Avalonia controls.
- No accounts, no telemetry, no analytics, no plugins.
- The only file the app writes is `%LOCALAPPDATA%\SecondLog\entries.json` (plus whatever file the user picks in the export dialog).
- NuGet packages (`Avalonia.*`, `CommunityToolkit.Mvvm`) are resolved at build time only.

## Storage

```json
[
  {
    "id": "9c1f...-...",
    "title": "Review PR #42",
    "description": "",
    "startDate": "2026-10-22T14:03:27.000Z",
    "endDate": "2026-10-22T14:47:12.000Z"
  }
]
```

The array lives in `%LOCALAPPDATA%\SecondLog\entries.json`, pretty-printed with camelCase keys. `Load` returns an empty list if the file is missing or malformed; `Save` swallows I/O errors so the session continues in memory.

Timestamps are stored as UTC ISO-8601 strings and rendered in local time.

## UI notes

- **Chrome**: `WindowDecorations="BorderOnly"` + `ExtendClientAreaToDecorationsHint` gives a custom titlebar; caption buttons are hand-drawn `Path`s, the `WindowFrame` border overlay hides when maximized, and the header grid is the drag handle (double-click toggles maximize).
- **Fields**: single bottom-hairline inputs via `/template/ Border#PART_BorderElement` style overrides; `CalendarDatePicker` shows dates as `MMM d, yyyy` with a minimal outline glyph; `DateOffsetConverter` bridges its `DateTime?` to the VM's `DateTimeOffset?`.
- **`${...}` title**: the `TextBox` text is transparent; a synced `ItemsControl` of `TitleSegment`s renders the visible text with shortcuts muted.
- **Rows**: hairline-separated, actions fade in on `:pointerover`/`:focus-within` via an `Opacity` transition on `StackPanel.actions`.

## Failure modes

| Situation | Behaviour |
| --- | --- |
| File missing, unreadable, or malformed | Treated as an empty list |
| Disk full / write fails | Write is swallowed; session continues in memory |
| Empty title, or an unparseable date/time | Inline error; nothing is saved |
| End before start | Rejected by `IsValidRange` |
| Cross-midnight range | Valid: `ParseQuickEntry` rolls the end to the next day |
