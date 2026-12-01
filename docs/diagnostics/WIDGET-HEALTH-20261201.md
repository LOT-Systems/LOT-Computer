# LOT® Widget Health Scan — 2026-12-01

**Routine:** scheduled widget health scan (wiring · data · UI · lag)
**Branch:** `claude/charming-albattani-5yvj2k` · **Base:** `master@9f2b88c`
**Method:** static wiring map of all 45 widget components, a production build, `tsc`, and a **live run**: local Postgres 16 with all 21 migrations, the real server, and a seeded paid (usership) test user. The live run was driven by headless Chromium (`scripts/tests/widget-lag-probe.cjs`, new in this push).

---

## 0. SITREP

```
STATUS     GREEN after fixes (was RED: System tab crashed for any user with QIE signals)
FIXED      9 defects: 1 app-level crash · 4 widget crashes · 2 server 500s · 1 broken QIE→Memory wire · 1 limiter starvation
BUILD      client ✓  server ✓  · tsc client 104 → 102 pre-existing errors · tsc server 0
LAG        click 6–25 ms · System tab DCL 190 ms · LCP 340 ms · 1 long task (77 ms)
OPEN       1.37 MB JS on every tab · 39 API calls per System load · no trustProxy · no widget usage telemetry
```

---

## 1. Defects found and fixed in this push

| # | Sev | Defect | Effect before fix | Fix |
|---|---|---|---|---|
| 1 | **P0** | `analyzeIntentions()` used an undeclared `dayMs` in QIE Pattern 147. Shipped in QIE v112 (`1846b80`) and live on `master`. `src/client/stores/intentionEngine.ts:3332` | `ReferenceError` whenever the user has ≥1 QIE signal. It was caught by the **App** boundary, so the **whole System tab** was replaced by the error screen. `lastAnalysis` was never written, so the error repeated on every call. | Use the `dayAgo` already in scope |
| 2 | P1 | `UserMetricsWidget` called `classifyPhysiologicalCohort()` with **0 of 3 args**. `UserMetricsWidget.tsx:98` | The "Dashboard" boundary crashed. UserMetrics, CorrelatedIndexes, SystemProgress and SystemPulse all disappeared for every paid user. | Pass signals, user state and patterns, the same way the other 4 call sites do |
| 3 | P1 | `SignalStreamWidget` returned early (`signals < 3`) **before** 2 `useMemo`s | React #310 "Rendered more hooks…" as soon as the 3rd signal arrived. The "Biofield Engine" group went down. | Early return moved below all hooks |
| 4 | P1 | `EvolutionWidget` `useMemo(getDailyStoicAnchor)` came after an early return | React #310 when narrative data arrived. The "Bioethics" group went down. | Hook moved above the return |
| 5 | P1 | `usePunctuationContext` defaulted `logs = []`, a new array every render. The store's empty branch also always set a new object. | React #185 "Maximum update depth exceeded" in `CohortConnectWidget` while logs were loading or empty. The "Community" group went down. | Depend on the stable query `data`, and make the store no-op when it is already at the default |
| 6 | P1 | `GET /api/community-emotion` selected a column `emotionalState` that doesn't exist; the value lives in `metadata` | **500 on every call** | Select `metadata` and read `metadata.emotionalState` |
| 7 | P1 | `GET /api/stats/badges` used `include: User` on `Log`, but there is no Log→User association | **500 on every call** (`SequelizeEagerLoadingError`). The badge ticker was always empty. | Look up first names with a separate `User.findAll` |
| 8 | P2 | `useMemory` loaded QIE through `await import()`. The build target (`chrome58`/`safari11`) lowers dynamic `import()` to esbuild's `require` shim, which **throws in browsers**, and a `catch {}` swallowed it. | The **QIE → Memory wire was dead**: `/api/memory` never received `qe/qc/qa/qn`, so question generation ignored quantum state | Static import (no cycle; the module is already in the main bundle). Verified live: `/api/memory?…&qe=low&qc=confused&qa=…` |
| 9 | P2 | `SystemProgressWidget` stored any `deployment-status` body, including a 429 `{statusCode,message}`, and then read `features.length` | The Dashboard group crashed on a fast reload | `res.ok` check plus a shape guard |
| 10 | P2 | Global rate limit (100/min) counted `/js/*` and `/css/*`. One System-tab load is about 50 JS chunks plus 39 API calls. | The 2nd reload within a minute got 429 on API calls, which led to empty or crashed widgets | `allowList` for the immutable `/js/` and `/css/` paths. API limits are unchanged. |

