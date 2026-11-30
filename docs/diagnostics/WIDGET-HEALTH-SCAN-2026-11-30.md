# LOT® Widget Health Scan — 2026-11-30

**Type:** scheduled routine · widgets, wiring, UI, lag
**Branch:** `claude/charming-albattani-495wxx` · **Base:** `9f2b88c`
**Build:** `yarn build` **GREEN**, before and after the fixes.
**Type-check:** `tsc --noEmit` went from 104 to 98 errors. The 98 were already there before this scan; most are in `badges.ts` and `intentionEngine.ts`. The build uses esbuild, which does not check types, so it still passes.

**Method:** static review of `src/client` and `src/server`, plus build and type-check. **There was no live lag test.** The app needs Postgres and auth, so it was not started in the sandbox. The lag findings come from reading the code, not from measured frame times.

---

## 0. Summary

| # | Finding | Severity | Status |
|---|---|---|---|
| F1 | QIE `analyzeIntentions()` threw `ReferenceError: dayMs is not defined` (P147, added in v112) whenever a user had any signals | **CRITICAL** | **FIXED** |
| F2 | Monthly Pulse never showed: `/api/me` did not return `joinedAt`, so the month number was always 0 | HIGH | **FIXED** |
| F3 | Quantum Engine "CARE" dimension was always blank (it read `selfcare`; the field is `selfCare`) | MED | **FIXED** |
| F4 | Turning sound on waited for a network request before any audio started | MED (lag) | **FIXED** |
| F5 | With Breathe on, the whole System tree re-rendered every 100ms | HIGH (lag) | **FIXED** (no-op updates are skipped) |
| F6 | The micro game took arrow and space keys typed into the Log or Memory text fields | MED (UX) | **FIXED** |
| F7 | The 7 stats queries refetched on every tab focus and every System remount | MED (network) | **FIXED** (`staleTime` 110s) |
| F8 | `useCreateMemory` type was missing `insight` and `answerCount` | LOW | **FIXED** (type only) |
| O1–O22 | See §3 and §4: open items that are not yet fixed | — | OPEN |

### What F1 broke
The function ran 146 patterns and then crashed on P147 before it saved its result. The 5-minute cooldown therefore never started, so every call re-ran everything and crashed again. Callers that fail with it:

- `System.tsx:268` (an effect on every logs change)
- `getOptimalWidget()`, used by PatternRecognitionWidget
- the background QOS monitor
- `recordSignal` (through a deferred call)

Each uncaught error inside a widget lands on `WidgetErrorBoundary`.

**This has probably been live since QIE v112 (`1846b80`).** Production error logs from v112 onward should show it.

---

## 1. Widget wiring inventory

- **Where widgets are mounted:** every widget is mounted only in `System.tsx`.
- **Free layout:** Time, Memory, MicroGame and Subscribe.
- **Paid layout** (Usership or R&D tag): everything else.
- **Orphan:** `JournalReflection.tsx` is never imported.

Column key:
- **Kind:** C = data container (writes user data), D = data display (read-only).
- **Log:** whether the widget writes a server Log row with context.
- **QIE:** whether the widget calls `recordSignal`.

