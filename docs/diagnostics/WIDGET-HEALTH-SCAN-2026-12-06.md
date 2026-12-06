# LOT® Widget Health Scan — 2026-12-06

**Type:** Scheduled routine (Digital UX routine job) · **Branch:** `claude/charming-albattani-xh0uyl`
**Scope:** System tab widget layer (`src/client/components/System.tsx` and its 50+ widgets), LOT® AI / Portrait / QIE / Memory / Story wiring, load speed, lag, widget usage logging.
**Build:** `client:js:build` ✅ GREEN · `tsc --noEmit` 104 errors, all from before this scan (count unchanged, 0 new)

---

## 0. SITREP (bottom line up front)

| # | Status | Item |
|---|---|---|
| 1 | 🔴→🟢 FIXED | **Breathe** re-rendered the whole System tree **10×/sec** (50+ widgets). Now only one text node re-renders, and no-op ticks are skipped. |
| 2 | 🔴→🟢 FIXED | **Radio countdown** re-rendered the whole System tree **1×/sec**. Moved into a leaf `SoundStatus` component. |
| 3 | 🔴→🟢 FIXED | **Intentions prompt vanished right after appearing.** On first render it wrote `intentions-last-shown=now`, so the next re-render failed the cooldown check. It also re-rolled `Math.random()` on every render. The decision is now made once per mount, and the timestamp is written in an effect. |
| 4 | 🟠→🟢 FIXED | **Subscribe nudge flickered.** `Math.random() < 0.2` ran on every render. It now rolls once per mount. |
| 5 | 🟠→🟢 FIXED | **Below-fold widgets mounted eagerly.** Biofield, Dashboard (incl. 2.5k-line SystemProgressWidget), Architect, Stats (7 polling queries), Calendar and Benchmark are now wrapped in `LazyMount`. That means about 12 fewer requests and intervals at first paint. |
| 6 | 🟠→🟢 FIXED | **Skipped prompts polluted LOT® AI Memory.** Contextual-prompt skips were saved as `note` logs, which `server/utils/memory.ts:427` reads as *journal entries* and which inflate the Portrait note count. They are now saved as the typed event `prompt_skipped`. |
| 7 | 🟡→🟢 FIXED | **Recipe logs** were plain `note`s. They now use `recipe_viewed` with metadata, so the Log renders the military **NUTR:** block. |
| 8 | 🔴 OPEN | `SystemProgressWidget.tsx:1590` OS journal is broken: `GET /api/logs` ignores `?events=`, and no server job writes `os_vitals_snapshot`/`os_signal_report`. The journal fills with unrelated logs. |
| 9 | 🟠 OPEN | Badge Codex has **2 duplicate keys** (`quarter_drop` at badges.ts:3214/5501, `elixir_found` at 4825/6883). The later definition silently overwrites the earlier one, so two distinct badges are lost and the published count (843) is overstated by 2. Renaming needs an owner decision. |
| 10 | 🟠 OPEN | Intentions are stored **in localStorage only**, with no server write. They are not in Memory, Story or the Portrait. |

---

## 1. Fixes applied in this push

| File | Change |
|---|---|
| `src/client/utils/breathe.ts` | Functional `setState` returns `prev` when `display`/`phase` are unchanged, so the 100ms tick no longer forces a render. |
| `src/client/components/System.tsx` | New `BreatheDisplay` leaf; `useBreathe` was removed from System. |
| `src/client/components/System.tsx` | New `SoundStatus` leaf owns the `radioTrackName`/`soundDescription` subscriptions. |
| `src/client/components/System.tsx` | `subscribeRoll` and `intentionsCooldownPassed` are stable per-mount `useState` initializers; the cooldown write moved into `useEffect` (try/catch guarded). |
| `src/client/components/System.tsx` | `LazyMount` now keeps a 24px placeholder while unmounted, so stacked LazyMounts don't collapse onto one y-coordinate and all mount at once. It is applied to 6 below-fold stacks. |
| `src/client/components/RecipeWidget.tsx` | Logs `event: 'recipe_viewed'` with `{ mealType, recipeName }`. |
| `src/client/components/ContextualPromptsWidget.tsx` | Skip logs `event: 'prompt_skipped'` with `{ type, triggeredBy }`. |

