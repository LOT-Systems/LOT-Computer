# LOT® Widget Health Scan · 2026-12-14 (03:31Z)

**Routine:** LOT® Widget Health (scheduled) · **Branch:** `claude/charming-albattani-h5gcq2` · **Base:** `master@9f2b88c`
**Status:** GREEN build · 3 wiring bugs fixed · 0 new type errors

---

## 0. SITREP (BLUF)

| Item | Result |
|---|---|
| Widgets scanned | 42 components (`*Widget*.tsx` + EnergyCapacitor, EmotionalCheckIn, SelfCareMoments, JournalReflection) |
| Mounted on System tab | 41 of 42. `JournalReflection.tsx` is **orphaned** (nothing imports it) |
| Client build (prod, esbuild) | PASS |
| Server build (tsc + ESM fix) | PASS (5.6s) |
| `tsc --noEmit` (full project) | 104 → **99** errors (−5, none new). Most are older debt in `badges.ts` (36) and `intentionEngine.ts` (11) |
| Widget API endpoints → server routes | **12/12 resolve** (`/logs`, `/memory`, `/user-profile`, `/system/*` ×5, `/cohorts`, `/me`, `/energy`, `/emotional-checkins`) |
| Error-boundary coverage on System tab | 43/46 → **46/46** after fix |
| Bugs fixed this run | 3 (see §1) |

---

## 1. Fixes applied (this push)

| # | Severity | Widget | Defect | Fix |
|---|---|---|---|---|
| F1 | **HIGH** | MonthlyPulseWidget (month-by-month reveal) | `/api/me` → `useProfileView()` did not include `joinedAt`, so `monthNumber` was always 0 and **the widget could never render for any user** | Added `joinedAt` to `useProfileView()` pick list (`src/server/models/user.ts`) and to `UserProfile` type (`src/shared/types/index.ts`). It goes only to the user's own `/me` response. |
| F2 | MED | QuantumEngineWidgets › User Index | Read `dimensions.selfcare`, but the field is named `selfCare`, so the **CARE dimension showed blank** | Corrected the key (`QuantumEngineWidgets.tsx:472`) |
| F3 | LOW | MicroGameWidget → QIE | `recordSignal('micro_game', …)` was not part of the `IntentionSignal.source` union (type drift; the signal still went through at runtime) | Added `'micro_game'` to the union (`intentionEngine.ts:29`) |
| F4 | LOW | TimeWidget ×2, QuantumRandomWidget | The only System-tab widgets without a `WidgetErrorBoundary`. A crash in them would take down the whole tab | Wrapped them in boundaries (`System.tsx`) |

---

## 2. Wiring matrix: LOT® AI · System · Portrait · QIE · Memory/Story

Key: **QIE** = calls into `intentionEngine` / `recordSignal` · **LOG** = posts to `/api/logs` or uses log context · **M/S** = Memory/Story/Narrative references · **T** = timers set/cleared

| Widget | API | QIE | LOG | M/S | T set/clr | Notes |
|---|---|---|---|---|---|---|
| SystemProgressWidget | logs, system/×4, user-profile | 180 | 1 | 105 | 4/2 | Largest widget (181 KB minified). Changelog data is bundled inline |
| QuantumEngineWidgets | user-profile | 11 | – | 6 | – | F2 fixed |
| PatternRecognitionWidget | – | 5 | 2 | 23 | – | |
| CohortConnectWidget | – | 5 | 2 | – | – | |
| IntegrityWidget | – | 4 | – | 3 | – | |
| PatternInsightsWidget | – | 4 | – | 1 | – | |
| MemoryWidget | memory | 3 | – | 26 | 13/1 | Chained animation timeouts (see §5) |
| ContextualPromptsWidget | logs | 3 | 3 | 12 | 1/1 | |
| UserMetricsWidget | cohorts, me | 3 | 2 | – | – | 3 type errors (`PhysiologicalCohortClassification.label/dominant`) |
| SignalStreamWidget | – | 3 | 2 | – | 1/1 | |
| MicroCalculator / MicroImage | – | 3 | – | – | 2/1, 0/0 | |
| NarrativeWidget (Story) | – | 2 | 2 | 33 | – | Story layer wired to QIE + Log |
| Planner / Recipe / SelfCare / EmotionalCheckIn | – / – / – / – | 2 | 3–6 | – | 3/0, 4/0, 4/1, 4/0 | Uncleared fade timeouts |
| EnergyCapacitor, Intentions, QuantumState, AIFeedback | – | 2 | 2 | 2–7 | – | |
| GoalJourney, Architect, ChatCatalyst, Interventions, ChakraErgonomics, QuantumRandom, MicroGame | – | 1–2 | – | 0–11 | ≤2/2 | GoalJourney has 3 implicit-any errors |
| SystemPulseWidget | system/pulse | 2 | 2 | – | 1/1 | 2-min refetch, paused in background ✔ |
| CalendarWidget | logs | 1 | 4 | – | – | |
| BenchmarkWidget | – | 1 | – | – | – | |
| EvolutionWidget, InterfaceEvolutionWidget | – | – | 2 | 3–6 | – | Log only, no QIE |
| **TimeWidget, CosmicUpdate, QuantumSign, CorrelatedIndexes, MonthlyPulse, Subscribe, AngelInvestor, CorporatePlan, DemoDay** | – | **0** | **0** | 0–2 | – | **Display-only. Not connected to QIE or Log** |

