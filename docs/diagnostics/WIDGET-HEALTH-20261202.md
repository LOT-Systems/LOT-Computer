# LOT® Widget Health Scan — 2026-12-02

**Type:** Scheduled routine · Widget wiring / UI / lag scan
**Branch:** `claude/charming-albattani-1zrj1v`
**Status:** GREEN build · 4 fixes shipped · 1 data-loss bug fixed · 14 items open

---

## 0. SITREP (read this first)

| Check | Result |
|---|---|
| Client build (`yarn client:build`, esbuild) | ✅ green, ~2 s |
| TypeScript (`tsc --noEmit`) | ⚠️ 104 errors. All of them existed before this run, and the count is the same after the fixes. 36 are in `badges.ts`, including a duplicate object key (TS1117) where the later badge definition silently overrides the earlier one. esbuild doesn't type-check, so these don't block the build. |
| Eager JS on app load | **1,389,105 B → 1,210,534 B (−178.6 KB, −12.9%)** |
| Widgets scanned | 64 components, about 55 mounted in the System tab |
| Dead widgets | 1: `JournalReflection.tsx` is never imported |
| Client endpoints with no server route | 0 |
| Data-loss bugs | 1, **fixed**: QIE sync overwrote signals recorded while a sync was in flight |
| Runtime lag test | Static analysis only. Running the app needs Postgres plus secrets, which this container doesn't have. |
| Production usage data | Not available. This routine has no access to the production database. §8 lists the queries to run. |

---

## 1. Fixes shipped in this push

| # | Fix | Files | Effect |
|---|---|---|---|
| F1 | **QIE sync race:** `syncToServer` now re-reads the atom after the `await` instead of writing back the stale snapshot from before the request | `stores/intentionEngine.ts` (~l.3757) | Signals, `userState` and patterns recorded during the network round trip are no longer lost. They have timestamps after `now`, so the next sync sends them. |
| F2 | **Code-split `SystemProgressWidget`** (181 KB minified) with `React.lazy` + `Suspense`. `USERSHIP_TRANSMISSION` moved to `utils/usershipTransmission.ts` so `ArchitectWidget` no longer pulls the whole widget in statically. | `System.tsx`, `SystemProgressWidget.tsx` (re-exports it), `ArchitectWidget.tsx`, new `utils/usershipTransmission.ts` | −178.6 KB of eager JS. The widget loads after first paint; it sits low in the paid-tier Dashboard stack. |
| F3 | **Sound toggle no longer waits on the network:** the `/api/update-current-sound` POST is now fire-and-forget | `utils/sound.ts` (~l.447) | Audio starts right away instead of after a full round trip |
| F4 | **Error boundaries** around `TimeWidget` (both layouts) and `QuantumRandomWidget`, which were the only unguarded widgets | `System.tsx` | A crash in either one can no longer blank the System tab. No layout change: the boundary renders its children directly. |
| F5 | Seconds clock tick changed from 100 ms to 250 ms | `TimeWidget.tsx` | 4× fewer renders. The display is at most 250 ms late. |

> **Assembly-routine note:** `USERSHIP_TRANSMISSION` now lives in `src/client/utils/usershipTransmission.ts`. Self-assembly runs should update it there. The old import path still works through the re-export.

---

## 2. Widget wiring matrix

Legend:
- **C** = data container (writes user data). **D** = data display (read-only).
- **QIE ✓** = calls `recordSignal`. **r** = reads the engine only.
- **Log** = writes a row that is visible in the Log.