> **Why these shipped:** esbuild does not type-check. `tsc` reports 104 client errors on `master`, and #1 (`TS2304 Cannot find name 'dayMs'`) and #2 (`TS2554 Expected 3 arguments`) were both in that list. **Recommendation:** add `tsc --noEmit` to the pre-push gate with a baseline file of known errors, so a *new* `TS2304` or `TS2554` fails the build.

---

## 2. Lag test (live, production build, local server)

| Tab | Requests | API calls | TTFB | DCL | LCP | Long tasks | DOM nodes | Heap |
|---|---|---|---|---|---|---|---|---|
| `/` System | 102 | **39** | 49 ms | 190 ms | 340 ms | 1 (77 ms) | 1205 | 14 MB |
| `/log` | 19 | 5 | 7 ms | 97 ms | 192 ms | 0 | 124 | 11 MB |
| `/sync` | 19 | 5 | 9 ms | 116 ms | 180 ms | 0 | 41 | 14 MB |
| `/settings` | 24 | 10 | 9 ms | 121 ms | 224 ms | 0 | 512 | 14 MB |

- **Buttons:** the 30 visible System-tab buttons take **6–25 ms** from click to next frame. Slowest are "Retry" and "Set Intention" at about 24 ms. All are under the 50 ms threshold.
- **Tab switch** System → Log (client router): **48–82 ms**.
- **Sounds:** there is no per-click `AudioContext` or `new Audio()`. All click sounds reuse a shared context. There are still **4 separate AudioContexts** (`sound.ts`, `sovietChime.ts`, `sovietGameSounds.ts`, `sovietKeyboard.ts`, plus `plannerWidget.ts`). Safari limits concurrent contexts, so merging these into one shared context is a cleanup item.
- **Network numbers are localhost.** Expect production to add RTT × the request waterfall, which matters given 39 API calls.

### Duplicate fetches per System load
- `/api/me` ×2–3.
- `/api/user-profile` ×3: `useProfile`, plus direct `fetch` in `QuantumEngineWidgets:179` and `SystemProgressWidget:1577`.
- `/api/emotional-checkins` ×2: `days=7` and `days=30` are separate queries.
- `/api/cohorts` ×2: `useCohorts`, plus direct `fetch` in `UserMetricsWidget:42`.
- `/api/system/pulse` is polled every 10 s, and each poll runs 2× `Log.count` + `Log.findAll` across all users.

---

## 3. Loading speed

| Metric | Value |
|---|---|
| `app.js` (minified) | 730 KB · **185 KB gzip**, loaded on *every* tab |
| Total JS per page | 1.37 MB decoded |
| Biggest modules in `app.js` | `utils/badges.ts` **207 KB** · `SystemProgressWidget.tsx` **177 KB** (≈1,430 lines of inline `SESSION_REPORTS`) · `stores/intentionEngine.ts` **144 KB** · react-dom 127 KB · `Logs.tsx` 120 KB |

**Tried and reverted this run:** I tried `React.lazy` for SystemProgressWidget and ArchitectWidget. It cut `app.js` 730 → 532 KB (−28% gzip), but it **cannot ship** under the current esbuild `target: ['es2020','chrome58','firefox57','safari11']`. That target turns every `import()` into a `require()` shim that throws in browsers. The same issue is what silently broke defect #8.

**Recommended (needs owner approval, since it changes browser support):**
1. Change `scripts/build/build.config.ts` target to `['es2020']` or `['chrome87','safari14','firefox78']`. Every browser that runs ES modules already supports `import()`.
2. Then lazy-load SystemProgressWidget, ArchitectWidget, the badge catalog (`badges.ts`) and `Logs.tsx`. Expected first-load JS savings: **≈ 45%**.
3. Move `SESSION_REPORTS` into a JSON file that is fetched when the "assembly" view opens.

---

## 4. Wiring map: LOT® AI · System · Portrait · QIE · Memory · Story

**Where the widgets render.** All 45 widgets render in `System.tsx`. None render in Portrait (`PublicProfile.tsx`), Log, Sync or About.
- **Free tier:** Time, Memory, MicroGame, Subscribe.
- **Paid tier:** everything else.
- **Orphans** (never imported): `AwarenessDashboard.tsx`, `JournalReflection.tsx`.

