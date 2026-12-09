# LOT® Widget Health Scan — 2026-12-09

**Run:** Scheduled widget health scan (automated)
**Branch:** `claude/charming-albattani-eldsrv` · **Base:** `master @ 9f2b88c`
**Scope:** Widget wiring, data storage, tests, links to LOT® AI, System, Portrait, Quantum Intent Engine (QIE), Memory and Story; Log integration; month-by-month reveal; load speed; lag; usage data.

---

## 0 · SITREP

| Check | Status | Detail |
|---|---|---|
| Client build (esbuild, prod) | **GREEN** | builds with exit 0 |
| Server build (`tsc` + ESM fix) | **GREEN** | builds with exit 0 |
| `tsc --noEmit` (whole repo) | **AMBER** | 104 errors before → **100 after**. All 100 remaining are pre-existing; 36 are in `badges.ts` |
| Rules-of-Hooks lint (`react-hooks/rules-of-hooks`) | **GREEN (fixed)** | 6 violations in 3 widgets before → **0 after** |
| Automated tests | **RED** | there are no unit, component or E2E tests for widgets. The only tests are `scripts/tests/*` (cold-start, db and env checks) |
| Main bundle `app.js` (prod) | **IMPROVED** | 730 KB raw / 184 KB gzip → **532 KB / 132 KB** (−28%) |
| Time to import and evaluate the app module (headless Chromium, 10 Mbps / 40 ms, median of 7 runs) | **IMPROVED** | 869 ms → **765 ms** (−12%) |
| Routes the client calls but the server lacks | **GREEN** for widgets | one in a doc page: `ApiPage.tsx:62` lists `/api/export/all-logs`, which has no route |

### Fixes in this push

1. **Monthly reveal never fired.** `GET /api/me` (`server/models/user.ts` `useProfileView`) did not send `joinedAt`. `MonthlyPulseWidget` computed `monthNumber = 0` for every user, so its `monthNumber < 1` guard hid it forever. `joinedAt` is now in the profile view and the `UserProfile` type.
2. **Hook-order crashes in three widgets:**
   - `EvolutionWidget` — `useMemo` after `return null`
   - `QuantumStateWidget` — three `useMemo` after `return null`
   - `SignalStreamWidget` — two `useMemo` after `return null`

   When data crossed the threshold (narrative loads, or signals go 0→1 or 2→3), React threw "Rendered more hooks than during the previous render". The `WidgetErrorBoundary` then hid the **whole stack**: the Bioethics stack has 7 widgets and the Biofield Engine stack has 5. The hooks now run before the early returns.
3. **CARE dimension was always blank** in QuantumEngineWidgets. The code read `userIndex.dimensions.selfcare`; the field is `selfCare`.
4. **Load speed.** `SystemProgressWidget` (about 180 KB minified, mostly the assembly changelog) and `ArchitectWidget` (which imports from it) are now loaded with `React.lazy` + `Suspense` inside their existing error boundaries. `USERSHIP_TRANSMISSION` stays in `SystemProgressWidget.tsx`, so assembly runs edit the same place.

---

## 1 · Widget wiring, data storage, tests

**Mount map**
- **System tab:** every widget mounts in `System.tsx`.
- **Portrait** (`PublicProfile.tsx`): mounts no widgets. It reads `/api/public/profile/:id` and shows `ProfileQRCode`.
- **Logs:** hosts the LOT AI slash commands (`/qi`, `/assembly`, `/prayer`, `/story`).
- **Orphans (imported nowhere):** `JournalReflection.tsx`, `AwarenessDashboard.tsx`.

**Tier gating:** free accounts see TimeWidget, MemoryWidget, MicroGameWidget and SubscribeWidget. Usership and R&D accounts see everything.

**Where widget data is stored**

| Storage | Widgets |
|---|---|
| Server Log rows (event types) | Memory (`answer`), EmotionalCheckIn (`emotional_checkin`), SelfCareMoments (`self_care_complete` / `self_care_skip`), Planner (`plan_set`), Calendar (`calendar_entry`) |
| Server Log rows as plain `note` (log pollution) | RecipeWidget auto-posts each time it shows (`RecipeWidget.tsx:150-167`); ContextualPrompts posts on skip (`:232`) |
| QIE signals: localStorage, then `POST /api/quantum-intent/sync`, then `quantum_intent_signal` rows | almost every interactive widget |
| localStorage only (never reaches the server) | Intentions (`current-intention`), QuantumSign, MonthlyPulse dismiss, Subscribe, investor-mode flags |
| Server feedback table | SystemProgressWidget (`/api/system/submit-feedback`) |