| Widget | C/D | Server-persisted | LOT AI (LLM) | QIE | Memory / Story / Portrait | Log |
|---|---|---|---|---|---|---|
| MemoryWidget | C | ✅ `answer` | ✅ question generation | ✓ | **is Memory**; feeds the Portrait memory story | ✅ |
| NarrativeWidget ("Story") | D | — | ❌ heuristic `/api/narrative` | ✓ | Story, but **not** the AI story | ❌ |
| SelfCareMoments | C | ✅ | — | ✓ | profile archetype | ✅ `self_care_complete/skip` |
| EmotionalCheckIn | C | ✅ | heuristic | ✓ | — | ✅ `emotional_checkin` |
| PlannerWidget | C | ✅ | — | ✓ | — | ✅ `plan_set` |
| CalendarWidget | C | ✅ | — | ✓ | — | ✅ `calendar_entry` |
| RecipeWidget | C (auto) | ✅ | ✅ recipe | ✓ | — | ⚠️ logs `note` **when viewed**, not when used |
| ContextualPromptsWidget | C | ✅ | heuristic | ✓ | — | ⚠️ skip is logged, accept is **not** |
| CosmicUpdateWidget | C | ✅ | ✅ image | ❌ | — | ⚠️ `other`, hidden from the Log |
| SystemProgressWidget | C | ✅ feedback | — | ✓ | — | ⚠️ `system_feedback`, hidden |
| **IntentionsWidget** | C | **❌ localStorage only** | — | ✓ | — | **❌** |
| QuantumEngineWidgets | C (local) | ❌ | — | ✓ | profile | ❌ |
| ChakraErgonomicsWidget | C (local) | ❌ | — | ✓ *(called during render)* | — | ❌ |
| QuantumSignWidget | C (local) | ❌ (its key is never read) | — | ❌ | — | ❌ |
| MonthlyPulse / Subscribe | C (local) | ❌ | — | ❌ | — | ❌ |
| MicroCalculator / MicroGame / MicroImage | interactive | ❌ | — | ✓ | — | ❌ |
| ChatCatalyst / Interventions / PatternInsights / CohortConnect | interactive | read-only | heuristic | ✓ | profile (Cohort) | ❌ |
| TimeWidget | toggle | persistent atom | — | ❌ | — | ❌ |
| QuantumRandomWidget | D | — | — | ✓ (automatic) | — | ❌ |
| GoalJourney / Evolution / InterfaceEvolution | D | — | heuristic | ✓ / ❌ | reads narrative | ❌ |
| UserMetrics / CorrelatedIndexes / SystemPulse | D | — | — | ✓ / r | — | ❌ |
| AIFeedbackWidget | D | — | **❌ no LLM, despite the name** | r | profile | ❌ |
| QuantumState / PatternRecognition / SignalStream / Integrity / Architect / Benchmark | D | — | — | r | — | ❌ |
| AngelInvestor / CorporatePlan / DemoDay | D | — | — | ❌ | — | ❌ |
| JournalReflection | — | — | — | ✓ | — | **dead: not mounted** |

### How the data flows
- **QIE path:** `recordSignal` → localStorage → every ~10 signals (5-minute cooldown) → `POST /api/quantum-intent/sync` → bulk `quantum_intent_signal` Log rows with context, plus `user.metadata.quantumIntentState`. These rows are **filtered out of `GET /logs`**, so a widget whose only output is a QIE signal never appears in the user's Log.
- **Portrait** (`/api/public/profile/:id`) is fed by `answer` logs (Memory story) and `metadata.quantumIntentState` (biofield). Memory and QIE reach the Portrait. Nothing else does.
- **LOT AI:** the LLM is called only by `/memory`, `/memory/story`, `/recipe-suggestion`, `/cosmic-update`, and by `/qi`, `/assembly`, `/prayer`, `/story` from the Log tab. Every other "AI" widget is heuristic.
- **Story is split three ways:**
  - `NarrativeWidget` uses the heuristic `/api/narrative`.
  - The AI memory story `/api/memory/story` appears only in Settings and the Portrait.
  - The AI story `/api/story` appears only in the Log.
  
  No System-tab widget shows the LOT AI story.

---

## 3. Synchronized context and military-style Log posting

- Every log the server writes carries **weather, local date and time zone, city, and astrology** (via `getLogContext`, `server/utils/logs.ts:25-66`).
- **Users online is never included.** `LogContext` has no field for it and the client doesn't send it.
- **16 interactive widgets write nothing to the visible Log** (§2, rows marked ❌).

**Recommendation (not implemented; needs a product decision):**
- Add a single `widget_op` event with a fixed, terse, military-style line, for example:

  ```
  0742L · OP: CALC · STATUS: COMPLETE · WX: 12℃ OVERCAST · NET: 34 ONLINE · QIE: ALIGNED
  ```
- Add `usersOnline` to `LogContext`. The server already has the count in the SSE broadcaster.
- Rate-limit it to one entry per widget per 15 minutes so the Log stays a record, not noise.

This fits the monk / self-care framing: every action leaves one short, honest, timestamped line.

---

## 4. Monk lifestyle: transparency and purity check

| Principle | Current state |
|---|---|
| Transparent | ⚠️ `AIFeedbackWidget`, `ContextualPrompts`, `Interventions` and `ChatCatalyst` read as "AI" but are heuristic. Label them honestly, or route them through LOT AI. |
| Owned data | ⚠️ Intentions, the QuantumEngine connections, Chakra state and QuantumSign exist only in browser localStorage. They are lost when the device changes or the cache is cleared. |
| Quiet | ⚠️ `QuantumRandomWidget` records a QIE signal on every random tick. This is signal noise that adds no user meaning and inflates the QIE input. |
| Honest record | ⚠️ `RecipeWidget` writes a `note` log just because the widget was *seen*, so the Log claims actions the user never took. |

