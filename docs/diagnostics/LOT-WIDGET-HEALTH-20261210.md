# LOT® Widget Health Scan — 2026-12-10

Scheduled scan · branch `claude/charming-albattani-dr6rc5` · base `9f2b88c`
Scope: 39 widget modules + `System.tsx`, the LOT® Quantum Intent Engine (QIE, `src/client/stores/intentionEngine.ts`), `/api/me`, and the Portrait (PublicProfile).

---

## 0. Status board

| Check | Result |
|---|---|
| QIE core `analyzeIntentions()` | **Was broken (P0), now fixed.** It threw `ReferenceError: dayMs is not defined` on every full scan. |
| System tab render path | Fixed. The QIE scan now runs inside a guarded post-paint effect. |
| UserMetricsWidget (Physiology view) | **Was broken, now fixed.** It called `classifyPhysiologicalCohort()` with no arguments, which threw a TypeError. |
| QOS widget, CARE dimension | **Was broken, now fixed.** It always showed blank (`selfcare` vs `selfCare`). |
| MonthlyPulse (month-to-month reveal) | **Was dead, now fixed.** `/api/me` never sent `joinedAt`, so the month was always 0 and the widget never showed. Extended to 15 months. |
| Initial JS payload (`app.js`) | 730 KB → **540 KB** (−26%). Gzip: 185 KB → **135 KB** (−27%). |
| Client build (`yarn client:build`) | ✅ green, 2.0 s |
| Server typecheck (`tsconfig.server.json`) | ✅ 0 errors |
| Client typecheck (`tsconfig.json`) | ⚠ 93 errors remain, down from ~107. They were already there before this scan; 36 are in `badges.ts`. Not a build gate because esbuild does not typecheck. |
| Timers and intervals in widgets | ✅ Every `setInterval` has a matching `clearInterval`. |
| Sound latency | ✅ Each sound module reuses one shared `AudioContext`; no context is created per click. |
| QIE cost at the 1000-signal cap | ✅ median 8.3 ms, max 14 ms per scan (server-class CPU) |

---

## 1. Findings and fixes

### F-1 · P0 · QIE core threw on every full scan
- **Where:** `intentionEngine.ts:3332` (Pattern 147, Quantum Presence Field, added in QIE v112, commit `1846b80`).
- **Defect:** `signals.filter(s => now - s.timestamp < dayMs)`. The name `dayMs` was never declared.
- **Impact:**
  - `analyzeIntentions()` threw a `ReferenceError` every time its 5-minute cooldown had lapsed.
  - Because it threw before `lastAnalysis` was written, the cooldown never engaged. Every call re-ran all of P1–P146 and then threw again.
  - `System.tsx` called it without a guard from a `useEffect`, and called `getOptimalWidget()` from a render-phase `useMemo`. Either throw escapes to `AppErrorBoundary`.
  - Pattern recognition (P1–P151), `getOptimalWidget()` routing, the Self-care/Intentions nudges and QIE-driven reveals have been frozen since v112.
- **Reproduced:** a Node harness with 40 signals and `lastAnalysis: 0` gave `analyzeIntentions THREW: ReferenceError dayMs is not defined`.
- **Fix:** the window is now inlined as `24 * 60 * 60 * 1000`. The same harness now returns 22 patterns in 9 ms, and `getOptimalWidget()` succeeds.

### F-2 · System.tsx wrote to the QIE atom during render
- `const optimalWidget = React.useMemo(() => getOptimalWidget(), [logs])` ran `analyzeIntentions()`, which writes the atom, during render. `PatternRecognitionWidget` and `MemoryWidget` already document this as an anti-pattern.
- **Fix:**
  - `optimalWidget` is now state, set in the existing post-paint `[logs]` effect.
  - The scan is wrapped in `try/catch`, so the QIE stays advisory and a future pattern bug degrades to a console error instead of a blank System tab.

### F-3 · UserMetricsWidget Physiology view threw
- `classifyPhysiologicalCohort()` was called with no arguments; the function needs `(signals, userState, patterns)`. It also read fields that do not exist (`.label`, `.dominant`).
- **Fix:** the call now passes the live engine state and reads `.archetype` and `.dominantModule`.

### F-4 · QOS widget CARE dimension always blank
- `QuantumEngineWidgets.tsx:472` read `userIndex.dimensions.selfcare`. The key is `selfCare`.
- **Fix:** corrected the key.

