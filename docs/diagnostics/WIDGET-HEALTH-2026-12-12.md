# LOT® Widget Health Scan — 2026-12-12

```
SCAN-ID     WHS-20261212-01
OPERATOR    scheduled routine (automated)
BRANCH      claude/charming-albattani-589fwf
BASE        9f2b88c (Badge Codex v33)
BUILD       client:js:build → GREEN (exit 0) · 2 pre-existing warnings
TYPECHECK   tsc --noEmit → 104 errors before / 104 after (Δ 0, all pre-existing)
STATUS      3 FIXES APPLIED · 6 FINDINGS OPEN · 0 REGRESSIONS
```

---

## 0 · SITREP (read this first)

| # | Severity | Item | Status |
|---|----------|------|--------|
| F-1 | **HIGH** | `QuantumRandomWidget` flooded the QIE signal bus (~6 `calculator:quantum_random` signals/min, ticking even off-tab). The bus caps at 1000 signals → after ~3h of open tab, real user signals (mood, check-ins, plans) were evicted, starving Memory/Story/Portrait inputs. | **FIXED** |
| F-2 | MED | Subscribe widget rolled `Math.random()` **inside render** → flickered in/out on every System re-render (logs, weather, online count). | **FIXED** |
| F-3 | MED | Only 1 of 9 widget stacks was lazy-mounted. Biofield Engine (5 widgets), Dashboard (4 widgets incl. 2.5k-line `SystemProgressWidget` with 35 API refs + 3 intervals) and Stats (6 widgets) all mounted eagerly far below the fold. | **FIXED** (LazyMount) |
| F-4 | MED | No widget-usage telemetry exists. `WidgetErrorBoundary` records mount timings into `window.__LOT_WIDGET_PERF__`, but nothing reads or ships them. Widget crashes are only `console.error`'d. | OPEN — needs product decision |
| F-5 | LOW | 5 separate `AudioContext` singletons (sound, sovietChime, sovietKeyboard, sovietGameSounds, plannerWidget). Older Chrome/Safari cap concurrent contexts (~6); each adds wake-up latency on first tap. | OPEN — recommend one shared context |
| F-6 | LOW | `badges.ts` has duplicate object keys `elixir_found` and `quarter_drop` — the later definition silently overrides the earlier one. | OPEN — content decision |
| F-7 | LOW | `MemoryWidget` and `MicroGameWidget` are mounted in both the basic and pro layouts (expected), but `MicroCalculatorWidget` polls every 10s without an off-tab gate. | OPEN — trivial |
| F-8 | INFO | 104 pre-existing TypeScript errors (e.g. `System.tsx` `weather.humidity` possibly null). Build uses esbuild, so these do not block shipping. | OPEN |

---

## 1 · Widget wiring, data storing, testing

**Inventory:** 39 widget components + 2 stores (`plannerWidget`, `recipeWidget`, `rewardWidgets`). All are mounted from `src/client/components/System.tsx`; `QuantumEngineWidgets`, `SystemPulseWidget`, `SystemProgressWidget` also appear in `About.tsx`.

**Isolation:** 25 `WidgetErrorBoundary` wrappers in `System.tsx` — every stack is isolated; a crashing widget cannot take down the System tab. ✅

**Data storage pattern** (per widget):

| Storage | Widgets |
|---|---|
| Server API (`/api/*`) | SystemProgress (35), Calendar (5), Memory (4), Planner (2), Recipe (2), UserMetrics (2), ContextualPrompts, SystemPulse, QuantumEngineWidgets |
| QIE signal bus (`intentionEngine` → `localStorage['intention-signals']`, 7-day / 1000 cap) | see §3 |
| Pure display (no persistence) | Time, AngelInvestor, Architect, Benchmark, ChakraErgonomics, CorporatePlan, CorrelatedIndexes, CosmicUpdate, DemoDay, Integrity, InterfaceEvolution, Interventions, MonthlyPulse, QuantumSign, QuantumState, SignalStream, Subscribe |

