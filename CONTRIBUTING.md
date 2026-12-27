# Contributing

Thanks for your interest. SecondLog is a small, focused app — contributions that keep it small are the most welcome.

## Getting started

Requires the [.NET 10 SDK](https://dotnet.microsoft.com/download) (or newer).

```bash
dotnet restore
dotnet run          # launch the app
dotnet test         # run the unit tests
```

The solution file is `SecondLog.slnx` and contains two projects:

- `SecondLog.csproj` — the app
- `tests/SecondLog.Tests` — xUnit tests for `Services/EntryLogic.cs`

## Before you write code

- Read [`AGENTS.md`](AGENTS.md) — it documents the architecture, the palette, and the conventions (compiled bindings, `/template/` Fluent overrides, the `${...}` title trick, custom window chrome).
- Keep domain logic in `Services/EntryLogic.cs` — it is pure, has no I/O, and is fully covered by tests. New parsing/validation/formatting behavior belongs there, not in the ViewModels.
- The app is **local-only by design**. Do not add network calls, telemetry, or any code that sends data off the machine — see [`SECURITY.md`](SECURITY.md) and [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Code style

- C#: 4-space indent, file-scoped namespaces, nullable reference types enabled.
- XAML: 2-space indent, compiled bindings (`x:DataType` on every `DataTemplate`).
- Prefer small, focused changes. Match the surrounding style rather than reformatting.

## Testing

`EntryLogic` is the testable core — add tests in `tests/SecondLog.Tests/` for any behavior you change there. UI changes are verified by building (`dotnet build`) and running the app; there is no UI test harness.

## Commits and PRs

- Write clear commit messages explaining *why*, not just what.
- Keep PRs focused; one concern per PR.
- By contributing, you agree your work is licensed under the [MIT License](LICENSE).
