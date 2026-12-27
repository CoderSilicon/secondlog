# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-28

### Added

- Native desktop app built with .NET 10 and Avalonia UI 12 — migrated from the original Next.js/React web prototype.
- Quick-entry syntax in the title field: `wrote spec 9:15-10:40`, relative dates (`today`, `yesterday`), ISO dates, AM/PM ranges, and `${...}` descriptions.
- Manual entry form with date pickers and second-precision time fields.
- Entry list with inline editing, deletion, per-entry duration, and newest-first ordering.
- JSON persistence at `%LOCALAPPDATA%\SecondLog\entries.json`.
- Export to JSON or CSV via the native save dialog.
- Custom monochrome dark UI with custom window chrome.
- 36 xUnit tests covering `EntryLogic` (parsing, validation, formatting, CSV).
- `SecondLog.slnx` solution, CI workflow, `.editorconfig`, and MIT license.

### Security

- Local-only by architecture: no network APIs, no listening sockets, no web view, no telemetry.
