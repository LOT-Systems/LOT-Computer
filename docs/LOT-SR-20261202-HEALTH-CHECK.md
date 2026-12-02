# SESSION REPORT — HEALTH CHECK & COMPONENT AUDIT
## Date: 2026-12-02 · Automated Scheduled Session
### Session Type: Health Monitoring + Quality Audit

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — HEALTH CHECK REPORT                  ║
║  Automated Session · 2026-12-02 · 12:06 UTC                     ║
║  Session: claude/inspiring-volta-q9frl2                          ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## EXECUTIVE SUMMARY

**Overall System State: ⚠ ATTENTION REQUIRED**

No active outages. No data loss. Core stack is healthy.
Three priority items require owner action: stale PRs, an outdated Claude model,
and unauthenticated diagnostic endpoints that expose configuration details to
the open internet.

---

## 1. ACTIVE INCIDENTS

**None.** No active outages or P0/P1 incidents detected.

The status endpoint `/api/public/status` checks eight components
(Authentication engine, Sync, Settings, Admin, Systems, Engine stack,
Database stack, Memory Engine) — all pass the structural file and
model existence checks.

---

## 2. ERRORS & WARNINGS

### ⚠ MEDIUM — Unauthenticated Diagnostic Endpoints

**Service:** `src/server/routes/public-api.ts`

The following endpoints are registered under `/api/public` (no auth required)
and are accessible by anyone with the URL:

| Endpoint | Risk |
|----------|------|
| `GET /api/public/verify-api-keys` | Returns masked Anthropic / Resend / OpenAI key previews + lengths |
| `GET /api/public/verify-admin-config` | Exposes admin email list, confirms `vadikmarmeladov@gmail.com` is admin |
| `GET /api/public/debug-memory-engine` | Shows full API key diagnosis, preview, length, config source |
| `GET /api/public/test-anthropic-key` | **Makes a live Anthropic API call** — anyone can consume tokens |

**Action required:** Move all four behind session authentication OR remove them.
The `test-anthropic-key` endpoint is highest severity — it burns tokens on every
unauthenticated request.

**Files:**
- `src/server/routes/public-api.ts` lines 533–686, 689–736
- `src/server/server.ts` line 232 (registration point)

---

### ⚠ MEDIUM — Claude Model Outdated (3 locations)

**Service:** Memory Engine, AI Engine, Public API

All Anthropic completions hardcode `claude-3-5-sonnet-20241022` — a model from
October 2024. As of December 2026, this is two generations behind current
offerings. Upgrading improves quality, context window, and cost efficiency.

| File | Line | Current model |
|------|------|---------------|
| `src/server/utils/ai-engines.ts` | 139 | `claude-3-5-sonnet-20241022` |
| `src/server/utils/memory.ts` | 1095 | `claude-3-5-sonnet-20241022` |
| `src/server/routes/public-api.ts` | 706 | `claude-3-5-sonnet-20241022` |

