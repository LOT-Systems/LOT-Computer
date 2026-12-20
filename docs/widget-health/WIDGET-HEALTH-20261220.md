# LOT® Widget Health — SITREP 2026-12-20

```
ROUTINE   : LOT® Widget Health (scheduled, unattended)
BRANCH    : claude/charming-albattani-8i4k57
BASE      : 9f2b88c (Badge Codex v33)
SCOPE     : 45 widget surfaces on the System tab + Portrait (/u/:id) + QIE store
BUILD     : GREEN (client build ok, tsc 104 errors before = 104 after, 0 new)
STATUS    : 3 FIXES APPLIED · 1 PERF WIN · 9 OPEN ITEMS
```

---

## 0. Bottom line

| # | Item | Severity | State |
|---|------|----------|-------|
| F1 | Code-split `SystemProgressWidget` (181 KB of assembly-log strings) out of the main bundle | PERF | **FIXED** |
| F2 | Intentions widget mounted, then **unmounted on the next System re-render** | BUG | **FIXED** |
| F3 | `QuantumRandomWidget` ran side effects inside a `setState` updater (double QIE signal under StrictMode) | BUG | **FIXED** |
| O1 | Subscribe block in the paid layout can never render, and rolls `Math.random()` on every render | DEAD CODE | open |
| O2 | `badges.ts` (213 KB) shipped to the public Portrait for 3 helper functions | PERF | open |
| O3 | `Logs.tsx` (123 KB) loaded eagerly with the System tab | PERF | open |
| O4 | 5 separate `AudioContext` singletons | LAG | open |
| O5 | 22 of 45 widgets emit no QIE signal and none post to the Log | WIRING | open |
| O6 | Shared error boundaries: one widget crash blanks the whole stack | RESILIENCE | open |
| O7 | Only 6 of 45 widgets respect `featureUnlocks`; no 15-month reveal schedule exists in code | UX | open |
| O8 | Duplicate object keys in `badges.ts` (`elixir_found`, `quarter_drop`) | DATA | open |
| O9 | `client:js:build:metafile` doesn't write a metafile, and builds unminified | TOOLING | open |

---

## 1. Fixes applied this run

### F1 — SystemProgressWidget lazy chunk
- `USERSHIP_TRANSMISSION` moved to `src/client/components/usershipTransmission.ts`. `SystemProgressWidget` re-exports it, so existing imports still work. `ArchitectWidget` now imports the new module directly, so it no longer pulls the widget in.
- `System.tsx`: `React.lazy(() => import('./SystemProgressWidget'))`, wrapped in the existing `LazyMount` (viewport-gated) and `Suspense fallback={null}`.

| Bundle (production, minified) | Before | After | Δ |
|---|---|---|---|
| `app.js` raw | 783 KB | **540 KB** | −31% |
| `app.js` gzip | 200 KB | **134 KB** | −33% |
| `SystemProgressWidget-*.js` | (inside app.js) | 181 KB, loaded on scroll | — |

### F2 — Intentions show/hide
Before: an IIFE in the render path re-rolled a random 2–3 day cooldown **and** re-wrote `intentions-last-shown = now` on every render. On the next System re-render (clock tick, weather, users online), the fresh timestamp made `cooldownPassed = false`, so the widget unmounted seconds after it appeared, for any user without a stored intention.
After: the decision is latched once per mount (`intentionsLatch` ref). The timestamp is written once, when the widget is shown. Rules are unchanged: has intention, QIE suggests it, or cooldown passed.

### F3 — QuantumRandom pure updater
`setNumber`, `setCountdown` and `recordSignal('calculator','quantum_random')` were called inside the `setRemaining(prev => …)` updater. Updaters must be pure, and React may call them twice, which double-logged the signal. The countdown now lives in a ref, and the side effects run in the interval body.

---

## 2. Widget wiring matrix

Legend: **sig** = `record*Signal()` calls into the QIE (`intentionEngine.ts`) · **log** = writes to the Log (`useCreateLog`/`/api/logs`) · **ls** = localStorage touches · **int** = `setInterval`s.

