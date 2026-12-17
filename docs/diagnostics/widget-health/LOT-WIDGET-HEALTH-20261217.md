# LOT® Widget Health Report — 2026-12-17

```
REPORT   LOT-WH-20261217-01
ROUTINE  LOT® Widget Health (scheduled)
BRANCH   claude/charming-albattani-5mu42z
BASE     9f2b88c
STATUS   GREEN BUILD · 7 FIXES PUSHED · 30+ ITEMS LOGGED FOR FOLLOW-UP
```

## 0. Summary

| Item | Status |
|---|---|
| Client build (esbuild, prod) | ✅ green. 2 warnings: duplicate keys `elixir_found` and `quarter_drop` in `utils/badges.ts` |
| Server `tsc` | ✅ green |
| Client `tsc --noEmit` | ⚠ 97 errors (104 before this run; none added). Most are in `badges.ts` |
| Widgets audited | 43 `*Widget*.tsx` files, 5 companion widgets and 6 stats widgets |
| Widgets that crashed or never rendered (now fixed) | **UserMetrics plus its whole Dashboard group**, **MonthlyPulse** |
| Unmounted widget files | `JournalReflection.tsx` |
| Widget-usage telemetry | ❌ none exists. See §8 |

### Fixes in this push

| # | Sev | File | Fix |
|---|---|---|---|
| F1 | **P0** | `components/UserMetricsWidget.tsx:98` | `classifyPhysiologicalCohort()` was called with no arguments, so `signals.filter` threw on every render. The shared `Dashboard` error boundary then hid **UserMetrics, CorrelatedIndexes, SystemProgress and SystemPulse** together. Now passes `signals`, `userState` and `recognizedPatterns`. Also fixed the field names: `.label`→`.archetype`, `.dominant`→`.dominantModule` |
| F2 | **P1** | `server/models/user.ts` `useProfileView`, `shared/types` | `/api/me` never returned `joinedAt`, so `MonthlyPulseWidget` always computed month 0 and **never showed**. `joinedAt` is now added to the user's own profile view. That view is used only by `/api/me` |
| F3 | P1 | `components/MonthlyPulseWidget.tsx` | Month-to-month reveal was capped at 12. Extended to the **15-month programme** (`REVEAL_MONTHS = 15`) with messages for months 13–15 |
| F4 | P2 | `components/QuantumEngineWidgets.tsx:472` | `dimensions.selfcare` showed `undefined`. Now reads `selfCare` |
| F5 | P2 | `components/QuantumStateWidget.tsx`, `SignalStreamWidget.tsx` | Rules-of-Hooks crash: an early `return null` came before the `useMemo` calls. When the signal count crossed 0→1 (or 2→3), React threw "Rendered more hooks" and the widget vanished. The return is now after all hooks |
| F6 | P1 | `components/QuantumRandomWidget.tsx` | Two counters recorded QIE signals roughly 320 times an hour. That pushed real mood and memory signals out of the 1000-signal cap in about 3 hours and filled server Log rows through `/quantum-intent/sync`. Now limited to 1 signal per 10 minutes, and ticks pause while the tab is hidden |
| F7 | P2 | `components/ChakraErgonomicsWidget.tsx` | `recordSignal` ran in the render body. Moved it into a mount effect |

---

## 1. Widget wiring, data storage, testing

**Data flow.** Widgets → `recordSignal` (QIE, localStorage `intention-signals`, capped at 1000) → `POST /api/quantum-intent/sync` (api.ts:3661) → Log rows with `event:'quantum_intent_signal'`. These rows are hidden from `GET /api/logs`. Every server log write goes through `getLogContext` (`server/utils/logs.ts:25`), which attaches weather, city, timezone, local date and astrology.

