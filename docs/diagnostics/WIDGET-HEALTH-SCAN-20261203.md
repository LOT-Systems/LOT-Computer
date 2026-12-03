# LOT® Widget Health Scan — 2026-12-03

**Routine:** scheduled widget health scan · **Branch:** `claude/charming-albattani-sw0eys`
**Scope:** System tab (`src/client/components/System.tsx`) + 46 widget components, intentionEngine (QIE), Memory/Story server routes, Portrait (`PublicProfile.tsx`)
**Build:** client production build GREEN · `tsc --noEmit` 104 errors before = 104 after (no new errors; all pre-existing)

---

## 0. SITREP (military log format)

```
DTG 031200Z DEC 26 · UNIT LOT-SYS · SUBJ WIDGET HEALTH
1. STATUS ......... GREEN W/ 3 DEFECTS FIXED, 6 OPEN
2. LAG ............ PRIMARY CAUSE ID'D + FIXED (BREATHE 10HZ ROOT RE-RENDER)
3. QIE WIRING ..... 27/46 WIDGETS EMIT SIGNALS (+2 THIS RUN)
4. LOG WIRING ..... 6/46 WIDGETS WRITE TO LOG
5. 15-MO REVEAL ... NOT IMPLEMENTED (2/46 WIDGETS GATED, BY LEVEL NOT MONTH)
6. USAGE TELEMETRY  NO PLATFORM-WIDE WIDGET USAGE LOG EXISTS
END
```

---

## 1. Fixes shipped in this push

| # | File | Defect | Fix |
|---|------|--------|-----|
| F1 | `src/client/utils/breathe.ts` | `useBreathe` called `setState` with a new object every **100 ms**. It is consumed at the System tab root, so with Breathe ON the **entire System tab (~45 widgets, none memoized except Memory) re-rendered 10×/sec**. The main UI lag source. | Functional `setState` returns `prev` when `display`/`phase` are unchanged, so re-renders only happen on visible changes (~1–3/sec). |
| F2 | `src/client/components/System.tsx` | Subscribe widget used `Math.random() < 0.2` **inside render**, so every re-render (breathe, weather, users-online ticks) re-rolled it and it **flickered in and out**. | Rolled once per mount via `useState(() => Math.random() < 0.2)`. |
| F3 | `BenchmarkWidget.tsx`, `QuantumSignWidget.tsx` | `recordBenchmarkSignal()` and `recordQuantumSignal()` were defined in intentionEngine but had **zero callers**, so the QIE energy/quantum modules never received those signals. | Benchmark emits once per tier change; Quantum Sign emits `quantum_sign` on "I understand. Let me begin." |

---

## 2. Widget wiring matrix

Legend: **QIE** = calls an intentionEngine `record*` signal · **LOG** = writes to the Log (`useCreateLog`/`/api/logs`) · **AI** = reads an AI-backed endpoint (Memory, Narrative/Story, Interventions, Catalysts, Prompts, Cosmic) · **Type** = Container (stores user data) / Display (read-only) / Interactive.