### F-5 · MonthlyPulse month-to-month reveal never fired
- `MonthlyPulseWidget` computes the month from `me.joinedAt`, but `User.useProfileView()` (behind `/api/me`) did not include `joinedAt`. `monthNumber` was therefore always 0 and the widget always returned `null`.
- **Fix:**
  - `joinedAt` is added to the profile view and to the `UserProfile` type. It goes only to the user's own `/api/me`, not to the public Portrait.
  - The arc is extended from 12 to **15 months**: new copy for months 13–15 and a `REVEAL_MONTHS = 15` constant.
  - Fade and dismiss timers are now cleared on unmount.

### F-6 · Smaller items fixed
- **Humidity:** `System.tsx` rendered `null%` when the weather payload had no humidity. It now shows `—`.
- **Memory types:** the `useCreateMemory` response type now includes `insight`, which the server already returns and `MemoryWidget` already uses.
- **Micro game signals:** `'micro_game'` is added to the `IntentionSignal['source']` union. `MicroGameWidget` was already recording under that source.

---

## 2. Loading speed

Production metafile of the `app.tsx` entry, largest inputs:

| Module | Bytes in `app.js` | Note |
|---|---|---|
| `utils/badges.ts` | 212 KB | Badge codex, needed by Logs. Next candidate to split. |
| `SystemProgressWidget.tsx` | **181 KB → moved to its own lazy chunk** | Almost all of it is changelog text. |
| `react-dom` | 130 KB | |
| `Logs.tsx` | 123 KB | |
| `easter-eggs.ts` | 24 KB | |

**Change:**
- `SystemProgressWidget` now loads through `React.lazy`, inside `LazyMount` and `Suspense`, so the chunk is fetched only when the Dashboard stack scrolls into view.
- `USERSHIP_TRANSMISSION` moves to `components/usershipTransmission.ts`, so `ArchitectWidget` no longer pulls the whole changelog into the main bundle. `SystemProgressWidget` still re-exports it.
- **Assembly runs should now update `usershipTransmission.ts`.**

| Bundle | Before | After |
|---|---|---|
| `app.js` raw | 730,369 B | 540,052 B |
| `app.js` gzip | 184,719 B | 134,524 B |
| New `SystemProgressWidget-*.js` chunk | — | 181,067 B (on demand) |

**Next levers (not done in this run):**
- Make `badges.ts` lazy or split it into codex volumes (−212 KB).
- Lazy-load `Logs.tsx` (−123 KB).
- `About.tsx` is 441 KB as its own entry, so it only affects /about.

---

## 3. Lag test

A live browser run needs Postgres and the auth stack, which this sandbox does not have. The tests below are static and harness-based.

| Path | Measurement | Verdict |
|---|---|---|
| `analyzeIntentions()` at n=100 / 500 / 1000 signals | median 2.7 / 5.3 / 8.3 ms, max ≤ 14.8 ms | OK on desktop. On low-end mobile expect roughly 4–6×, around 50–80 ms, which is one long task per 5 minutes. Acceptable now that the cooldown works again (F-1). |
| `classifyPhysiologicalCohort()` | 0.03–0.07 ms | OK |
| `getUserIndex()` | under 0.01 ms | OK |
| Persist (`JSON.stringify` of the engine) | 0.41 ms at 1000 signals | OK; already coalesced by `schedulePersist` |
| Button → signal | `recordSignal` defers persist and analysis with `deferHeavy` | OK |
| Sounds | Shared `AudioContext` in `sound.ts`, `sovietChime.ts`, `plannerWidget.ts` and `sovietGameSounds.ts` | OK. `sound.ts` still has 12 `console.log` calls in production (cosmetic). |
| Intervals | Matched clear on every widget: Time, QuantumRandom, MicroGame, MicroCalc, Chakra, ContextualPrompts, SystemPulse, SystemProgress, System | OK |
| Timeouts | `MemoryWidget` has 13 `setTimeout` and 1 clear; `Recipe` and `Planner` clear none | Low risk: setState after unmount is a no-op in React 18. Clean up on the next pass. |
| Off-tab work | Astrology and SystemProgress ticks pause while `document.hidden` | OK |

---

## 4. Widget wiring matrix

