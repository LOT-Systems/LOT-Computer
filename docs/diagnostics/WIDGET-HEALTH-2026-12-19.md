# LOT® WIDGET HEALTH — SCAN REPORT

```
REPORT ID   LOT-WH-20261219-01
ROUTINE     LOT® Widget Health (scheduled, unattended)
DATE        2026-12-19 · 03:31 UTC
BRANCH      claude/charming-albattani-abxfq4
BASE        9f2b88c (Badge Codex v33)
STATUS      GREEN BUILD · 5 FIXES APPLIED · 1 CRITICAL CLEARED
```

---

## 0 · SITREP (BLUF)

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | **CRITICAL** | `analyzeIntentions()` threw `ReferenceError: dayMs is not defined` (P147, `intentionEngine.ts`) for every user with ≥1 QIE signal. Present since `1846b80` (QIE v112). `getOptimalWidget()` → `System.tsx` render → crash goes up to `AppErrorBoundary`. Pattern recognition, the optimal-widget chooser and P147–P151 were all down. | **FIXED** · checked at runtime |
| 2 | HIGH | `UserMetricsWidget` called `classifyPhysiologicalCohort()` with **no arguments** → `signals.filter` on `undefined` → the widget crashes (the "Dashboard" error boundary hides the whole stack: UserMetrics · CorrelatedIndexes · SystemProgress · SystemPulse). It also read `.label` / `.dominant`, which do not exist. | **FIXED** |
| 3 | HIGH | `MonthlyPulseWidget` (the month-to-month reveal) **never shows**. `/api/me` → `useProfileView()` never sent `joinedAt`, so `monthNumber` was always 0. | **FIXED** (`joinedAt` added to the profile view and the `UserProfile` type) |
| 4 | MED | `QuantumEngineWidgets` CARE dimension read `dimensions.selfcare`; the field is `selfCare`. CARE was always blank. | **FIXED** |
| 5 | MED | Load speed: `SystemProgressWidget` alone is 177 KB minified in the first-load bundle (mostly changelog text). | **FIXED** · lazy-split, **−184 KB** first-load JS |
| 6 | MED | Lag: `useLogContext` re-ran a full pass over the unbounded `/api/logs` array in **15 widgets** separately. The `logs = []` default made a new array every render, so the memo recomputed on every render while logs were loading. | **FIXED** · shared cache: one compute per logs ref per hour |
| 7 | LOW | `MicroGameWidget` records QIE source `'micro_game'`, which was missing from the `IntentionSignal.source` union. Type drift only. | **FIXED** (union widened) |

Build: `yarn build` **green**. Client `tsc`: 104 → **95** errors. No new errors; the rest are older, mostly `badges.ts`. Server `tsc`: **0**.

---

## 1 · WIDGET INVENTORY & WIRING MATRIX

39 widget files · 13,169 LOC · 25 `WidgetErrorBoundary` mounts in `System.tsx`.

Legend: iv/clr = setInterval/clearInterval · to = setTimeout · ls = localStorage · api = query/fetch refs · log = Log-write refs · qie = Quantum Intent Engine refs · mem/story = Memory/Story refs · snd = sound refs.