| Widget | Type | QIE | LOG | AI | Notes |
|---|---|:-:|:-:|:-:|---|
| TimeWidget | Interactive | – | – | – | 1 s interval, cleaned up. Candidate for time sync → Log |
| QuantumRandomWidget | Display | ✓ | – | – | |
| MemoryWidget | Container | ✓ | – | ✓ | Only `React.memo` widget |
| RecipeWidget | Interactive | ✓ | ✓ | – | |
| MonthlyPulseWidget | Display | – | – | – | localStorage only |
| EmotionalCheckIn | Container | ✓ | (own table) | – | |
| SelfCareMoments | Container | ✓ | ✓ | – | |
| IntentionsWidget | Container | ✓ | – | – | localStorage written **during render** in System.tsx (see O3) |
| SubscribeWidget | Interactive | – | – | – | F2 |
| PlannerWidget | Container | ✓ | ✓ | – | |
| PatternInsightsWidget | Display | ✓ | – | – | Gated by `$featureUnlocks.patternInsights` |
| MoodAnalytics | Display | – | – | – | Gated by `$featureUnlocks.moodPatterns` |
| GoalJourneyWidget | Display | ✓ | – | – | |
| ContextualPromptsWidget | Interactive | ✓ | ✓ | ✓ | |
| EnergyCapacitor | Display | ✓ | – | – | |
| NarrativeWidget (Story) | Display | ✓ | – | ✓ | |
| InterventionsWidget | Display | ✓ | – | ✓ | |
| ChatCatalystWidget | Interactive | ✓ | – | ✓ | |
| CohortConnectWidget | Interactive | ✓ | – | – | |
| EvolutionWidget | Display | – | – | ✓ | |
| InterfaceEvolutionWidget | Display | – | – | – | |
| EvolutionMilestoneToast | Display | – | – | – | |
| ChakraErgonomicsWidget | Display | ✓ | – | – | |
| MicroCalculatorWidget | Interactive | ✓ | – | – | 20 click handlers, no Log entry |
| MicroGameWidget | Interactive | ✓ | – | – | Viewport-gated loop ✓ |
| MicroImageWidget | Display | ✓ | – | – | |
| CosmicUpdateWidget | Interactive | – | – | ✓ | No QIE signal on generate |
| QuantumSignWidget | Interactive | ✓ (F3) | – | – | Actions only write localStorage |
| FlashDriveManifest / AngelInvestor / CorporatePlan / DemoDay / FourDimensionalUI | Display | – | – | – | Investor stack, localStorage switch |
| QuantumEngineWidgets | Interactive | ✓ | – | – | LazyMount ✓ |
| QuantumStateWidget / SignalStream / PatternRecognition / AIFeedback / Integrity | Display | – | – | – | Read-only Biofield stack |
| UserMetricsWidget | Display | ✓ | – | – | |
| CorrelatedIndexesWidget | Display | – | – | – | |
| SystemProgressWidget | Interactive | ✓ | ✓ | – | Feedback → Log |
| SystemPulseWidget | Display | – | – | – | Interval cleaned up ✓ |
| ArchitectWidget | Display | – | – | – | Paid users |
| CalendarWidget | Container | ✓ | ✓ | – | |
| BenchmarkWidget | Display | ✓ (F3) | – | – | |
| Stats stack (6) | Display | – | – | – | |

**Server side (verified):**
- **LOT® AI / Memory:** `question-generator.ts` injects `metadata.quantumIntentPatterns` (synced from widgets via `/api/quantum-intent/sync`) as "Recognized Behavioral Patterns (from widget interactions)". ✓
- **Story:** `POST /api/story` receives `quantumState` + `userIndex` from the client; rate-limited 5/min. ✓
- **QIE logs:** `quantum_intent_signal` events are written by `api.ts:3677` and `scheduled-jobs.ts`, rendered in `Logs.tsx`. ✓
- **Portrait (`PublicProfile.tsx`):** shows Memory Story, archetype, badges, Memory Engine board profile. Does **not** surface QIE state or Benchmark tier (open item O5).

---

## 3. Open findings (not fixed this run)

| # | Severity | Finding | Recommendation |
|---|---|---|---|
| O1 | Medium | **No widget-usage telemetry.** There is no platform-wide "widget X viewed/used" log, only scattered QIE signals. | Add one `recordWidgetUsage(widgetId, action)` helper → batched into the existing `/api/quantum-intent/sync` payload, then aggregate server-side. |
| O2 | Medium | **Only 6/46 widgets post to the Log.** Interactive widgets (MicroCalculator, QuantumSign actions, Cosmic generate, TimeWidget, CohortConnect) leave no Log trace, so the "military comms" context sync (weather, time, users online) isn't there yet. | Standard SITREP log line: `DTG · WX · ONLINE n · WIDGET · ACTION`. Wire it through `useCreateLog` with the event type `note` and a `metadata.widget` tag, opt-in per user (monk mode = transparent, minimal). |
| O3 | Low | `System.tsx` writes `localStorage` **during render** (intentions/selfcare quantum reason). Runs on every re-render. | Move to `useEffect` keyed on `optimalWidget?.reason`. |
| O4 | Low | 5 separate `AudioContext` singletons (`sound.ts`, `sovietChime`, `sovietKeyboard`, `sovietGameSounds`, `plannerWidget`). Browsers cap concurrent contexts, and each one has a resume cost on first click. | Share one context from `sovietChime.ts`'s `sharedAudioContext`. |
| O5 | Low | Portrait doesn't show QIE/Benchmark state. | Optional privacy-gated row "Benchmark tier". |
| O6 | Medium | **15-month month-to-month reveal isn't implemented.** `interfaceEvolution.getFeatureUnlocks()` gates by level/consistency, and only `PatternInsightsWidget` and `MoodAnalytics` read it. All other widgets render from day 1. | Add `revealMonth` (1–15) per widget plus `monthsSinceJoin(me.createdAt)` and gate in System.tsx. Proposed schedule in §4. |
| O7 | Low | Duplicate object keys in `utils/badges.ts` (`elixir_found`, `quarter_drop`). esbuild warns and the later value silently wins. | Dedupe. |
| O8 | Info | Pre-existing TS error `System.tsx:625` `weather.humidity possibly null`. | Optional chaining. |

