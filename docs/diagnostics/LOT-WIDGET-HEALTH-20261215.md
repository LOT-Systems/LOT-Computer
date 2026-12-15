# LOT® WIDGET HEALTH — SCAN REPORT

```
REPORT ID   LOT-WH-20261215-01
ROUTINE     LOT® Widget Health (scheduled)
FIRED       2026-12-15 03:31 UTC
BRANCH      claude/charming-albattani-ypwjvg
BASE        master @ 9f2b88c
STATUS      GREEN — 3 bugs fixed · 2 load optimizations shipped · 0 new type errors
```

---

## 0. SITREP (read this first)

| # | Finding | Severity | Action |
|---|---------|----------|--------|
| 1 | **UserMetricsWidget crashed on every render** — `classifyPhysiologicalCohort()` was called with no arguments (`signals.filter` on `undefined`). The crash tripped the shared `Dashboard` error boundary, so **the whole Dashboard stack (UserMetrics · CorrelatedIndexes · SystemProgress · SystemPulse) showed "Dashboard: Failed to load"** for every R&D/Usership user. It was in the code at least since commit `9364aba` (2026-07-28), and the call had no arguments before that commit too. | CRITICAL | **FIXED** |
| 2 | **MonthlyPulseWidget (the month-to-month reveal) never showed.** It reads `me.joinedAt`, but `/api/me` (`User.useProfileView`) never sent `joinedAt`. `monthNumber` was always 0, so the widget always stayed hidden. | HIGH | **FIXED** |
| 3 | **QuantumEngineWidgets showed blank CARE values.** It read `userIndex.dimensions.selfcare`, but the field is `selfCare`. | MEDIUM | **FIXED** |
| 4 | **SystemProgressWidget is 176 KB minified**, almost all of it static session-log strings, and it sat in the main `app.js` bundle. | HIGH (load) | **FIXED** — lazy chunk |
| 5 | SystemPulseWidget polled `/api/system/pulse` every 10 s from first paint, even while it was below the fold. | LOW (load/DB) | **FIXED** — deferred until it nears the viewport |
| 6 | `recordSignal('micro_game', …)` used a signal source that was not in the type union. | LOW (type) | **FIXED** |

---

## 1. WIRING, DATA STORAGE, TESTING

### 1.1 Inventory — 39 widget components + 1 boundary

Every widget is mounted only from `src/client/components/System.tsx`. There are two layouts:

- **Simple layout** (no paid tag): Time, Memory, Game, Subscribe.
- **Pro layout** (R&D / Usership): everything else, grouped into named `WidgetErrorBoundary` stacks.

| Boundary stack | Widgets | Lazy? |
|---|---|---|
| top | MonthlyPulse, Recipe, Pulse | no |
| Context | ContextualPrompts, ChatCatalyst, Interventions | no |
| Bioethics | ChakraErgonomics, Narrative, GoalJourney, Evolution, InterfaceEvolution | no |
| Check-in / Self-care / Intentions / Subscribe | EmotionalCheckIn, SelfCare, Intentions, Subscribe | no |
| Community | PatternInsights, CohortConnect | no |
| Planning | Planner, Memory, MicroCalculator, MicroGame, MicroImage | no |
| Cosmic / Quantum Sign / Flash Drive / Investor | CosmicUpdate, QuantumSign, FlashDrive, AngelInvestor, CorporatePlan, DemoDay | no |
| Quantum Engine Connect | QuantumEngineWidgets | **LazyMount** |
| Biofield Engine | QuantumState, PatternRecognition, AIFeedback, SignalStream, Integrity | no |
| Dashboard | UserMetrics, CorrelatedIndexes, **SystemProgress**, **SystemPulse** | **LazyMount + React.lazy (new)** |
| Architect / Stats / Calendar / Benchmark | Architect, stats tables, Calendar, Benchmark | no |

### 1.2 Data paths per widget