### QIE signal sources in use (17 distinct)
`energy` 26 · `intentions` 24 · `selfcare` 15 · `journal` 13 · `qos` 12 · `mood` 11 · `planner` 7 · `log` 7 · `memory` 6 · `cohort` 5 · `calculator` 3 · `recipe` 2 · `goals` 2 · `badges` 2 · `resilience` 1 · `micro_game` 1 · `astrology` 1
The source union lists `medical`, but no widget emits it. `ecosystem` is emitted inside `intentionEngine.ts`, but it is not in the union (a type error is still open).

### LOT® AI / Portrait
- LOT® AI reaches widgets through `/api/memory` (MemoryWidget) and `/api/emotional-checkins` (compassionate response). Both routes are registered.
- **Portrait:** the client has no component or route named "Portrait". The closest surfaces are `PublicProfile.tsx` (`public-profile` entry) and the `/user-profile` endpoint that QuantumEngineWidgets and SystemProgressWidget consume. MonthlyPulse copy ("The portrait deepens") points to the Portrait, but nothing links to it. **Action:** decide whether Portrait = PublicProfile, or whether it is a page still to be built.

---

## 3. Data container vs data display: context sync to the Log

| Class | Widgets | Context-sync status |
|---|---|---|
| **Interactive containers** (write data) | Memory, Planner, Intentions, EmotionalCheckIn, SelfCare, EnergyCapacitor, Calendar, Recipe, MicroCalculator, MicroGame, MicroImage, AIFeedback, CohortConnect | Post to Log and/or QIE ✔ |
| **Live context displays** | TimeWidget, QuantumRandom, weather block (`Sky:`), `Users online:` | **Not posted to the Log.** Weather, time and online count are rendered in `System.tsx` but never stamped onto entries |
| **Static displays** | CosmicUpdate, QuantumSign, CorrelatedIndexes, Subscribe, Investor/Demo/CorporatePlan | N/A |

`Logs.tsx` already has a military event-handler vocabulary (REC, BADGE, COHORT, VITALS, SYNC, SIG-RPT, ATP, PHY, QOS, CAL, …).
**Recommendation (not implemented):** add one `CTX` header that is stamped automatically on each interactive post, e.g.
`CTX 0331Z · SKY CLEAR 4°C · ONLINE 12 · QRNG 0.71 · MO 08/15`
This gives every self-care entry a time/weather/presence fix, which is the "military self-care" log format. It would also make the monk-style transparent record (§4) auditable without any new UI.

---

## 4. Monk lifestyle / LOT® AI transparency check

- ✔ Interactive widgets route through one Log and one QIE store, so the user's record has a single source of truth.
- ✔ Memory answers and check-ins reach LOT® AI only through explicit user action.
- ⚠ 9 display-only widgets add visual load without writing to the record. For a "pure" interface, consider gating them behind the month-reveal schedule (§5) instead of mounting them from day 1.
- ⚠ `localStorage` holds hidden per-device state (memory session history, pulse dismissals, planner/recipe stores). Nothing on the Log surfaces it. That is a transparency gap if the user switches devices.

---

## 5. 15-month UI reveal (Digital UX routine)