| Widget | Endpoints | Kind | Log | QIE | AI / Memory / Story |
|---|---|---|---|---|---|
| MemoryWidget | `/api/memory`, `/api/memory/answer` | C | ✔ `answer` / `medical_record` | ✔ | AI questions; Memory core |
| EmotionalCheckIn | `/api/emotional-checkin(s)`, `/api/logs` | C | ✔ `emotional_checkin` | ✔ | — |
| SelfCareMoments | createLog, `/api/user-profile` | C | ✔ `self_care_*` (daily count is in localStorage only) | ✔ | — |
| PlannerWidget | createLog | C | ✔ `plan_set` | ✔ | — |
| CalendarWidget | createLog, `/api/logs` | C | ✔ `calendar_entry` | ✔ | — |
| RecipeWidget | `/api/recipe-suggestion`, createLog | C | ⚠ logged as a plain `note` | ✔ | AI recipe |
| ContextualPrompts | `/api/contextual-prompts`, `/api/logs` | C | ⚠ "Skipped prompt…" saved as a note | ✔ | — |
| IntentionsWidget | none | C | ✘ **localStorage only** | ✔ | — |
| QuantumSignWidget | `/api/logs` | D | ✘ (its buttons do nothing) | — | — |
| CosmicUpdateWidget | `/api/cosmic-update` | D | ✘ | — | AI image |
| Narrative / Evolution | `/api/narrative` | D | ✘ | — | **Story** (rule-based `rpg-narrative.ts`) |
| GoalJourney | `/api/goal-progression` | D | ✘ | ✔ | Story arc |
| Energy, Cohort, Patterns, MoodAnalytics, Interventions, ChatCatalyst | `/api/energy`, `/api/cohorts`, `/api/patterns`, … | D | ✘ | ✔ (all except Mood) | rule-based, no AI |
| Quantum stack (QEW, State, Random, SignalStream, PatternRecognition, AIFeedback, Integrity, Benchmark, Architect, Chakra, InterfaceEvolution, Micro*) | mostly the client QIE store | D | ✘ | read and record | QIE |
| UserMetrics, CorrelatedIndexes | `/api/os/*`, `/api/cohorts`, `/api/me` | D | ✘ | ✔ | — |
| SystemProgressWidget | `/api/user-profile`, `/api/logs`, `/api/system/*` | D (+ feedback) | feedback only | heavy | QIE |
| SystemPulse | `/api/system/pulse` (polled every 10s) | D | ✘ | — | — |
| MonthlyPulse, Time, Subscribe, Angel, Corporate, DemoDay | none | D | ✘ | — | — |

### 1.1 Wiring to LOT® AI, the System tab and the Portrait
- **AI paths:** Memory questions, Recipe, Story, `/cosmic-update`, and the Log commands `/qi`, `/assembly`, `/prayer` and `/story`. Everything else is deterministic and rule-based. That fits the "pure and transparent" goal, because those outputs can be explained.
- **Portrait:** `PublicProfile.tsx` mounts **no widgets**. It reads `/api/user-profile` and the public-profile data. Type-check shows it reads fields the API type does not declare: `version`, `streak` and `patternStrengthIndex` (`PublicProfile.tsx:369, 404, 448`). Those may render empty. See **O22**.

### 1.2 Wiring to the Quantum Intent Engine, Memory and Story
- **QIE → server:** `syncToServer()` POSTs to `/api/quantum-intent/sync`, which stores `quantum_intent_signal` Log rows. They are hidden from the user's Log view.
- **QIE → Memory:** `memory/question-generator.ts:903` reads those rows, so QIE signals shape Memory questions. ✔
- **Memory → Story:** `memory/story-generator.ts` uses answers and `joinedAt`. ✔
- **Gap:** sync only fires when `recentSignals.length % 10 === 0` and the cooldown has passed (`intentionEngine.ts:247`). Signals can sit unsynced for a long time. See **O7**.

### 1.3 Log context ("military comms" posting)
`getLogContext` (`server/utils/logs.ts:25`) attaches to every server Log row:
- temperature, humidity and weather description
- city, country, time zone and local date
- rokuyo, moon phase, hourly zodiac and Western zodiac

It does **not** attach **users online**. Sound context has it, but the Log does not.

Proposal (not implemented, because it is a product decision): add `usersOnline` to `LogContext` and give interactive widget posts a fixed log line, for example:

`[0712 LOCAL] SELF-CARE · COMPLETE · 4°C CLEAR · 12 ONLINE · WAXING 63%`

This is the "military self-care" log: short, timestamped, with context, and the same shape every time.

---

## 2. The 15-month reveal (month by month)

**There is no month-by-month widget reveal schedule in code.** What exists:

1. **Paid-tag gate:** free and paid users get different layouts.
2. **Feature unlocks** (`utils/interfaceEvolution.ts:303`): PatternInsights, MoodAnalytics and NarrativeWidget unlock from badge and level scores, not from calendar time.
3. **QIE or time-of-day visibility:** SelfCare, Intentions, Planner and Recipe.
4. **MonthlyPulseWidget:** a message for months 1–12. It was broken by F2 and is now fixed. It is **capped at 12, not 15.**

A paid user therefore sees the full stack, about 40 widgets, on day 1. The Digital UX routine of a gradual 15-month build-up is not implemented.

