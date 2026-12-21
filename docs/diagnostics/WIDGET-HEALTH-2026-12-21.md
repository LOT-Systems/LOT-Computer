# LOT® Widget Health — 2026-12-21

```
REPORT ID      WH-20261221-01
ROUTINE        LOT® Widget Health (scheduled, unattended)
BRANCH         claude/charming-albattani-1tgdax
BASE           9f2b88c (Badge Codex v33)
BUILD          GREEN: client:js:build exit 0 · tsc errors 104 → 101 (none new)
STATUS         2 fixes pushed · 9 findings logged · 0 regressions
```

---

## 0. SITREP (bottom line up front)

| # | Item | Result |
|---|------|--------|
| 1 | Main bundle `app.js` (prod, minified) | **729,837 B → 580,719 B (−149,118 B, −20.4%)** |
| 2 | QuantumRandomWidget idle ticks while on another tab | **2 × 1 Hz → 0** (paused off-tab and while hidden) |
| 3 | Duplicate `recordSignal` under StrictMode (side effect in setState updater) | **Fixed** |
| 4 | System Progress → Session logs: 3 entries with blank labels, duplicate React keys | **Fixed** |
| 5 | Log context: `usersOnline` not stamped into entries | **Open** (F-03) |
| 6 | `POST /api/logs` takes any `event` string from the client | **Open, security** (F-01) |
| 7 | Month-by-month reveal: no time gating, so paid layout mounts ~40 widgets at once | **Open** (F-05) |

---

## 1. Inventory: widget wiring and data storage

All 41 `*Widget` components mount from one file, `src/client/components/System.tsx` (System tab). There are no dead imports: every widget imported there is rendered. There are 25 `WidgetErrorBoundary` groups. Only one `LazyMount` (viewport-deferred) is in use, for `QuantumEngineWidgets`.

| Widget | LOC | Net | localStorage | Intervals | QIE `recordSignal` | Memory/Story |
|---|---:|:-:|:-:|:-:|:-:|:-:|
| SystemProgressWidget | 2513→1103 | ● | ● | 3 (gated) | — | ● |
| MicroGameWidget | 988 | — | — | 1 (viewport-gated) | ● | — |
| QuantumEngineWidgets | 651 | ● | ● | — | ● | — |
| PatternRecognitionWidget | 561 | — | ● | — | — | ● |
| IntegrityWidget | 476 | — | — | — | — | — |
| MemoryWidget | 400 | ● | ● | — | ● | ● |
| UserMetricsWidget | 379 | ● | — | — | — | — |
| RecipeWidget | 345 | — | — | — | ● | — |
| AIFeedbackWidget | 311 | — | — | — | — | — |
| MicroImageWidget | 311 | — | — | — | ● | — |
| CohortConnectWidget | 304 | — | — | — | ● | — |
| PlannerWidget | 300 | — | — | — | ● | — |
| SystemPulseWidget | 300 | ● | — | 1 (10 s, gated) | — | — |
| IntentionsWidget | 296 | — | ● | — | ● | ● |
| ArchitectWidget | 295 | — | — | — | — | — |
| ContextualPromptsWidget | 289 | ● | — | 1 (15 s, gated) | ● | ● |
| CalendarWidget | 281 | ● | — | — | — | — |
| CosmicUpdateWidget | 250 | — | — | — | — | — |
| QuantumStateWidget | 244 | — | — | — | — | ● |
| PatternInsightsWidget / NarrativeWidget / EvolutionWidget / MicroCalculatorWidget / ChakraErgonomicsWidget / InterfaceEvolutionWidget / QuantumSignWidget / CorrelatedIndexesWidget / SignalStreamWidget / TimeWidget / GoalJourneyWidget / MonthlyPulseWidget / AngelInvestorWidget / ChatCatalystWidget / BenchmarkWidget / DemoDayWidget / CorporatePlanWidget / InterventionsWidget / QuantumRandomWidget / SubscribeWidget | 41–226 | mixed | mixed | TimeWidget 1 Hz, Calc 10 s, Chakra 2 min (gated), QRandom (now gated) | Calc, Chakra, Goal, Narrative, PatternInsights, Interventions, ChatCatalyst, QRandom | Narrative, Goal, Correlated, InterfaceEvolution |

**How data is stored.** There are three tiers:
1. Server `Log` rows: notes, check-ins, intentions, plans, badges, QIE signals as `quantum_intent_signal`, RFI, assembly directives, prayer, generated story.
2. The nanostores `intentionEngine` signal buffer, synced through `POST /api/quantum-intent/sync`.
3. Per-device `localStorage` in 12 widgets: UI conveniences plus some state (Intentions, QuantumSign, Memory). Anything in this tier stays on one device and does not reach the server.

**Testing.** There are no unit or component tests for any widget, and no test runner is configured in `package.json`. The only safety nets are `WidgetErrorBoundary` (which isolates crashes and records mount time in `widgetTimings`) and the `/admin-api/widget-diagnostic` endpoint, which covers the stats widgets only.

---

## 2. Wiring with LOT® AI, the System tab, and Portrait