```
WIDGET                      LOC  iv clr  to  ls api log qie mem story snd
AIFeedbackWidget            311   0   0   0   0   1   2   5   2   0    0
AngelInvestorWidget         127   0   0   0   1   0   0   2   2   0    0
ArchitectWidget             295   0   0   0   0   0   0   2   0   2    0
BenchmarkWidget             122   0   0   0   0   1   0   1   0   0    0
CalendarWidget              281   0   0   0   0   4   4   1   0   0    0
ChakraErgonomicsWidget      190   1   1   0   0   0   0   2   0   0    0
ChatCatalystWidget          123   0   0   0   0   1   0   2   0   3    0
CohortConnectWidget         304   0   0   0   0   1   2   5   0   0    0
ContextualPromptsWidget     289   1   1   0   0   2   3   9  11   1    0
CorporatePlanWidget         100   0   0   0   1   0   0   0   2   0    0
CorrelatedIndexesWidget     159   0   0   0   0   1   0   0   0   1    0
CosmicUpdateWidget          250   0   0   0   0   1   0   0   0   0    5
DemoDayWidget               114   0   0   0   1   0   0   1   1   0    1
EvolutionWidget             211   0   0   0   0   1   2   1   1   5    0
GoalJourneyWidget           143   0   0   0   0   1   0   2   0  11    0
IntegrityWidget             476   0   0   0   0   1   0   4   3   0    0
IntentionsWidget            296   0   0   0   6   0   2   9   0   2    0
InterfaceEvolutionWidget    185   0   0   0   0   0   2   0   1   2    0
InterventionsWidget          97   0   0   0   0   1   0   2   0   3    0
MemoryWidget                400   0   0  13   4   6   0   9  26   1    0
MicroCalculatorWidget       208   1   1   1   0   0   0   3   0   0    0
MicroGameWidget             988   1   1   0   0   0   0   2   0   0   36
MicroImageWidget            311   0   0   0   0   0   0   3   0   0    0
MonthlyPulseWidget          142   0   0   3   3   0   0   0   0   0    0
NarrativeWidget             219   0   0   0   0   1   2   2   0  33    0
PatternInsightsWidget       226   0   0   0   0   1   0   4   1   0    0
PatternRecognitionWidget    561   0   0   0   1   1   2  19  10  13    0
PlannerWidget               300   0   0   3   0   1   3   3   0   2    0
QuantumEngineWidgets        651   0   0   0   2   2   0  20   1   5    0
QuantumRandomWidget          81   2   2   0   0   0   0  12   0   0    0
QuantumSignWidget           165   0   0   0   4   1   0  13   1   0    0
QuantumStateWidget          244   0   0   0   0   1   2   6   0   5    0
RecipeWidget                345   0   0   4   0   1   5   2   0   0    0
SignalStreamWidget          145   0   0   1   0   0   2   3   0   0    0
SubscribeWidget              41   0   0   0   1   0   0   0   0   0    0
SystemProgressWidget       2513   3*  2*  1   1  36   1 300  81  24    0
SystemPulseWidget           300   1   1   0   0   1   2   8   0   0    0
TimeWidget                  146   1   1   0   0   0   0   0   0   0    0
UserMetricsWidget           379   0   0   0   0   3   2   5   0   0    0
```
`*` SystemProgressWidget: two of the three `setInterval` hits are changelog strings. Its one real interval is cleaned up (L1557/L1566). **No interval leaks found.**

### 1.1 Wiring checks

| Check | Result |
|---|---|
| Imported but never rendered | none (the only zero-render imports are the `checkRecipeWidget` / `checkPlannerWidget` store helpers, which is expected) |
| Mounted twice | `MemoryWidget`, `MicroGameWidget`, `SubscribeWidget`: one mount in the free-tier layout and one in the paid layout. They are in exclusive branches, so this is OK. |
| Error-boundary coverage | Every System-tab widget sits inside a `WidgetErrorBoundary`. `TimeWidget` and `QuantumRandomWidget` sit bare in the header block (low risk: no network). |
| Grouped boundaries | Some boundaries wrap 4–5 widgets ("Dashboard", "Bioethics", "Planning"), so one crash hides the whole stack. This is how finding #2 stayed hidden. **Rec:** one boundary per widget. |
| setTimeout without cleanup | `MonthlyPulse`, `Planner`, `Recipe`, `Memory` (13). If the widget unmounts early, `setState` runs after unmount. React 18 ignores this and nothing breaks. LOW. |

---

## 2 · LOT® AI · SYSTEM TAB · PORTRAIT

- **System tab:** all 39 widgets mount from `System.tsx`. Free accounts get a slim layout (no AI), and Usership/R&D get the full layout.
- **LOT® AI:** reached through `useCreateMemory` (Memory), `AIFeedbackWidget`, `ChatCatalystWidget` and the server pattern/cohort endpoints. `MemoryWidget` reads `insight` from the `useCreateMemory` response, but the mutation type does not declare it (TS2339). Check that the server really returns `insight`. If it does not, the "advanced memory" insight line never renders.
- **Portrait (`PublicProfile.tsx`):** **no widgets are wired.** It shows the server profile (Memory Story, soul archetype, board profile). It reads `version`, `streak` and `patternStrengthIndex`, which the response type does not declare (5 TS errors). Either the server sends them and the type is stale, or the fields always render empty. **Rec:** confirm against `/api/public/profile` and add a read-only QIE snapshot (archetype · index · month N/15) so the Portrait matches the System tab.

## 3 · QUANTUM INTENT ENGINE · MEMORY · STORY