---

## 4. Proposed 15-month reveal schedule (Digital UX routine)

| Month | Reveal | Rationale (monk lifestyle: one discipline at a time) |
|---|---|---|
| 1 | Time, Weather, Users online, Memory, Log | Presence + one question a day |
| 2 | Emotional Check-In, Self-Care Moments | Inner state |
| 3 | Intentions, Planner | Direction |
| 4 | Recipe / Fasting, Energy Capacitor | Body |
| 5 | Narrative (Story), Goal Journey | Meaning |
| 6 | Calendar, Contextual Prompts | Rhythm |
| 7 | Mood Analytics, Pattern Insights | Self-observation |
| 8 | Cohort Connect, Chat Catalyst | Community |
| 9 | Chakra Ergonomics, Interventions | Care |
| 10 | Micro Calculator / Game / Image | Play |
| 11 | Quantum Random / Sign / State, Cosmic Update | Intuition |
| 12 | Quantum Engine Connect, Signal Stream, Pattern Recognition | Engine transparency |
| 13 | Evolution, Interface Evolution, Integrity | Accountability |
| 14 | Dashboard (User Metrics, Correlated Indexes, System Pulse/Progress), Benchmark | Full telemetry |
| 15 | Architect, Stats stack | Self-assembly mastery |

---

## 5. Loading speed (production build, gzip)

| Bundle | Raw | Gzip |
|---|---:|---:|
| `app.js` | 730 KB | 185 KB |
| shared chunk (largest) | 1,169 KB | 192 KB |
| `about.js` | 442 KB | 131 KB |
| `public-profile.js` (Portrait) | 18 KB | 4 KB |

- All 46 widgets are **statically imported** into System.tsx. Only `QuantumEngineWidgets` is `LazyMount`ed.
- Heavy modules in the main path: `badges.ts` (8,149 lines), `intentionEngine.ts` (6,503), `SystemProgressWidget.tsx` (2,513, mostly changelog string data).
- **Recommendation:** wrap the bottom stacks (Biofield, Dashboard, Architect, Stats, Calendar, Benchmark, Investor) in the existing `LazyMount`, and move the SystemProgress changelog to a `React.lazy` chunk. Expected main-bundle cut is about 15–20%. Not done this run because it changes mount timing for widgets that emit QIE signals on mount, so it needs a review.

## 6. Lag test (static analysis)

| Area | Result |
|---|---|
| Buttons / controls | No blocking handlers found. The re-render storm (F1) was the cause of sluggish clicks while Breathe was ON. |
| Intervals | Every `setInterval` in widgets has a matching `clearInterval` ✓. SystemProgress's "3 vs 2" count is a false positive (string literal). |
| Off-tab work | System astrology tick + MicroGame loop pause off-tab/off-viewport ✓ |
| Sounds | See O4. Lazy AudioContext creation ✓ (no context created before user gesture) |
| Loading | `LoadingDots` 500 ms interval, cleaned ✓ |

> Runtime (browser) profiling was not performed. This run is static analysis plus a build. A Playwright interaction-latency pass needs an authenticated session against a running server with a DB.

## 7. Data log of widget usage

No platform-wide widget usage dataset exists in the codebase (O1), so per-widget usage counts can't be reported. Proxy available today: `quantum_intent_signal` log rows (server) plus `metadata.quantumIntentPatterns`. Once O1 is in place, this section will report per-widget usage counts.

---

## 8. Verification

```
NODE_ENV=production yarn client:js:build   → rc=0 (warnings: 2 duplicate keys, pre-existing)
npx tsc --noEmit                           → 104 errors baseline, 104 after (0 new)
```

Files changed: `src/client/utils/breathe.ts`, `src/client/components/System.tsx`, `src/client/components/BenchmarkWidget.tsx`, `src/client/components/QuantumSignWidget.tsx`, this report.
