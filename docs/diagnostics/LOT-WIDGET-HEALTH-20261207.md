# LOT® Widget Health Scan — 2026-12-07

```
REPORT   LOT-WHS-20261207-01
SCOPE    Every System-tab widget: wiring, data, QIE / Memory / Story / AI / Portrait links, Log posting, reveal gating, load weight, lag
BRANCH   claude/charming-albattani-hv8ndc   BASE 9f2b88c
BUILD    client ✅ GREEN · server ✅ GREEN · tsc 104 → 103 errors (all pre-existing, none added)
STATUS   2 CRITICAL fixed · 1 MAJOR lag source fixed · 1 flicker fixed · 9 open items
```

This is the first scheduled scan. No earlier widget-health report exists, so the numbers below are the baseline that later runs compare against.

---

## 0. SITREP

| # | Severity | Finding | Status |
|---|---|---|---|
| 1 | 🔴 CRITICAL | `analyzeIntentions()` threw `ReferenceError: dayMs is not defined` (P147, line ~3332) for **every user with ≥1 signal**. The QIE pattern scan never finished and never saved `recognizedPatterns` / `userState` / `userIndex`. Introduced in `1846b80` (QIE v112). | ✅ FIXED, checked by running it |
| 2 | 🔴 CRITICAL | `syncToServer()` lost data in a race. After `await fetch`, it called `set({...state})` with the snapshot taken *before* the request. Every signal recorded while the request was in flight was erased. | ✅ FIXED, checked by running it |
| 3 | 🟠 MAJOR LAG | Breathe state lived in `SystemInner`. `useBreathe` ticks every 100 ms, so while Breathe was on the whole System tab (~45 widgets, only 2 memoized) re-rendered **10×/s**. The render-path IIFEs also ran `localStorage` reads and writes 10×/s. | ✅ FIXED (`BreatheBlock`) |
| 4 | 🟡 FLICKER | Subscribe showed on `Math.random() < 0.2` and the Intentions cooldown jitter used `Math.random()`, **both evaluated on every render**. Combined with #3, Subscribe flickered on and off several times a second. | ✅ FIXED (rolled once per mount) |
| 5 | 🟡 DATA | Duplicate badge IDs `quarter_drop` (L3214 vs L5501) and `elixir_found` (L4825 vs L6883). The later definition silently overrides the earlier one, so two different unlock rules share one ID. | ⏳ OPEN, needs a product decision (stored user badges reference these IDs) |
| 6 | 🟡 WIRING | Raw QIE widget signals are written to `logs` but filtered out of `/api/logs`. The `quantum_intent_signal` branch in `Logs.tsx:377` is dead code, and it reads `metadata.pattern/confidence/reason`, which the sync route never writes. | ⏳ OPEN, see §4 |
| 7 | 🟡 DATA | `forceSyncToServer()` resets the watermark to 0 and re-sends up to 1000 signals. `/quantum-intent/sync` has no dedupe and no cap on array size. | ⏳ OPEN |
| 8 | 🟢 PERF | No code-splitting. `app` entry is 1.39 MB minified (≈184 KB gz for the main file). There are zero `React.lazy` uses, and `LazyMount` wraps only `QuantumEngineWidgets`. | ⏳ OPEN, plan in §6 |
| 9 | 🟢 HYGIENE | Orphan components that are never imported: `AwarenessDashboard.tsx`, `JournalReflection.tsx`. | ⏳ OPEN |

---

## 1. Widget inventory: wiring, data and testing

Legend. **Kind**: `C` data container (accepts input), `D` display only. **QIE↑**: emits a QIE signal (`record*Signal`). **Log↑**: writes a user-visible Log entry. **Store**: where its state lives. **Mem/Story/AI**: reads Memory, Story/Narrative, or LOT® AI endpoints.