- QIE writes come from 30+ widgets through `recordSignal(source, …)`. Signals persist in `localStorage` and batch-sync to `/api/quantum-intent/sync`.
- **Critical #1 (cleared):** until this fix, `analyzeIntentions()` threw on the first signal, so all recognized patterns (P1–P151), `getOptimalWidget()`, Self-care/Intentions routing and Pattern Recognition were down. Runtime check after the fix: 1 signal → 1 pattern; 126 signals across 9 sources → 26 patterns, optimal widget = `planner`, cohort = "Sustained Care Operator", selfCare dimension = 67.
- `intentionEngine.ts` still has 10 type errors. Most pass a plain `string` where a source literal is expected (`'ecosystem'` and others), plus `'active'` where only `immediate|soon|next-session|passive` is allowed. These are runtime-tolerant, but they let new sources drift untracked. **Rec:** make `source` a single exported const array and derive the union from it.
- Memory ↔ Story: `NarrativeWidget` (33 refs), `GoalJourneyWidget` (11) and `PatternRecognitionWidget` (13) consume story data. `GoalJourneyWidget` has implicit-`any` goal mapping (3 errors). LOW.

## 4 · DATA CONTAINER vs DATA DISPLAY · CONTEXT SYNC → LOG

| Class | Widgets |
|---|---|
| **Container** (writes user data) | Memory, Intentions, Planner, Calendar, Recipe, Self-care, Check-in, MicroCalculator, MicroImage, AIFeedback, CohortConnect |
| **Display** (read-only) | Time, QuantumRandom, QuantumSign, CosmicUpdate, SystemPulse, SystemProgress, UserMetrics, CorrelatedIndexes, Evolution, InterfaceEvolution, Narrative, GoalJourney, Integrity, Benchmark, Architect, Investor trio |
| **Interactive display** (toggles state, writes nothing) | Weather block (°C/°F · sunrise/sunset · suggestion), Astrology/Psychology/Journey/Biofield cycle, MicroGame, ChakraErgonomics |

**Context sync:** weather, time and users-online are shown in the System header but **are not attached to Log entries.** Only 11 of 39 widgets write to the Log (`log` column). Recommended military-style Log entry, appended automatically on any interactive widget action:

```
[0331Z] WX 4°C CLR HUM62 · ONL 14 · MEM ✓ answered · QIE P26 · ARCH SUSTAINED CARE
```
Proposal: add a `useContextStamp()` hook that returns `{ t, wx, hum, online, phase }` and merge it into `metadata.ctx` in `useCreateLog`. One change, every Log-writing widget inherits it. Not applied in this run: it changes stored data shape and needs owner sign-off.

## 5 · MONK DOCTRINE (pure · transparent)

- Free tier already follows the monk layout: no AI, only essentials.
- Transparency gap: QIE decisions (`optimalWidget.reason`) are passed through `localStorage` keys (`selfcare-quantum-reason`, `intentions-quantum-reason`) but are not always shown. **Rec:** always show the one-line `reason` under any widget the QIE surfaced, so the user sees why it appeared.
- Purity gap: 39 widgets on one tab is the opposite of a monk cell. See §6. The reveal schedule should gate widgets, not only show messages.

## 6 · 15-MONTH UI REVEAL (Digital UX routine)

- `MonthlyPulseWidget` was **dead until today's fix** (finding #3).
- The copy stops at **12 months** (`MONTH_MESSAGES` 1–12, capped at 12, shown as "N / 12 months"). The routine names a **15-month** reveal, so months 13–15 have no copy or gating. **Rec (owner copy decision):** extend to 15 and cap at 15.
- No widget is currently gated by month. Suggested reveal ladder, using the container/display classes above:

| Month | Reveal |
|---|---|
| 0–1 | Time · Weather · Memory · Check-in · Self-care |
| 2–3 | Intentions · Planner · Recipe · Calendar |
| 4–6 | Astrology cycle · Pattern Insights · Narrative · Goal Journey |
| 7–9 | QIE widgets · Biofield · Cohort Connect · Evolution |
| 10–12 | System Pulse · User Metrics · Correlated Indexes · Integrity |
| 13–15 | Architect · System Progress · Benchmark · full cockpit |

## 7 · LOAD SPEED

Production esbuild, `app.tsx` entry, initial static-import graph:

| | Before | After |
|---|---|---|
| First-load JS (minified) | **1357.6 KB** | **1174.1 KB** (−183.5 KB, −13.5 %) |
| `app.js` alone | 765.4 KB (≈196 KB gz) | 509.6 KB (≈128 KB gz) |
| Deferred (lazy) | 4.2 KB | 189.2 KB |