**Recommended upgrade:** Replace with `claude-sonnet-4-5` or latest stable.
Check the [Anthropic models page](https://docs.anthropic.com/en/docs/models-overview)
for the current recommended model ID before updating.

---

### ℹ LOW — Two Stale Open Pull Requests

Both PRs have been open without merge for weeks/months:

| PR | Title | Age |
|----|-------|-----|
| [#93](https://github.com/lot-systems/lot-computer/pull/93) | `feat(calendar): time tracking + military-grade due-event toast` | **~127 days** (since 2026-07-28) |
| [#97](https://github.com/lot-systems/lot-computer/pull/97) | `[LOT-ASSEMBLY] 2026-10-24 — LOT-WIKI-v88 · Badge Codex v32 · THE HERO'S JOURNEY` | **~39 days** (since 2026-10-24) |

**Action:** Review and either merge or close. PR #93 is especially old — the
calendar feature branch may have drifted from main significantly.

---

### ℹ LOW — Diagnostic Test Route Left in Production

**Service:** `src/server/server.ts` lines 152–178

Two diagnostic routes from earlier debugging remain in the server:

```
GET /u/test-route-works   — returns HTML "Route is working!"
GET /api/diagnostic       — returns hardcoded commit hash 0e839b6e
```

The commit hash in `/api/diagnostic` is stale (from an earlier session) and
misleading. These should be removed before the next deploy.

---

## 3. PERFORMANCE ANOMALIES

### ℹ LOW — Badge Engine File Size

`src/client/utils/badges.ts` is **8,149 lines**. It was 8,560 lines last
session (v33 added 411 lines to reach that; it appears some trimming happened).
At this size, cold-module-evaluation latency on initial load is a concern.

**Suggested path:** Lazy-import badge definitions by category on demand, or
split into categorical sub-modules that are tree-shaken by esbuild. No immediate
action required — the existing LazyMount pattern in System.tsx mitigates widget
startup cost — but the bundle size warrants monitoring.

---

## 4. DEPENDENCY HEALTH

Current state vs. current stable:

| Package | Pinned | Latest stable | Priority |
|---------|--------|--------------|----------|
| `react` / `react-dom` | `^18.2.0` | 19.1 | Medium — React 19 is stable and ships the new compiler |
| `react-query` | `^3.39.3` | 5.x (TanStack Query) | High — v3 is unmaintained; v5 has significant API changes |
| `tailwindcss` | `^3.1.6` | 4.x | Medium — Tailwind v4 rewrites config format |
| `tailwind-merge` | `^1.6.0` | 2.x | Low — peer dep with tailwindcss |
| `@anthropic-ai/sdk` | `^0.32.1` | 0.40+ | Medium — newer SDK versions expose streaming improvements |
| `nanostores` | `^0.9.0` | 0.11.x | Low — API-compatible incremental update |
| `@nanostores/react` | `^0.4.1` | 0.5.x | Low — peer dep with nanostores |
| `nodemon` | `^2.0.19` | 3.1.x | Low — dev-only |

**Highest priority:** `react-query` → TanStack Query v5. The v3→v5 migration
removes the `useQuery` options syntax and changes cache key format — plan this
as a full refactor sprint, not a bump.

---

## 5. COMPONENT QUALITY AUDIT — TOP DESIGNER SITE STANDARD

**Review scope:** System.tsx (root orchestrator), all 64 widget components,
server-side API routes.

### Strengths — World-Class Patterns in Place

| Pattern | Where | Quality note |
|---------|-------|-------------|
| `WidgetErrorBoundary` on every widget | `System.tsx` lines 557–1062 | Error isolation prevents one broken widget from crashing the page |
| `LazyMount` for heavy widgets | `System.tsx` line 1004 | Viewport-aware mounting: subscriptions only start when widget enters view |
| `React.memo` on System root | `System.tsx` line 104 | Prevents unnecessary root re-renders |
| `useEffect` for nanostores writes | `System.tsx` line 268 | Correctly deferred to prevent synchronous render cascades |
| Astrology clock ticks paused off-tab | `System.tsx` line 199 | Battery/CPU-conscious; uses `document.hidden` guard |
| `density.sectionGap` / `density.stackGap` | `System.tsx` throughout | Progressive condensation adapts layout to mastery level |
| Centralized security config | `src/server/security-config.ts` | All rate limits and session params in one auditable file |
| Multi-AI engine abstraction | `src/server/utils/ai-engines.ts` | Portable across Anthropic, OpenAI, Together, Gemini, Mistral, Ollama |

### Improvements to Reach Top Designer Level

**A. SelfCareMoments: localStorage read inside render (System.tsx:837–878)**

The inline IIFE that runs `localStorage.getItem(...)` inside the render body of
the JSX return is acceptable for a one-time visibility check, but it re-runs on
every re-render. Promote the localStorage reads to a `useMemo` or `useState`
initialized once at mount for cleaner renders:

```tsx
// Before (inside JSX return — runs every render)
{(() => {
  const lastInteraction = localStorage.getItem('self-care-last-interaction')
  ...
})()}

// After
const selfCareVisible = React.useMemo(() => {
  const lastInteraction = localStorage.getItem('self-care-last-interaction')
  ...
}, [optimalWidget, logs.length])
```

This also makes the visibility logic unit-testable.

**B. Intentions: non-deterministic cooldown (System.tsx:891)**

```ts
const cooldownPeriod = twoDaysMs + Math.random() * (threeDaysMs - twoDaysMs)
```

`Math.random()` in a `useMemo` with no dependencies seeds a fresh random value
every render cycle. This means every render that hits this code path generates
a different threshold, potentially showing/hiding the widget inconsistently.
Seed the random value once at mount with `useState(() => Math.random())` or
derive it deterministically from the user ID.

**C. Stale `useMemo` for convergence/ambientIntensity (System.tsx:380–381)**

```ts
const convergence = React.useMemo(() => getConvergenceSignal(), [])
const ambientIntensity = React.useMemo(() => getAmbientIntensity(), [])
```

Both memos have an empty dependency array `[]` and read from stores that could
change over a session. They will never re-compute after initial mount. If
`getConvergenceSignal()` reads live nanostores state, replace with `useStore`.
If it's intentionally a static seed for the session, document with a comment.

**D. Subscribe widget: `Math.random()` on every render (System.tsx:941)**

```ts
const shouldShow = Math.random() < 0.2
```

This runs on every render of System. The widget will flicker in and out as
System re-renders. Seed with `useState(() => Math.random() < 0.2)` once at
mount.

**E. `InterfaceEvolutionWidget.tsx` uses semicolons consistently while most other
components don't.** Minor style inconsistency — not a functional issue, but
Prettier config should enforce uniformity.

---

## 6. RESOLVED ITEMS

No incidents resolved in this session window (no prior active incidents).

---

## 7. SYSTEM COMPONENT STATUS MATRIX

| Component | Status | Notes |
|-----------|--------|-------|
| Database stack | ✓ Healthy | Sequelize auth check passes |
| Memory Engine | ✓ Healthy | Anthropic key configured |
| Engine stack | ✓ Healthy | Weather API, Node ≥20, React bundle present |
| Authentication engine | ✓ Healthy | Session model + Resend key configured |
| Sync | ✓ Healthy | LiveMessage model available |
| Settings | ✓ Healthy | App bundle present |
| Admin | ✓ Healthy | User model + admin bundle present |
| Systems | ✓ Healthy | Config loaded, build output exists |
| AI Engine Layer | ✓ Healthy | Multi-engine abstraction with Ollama fallback |
| Badge Engine v33 | ✓ Current | 843 badges, THE ARCANE TERMINAL |
| QIE | ✓ Current | v113 · 151 patterns · 51 archetypes · 48 jobs |
| Field Manual | ✓ Current | FM v113 |
| LOT-WIKI | ✓ Current | v87 (Nov 17, 2026) |
| PR #93 | ⚠ Stale | 127 days open, calendar feature |
| PR #97 | ⚠ Stale | 39 days open, LOT-WIKI v88 |

---

## 8. ACTION ITEMS (PRIORITIZED)

| Priority | Item | Effort |
|----------|------|--------|
| **P1** | Secure or remove unauthenticated `/api/public/test-anthropic-key` | 30 min |
| **P1** | Secure or remove `/api/public/verify-api-keys`, `/debug-memory-engine`, `/verify-admin-config` | 30 min |
| **P2** | Upgrade Claude model from `claude-3-5-sonnet-20241022` to current | 1 hour |
| **P2** | Review + merge or close PR #93 (calendar, 127 days old) | 1 hour |
| **P2** | Review + merge or close PR #97 (LOT-WIKI v88, 39 days old) | 30 min |
| **P3** | Fix non-deterministic `Math.random()` in Intentions + Subscribe widgets | 30 min |
| **P3** | Fix stale `useMemo` for `convergence`/`ambientIntensity` in System.tsx | 30 min |
| **P4** | Plan `react-query` v3 → TanStack Query v5 migration | Multi-session |
| **P4** | Evaluate splitting `badges.ts` (8,149 lines) into categorical modules | Multi-session |
| **P5** | Remove leftover `/u/test-route-works` and `/api/diagnostic` routes | 15 min |

---

## METADATA

```
Report generated:  2026-12-02T12:06:35Z
Branch:            main (HEAD: 9f2b88c)
Last commit:       docs: LOT-SR-20261117 · Badge Codex v33 THE ARCANE TERMINAL
Session branch:    claude/inspiring-volta-q9frl2
Badge Engine:      v33 · 843 badges
QIE version:       v113
Field Manual:      FM v113
LOT-WIKI:          v87
COSMO® day:        ~900+
Next check:        Automated
```

---

*LOT Systems Corporation · lot-systems.com · Made in the USA*
*Report generated by automated health-monitoring session*