| Widget | Type | Persistence | Log write | AI | QIE | Portrait |
|---|---|---|---|---|---|---|
| Memory | container | `/api/memory`, `/memory/answer` | `answer` | ✅ Together | ✅ | ✅ memoryStory and psych profile |
| EmotionalCheckIn | interactive | `/api/emotional-checkin` | `emotional_checkin` | ❌ (template; the "LOT AI:" label is misleading) | ✅ | indirect |
| SelfCareMoments | container | LS ×3 | `self_care_*` | ❌ | ✅ | ❌ |
| Intentions | container | LS `current-intention` | **❌ (the `intention` event is whitelisted but never written)** | ❌ | ✅ | ❌ |
| Planner | interactive | memory store | `plan_set` | ❌ | ✅ | indirect |
| Recipe | interactive | LS | **`note` (no event set)** | ❌ | ✅ | **adds unintended notes to psych traits** |
| Calendar | container | Logs | `calendar_entry` | ❌ | ✅ | indirect |
| ContextualPrompts | interactive | `/api/contextual-prompts` | **raw axios `note`, no cache invalidation** | ❌ | ✅ | adds unintended notes |
| CosmicUpdate | interactive | `/api/cosmic-update` | **`other`, which is not on the `/logs` whitelist, so it is invisible** | ✅ Together image | ❌ | ❌ |
| QuantumSign | interactive | LS `quantum-sign-action` | ❌ | ❌ | ❌ | ❌ (key written, **never read**) |
| QuantumEngineWidgets | container | LS `qe-*-connected` | ❌ | ❌ | ✅ | indirect |
| CorrelatedIndexes | display | `/api/os/indexes` | ❌ | ❌ | ❌ | ✅ |
| SystemProgress | interactive | `/system/*` (feedback) | ❌ (about 50 QIE calls) | ❌ | ✅ heavy | indirect |
| UserMetrics | display | `/os/*`, `/cohorts`, `/me` | ❌ | ❌ | ✅ | ❌ |
| Narrative / GoalJourney / Evolution | display | `/narrative`, `/goal-progression` | ❌ | ❌ (rule-based) | ✅ | ❌ |
| Biofield stack (QuantumState, PatternRecognition, AIFeedback, SignalStream, Integrity) | display | QIE plus `/logs` | ❌ | ❌ (AIFeedback is not AI despite its name) | read | ❌ |
| Time, QuantumRandom, MonthlyPulse, Subscribe, Investor ×3, Architect, Benchmark, Stats ×6 | display | persistentAtom, LS or `/stats/*` | ❌ | ❌ | partly | ❌ |

**Testing.** There are no unit or component tests for widgets in the repo. The only test scripts are `scripts/tests/*` (cold-start, DB, email).
→ Recommended: a Playwright smoke test that loads `/` with a seeded user and asserts that no `[WidgetErrorBoundary]` errors appear in the console. That would have caught F1 and F5.

## 2. Wiring with LOT® AI, the System tab and Portrait

- **AI-backed widgets:**
  - Memory (question generation, plus Memory Story on Portrait).
  - CosmicUpdate (image).
  - Everything else labelled "AI" or "LOT AI" is heuristic: EmotionalCheckIn, AIFeedback, ContextualPrompts.
  - → Either rename them, or route them through `aiEngineManager` so the AI usage is real and auditable.
- **System tab.** Mounts every widget in two layouts:
  - Simple layout: free users.
  - Pro layout: R&D and Usership.
  - Simple-layout gap: it mounts MemoryWidget even though its comment says "no AI" (System.tsx:413).
- **Portrait** (`PublicProfile.tsx` at `/u/:id`). It surfaces:
  - `memoryStory`
  - `psychologicalProfile`
  - `correlatedIndexes`
  - `biofieldState` (from the QIE sync)
  - `assemblyPhase`

  **Gaps:**
  - Check-ins, self-care, intentions, calendar and planner never reach Portrait.
  - Recipe and ContextualPrompts "note" logs distort the trait extraction.
  - → Give those widgets explicit event types: `recipe_saved`, `prompt_response`, `prompt_skipped`.

## 3. Wiring with QIE, Memory and Story

- About 35 widgets write QIE signals. The engine deduplicates persists (coalesced over 250 ms) and runs analysis in `requestIdleCallback`. That is good.
- **Risk:** the cap is 1000 signals with no per-source quota. F6 removes the worst flooder.
  - → Add per-source quotas (for example, ambient sources at most 10% of the cap).
- **Duplicate analysis.** `analyzeIntentions` and `recomputeAssembly` run on mount from System.tsx:267, SystemProgressWidget:1553 and QuantumEngineWidgets:264. `getOptimalWidget()` inside a `useMemo` (System.tsx:377) can also run a full analysis **during render**.
  - → Run it once in one place.
- **Memory → Story.** Healthy. Answers produce `answer` logs, which feed `generateMemoryStory`, cached in `user.metadata.lastMemoryStory`.
- **Story → widgets.** NarrativeWidget and GoalJourney read rule-based narrative endpoints, not the Memory Story.
  - → Opportunity: a single "Story" source read by both Portrait and the Narrative widget.

## 4. Context sync and Log posting ("military self-care" format)

Every interactive widget that writes a log already gets weather, location, time and astrology through `getLogContext`. **`usersOnline` is never attached.**

**Proposed standard log line** (one format for every interactive widget):

```
[0617L · DEC17 · NYC · 3°C CLEAR · ONLINE 14] SELF-CARE // COMPLETE // "10 min walk" // QIE:ENERGY↑
[2104L · DEC17 · NYC · 1°C CLOUDS · ONLINE 9] INTENT // SET // "Silence before screens"
[1230L · DEC17 · NYC · 4°C CLEAR · ONLINE 22] RATION // RECIPE // "Lentil broth" // FAST:LIGHT
```