| Widget | Server API | React-Query hooks | Local storage |
|---|---|---|---|
| Calendar | `/api/logs` | useCreateLog, useLogs | — |
| ContextualPrompts | `/api/logs` | useLogContext | — |
| Memory | `/api/memory` | useMemory, useCreateMemory | 4 keys (session dedupe) |
| QuantumEngineWidgets | `/api/user-profile` | useEnergy, usePersistedState | 2 |
| SystemProgress | `/api/logs`, `/api/system/{deployment-status,feedback-analytics,my-feedback,submit-feedback}`, `/api/user-profile` | useEnergy, useLogs | 1 |
| SystemPulse | `/api/system/pulse` | useLogContext | — |
| UserMetrics | `/api/cohorts`, `/api/me` | useOSStatus/Performance/Version | — |
| Planner, Recipe | via useCreateLog | useCreateLog (+useLogs) | — |
| Intentions | — | useLogContext | **6 keys** |
| MonthlyPulse | (`me` store) | — | 3 (per-user dismiss) |
| Angel/Corporate/DemoDay/Subscribe | — | — | 1 each (switches) |
| All others | read-only from stores (`intentionEngine`, `evolution`, `selfAssembly`, `rewardWidgets`) | various | — |

**Observation:** SystemProgressWidget mixes raw `fetch` calls (33 call sites) with React-Query. Its five `/api/system/*` calls are not cached or deduplicated with the rest of the app. Recommend moving them into `queries.ts` hooks in a later pass.

### 1.3 Type health (`tsc --noEmit`, client)

- Before: **104** errors. After: **96** errors (8 fixed, 0 introduced). Server config: **0** errors.
- Widget errors left over (no runtime impact known, but worth a cleanup pass):
  - `MemoryWidget.tsx:65` reads `insight` from a mutation result typed `{ response }`. Either the type is stale or the field is never sent.
  - `RecipeWidget.tsx:261` passes `MealTime | null` where `string | undefined` is expected.
  - `GoalJourneyWidget.tsx:94-103` has implicit `any`.
  - `SystemProgressWidget.tsx:1398/1420/1442` has a `version` key that is not in the `SESSION_REPORTS` row type.
  - `System.tsx:629`: `weather.humidity` may be null.
- The largest remaining type debt is outside the widgets: `badges.ts` (36 errors, BadgeType union drift) and `intentionEngine.ts` (11).

### 1.4 Tests

No unit or E2E suite covers widgets. The only test script is `test:cold-start`, which needs a live server. **Recommendation:** add one headless smoke test that mounts `<System/>` with a seeded `me` and `intentionEngine` and fails if any `[WidgetErrorBoundary] … crashed` is logged. That test would have caught finding #1 months ago.

---

## 2. WIRING WITH LOT® AI · SYSTEM TAB · PORTRAIT

- **LOT® AI**: AI-facing widgets read through `useLogContext`, `useProfile` and `useOSDiagnostics` (AIFeedback, CohortConnect, Evolution, Narrative, QuantumState, SignalStream, PatternRecognition, UserMetrics). `memoryEngine: 'ai' | 'standard'` is computed server-side in `useProfileView` (Usership tag plus any AI key present).
- **System tab**: all widgets render here. Polling widgets (SystemPulse, ChakraErgonomics) already pause when `document.hidden` or when `isRouteActive('system')` is false. ✔
- **Portrait (personal profile)**: "portrait" exists only as copy (MonthlyPulse messages, Settings, CosmicUpdate). The profile surface is `entries/public-profile.tsx` → `PublicProfile.tsx`, which has **5 type errors**. It reads `version`, `streak` and `patternStrengthIndex` from a profile response type that does not declare them. Check that the public-profile API really returns these fields. If it doesn't, those rows render empty.
- **Fix #2** restores the reveal path: `/api/me` → `me.joinedAt` → `MonthlyPulseWidget.monthNumber`. The field is the user's own join date, sent only to that user.

## 3. WIRING WITH QUANTUM INTENT ENGINE · MEMORY · STORY

- **QIE** (`stores/intentionEngine.ts`): **19 of 39** widgets emit `recordSignal(...)`. The 17 declared sources by volume: energy 26 · intentions 24 · selfcare 15 · journal 13 · qos 12 · mood 11 · planner 7 · log 7 · memory 6 · cohort 5 · calculator 3 · recipe 2 · goals 2 · badges 2 · resilience 1 · astrology 1. Plus `micro_game`, now added to the type.
- **Memory**: MemoryWidget → `/api/memory` → `useCreateMemory`. It dedupes answered questions in `sessionStorage` (capped at 20). ✔
- **Story**: generated server-side (`server/utils/memory/story-generator.ts`, uses `user.joinedAt`). No widget shows Story directly. It reaches the UI only through Narrative/Evolution (`useNarrative`).
- **Fix #3**: the QIE `CARE` dimension now shows in the Quantum Engine Connect panel.

## 4. DATA CONTAINER vs DATA DISPLAY · CONTEXT SYNC · LOG (military style)