Static scan, so counts are approximate.

- **sig:** QIE `record*Signal` call sites
- **log:** Log or log-context wiring
- **AI:** LOT® AI / chat / memory API
- **mem / story:** Memory or Story/Narrative references
- **wx:** weather context

| Widget | sig | log | AI | mem | story | wx | Role |
|---|---|---|---|---|---|---|---|
| AIFeedback | 0 | 2 | 0 | 0 | 0 | 0 | display |
| AngelInvestor | 0 | 0 | 0 | 0 | 0 | 0 | display (investor) |
| Architect | 0 | 0 | 0 | 0 | 2 | 0 | display (paid) |
| Benchmark | 0 | 0 | 0 | 0 | 0 | 0 | display |
| Calendar | 1 | 4 | 0 | 0 | 0 | 0 | container + Log |
| ChakraErgonomics | 1 | 0 | 0 | 0 | 0 | 0 | interactive |
| ChatCatalyst | 1 | 0 | 5 | 0 | 3 | 0 | AI-wired |
| CohortConnect | 4 | 2 | 0 | 0 | 0 | 0 | interactive + Log |
| ContextualPrompts | 2 | 3 | 0 | 8 | 1 | 0 | Memory-wired |
| CorporatePlan | 0 | 0 | 0 | 0 | 0 | 0 | display |
| CorrelatedIndexes | 0 | 0 | 0 | 0 | 1 | 0 | display |
| CosmicUpdate | 0 | 0 | 0 | 0 | 0 | 0 | display |
| DemoDay | 0 | 0 | 0 | 0 | 0 | 0 | display |
| Evolution | 0 | 2 | 0 | 0 | 5 | 0 | display (Story) |
| GoalJourney | 1 | 0 | 0 | 0 | 11 | 0 | Story-wired |
| Integrity | 0 | 0 | 0 | 3 | 0 | 0 | display |
| Intentions | 1 | 2 | 0 | 0 | 2 | 0 | container + Log |
| InterfaceEvolution | 0 | 2 | 0 | 0 | 2 | 0 | display |
| Interventions | 1 | 0 | 0 | 0 | 3 | 0 | interactive |
| Memory | 1 | 0 | 2 | 8 | 1 | 0 | AI + Memory core |
| MicroCalculator | 2 | 0 | 0 | 0 | 0 | 0 | interactive |
| MicroGame | 1 | 0 | 0 | 0 | 0 | 0 | interactive |
| MicroImage | 2 | 0 | 0 | 0 | 0 | 0 | interactive |
| MonthlyPulse | 0 | 0 | 0 | 0 | 0 | 0 | reveal (fixed, F-5) |
| Narrative | 1 | 2 | 0 | 0 | 33 | 0 | Story core |
| PatternInsights | 3 | 0 | 0 | 1 | 0 | 0 | interactive |
| PatternRecognition | 0 | 2 | 0 | 10 | 13 | 0 | QIE display |
| Planner | 1 | 3 | 0 | 0 | 2 | 0 | container + Log |
| QuantumEngineWidgets | 7 | 0 | 0 | 1 | 5 | 0 | QIE core display (fixed, F-4) |
| QuantumRandom | 1 | 0 | 0 | 0 | 0 | 0 | interactive |
| QuantumSign | 0 | 0 | 0 | 1 | 0 | 0 | interactive, no signal |
| QuantumState | 0 | 2 | 0 | 0 | 5 | 0 | display |
| Recipe | 1 | 4 | 0 | 0 | 0 | 4 | weather-synced + Log |
| SignalStream | 0 | 2 | 0 | 0 | 0 | 0 | display |
| Subscribe | 0 | 0 | 0 | 0 | 0 | 0 | CTA |
| SystemProgress | 14 | 1 | 11 | 77 | 24 | 0 | changelog (lazy, §2) |
| SystemPulse | 0 | 2 | 0 | 0 | 0 | 0 | display |
| Time | 0 | 0 | 0 | 0 | 0 | 0 | display |
| UserMetrics | 1 | 2 | 0 | 0 | 0 | 0 | QIE display (fixed, F-3) |

**Gaps against the program:**
1. **Interactive widgets without a QIE signal:**
   - QuantumSign, MonthlyPulse (dismiss) and Subscribe.
   - MonthlyPulse is the clearest win: a dismiss could record `recordSignal('log', 'monthly_pulse_ack', { month })` and feed the month-to-month arc back into QIE.
