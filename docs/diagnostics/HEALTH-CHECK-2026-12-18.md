# LOT Systems — System Health Check · 2026-12-18 (12:09 UTC)

Trigger: scheduled routine "System health check". Branch: `claude/inspiring-volta-h69apz`.

## Verdict: ATTENTION — monitoring blind, dependency debt (security)

## 0. Monitoring coverage
- Connected connectors: Gmail, Google Drive (neither is a monitoring service). Google Calendar is not connected. No Sentry/Datadog/PagerDuty/status-page connector exists.
- Live probe of `https://lot-systems.com` was blocked by the sandbox proxy (HTTP 403, host not allowed). **Production uptime/latency could not be verified.** Fix: allow `lot-systems.com` in the routine environment's network policy, and/or connect an uptime/error monitor.

## 1. Active incidents
None detectable (no monitoring source reachable). Not the same as "healthy".

## 2. Errors and warnings
| Sev | Service | Finding |
|---|---|---|
| CRITICAL | `vite` (devDep, direct) 7.0.0–7.3.7 | Path traversal in optimized deps `.map` handling; fs.deny bypass. Fix available (`npm audit fix`). Dev-server only, not in the prod runtime. |
| CRITICAL | `cross-spawn`, `shell-quote` (transitive) | Command injection / DoS. Build tooling only. |
| HIGH | `fastify` ≤5.12.4 (lock currently resolves 5.12.10 — verify lockfile/`yarn.lock` pins) | Runtime server. |
| HIGH | `@fastify/static` ≤10.1.1 | Fix = v11 (major). Runtime. |
| HIGH | `axios` 0.27.2 | Fix = 1.x (major). Runtime. |
| HIGH | `zod` <4.6.6 (+ `openai`, `@mistralai/mistralai`, `@instructor-ai/instructor` chains) | Memory exhaustion on oversized collections. Runtime. |
| HIGH | `sequelize`, `postcss`, `nodemon` | Fixes available. |

Totals: 58 vulnerabilities (3 critical, 35 high, 20 moderate) via `npm audit --package-lock-only`.

## 3. Performance anomalies
Not measurable (no telemetry access). `npm run test:cold-start:prod` exists and should be run from an environment that can reach prod.

## 4. Resolved since last check
No prior health-check report in repo; nothing to diff against. This is the baseline.

## 5. Component accuracy / currency (package.json vs registry)
| Package | Pinned | Latest | Note |
|---|---|---|---|
| react / react-dom | 18.3.1 | 19.3.1 | major; plan migration |
| typescript | 5.9.3 | 7.1.2 | major; evaluate |
| @anthropic-ai/sdk | 0.32.1 | 1.22.0 | very stale; also bump model IDs to Claude 5 family |
| openai | 4.104.0 | 7.77.0 | major |
| @mistralai/mistralai | 1.15.1 | 4.2.0 | major |
| axios | 0.27.2 | 1.22.0 | major, security |
| zod | 3.25.76 | 4.6.7 | major, security |
| @fastify/* (cookie, helmet, rate-limit, static, view) | 10/12/10/8/10 | 11/13/11/11/12 | one major behind each |
| nanostores + @nanostores/* | 0.9.x / 0.4 / 0.9 | 1.5 / 2.0 / 2.0 | major |
| ejs | 3.1.10 | 7.0.2 | major |
| tailwind-merge | 1.14 | 3.7 | major |
| uuid | 9.0.1 | 14.0.3 | major |
| dotenv | 17.4.2 | 18.0.10 | major |
Up to date: fastify 5.12.10, pg, sequelize 6.37.8, dayjs, jsonwebtoken, resend, qrcode, react-query 3.39.3 (v3 is legacy; TanStack Query v5 is current).

## 6. Design/quality practice audit ("top designer site" bar)
Positive: Helmet with CSP nonces, X-Frame-Options, referrer policy, rate limiting; viewport/description/og meta, manifest, theme-color, `lang="en"`, service worker, og.jpg.
Gaps to review: 
- Only 2 client files use `aria-`/`alt=`; run an a11y pass (axe/Lighthouse) — WCAG 2.2 AA.
- `theme-color` is static `#ffffff`; add dark-mode variant via media attribute.
- Verify HSTS and Permissions-Policy headers in prod; add `og:image` dimensions/alt and `twitter:card`.
- Add Lighthouse CI / Core Web Vitals budget (LCP<2.5s, INP<200ms, CLS<0.1) to the benchmark skill.
- Self-hosted fonts instead of `rsms.me` (privacy, CSP, perf).

## 7. Actions NOT taken (and why)
No dependency upgrades were applied: `node_modules` is absent, major bumps (react 19, zod 4, axios 1, fastify plugins) need a build + test + staging cycle, and this unattended run cannot verify green. Recommended order: (1) `npm audit fix` in-range for vite/postcss/nodemon/sequelize; (2) fastify plugins + axios 1.x; (3) zod 4 with openai/mistral/instructor; (4) React 19 / TS later.