**Tests:** none for widgets. See §9.

## 2 · Links to LOT® AI, the System tab and Portrait

| Link | Widgets |
|---|---|
| LOT AI (LLM) | MemoryWidget (`/api/memory`, AI question), RecipeWidget (`/api/recipe-suggestion`), CosmicUpdateWidget (`/api/cosmic-update`, image). Plus Logs slash commands |
| Named "AI" but not LLM | AIFeedbackWidget (OS diagnostics), NarrativeWidget (deterministic `rpg-narrative.ts`) |
| System tab | 50+ widgets in 9 stacks, each wrapped in `WidgetErrorBoundary` |
| Portrait | **No widget data reaches Portrait.** Archetype, streak and pattern index come from `/api/public/profile`. `PublicProfile.tsx:369-448` reads `version`, `streak` and `patternStrengthIndex` fields that are missing from the response type (5 tsc errors), so these may render blank. |

## 3 · Links to the Quantum Intent Engine, Memory and Story

| Link | Detail |
|---|---|
| QIE | 30+ widgets call `recordSignal`. Display-only consumers: QuantumState, SignalStream, PatternRecognition, ArchitectWidget, SystemPulse |
| Memory | MemoryWidget writes; PatternInsights and MemoryEngineStats read |
| Story | NarrativeWidget and EvolutionWidget (`/api/narrative`), and `/story` in Logs |

**Sync risks found**

| Risk | Where | Effect |
|---|---|---|
| Lost-update race | `stores/intentionEngine.ts:3714-3755` | `syncToServer` writes back state captured before `await fetch`, so signals recorded while the request is in flight are dropped |
| Sync rarely fires | same store | sync runs only when `signals.length % 10 === 0` **and** at least 5 min have passed. `forceSyncToServer` is never called, so there is no flush on `pagehide` |
| Unknown widget type | `MicroGameWidget.tsx:779` | `recordSignal('micro_game', …)` uses a source missing from the signal-source union (tsc error), so it may be skipped downstream |

## 4 · Widgets as data containers vs displays; context sync; military-style Log

**Containers** (accept input): Memory, EmotionalCheckIn, SelfCare, Intentions, Planner, Calendar, MicroCalculator, MicroGame, QuantumSign, ContextualPrompts, ChatCatalyst, SystemProgress feedback.