- **System tab:** all widgets live here. ✅
- **Portrait (profile):** there is no component called "Portrait" in the codebase. The profile surface is `PublicProfile.tsx`, and **it imports no widgets.** Widget-derived data (archetype, streaks, badges, awareness index) reaches the profile only through server fields. **Gap F-06.**
- **LOT® AI:** AI output reaches widgets indirectly through server routes: memory question generation, recipe suggestions, weekly summary, generated story. `RecipeWidget` is the only widget that calls an AI-backed path directly. AIFeedbackWidget and ChatCatalystWidget display results; they do not call the model.

## 3. Wiring with LOT® Quantum Intent Engine, Memory and Story

- 22 components call `recordSignal(...)`. By source: intentions ×12, mood ×10, selfcare ×4, journal ×3, calculator ×3, planner, micro_game, memory.
- **Mislabel:** QuantumRandomWidget records under source `'calculator'`. That inflates the calculator dimension in the QIE (F-08).
- About 19 widgets are display-only and emit no usage signal, so the QIE cannot tell they were seen or used.
- Memory and Story: MemoryWidget, NarrativeWidget and PatternRecognitionWidget read the memory/story pipeline. The story is persisted as a `generated_story` log with context. ✅

## 4. Widget as data container or display; context sync into the Log

Every server-side log write goes through `getLogContext()`. That stamps weather (temp, humidity, description), city/country, time zone, local date-time, and ambient astrology (rokuyo, moon phase and illumination, hourly and western zodiac).

| Context field | Stamped | Note |
|---|:-:|---|
| Weather | ✅ | From cached `WeatherResponse` (stale window applies) |
| Time / TZ | ✅ | |
| **Users online** | ❌ | `User.countOnline()` exists and streams over SSE (`users_online`), but **it is never written into log context.** F-03 |
| system_feedback log | ❌ | `api.ts:4668` writes **no context** and does not truncate text to `MAX_LOG_TEXT_LENGTH`. F-04 |

**Military comms log format (proposal).** Every interactive widget action posts one terse line:

```
2026-12-21 03:31Z · SYS/QRND · ACT:OBSERVE · VAL:42 · WX:-2C CLR · ONL:7 · MOON:WAX 61%
```

Fields: DTG · UNIT/WIDGET · ACTION · VALUE · weather · users online · moon. This needs F-01 (an event whitelist) and F-03 (users online in context) first.

## 5. Monk lifestyle: LOT® AI as a pure, transparent practice

Observations against that principle:
- **Transparency gap:** a user cannot see which of their logs and signals were sent to the AI for a given output. Proposal: add an `ai_inputs` digest (event IDs and counts, no content) to the metadata of AI-generated logs, and show it as a single "Sources:" line.
- **Restraint:** the paid layout shows about 40 widgets at once. A monk-style reveal would show a few, with the rest earned over time (see §6).
- **Purity of record:** the 12 localStorage widgets keep state the user cannot export or audit. Move meaningful state, such as Intentions, into Logs.

## 6. 15-month, month-by-month UI reveal (Digital UX routine)

**Finding F-05:** there is **no calendar or tenure gating** of widgets. Reveal today depends only on:
- paid tag (Usership / R&D): basic layout vs full layout, and
- `$layoutDensity` (spacing that evolves with mastery), plus a few behavioural toggles (Subscribe cooldown, recipe/planner checks).

`daysSinceStart` is already computed in `System.tsx:250` from the first answer. Proposed 15-month reveal map, using the existing widgets:

| Month | Unlock |
|---|---|
| M1 | Time, Weather, Check-in, Memory, Self-care |
| M2 | Intentions, Recipe, Planner |
| M3 | Calendar, Monthly Pulse, Goal Journey |
| M4 | Pattern Insights, Mood Analytics |
| M5 | Narrative, Contextual Prompts |
| M6 | Quantum State, Signal Stream, Quantum Random |
| M7 | Pattern Recognition, Correlated Indexes |
| M8 | Cohort Connect, Chat Catalyst, Community stats |
| M9 | User Metrics, Energy Capacitor, Chakra Ergonomics |
| M10 | Evolution, Interface Evolution, Interventions |
| M11 | Quantum Engine Connect, Quantum Sign, Cosmic Update |
| M12 | Integrity, AI Feedback |
| M13 | Architect, System Pulse |
| M14 | System Progress, Benchmark |
| M15 | Micro Game / Image / Calculator (the easter-egg layer), with full density |

Admins and R&D bypass the gate. This is not implemented, because it changes product behaviour and needs a decision from S-2.

## 7. Loading speed: optimizations shipped

**OPT-1 · SESSION_REPORTS split.** `SystemProgressWidget` carried a static 1,400-line changelog that shipped in the main bundle and was rendered only when a user expanded "Session logs". It now lives in a new file, `systemProgressSessionReports.ts`, and loads with a dynamic `import()` on first expand. While it loads, the list shows "Loading…", and the button shows its count once the data is in.