| Widget | sig | log | ls | int | Notes |
|---|---|---|---|---|---|
| Calendar | 1 | 4 | 0 | 0 | Full loop: QIE + Log + "Next:" surface |
| Planner | 1 | 3 | 0 | 0 | Full loop |
| Recipe | 1 | 4 | 0 | 0 | Full loop |
| SelfCareMoments | 1 | 4 | 7 | 0 | Full loop; heavy localStorage in render path |
| ContextualPrompts | 2 | 1 | 0 | 15 s | |
| SystemProgress | 14 | 1 | 1 | 60 s | Now lazy |
| QuantumEngineWidgets | 7 | 0 | 2 | 0 | LazyMount ✔ |
| CohortConnect | 4 | 0 | 0 | 0 | |
| PatternInsights | 3 | 0 | 0 | 0 | unlock-gated ✔ |
| MicroCalculator / MicroImage | 2 | 0 | 0 | 10 s / 0 | |
| Memory | 1 | 0 | 4 | 0 | 13 timeouts; unlock-gated ✔ |
| Narrative (Story) | 1 | 0 | 0 | 0 | unlock-gated ✔ |
| Intentions | 1 | 0 | 6 | 0 | F2 fixed |
| Chakra / ChatCatalyst / GoalJourney / Interventions / MicroGame / QuantumRandom / UserMetrics / EnergyCapacitor / EmotionalCheckIn | 1 | 0 | – | various | |
| **No QIE signal, no Log:** AIFeedback, AngelInvestor, Architect, Benchmark, CorporatePlan, CorrelatedIndexes, CosmicUpdate, DemoDay, Evolution, Integrity, InterfaceEvolution, MonthlyPulse, PatternRecognition, QuantumSign, QuantumState, SignalStream, Subscribe, SystemPulse, Time, MoodAnalytics, FlashDrive, FourDimensionalUI | 0 | 0 | | | Read-only displays; fine for pure display, but the interactive ones (QuantumSign, CosmicUpdate, Time chime, MonthlyPulse) should emit |

### 2.1 LOT® AI / System tab / Portrait
- **AI**: no widget calls a server LLM directly. `AIFeedbackWidget` is a local heuristic over `intentionEngine` state (its name suggests more). Server AI reaches widgets only through Memory prompts, `useNarrative`, and `useStoryGeneration`.
- **System tab**: all 45 widgets are mounted from `System.tsx`. The free layout mounts 3 (Memory, Game, Subscribe). The paid layout mounts everything, with all imports static except QIE Connect (LazyMount) and now SystemProgress.
- **Portrait (`PublicProfile.tsx`)**: reads Memory Engine stats and the Memory Story behind privacy toggles. No QIE or widget state is exposed (correct for privacy). But it imports `#client/utils/badges` for 3 helpers, which drags in the 213 KB badge table (O2).

### 2.2 QIE / Memory / Story
- QIE signals persist to localStorage (`intention-signals`, `user-index`, coalesced writes) and sync to the server via `POST /api/quantum-intent/sync` (`api.ts:3661`).
- Memory → QIE: `MemoryWidget` records the signal on answer ✔. Story → QIE: `NarrativeWidget` 1 signal ✔.
- Gap: Memory and Story answers don't post a Log line, so the Log, the human-readable record, misses them. QIE sees them; the user doesn't.

---

## 3. Data container vs data display → Log doctrine

A proposal for O5, in keeping with the monk / transparent-life principle: every interactive widget writes **one terse Log line per deliberate act**, with synchronized context, in military communication format:

```
0731Z · TIME 07:31 · WX +4℃ CLEAR · ONLINE 12 · SELFCARE · BREATHE 4-7-8 · COMPLETE
1915Z · TIME 19:15 · WX +1℃ FOG   · ONLINE 30 · INTENT · SET · "Quiet evening"
```

- Use `useCreateLog({ event: 'widget_act', metadata: { widget, act, wx, online, tz } })`.
- **Containers** (Memory, Planner, Calendar, Recipe, Intentions, SelfCare, Check-in) post on act.
- **Displays** (Time, Pulse, Integrity, Metrics…) never post. They are read-only mirrors, which keeps the Log quiet and truthful.
- One helper, `postWidgetAct()`, should own the format so lines stay uniform. Suggested next build.

---

## 4. 15-month reveal audit (Digital UX routine)