**Testing:** there are no unit/component tests for widgets in the repo. The only automated check is `test:cold-start` (server reachability). Verification this run = esbuild production bundle + `tsc` delta.

---

## 2 · Wiring with LOT® AI, System tab, Portrait

- **System tab:** host for all 39 widgets. ✅
- **LOT® AI:** only `SystemProgressWidget` references AI paths (10 refs). No other widget talks to LOT® AI directly; AI reaches widgets indirectly via logs → Memory/Story. This is consistent with a "widgets are sensors, AI reads the Log" architecture.
- **Portrait (profile):** `CohortConnect`, `ChatCatalyst`, `AIFeedback`, `CosmicUpdate`, `UserMetrics`, `QuantumEngineWidgets`, `MonthlyPulse` reference profile data. No widget writes back to the Portrait page — read-only, as intended.

## 3 · Wiring with Quantum Intent Engine, Memory and Story

Signals each widget emits onto the QIE bus (`recordSignal(source, signal)`):

| Widget | Signals |
|---|---|
| CohortConnect | `mood:cohort_widget_viewed` · `cohort_profile_viewed` · `cohort_member_expanded` · `cohort_message_initiated` |
| ContextualPrompts | `mood:prompt_accepted` · `prompt_skipped` |
| PatternInsights | `intentions:pattern_integrate` · `memory:pattern_reflect` · `mood:pattern_checkin` |
| MicroCalculator | `calculator:compute` · `magic_time` |
| MicroImage | `intentions:microimage_rendered` · `microimage_regenerated` |
| Intentions | `intentions:intention_set` |
| GoalJourney | `intentions:goals_viewed` |
| Narrative | `journal:narrative_explored` |
| ChatCatalyst | `journal:connection_accepted` |
| Planner | `planner:plan_set` |
| MicroGame | `micro_game:switch` |
| QuantumEngineWidgets | `intentions:ecosystem_full_coherence` |
| QuantumRandom | `calculator:quantum_random` — **now throttled to 1 per 15 min** (F-1) |
| System (host) | `astrology` once/day |

**Memory & Story:** server routes `GET /api/memory/story` and `/story` (log command) consume the **server Log**, not the client QIE bus. The bus flood in F-1 therefore distorted client-side engine outputs (`getOptimalWidget`, user state, self-care / intentions suggestions) rather than server Story text.

## 4 · Context sync & "military" Log posting

Interactive context the System tab already syncs: weather (sky, humidity, temperature, sunrise/sunset), time (hourly chime), users online / total, astrology (daily signal). Server log events tied to this: `weather_update`, `users_online`, `users_total`, `system_snapshot`.

**Gap:** widgets do not post a compact, structured line to the user's Log when they are used. A proposed format (not implemented — changes what users see in their Log, so it needs sign-off):

```
1212Z0915 · SYS/WX  · SKY CLEAR · 4℃ · HUM 62%
1212Z0915 · QIE     · INTENT SET · "slow morning"
1212Z0931 · PLANNER · PLAN SET · 3 ITEMS
```

Date-time group + unit + terse payload: a self-care "watch log" that LOT® AI can read back without noise.

## 5 · Monk lifestyle / transparency lens

- **Pure:** most widgets are read-only displays; no widget sends data off-platform. ✅
- **Transparent:** QIE signals are kept in the user's own browser (`localStorage`) with a 7-day retention. ✅
- **Noise:** F-1 was the largest violation — an ambient random number was outnumbering the user's own actions on the bus. Fixed.
- **Recommendation:** keep the System tab default to the low-density "basic" layout for new users; it already shows only Time/Weather/Astrology/Memory/Game/Subscribe.

## 6 · 15-month UI reveal (month-to-month build-up)