- **MonthlyPulseWidget was dead** until F1. It now computes `monthNumber` from `joinedAt` and shows once per month for Usership users.
- ⚠ **Copy covers only 12 months** (`MONTH_MESSAGES` 1–12, `capped = min(n, 12)`, "x / 12 months"). The program calls for a **15-month** reveal. Months 13–15 currently show "Month 12" with the generic line. **Decision needed:** extend to 15 (3 lines of copy plus the cap constant). It was left unchanged because the copy is a product decision.
- No other widget is gated on `monthNumber`. Feature unlocks run through `featureUnlocks` (badges/QIE), not tenure. Most widgets mount on day 1, so there is no real month-to-month build-up yet.

---

## 6. Loading speed (prod bundle, gzip -9)

| Chunk | Raw | Gzip |
|---|---|---|
| `app.js` | 730 KB | **184 KB** |
| `about.js` | 442 KB | 130 KB |
| shared chunk A | 238 KB | 58 KB |
| shared chunk B | 195 KB | 64 KB |
| shared chunk C | 149 KB | 38 KB |

The app entry contributes 1.39 MB of minified input. Top contributors:

| Module | Min bytes | Share |
|---|---|---|
| `utils/badges.ts` | 212 KB | 15% |
| `SystemProgressWidget.tsx` | 181 KB | 13% |
| `stores/intentionEngine.ts` | 148 KB | 11% |
| react-dom | 130 KB | 9% |
| `Logs.tsx` | 123 KB | 9% |
| **All widgets combined** | **424 KB** | **30%** |

**Optimizations (ranked; not applied, since each is a structural change):**
1. **Lazy-load SystemProgressWidget** (`React.lazy` + `Suspense`). Its changelog is static text, so it could move to a JSON fetched on open. Estimated saving: ~45 KB gzip off first load.
2. **Split `badges.ts`** into a lazily loaded codex. It is only needed on unlock and on the badge view. Estimated saving: ~50 KB gzip. Also remove the duplicate key `quarter_drop` (lines 3214 and 5501; esbuild warns, and the later definition silently wins).
3. Lazy-load the investor/demo/corporate widgets, which are conditional and mounted for few users.
4. `System.tsx` has no `React.lazy` at all. All 41 widgets parse on first paint of the System tab.

---

## 7. Lag test (static analysis)

> Runtime interaction lag could not be measured in this container: no DB or `.env`, so the app cannot boot. The findings below come from code inspection.

| Area | Finding | Impact |
|---|---|---|
| Buttons: Memory | Next question is deliberately delayed 1.2–2.8s (`fp.randomElement([1200,2100,1650,2800])`), plus 400–1500ms fade chains | Intentional pacing, not a lag. Document it so it isn't "fixed" by mistake |
| Timers | **Uncleared `setTimeout` chains** in MemoryWidget (13 set / 1 cleared), EmotionalCheckIn (4/0), Recipe (4/0), Planner (3/0), MonthlyPulse (3/0) | setState after unmount and stale updates on fast tab switching. Low CPU cost, but a source of "ghost" flicker |
| Sounds | A single `AudioContext` lives in a ref (`utils/sound.ts:342`) and is resumed on gesture ✔. No per-click context creation | OK |
| Polling | 7 queries at a 120s `refetchInterval`, all with `refetchIntervalInBackground: false` ✔ | OK |
| Memoization | `System.tsx` has 22 memo/callback hooks for 41 widgets. All widgets re-render on any `usersOnline` / weather store tick | Minor. Wrapping the static displays in `React.memo` is a cheap win |

---

## 8. Widget usage data log (platform-wide)

- **No dedicated widget-usage telemetry exists.** Usage is only observable indirectly through Log event names and QIE `source` counts, and the QIE store is client-side and per-device.
- No server table, endpoint or admin view aggregates "widget X opened/used N times across users".
- **Recommendation:** add a fire-and-forget `widget_view` / `widget_action` log event (name, ms-to-interactive), emitted from `WidgetErrorBoundary`, since it already wraps every widget. This would give platform-wide usage counts and real load-lag numbers for the next run of this routine.

---

## 9. Open items for S-2

1. Extend MonthlyPulse copy and cap from 12 → 15 months?
2. Define "Portrait": is it PublicProfile, or a new page?
3. Approve lazy-loading of SystemProgressWidget and badges (~95 KB gzip saved).
4. Approve the `CTX` military context stamp on interactive Log posts.
5. Approve `widget_view` telemetry through WidgetErrorBoundary.
6. Type-debt backlog: 99 `tsc` errors (badges 36, intentionEngine 11, app.tsx 9, AdminUser 8, …). The build passes because esbuild does not type-check.