| Widget | LOC | Kind | QIE↑ | Log↑ | Store | Mem | Story | AI | Notes |
|---|---:|:-:|:-:|:-:|---|:-:|:-:|:-:|---|
| SystemProgressWidget | 2513 | C | ✅ | ✅ | API + LS | ✅ | ✅ | ✅ | 181 KB minified. Largest widget |
| MicroGameWidget | 988 | C | ✅ | — | local | — | — | — | 36 sound refs |
| PatternRecognitionWidget | 561 | D | — | — | LS | ✅ | ✅ | — | |
| IntegrityWidget | 476 | D | — | — | store | ✅ | — | — | |
| MemoryWidget | 400 | C | ✅ | — | API + LS | ✅ | — | ✅ | Memoized. Mounted in 2 layouts |
| UserMetricsWidget | 379 | D | ✅ | — | API | — | — | — | |
| RecipeWidget | 345 | C | ✅ | ✅ | API | — | — | — | |
| AIFeedbackWidget | 311 | D | — | — | store | — | — | — | Portrait refs |
| MicroImageWidget | 311 | C | ✅ | — | local | — | — | — | |
| CohortConnectWidget | 304 | C | ✅ | — | API | — | — | — | Portrait links |
| PlannerWidget | 300 | C | ✅ | ✅ | API | — | ✅ | — | Shared AudioContext ✅ |
| SystemPulseWidget | 300 | D | — | — | API, 1 interval | — | — | — | |
| IntentionsWidget | 296 | C | ✅ | — | LS ×6 | — | — | — | Gated by `intentionHistory` |
| ArchitectWidget | 295 | C | — | — | store | — | ✅ | — | Interactive, no QIE signal |
| ContextualPromptsWidget | 289 | C | ✅ | — | API | ✅ | — | — | |
| CalendarWidget | 281 | C | ✅ | ✅ | API | — | — | — | |
| CosmicUpdateWidget | 250 | C | — | — | API | — | — | ✅ | **Interactive AI widget, no QIE signal** |
| QuantumStateWidget | 244 | D | — | — | store | — | ✅ | — | |
| NarrativeWidget | 219 | D | ✅ | — | API | — | ✅ | — | Gated by `narrativeReflection` |
| PatternInsightsWidget | 226 | C | ✅ | — | API | — | — | — | Gated by `patternInsights` |
| MicroCalculatorWidget | 208 | C | ✅ | — | local | — | — | — | |
| EvolutionWidget | 211 | D | — | — | store | — | ✅ | — | |
| ChakraErgonomicsWidget | 190 | D | ✅ | — | store, 1 interval | — | — | — | |
| InterfaceEvolutionWidget | 185 | D | — | — | store | — | ✅ | — | |
| QuantumSignWidget | 165 | C | — | — | LS ×4 | — | — | — | **Interactive, no QIE signal** |
| CorrelatedIndexesWidget | 159 | D | — | — | API | — | — | — | |
| TimeWidget | 146 | D | — | — | 1 interval | — | — | — | Mounted in 2 layouts |
| SignalStreamWidget | 145 | D | — | — | store | — | — | — | |
| GoalJourneyWidget | 143 | D | ✅ | — | API | — | ✅ | — | |
| MonthlyPulseWidget | 142 | C | — | — | LS ×3 | — | — | — | **Interactive, no QIE signal** |
| AngelInvestor / CorporatePlan / DemoDay | 127/100/114 | D | — | — | LS | — | — | — | Investor stack |
| ChatCatalystWidget | 123 | C | ✅ | — | API | — | ✅ | — | |
| BenchmarkWidget | 122 | D | — | — | static | — | — | — | |
| InterventionsWidget | 97 | D | ✅ | — | API | — | ✅ | — | |
| QuantumRandomWidget | 81 | D | ✅ | — | 2 intervals | — | — | — | |
| SubscribeWidget | 41 | C | — | — | LS | — | — | — | Interactive, no QIE signal |
| QuantumEngineWidgets | 651 | C | ✅ | — | API + LS | ✅ | ✅ | ✅ | Only widget behind `LazyMount` |