Change: `SystemProgressWidget` and `ArchitectWidget` now load through `React.lazy` + `Suspense fallback={null}`, inside their existing error boundaries. `ArchitectWidget` imports `USERSHIP_TRANSMISSION` from SystemProgressWidget, so both are split together and assembly runs can keep appending to that constant in place. The SW (`public/sw.js`) is network-first for `/js/*`, so the new chunks are cached for offline use with no SW change. Risk: a tab still open from before a deploy may fail to fetch the old chunk. In that case only those two widgets fall back to their boundary.

Next targets (not applied):
- `Logs.tsx`: 120 KB in the shared chunk. Same lazy treatment (Log tab only).
- `SystemProgressWidget` changelog arrays (~170 KB of strings): move them to `/public/*.json` and fetch on expand.
- `/api/logs` has **no LIMIT** (see `queries.ts` comment). Every logs-derived memo (15 `useLogContext` + 16 `useLogs` consumers) grows with account age. Page it server-side (for example, last 90 days plus aggregates).

## 8 · LAG TEST (static, no live device)

| Surface | Result |
|---|---|
| Buttons / controls | Click handlers do state toggles only. No sync heavy work found on click paths except `getOptimalWidget()` in System render, which was throwing and is now fixed and memoized on `[logs]`. |
| Sounds | `utils/sound.ts` keeps one lazily created `AudioContext` in a ref, so clicks do not create new contexts. `MicroGameWidget` (36 sound refs) gates its loop on viewport visibility. OK. |
| Loading | `useLogContext` ×15 recompute removed (finding #6). The analyzer cooldown (5 min) was being skipped because the throw happened before `lastAnalysis` was written. It now holds, so that also cuts repeated work. |
| Timers | All 9 widgets with `setInterval` clear it on unmount. |
| Not measured | Real frame timing and INP. That needs a seeded DB plus Playwright on a running server, which this environment does not have. **Rec:** add `scripts/tests/widget-lag.ts` (Playwright + `PerformanceObserver` long-task capture) against staging. |

## 9 · WIDGET USAGE DATA LOG (platform-wide)

- There are **no `widget_*` Log events** anywhere in client, server or shared.
- The closest dataset is the QIE signal stream (`recordSignal(source, signal)`), which syncs per user to `/api/quantum-intent/sync`. That is where platform-wide widget usage can be read.
- This routine has no production DB access, so usage counts are **not included**. **Rec:** an admin endpoint `GET /api/admin/widget-usage?days=30` that aggregates synced signals by `source` (DAU per widget, signals per widget, last-seen), shown in the `/us` admin view. This report's §1 matrix can then gain a "30d usage" column.

---

## 10 · CHANGESET

| File | Change |
|---|---|
| `src/client/stores/intentionEngine.ts` | P147: undefined `dayMs` → `dayAgo` (critical). `'micro_game'` added to the source union. |
| `src/client/components/UserMetricsWidget.tsx` | Pass `signals · userState · patterns` to `classifyPhysiologicalCohort`. Render `archetype` / `dominantModule`. |
| `src/client/components/QuantumEngineWidgets.tsx` | `dimensions.selfcare` → `selfCare`. |
| `src/server/models/user.ts` | `useProfileView()` now returns `joinedAt`. |
| `src/shared/types/index.ts` | `UserProfile.joinedAt?`. |
| `src/client/components/System.tsx` | Lazy-load `SystemProgressWidget` and `ArchitectWidget` with Suspense. |
| `src/client/hooks/useLogContext.ts` | Shared WeakMap cache keyed by (logs ref, hour) and a stable empty-array default. |

## 11 · VERIFICATION

```
yarn build                      PASS (client + server)
tsc -p tsconfig.json            104 → 95 errors (0 new; remainder pre-existing)
tsc -p tsconfig.server.json     0 errors
QIE runtime harness (node)      analyzeIntentions / getOptimalWidget /
                                classifyPhysiologicalCohort / getUserIndex — PASS
                                (pre-fix: ReferenceError dayMs reproduced)
Bundle metafile diff            first-load −183.5 KB
```

## 12 · OPEN ITEMS FOR OWNER

1. Approve the Log context stamp (`metadata.ctx`) for military-style sync (§4).
2. Copy for months 13–15 and month-gated reveal (§6).
3. Server: confirm that the `insight` field (Memory) and `version`/`streak`/`patternStrengthIndex` (Portrait) are really sent (§2).
4. Add LIMIT/paging to `/api/logs` (§7).
5. Widget-usage admin endpoint (§9).
6. Split grouped `WidgetErrorBoundary`s into one per widget (§1.1).

```
END REPORT · LOT-WH-20261219-01 · GREEN
```
