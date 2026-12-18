# LOT® WIDGET HEALTH — SCAN REPORT
## Date: 2026-12-18 · Routine: LOT® Widget Health (scheduled) · Branch: `claude/charming-albattani-ksousc`

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS — WIDGET HEALTH SITREP                              ║
║  Scope: 43 widget components · System tab · Portrait · QIE       ║
║  Base: master 9f2b88c (2026-11-17)                               ║
║  STATUS: 1 CRITICAL FIXED · 8 FIXES APPLIED · BUILD GREEN        ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF

| # | Severity | Finding | Status |
|---|---|---|---|
| 1 | **CRITICAL** | `analyzeIntentions()` threw `ReferenceError: dayMs is not defined` for **every user with ≥1 QIE signal**. This has been on master since **QIE v112, 2026-08-03** (`intentionEngine.ts:3332`). The throw happens in System's `useEffect`, so `AppErrorBoundary` can show "Something went wrong · dayMs is not defined" and pattern recognition never updates. | **FIXED**, runtime-verified (old code: THROW; new code: 27 patterns) |
| 2 | HIGH | `/me` never returned `joinedAt`, so **MonthlyPulseWidget (the month-by-month reveal pulse) could never show** | **FIXED** |
| 3 | HIGH | Breathe 100ms ticker sat at the top level of System, so all ~50 widgets re-rendered 10×/s while Breathe was on | **FIXED** (isolated `BreatheBlock`) |
| 4 | HIGH | QuantumRandomWidget recorded ~320 passive QIE signals/hour, evicting real user signals from the 1000-cap store and polluting usage data | **FIXED** (throttled to 1 per 10 min, paused when tab hidden, side effect moved out of the state updater) |
| 5 | HIGH | `POST /api/story` filtered on events nobody writes (`log_entry`, `journal`, `memory_answer`, `self_care_checkin`), so Story only ever saw mood data | **FIXED** (now reads `note`, `answer` and `self_care_complete`, plus the legacy names) |
| 6 | MED | Quantum Engine "CARE" dimension always rendered blank (`dimensions.selfcare` instead of `selfCare`) | **FIXED** |
| 7 | MED | 7 `/api/stats/*` hooks refetched on every System tab remount (staleTime 0) | **FIXED** (staleTime 60s; 7 fewer requests per return to the tab) |
| 8 | MED | A double click on a Memory answer fired two AI round-trips | **FIXED** (4s per-question lock) |
| 9 | MED | QIE module read localStorage unguarded at load. Blocked storage would kill the System tab | **FIXED** (guarded read) |
| 10 | — | Remaining open items: §3, §4, §9 (backlog) | OPEN |

**Checks run:** `yarn build` **green** (client + server). `tsc` client errors went from 104 to **99**; all remaining errors pre-date this run, and this run added no new ones. Server `tsc` has **0 errors**. QIE runtime harness: pass.
**Not run:** live lag test in a browser. The container has no Postgres or app env, so §6 lag numbers come from static timer and render analysis, not measured traces.

---

## 1. CHANGES IN THIS PUSH

| File | Change |
|---|---|
| `src/client/stores/intentionEngine.ts:3332` | `dayMs` → `24*60*60*1000` (crash fix) |
| `src/client/stores/intentionEngine.ts:~113` | `safeGet()` around module-load `localStorage.getItem` |
| `src/server/models/user.ts` · `src/shared/types/index.ts` | `joinedAt` added to `useProfileView()` / `UserProfile` (it is only returned to the user themself, through `/me`) |
| `src/client/components/System.tsx` | New `BreatheBlock` component owns the Breathe state. Both `<Block label="Breathe:">` usages replaced |
| `src/client/components/QuantumRandomWidget.tsx` | Ref-driven countdown, `document.hidden` pause, signal throttle |
| `src/client/components/QuantumEngineWidgets.tsx:472` | `selfcare` → `selfCare` |
| `src/client/components/MemoryWidget.tsx` | `answerLockRef` double-submit guard |
| `src/client/queries.ts` | `staleTime: 60000` on the 7 stats hooks |
| `src/server/routes/api.ts` (`/story`) | Event filters match the events actually written |

---

## 2. WIDGET WIRING MATRIX