**Implementation plan:**
1. Add `usersOnline` (from `User.countOnline()`, cached for 60 s) to `getLogContext`.
2. Add a shared client `postWidgetLog(widget, action, text)` helper that wraps `useCreateLog` with an explicit event type and invalidates the logs cache.
3. Route Intentions, Recipe, ContextualPrompts, QuantumSign and CosmicUpdate through that helper.
4. Render the log line in the format above.

Not done in this push, because it changes what users see.

## 5. Monk lifestyle — LOT® AI as a transparency instrument

The audit points to the main things that work against a "pure and transparent" practice:

1. **Opaque labels.** Heuristic output is presented as "LOT AI". A monk-grade system names its sources.
   - → Prefix: `AI:` (model call), `RULE:` (heuristic), `QIE:` (signal engine).
2. **Silent writes.** CosmicUpdate logs are invisible, and Recipe and Prompt writes turn into untyped notes.
   - → Every write a widget makes should be visible in the Log. No hidden ledger.
3. **Noise.** Ambient tickers (QuantumRandom) wrote signals continuously (fixed by F6).
   - → Signals should come from deliberate acts only.
4. **Austerity of load.** About 60 widgets mount at once.
   - → The 15-month reveal (§6) should be the default discipline. Show only what has been earned.

## 6. 15-month UI reveal (Digital UX routine)

**Current state:**
- Reveal is achievement-driven (`utils/interfaceEvolution.ts`, `$layoutDensity`), not calendar-driven.
- `MonthlyPulseWidget` was the only calendar component, and it was dead (F2) and capped at 12 (F3). It now tracks months 1–15 from `joinedAt`.

**Proposed month-to-month mounting schedule** (pro layout; gate on `monthsSince(joinedAt)` OR the existing achievement unlock, whichever comes first):

| Month | Reveal |
|---|---|
| M1 | Time, weather, astrology, Memory, Check-in, Self-care |
| M2 | Intentions, Planner, Recipe/Fasting |
| M3 | Calendar, MoodAnalytics, MonthlyPulse "Active User" |
| M4 | Narrative, GoalJourney, Evolution |
| M5 | ContextualPrompts, ChatCatalyst, Interventions |
| M6 | Community: PatternInsights, CohortConnect |
| M7 | Chakra Ergonomics, EnergyCapacitor |
| M8 | Micro tools: Calculator, Game, Image |
| M9 | Cosmic Update, Quantum Sign |
| M10 | Biofield Engine: QuantumState, SignalStream, PatternRecognition |
| M11 | AIFeedback, Integrity |
| M12 | Dashboard: UserMetrics, CorrelatedIndexes; full Portrait |
| M13 | SystemProgress, SystemPulse, Architect |
| M14 | Quantum Engine Connect, Benchmark, Stats |
| M15 | Full instrument density; Investor stack (admin and investor mode) |

Side benefit: a new user mounts about 6 widgets instead of about 60, which addresses most of §7.

## 7. Loading speed and lag test

**Bundle** (prod, esbuild):
- `app.js` is 730 KB minified (184 KB gzip). Shared chunks add 239 + 195 + 149 KB.
- Widget source is about **391 KB** of the app entry's minified input.
- Hotspots:
  - `badges.ts` 212 KB
  - `SystemProgressWidget.tsx` 181 KB, mostly static `SESSION_REPORTS` strings
  - `Logs.tsx` 123 KB
- There is **no `React.lazy` anywhere in `src/client`**.

**Static lag test** (code-path review; no live-device timing this run):

