# LOT® Widget Health — SITREP 2026-12-13

```
DTG        : 130331Z DEC 26
ROUTINE    : LOT® Widget Health (scheduled, unattended)
BRANCH     : claude/charming-albattani-lif3ff
SCOPE      : 39 widget modules + System tab host (src/client/components/System.tsx)
BUILD      : client ✓  server ✓  (tsc client: 104 → 100 errors, 0 new)
FIXES      : 4 shipped · 0 regressions
STATUS     : AMBER → GREEN on fixed items · open items listed in §9
```

---

## 0. Bottom line up front

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| F1 | **P0** | `QuantumRandomWidget` wrote a QIE signal on *every* roll (2 generators, 1–72 s countdown, ≈320 signals/h), **even with the tab hidden**. The QIE ring buffer holds 1,000 signals → real journal/memory/mood signals were evicted within ~3 h of the System tab being open. Each signal is also synced to the server as a `quantum_intent_signal` Log row, so it bloated the Log DB and diluted the QIE context that LOT® AI reads (`qieLogs.slice(0,10)`). | **Fixed** |
| F2 | **P1** | `MonthlyPulseWidget` (the month-to-month reveal) **never rendered**: it reads `me.joinedAt`, but `/api/me` (`useProfileView`) did not include `joinedAt` → `monthNumber` always 0. | **Fixed** |
| F3 | **P1** | Intentions widget flicker: the visibility rule ran inline in render with a fresh `Math.random()` cooldown *and* wrote `intentions-last-shown` on the same render. The next System re-render (any SSE tick — users online, live message — or the 1 s breathe timer) saw "cooldown not passed" and unmounted it. | **Fixed** |
| F4 | **P2** | Quantum Engine `CARE` dimension always blank: read `dimensions.selfcare`, store key is `selfCare`. | **Fixed** |
| F5 | P2 | Month-to-month reveal arc was 12 months; the programme specifies 15. | **Fixed** (messages 13–15, `n / 15 months`) |

---

## 1. Widget wiring, data storage, testing

**Mount topology.** All 39 widget modules are imported eagerly and mounted only from `System.tsx` (`ArchitectWidget` also imports a constant from `SystemProgressWidget`). Free accounts get Time + Memory + Game + Subscribe. Paid accounts (R&D / Usership) get the full stack, grouped into 13 `WidgetErrorBoundary` zones (Context, Bioethics, Community, Planning, Investor, Quantum Engine Connect, Biofield Engine, Dashboard, Stats, …). Only `QuantumEngineWidgets` is behind `LazyMount` (mounts when it scrolls into view).

**Wiring matrix** (static scan; `intv` = setInterval, `vis` = off-tab/viewport guard, `sig` = QIE `recordSignal`, `clk` = interactive handlers, `ls` = localStorage writes):

