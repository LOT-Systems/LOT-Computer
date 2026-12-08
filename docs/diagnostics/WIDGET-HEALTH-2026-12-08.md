# LOT® Widget Health Scan — 2026-12-08

**Type:** Scheduled scan · **Branch:** `claude/charming-albattani-8d4mnw` · **Base:** `9f2b88c`
**Scope:** System-tab widgets (44 components + 6 stats), their wiring to LOT® AI, Portrait, the Quantum Intent Engine (QIE), Memory and Story, load speed, lag, and usage logging.
**Method:** Static analysis, a production esbuild metafile build, and `tsc`. **No live browser or database run was done**, so lag findings come from reading the code, not from measured timings.

---

## 0 · SITREP (summary)

| Area | Status | Notes |
|---|---|---|
| Build (client, prod) | 🟢 GREEN | Builds. 2 duplicate-key warnings in `badges.ts` |
| Typecheck | 🟡 AMBER | 104 `tsc` errors before this scan and 104 after, so this push added none. 36 are in `badges.ts` |
| Widget wiring to the server | 🟡 AMBER | Every endpoint exists. 4 data paths go nowhere (see §2.3) |
| LOT® AI wiring | 🟡 AMBER | The richer memory question-generator never runs, and `/api/story` reads event names nothing writes |
| Portrait wiring | 🟡 AMBER | Reads only `answer` and `note`. Recipe logs leak into it as `note` |
| QIE signal buffer | 🔴 → 🟢 FIXED | The QuantumRandom widget was flooding the buffer (§4.1) |
| Intentions widget | 🔴 → 🟢 FIXED | It appeared and then disappeared on the next re-render (§4.2) |
| Load speed | 🟡 AMBER | `app.js` is 1.26 MB minified (337 KB gzip). Widgets add 445 KB and all load eagerly. Three below-the-fold stacks now mount lazily |
| 15-month reveal | 🔴 NOT BUILT | No month-based schedule exists. Paid users see every widget on day 1 |
| Platform-wide widget usage log | 🔴 NOT BUILT | No `widget_usage` event, and no per-widget server analytics |
| Military-style context log | 🟡 AMBER | The format exists, but `system_snapshot` writes `context: {}`, so position, temperature, humidity and astrology never show |

---

## 1 · Inventory (each widget as a data container or a data display)

**Containers** (they save data somewhere):
- **Saved to the server as a log:** MemoryWidget (`answer`), EmotionalCheckIn (`emotional_checkin`), PlannerWidget (`plan_set`), CalendarWidget (`calendar_entry`), SelfCareMoments (`self_care_complete` and `self_care_skip`).
- **Saved to the server under the wrong event:** RecipeWidget and ContextualPromptsWidget post without an event name, so their logs are stored as `note`.
- **Saved to a dedicated endpoint:** SystemProgressWidget (`/api/system/submit-feedback`) and CosmicUpdateWidget (`/api/cosmic-update`).
- **Saved to the browser only (localStorage):** IntentionsWidget, QuantumEngineWidgets (`qe-*`), QuantumSign, Subscribe, MonthlyPulse, AngelInvestor, CorporatePlan, DemoDay, FlashDrive.
- **QIE signal only** (localStorage, then a delayed batch to `/api/quantum-intent/sync`, stored as `quantum_intent_signal`): MicroCalculator, MicroGame, MicroImage, QuantumRandom, ChakraErgonomics, EnergyCapacitor, GoalJourney, Narrative, ContextualPrompts, Interventions, PatternInsights, ChatCatalyst, CohortConnect, UserMetrics.

**Displays** (they save nothing): AIFeedback, Benchmark, Integrity, QuantumState, PatternRecognition, SignalStream, SystemPulse, Architect, Evolution, CorrelatedIndexes, MoodAnalytics, TimeWidget, InterfaceEvolution, and the 6 widgets in `stats/*`.

**Interactive widgets that could sync ambient context into the Log** (weather, time, users online): the Temperature, Sunset, Mirror, Sound, Radio and Breathe toggles on the System tab, QuantumRandom, TimeWidget, Users-online/Shared-emotion, and the Quantum Engine toggles. Only Mirror, Sound and Theme are logged today (`settings_change`, `api.ts:615`).

---

## 2 · Wiring to LOT® AI, the System tab, Portrait, QIE, Memory and Story