| Layer | Wired widgets | Notes |
|---|---|---|
| **LOT® AI** (server, `ai-engines.ts`: Together first, then a fallback chain ending in Claude/OpenAI) | **Only 3:** MemoryWidget (question generation), RecipeWidget (recipe suggestion), CosmicUpdate (image) | Narrative, Energy, Patterns, Goals, Interventions, Contextual Prompts, Chat Catalysts and Emotional Check-In are **rule-based**. EmotionalCheckIn's "LOT AI moment" makes no AI call. |
| **QIE** (`intentionEngine.ts`) | 25+ widgets write via `recordSignal`; 7 subscribe to the whole store | Every 10 signals sync to `POST /api/quantum-intent/sync` (5-min cooldown). **6 widgets write to the store during render:** EnergyCapacitor, GoalJourney, Interventions, Chakra, MicroImage and CohortConnect. They are ref-guarded but violate render purity. |
| **Memory** | MemoryWidget is the only writer: Answer row plus Log `answer` | QIE params restored by fix #8 |
| **Story** | `/api/story` is used only by `Logs.tsx`; `/api/memory/story` only by Settings | NarrativeWidget and EvolutionWidget use the rule-based `/api/narrative`. **No widget feeds Story directly.** |
| **System tab** | everything | Error boundaries wrap **groups**, so one crash takes down 3–5 widgets. Recommend one boundary per widget. |
| **Portrait** (`PublicProfile.tsx`) | no widgets | `TS2551` at `:448`: `patternStrengthIndex` is not on the type, so it renders `undefined` |

### Contract mismatches (open)
- `SystemProgressWidget:1590` requests `/api/logs?events=os_vitals_snapshot,os_signal_report&limit=10`.
  - The server ignores both params and returns the user's ordinary logs, which then render as OS Journal rows with empty fields.
  - No code anywhere writes `os_*` events.
- `UserMetricsWidget:42` reads `archetype`/`behavioralCohort` from `/api/cohorts`. That endpoint returns `{matches, yourPatterns}`, so the branch is dead.
- ContextualPrompts "Skipped prompt: …" (`:232`) and RecipeWidget (`:167`) post with no `event`, so they are saved as user **`note`s** and clutter the personal Log.

---

## 5. Data storing, context sync, and the military-style Log

**Server context on logs:**
- Every API-created Log gets `getLogContext()`: weather, city, timezone, date, moon phase, rokuyo and zodiac.
- **Scheduled-job logs (19 of 20 `Log.create` sites) get no context.**
- **`usersOnline` is never part of `LogContext`.** It exists only as an SSE broadcast.

**Widgets that post to the Log:**

| Widget | Log event |
|---|---|
| Calendar | `calendar_entry` |
| EmotionalCheckIn | `emotional_checkin` |
| Planner | `plan_set` |
| SelfCare | `self_care_complete` / `self_care_skip` |
| Memory | `answer` |
| CosmicUpdate | `other` |
| SystemProgress feedback | `system_feedback` |
| ContextualPrompts, Recipe | `note` (mislabelled, see section 4) |

**Interactive widgets that don't post to the Log:** Intentions (localStorage only), MicroCalculator, MicroGame, QuantumRandom, QuantumEngine device toggles, Chakra, Narrative.

**Proposed "SITREP" line format** for interactive widget posts (spec only, not implemented):

```
0714L · WX +4°C OVC · NET 12 ONLINE · QIE MOD/CLR · SELF-CARE: BREATH 4-7-8 · COMPLETE · DUR 3M
```

Implementation sketch:
1. Add `usersOnline` to `getLogContext`; the cached count is already computed for SSE.
2. Give each interactive widget a typed `event` (`widget_action`).
3. Render the line in Log with a monospace prefix built from the stored `context`.

**Monk-lifestyle / transparency read:**
- The data path is honest: each widget writes a visible Log line or nothing. There are no hidden third-party trackers in the client.
- Two transparency gaps remain:
  1. QIE signals live in localStorage and sync silently. Nothing tells the user what was sent.
  2. Rule-based outputs are labelled "LOT AI". The UI should say which outputs are AI-generated and which are computed.

---

## 6. The 15-month reveal: what the code actually does

**No day- or month-based widget reveal schedule exists.** Searches for `accountAge`, `revealSchedule` and `unlockDay` return nothing. What exists today:

