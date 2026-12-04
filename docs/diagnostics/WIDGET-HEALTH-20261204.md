# LOT® Widget Health Scan — 2026-12-04

Scheduled widget health scan. It covers wiring, data storage, loading speed and lag, run against branch `claude/charming-albattani-0581gz` (base `9f2b88c`).

## 0 · Summary

| Check | Result |
|---|---|
| Widgets inventoried | **39** exported widgets in 38 `*Widget*.tsx` files (12.4k LOC) |
| Mounted | 39 / 39 mounted, all in `System.tsx`. No orphans. |
| Error-boundary coverage | 25 `WidgetErrorBoundary` blocks. 3 mounts sit outside a boundary: `TimeWidget` ×2 (L444, L616) and `QuantumRandomWidget` (L617). |
| Server typecheck (`tsconfig.server.json`) | **0 errors** ✅ |
| Client typecheck (`tsconfig.json`) | 104 → **94** errors (−10). This run added no new errors. The rest are older, mostly `utils/badges.ts` (36) and `stores/intentionEngine.ts` (8). |
| Client build (`client:js:build`, prod) | **PASS** ✅ |
| Runtime bugs found and fixed | **4** (1 crash, 1 dead widget, 2 wrong/missing data) |
| Automated tests | None exist for widgets. The only test script is `test:cold-start`, which needs a live host. |
| Runtime lag test in a browser | **Not run.** The container has no Postgres or `.env`, so the app can't boot. Lag findings below come from reading the code. |

## 1 · Bugs fixed in this push

| # | Widget | Bug | Impact | Fix |
|---|---|---|---|---|
| 1 | `UserMetricsWidget` (System → Dashboard) | `classifyPhysiologicalCohort()` was called with **no arguments**. The function runs `signals.filter(...)`, which throws a TypeError during render. The widget then read `.label` and `.dominant`, and neither field exists. | **The whole "Dashboard" boundary crashed.** That boundary also wraps `CorrelatedIndexesWidget`, `SystemProgressWidget` and more. Users saw the error fallback instead of the CQGS dashboard. The bug dates from before the perf memo commit `9364aba`; that commit only moved the call into `useMemo`. | The call now passes `(signals, getUserState(), recognizedPatterns)` and the widget renders `.archetype` and `.dominantModule`. |
| 2 | `MonthlyPulseWidget` (month-by-month reveal) | It reads `user.joinedAt`, but `/api/me` (`useProfileView()`) never sent `joinedAt`. | `monthNumber` was always 0, so the **monthly reveal never showed for anyone**. | `joinedAt` is now in the `useProfileView()` field list, and `UserProfile` has an optional `joinedAt`. |
| 3 | `QuantumEngineWidgets` (QOS 6D index) | It rendered `dimensions.selfcare`, but the field is `selfCare`. | The CARE row was always blank. | Key fixed. |
| 4 | `MemoryWidget` + `useCreateMemory` | The client type for the mutation dropped `insight`, which the server returns at `api.ts` ~L2603. | Type-only: the insight path worked at runtime but wasn't type-checked. | Response type is now `{ response; insight? }`. |
| 5 | `MicroGameWidget` | It records QIE signals with source `'micro_game'`, which wasn't in the `IntentionSignal['source']` union. | Type-only. | `'micro_game'` added to the union. |
| 6 | `RecipeWidget` | Passed `MealTime \| null` to a parameter typed `string \| undefined`. | Type-only. | `?? undefined`. |

## 2 · Wiring matrix (counted with grep)

Columns: **QIE** = `recordSignal`, `recordOSSignal` or `intentionEngine` references · **Log** = writes to the Log · **Mem** = Memory or Story references · **Snd** = sound calls · **Int/Clr** = `setInterval` / `clearInterval`.