- `stores/evolution.ts` exposes `featureUnlocks`, used by only **6** surfaces: PatternInsights, MoodAnalytics, Narrative, Memory, Intentions, InterfaceEvolution (plus Sync and EvolutionMilestoneToast).
- **No month-indexed reveal schedule exists in code.** A paid user on day 1 sees all ~45 widgets at once, the opposite of a gradual build-up.
- Recommendation: add a `REVEAL_SCHEDULE: Record<widgetId, monthIndex 0–14>` and gate the mount in `System.tsx` with `monthsSince(me.createdAt) >= REVEAL_SCHEDULE[id]`. This also cuts first paint for new users. A draft order would put core essentials (Time, Weather, Memory, Recipe) at month 0 and Architect / Benchmark / Investor at month 12–14. This needs your call on the ordering, so it isn't implemented.

---

## 5. Loading speed

Production chunk map (after F1):

| Chunk | Size | Contents | Action |
|---|---|---|---|
| app.js | 540 KB | Logs.tsx 123 KB, easter-eggs 24 KB, SelfCare 22 KB, QIE widgets 20 KB… | O3: lazy-load the Logs tab |
| shared chunk | ~265 KB | **badges.ts 213 KB**, constants, qrcode | O2: split badge helpers / table |
| vendor | ~195 KB | react-dom, tailwind-merge, dayjs | ok |
| intentionEngine | ~144 KB | QIE store | ok (needed for System) |
| about.js | 441 KB | About.tsx (static wiki text) | consider JSON fetch |

The free-tier System tab still downloads all 45 widgets' code, though it renders only 3. Lazy imports per stack would fix that.

---

## 6. Lag test (static, per-control)

A live browser test wasn't possible: there are no DB credentials in this container, so the server can't boot. This section is a code-path audit instead.

| Control | Path | Finding |
|---|---|---|
| Sound/Radio toggle | `System.tsx` onChildrenClick | 300 ms re-entrancy guard ✔ |
| Temperature / Sunrise / Mirror / Breathe | local state + nanostores | sync, no I/O ✔ |
| Time chime | `TimeWidget` 1 s interval + visibilitychange | ok; could align to minute boundary to save 59 ticks/min |
| QuantumRandom | **2 × 1 s intervals** + 10 s | 2 re-renders/s while visible; not viewport-gated → gate with `useInViewport` |
| LoadingDots | 500 ms | only while loading ✔ |
| SystemPulse 10 s / ContextualPrompts 15 s / Chakra 2 min / MicroCalc 10 s | not viewport- or tab-gated | gate on `document.visibilityState` |
| MicroGame | viewport-gated ✔ | |
| Sounds | 5 independent `AudioContext`s (sound, sovietChime, sovietKeyboard, sovietGameSounds, plannerWidget) | O4: share one context; each one adds resume latency on first tap (iOS) |
| Render path | Self-care & Intentions IIFEs read/write localStorage on every System render | F2 fixed Intentions; Self-care should be memoized the same way |

All intervals found have matching `clearInterval` cleanups ✔.

---

## 7. Platform widget usage log

Platform-wide usage data lives in production Postgres (`logs.event`, QIE sync payloads), which this unattended run can't reach. To query it, here are the signal sources currently emitted:
`calendar, selfcare (chakra_scan_*), journal (connection_accepted), mood (cohort_*, prompt_*, intervention_*), intentions (goals_viewed, intention_set), calculator (quantum_random)` plus Log events `calendar_entry`, planner, recipe and self-care entries.
Suggested query:
`SELECT event, date_trunc('day', created_at) d, count(*) FROM logs WHERE created_at > now() - interval '30 days' GROUP BY 1,2 ORDER BY 2 DESC, 3 DESC;`

---

## 8. Verification

```
yarn install --frozen-lockfile      OK
tsc --noEmit (before / after)       104 / 104 errors, all pre-existing, none in touched lines
NODE_ENV=production client build    OK
app.js gzip                         200 KB → 134 KB
SystemProgressWidget chunk          emitted, 181 KB
```

Files touched: `System.tsx`, `SystemProgressWidget.tsx`, `ArchitectWidget.tsx`, `QuantumRandomWidget.tsx`, `usershipTransmission.ts` (new).

*Next run: verify O1–O9, re-measure bundles, diff the wiring matrix.*