Suggested schedule (a proposal for review, not built):

| Month | Reveal |
|---|---|
| 0 | Time, Memory, Log, Emotional Check-in |
| 1 | Self-Care, Planner, Intentions |
| 2 | Calendar, Recipe, Contextual Prompts |
| 3 | Energy, Mood Analytics |
| 4 | Patterns, Pattern Insights |
| 5 | Narrative, Goal Journey (Story) |
| 6 | Cohort, Chat Catalyst |
| 7 | Interventions, Integrity |
| 8 | Quantum State, Signal Stream |
| 9 | Quantum Engine stack |
| 10 | User Metrics, Correlated Indexes |
| 11 | Chakra, Interface Evolution |
| 12 | Benchmark, System Pulse |
| 13 | Architect, System Progress |
| 14 | Cosmic Update, Micro tools |
| 15 | Full OS; Monthly Pulse month-15 graduation message |

F2 makes this possible, because `joinedAt` now reaches the client. A gate could be one `useMonthsSinceJoin()` hook plus a reveal map in `System.tsx`.

---

## 3. Lag test (static) and loading speed

### Fixed in this push
- **F4** `utils/sound.ts:449`: `/api/update-current-sound` no longer blocks audio start. It is now fire-and-forget.
- **F5** `utils/breathe.ts:101`: `setState` returns the previous state when nothing changed. Breathe calls `useBreathe` at the top of System, and only 1 of 38 widgets is `React.memo`, so each no-op tick used to re-render about 50 widgets.
- **F6** `MicroGameWidget.tsx:828`: the game ignores keys typed into inputs, textareas, selects and contentEditable elements, and keys pressed while it is off-screen.
- **F7** `queries.ts` stats block: `staleTime: 110s` and `refetchOnWindowFocus: false`. Polling stays at 120s.

### Open, by priority

| ID | Issue | Where | Fix |
|---|---|---|---|
| O1 | Radio countdown writes a store every 1s, and System subscribes at the top level, so the whole tree re-renders | `utils/radio.ts:158`, `System.tsx:126` | Move the subscription into a `<RadioBlock/>` |
| O2 | QuantumRandom records a QIE signal automatically every 1–72s (both hooks run, even when one is hidden). This floods the 1000-signal buffer and re-renders 7 subscribers | `QuantumRandomWidget.tsx:39` | Record only on click; move side effects out of the state updater |
| O3 | Returning to System re-fetches `/api/user-profile` 3 times, plus raw fetches for cohorts, me, deployment-status and feedback | `SystemProgressWidget.tsx:1577,1646`, `QuantumEngineWidgets.tsx:179`, `UserMetricsWidget.tsx:42` | Switch to `createQuery` with `staleTime` |
| O4 | `new QueryClient()` has no defaults | `entries/app.tsx:119` | `staleTime: 60s`, `refetchOnWindowFocus: false` (global; needs a regression pass) |
| O5 | Only QEW uses `LazyMount`. Biofield, Dashboard (the 2,500-line SystemProgress), Stats, Investor, Calendar and Benchmark mount eagerly | `System.tsx:1003` | Wrap them in `LazyMount` |
| O6 | Bundle: `app.js` is 716K on disk. There is no `React.lazy`; the only dynamic import is also imported statically | `scripts/build/client.build.ts`, `app.tsx` | Load the Settings, Api and Admin tabs with `React.lazy` |
| O8 | Logs tab: mouse idle or active re-renders up to 500 unmemoized rows | `Logs.tsx:54,158,222` | `React.memo(LogContainer)` and a memoized list |
| O9 | System subscribes at the top level to `usersOnline`, `liveMessage`, `weather` and `soundDescription` | `System.tsx:106–125` | Leaf display components |
| O10 | SelfCare streak is recomputed on every render | `SelfCareMoments.tsx:55` | `useMemo([logs])` |
| O11 | Time widget `Clock` runs at 100ms but shows only seconds | `TimeWidget.tsx:139` | 250–1000ms |
| O12 | `sovietGameSounds.getCtx` has no try/catch | `utils/sovietGameSounds.ts:15` | Wrap it the same way `sovietKeyboard` does |