The page uses `density` (sectionGap/stackGap) that evolves with mastery, and the basic → pro layout split by tag (R&D / Usership). Reveal gating inside widgets relies on per-widget heuristics (`shouldShowWidget`, answer-count thresholds, e.g. Subscribe needs ≥10 answers). There is **no single month-index table** mapping widget → reveal month. Recommend a `WIDGET_REVEAL_SCHEDULE: Record<widget, monthIndex 1–15>` beside `WIDGET_DEPENDENCY_MAP` in `stores/intentionEngine.ts` so the reveal can be audited each run.

## 7 · Loading speed — changes applied

| Stack | Before | After |
|---|---|---|
| Quantum Engine Connect | LazyMount | LazyMount |
| Biofield Engine (QuantumState, PatternRecognition, AIFeedback, SignalStream, Integrity) | eager | **LazyMount** |
| Dashboard (UserMetrics, CorrelatedIndexes, SystemProgress, SystemPulse) | eager | **LazyMount** |
| Stats (IntentionPatterns, CollectiveConsciousness, WellnessPulse, MemoryEngineStats, GrowthMilestones, BadgeUnlockFeed) | eager | **LazyMount** |

Effect: 15 widgets, ~35 API calls and 4 intervals no longer run at first paint of the System tab; they start when the user scrolls within 200px of them (`useInViewport`). Once mounted they stay mounted.

Bundle (prod): `app.js` 730 KB · `about.js` 442 KB · largest shared chunk 238 KB. Widgets are statically imported; code-splitting `SystemProgressWidget` (2,513 lines) via `React.lazy` is the next-biggest win.

## 8 · Lag test (static audit — no live server in this container)

| Control | Finding |
|---|---|
| Intervals | 8 widgets use `setInterval`. Off-tab gated: ChakraErgonomics, ContextualPrompts, MicroGame (viewport-gated), SystemProgress, SystemPulse, Time. **QuantumRandom now gated** (was 3 × un-gated 1s/10s timers). MicroCalculator 10s poll still un-gated (F-7). |
| Buttons | Sound toggle has a 300ms debounce (`isSoundToggling`) — guards double-taps. ✅ |
| Sounds | 5 independent AudioContexts (F-5). First tap on each subsystem pays a context-resume cost. |
| State updaters | QuantumRandom ran side effects (`setNumber`, `recordSignal`) inside a `setState` updater — StrictMode double-invoke could double-signal. Fixed. |
| Render | Subscribe flicker fixed (F-2). `WidgetErrorBoundary` warns in console when any stack takes >50ms to mount. |

Live timings: open the System tab and run `window.__LOT_WIDGET_PERF__` in the console to read per-stack mount ms.

## 9 · Widget usage data log

No platform-wide widget usage log exists today (F-4). What is available:

- **Client:** QIE signals per widget (§3), per-stack mount timings (`__LOT_WIDGET_PERF__`).
- **Server Log events** seen in code (top): `emotional_checkin` (9 call sites), `answer` (9), `note` (7), `intention` (6), `quantum_intent_signal` (4), `badge_unlock` (4), `system_feedback`, `self_care`, `plan_set`, `physiological_cohort` (3 each).

Recommendation: a sampled `widget_usage` event (widget, action, mount ms, crash flag) batched once per session, admin-only view. Not built in this run because it adds a new server event type and data collection — needs owner approval.

---

## Files changed this run

- `src/client/components/QuantumRandomWidget.tsx` — off-tab gate, side effects out of state updater, 15-min QIE signal throttle.
- `src/client/components/System.tsx` — Subscribe roll stabilised per mount; Biofield Engine, Dashboard, Stats stacks wrapped in `LazyMount`.
- `docs/diagnostics/WIDGET-HEALTH-2026-12-12.md` — this report.

## Next run checklist

1. F-4 widget usage telemetry (needs approval)
2. F-5 shared AudioContext
3. F-6 duplicate badge keys
4. `React.lazy` split for `SystemProgressWidget`
5. `WIDGET_REVEAL_SCHEDULE` for the 15-month reveal