Legend:
- **Mount**: F = free layout (`System.tsx:411–539`); P = paid layout (Usership/R&D, `System.tsx:607–1069`).
- **Log**: writes a row to the `Log` table.
- **QIE**: calls `recordSignal`.
- **AI**: the data reaches the LOT AI Memory prompt (`formatLog` in `server/utils/memory.ts:784`). That function keeps only `answer`, `chat_message`, `note`, `settings_change`, `plan_set` and `emotional_checkin`.
- **EB**: the widget sits in its own `WidgetErrorBoundary`. "grp" means it shares a boundary with its group.

| Widget | Mount | Data → route | Log | QIE | AI / Story | EB | Notes |
|---|---|---|---|---|---|---|---|
| Time | F,P | `me`, chime | – | – | – | **no** | Not wrapped |
| QuantumRandom | P | local RNG | – | calculator (throttled now) | – | **no** | Fixed in this push (§0-4) |
| MonthlyPulse | P | `me.joinedAt`, LS `lot_pulse_{uid}` | – | – | – | yes | Now gets `joinedAt`. Usership only (excludes R&D) |
| Recipe | P | `/recipe-suggestion`, `/logs` | **as `note`** | recipe | leaks into AI as a journal note | yes | Should be `recipe_viewed` |
| ContextualPrompts | P | `/contextual-prompts` | "Skipped prompt" **as `note`** | mood | pollutes AI journal | grp | Dismiss awaits the network (lag) |
| ChatCatalyst | P | `/chat-catalysts` | – | journal:connection_accepted | – | grp | Wrong source, so P105 is dead |
| Interventions | P | `/interventions` | – | mood | – | grp | |
| EnergyCapacitor | P | `/energy` | – | **selfcare**:energy_* | – | grp | Inflates the selfCare dimension |
| ChakraErgonomics | P | store | – | selfcare | – | grp | |
| Narrative | P | `/narrative` | – | journal | – | grp | Gated by `narrativeReflection` |
| GoalJourney | P | `/goal-progression` | – | goals | – | grp | |
| Evolution / InterfaceEvolution | P | `/narrative`, `/logs`, store | – | – | – | grp | |
| EmotionalCheckIn | P | `/emotional-checkin(s)` | `emotional_checkin` | mood:{state} | **yes** | yes | P72 expects `mood_checkin`, so that pattern is dead |
| SelfCareMoments | P | `/logs`, LS | `self_care_complete/skip` | selfcare | Dropped by AI. **Story fixed** | yes | |
| Intentions | P | LS `current-intention` only | **no** | intentions | **AI never sees it** | yes | No server persistence |
| Subscribe | F,P | LS | – | – | – | yes | The paid branch is dead code (it returns null for paid tags) |
| PatternInsights / CohortConnect | P | `/patterns`, `/cohorts`, `/pattern-evolution`, `/energy` | – | mood, cohort | – | grp | |
| Planner | P | `/logs` | `plan_set` | planner | **yes** | grp | |
| Memory | F,P | `/memory`, `/memory/answer` | `answer` | memory/medical/resilience | **yes** + Story | yes | Double-submit fixed |
| MicroCalculator / MicroGame / MicroImage | P (Game also F) | LS `reward-widgets` | – | calculator/intentions | – | grp | Game keydown is global (fires inside inputs) |
| CosmicUpdate | P | POST `/cosmic-update` | – | – | – | yes | |
| QuantumSign | P | `/logs`, LS | – | – | – | yes | LS `quantum-sign-action` is written, never read |
| Angel/CorporatePlan/DemoDay | P | LS `lot-investor-mode` (render, no try) | – | – | – | grp | Needs a reload to react to the switch |
| QuantumEngineWidgets | P (LazyMount) | `/user-profile`, `/energy` | – | qos/intentions | – | yes | CARE fixed |
| QuantumState / PatternRecognition / AIFeedback / SignalStream / Integrity | P | QIE store, `/logs`, `/os/diagnostics` | – | (PR only) | – | grp | Read-only consumers. Now recover after the §0-1 fix |
| UserMetrics | P | `/os/*`, `/cohorts`, `/me` | – | qos | – | grp | Duplicates the `/cohorts` and `/me` fetches |
| CorrelatedIndexes | P | `/os/indexes` | – | – | – | grp | |
| SystemProgress | P | `/system/*`, `/logs` | – | qos | – | grp | **OS Journal broken** (§3-1); requests run as a waterfall |
| SystemPulse | P | `/system/pulse` every 10s | – | – | – | grp | hidden-aware ✓ |
| Architect | P | selfAssembly | – | – | – | yes | |
| Calendar | P | `/logs` | `calendar_entry` | log | Dropped by AI | yes | |
| Benchmark | P | `/logs` | – | – | – | yes | |
| **JournalReflection** | **orphan** | – | – | journal | – | – | Dead file |
| **AwarenessDashboard** | **orphan** | – | – | mood | – | – | Still documented in WIDGETS.md |