**Sounds:** the 5 audio modules each keep one reused AudioContext. None is created per click and no audio file is loaded per play. Planner's context never calls `resume()`, so its sound may be silent after iOS suspends the context.

---

## 4. Data integrity and wiring defects (open)

| ID | Defect | Evidence |
|---|---|---|
| O13 | **OS Journal shows the wrong data.** It requests `?events=os_vitals_snapshot,…`. GET `/logs` ignores the query, and nothing on the server writes that event, so ordinary notes render as vitals | `SystemProgressWidget.tsx:1590`, `api.ts:1082` |
| O14 | UserMetrics reads `data.archetype` from `/api/cohorts`, which does not return it, so that branch is dead | `UserMetricsWidget.tsx:42–51` |
| O15 | QuantumSign buttons write a localStorage key that nothing reads | `QuantumSignWidget.tsx:126–138` |
| O16 | Intentions and the SelfCare daily count are stored only in localStorage; they are lost on a device change | `IntentionsWidget.tsx:88` |
| O17 | Recipe logs as a `note` (user-editable), but the server scores `recipe_viewed`, which no Log row ever has | `RecipeWidget.tsx:167`, `scheduled-jobs.ts:5047` |
| O18 | `localStorage.setItem` is called during render | `System.tsx:871, 908` |
| O19 | ApiPage links `/api/export/all-logs`, which has no route | `ApiPage.tsx:62` |
| O20 | `JournalReflection.tsx` is an orphan (dead code) | — |
| O7 | QIE sync fires only when the count of recent signals is a multiple of 10 and the cooldown has passed, so signals can stay unsynced | `intentionEngine.ts:247` |
| O22 | Portrait reads `version`, `streak` and `patternStrengthIndex`, which the API type does not declare, so those fields may render empty | `PublicProfile.tsx:369,404,448` |
| O21 | 98 type errors remain, including 36 in `badges.ts`: a duplicate key at line 6883, a `'mastery'` category that is not in the union, and an unknown `ocean_wave` badge type | `tsc --noEmit` |

---

## 5. Widget usage data log

There was no production database access, so these are **code-level emitters**, not live counts.

**Client QIE signal sources** (number of `recordSignal` call sites):
- energy 26, intentions 24, selfcare 15, journal 13, qos 12, mood 11
- planner 7, log 7, memory 6, cohort 5, calculator 3
- recipe 2, goals 2, badges 2, resilience 1, astrology 1
- micro_game 1 (`micro_game` is not in the source union; that is a type error)

**Server Log events written by `api.ts`** (call sites):
- `emotional_checkin` 7, `note` 5
- `system_feedback` 3, `badge_unlock` 3, `answer` 3
- `self_care` 2, `intention` 2, `qi_rfi` 2, `assembly_directive` 2, `chat_message_like` 2
- 1 each: `users_online`, `users_total`, `settings_change`, `quantum_intent_signal`, `plan_set`, `ping`, `live_message`, `generated_story`, `direct_message_sent`, `community_coherence_pulse`, `chat_message`, `prayer_scripture`, `other`

**Live usage:** `GET /api/stats/ai-usage` and the admin endpoints exist for this. A per-widget usage rollup, such as counts of `quantum_intent_signal` grouped by `metadata.source` over 30 days, does not exist yet. That is the next step for a real usage ledger.

---

## 6. Monk-lifestyle note
Most widget outputs are deterministic and rule-based (Energy, Patterns, Narrative, Cohort, Interventions), so they can be explained to the user. AI is limited to Memory, Recipe, Story and the Cosmic, Prayer and QI commands.

The two transparency gaps:
- **O13:** a widget presents notes as "vitals".
- **O16:** some user data lives only on one device.

Closing these comes before adding more surface area.

## 7. Files changed
- `src/client/stores/intentionEngine.ts`: F1
- `src/server/models/user.ts`, `src/shared/types/index.ts`: F2
- `src/client/components/QuantumEngineWidgets.tsx`: F3
- `src/client/utils/sound.ts`: F4
- `src/client/utils/breathe.ts`: F5
- `src/client/components/MicroGameWidget.tsx`: F6
- `src/client/queries.ts`: F7, F8
- `docs/diagnostics/WIDGET-HEALTH-SCAN-2026-11-30.md`: this report