### 2.1 Where AI prompts get their data
| Consumer | Log events it reads |
|---|---|
| Memory question and story (`server/utils/memory.ts` `buildPrompt` / `generateMemoryStory`) | `answer`, `note`, `plan_set`, `emotional_checkin` |
| `/api/qi` and `/api/assembly` | mood, plan, intention, care, goal, calendar, `quantum_intent_signal` |
| `/api/prayer` | mood |
| `/api/story` | **broken**, see §2.3 |
| Portrait `/profile/:id` (`public-api.ts:741`) | only `answer` and `note`, run through `extractUserTraits`, `determineUserCohort` and `calculateCorrelatedIndexes` |

### 2.2 Gaps in what reaches Portrait
- Mood check-ins, self-care, planner and calendar data never reach the public Portrait.
- Recipe views do reach it by accident. They are saved as `note` and counted as journal text, which skews the trait extraction.

### 2.3 Dead or broken wiring
1. **Story:** `POST /api/story` (`api.ts:5525-5534`) filters for `log_entry`, `journal`, `memory_answer`, `self_care_checkin` and `energy_checkin`. Nothing writes those events, so the only real input is mood. It should read `note`, `answer` and `self_care_complete`. *(Verified.)*
2. **Memory:** `#server/utils/memory` resolves to the flat file `utils/memory.ts`, not to `utils/memory/index.ts`. As a result the richer `memory/question-generator.ts`, which adds self-care, skips, plans, mood and QIE context, never runs.
3. **`/api/qi` and `/api/assembly`** filter on `energy_state`, `energy_check`, `pattern_detected`, `self_care_completed` and `goal_set`. No literal writer was found for any of them, but a dynamic writer could have been missed.
4. **SystemProgressWidget OS journal is always empty.** It calls `GET /api/logs?events=os_vitals_snapshot,os_signal_report&limit=10`. The route ignores both query parameters, and no code writes either event.
5. **Seven QIE `record*` functions are never called:** `recordCohortSignal`, `recordEnergySignal`, `recordIntentionVelocity`, `recordSignalCoherencePeak`, `recordActionCompletion`, `recordBiologicalRestoration` and `recordCentennialConvergence` (all in `intentionEngine.ts`).
6. **Unreachable code on the System tab:** the pro layout contains a Subscribe IIFE, but that layout only renders for subscribers, so the IIFE always returns null. `LoadingDots` (`System.tsx:95`) is defined but never used.
7. **`quantum_intent_signal` never appears in the Log feed.** It is left out of the displayable events in `GET /api/logs` (`api.ts:1084`).

---

## 3 · The 15-month reveal (Digital UX routine)

**What exists today:** there is no month-1 to month-15 schedule, in code or in docs. Widgets unlock by level and achievements (`featureUnlockLevel`, 14 flags in `utils/interfaceEvolution.ts:303-333`). `$layoutDensity` only changes spacing. Joining date drives one thing: the MonthlyPulse text, which stops at month 12 (`Math.min(monthNumber, 12)`).

| Tenure | Code today | Gap |
|---|---|---|
| Day 1, free | Time, weather, users online, astrology, Mirror/Sound/Breathe, Memory, Game, Subscribe | OK as a baseline |
| Day 1, paid | **Every block:** Investor ×4, Biofield ×5, Dashboard ×4, Architect, Stats ×6, Benchmark, Calendar, and the rest | No reveal at all; the whole instrument panel appears on day 1 |
| Months 1–12 | A MonthlyPulse message only | No widget unlocks |
| Months 13–15 | A generic "Month N" line | No message of its own, and nothing unlocks |

**Flags that gate nothing:** 8 of the 14 (plannerTemplates, communityRich, achievementGallery, customThemes, badgeSelection, widgetArrange, exportData, privateSpaces).

**Proposed reveal map** (needs your decision before anything is built):

| Months | Reveal |
|---|---|
| M1 | Core: Memory, Check-in, Self-care, Time, Weather |
| M2 | Planner, Intentions |
| M3 | Calendar, Recipe |
| M4 | Narrative, GoalJourney |
| M5 | PatternInsights, MoodAnalytics |
| M6 | Cohort, ChatCatalyst |
| M7 | EnergyCapacitor, Chakra |
| M8 | QuantumState, SignalStream |
| M9 | PatternRecognition, AIFeedback |
| M10 | Integrity, CorrelatedIndexes |
| M11 | Stats stack |
| M12 | UserMetrics, SystemPulse |
| M13 | QuantumEngine Connect |
| M14 | Architect, Benchmark |
| M15 | Full instrument density |