| Widget | Lines | intv | vis | clk | sig | ls | Role |
|---|---:|---:|---:|---:|---:|---:|---|
| AIFeedbackWidget | 311 | 0 | 0 | 1 | 0 | 0 | display |
| AngelInvestorWidget | 127 | 0 | 0 | 1 | 0 | 0 | display |
| ArchitectWidget | 295 | 0 | 0 | 1 | 0 | 0 | display |
| BenchmarkWidget | 122 | 0 | 0 | 0 | 0 | 0 | display |
| CalendarWidget | 281 | 0 | 0 | 9 | 1 | 0 | container (calendar_entry logs) |
| ChakraErgonomicsWidget | 190 | 1 | 1 | 1 | 1 | 0 | display + signal |
| ChatCatalystWidget | 123 | 0 | 0 | 2 | 1 | 0 | interactive |
| CohortConnectWidget | 304 | 0 | 0 | 4 | 4 | 0 | interactive |
| ContextualPromptsWidget | 289 | 1 | 1 | 2 | 2 | 0 | interactive |
| CorporatePlanWidget | 100 | 0 | 0 | 1 | 0 | 0 | display |
| CorrelatedIndexesWidget | 159 | 0 | 0 | 1 | 0 | 0 | display |
| CosmicUpdateWidget | 250 | 0 | 0 | 3 | **0** | 0 | interactive, **untracked** |
| DemoDayWidget | 114 | 0 | 0 | 1 | 0 | 0 | display |
| EvolutionWidget | 211 | 0 | 0 | 1 | 0 | 0 | display |
| GoalJourneyWidget | 143 | 0 | 0 | 1 | 1 | 0 | display + signal |
| IntegrityWidget | 476 | 0 | 0 | 1 | 0 | 0 | display |
| IntentionsWidget | 296 | 0 | 0 | 7 | 1 | 1 | container |
| InterfaceEvolutionWidget | 185 | 0 | 0 | 1 | 0 | 0 | display |
| InterventionsWidget | 97 | 0 | 0 | 1 | 1 | 0 | interactive |
| MemoryWidget | 400 | 0 | 0 | 3 | 1 | 1 | container (answers → Memory/Story) |
| MicroCalculatorWidget | 208 | 1 | **0** | 20 | 2 | 0 | interactive |
| MicroGameWidget | 988 | 1 | 1 | 9 | 1 | 0 | interactive |
| MicroImageWidget | 311 | 0 | 0 | 1 | 2 | 0 | display + signal |
| MonthlyPulseWidget | 142 | 0 | 0 | 1 | **0** | 1 | reveal (F2/F5) |
| NarrativeWidget | 219 | 0 | 0 | 1 | 1 | 0 | display (Story) |
| PatternInsightsWidget | 226 | 0 | 0 | 3 | 3 | 0 | interactive |
| PatternRecognitionWidget | 561 | 0 | 0 | 1 | 0 | 0 | display |
| PlannerWidget | 300 | 0 | 0 | 9 | 1 | 0 | container |
| QuantumEngineWidgets | 651 | 0 | 0 | 7 | 7 | 1 | interactive (F4) |
| QuantumRandomWidget | 81 | 2 | **0→1** | 0 | 1 | 0 | ambient (F1) |
| QuantumSignWidget | 165 | 0 | 0 | 6 | **0** | 4 | interactive, **untracked** |
| QuantumStateWidget | 244 | 0 | 0 | 1 | 0 | 0 | display |
| RecipeWidget | 345 | 0 | 0 | 1 | 1 | 0 | container |
| SignalStreamWidget | 145 | 0 | 0 | 0 | 0 | 0 | display (QIE feed) |
| SubscribeWidget | 41 | 0 | 0 | 2 | 0 | 1 | CTA |
| SystemProgressWidget | 2513 | 3 | 2 | 6 | 14 | 0 | display + signals |
| SystemPulseWidget | 300 | 1 | 1 | 2 | 0 | 0 | display |
| TimeWidget | 146 | 1 | 1 | 4 | **0** | 0 | interactive, **untracked** |
| UserMetricsWidget | 379 | 0 | 0 | 1 | 1 | 0 | display |

**Testing.** No unit or component test suite exists for widgets. The only scripted test is `test:cold-start`. The gate for this run was `tsc --noEmit` (diff against baseline) plus `yarn client:build` and `yarn server:build`.

**Type errors touching widgets that remain (not fixed this run, P3):**
- `MicroGameWidget.tsx:779`: `'micro_game'` isn't in the `IntentionSignal['source']` union. It works at runtime, but QIE source-based analytics never classify it.
- `MemoryWidget.tsx:65`: `insight` is missing from the response type.
- `GoalJourneyWidget.tsx:94-103`: implicit `any`.
- `RecipeWidget.tsx:261`: `MealTime | null` is passed where `string | undefined` is expected.

## 2. Wiring with LOT® AI, the System tab and Portrait

- **LOT® AI.** The AI reads widget activity *indirectly*: widget → `recordSignal` → `syncToServer` (`/api/quantum-intent/sync`, every 10 signals, 5-minute cooldown) → `Log{event:'quantum_intent_signal'}` → AI prompt context (`api.ts` ~4967 / ~5177, the latest 10 QIE logs). F1 was actively poisoning this channel with `calculator/quantum_random` noise.
- **System tab.** This is the sole host. Healthy: every zone has an error boundary, and the astrology tick is gated to the visible tab.
- **Portrait (`PublicProfile`).** It is fed by the server-side psychological profile and Memory Story (`server/utils/memory/story-generator.ts`). No widget writes to Portrait directly, so widget signals reach it only through the Memory/Log pipeline. **Gap:** 6 interactive widgets emit no signal (marked *untracked* above), so their usage never reaches Portrait or AI.