**Portrait (PublicProfile.tsx ← `public-api.ts:741`)**
- **What it shows:** city, local time, weather (always °C at `:344`, ignoring the Fahrenheit setting), memory story, psychological profile, correlated indexes, assemblyPhase.
- **What it doesn't show:** any widget data.
- **Mismatches with the System tab:**
  - Portrait takes its archetype from the server (`extractUserTraits`), while System uses the client QIE `classifyPhysiologicalCohort`. The two can disagree.
  - Portrait's assemblyPhase counts lifetime logs, and the auto-created empty `note` rows inflate that count.

---

## 3. OPEN WIRING DEFECTS (not fixed: need product decisions or larger diffs)

1. **The SystemProgress OS Journal shows the wrong rows.**
   - It requests `/api/logs?events=os_vitals_snapshot,os_signal_report&limit=10` (`SystemProgressWidget.tsx:1590`).
   - `GET /logs` (`api.ts:1082`) ignores both params. Neither event is whitelisted, and nothing writes them.
   - Result: unrelated rows render as "vitals".
2. **`GET /logs` has a write side effect.** It creates an empty `note` (`api.ts:1240`). This pollutes the AI's 40-log window, Portrait's assemblyPhase, and usage counts.
3. **The AI context window is crowded out.**
   - The Memory prompt takes the last 40 logs of any type (`api.ts:2181`).
   - QIE sync bulk-inserts `quantum_intent_signal` rows (`api.ts:3677`), and those are dropped by `formatLog`. So the AI often sees very few real entries.
   - **Recommendation:** filter by event at the query.
4. **The richer prompt builder is dead at runtime.** `#server/utils/memory` resolves to the legacy `memory.ts`, not `memory/index.ts`. As a result, the richer `formatLog` in `memory/question-generator.ts:844` never runs, even though it handles `self_care_*`, `quantum_intent_signal` and `medical_record`.
5. **Dead QIE patterns (the expected signal name is never recorded):**
   - P71: `goal_completion`
   - P72: `mood_checkin` family
   - P105: `message_sent`/`chat_message`
   - P107: `event_created`/`deadline_set`
6. **`/qi` and `/assembly` filter on `pattern_detected`, which nothing writes.**
7. **Unwritten whitelisted events:** `weather_update`, `theme_change`, `user_login`. Their Logs.tsx renderers are dead.
8. **`/api/export/all-logs` is listed in ApiPage but has no route.**
9. **QIE localStorage keys are not scoped per user** (`intention-signals`, `user-index`, …) and are not cleared on logout. After an account switch, the previous user's signals sync to the new account through `/api/quantum-intent/sync`. **This is a privacy issue, recommend priority.**
10. **WIDGETS.md has drifted:**
    - It cites endpoints that don't exist (`/api/growth-stats`, `/api/os-status`, `/api/profile`, …).
    - It is missing Calendar, Benchmark, Architect, Integrity, MonthlyPulse, MicroImage and CorrelatedIndexes.

---

## 4. DATA STORAGE RISKS

- **Unguarded localStorage reads and writes during render** at `System.tsx:839–940`. This includes `setItem` and `Math.random()` cooldowns in IIFEs, so the Intentions and Subscribe widgets re-roll on every re-render. The §0-3 fix makes this much rarer, but the IIFEs should move into effects.
- **Other unguarded call sites:**
  - `IntentionsWidget.tsx:40,88,97,141`
  - `SelfCareMoments.tsx:102,171,189,206`
  - `MemoryWidget.tsx:192`
  - Subscribe, QuantumSign, and the Investor widgets