| Gate | Mechanism |
|---|---|
| Account age | Only `MonthlyPulseWidget`: one message per month for months 1–12. **Months 13–15 repeat the month-12 text.** |
| Engagement unlocks (`interfaceEvolution.ts`) | Feature unlocks based on level and dimensions, from level 5 (`customThemes`) to level 30 (`narrativeReflection`). See the wiring map for the full table. |
| Reward cadence | MicroGame, MicroImage and CosmicUpdate at most once per 7 days, after a milestone |
| Tier | Free: 4 widgets · paid: about 40 |

**To build the 15-month UX routine:**
- Add a `revealMonth` field to each widget in one registry: `diff(joinedAt,'month')` → visible set.
- Extend MonthlyPulse messages to months 13–15.

Suggested order, from simple to dense:

| Months | Reveal |
|---|---|
| M0 | Time, Memory, Check-In |
| M1 | Planner, Intentions, Self-Care |
| M2 | Log context and weather |
| M3 | Narrative, Evolution |
| M4 | Patterns, Mood Analytics |
| M5 | Cohort, Chat Catalyst |
| M6 | Energy, Goals |
| M7 | QIE State, Signal Stream |
| M8 | Integrity, Benchmark |
| M9 | Pattern Recognition |
| M10 | Correlated Indexes |
| M11 | Chakra, Quantum Engine |
| M12 | System Pulse, User Metrics |
| M13 | Architect, Assembly |
| M14 | Investor stack |
| M15 | Full cockpit |

---

## 7. Widget usage data log

- **There is no widget-usage telemetry.** No `widget_view` or `widget_interaction` event exists anywhere.
- Usage can only be inferred from the Log events in section 5, plus QIE signals that reach the server through `/api/quantum-intent/sync`.
- This run had no production DB access, so there are **no platform-wide usage counts** in this report.

To produce them in future runs:
1. Add one `widget_interaction` event (`metadata.widget`, `metadata.action`), batched client-side like QIE sync.
2. Add an admin endpoint: `GET /admin-api/widget-usage?days=30` → counts by widget and action.
3. This routine would then query that endpoint and append a usage table here.

Proxy query to run on production now (read-only):
```sql
SELECT event, count(*), count(DISTINCT "userId") AS users
FROM logs WHERE "createdAt" > now() - interval '30 days'
GROUP BY event ORDER BY 2 DESC;
```

---

## 8. Open items (priority order)

1. **Verify on production:** is the System tab currently showing the App error screen for paid users? Fix #1 says yes for anyone with QIE signals.
2. Add a `tsc` baseline gate (see the note under section 1).
3. **`trustProxy` is not set.** Behind the DigitalOcean LB or Caddy, `req.ip` may be the proxy address, which would put **all users in one 100/min bucket**. Check whether the IPs in `security.rate_limited` logs are distinct before changing anything.
4. Build target bump, then lazy-loading (section 3).
5. One error boundary per widget.
6. Remove store writes during render (6 widgets), plus `Math.random()` in render at `System.tsx:885` and `:939`.
7. `QuantumRandomWidget`: 2×1 s and 10 s intervals, not paused off-tab, causing up to 1 QIE write/s and re-rendering 7 subscribers.
8. Uncleared `setTimeout`s: MemoryWidget (13, 1 cleared), EmotionalCheckIn, MonthlyPulse, Planner, Recipe.
9. Fix the contract mismatches in section 4 and the `note` mislabelling.
10. Delete or wire the 2 orphan widgets.
11. CSP: `style-src` blocks inline `style=` attributes. About 6 console violations per load mean some widget styling is silently dropped.

---

## 9. Files changed

```
src/client/stores/intentionEngine.ts          P0 dayMs ReferenceError
src/client/components/UserMetricsWidget.tsx   classifyPhysiologicalCohort args
src/client/components/SignalStreamWidget.tsx  hook order
src/client/components/EvolutionWidget.tsx     hook order
src/client/hooks/usePunctuationContext.ts     render loop
src/client/stores/punctuationContext.ts       no-op on default state
src/client/components/SystemProgressWidget.tsx  res.ok guard
src/client/queries.ts                         QIE→Memory static import
src/server/routes/api.ts                      community-emotion + stats/badges 500s
src/server/index.ts                           limiter allowList for /js, /css
scripts/tests/widget-lag-probe.cjs            new: reusable live lag probe
```

**Re-verification after fixes:** live probe against the production build. Results: 0 widget crashes, 0 server 500s, and the QIE params are present on `/api/memory`.