To build it, gate the System-tab blocks on `dayjs().diff(me.createdAt, 'month')`. Use the `LazyMount` / `WidgetErrorBoundary` wrapper as the single choke point.

---

## 4 · Fixes in this push

### 4.1 QuantumRandomWidget flooded the QIE buffer and caused lag 🔴 → 🟢
**Problem:**
- The widget has two 1 Hz counters. Each one recorded a `quantum_random` signal at the end of every countdown, which averages 22.5 s. That is about **320 signals per hour**.
- The QIE buffer is capped at `MAX_SIGNALS = 1000`, so real behavioural signals (answers, check-ins, plans) were pushed out **within about 3 hours of an open tab**. Those polluted signals then fed `/api/qi`, `/api/assembly` and Memory through the sync.
- Each signal also re-rendered all **7 `useStore(intentionEngine)` subscribers** about every 11 s.
- None of the widget's intervals paused on a hidden tab.

**Fix:**
- Ambient signals are now limited to 1 per 10 minutes across both counters.
- All three intervals skip their work while `document.hidden` is true.

**Where:** `src/client/components/QuantumRandomWidget.tsx`

### 4.2 The Intentions widget appeared and then disappeared 🔴 → 🟢
**Problem:**
- The decision to show the widget ran inline during render, and that same render wrote `intentions-last-shown = now`.
- On the next re-render the cooldown no longer looked passed. Any re-render triggered it: a `usersOnline` sync, weather, or a logs refetch.
- So every user without a stored intention saw the widget for one frame and then lost it.
- The random 2–3 day cooldown was also drawn again on every render.

**Fix:**
- The decision is now memoized, keyed on whether the engine suggests intentions.
- The timestamp is written in a `useEffect`.
- The quantum-reason key is written only when the decision is recomputed.

**Where:** `src/client/components/System.tsx`

### 4.3 Faster loading: lazy-mount below the fold 🟢
**Change:** the Biofield Engine (5 widgets), Dashboard (4, including SystemProgressWidget) and Stats (6) stacks are now wrapped in the existing `LazyMount`, which uses IntersectionObserver with a 200 px margin.

**Why it matters:**
- The System tab **fully unmounts when you leave it**, so every visit used to mount and fetch all ~45 widgets again.
- Before the fix, these 15 widgets started 7 polling stats queries (2-minute refetch), the OS hooks and 4 `intentionEngine` subscriptions on first paint, even though they sit far below the fold.
- They now mount only as the user scrolls near them.

**Not wrapped:** Architect, Calendar and Benchmark. Each is a single widget that can render nothing. A wrapper `<div>` would add an empty flex gap.

---

## 5 · Load speed (prod build, `app.tsx` entry)

| Output | Minified | Gzip |
|---|---|---|
| `app.js` | 1,264 KB | 337 KB |
| Shared chunk | 152 KB | 39 KB |
| `intentionEngine` dynamic chunk | 5 KB | 2 KB |
| **Total** | **1,421 KB** | **378 KB** |

**Largest inputs:**
| File | Size | Why |
|---|---|---|
| `utils/badges.ts` | 213 KB | Badge definitions |
| `SystemProgressWidget.tsx` | **182 KB** | About 1,400 lines of static data (`SESSION_REPORTS`, `ASSEMBLY_TRANSMISSIONS`) |
| `stores/intentionEngine.ts` | 148 KB | QIE store |
| `Logs.tsx` | 135 KB | Log feed |
| `react-dom` | 130 KB | Library |
| All widget components | 445 KB | — |

**Recommendations, highest impact first:**
1. **Move `SESSION_REPORTS` out of the bundle:** serve it as a static JSON file and fetch it when the widget mounts. Saves about 170 KB minified, roughly 13% of `app.js`.
2. **Load the below-the-fold stacks on demand** with `React.lazy` + `Suspense`: Dashboard, Biofield, QuantumEngineWidgets (20 KB), PatternRecognition (18 KB) and MicroGame (15 KB). The `LazyMount` from this push delays mounting, but the code is still in the bundle; `React.lazy` would also keep it out of `app.js`. esbuild's `splitting: true` is already on.
3. **Split `badges.ts`:** keep a small index (id, title) for the System tab and load the full codex only for Logs and Portrait.
4. **Fix the 2 duplicate keys in `badges.ts`** (`quarter_drop` and `elixir_found`). The later definitions silently overwrite the earlier ones.