---

## 5. 15-month UI reveal audit

**Finding:** there is **no calendar-based (month-to-month) reveal schedule in the code.** The current gates are:
1. Paid vs non-paid (`System.tsx`). Non-paid users get about 6 blocks. Paid users get **all ~50 widgets on day 1**.
2. Mastery-based `$featureUnlocks` (`utils/interfaceEvolution.ts:303`). Only 5 widgets consult it: Memory, Narrative, PatternInsights, MoodAnalytics, EvolutionMilestoneToast.
3. `$layoutDensity`, which changes spacing only, not content.

**Proposed 15-month reveal** (not implemented; needs approval). Gate on `months = floor(daysSince(firstAnswer) / 30)` together with the existing mastery unlocks:

| Month | Reveal |
|---|---|
| M0 | Time, Weather, Sky, Memory, Mirror/Sound/Breathe |
| M1 | Check-in, Self-care, Recipe |
| M2 | Planner, Intentions (server-persisted first) |
| M3 | Calendar, Monthly Pulse |
| M4 | Narrative/Story, Goal Journey |
| M5 | Contextual Prompts, Interventions |
| M6 | Cohort Connect, Chat Catalyst |
| M7 | Chakra Ergonomics, Energy Capacitor |
| M8 | Micro Calculator / Game / Image |
| M9 | Pattern Insights, Pattern Recognition |
| M10 | Quantum State, Signal Stream, Quantum Engine |
| M11 | Evolution, Interface Evolution, Integrity |
| M12 | User Metrics, Correlated Indexes, AI Feedback |
| M13 | System Pulse, System Progress, Stats stack |
| M14 | Architect, Benchmark, Cosmic Update, the full cockpit |

This would also make the remaining work much lighter: in early months most of the ~50 widgets would not mount at all.

---

## 6. Lag test (static analysis; ranked)

| # | Risk | Where | Fix | Status |
|---|---|---|---|---|
| L1 | While Breathe is on, its 100 ms `setState` re-renders the **entire System tab** (about 55 widgets, almost none memoized) | `utils/breathe.ts:112`, `System.tsx:~135` | Move it into a leaf `<BreatheBlock/>` and skip `setState` when nothing changed | open |
| L2 | The radio track name store updates every 1 s and is subscribed to at the top of System. The same goes for `soundDescription` and `usersOnline` (via SSE). | `utils/radio.ts:158`, `System.tsx:~127-129` | Isolate these into leaf components | open |
| L3 | The render body calls `localStorage`, `JSON.parse` and `Math.random()`, so the Intentions and Subscribe widgets can mount or unmount on any re-render | `System.tsx:~835-945` | Compute visibility once with `useMemo` and move writes into `useEffect` | open |
| L4 | System unmounts when you leave the tab, so returning re-mounts about 55 widgets and re-runs QIE `recomputeAssembly` / `analyzeIntentions` | `entries/app.tsx` TabPanel | Wrap below-the-fold stacks in the existing `LazyMount` and add `staleTime` | open |
| L5 | Turning Sound on waited for a POST before any audio played | `utils/sound.ts` | Fire-and-forget | ✅ **fixed (F3)** |
| L6 | Duplicate raw fetches of `/api/user-profile` (3×), `/api/me` and `/api/cohorts`. The `QueryClient` has no defaults, so queries refetch on window focus. | QuantumEngineWidgets:179, SystemProgress:1563, UserMetrics:42/55, `app.tsx:119` | Use the react-query hooks and set `defaultOptions: { staleTime: 60_000, refetchOnWindowFocus: false }` | open |
| L7 | The game loop calls `getComputedStyle` every 150 ms | `MicroGameWidget.tsx:51,790` | Cache the colour in a ref | open |
| L8 | Each `recordSignal` replaces the whole `intentionEngine` atom (up to 1,000 signals), which re-renders 7 subscribers | `stores/intentionEngine.ts:~226` | Use `computed()` slices | open |
| L9 | `sun.ts` checks every 5 s and `console.log`s a large object each time | `utils/sun.ts:15,32-55` | 30–60 s, no log | open |
| L10 | Dismissing a prompt and submitting feedback wait on the network before the UI responds | `ContextualPromptsWidget.tsx:224`, `SystemProgressWidget.tsx:~1676` | Update the UI optimistically | open |