| Class | Widgets |
|---|---|
| **Container (writes data)** | Memory, Planner, Recipe, Calendar, ContextualPrompts, SystemProgress (feedback), Intentions, Check-in, Self-care |
| **Interactive display (writes QIE signal only)** | ChakraErgonomics, ChatCatalyst, CohortConnect, GoalJourney, Interventions, MicroCalculator, MicroGame, MicroImage, Narrative, PatternInsights, PatternRecognition, QuantumEngineWidgets, QuantumRandom |
| **Pure display (no write)** | AIFeedback, Angel/Corporate/DemoDay, Architect, Benchmark, CorrelatedIndexes, CosmicUpdate, Evolution, Integrity, InterfaceEvolution, MonthlyPulse, QuantumSign, QuantumState, SignalStream, Subscribe, SystemPulse, Time, UserMetrics |

**Only 5 widgets post to the Log** (Calendar, ContextualPrompts, Planner, Recipe, SystemProgress). Proposal: a single `postFieldEntry(widget, action, ctx)` helper. It would stamp each interaction with synced context (local time · weather · users online) and write it as a terse Log line, for example:

```
0712L · PLANNER · PLAN SET · WX 4°C CLR · 12 ONLINE · ACK
```

That helper would be the one place where display widgets become containers. It also replaces the ad-hoc `useCreateLog` calls. *(Not implemented this run, because it changes what users see. Design proposal only.)*

## 5. MONK LIFESTYLE · LOT® AI AS TRANSPARENCY

The "pure and transparent" principle maps to engineering rules this scan can check:

1. **Nothing hidden fails silently.** Finding #1 broke that rule: a whole stack showed "Failed to load" for months. Error-boundary crashes are already logged to the console. Promote them to a QIE `qos` signal so the system can see its own faults.
2. **No work without presence.** Widgets should compute only while seen. Already true for MicroGame (`useActiveViewport`), SystemPulse, ChakraErgonomics and QuantumEngineWidgets. Now also true for SystemProgress and SystemPulse mount.
3. **Minimal storage footprint.** About 25 localStorage keys across widgets. Intentions alone uses 6. Consolidating them into one namespaced key per user would be simpler to audit and export.

## 6. 15-MONTH MONTH-TO-MONTH REVEAL (Digital UX routine)

- The reveal mechanism is **MonthlyPulseWidget**, which is shown only to Usership users, once per user per month. It was **non-functional until fix #2**.
- `MONTH_MESSAGES` covers months **1–12 only**. Months 13–15 fall back to the generic line. To finish the 15-month arc, add copy for 13, 14 and 15. Copy decision belongs to S-2.
- Feature progression also runs through `stores/evolution.ts` (`$featureUnlocks`, `featureUnlockLevel`) and `$layoutDensity`. These track usage mastery, not calendar months. No widget is calendar-gated except MonthlyPulse.

## 7. LOADING-SPEED OPTIMIZATION (measured)

Production esbuild with the same config as `scripts/build/client.build.ts`, entry `app.tsx`:

| Metric | Before | After | Δ |
|---|---|---|---|
| `app.js` | 1213.2 KB | 761.3 KB | −451.9 KB |
| Critical-path JS (app + static chunks) | 1356.5 KB | 1182.2 KB | **−174.3 KB (−12.9%)** |
| Critical-path JS, gzip -9 | 358.5 KB | 314.2 KB | **−44.3 KB** |
| SystemProgressWidget chunk (deferred) | — | 176.0 KB (45.9 KB gz) | loads near viewport |

How:
- `USERSHIP_TRANSMISSION` moved to `components/usershipTransmission.ts`. ArchitectWidget imported it, and that import kept the whole 176 KB widget in the main bundle. SystemProgressWidget re-exports it for compatibility.
  **Assembly-routine note:** future `USERSHIP_TRANSMISSION` updates go in `usershipTransmission.ts`.
- `SystemProgressWidget` is now loaded through `React.lazy` inside `LazyMount` + `Suspense`. A failed chunk load is caught by the existing `Dashboard` boundary, which has a Retry button.

Next biggest weights in the main bundle: `badges.ts` 207 KB · `intentionEngine.ts` 140 KB · QuantumEngineWidgets 20 KB · PatternRecognition 18 KB. Recommended next steps:
- Lazy-load the Biofield and Stats stacks the same way.
- Split badge definitions (static data) into a dynamic chunk.