Safety check: the six lazy stacks only *read* data (GET fetches, store reads). None of them writes logs or QIE signals on mount, so deferring them loses no data. CalendarWidget writes only on user action.

---

## 2. Widget wiring matrix

AI = server-side LLM call. QIE = `recordSignal` → synced as `quantum_intent_signal` logs. Log = the widget writes a Log entry. Portrait = data surfaces on PublicProfile.

| Widget | Kind | Data source | Persists | AI | QIE | Mem/Story | Log | Portrait |
|---|---|---|---|---|---|---|---|---|
| TimeWidget | display | stores | — | – | – | – | – | – |
| QuantumRandomWidget | display | local RNG | — | – | ✔ | – | – | – |
| **MemoryWidget** | container | `/memory`, `/memory/answer` | Log `answer` | ✔ | ✔ | **Memory** | ✔ | ✔ (memoryStory, psych profile) |
| RecipeWidget | container | `/recipe-suggestion` | Log `recipe_viewed` *(fixed)* | ✔ | ✔ | – | ✔ | – |
| MonthlyPulseWidget | display | stores | localStorage | – | – | – | – | – |
| EmotionalCheckIn | container | check-ins | Log `emotional_checkin` | – | ✔ | – | ✔ | – |
| SelfCareMoments | container | logs, profile | Log `self_care_*` | – | ✔ | – | ✔ | – |
| IntentionsWidget | container | localStorage | **local only** ⚠ | – | ✔ | – | – | – |
| PlannerWidget | container | planner store | Log `plan_set` | – | ✔ | – | ✔ | – |
| CalendarWidget | container | logs | Log `calendar_entry` | – | ✔ | – | ✔ | – |
| ContextualPromptsWidget | interactive | rule-based | Log `prompt_skipped` *(fixed)* | – | ✔ | – | ✔ | – |
| CosmicUpdateWidget | container | `/cosmic-update` | server log | ✔ (image) | – | – | ✔ | – |
| NarrativeWidget | display | `/narrative` (rule-based RPG) | — | – | ✔ | own story view, **not** `/memory/story` | – | – |
| PatternInsights · MoodAnalytics · GoalJourney · EnergyCapacitor · Interventions · ChatCatalyst · CohortConnect | display | dedicated GETs | — | – | ✔ (except Mood) | – | – | – |
| Evolution · InterfaceEvolution · MilestoneToast | display | logs, evolution store | localStorage | – | – | – | – | – |
| Micro Calculator / Image / Game | interactive | local | localStorage | – | ✔ | – | – | – |
| QuantumSign · FlashDrive · Investor stack · FourDimensionalUI | display | static / localStorage | — | – | – | – | – | – |
| QuantumEngineWidgets · ChakraErgonomics | display | QIE, energy | localStorage | – | ✔ | – | – | – |
| Biofield stack (QuantumState, PatternRecognition, AIFeedback, SignalStream, Integrity) | display | QIE + logs | — | – | reads | – | – | – |
| Dashboard stack (UserMetrics, CorrelatedIndexes, SystemProgress, SystemPulse) | display | `/os/*`, `/system/*` | feedback POST | – | ✔ | – | – | – |
| Architect · Benchmark | display | QIE / logs | — | – | reads | – | – | – |
| stats/* (6) | display | `/stats/*` | — | – | – | MemoryEngineStats | – | – |

**Route integrity:** every endpoint a widget calls is registered on the server, so there are no 404 wirings.

### LOT® AI / System tab / Portrait
- Only **MemoryWidget** has a complete loop: System tab → LOT® AI (question generation + extraction) → Log → Portrait (memoryStory, psychological profile).
- Recipe and Cosmic Update use AI but don't feed the Portrait.
- **Story** (`/memory/story`, `lot_ai_story`) is wired only to Settings, Logs, AdminUser and the public profile. **No System-tab widget shows or triggers Story.** NarrativeWidget's "story" is a separate rule-based RPG arc, so there are two parallel "story" concepts. Recommend merging them, or renaming NarrativeWidget's view to "Arc".

### LOT® Quantum Intent Engine
- About 25 widgets emit QIE signals, which sync to the server in batches. The wiring is healthy.
- The QIE drives visibility for Self-care, Intentions and Subscribe (`getOptimalWidget`). The fixes in §1 make those decisions stable instead of flickering.

---

## 3. Data container vs data display · military log protocol

- **Data containers (write user data):** Memory, Recipe, EmotionalCheckIn, SelfCare, Planner, Calendar, CosmicUpdate, Intentions (local only).
- **Data displays (read-only):** the other ~40.
- **Context sync:** `getLogContext()` (api.ts) stamps every server-created log with weather, time and location. Containers that write through `/api/logs` get the context for free. Intentions bypasses this because it writes no log.
- **Military log coverage:** `Logs.tsx` has military handlers (CARE / PLAN / INTENT / MOOD / NUTR / SCHEDULE / BADGE / QOS …). Gaps:
  - the Intentions set/complete events (no log exists);
  - `prompt_skipped` (now typed, but hidden from `GET /logs` by its allowlist; it can be added if it should appear as an `SKIP:` line);
  - Micro widgets (game score, calculator, image) emit QIE signals only.
- **Self-care discipline ("monk protocol"):** for a pure, transparent record, every interactive widget should leave exactly one typed, human-readable log line. Today that holds for 6 of the 9 interactive widgets.

## 4. Monk lifestyle · transparency check

- ✅ **Fixed:** skipped prompts were being treated as journal notes by LOT® AI Memory. That is noise disguised as reflection.
- ⚠ Silent failures: 14 widgets return `null` both while loading and on error (CorrelatedIndexes, Narrative, GoalJourney, EnergyCapacitor, Interventions, ChatCatalyst, PatternInsights, UserMetrics, all 6 stats). A failed request makes the widget disappear without a trace. Recommend one quiet `ERR: signal lost` line, in the style of MemoryWidget's retry.
- ⚠ Intentions, the most "monastic" artifact, are not part of the transparent record (see OPEN #10).

## 5. 15-month reveal audit (Digital UX routine)

The code gates the UI by **evolution level** (`interfaceEvolution.ts`: customThemes L5, widgetArrange L10, intentionHistory L15, moodPatterns L20, exportData L25, narrativeReflection L30, plus density stages breathable → instrument). It does **not** gate by account tenure. The only month-based plan in the docs is the QI·46 Memory Arc (`docs/corporate/LOT_QI46_ENGINE.md:203`). Proposed tenure map built on that arc:

| Month | Arc phase | Widgets that should be live |
|---|---|---|
| M0–M1 | Calibration | Time, Weather/Sound/Breathe, Memory, Check-in, Self-care |
| M2–M3 | Calibration | Recipe, Planner, Intentions, Calendar, MonthlyPulse |
| M4–M6 | Pattern recognition | PatternInsights, MoodAnalytics, GoalJourney, Energy, Contextual prompts, Narrative |
| M7–M9 | Coherence | Cohort connect, Biofield stack, QIE Connect, Chakra ergonomics |
| M10–M12 | Coherence → Cube | Dashboard stack, Stats, Architect, Benchmark |
| M13–M15 | Quantum Cube | Cosmic Update, Quantum Sign, Cube sync (not built yet) |

**Finding:** paid accounts currently get *every* stack on day 1. That works against the gradual reveal, and it is also the root cause of the load cost (§6). Recommend adding a `monthsActive` gate next to the evolution level. This is a product decision, so it was not implemented in this run.

## 6. Loading speed

- `app.js` 730 KB (production build, single entry). About 50 widgets are imported statically, with no code splitting.
- **This push:** 6 stacks are now deferred until they are near the viewport. At first paint this removes:
  - 7 stats queries;
  - `/system/pulse` 10s polling;
  - 3 SystemProgress fetches plus its 60s recompute interval;
  - UserMetrics `/cohorts` + `/me`;
  - QOS background monitor start.
- **Next:**
  - `React.lazy` the Dashboard/Investor/stats chunks (esbuild `splitting` is already producing chunks);
  - replace the raw `fetch('/api/user-profile')` calls (SystemProgressWidget:1577, QuantumEngineWidgets:179) with `useProfile()`, so the page makes 1 request instead of 3;
  - replace `/api/cohorts` (UserMetricsWidget:42) with `useCohorts()`;
  - dead files: `AwarenessDashboard.tsx`, `JournalReflection.tsx` (not imported).

## 7. Lag test (static analysis; no live browser session — the app needs auth + DB)

| Control | Finding | Status |
|---|---|---|
| Breathe toggle | 10Hz full-tree re-render | 🟢 fixed |
| Radio | 1Hz full-tree re-render | 🟢 fixed |
| Sound toggle | `await fetch('/api/update-current-sound')` runs *before* the audio graph starts (`utils/sound.ts:445`), so audio waits a full network round-trip | 🟠 open |
| Sounds (all) | 4 separate `AudioContext`s (sovietGameSounds / Keyboard / Chime / sound). The first click after load can be silent (`resume()` is not awaited) | 🟠 open |
| MicroGame D-pad | Input only redraws on the next 150ms tick, so up to 150ms of perceived lag. The global `keydown` handler has no `preventDefault`, so arrows and Space also scroll the page while the game is mounted | 🟠 open |
| Clock | `interval={100}` for an H:mm:ss display (leaf only) | 🟡 low |
| SelfCareMoments | `calculateStreak()` (sort + O(n²)) runs on every render and every 1s timer tick | 🟡 open |
| Timers | Uncleared timeouts: EvolutionMilestoneToast:51, SelfCareMoments:148/221/226 | 🟡 low |
| QuantumRandomWidget | `recordSignal` inside a `setState` updater (double-fires under StrictMode) | 🟡 low |

## 8. Widget usage data log

Production DB access is not available to this routine, so this is a **static inventory** of the usage events widgets emit (from source). Live counts need `SELECT event, count(*) FROM logs WHERE created_at > now() - interval '30 days' GROUP BY 1` run by an operator.

| Emitted by widgets / engine | Events |
|---|---|
| User data | `answer`, `emotional_checkin`, `note`, `self_care`, `self_care_complete`, `self_care_skip`, `plan_set`, `calendar_entry`, `recipe_viewed`, `prompt_skipped` |
| QIE / engine | `quantum_intent_signal`, `physiological_cohort`, `badge_unlock`, `assembly_directive`, `qi_rfi`, plus ~40 arc/peak events (`vitality_peak`, `signal_momentum`, …) |
| System | `users_online`, `users_total`, `system_snapshot`, `system_feedback`, `scheduled_job`, `lot_ai_story` |

**Finding:** the `LogEvent` type in `src/shared/types/index.ts:111` lists 9 events, but about 60 are in use, so the type gives no safety. There is **no per-widget usage telemetry** (impressions/interactions per widget). `WidgetErrorBoundary` records mount timings in `window.__LOT_WIDGET_PERF__`, but they never leave the browser. Recommendation: a batched `widget_usage` QIE signal (widget id, mount ms, interactions) synced with the existing QIE batch, so no new endpoint is needed.

---

## 9. Backlog (priority order)

1. Fix the SystemProgress OS journal: support `?events=` in `GET /logs`, or filter on the client.
2. Rename the duplicate badge keys `quarter_drop` and `elixir_found` (owner decision).
3. Persist Intentions as an `intention` log, so they flow into Memory, the Portrait and the military log.
4. Sound: start audio before the network sync; use one shared AudioContext.
5. MicroGame: draw on input; gate `keydown` to in-view plus `preventDefault` for game keys.
6. Remove the duplicate `/user-profile`, `/cohorts` and `/me` fetches.
7. Add a quiet error state for the 14 widgets that return `null`.
8. Gate stacks by `monthsActive` per the 15-month reveal (product decision).
9. Add `widget_usage` telemetry through the QIE batch.
10. Widen the `LogEvent` union to cover the events actually in use.

*Generated by scheduled widget health routine · 2026-12-06*