2. **Context sync (weather, time, users online) to the Log:**
   - Only Recipe consumes weather. No widget stamps `usersOnline` into a signal or Log entry.
   - **Proposal:** a single `stampContext()` helper that adds `{ tempC, sky, hour, usersOnline }` to signal metadata. The Log's existing military event renderers could then print it as a terse status line:
     `SITREP 07:14 · 4°C CLEAR · 12 ONLINE · SELF-CARE COMPLETE`
   - This is not implemented. It is a product decision on how much ambient context belongs in a private log.
3. **Portrait (PublicProfile):**
   - It shows only the server-side `psychologicalProfile.archetype`, which comes from Memory answers.
   - The client QIE physiological archetype and the User Index are not on the Portrait.
   - This is intentional for privacy, but worth an explicit opt-in toggle if the Portrait should reflect QIE.
4. **LOT® AI wiring** is concentrated in Memory and ChatCatalyst. The QIE → AI path goes through the server sync (`syncToServer`), not through individual widgets.

---

## 5. 15-month month-to-month reveal

- The reveal surface (`MonthlyPulseWidget`) was dead until this run (F-5). It now:
  - computes the month from `joinedAt`
  - covers months 1–15, with milestone copy at 3, 6, 12 and 15
  - persists the dismissal per month
- Layout density and feature unlocks (`stores/evolution.ts`) are driven by achievements, streaks and badges, **not** by calendar month. The two arcs are independent.
- **Recommendation:** have `$featureUnlocks` read `monthNumber`, so each monthly pulse also unlocks one layer of UI. That would make the 15-month reveal one routine rather than two.

---

## 6. Monk-mode and transparency notes

- QIE is local-first. Signals live in `localStorage` (1000-signal cap) and sync to the server periodically. Users can't currently see what was recorded except through the QOS widgets.
- **Transparency suggestion:** a `/signals` Log trigger that prints the last 24 hours of signal sources and counts in plain military shorthand. It would be a "nothing hidden" ledger that fits the monk-lifestyle framing.
- The F-2 guard keeps the QIE advisory. When it fails, the System tab stays quiet instead of blank.

---

## 7. Widget usage data log, platform-wide

- Cross-platform usage needs production DB or admin API access. This scheduled sandbox has neither, and nothing was queried against production.
- **Instrumentation in place:** `recordSignal` → `syncToServer` sends per-user signal batches (`IntentionSignal.source` = widget).
- **To produce a platform-wide usage table next run:** expose an admin aggregate, `COUNT(*) GROUP BY source, date_trunc('day')` over synced signals, or run `yarn db:admin` with credentials.

---

## 8. Files changed

```
src/client/stores/intentionEngine.ts        F-1 dayMs · 'micro_game' source
src/client/components/System.tsx            F-2 guarded QIE effect · humidity · lazy SystemProgress
src/client/components/UserMetricsWidget.tsx F-3 cohort args/fields
src/client/components/QuantumEngineWidgets.tsx F-4 selfCare key
src/client/components/MonthlyPulseWidget.tsx F-5 15-month arc · timer cleanup
src/server/models/user.ts                   F-5 joinedAt in /api/me
src/shared/types/index.ts                   F-5 UserProfile.joinedAt
src/client/queries.ts                       F-6 memory insight type
src/client/components/SystemProgressWidget.tsx §2 transmission moved out
src/client/components/usershipTransmission.ts  §2 new (USERSHIP_TRANSMISSION)
src/client/components/ArchitectWidget.tsx   §2 import from new module
```

## 9. Verification

- `yarn client:build` ✅
- `tsc -p tsconfig.server.json` ✅ 0 errors
- `tsc -p tsconfig.json`: 93 errors left, all pre-existing; no new ones from this change.
- **QIE harness:** `analyzeIntentions` OK (22 patterns), `getOptimalWidget` OK, and the 100/500/1000-signal load test above.
- **SSR smoke render:** MonthlyPulse, UserMetrics, QuantumEngineWidgets and Architect all render without throwing.
- **Not done:** a live browser run. It needs a DB-backed server. Recommended once this deploys: open the System tab with more than 5 minutes since the last analysis and confirm there is no error boundary.