**Totals:** 39 widget files plus 8 helper panels (EmotionalCheckIn, SelfCareMoments, EnergyCapacitor, MoodAnalytics, FlashDrive, 4D UI, stats/*). **24 emit QIE signals. 5 write user-visible Log entries** (Calendar, Planner, Recipe, SelfCare, SystemProgress). **5 interactive widgets emit nothing:** CosmicUpdate, QuantumSign, MonthlyPulse, Subscribe, Architect.

**Error isolation.** Every stack sits behind `WidgetErrorBoundary`. The *Bioethics*, *Biofield Engine*, *Dashboard* and *Stats* stacks each hold 4–6 widgets under **one** boundary, so a single throw blanks the whole stack. Recommendation: one boundary per widget.

**Testing.** The repo has no unit-test runner. The only test script is `test:cold-start`, which needs a live server. For this run I bundled `intentionEngine.ts` with esbuild and ran it in Node with stubbed `localStorage` and `fetch`. The harness is in the scratchpad, not committed. **Recommendation:** commit it as `scripts/tests/test-qie.ts` so a broken pattern (like #1) fails the build instead of reaching production.

---

## 2. Links to LOT® AI, the System tab and Portrait

- **LOT® AI** hooks (`useQiQuery`, `useAssemblyDirective`, `useStoryGeneration`, `useCosmicUpdate`, `usePrayerScripture`) are used by SystemProgressWidget, QuantumEngineWidgets and CosmicUpdateWidget. AI never receives widget *usage* directly. It sees it only through QIE `userState` in user metadata, and #1 had frozen that state.
- **System tab.** `System.tsx` renders two layouts: a *basic* one (Time, Memory, Game, Subscribe) and the *pro* one (R&D / Usership, about 45 widgets). Duplicates are confined to separate layouts, and each is mounted once per layout.
- **Portrait (PublicProfile).** Shares only `utils/badges` (badge display / progression). It renders **no** widget data: no Memory story, QIE state or Narrative. CohortConnect and AIFeedback link out to profiles, but nothing flows back. **Gap:** a read-only "current state" strip (QIE state · narrative chapter · badge tier) on the Portrait would complete the loop.

## 3. Links to QIE, Memory and Story

- **QIE** (`stores/intentionEngine.ts`, 4,960 LOC, 148 KB minified) is the hub. Signals are kept for 7 days, capped at 1000, persisted to localStorage (≈97 KB at the cap), and synced every 10 signals with a 5-minute cooldown to `/api/quantum-intent/sync`. Each signal becomes one `logs` row (`event: quantum_intent_signal`).
- **Before this fix, the hub was broken in two places.** Analysis threw (#1), and sync could drop signals (#2). Both now pass in the runtime harness: `analyzeIntentions OK, patterns: 23` and `during_sync kept: true`.
- **Memory.** The question generator (`server/utils/memory/question-generator.ts:903`) already reads `quantum_intent_signal` rows, so the Memory → widget-usage link works on the server side.
- **Story.** NarrativeWidget, GoalJourney and QuantumEngineWidgets read Story / Narrative. Story generation (`useStoryGeneration`) is fed by Logs, not by raw signals.

## 4. Context-synced Log posts in a military comms format

The doctrine is that every interactive widget posts a short entry, stamped with context, to the Log. Today:

- Server-side context **is** attached to every synced signal through `getLogContext()`: temp, humidity, sky, city, TZ, rokuyo, moon, zodiac. **Users online is not included.**
- One weakness: a whole sync batch shares a single context, taken at *sync* time and not at each signal's time. With a 5-minute cooldown the drift is small but real.
- The raw signals are **invisible** to the user (#6). Only 5 widgets post visible entries.

Proposed format. It is display-only and needs no schema change. Render a daily *roll-up* of `quantum_intent_signal` rows as one entry rather than one entry per tap, to keep the Log clean:

```
SITREP 0700Z · D+1072 · KYIV · +4℃ SKY:OVERCAST · MOON 38% · ONLINE 12
  MEM   ×2   ANSWERED
  PLAN  ×1   SET
  SELF  ×1   COMPLETE · BREATHE 4m
  QIE   STATE: FOCUSED · IDX 71%
END
```

Monk-mode framing: one plain line per discipline per day, no gamified noise, and fully auditable. That is the "pure and transparent lifestyle" principle applied to the log. Implementation sketch: a server-side `GET /api/logs/sitrep?date=` that aggregates by `metadata.source`, plus a `Logs.tsx` renderer that replaces the dead branch at L377.

## 5. The 15-month reveal, month by month

**Finding:** the code has **no calendar-month reveal**. Progressive disclosure is mastery-based: `getFeatureUnlocks()` in `utils/interfaceEvolution.ts` uses level, depth, consistency and connection. Only **7 widgets** consult `$featureUnlocks` (Memory, Intentions, Narrative, PatternInsights, MoodAnalytics, Sync, MilestoneToast). The other ~38 appear all at once for any R&D / Usership user.

Proposed schedule (by months since signup, AND-combined with the existing mastery gates):

| Month | Reveal | Month | Reveal |
|---:|---|---:|---|
| 1 | Time · Weather · Memory · Breathe · Check-in | 9 | Pattern Recognition · Signal Stream |
| 2 | Recipe / Fasting · Self-care | 10 | Narrative · Goal Journey |
| 3 | Planner · Calendar | 11 | Chakra · Energy Capacitor |
| 4 | Intentions · Monthly Pulse | 12 | AI Feedback · Integrity |
| 5 | Micro Calculator / Game / Image | 13 | Quantum Engine Connect · Quantum Sign |
| 6 | Mood Analytics · Pattern Insights | 14 | Architect · System Progress · Pulse |
| 7 | Cohort Connect · Chat Catalyst | 15 | Full instrument (Stats, Benchmark, Investor) |
| 8 | Quantum State · Interventions | | |

This is not implemented because it changes what live users see, so it needs approval first.

## 6. Loading speed

| Bundle (prod, minified) | Bytes | gzip |
|---|---:|---:|
| `app.js` entry | 729,837 | 183,835 |
| `app` total (entry + shared chunks) | 1,390,212 | — |
| `public-profile.js` (Portrait) | 17,673 | 4,168 |

Top contributors to `app`: `utils/badges.ts` 212 KB · SystemProgressWidget 181 KB · intentionEngine 148 KB · react-dom 130 KB · Logs.tsx 123 KB · easter-eggs 24 KB · SelfCareMoments 22 KB · QuantumEngineWidgets 20 KB. Source code is 80% of the bundle (node_modules: 278 KB).

Optimization plan, in order of value per effort:
1. `React.lazy` + `Suspense` for SystemProgressWidget, QuantumEngineWidgets, PatternRecognition, Architect and the Investor stack. These sit below the fold, and esbuild `splitting` is already on. Estimated −230 KB from first load.
2. Move the badge *definitions* (212 KB) to a JSON chunk loaded on demand. Only the unlock-check logic needs to be in the eager bundle.
3. Wrap the remaining below-the-fold stacks in the existing `LazyMount`, so their queries don't fire on load.
4. `React.memo` on display widgets. Only 2 of 39 are memoized. After fix #3 this matters less, but it still helps on store updates.

## 7. Lag test

| Probe | Result | Verdict |
|---|---|---|
| System tab re-render rate with Breathe on | **10/s → 0/s** (only `BreatheBlock` ticks now) | ✅ fixed |
| Subscribe visibility per render | random each render → stable per mount | ✅ fixed |
| `recordSignal()` sync cost (button press path), 1000-signal store | p50 0.058 ms · p95 0.131 ms | ✅ instant |
| `analyzeIntentions()` at 1000 signals (Node, desktop CPU) | p50 12.7 ms · p95 15.4 ms · max 26.5 ms | 🟡 deferred via `deferHeavy`. A mid-range phone is likely 3–5× slower, so it is a long task when it does run |
| Persist (`JSON.stringify` of QIE state) | 0.83 ms · 97 KB | ✅ coalesced by `schedulePersist` |
| Sound toggle | 300 ms debounce lock · single shared AudioContext (Planner) | ✅ |
| Polling | 7 stats queries at 120 s. Astrology tick paused off-tab | ✅ |
| Remaining render-path side effects | Self-care and Intentions IIFEs still read and write `localStorage` during render | 🟡 move into effects next pass |

Real-device input latency was **not** measured. Running the app needs Postgres plus auth, which this scheduled container doesn't have. The numbers above come from static analysis and Node micro-benchmarks.

## 8. Platform-wide widget usage log

- Every QIE signal is already persisted (`logs.event = 'quantum_intent_signal'`, `metadata.source` = widget). That is the raw usage log, and it existed before this run.
- There is **no aggregate endpoint or admin view**. Proposal: `GET /api/admin/widget-usage?days=30` grouping by `metadata->>'source'`, shown on the `/us` admin page.
- Index advisory: `logs` has only `(userId, createdAt)`. A platform-wide aggregate by event needs `(event, createdAt)`.
- **Blind spot:** usage recorded between 1846b80 and this fix was still *synced*, but `userState` / patterns in user metadata were stale for that whole period, because analysis never completed.

---

## 9. Changes in this push

| File | Change |
|---|---|
| `src/client/stores/intentionEngine.ts` | P147 uses the in-scope `dayAgo` instead of the undefined `dayMs`. `syncToServer` re-reads the store after the await and advances the watermark to the newest *sent* timestamp |
| `src/client/components/System.tsx` | New `BreatheBlock` component isolates the 100 ms Breathe tick. Subscribe roll and Intentions jitter are drawn once per mount |
| `docs/diagnostics/LOT-WIDGET-HEALTH-20261207.md` | This report |

## 10. Next run checklist
- [ ] Decide on duplicate badge IDs (`quarter_drop`, `elixir_found`)
- [ ] Commit the QIE Node test harness and add it to the build
- [ ] Add a dedupe key (`userId+timestamp+signal`) and a 1000-item cap to `/quantum-intent/sync`
- [ ] Add QIE signals to CosmicUpdate, QuantumSign, MonthlyPulse, Subscribe, Architect
- [ ] Lazy-split the top 5 heavy widgets. Re-measure `app` bytes against the 1,390,212 baseline
- [ ] Approve or reject the 15-month reveal schedule and the SITREP Log roll-up