- **The QIE module-load read is now guarded** (§0-9).

---

## 5. LOADING SPEED

| Bundle | Raw | Gzip |
|---|---|---|
| `app.js` | 730 KB | 185 KB |
| `about.js` | 442 KB | 131 KB |
| largest shared chunks | 238 / 195 / 149 KB | 58 / 64 / 38 KB |
| total `dist/client/js` | 1.9 MB | — |

- **No widget is code-split.** There is no `React.lazy`; only QuantumEngineWidgets uses `LazyMount`.
  - **Next step:** `React.lazy` plus `LazyMount` for the below-the-fold paid widgets (Stats, Investor, Calendar, Benchmark, Architect, SystemProgress at 2.5k lines, MicroGame at 1k lines). Expected effect: a large cut to `app.js`.
- **About 33 requests fire on each System tab mount.** System also remounts on every tab switch (`TabPanel unmountWhenInactive`, `app.tsx:162,187`). This push removes 7 of them on repeat visits.
- **Remaining duplicates and waterfalls:**
  - `SystemProgressWidget.tsx:1577` fetches `/api/user-profile` (duplicate).
  - `UserMetricsWidget.tsx:42,55` fetches `/api/cohorts` and `/api/me` (duplicates).
  - `SystemProgressWidget.tsx:1645` loads deployment-status, then my-feedback and feedback-analytics only after it returns (waterfall).
- **Heavy work repeated on mount:** `analyzeIntentions` and `recomputeAssembly` run from System, again from SystemProgress, and again from the QOS monitor.

---

## 6. LAG TEST (static analysis: buttons · sounds · controls · loading)

| Area | Finding | Status |
|---|---|---|
| Breathe | 100ms ticks re-rendered the whole tree | **fixed** |
| QuantumRandom | Two 1s intervals with no hidden-tab pause, plus atom writes that re-render 7 subscriber widgets | **fixed** |
| Memory buttons | No double-submit guard | **fixed** |
| ContextualPrompts dismiss | Waits on `axios.post` before the UI updates (`:224–240`) | open: make it optimistic |
| MicroGame | Global keydown fires inside inputs. `getComputedStyle` runs every 150ms tick | open |
| Clock | `interval={100}`; 250–500ms would be enough | open (low) |
| Sound | **5 separate AudioContexts** (`sound.ts:342`, `sovietChime`, `sovietKeyboard`, `sovietGameSounds`, `plannerWidget:250`). All are lazy singletons, and no click awaits audio. The ambient context is never suspended when sound is off | open: unify behind one `getAudioContext()` and suspend when off |
| Timers | Every `setInterval` is cleared on unmount. **No interval leaks.** One-shot `setTimeout` chains aren't cleared, which is harmless | ok |
| Listeners | `radio.ts:118` `ended` listener is never removed and holds a stale closure | open (low) |

---

## 7. QIE · MEMORY · STORY WIRING

- **Signal pipeline:** `recordSignal` (`intentionEngine.ts:199`) → localStorage `intention-signals` (cap 1000, 7-day retention) → batch POST `/api/quantum-intent/sync` (`api.ts:3661`) → `Log` table as `quantum_intent_signal`.
- **Sources recorded:** astrology, badges, calculator, cohort, energy, goals, intentions, journal, log, memory, medical, mood, planner, qos, recipe, resilience, selfcare.
- **Phantom sources:** `ecosystem`, `time` and `qosSnapshot` appear in the dependency maps but are never recorded (these show up as TS errors).
- **Memory:** the healthiest path. `answer` logs carry Q/O/A into the AI prompt and the Memory Story.
- **Story:** fixed in this push so it sees journal notes and answers, not just moods.

---

## 8. PROGRAM ALIGNMENT

### 8.1 Data container vs data display + "military log" sync

Each widget is classified as one of three types:
- **Container**: it writes durable data. Memory, Planner, EmotionalCheckIn, SelfCare, Calendar.
- **Display**: it only reads. QuantumState, SignalStream, CorrelatedIndexes, UserMetrics, SystemPulse.
- **Hybrid**: Intentions and Recipe.

