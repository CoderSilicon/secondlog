# Security Policy

## Supported versions

SecondLog is a proof of concept with no released versions. Fixes land on `main`; there is no long-term-support branch.

| Version | Supported |
| ------- | --------- |
| `main` (current) | Yes |

## Reporting a vulnerability

Please report privately rather than opening a public issue:

- Email `staticcodersilicon@gmail.com`, or
- Use GitHub's **Report a vulnerability** (Security → Report a vulnerability) on the repository.

Include the commit or version you tested, the steps to reproduce, and what an attacker gains. You can expect an acknowledgement within a few days and either a fix or an explanation of why the report does not apply. There is no bug bounty program.

Please give a reasonable window to publish a fix before disclosing publicly.

---

## The Intro

SecondLog is a *local-only native desktop app*. There is *no backend, no database, no accounts, no cloud, no sync, no analytics, and no third-party code at runtime*. Your activity log never *leaves your machine:* it is stored as JSON at `%LOCALAPPDATA%\SecondLog\entries.json`, the app makes no network requests while you use it, and it doesn't even run a local server — there is no port, no socket, and no web page involved at all.

The full architecture is in [`./ARCHITECTURE.md`](/ARCHITECTURE.md).

## What the architecture guarantees

| Guarantee | How it is enforced | How to check it yourself |
| --- | --- | --- |
| No network traffic at runtime | The app code contains no `HttpClient`, `WebRequest`, `Socket`, `WebSocket`, or any other network API | Search `*.cs` for `HttpClient\|WebRequest\|Socket` — zero matches |
| No server, not even localhost | The process binds no port and opens no listening socket — there is no endpoint to reach | `netstat -ano \| findstr <pid>` shows no listening entries for the app |
| No web view | The UI is native Avalonia controls; no browser engine, HTML, or JavaScript is involved | The `.csproj` references only `Avalonia.*` and `CommunityToolkit.Mvvm` |
| No third-party code at runtime | Only framework assemblies ship; NuGet is build-time only | Inspect `bin/` output and the `.csproj` package list |
| Your entries never leave the machine | The only persistence call is a file write under `%LOCALAPPDATA%\SecondLog\` | Watch `entries.json` — it is the single file the app touches |
| No accounts, cookies, or tracking | No auth, no telemetry, no analytics, no embedded content | The process opens no sockets and sets no cookies |
| Exports go only where you choose | JSON/CSV export uses the native save-file dialog; nothing is uploaded | Use Export → JSON/CSV and pick a destination |

## What this does *not* protect against

Be precise about this — the guarantee is "your data does not leave your machine", not "your data is protected".

- **Other processes on your machine.** `entries.json` is not encrypted, and any process running as your user can read it. Malware or another user session with access to your profile can read every entry.
- **Physical or account access.** Anyone who can log in as you can open the file. There is no lock or passphrase — export and delete the file if you need it gone.
- **Supply chain.** `dotnet restore` downloads NuGet packages at build time. Versions are pinned in `SecondLog.csproj`; review them before building, and prefer `--source`-pinned feeds for sensitive builds.
- **The Avalonia framework itself.** Rendering and input are delegated to the framework and the OS; a vulnerability there is out of scope for this app's own code, which contains no parsing of untrusted remote input.

## Verifying it yourself

```bash
dotnet build
dotnet run
```

Then watch the process: it should never open a network connection or listening port (check with `netstat -ano | findstr <pid>` or Resource Monitor → Network). Confirm `%LOCALAPPDATA%\SecondLog\entries.json` is the only file the app writes during normal use.
