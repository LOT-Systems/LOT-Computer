# LOT® Widget Health Scan — 2026-11-29

**Report ID:** LOT-WH-20261129-01 · **Mode:** scheduled routine (unattended) · **Branch:** `claude/charming-albattani-hgw9o9`
**Scope:** 52 widget surfaces (46 widget components + 6 `stats/*`) · ~15.1k LOC · `System.tsx` (1,071 LOC) as the mount host

```
STATUS ............ AMBER → GREEN after this push
CRITICAL .......... 2 found · 2 fixed
HIGH .............. 3 found · 3 fixed
MEDIUM ............ 3 found · 1 fixed · 2 logged
TSC (strict) ...... 104 → 95 errors (−9, zero new; all remaining pre-existing, outside the fixes)
CLIENT BUILD ...... GREEN (esbuild prod) · app.js 729,837 → 730,358 B (+521 B, comments/latch) · 184.7 kB gz
SERVER BUILD ...... GREEN (tsc + ESM fix)
RUNTIME LAG TEST .. NOT RUN — needs Postgres + seeded session; static timer/render audit done instead
```

---

## 1 · SITREP (most severe first)

| # | Sev | Widget / file | Finding | Action |
|---|---|---|---|---|
| 1 | **CRITICAL** | `UserMetricsWidget.tsx:98` | `classifyPhysiologicalCohort()` called with **no arguments**; it does `signals.filter(...)` → `TypeError` on every render. The throw is caught by the **Dashboard** boundary, so the whole stack — UserMetrics, CorrelatedIndexes, SystemProgress, SystemPulse — was replaced by the fallback for every paid user. It also read `.label`/`.dominant`, which don't exist on the type (`archetype`/`dominantModule`). | **FIXED** — pass `(signals, userState, recognizedPatterns)` and read the real fields. |
| 2 | **CRITICAL** | `QuantumRandomWidget.tsx` → QIE → `Log` table → LOT® AI | Two QRNG generators recorded a `calculator/quantum_random` signal on every cycle (mean countdown 22.5 s → **~320 signals/h** while the tab is open). QIE keeps only `MAX_SIGNALS = 1000`, so **within ~3 h the buffer held almost nothing but ambient noise**. Real mood, memory and self-care signals got pushed out, `dominantModule` drifted to `calculator`, and the User Index was skewed. Every signal is also written to Postgres as a `quantum_intent_signal` Log row (`/api/quantum-intent/sync`). Those rows feed the **Story** context (`api.ts:4967`, top-10 QIE logs) and the **Memory question generator** (`question-generator.ts:903`), so LOT® AI got noise as "context". | **FIXED** — at most one signal per hour, primary generator only. Ticker paused off-tab (`document.hidden \|\| !isRouteActive('system')`). Side effects moved out of the `setState` updater, which StrictMode calls twice. |
| 3 | HIGH | `MonthlyPulseWidget.tsx` ← `/api/me` | The month-to-month reveal widget reads `user.joinedAt`, but `useProfileView()` never picked that field → `monthNumber` was always 0 → **the pulse never showed for anyone**. | **FIXED** — `joinedAt` added to `useProfileView()` (used only by `/api/me`, the user's own record) and to the `UserProfile` type. |
| 4 | HIGH | `QuantumEngineWidgets.tsx:472` | The CARE row read `userIndex.dimensions.selfcare`; the field is `selfCare` → it always showed blank. | **FIXED** |
| 5 | HIGH | `System.tsx` Intentions block | On first render the block set `intentions-last-shown = now` in localStorage. On the next System re-render (any logs or store change) it saw the cooldown as not passed and **unmounted IntentionsWidget mid-interaction** (unless an intention was already saved). The cooldown was also re-randomised on every render. | **FIXED** — a session latch (`intentionsShownRef`): once shown, it stays shown. |
| 6 | MED | `ChakraErgonomicsWidget.tsx` | `recordSignal()` was called **during render**, writing the `intentionEngine` atom mid-render. That re-renders the 7 QIE subscribers before paint (lag spike on System mount). | **FIXED** — moved into a mount `useEffect`. |
| 7 | MED | `MicroCalculatorWidget.tsx` | 10 s poll ran off-tab and off-route. | **FIXED** — tab/route gated. |
| 8 | MED | `System.tsx` Subscribe (pro layout) | Dead code: the pro layout only renders for Usership/R&D, and the block returns `null` for exactly those tags. Its `Math.random() < 0.2` would also flicker on re-render if it ever became reachable. | LOGGED — harmless; remove when convenient. |
| 9 | MED | `System.tsx` Self-care block | localStorage writes inside render (`selfcare-quantum-reason`). They're idempotent, so no visible bug. | LOGGED |
| 10 | LOW | `MemoryWidget.tsx:65` / `queries.ts` | `useCreateMemory` response type lacked `insight` (the server returns it). | **FIXED** (type only) |
| 11 | LOW | `System.tsx:624` | `weather.humidity` possibly null in the comparison. | **FIXED** |

---

## 2 · Wiring map — widgets × LOT® AI × QIE × Memory × Story × Log

Legend: ● present · · absent · *Memory/Story columns are heuristic (keyword match), meant for orientation, not proof of a data path.

| Widget | LOC | Log write | AI | QIE | Memory* | Story* | Timers set/clear | Off-tab gated |
|---|---:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| AIFeedbackWidget | 311 | · | ● | ● | ● | · | 0/0 | — |
| AngelInvestorWidget | 127 | · | · | · | ● | · | 0/0 | — |
| ArchitectWidget | 295 | · | · | ● | · | ● | 0/0 | — |
| BenchmarkWidget | 122 | · | · | ● | · | · | 0/0 | — |
| CalendarWidget | 281 | ● | · | ● | · | · | 0/0 | — |
| ChakraErgonomicsWidget | 193 | · | ● | ● | · | · | 1/1 | ● |
| ChatCatalystWidget | 123 | · | · | ● | · | ● | 0/0 | — |
| CohortConnectWidget | 304 | · | · | ● | · | · | 0/0 | — |
| ContextualPromptsWidget | 289 | ● | · | ● | ● | ● | 1/1 | ● |
| CorporatePlanWidget | 100 | · | ● | · | ● | · | 0/0 | — |
| CorrelatedIndexesWidget | 159 | · | · | · | · | ● | 0/0 | — |
| CosmicUpdateWidget | 250 | · | ● | · | · | · | 0/0 | — |
| DemoDayWidget | 114 | · | · | · | ● | · | 0/0 | — |
| EmotionalCheckIn | 404 | · | ● | ● | · | ● | 0/0 | — |
| EnergyCapacitor | 226 | · | · | ● | ● | ● | 0/0 | — |
| EvolutionMilestoneToast | 125 | · | · | · | · | · | 1/1 | ● |
| EvolutionWidget | 211 | · | · | · | ● | ● | 0/0 | — |
| FlashDriveManifest | 120 | · | · | · | · | · | 0/0 | — |
| FourDimensionalUI | 130 | · | · | · | ● | ● | 0/0 | — |
| GoalJourneyWidget | 143 | · | · | ● | · | ● | 0/0 | — |
| IntegrityWidget | 476 | · | · | ● | · | · | 0/0 | — |
| IntentionsWidget | 296 | · | · | ● | · | ● | 0/0 | — |
| InterfaceEvolutionWidget | 185 | · | · | · | ● | ● | 0/0 | — |
| InterventionsWidget | 97 | · | · | ● | · | ● | 0/0 | — |
| MemoryWidget | 400 | · | · | ● | ● | ● | 0/0 | — |
| MicroCalculatorWidget | 213 | · | · | ● | · | · | 1/1 | ● |
| MicroGameWidget | 988 | · | · | ● | · | · | 1/1 | ● |
| MicroImageWidget | 311 | · | · | ● | · | · | 0/0 | — |
| MonthlyPulseWidget | 142 | · | · | · | · | · | 0/0 | — |
| MoodAnalytics | 235 | · | · | · | · | · | 0/0 | — |
| NarrativeWidget | 219 | · | · | ● | · | ● | 0/0 | — |
| PatternInsightsWidget | 226 | · | · | ● | · | · | 0/0 | — |
| PatternRecognitionWidget | 561 | · | · | ● | ● | ● | 0/0 | — |
| PlannerWidget | 300 | ● | · | ● | · | ● | 0/0 | — |
| QuantumEngineWidgets | 651 | · | ● | ● | · | ● | 0/0 | — |
| QuantumRandomWidget | 98 | · | · | ● | · | · | 2/2 | ● |
| QuantumSignWidget | 165 | · | · | · | · | · | 0/0 | — |
| QuantumStateWidget | 244 | · | · | ● | · | ● | 0/0 | — |
| RecipeWidget | 345 | ● | · | ● | · | · | 0/0 | — |
| SelfCareMoments | 869 | ● | · | ● | · | ● | 0/0 | — |
| SignalStreamWidget | 145 | · | · | ● | · | · | 0/0 | — |
| SubscribeWidget | 41 | · | · | · | · | · | 0/0 | — |
| SystemProgressWidget | 2513 | ● | ● | ● | ● | ● | 1/1 | ● |
| SystemPulseWidget | 300 | · | · | ● | · | · | 1/1 | ● |
| TimeWidget | 146 | · | · | · | · | · | 1/1 | ● |
| UserMetricsWidget | 385 | · | · | ● | · | · | 0/0 | — |
| BadgeUnlockFeed | 54 | · | · | · | · | · | 0/0 | — |
| CollectiveConsciousness | 63 | · | · | · | · | · | 0/0 | — |
| GrowthMilestones | 137 | · | · | · | · | · | 0/0 | — |
| IntentionPatterns | 48 | · | · | · | · | · | 0/0 | — |
| MemoryEngineStats | 164 | · | ● | · | ● | · | 0/0 | — |
| WellnessPulse | 84 | · | · | · | · | · | 0/0 | — |

**Counts (52 surfaces):** QIE-wired 31 · writes to Log 6 (Calendar, ContextualPrompts, Planner, Recipe, SelfCare, SystemProgress) · AI-touching 8 · sound 5 · timers 10 (all cleaned up; after this push all of them are off-tab gated except TimeWidget, which must stay live for the hourly chime).

### 2.1 System tab vs Portrait (profile)
- **All 52 widget surfaces mount only in `System.tsx`.** `PublicProfile.tsx` (the Portrait) mounts **none**. The Portrait gets profile data from the server (`archetype`, `coreValues`, `behavioralCohort`) and has no live QIE widget feed.
- System → Portrait is a one-way path: QIE state → `/api/quantum-intent/sync` → `user.metadata.quantumIntentState` → server profile builders. That path is healthy. With fix #2 the data on it is no longer mostly QRNG noise.
- **Recommendation:** pick 2–3 read-only *display* widgets for the Portrait (QuantumState, GrowthMilestones, MonthlyPulse "Month N / 12"), fed from server metadata. Don't use the client QIE atom on the Portrait: it holds the *viewer's* signals, not the profile owner's.

### 2.2 LOT® AI wiring
- AI-generating paths: CosmicUpdate (`useCosmicUpdate`), QuantumEngineWidgets (`useQiQuery`, `useAssemblyDirective`), SystemProgress, EmotionalCheckIn, AIFeedback, CorporatePlan, MemoryEngineStats, ChakraErgonomics (recommendation copy).
- AI context inputs: Memory question generator + Story generation read `quantum_intent_signal` Log rows. **That was the polluted channel (finding #2).** Rows already written stay in the DB. Optional cleanup query (run manually, after a backup):
  ```sql
  -- inspect first
  SELECT count(*) FROM logs WHERE event='quantum_intent_signal' AND metadata->>'signal'='quantum_random';
  -- then, if desired
  DELETE FROM logs WHERE event='quantum_intent_signal' AND metadata->>'signal'='quantum_random';
  ```
  A safer alternative that touches no data: filter `signal='quantum_random'` out of the Story and question-generator context builders.

### 2.3 QIE · Memory · Story
- QIE bus: `recordSignal` → coalesced persist (`schedulePersist`) → analysis every 5th signal with a cooldown → server sync every 10th signal with a 5 min cooldown. Retention is 7 days and the cap is 1,000. The design is sound; the input discipline wasn't (finding #2).
- **Rule to adopt:** *ambient display widgets (clock, QRNG, weather, users online) must not emit a QIE signal per tick.* At most one context sample per hour; per-event signals are for user acts only.
- Type gap: `MicroGameWidget` records source `'micro_game'`, which isn't in the `IntentionSignal['source']` union. It works at runtime but is invisible to source-based patterns. Add it to the union, or map it to `'calculator'`.

---

## 3 · Data container vs data display — and the military-comms Log feed

| Class | Widgets |
|---|---|
| **Data containers** (user writes data) | Memory, Planner, Calendar, Intentions, SelfCare, EmotionalCheckIn, Recipe, MicroCalculator, ContextualPrompts, CohortConnect |
| **Interactive displays** (toggle or cycle views, no user data) | Time, QuantumRandom, Weather/Sky/Temp/Sunset blocks, Astrology/Psychology/Journey/Biofield cycler, Users online ↔ Shared emotion, ChakraErgonomics, QuantumEngineWidgets, UserMetrics, MicroGame, MicroImage |
| **Pure displays** | QuantumState, PatternRecognition, SignalStream, Integrity, AIFeedback, Stats ×6, Narrative, GoalJourney, Evolution, InterfaceEvolution, CorrelatedIndexes, SystemPulse, SystemProgress, Architect, Benchmark, Investor stack ×4, QuantumSign, FlashDrive, MonthlyPulse |

**Proposed (not built in this run — needs a product decision):** a single `postContextSitrep()` helper that turns one interactive moment into **one** terse Log line, in the military self-care register:

```
0732L · SITREP · WX 4°C CLR · SUNRISE 0714 · ONLINE 37 · MOON WAXING 62% · ATP MOD · CARE 41 · STATUS: NOMINAL
```

- Trigger it on deliberate acts only (Breathe off, Check-in submit, Self-care complete). Never on ticks.
- Rate limit: 1 per 3 h, matching the check-in cadence.
- Write it as `event: 'sitrep'`, so the Story and Memory builders can treat it as first-class context instead of noise.
- This fits the monk doctrine: one transparent, legible record per meaningful act. No ambient surveillance, no streams the user didn't cause.

---

## 4 · Monk-lifestyle / transparency lens

- **Signal hygiene is what makes the user's record transparent.** Before this push, an idle tab wrote ~7,700 noise rows a day into the user's own Log table. That broke the "pure and transparent" contract, because the record was mostly made by the system and not by the person. Fix #2 restores it.
- Remaining transparency gaps: QIE has 1,000 signals in localStorage with no user-facing "what was recorded" view. `SignalStreamWidget` shows a slice of it. Recommendation: a `/signals` slash command that shows today's counts per source, so the user can audit what the OS knows.

---

## 5 · 15-month reveal audit (Digital UX routine)

**Finding: the 15-month build-up exists only on paper.** In code:
- `MonthlyPulseWidget` caps at **12** months (`Math.min(monthNumber, 12)`, "N / 12"), and was dead until this push (finding #3).
- `$featureUnlocks` (level/achievement-based, not calendar-based) gates only **2 of 52** widgets: PatternInsights and MoodAnalytics.
- Every other widget (~45) mounts **on day 1** for every paid user. That's the opposite of a month-to-month reveal, and it's also the main load cost (§6).

**Proposed reveal ladder** (months since `joinedAt`, now available on `/api/me`):

| Month | Reveal |
|---|---|
| 0 | Identity, Time, Weather, Astrology, Mirror/Sound/Breathe, Memory, Check-in, Self-care, Recipe |
| 1 | Intentions, Planner, Calendar |
| 2 | Energy Capacitor, Chakra Ergonomics |
| 3 | Narrative, Goal Journey (Active User) |
| 4 | Pattern Insights, Mood Analytics |
| 5 | Cohort Connect, Chat Catalyst |
| 6 | Quantum State, Signal Stream |
| 7 | Pattern Recognition, AI Feedback |
| 8 | Evolution, Interface Evolution |
| 9 | Micro Calculator, Micro Game, Micro Image |
| 10 | Cosmic Update, Quantum Sign |
| 11 | Quantum Engine Connect |
| 12 | Stats stack, Correlated Indexes |
| 13 | User Metrics, System Pulse |
| 14 | System Progress, Integrity, Architect |
| 15 | Benchmark, full instrument density — the ladder is complete |

Implementation sketch: a `$monthsActive` computed store plus a `<RevealGate month={n}>` wrapper around each block in `System.tsx`, and extend MonthlyPulse to 15. Not built in this run because it changes what paying users see.

---

## 6 · Loading speed & lag

**Static audit (runtime lag test not run, see header):**

| Check | Result |
|---|---|
| Error isolation | ✅ every stack wrapped in `WidgetErrorBoundary`, with mount timing exported at `window.__LOT_WIDGET_PERF__` (warns >50 ms) |
| Lazy mount | ⚠️ only **1** block (`QuantumEngineWidgets`) uses `LazyMount`. ~45 widgets mount eagerly on System open |
| Timers | ✅ 10/10 cleared on unmount · ✅ 9/10 off-tab gated after this push (TimeWidget deliberately live for chime) |
| Event listeners | ✅ balanced add/remove in all widgets |
| Render-time side effects | fixed 2 (Chakra signal, Intentions flicker) · 1 benign left (Self-care) |
| QIE subscribers | 7 widgets `useStore(intentionEngine)`. Each signal re-renders all 7, so the QRNG fix removes ~320 cascades/h |
| Audio | 5 lazy singleton `AudioContext`s (plannerWidget, sound, sovietGameSounds, sovietKeyboard, sovietChime). Under Chrome's ~6 limit, but sharing one context would cut first-sound latency on the cold paths |
| Sound toggle | 300 ms debounce via `isSoundToggling` ✅ |
| Bundle | app.js 730 kB min / **184.7 kB gzip**. One esbuild entry, so all ~50 widgets ship in the critical bundle |

**Next optimizations, by impact:**
1. Wrap below-the-fold stacks (Community, Planning, Cosmic, Investor, Biofield Engine, Dashboard, Stats, Calendar, Benchmark) in the existing `LazyMount`. It's a one-line change per block, so their queries and subscriptions start only when scrolled into view. This is the biggest win for first interaction.
2. `React.lazy` + dynamic `import()` for the heaviest widgets (`SystemProgressWidget` 2.5k LOC, `MicroGameWidget` 1k LOC, `SelfCareMoments` 0.9k LOC). esbuild `splitting` is already on (chunks exist), so this would take them out of `app.js`.
3. The month-reveal gate (§5) doubles as a load optimization, since a month-0 user would mount ~12 widgets instead of ~50.

---

## 7 · Platform-wide widget usage log

There is no production DB access from this container, so real counts weren't pulled. The data is already in the database: every QIE signal lands as `logs.event='quantum_intent_signal'` with `metadata.source`. Query for the next run, or for an admin to run:

```sql
SELECT metadata->>'source' AS widget_source,
       count(*)                   AS signals_30d,
       count(DISTINCT "userId")   AS users_30d
FROM logs
WHERE event = 'quantum_intent_signal'
  AND "createdAt" > now() - interval '30 days'
  AND metadata->>'signal' <> 'quantum_random'   -- exclude pre-fix ambient noise
GROUP BY 1 ORDER BY 2 DESC;
```

Pair it with direct Log events (`answer`, `plan_set`, `calendar_entry`, `self_care_complete`, `emotional_checkin`, `recipe*`) for data-container widgets. Recommendation: expose this as an admin-only `/api/admin/widget-usage` endpoint, so this routine can include real numbers.

---

## 8 · Files changed in this push

```
src/client/components/UserMetricsWidget.tsx      crash fix (cohort classifier args + field names)
src/client/components/QuantumRandomWidget.tsx    QIE flood fix, off-tab gating, pure state updater
src/client/components/QuantumEngineWidgets.tsx   selfcare → selfCare
src/client/components/ChakraErgonomicsWidget.tsx signal write moved out of render
src/client/components/MicroCalculatorWidget.tsx  off-tab gating
src/client/components/System.tsx                 Intentions latch, humidity null-guard
src/client/queries.ts                            memory answer response type
src/server/models/user.ts                        /api/me now includes joinedAt
src/shared/types/index.ts                        UserProfile.joinedAt
docs/diagnostics/WIDGET-HEALTH-2026-11-29.md     this report
```

**Verification:** `tsc --noEmit` diffed against baseline (−9 errors, 0 new) · `client:js:build` prod GREEN · `server:build` GREEN · no automated UI test suite exists in the repo (only `scripts/tests/*` env/DB smoke scripts), so there's no runtime regression test for widgets. **Recommendation:** add a Playwright smoke test that mounts System with a stub `/api/me` and asserts that no `WidgetErrorBoundary` fallback renders. That would have caught finding #1.