| Asset | Before | After |
|---|---:|---:|
| `app.js` (prod) | 729,837 B | **580,719 B** |
| new lazy chunk `systemProgressSessionReports-*.js` | — | 149,799 B (fetched on demand) |
| SystemProgressWidget share of app bundle (esbuild metafile) | 180,936 B | 31,527 B |

The same change fixed two side bugs: 3 entries (v112, v113, wiki-v87) used `version` and `title` instead of `session`, so their labels rendered blank and caused 3 tsc errors. Dates repeat (04-19, 04-21, 04-29…), so `key={report.date}` produced duplicate-key warnings; keys are now `date-index`.

**Next candidates (not done):**
- Wrap below-the-fold paid widgets in `LazyMount` (today only QuantumEngineWidgets uses it).
- `About.tsx` is very large (inline wiki). Confirm it stays out of `app.js`; it has its own entry.
- Five separate `AudioContext` singletons (`sound.ts`, `sovietChime`, `sovietKeyboard`, `sovietGameSounds`, `plannerWidget`). Merge them into one shared context to cut first-sound latency and avoid browser context limits.

## 8. Lag test: buttons, sounds, controls, loading

This is a static analysis. No live device run was possible: the container has no DB and no session.

| Surface | Status |
|---|---|
| SystemPulseWidget poll (10 s) | ✅ gated on hidden tab and inactive route |
| ContextualPrompts (15 s), Chakra (2 min), SystemProgress (60 s) | ✅ gated |
| MicroGame 150 ms loop | ✅ viewport-gated |
| **QuantumRandomWidget**, two 1 Hz counters plus a 10 s toggle | ❌ → ✅ **fixed (OPT-2):** paused while hidden or off the System tab; side effects moved out of the updater |
| TimeWidget 1 Hz chime check | ⚠ ungated, but cheap (no setState unless chiming). Acceptable. |
| MicroCalculator 10 s magic-time check | ⚠ ungated, cheap |
| Sounds | ⚠ 5 AudioContexts. The first sound per context pays the resume cost (see §7). |
| Mount timing | `WidgetErrorBoundary` warns above 50 ms in the console only. Not reported to the server (F-07). |

## 9. Data log of widget usage across the LOT® Systems platform

- There are **71 distinct `event` strings** in client and server code. The shared `LogEvent` type lists **9** (F-02, type drift; `Log.event` is typed `string`, so nothing catches it).
- Widget usage is measurable today only through `quantum_intent_signal` logs (`metadata.source`) and the event-specific logs (intention, plan_set, self_care*, emotional_checkin, answer, badge_unlock…).
- The admin "multi-widget sessions" metric exists (`api.ts:~2945`), counting 2 or more actions within 10 minutes.
- **Recommendation:** add a daily rollup `widget_usage_daily` (scheduled job) that counts `quantum_intent_signal` logs by source and event-specific logs by widget, plus a `widget_view` signal from each display-only widget's first viewport entry. That would give a complete platform-wide usage log.

---

## 10. Findings register

| ID | Sev | Finding | Location |
|---|---|---|---|
| F-01 | **HIGH (integrity)** | `POST /api/logs` accepts any client `event`, so a user can forge `badge_unlock`, `assembly_directive`, and similar entries in their own log. Whitelist client-postable events (`note`, `intention`, `plan_set`, `self_care*`…). | `src/server/routes/api.ts:1563` |
| F-02 | MED | The `LogEvent` union (9) has drifted from the events in use (71) | `src/shared/types/index.ts:111` |
| F-03 | MED | `usersOnline` is missing from `LogContext` / `getLogContext()` | `src/server/utils/logs.ts:25` |
| F-04 | LOW | The `system_feedback` log has no context and no length cap | `src/server/routes/api.ts:4668` |
| F-05 | MED (product) | No tenure-based month-by-month reveal | `src/client/components/System.tsx` |
| F-06 | LOW | Portrait/PublicProfile has no widget data surface | `src/client/components/PublicProfile.tsx` |
| F-07 | LOW | Widget crashes and slow mounts are logged to the console only, with no server telemetry | `src/client/components/ui/WidgetErrorBoundary.tsx` |
| F-08 | LOW | QuantumRandom signals are labelled `calculator` | `src/client/components/QuantumRandomWidget.tsx` |
| F-09 | LOW | No widget test coverage; no test runner configured | `package.json` |

## 11. Changes in this push

- `src/client/components/systemProgressSessionReports.ts`: **new**, the lazy changelog chunk, with a typed `SessionReport` that has optional `session`, `version` and `title`.
- `src/client/components/SystemProgressWidget.tsx`: lazy import on expand, label fallback, unique keys.
- `src/client/components/QuantumRandomWidget.tsx`: tick paused on hidden tab or inactive route; ref-based countdown with no side effects in the updater.
- `docs/diagnostics/WIDGET-HEALTH-2026-12-21.md`: this report.

**Verification:** `yarn client:js:build` passes. `tsc --noEmit` reports 101 errors versus a baseline of 104, all pre-existing in unrelated files, mostly `badges.ts` and `intentionEngine.ts`. The app was not run end-to-end in a browser, because the container has no database.
