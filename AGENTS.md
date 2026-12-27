# Agent notes

SecondLog is a .NET 10 desktop app built with Avalonia UI (MVVM via CommunityToolkit.Mvvm). It is NOT a web app — there is no Node.js, no frontend framework, no server, and no localhost endpoint.

## Build / run / verify

```bash
dotnet build          # restore + build (or: dotnet build SecondLog.slnx)
dotnet run            # launch the GUI (Windows only for now)
dotnet test           # xUnit tests for EntryLogic (tests/SecondLog.Tests)
```

Solution file is `SecondLog.slnx` (app + tests). `SecondLog.csproj` excludes `tests/**/*.cs` from its compile glob — keep that exclusion if adding more projects under the root.

## Layout

- `Models/Entry.cs` — the entry record (`id`, `title`, `description`, `startDate`, `endDate`; ISO-8601 UTC strings, serialized camelCase)
- `Services/EntryLogic.cs` — pure functions: quick-entry parsing, validation, formatting, CSV
- `Services/EntryStore.cs` — JSON persistence at `%LOCALAPPDATA%\SecondLog\entries.json`
- `ViewModels/` — `MainViewModel` (add form, list, export), `EntryItemViewModel` (row + inline edit), `TitleSegment`
- `Views/MainWindow.axaml(.cs)` — single window; compiled bindings are on (`x:DataType` required in DataTemplates); also hosts `DateOffsetConverter`
- `tests/SecondLog.Tests/` — xUnit tests; all icon-only buttons and fields carry `AutomationProperties.Name` (keep names on new controls)

## Conventions

- **Palette is monochrome on purpose** — background `#111113`, text `#EDEDEF`, muted `#85858D`, faint `#5C5C64`, hairlines `#2C2C34`/`#222228`. No accent colour; `#E5868F`-family red is only for errors and the Close button.
- **XAML uses compiled bindings**: every `DataTemplate` needs `x:DataType`; `$parent[Button].Foreground` tints strokes/icons.
- **`CalendarDatePicker` works in `DateTime?`** — the VM uses `DateTimeOffset?`, bridged by `DateOffsetConverter` (`Views/MainWindow.axaml.cs`). Keep that converter when touching date bindings.
- **Fluent overrides go through `/template/` selectors** (e.g. `TextBox.field /template/ Border#PART_BorderElement`) and `Window.Resources` theme keys (`SystemAccentColor*` are pinned to grey).
- **Title field trick**: `TextBox.title` has transparent text; a synced `ItemsControl` of `TitleSegment`s renders it, with `${...}` parts muted. `MainWindow.axaml.cs` mirrors the inner `ScrollViewer` offset.
- **Window chrome**: `WindowDecorations="BorderOnly"` + `ExtendClientAreaToDecorationsHint`; custom caption `Path`s; `WindowFrame` overlay hides when maximized; `HeaderGrid` is the drag handle (double-click toggles maximize).
- **Row actions** fade in via `StackPanel.actions` opacity on `:pointerover`/`:focus-within`.