| # | Sev | Area | Finding | Fix |
|---|---|---|---|---|
| L1 | P1 | Breathe | `useBreathe` calls `setState` every 100 ms inside System, which re-renders about 60 unmemoized widgets 10 times a second (`utils/breathe.ts:112`) | Move it into a `<BreatheBlock>` leaf; set state only when the display text changes |
| L2 | P1 | Radio | `radioTrackName` updates every 1 s and re-renders System. `remainingTime` re-renders App and is never read (`utils/radio.ts:158-166`) | Show the countdown in a leaf component; delete `remainingTime` |
| L3 | P1 | Sound | Sound waits for `fetch('/api/update-current-sound')` before building oscillators (`utils/sound.ts:446`) | Start the audio first; send the POST without waiting |
| L4 | P1 | Radio iOS | `play()` runs after the fetch and `canplay`, by which point the click gesture has expired and iOS rejects playback | Call `play()` synchronously inside the click handler |
| L5 | P1 | Render | Render-time IIFEs call `localStorage.getItem/setItem` and `Math.random()` (System.tsx:832-917) | Use `useMemo`/`useEffect` |
| L6 | P1 | Mount | System unmounts on tab switch, so every return mounts about 60 widgets. `LazyMount` is used once (:1005) | Wrap below-the-fold stacks in `LazyMount`; `React.lazy` Dashboard, Investor and Stats |
| L7 | P1 | Logs | 15 `useLogContext` consumers each re-scan the full, unlimited `/api/logs` list | Module-level `WeakMap` cache or a provider |
| L8 | P2 | Controls | 300 ms Sound toggle lock drops taps (System.tsx:490) | Ref lock of at most 150 ms, or remove it |
| L9 | P2 | Audio | 5 separate AudioContexts, never closed; `resume()` runs outside the gesture | One shared `getAudioCtx()` |
| L10 | P2 | Game | Global `keydown` listener stays attached when the game is hidden or you are typing in inputs. `getComputedStyle` is called on every 150 ms tick | Guard on target and visibility; cache colours |
| L11 | P2 | Fetch | SystemProgress waterfall (deployment → feedback ×2). Duplicate `/api/user-profile` and `/api/me` fetches | Fetch in parallel with `useQuery` and `staleTime: 10m` |
| L12 | P2 | Query | `new QueryClient()` has no defaults (`staleTime 0`, refetch on focus) | `staleTime: 60_000`, `refetchOnWindowFocus: false` |
| L13 | P2 | Assembly | `recomputeAssembly` sets state and persists every 60 s even when nothing changed | Skip the write when unchanged |
| L14 | P3 | Clock | Clock ticks every 100 ms but shows seconds | `interval={1000}` aligned to the second |
| L15 | P3 | Timers | Nested `setTimeout`s are never cleared in Memory, MicroCalculator, SelfCare, Planner, Recipe, MonthlyPulse and Stats, so they call `setState` after unmount | Collect timer ids in a ref and clear on unmount |

Timers already correct (pause when hidden and clean up): System astrology tick, Chakra, ContextualPrompts, MilestoneToast, SystemPulse, SystemProgress 60 s, `sun.ts`.

## 8. Data log of widget usage across the platform

**Finding:** there is **no widget usage telemetry**. No `widget_view` event, no analytics SDK. The closest proxies:
- QIE "viewed" signals in a few widgets (`cohort_widget_viewed`, `goals_viewed`, `microimage_rendered`), which reach the server as `quantum_intent_signal` rows.
- `/api/user-stats` → `multiWidgetSessions`.
- `aiUsageTracker` → `/api/stats/ai-usage`.
- `window.__LOT_WIDGET_PERF__`: mount timings per error boundary, client-only.

This run had no database access, so platform-wide counts could not be pulled.

**Proposed minimal instrument** (privacy-preserving, no third party):
1. `WidgetErrorBoundary` already wraps each group and records mount time. Extend it to emit `{widget, mountMs, crashed}` into a batched in-memory buffer.
2. Flush the buffer with the existing QIE sync as `event:'widget_usage'`, aggregated per day, not per click.
3. Add an admin route `/admin-api/widget-usage?days=30` that returns per-widget daily views, interactions, crashes and p50/p95 mount time.
4. That gives this routine real numbers to report next run.

## 9. Other issues logged (not fixed this run)

- `JournalReflection.tsx` is never mounted.
- `TimeWidget` and `QuantumRandomWidget` have no error boundary (System.tsx:616-617).
- Shared boundaries mean one widget crash blanks its whole group: Context 3, Bioethics 7, Community 3, Planning 5, Investor 4, Biofield 5, Dashboard 4, Stats 6.
  - → One boundary per widget.
- `SubscribeWidget` pro-layout mount is unreachable (paid users only).
- `UserMetricsWidget` reads `archetype`/`behavioralCohort` from `/api/cohorts`, which never returns them.
- `SystemProgressWidget:1590` sends `events`/`limit` params that `GET /logs` ignores.
- `localStorage` access without try/catch:
  - System.tsx :230, :238, :839, :849, :883, :886, :933
  - Investor widgets ×3
  - SubscribeWidget, IntentionsWidget, SelfCareMoments
- Render-phase `recordSignal`: EnergyCapacitor :50, GoalJourney :46.
- Unused imports: PatternRecognition, SignalStream, Integrity, SystemPulse, Investor ×2, System `shouldShowWidget`.
- Duplicate object keys `elixir_found` and `quarter_drop` in `badges.ts`. The second value silently wins.

## 10. Verification

```
client build ........ PASS (2 duplicate-key warnings, pre-existing)
server tsc .......... PASS
client tsc errors ... 104 → 97 (no new errors; touched files clean)
runtime/device test . NOT RUN (no seeded DB in this container)
```

## Next run, priority queue

1. One boundary per widget, plus a Playwright console-error smoke test.
2. L1–L3 (Breathe, Radio, Sound): the most noticeable lag.
3. `LazyMount` and `React.lazy` for the below-fold stacks; move `SESSION_REPORTS` to JSON.
4. `widget_usage` telemetry (§8).
5. Typed widget log events plus `usersOnline` context (§4).
6. 15-month mount gating (§6).
