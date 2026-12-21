# LOT Systems · System Health Check — 2026-12-21 (12:09 UTC)

Routine: "System health check" · Scope: repo `lot-systems/lot-computer`, GitHub Actions, dependency/supply-chain, build.

**Connected monitoring services:** none (Gmail and Drive only; no Sentry, Datadog, PagerDuty or status-page connector). Live site `lot-systems.com` could not be probed because the sandbox proxy blocks the host (HTTP 403). Runtime latency, error rate and uptime are **UNVERIFIED**.

## 1. Active incidents
| Sev | Service | Status | Detail |
|---|---|---|---|
| HIGH | GitHub Actions → DigitalOcean (`weekly-rebuild.yml`) | **Failing 6 consecutive weeks** (2026-11-16 → 2026-12-21) | `doctl` auth returns 401: `DIGITALOCEAN_ACCESS_TOKEN` secret is expired or revoked. The weekly forced rebuild and self-assembly sync has not run since mid-November. Latest run: https://github.com/LOT-Systems/LOT-Computer/actions/runs/50699473785 |

**Fix:** generate a new DO personal access token (read/write on Apps) and update the repo secret `DIGITALOCEAN_ACCESS_TOKEN`. Then re-run the workflow.

## 2. Errors and warnings
- **Security audit (prod deps):** 37 vulnerabilities (1 critical, 24 high, 12 moderate).
  - CRITICAL `cross-spawn` 7.0.0–7.1.0. A non-breaking fix is available.
  - HIGH `fastify` <=5.12.4. The installed version is 5.6.1. In-range fix to 5.12.10.
  - HIGH `sequelize` 6.37.7. Fix is in range (6.37.8).
  - HIGH `openai` 4.x and `@mistralai/mistralai` 1.10–1.12. Fixes are in range (mistral to 1.15.1).
  - HIGH `axios` 0.27.2. Needs a major upgrade to 1.x.
  - HIGH `@fastify/static` 8.3.0. Needs a major upgrade to 11.x.
  - HIGH `zod` <4.6.6 (memory exhaustion on oversized collections). It is pulled in transitively via `@instructor-ai/instructor`, and no upstream fix exists yet.
- Dependabot alerts are **disabled** on the repo, so these are not surfaced automatically. Enable them.
- Client build: passes. esbuild warns about a duplicate or odd key (`elixir_found`) in a source object, which is cosmetic and worth cleaning up.
- Server typecheck (`tsc --noEmit`): clean.

## 3. Performance anomalies
None detectable offline. Production metrics were not reachable. See the monitoring-gap recommendation below.

## 4. Resolved items
- `LOT-01 hardware` workflow: failed 2026-12-18 13:12, then succeeded at 13:15 and 13:19 and again on 12-20. Recovered.

## 5. Component accuracy and "top-tier design site" currency
Current → latest (blocking majors marked):
| Package | Installed | Latest | Note |
|---|---|---|---|
| fastify | 5.6.1 | 5.12.10 | **security, in range** |
| sequelize | 6.37.7 | 6.37.8 | security, in range |
| pg | 8.16.3 | 8.23.1 | in range |
| resend | 6.1.3 | 6.50.0 | in range |
| postcss / autoprefixer / dayjs / jsonwebtoken | – | patch/minor | in range |
| @anthropic-ai/sdk | 0.32.1 | 1.23.0 | **~a year+ behind**, major; review before upgrade |
| openai | 4.104 | 7.80 | major |
| axios | 0.27.2 | 1.22.0 | major, **security** |
| @fastify/* (cookie, helmet, rate-limit, static, view) | 8–12 | 11–13 | majors, helmet and rate-limit are security-relevant |
| react / react-dom | 18.3.1 | 19.3.1 | major |
| tailwindcss | 3.4.18 | 4.3.5 | major (v4 engine, CSS-first config) |
| esbuild | 0.20.2 | 0.28.2 | build tool, safe to try |
| typescript | 5.9.3 | 7.1.2 | major, stay on 5.x until tooling supports 7 |
| prettier | 2.8.8 | 3.10.3 | major |
| nanostores family | 0.9/0.4 | 1.x/2.x | majors |

**Recommended upgrade order (lowest risk first):**
1. Run `npm audit fix` (non-breaking). This clears critical `cross-spawn`, fastify, sequelize, openai and mistral. Keep `yarn.lock` and `package-lock.json` in sync, because both are committed. Pick one lockfile.
2. Upgrade `axios` to 1.x and `@fastify/static`, `helmet` and `rate-limit` to current majors on a staging branch.
3. Move `@anthropic-ai/sdk` to 1.x. Update model IDs to the current family.
4. Migrate to React 19 and Tailwind 4 as a dedicated design-system pass.
5. Add `.github/dependabot.yml` and a CI job running `npm audit --omit=dev`, `tsc --noEmit` and the build on every PR.

**Design-quality practice gaps (to verify with a live probe, which was not possible this run):** Core Web Vitals budget (LCP <2.5s, INP <200ms, CLS <0.1) with Lighthouse CI; visual regression snapshots (Playwright); WCAG 2.2 AA axe checks; `prefers-reduced-motion` and `prefers-color-scheme` support; font-display and preload strategy; strict CSP and security headers, which `@fastify/helmet` supports once upgraded.

## Actions taken this run
- Report only. No dependencies were changed, to avoid shipping unverified lockfile changes into a production site.

## Recommendations by priority
1. Replace the expired DigitalOcean token. The weekly rebuild has been dark for 6 weeks.
2. Apply the non-breaking security fixes (critical `cross-spawn`, fastify).
3. Connect a monitoring service (Sentry, uptime monitor or status page) and allow `lot-systems.com` in the routine's network policy so the live site can be probed.
4. Enable Dependabot alerts.