## 8. LAG TEST (static audit — buttons · sounds · controls · loading)

| Area | Finding | Verdict |
|---|---|---|
| Timers | 9 `setInterval` in widgets, all with matching `clearInterval`. The cadence is 1 s (Time chime, QuantumRandom), 10 s (MicroCalculator, SystemPulse, QuantumRandom), 15 s (ContextualPrompts), 60 s (SystemProgress) and 2 min (Chakra). | ✔ no leaks |
| Hidden-tab gating | SystemPulse and Chakra skip work when hidden or off-route. TimeWidget runs every 1 s even when hidden. The work is light, but it could use `visibilitychange` alone. | ⚠ minor |
| Query polling | 7 React-Query hooks refetch every 120 s with `refetchIntervalInBackground:false`. | ✔ |
| Sound | **5 separate `AudioContext` singletons** (`utils/sound`, `sovietGameSounds`, `sovietKeyboard`, `sovietChime`, `stores/plannerWidget`). Browsers limit concurrent contexts, and each one has to be resumed after a user gesture. Sharing one context would cut first-sound latency and the risk of a muted widget. | ⚠ recommend |
| Sound toggle | A 300 ms debounce (`isSoundToggling`) guards rapid taps. | ✔ |
| Mount timing | `WidgetErrorBoundary` records per-stack mount time in `window.__LOT_WIDGET_PERF__` and warns above 50 ms. Use it for live lag checks in prod DevTools. | ✔ available |
| Game loop | MicroGame pauses when off-screen (`useActiveViewport`). | ✔ |

*A live headless-browser lag run was not done this cycle, because it needs a seeded DB and server. The numbers above come from static analysis and a production bundle build.*

## 9. WIDGET USAGE DATA LOG — PLATFORM-WIDE

**What exists today:**
- Client-side QIE signal stream (`intentionEngine.signals`, persisted locally) from 19 widgets.
- Server-side Log events from 5 container widgets.
- `os-api.ts` derives "widget balance" from `Log.event` variety (`calculateBalance`, imbalance warnings).

**Gap:** there is no server-side, platform-wide widget-usage table. 20 of 39 widgets emit nothing at all:

> AIFeedback · AngelInvestor · Architect · Benchmark · Calendar\* · CorporatePlan · CorrelatedIndexes · CosmicUpdate · DemoDay · Evolution · Integrity · InterfaceEvolution · MonthlyPulse · QuantumSign · QuantumState · SignalStream · Subscribe · SystemPulse · Time · UserMetrics
> (\*Calendar writes Logs but no QIE signal)

**Proposal:** a privacy-preserving aggregate. Batch `{widget, action, count}` per day per user to a `widget_usage` table. Don't store content. Expose it to admins in `/us` and to the user in Portrait. That gives this routine real numbers to report from the next run on.

---

## 10. CHANGES IN THIS PUSH

| File | Change |
|---|---|
| `src/client/components/UserMetricsWidget.tsx` | Call `classifyPhysiologicalCohort(signals, getUserState(), patterns)`. Fix `.label`→`.archetype` and `.dominant`→`.dominantModule`. |
| `src/server/models/user.ts` | `useProfileView` now includes `joinedAt`. |
| `src/shared/types/index.ts` | `UserProfile.joinedAt?` |
| `src/client/components/QuantumEngineWidgets.tsx` | `selfcare` → `selfCare` |
| `src/client/stores/intentionEngine.ts` | Add `'micro_game'` to the signal source union. |
| `src/client/components/usershipTransmission.ts` | **new**: `USERSHIP_TRANSMISSION` constant. |
| `src/client/components/SystemProgressWidget.tsx` | Import and re-export the transmission constant. |
| `src/client/components/ArchitectWidget.tsx` | Import the transmission from its new module. |
| `src/client/components/System.tsx` | `React.lazy` SystemProgressWidget. LazyMount SystemProgress and SystemPulse. |

**Verification**
- `tsc` server: 0 errors.
- `tsc` client: 104 → 96 errors, none new.
- The production client bundle builds.
- The UserMetrics crash was reproduced in Node (`no-args: THROWS → Cannot read properties of undefined (reading 'filter')`). The fixed call returns `{archetype, dominantModule}`.

**Not done / needs S-2:** month 13–15 reveal copy · Log "field entry" helper · `widget_usage` aggregate table · AudioContext consolidation · widget smoke test.

```
END OF REPORT · LOT-WH-20261215-01
```
