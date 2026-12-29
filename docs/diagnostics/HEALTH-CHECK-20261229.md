# LOT Systems — Health Check · 2026-12-29 12:09 UTC
Routine: "System health check" · Branch: `claude/inspiring-volta-yomybm`

## Verdict: ATTENTION — monitoring blind + dependency risk

## 0. Coverage limits (what could NOT be checked)
- **No monitoring connectors** (Sentry/Datadog/PagerDuty/status pages) are connected. Only Gmail + Google Drive are connected; neither is a monitoring source and neither was read.
- **Production unreachable** from this sandbox: `lot-systems.com:443` → proxy HTTP 403 (network policy). Uptime, latency and error rate are **UNKNOWN**, not healthy. Allow-list `lot-systems.com` in the environment to enable live probes (`npm run test:cold-start:prod`).

## 1. Active incidents
None observable. (No incident feed available.)

## 2. Errors and warnings (new)
`npm audit`: **56 vulnerabilities — 3 critical, 37 high, 16 moderate.**

| Sev | Package | Direct | Fix |
|---|---|---|---|
| critical | vite (^7.1.9) | yes | upgrade vite |
| critical | cross-spawn | no (transitive) | audit fix |
| critical | shell-quote | no (transitive) | audit fix |
| high | @fastify/static 8.3.0 (route-guard bypass / path traversal, GHSA-x428-ghpx-8j92, GHSA-8pvw-jcv7-9cmj) | yes | → 11.0.0 (major) — **runtime, internet-facing** |
| high | fastify, find-my-way | yes/no | upgrade |
| high | axios 0.27.2 | yes | → 1.x (major) |
| high | sequelize, openai, postcss, nodemon, zod, @mistralai/mistralai, @instructor-ai/instructor | yes | upgrade (several majors) |
| mod | esbuild, node-notifier, uuid | yes | upgrade |

Priority: @fastify/static, fastify, axios, sequelize (runtime server path) first; vite/nodemon/esbuild are build/dev-time.

## 3. Performance anomalies
Not measurable (see §0).

## 4. Resolved since last check
No prior health-check report in the repo to diff against; this is the baseline. Last session report: `docs/LOT-SR-20261117-CODEX-v33.md`.

## 5. Component accuracy / currency vs. top-tier site practice
Outdated (installed → latest): @anthropic-ai/sdk 0.32.1 → 1.25.0 · @fastify/cookie 10 → 11 · @fastify/helmet 12 → 13 · @fastify/rate-limit 10 → 11 · @fastify/static 8 → 11 · @fastify/view 10 → 12 · @mistralai/mistralai 1.15 → 4.3 · @nanostores/persistent 0.9 → 1.3 · @nanostores/react 0.4 → 2.0 · @nanostores/router 0.9 → 2.0 · axios 0.27 → 1.23 · dotenv 17 → 18.
Several are major bumps with breaking changes, so **no upgrades were applied unattended** to avoid breaking production. Nothing was built or deployed this run.

Recommended path (separate benchmark session, green-gated per `lot-benchmark`):
1. `@fastify/static` 11, `fastify` + plugins (helmet/cookie/rate-limit/view) together; run cold-start test.
2. `axios` 1.x, `sequelize`, `openai`, `@anthropic-ai/sdk` — check call sites.
3. `npm audit fix` for transitive items; then vite/esbuild/nodemon.
4. Add Lighthouse/Core Web Vitals + a11y budget and an uptime probe to CI so future checks measure design/perf quality, not just dependencies.

Design-quality (visual/typographic/perf) review was not performed: no live site access.