**Displays:** everything else (QuantumState, SignalStream, PatternRecognition, Integrity, Benchmark, stats/*, UserMetrics, CorrelatedIndexes, SystemPulse, Architect, etc.).

**Context sync today**
- Only EmotionalCheckIn, SelfCareMoments and RecipeWidget use **weather + time**.
- **Users online** appears only in inline blocks in `System.tsx`.

**Proposal: military-style Log entry.** No widget writes in this format today. It suits the "military self-care" framing. Every interactive container would post one typed log event with the context in a fixed format:

```
DTG 091432Z DEC 26 · UNIT S-2 · WX 4°C CLR · NET 12 ONLINE
SRC MEMORY · ACT ANSWER · STATUS COMPLETE
MSG "<user text>"
```

Implementation sketch: add one `postWidgetLog(source, action, payload)` helper in `src/client/utils/`. It stamps time, weather and `usersOnline` from the existing stores and posts `event: 'widget_<source>'`. Then route Recipe and ContextualPrompts through it, which replaces their plain `note` posts.

**Not built in this run:** this changes what users see in the Log, so the format needs owner approval.

## 5 · Monk lifestyle: LOT AI for a pure, transparent life

Gaps that work against transparency:
- **Hidden widget logs.** Recipe and ContextualPrompts write untyped notes the user never chose to write. Type them, or ask before writing.
- **Hidden signal stream.** QIE signals are stored as `quantum_intent_signal` rows, and `/api/logs` excludes that event, so the user cannot see what was recorded about them. Recommendation: a read-only "Signal Ledger" view (SignalStream already renders the last 12).
- **Disappearing widgets.** The cooldown and reward gates stamp "shown" during render (see §8), which reads as random.

What already supports a monk-style practice: TimeWidget chimes (synthesized, shared AudioContext); `/prayer`, `/silent` and `/freeze` log triggers; SelfCare cooldown windows (10-12h, 14-17h, 19-22h).

## 6 · The 15-month, month-by-month UI reveal

**Finding:** no date-based 15-month reveal exists. The real gates are:

| Gate | Rule |
|---|---|
| Tier | free = 4 widgets; Usership and R&D = all |
| `$featureUnlocks` (`utils/interfaceEvolution.ts:303-336`) | driven by RPG level and achievement scores from `/api/narrative` — see table below |
| Layout density | driven by `visualRefinement`: breathable → comfortable → compact → dense → instrument |
| MonthlyPulseWidget | the only month-aware widget. Messages exist for months 1-12 only; months 13-15 get a generic line. **Before today's fix it never rendered** |
| Reward widgets | at most once a week, after a self-assembly milestone |

`$featureUnlocks` thresholds:

| Feature | Unlocks when |
|---|---|
| customThemes | level ≥ 5 |
| widgetArrange | level ≥ 10 |
| intentionHistory | level ≥ 15 |
| exportData | level ≥ 25 |
| narrativeReflection | depth ≥ .66 and level ≥ 30 |
| patternInsights | consistency ≥ .66 |
| advancedMemory | depth ≥ .33 |
| moodPatterns | care ≥ .5 or level ≥ 20 |

**Proposed 15-month reveal map** (built from widgets that already exist; needs approval before wiring to `joinedAt`, which `/api/me` now sends):

| Month | Reveal |
|---|---|
| 1 | Time, Memory, Mood check-in |
| 2 | SelfCare, Intentions |
| 3 | Planner, Calendar |
| 4 | Energy, Chakra |
| 5 | Narrative (Story) |
| 6 | Pattern Insights, Mood Analytics |
| 7 | Cohort Connect |
| 8 | Quantum State, Signal Stream |
| 9 | Pattern Recognition, Integrity |
| 10 | Correlated Indexes, User Metrics |
| 11 | Quantum Engine panel |
| 12 | Benchmark, stats/* |
| 13 | System Progress / Assembly |
| 14 | Architect |
| 15 | Full instrument density + Signal Ledger |

`MONTH_MESSAGES` would need entries for months 13-15.

## 7 · Load speed

App bundle composition (minified bytes by input):

| Input | Bytes |
|---|---|
| `utils/badges.ts` | 212 KB |
| `SystemProgressWidget.tsx` | 181 KB ← **now lazy** |
| `stores/intentionEngine.ts` | 148 KB |
| `react-dom` | 130 KB |
| `Logs.tsx` | 123 KB |

**Next candidates**
1. `badges.ts` (212 KB). It is imported by `app.tsx` (hydrate), Logs, Memory and PublicProfile. Split the static `BADGES` table into a lazy JSON chunk and keep only the hydrate and check helpers eager.
2. `intentionEngine.ts` is already partly split (`intentionEngine-*.js` chunk), but System imports it eagerly.
3. `app.tsx:187` mounts System with `unmountWhenInactive`. **Every tab switch remounts about 50 widgets** and re-runs their fetches. Duplicate raw `fetch`es bypass the react-query cache:
   - `/api/user-profile` ×2 (SystemProgress `:1577`, QuantumEngine `:179`)
   - `/api/me` and `/api/cohorts` (UserMetrics `:42`, `:55`)

   Moving these to the existing `useProfile` / `useMe` hooks removes 4 requests per switch.

## 8 · Lag test (buttons, sounds, controls, loading)

Measured: bundle import and evaluate time, 869 → 765 ms (§0). A full interactive lag run needs a running server and a database, which this container does not have. The findings below come from reading the code.

**Steady-state timers and polling**

| What | Interval | Note |
|---|---|---|
| SystemPulse | `/api/system/pulse` every 10 s | |
| stats/* | 6 queries every 2 min | |
| QuantumRandom | two 1 s intervals + one 10 s | not paused when hidden; calls `recordSignal` inside a setState updater |
| TimeWidget | 1 s chime check | stopwatch sets state every animation frame (~60 renders/s while running) |
| MicroGame | 150 ms tick | calls `getComputedStyle` every tick |
| ContextualPrompts | 15 s | |
| EvolutionToast | 30 s | |
| SystemProgress | 60 s | |
| Chakra | 2 min | |

**Controls**
- MicroGame registers a **global `keydown`** listener (`MicroGameWidget.tsx:826-847`) with no input-focus check. Typing space or arrow keys in the Memory or Calendar inputs moves the game and **plays sounds even when Sound is off**.
- Intentions writes `intentions-last-shown` **during render** (`System.tsx:886-903`) and re-rolls `Math.random()` every render, so the widget vanishes on the next click.
- Reward widgets stamp `lastShown` in a `useState` initializer. Combined with the tab-switch remount, they disappear for a week after one view.

**Sounds:** there are 4 separate `AudioContext` singletons: `sound.ts`, `sovietKeyboard.ts`, `sovietChime.ts`, `sovietGameSounds.ts`. Browsers cap live contexts, and each one must be resumed by a user gesture. Merge them into one shared context. All sounds are synthesized, so nothing needs preloading.

**Loading:** only QuantumEngineWidgets uses `LazyMount`. Gating the bottom stacks with `useInViewport` would cut first-render work further.

## 9 · Widget usage data across LOT® Systems

**Available today**
- QIE signal stream: localStorage (7 days, max 1000), synced to `quantum_intent_signal` Log rows.
- Admin endpoint `/admin-api/widget-diagnostic`.
- `window.__LOT_WIDGET_PERF__`: per-widget mount times written by `WidgetErrorBoundary`; client-only, never sent to the server.

**Gaps**
- No per-widget open/interact/dismiss counts reach the server for widgets that only emit QIE signals.
- Signal sync loses events (§3).
- `GET /api/logs` ignores query parameters and caps results at 500. As a result, SystemProgressWidget's OS Journal (`?events=os_vitals_snapshot,…&limit=10`) shows unrelated logs.

**This run did not query production data**, because the container has no database credentials. Recommended next step: an admin query that counts `quantum_intent_signal` rows grouped by `metadata.source` over 30 days, giving a per-widget usage table for the next scan.

**Missing tests.** Add Vitest + React Testing Library smoke tests that mount each widget with mocked queries. Today's three hook crashes would have been caught by tests that render each widget once with empty data and once with data.

---

## 10 · Priority queue for the next run

| # | Severity | Item |
|---|---|---|
| 1 | HIGH | MicroGame global keydown hijacks typing and ignores the Sound toggle |
| 2 | HIGH | Intentions and reward widgets stamp "shown" during render, so they vanish |
| 3 | HIGH | QIE sync lost-update race; add a flush on `pagehide` |
| 4 | MED | Recipe and ContextualPrompts write untyped `note`s into the personal Log |
| 5 | MED | Split `badges.ts` (212 KB) out of the main bundle |
| 6 | MED | Replace duplicate raw fetches with react-query hooks |
| 7 | MED | Merge the 4 AudioContexts into 1 |
| 8 | LOW | Remove or mount the orphans (JournalReflection, AwarenessDashboard) and the dead Subscribe block (`System.tsx:921-942`) |
| 9 | LOW | 100 pre-existing tsc errors (36 in `badges.ts`) |
| 10 | DECISION | Approve the military Log format (§4) and the 15-month reveal map (§6) |

## Files changed

| File | Change |
|---|---|
| `src/client/components/System.tsx` | lazy-load SystemProgressWidget and ArchitectWidget |
| `src/client/components/EvolutionWidget.tsx` | move hook above early return |
| `src/client/components/QuantumStateWidget.tsx` | move hooks above early return |
| `src/client/components/SignalStreamWidget.tsx` | move hooks above early return |
| `src/client/components/QuantumEngineWidgets.tsx` | `selfcare` → `selfCare` |
| `src/server/models/user.ts` | `joinedAt` in the profile view |
| `src/shared/types/index.ts` | `UserProfile.joinedAt` |
| `docs/diagnostics/WIDGET-HEALTH-SCAN-2026-12-09.md` | this report |