---

## 6 · Lag test (buttons, sounds, controls, loading)

All lag findings come from reading the code; no timings were measured.

| Item | Finding | Severity |
|---|---|---|
| QuantumRandom | Re-rendered at 2 Hz forever and caused engine-wide re-renders | **Fixed** |
| MicroGame | 150 ms loop, gated on viewport and pause ✓. But `getComputedStyle` is called on every tick, about 6.7 times per second | Low: cache the colour and refresh it on theme change |
| MicroCalculator | 10 s interval with no hidden-tab guard | Low |
| ContextualPrompts, TimeWidget, SystemPulse, SystemProgress, Chakra | Pause on hidden tab ✓ | OK |
| Sound/Radio toggle | 300 ms re-entry lock ✓. `AudioContext` is created lazily and warmed from Settings ✓ | OK |
| `recordSignal` | Writes are batched (`schedulePersist`) ✓ | OK |
| System `userIndex` | `useMemo([logs])` reads the engine **before** the `analyzeIntentions` effect runs, so it lags one cycle | Low |
| System `convergence` / `ambientIntensity` | `useMemo([])`, so it stays at the mount-time value until the tab is left and reopened | Low |
| Self-care IIFE | Reads and writes localStorage on every render of System | Low |
| Subscribe in the free layout | Always shown (no 20% roll there), which is fine | OK |

---

## 7 · Platform-wide widget usage log

**Current state:** there is no per-widget impression or interaction record.
- `POST /api/logs` accepts any `event` string and defaults to `note`.
- The `LogEvent` type lists 9 events, but about 60 are used with `as any`.
- `/widget-diagnostic` (admin) checks whether widgets have data. It does not count usage.
- `/analytics` (public) gives no breakdown by widget.

**Proposed build**, with a military-style self-care format in the Log:
1. **Client:** a `useWidgetTelemetry(name)` hook inside `WidgetErrorBoundary`. It queues `{w, a: view|tap|toggle|dismiss, ms}`, drops entries it can't send, and flushes every 60 s or on `visibilitychange`.
2. **Server:** a new event, `widget_usage`, added to an allow-list on `POST /api/logs` and to the `LogEvent` type.
3. **Aggregates:** `GET /api/admin/widget-usage?days=30` returns counts per widget per day.
4. **Log feed line,** in the existing `system_snapshot` style:
   `SITREP 0830Z · POS NYC · TMP 4℃ · HUM 61% · ONLINE 42 · W:MEMORY TAP · W:BREATHE 3MIN · STATUS NOMINAL`
5. **Prerequisite fixes:** pass a real `context` to `system_snapshot` (`scheduled-jobs.ts:3579`); add `usersOnline` to `getLogContext` (`server/utils/logs.ts`); give RecipeWidget and ContextualPrompts proper event names.

**Monk-lifestyle / transparency principle:** each widget would record only what the user did, in a terse format the user can read in their own Log, with no hidden profiling. Today three paths go against that:
- Signals in browser storage the user can't see in the Log (`quantum_intent_signal` is filtered out of the feed).
- Recipe views silently counted as journal entries in Portrait.
- Ambient random noise in the QIE (fixed in this push).

---

## 8 · Next actions (ordered)

1. 🔴 Fix the `/api/story` event filter and the memory module resolution (the AI is reading inputs that aren't there).
2. 🔴 Decide on the 15-month reveal map in §3, then gate the System-tab blocks by tenure.
3. 🟡 Move `SESSION_REPORTS` to a static JSON file and `React.lazy` the below-the-fold stacks (about 200 KB+ less in `app.js`).
4. 🟡 Build the `widget_usage` log (§7) and pass real context to `system_snapshot`.
5. 🟡 Give Recipe and ContextualPrompts real event names, so they stop polluting Portrait as notes.
6. ⚪ Clean up: the 2 duplicate badge keys, the 104 `tsc` errors, `LoadingDots`, the unreachable Subscribe IIFE, and the 7 uncalled `record*` functions.

---
*Generated by the scheduled widget-health scan. Next scan compares against this baseline: app.js 1,264 KB / 337 KB gz · tsc 104 errors · 44+6 widgets.*