## 3. Wiring with the Quantum Intent Engine, Memory and Story

- 22 components emit QIE signals. Since F1, the QIE buffer is no longer dominated by ambient noise, and the 7-day retention window is meaningful again.
- **Memory:** `MemoryWidget` → `answer_given` / `medical_answer` / `trauma_informed_answer`. Wiring is healthy.
- **Story:** `NarrativeWidget` (`narrative_explored`), `GoalJourneyWidget` (`goals_viewed`), `QuantumStateWidget` and `EvolutionWidget` read the story/progression APIs.
- **P3, render-phase side effects:** `GoalJourneyWidget`, `ChakraErgonomicsWidget`, `MicroImageWidget` and `CohortConnectWidget` call `recordSignal` (an atom write) during render, guarded by a ref. This should move to `useEffect`, matching the "atom writes after paint" doctrine already applied in System.tsx. It was left alone because GoalJourney has early returns that require hook reordering.

## 4. Context sync → Log in military comms format

Today the closest thing is the `ai-scan` trigger in `Logs.tsx` (~4002). It builds a `LOT STATUS / NETWORK / ASSEMBLY / BADGES / QIE / MODULES` block, but only displays it; nothing is posted. Weather, time and users online live in stores (`weather`, `usersOnline`, Clock) and are never persisted alongside widget interactions.

**Recommendation (not implemented, needs product sign-off).** When an *interactive* widget fires a signal, optionally append a compact SITREP line to the Log:

```
130331Z DEC 26 · SYS/QSIGN · DRAW · WX 4℃ OVC · OPS 12 ONLINE · STATE CALM · ACK
```

Format: DTG · module · action · environment · network · operator state. That is one line, with no free text, which suits the self-care-as-discipline register.

## 5. Monk lifestyle / transparency lens

- Silence by default is now true for the QuantumRandom widget: off-tab it neither renders nor reports.
- Transparency gap: the user has no single view of *what the system recorded about them today*. `SignalStreamWidget` shows the QIE stream, but it was unreadable while F1 flooded it. With F1 fixed, it can serve as the honest ledger.
- Gating that rolls `Math.random()` on every render (Intentions, and the dead Subscribe block in the paid layout) makes the UI unpredictable. A monk interface should be deterministic per visit (F3).

## 6. 15-month month-to-month reveal

`MonthlyPulseWidget` is the reveal surface. Before this run it was **dark for every user** (F2) and stopped at 12 months. It now follows months 1 to 15, counted from `joinedAt`, with one dismissible pulse per month per user.

| Month | Pulse | Feature reveal coupling |
|---:|---|---|
| 1–3 | "beginning to know you" → Active User | none; unlocks live in `$featureUnlocks` (evolution store), driven by engagement, not calendar |
| 4–12 | portrait deepens → one year | same |
| 13–15 | second cycle → "full arc revealed" | same |

**Gap (P2):** the monthly calendar and `$featureUnlocks` are not linked. A true month-by-month UI build-up needs a `monthNumber → unlock floor` map, so that for example Custom Themes guarantees unlock by month 6 even for low-engagement users. Recommended for the next run.

## 7. Widget loading speed

System tab bundle, analysed with an isolated esbuild metafile, minified, React external. Total ≈ **1.00 MB**. The heaviest inputs:

| Module | Bytes (min) | Note |
|---|---:|---|
| `utils/badges.ts` | 211,938 | 843-badge codex; **2 duplicate keys** (`quarter_drop`, `elixir_found`), so 2 definitions are silently overwritten |
| `SystemProgressWidget.tsx` | 178,038 | changelog-heavy, rendered at the **bottom** of the tab |
| `stores/intentionEngine.ts` | 147,687 | QIE core, required |
| `SelfCareMoments.tsx` | 21,593 | |
| `QuantumEngineWidgets.tsx` | 18,639 | already LazyMount |

