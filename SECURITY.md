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

## The short version

SecondLog is a local-only, single-page app. There is no backend, no database, no accounts, no analytics, and no third-party scripts. Your task log never leaves the browser: it is stored in `localStorage` under the key `secondlog.entries`, and the page makes no network requests while you use it.

The full architecture is in [`docs/architecture.md`](docs/architecture.md).

## What the architecture guarantees

| Guarantee | How it is enforced | How to check it yourself |
| --- | --- | --- |
| No network traffic at runtime | The app code contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, or external `<script>`; fonts are self-hosted at build time | Open DevTools → Network, use the app: every request is to `127.0.0.1:3000` |
| No third-party origins allowed | `Content-Security-Policy: default-src 'self'; connect-src 'self'` | `curl -I http://127.0.0.1:3000` |
| Reachable only from this machine | The server binds to the loopback address, not `0.0.0.0` | `ss -ltn \| grep 3000` shows `127.0.0.1:3000` |
| Your entries are never sent to the server | The server prerenders one static page; entries live in `localStorage` and are read back by the browser | Search the app source: `localStorage` is the only persistence call |
| No accounts, cookies, or tracking | No auth, no cookies set, no analytics, no service worker, no beacons | DevTools → Application → Cookies is empty |
| The page cannot be framed | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | `curl -I http://127.0.0.1:3000` |
| Browser APIs are restricted | `Permissions-Policy` disables camera, microphone, geolocation, payment, and USB | `curl -I http://127.0.0.1:3000` |

## Response headers

`next.config.ts` sets these on every response:

| Header | Value | Effect |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'` and friends | Only this origin may serve scripts, styles, fonts, and connections |
| `X-Content-Type-Options` | `nosniff` | The browser does not guess content types |
| `X-Frame-Options` | `DENY` | No framing (clickjacking) |
| `Referrer-Policy` | `no-referrer` | No referrer leaks, even to same-origin pages |
| `X-DNS-Prefetch-Control` | `off` | No speculative DNS lookups |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Powerful browser features are off |
| `Cross-Origin-Opener-Policy` | `same-origin` | The window cannot be given to a cross-origin opener |
| `Cross-Origin-Resource-Policy` | `same-origin` | Assets are not readable cross-origin |

In development the policy adds `'unsafe-eval'` and `ws:`/`wss:` to `connect-src` so React's debugging and hot reload keep working. Production keeps neither.

## What this does *not* protect against

Be precise about this — the guarantee is "your data does not leave your browser", not "your data is protected".

- **Other code in your browser.** `localStorage` is not encrypted, and any script running on the same origin can read it. A malicious extension, or another application served from `http://127.0.0.1:3000`, can read every entry.
- **Local port squatting.** Any local process can bind port 3000 before the app starts and serve a page on the same origin, which would share the same `localStorage`. Binding to loopback prevents remote access; it does not prevent another local user.
- **Physical or account access to the machine.** Anyone who can open the browser profile can read the log. "Clear site data" wipes it permanently — export first.
- **Supply chain.** `npm install` runs third-party code at build time. Dependencies are pinned in `package-lock.json`; review it before running.
- **The build tool's telemetry.** The Next.js CLI can send anonymous usage data. That is the toolchain, not the app, and it can be turned off with `npx next telemetry disable`.
- **Injection via `unsafe-inline`.** The policy allows inline scripts and styles because the app is statically rendered, so per-request nonces are not available. React escapes all rendered values and the app contains no `dangerouslySetInnerHTML`, so there is no injection sink today. Tightening this means switching to nonce-based CSP via `proxy.ts`, or the experimental SRI support — both are changes to how the page is served, not to the app's logic.

## Verifying it yourself

```bash
npm run dev
curl -I http://127.0.0.1:3000          # security headers
ss -ltn | grep 3000                    # bound to 127.0.0.1, not 0.0.0.0
```

Then in the browser: open DevTools → Network, add and edit a task, and confirm that every request is to `127.0.0.1:3000` and nothing leaves the machine. Use DevTools → Application → Local Storage to see the raw `secondlog.entries` array.