| Widget | QIE | Log | Mem | Snd | Int/Clr |
|---|---|---|---|---|---|
| AIFeedback | 2 | – | 2 | – | – |
| AngelInvestor | **0** | – | 2 | – | – |
| Architect | 2 | – | – | – | – |
| Benchmark | 1 | – | – | – | – |
| Calendar | 1 | ✅ | – | – | – |
| ChakraErgonomics | 2 | – | – | – | 1/1 |
| ChatCatalyst (LOT AI) | 2 | – | – | – | – |
| CohortConnect | 5 | – | – | – | – |
| ContextualPrompts | 3 | ✅ | 12 | – | 1/1 |
| CorporatePlan | **0** | – | 2 | – | – |
| CorrelatedIndexes | **0** | – | 1 | – | – |
| CosmicUpdate | **0** | – | – | – | – |
| DemoDay | **0** | – | 1 | – | – |
| Evolution | **0** | – | 1 | – | – |
| GoalJourney | 2 | – | 2 | – | – |
| Integrity | 4 | – | 3 | – | – |
| Intentions | 2 | – | 2 | – | – |
| InterfaceEvolution | **0** | – | 2 | – | – |
| Interventions | 2 | – | – | – | – |
| Memory | 3 | – | 26 | – | – |
| MicroCalculator | 3 | – | – | – | 1/1 |
| MicroGame | 2 | – | – | 35 | 1/1 (stops when off-screen) |
| MicroImage | 3 | – | – | – | – |
| MonthlyPulse | **0** | – | – | – | – |
| Narrative (Story) | 2 | – | 9 | – | – |
| PatternInsights | 4 | – | 1 | – | – |
| PatternRecognition | 5 | – | 23 | – | – |
| Planner | 2 | ✅ | – | – | – |
| QuantumEngine (×n) | 11 | – | 1 | – | – |
| QuantumRandom | 2 | – | – | – | 2/2 |
| QuantumSign | **0** | – | 1 | – | – |
| QuantumState | 2 | – | 5 | – | – |
| Recipe | 2 | ✅ | – | – | – |
| SignalStream | 3 | – | – | – | – |
| Subscribe | **0** | – | – | – | – |
| SystemProgress | 180 (changelog text) | 1 | 93 | – | 1/1 |
| SystemPulse | 2 | – | – | – | 1/1 |
| Time | **0** | – | – | – | 1/1 |
| UserMetrics | 4 | – | – | – | – |

**Findings**
- **Every interval has a matching cleanup.** No timer leaks were found.
- **12 widgets send nothing to QIE** (marked **0**). Most only display data (Time, Subscribe, CorporatePlan, DemoDay, AngelInvestor), which is expected. `CosmicUpdate`, `QuantumSign`, `Evolution` and `MonthlyPulse` are interactive (dismiss or reveal), and those actions aren't recorded as signals.
- **Only 4 widgets write to the Log** (Calendar, Planner, Recipe, ContextualPrompts). There is no shared "context stamp" for Log entries.
- **LOT AI:** only `ChatCatalystWidget` calls AI directly. Memory and Narrative use the server's AI through their APIs.
- **Portrait (`PublicProfile.tsx`):** no widget is mounted there and there are no QIE references. Portrait shows only badge progress from `utils/badges`. QIE archetype and UserIndex data doesn't reach the Portrait.

## 3 · Data storage

- **QIE signals and UserIndex live only in the browser** (`localStorage` keys `intention-signals` and `user-index`), with a write batched after rapid signals. **Nothing syncs to the server.** So there is **no platform-wide data log of widget usage**: usage stays on each device and is lost when the cache is cleared or the user switches device.
  - This fits the private, transparent "monk" model: the system never leaves the device without the user knowing.
  - But it rules out a platform-wide usage log. The closest server-side tool is `GET /admin-api/widget-diagnostic`, which only checks whether data exists for community widgets.
- `MemoryWidget` keeps answered question IDs in `sessionStorage` (capped at 20). Memory answers persist on the server through `/api/memory/answer`.
- `MonthlyPulseWidget` stores dismissals per user per month in `localStorage` (`lot_pulse_<id>`).

## 4 · Month-by-month UI reveal (15-month routine)