**Sounds:** all click and keyboard sounds are synthesized with oscillators (no `new Audio()` per click), which is good. But the code creates **5 separate `AudioContext`s** (`sound.ts`, `sovietChime.ts`, `sovietGameSounds.ts`, `sovietKeyboard.ts`, `plannerWidget.ts`), and the first press can lose its sound because `resume()` is not awaited. Fix: one shared context, warmed on the first `pointerdown`. `warmAudioContext` already exists in `sovietChime.ts:40`.

**Timer inventory:**
- 100 ms: breathe, and the clock (now 250 ms)
- 150 ms: game
- 1 s: 2× QuantumRandom, chime, radio
- 5 s: sun
- 10 s: SystemPulse, Calculator, sound
- 15 s: ContextualPrompts
- 30–60 s: several
- 2 min: 7 stats queries
- 5 min: recipe (never cleared, but module-level)
- 15 min: astrology

All component timers clean up, except one 6 s `setTimeout` in `EvolutionMilestoneToast.tsx:~51`.

---

## 7. Loading speed

| Bundle (prod, minified) | Bytes |
|---|---|
| Eager app JS, before | 1,389,105 |
| Eager app JS, after F2 | **1,210,534** |
| Biggest remaining eager inputs | `badges.ts` 212 KB · `react-dom` 130 KB · `Logs.tsx` 123 KB · `easter-eggs.ts` 24 KB · `SelfCareMoments` 22 KB · `QuantumEngineWidgets` 20 KB |

**Next wins** (in order of size):
1. `React.lazy` the Logs / Settings / Sync / Api tabs: about −135 KB.
2. Split badge *definitions* out of the award logic in `badges.ts`, so only the IDs and checks load eagerly and the 800+ codex entries load lazily: about −150–200 KB.
3. Raise the esbuild `target` from `chrome58/safari11` to `es2020`.
4. Add a real `metafile` flag to `client.build.ts`. `client:js:build:metafile` currently does nothing.

---

## 8. Platform-wide widget usage log

There is no unified widget-usage telemetry. The closest data sources are:
- **QIE signals** in Log rows with `event='quantum_intent_signal'`, source in metadata.
- **Widget mount timings** in `WidgetErrorBoundary` (`widgetTimings`, client-side only).

QIE call sites in the code, by source:

| Source | Call sites | Source | Call sites |
|---|---|---|---|
| energy | 26 | log | 7 |
| intentions | 24 | memory | 6 |
| selfcare | 15 | cohort | 5 |
| journal | 13 | calculator | 3 |
| qos | 12 | recipe / goals / badges | 2 each |
| mood | 11 | resilience / micro_game / astrology | 1 each |
| planner | 7 | | |

**Query for S-2 to run against production** (read-only):

```sql
SELECT metadata->>'source' AS widget, count(*) AS signals,
       count(DISTINCT "userId") AS users, max("createdAt") AS last_seen
FROM logs
WHERE event = 'quantum_intent_signal' AND "createdAt" > now() - interval '30 days'
GROUP BY 1 ORDER BY 2 DESC;
```

**Recommendation:** send the `widgetTimings` mount timings and the `perf.ts` INP entries with the existing QIE sync, so this report can include real field data next run.

---

## 9. Open items (priority order)

1. **IntentionsWidget:** persist to the server and write an `intention` log. `useLogContext` already expects that event.
2. L1 and L2: isolate Breathe, Radio and users-online from the top-level System render. This is the biggest lag win.
3. L6: set `QueryClient` defaults and remove the duplicate raw fetches.
4. Decide on the `widget_op` military-style Log line and `usersOnline` in `LogContext` (§3).
5. Decide on the 15-month reveal schedule (§5).
6. Lazy-load the tabs and split `badges.ts` (§7).
7. Fix the 104 TypeScript errors, starting with the duplicate key in `badges.ts:6883`.
8. Remove or mount `JournalReflection.tsx`.
9. Surface CosmicUpdate and system-feedback logs, or label them as internal.
10. Move `ChakraErgonomicsWidget`'s render-phase `recordSignal` into an effect.
11. Use one shared `AudioContext` and warm it on the first press.
12. Stop the `QuantumRandomWidget` QIE signal noise.
13. `RecipeWidget`: log on interaction, not on view.
14. Make "AI" labels match what each widget actually does (§4).

*Next scan: re-measure eager JS, re-count TS errors, and check items 1–3.*