Context sync today:
- No widget posts its context (weather, time, users online) to the Log as its own entry.
- Every Log row is stamped by `getLogContext` with city, country, TZ, T, H and astrology. AI entries render as `[Module] D MMM YYYY, HH:mm, City, Country, T:x℃, H:y%`.
- So the **header of a military-format entry already exists**. What is missing is a **uniform interaction event**.

Proposal (not implemented, it needs a decision): one `widget_action` log event, written by a shared `logWidgetAction(widget, action, payload)` helper. Format:

```
[SITREP] 0342Z 18DEC26 · GRID: <City> · WX: T-2℃ H71% · NET: 14 ONLINE
UNIT: PLANNER · ACT: PLAN_SET · STATUS: COMPLETE
```

Containers would write on commit, and interactive displays on deliberate action only (never passive ticks). This one event also provides the **platform-wide widget usage log** (§8.4).

### 8.2 Monk lifestyle / transparency

The QuantumRandom fix is in this spirit: the system no longer fabricates "activity" the operator never performed.

Two remaining transparency gaps:
- Recipe views and prompt skips are written into the AI journal as if they were the operator's own notes.
- Intentions never reach the AI at all.

**Principle for the next build: only deliberate acts enter the record, and every deliberate act enters it.**

### 8.3 15-month UI reveal (Digital UX routine)

As implemented, there is **no month-based widget schedule**. The gates are:
- **Paid vs free:** a binary split.
- **Evolution-level feature unlocks:** `interfaceEvolution.ts:303–336`. For example, `intentionHistory` unlocks at level ≥15, `narrativeReflection` at depth ≥.66 and level ≥30, `exportData` at ≥25.
- **Time-of-day cooldowns.**
- **MonthlyPulse:** a once-per-month message that only started working with this push.

So a paid user sees all ~45 widgets on day 1.

Proposed reveal ladder, keyed on `joinedAt` (now available on the client). Not implemented: it is a product decision.

| Month | Reveal |
|---|---|
| M1 | Time · Memory · Breathe · Weather · Planner |
| M2 | EmotionalCheckIn · SelfCare · Intentions |
| M3 | Energy · Recipe · Calendar |
| M4 | Narrative · GoalJourney · Evolution |
| M5 | PatternInsights · Interventions · ContextualPrompts |
| M6 | CohortConnect · ChatCatalyst |
| M7 | Micro widgets · QuantumRandom · QuantumSign |
| M8 | QuantumEngine · QuantumState |
| M9 | PatternRecognition · SignalStream · AIFeedback |
| M10 | UserMetrics · CorrelatedIndexes · Integrity |
| M11 | Chakra · Cosmic · InterfaceEvolution |
| M12 | SystemProgress · SystemPulse |
| M13 | Architect · Benchmark |
| M14 | Stats dashboard |
| M15 | Full OS + investor layer |

### 8.4 Usage data log

**There is no per-widget usage telemetry anywhere on the platform** (no analytics SDK, no counters). The closest proxy is QIE signals: 36 call sites in components. Signal source counts are now less noisy after the QuantumRandom throttle.

The `widget_action` event in §8.1 would provide the per-widget log. A `/api/stats/widget-usage` aggregate could then feed the Stats dashboard.

---

## 9. BACKLOG (ranked)

1. QIE localStorage scoping per user, and clear on logout (privacy, §3-9)
2. Stop `GET /logs` creating empty notes, and filter the AI 40-log window by event (§3-2, §3-3)
3. `React.lazy` + `LazyMount` for below-the-fold paid widgets (§5)
4. Fix the OS Journal query or the server `events` param (§3-1)
5. Route Recipe and prompt-skip off `note`; persist Intentions (§8.2)
6. `widget_action` event + usage stats (§8.1, §8.4)
7. Optimistic ContextualPrompts dismiss; one shared AudioContext (§6)
8. Rename signals so P71/P72/P105/P107 match; drop the phantom sources (§3-5)
9. Refresh WIDGETS.md; delete or mount JournalReflection and AwarenessDashboard

---
```
END SITREP · WIDGET HEALTH 2026-12-18 · BUILD GREEN · NEXT SCAN ON SCHEDULE
```