- With fix #2, the month reveal works for the first time. Users with a `joinedAt` set will see the pulse for the current month on their next load.
- **Gap:** the copy and progress bar stop at **12 months** (`Math.min(monthNumber, 12)`, "x / 12 months"). Months 13–15 of the 15-month routine show "Month 12:" with a generic message. 3 more entries in `MONTH_MESSAGES` and a 15-month denominator are needed. I left this alone because it is product copy.
- How dense the layout and theme look is driven by `stores/evolution.ts`, based on earned progress rather than months. The two systems aren't linked yet.

## 5 · Loading speed

Prod build, sizes after gzip -9:

| Bundle | Raw | Gzip |
|---|---|---|
| `app.js` | 730 KB | 184 KB |
| `about.js` | 442 KB | 130 KB |
| largest shared chunk | 238 KB | 58 KB |

Biggest modules inside `app.js` (minified):

| Module | KB |
|---|---|
| `utils/badges.ts` (843-badge codex) | **207** |
| `components/SystemProgressWidget.tsx` (changelog text) | **177** |
| `react-dom` | 127 |
| `components/Logs.tsx` | 120 |
| everything else | < 25 each |

**Recommendations** (not applied, because they change how the self-assembly files are laid out):
1. **Load `SystemProgressWidget` only when needed** (`React.lazy` + `Suspense` inside its current boundary). About 177 KB raw, roughly 45 KB gzip, would leave the first load. First, `USERSHIP_TRANSMISSION` must move to a small module of its own: `ArchitectWidget` imports it and would otherwise keep the whole file in the main bundle. That touches how the benchmark skill updates the file.
2. **Split `badges.ts`.** Keep the award and progress logic in the main bundle and load the badge definitions only when the Log or badge screens open (about 207 KB).
3. `app.tsx` currently has only **1** lazy import. Below-the-fold System stacks (Dashboard, Quantum Engine) are good candidates for lazy loading.

## 6 · Lag check (from reading the code)

- **Sounds:** `sound.ts`, `sovietGameSounds`, `sovietKeyboard` and `sovietChime` each create one AudioContext and reuse it. No per-click AudioContext was found. There are 4 contexts in total; browsers allow about 6. Merging them into 1 would save memory on iOS.
- **Game loop:** gated by `useActiveViewport`, so it pauses when off-screen ✅.
- **Re-renders:** the perf memo pass in `9364aba` (SignalStream, UserMetrics) holds. The UserMetrics memo now also tracks `recognizedPatterns`.
- Buttons and controls couldn't be timed in a real browser this run, because the app can't boot without a database. To run the old headless harness (1000 signals + 500 logs, System↔Log switch), see commit `9364aba`.

## 7 · Ideas for next runs (not built)

- **"Context stamp" for the Log:** one helper (`stampContext()`) that adds local time, weather (already cached by the weather store) and users online (`/api/me` → `usersOnline`) to Log entries from interactive widgets. Short, military-style one-line format, e.g. `0412Z · 3°C CLR · 7 ONLINE · PLANNER: TASK SET`. This would bring the 35 widgets that don't write to the Log into one shared format.
- **Opt-in usage sync:** a small server endpoint that stores widget *counts* per day, not content. That would give the platform-wide usage log while keeping the local-first, transparent stance (shown and toggled in Settings).
- **Portrait:** show the archetype from QIE and the 6D UserIndex, which UserMetrics can now display correctly after fix #1.
- **Error boundaries:** wrap `TimeWidget` and `QuantumRandomWidget` too.

## 8 · Files changed

```
src/client/components/UserMetricsWidget.tsx     crash fix: QIE cohort args + field names
src/client/components/QuantumEngineWidgets.tsx  selfcare → selfCare
src/client/components/RecipeWidget.tsx          null → undefined
src/client/queries.ts                           memory answer response type
src/client/stores/intentionEngine.ts            'micro_game' signal source
src/server/models/user.ts                       /api/me now includes joinedAt
src/shared/types/index.ts                       UserProfile.joinedAt?
docs/diagnostics/WIDGET-HEALTH-20261204.md      this report
```