Production `app.js` is 730 KB raw / 185 KB gzip.

**Top optimisation (next run):** move `USERSHIP_TRANSMISSION` out of `SystemProgressWidget` into its own module, then load SystemProgressWidget with `React.lazy` + `LazyMount`. That removes about 178 KB minified from first paint. Code splitting is already on (`splitting: true`, ESM).

## 8. Lag test (static)

| Area | Result |
|---|---|
| Buttons | The Sound/Radio toggle is debounced (300 ms). Block `onClick`s are synchronous. `recordSignal` defers persist and analysis (`schedulePersist`, `deferHeavy`). ✓ |
| Re-render pressure | System re-renders on every SSE `usersOnline`/`liveMessage` update and every 1 s while Breathe is on. Before F1, the QuantumRandom widget added 2 re-renders per second of its own, plus a localStorage write of up to 1,000 signals about every 11 s. **Fixed.** |
| Timers | All widget intervals are now off-tab-gated except `MicroCalculatorWidget` (10 s clock check, cheap: P3). React-query polling is 120 s with `refetchIntervalInBackground: false`. ✓ |
| Sounds | **5 separate `AudioContext`s** (`sound.ts`, `sovietChime`, `sovietKeyboard`, `sovietGameSounds`, `plannerWidget`). Chrome caps concurrent contexts at about 6, and each costs a startup hit on iOS. Recommend one shared context (P2). |
| Loading | `LoadingDots` 500 ms interval, scoped. ✓ |

## 9. Widget usage data log

Usage is derivable today from server `Log` rows with `event='quantum_intent_signal'`, grouped by `metadata.source` / `signal`. No dedicated per-widget usage table exists. The live DB was not queried: this is a read-only code scan, and the routine has no DB credentials.

**Coverage:** 22 of the 39 modules emit signals. These interactive widgets are blind spots: **CosmicUpdate, QuantumSign, Time, SystemPulse, Subscribe, MonthlyPulse (dismiss)**.

**Suggested admin query (Postgres):**

```sql
SELECT metadata->>'source' AS source, metadata->>'signal' AS signal,
       COUNT(*) AS n, COUNT(DISTINCT "userId") AS users
FROM logs
WHERE event = 'quantum_intent_signal' AND "createdAt" > now() - interval '30 days'
GROUP BY 1, 2 ORDER BY n DESC;
```

Expect `calculator / quantum_random` to dominate historical data. Treat it as noise, and consider a one-off cleanup migration.

---

## Changes in this push

| File | Change |
|---|---|
| `src/client/components/QuantumRandomWidget.tsx` | Pause off-tab, move side effects out of the state updater, limit QIE signals to 1 per hour per session, and stop the hidden second generator from emitting at all |
| `src/server/models/user.ts` | `useProfileView` includes `joinedAt` (used only by the user's own `/api/me`) |
| `src/shared/types/index.ts` | `UserProfile.joinedAt?` |
| `src/client/components/MonthlyPulseWidget.tsx` | 15-month arc (`ARC_MONTHS`) |
| `src/client/components/QuantumEngineWidgets.tsx` | `selfcare` → `selfCare` |
| `src/client/components/System.tsx` | Intentions visibility decided once per mount; localStorage writes moved to an effect |

## Open items (carry to the next run)

1. P2: Lazy-load SystemProgressWidget (about 178 KB).
2. P2: Resolve the duplicate badge keys `quarter_drop` and `elixir_found`.
3. P2: Map `monthNumber → feature-unlock floor` for a real 15-month UI build-up.
4. P2: Consolidate the 5 AudioContexts into one.
5. P2: Add signals to the 6 untracked interactive widgets, and add `micro_game` to the source union.
6. P3: Move the 4 render-phase `recordSignal` calls into effects.
7. P3: Remove the dead Subscribe block in the paid layout (it always returns null there).
8. P3: Optional SITREP Log line (§4), pending product decision.
9. Ops: Clean up historical `quantum_random` Log rows.
