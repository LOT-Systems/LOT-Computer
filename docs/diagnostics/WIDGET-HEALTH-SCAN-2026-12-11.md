# LOT® Widget Health Scan — 2026-12-11

**Type:** Scheduled routine (automated run)
**Branch:** `claude/charming-albattani-dxk9bj`
**Base:** `9f2b88c` (Badge Codex v33)
**Result:** GREEN BUILD. 4 defects fixed, 3 items need a decision.

---

## 0 · SITREP (summary)

| Check | Status | Note |
|---|---|---|
| Client build (`esbuild`, prod) | ✅ PASS | 2 duplicate-key warnings in `badges.ts` (see §8) |
| Server typecheck (`tsc -p tsconfig.server.json`) | ✅ PASS | 0 errors |
| Client typecheck (touched files) | ✅ PASS | 1 error that was already there before this run (`System.tsx` `weather.humidity` possibly null) |
| Client → server API wiring | ⚠️→✅ | 1 dead endpoint found and fixed (`/api/export/all-logs`) |
| Widget → Log event wiring | ⚠️→✅ | Self-care event-name mismatch in 6 server reads, fixed |
| Render stability (System tab) | ⚠️→✅ | Intentions/Subscribe flicker fixed |
| Load speed (`app.js`) | ✅ IMPROVED | **716 KB → 532 KB raw (−26%) · 185 KB → 133 KB gzip (−28%)** |
| Widget usage telemetry | ❌ MISSING | No per-widget usage log exists (see §9) |

Installing dependencies needs `npm ci --legacy-peer-deps`. A plain `npm ci` fails with ERESOLVE because `@nanostores/react@0.4.1` and `nanostores@0.9.5` disagree on peer versions.

---

## 1 · Widget inventory and mount map

There are **52 widget components** (the `*Widget.tsx` files, the stats cards and the engine panels). They mount in three places:

| Surface | File | What mounts |
|---|---|---|
| **System tab, free tier** | `System.tsx` (the early `!isPaidAccount` return) | Time, Memory, Game, Subscribe |
| **System tab, R&D / Usership** | `System.tsx` (the full layout) | MonthlyPulse, Recipe, Pulse, Check-in, Self-care, Intentions, Subscribe, Community (PatternInsights, MoodAnalytics, CohortConnect), Planning (Planner, Memory, Calculator, Game, Image), CosmicUpdate, QuantumSign, FlashDrive, Investor (Angel, Corporate, DemoDay, 4D UI), Quantum Engine Connect, Biofield (QuantumState, PatternRecognition, AIFeedback, SignalStream, Integrity), Dashboard (UserMetrics, CorrelatedIndexes, SystemProgress, SystemPulse), Architect, Stats (6 cards), Calendar, Benchmark |
| **Portrait** (`/u/:id`) | `PublicProfile.tsx` | Read-only: Weather Station, Local time, Sound, Memory Story, Memory Engine, Biofield State, Citizen Index, Indexes, Wallet, Team |

Every group in the System tab is wrapped in `WidgetErrorBoundary`, so one widget crashing cannot take down the whole tab. ✅

---

## 2 · Wiring: LOT® AI, System and Portrait

The counts below come from static `grep` over the source, so treat them as approximate.

| Widget | Server API | Uses AI | QIE signals | Memory | Writes to Log |
|---|---|---|---|---|---|
| MemoryWidget | ✅ `/api/memory` | via server | ✅ | ✅ core | ✅ `answer` (server) |
| EmotionalCheckIn | ✅ | ✅ | ✅ | – | ✅ `emotional_checkin` |
| SelfCareMoments | ✅ | ✅ | ✅ | – | ✅ `self_care_complete / _skip` |
| IntentionsWidget | ✅ | – | ✅ (9) | – | ✅ `intention` |
| PlannerWidget | ✅ | – | ✅ | – | ✅ `plan_set` |
| RecipeWidget | ✅ `/api/recipe-suggestion` | ✅ | ✅ | – | ✅ |
| CalendarWidget | ✅ | – | ✅ | – | ✅ |
| ContextualPromptsWidget | ✅ | – | ✅ | ✅ | ✅ |
| CosmicUpdateWidget | ✅ `/api/cosmic-update` | ✅ image | – | – | – |
| MicroImageWidget | ✅ | ✅ | ✅ | – | – |
| NarrativeWidget | ✅ `/api/story` | ✅ | ✅ | – | `generated_story` (server) |
| QuantumEngineWidgets | ✅ | – | ✅ (17) | – | – |
| PatternRecognitionWidget | ✅ | – | ✅ (17) | ✅ | – |
| AIFeedbackWidget | ✅ | ✅ | ✅ | ✅ | – |
| SystemProgressWidget | ✅ (11) | ✅ | ✅ | ✅ | ✅ `system_feedback` |
| Stats cards (6) | ✅ `/api/stats/*` | – | – | MemoryEngineStats | – |
| Investor / DemoDay / 4D UI | – (static) | – | – | – | – |

**Portrait:** reads `/api/public/profile/:id`. Only the Memory Story, Memory Engine and Biofield data come from widgets. Intentions, Self-care streaks and Check-in history never reach the Portrait.

**Client → server route audit:** I checked all 67 client `/api/*` paths against the registered routes, including `os-api.ts`, which registers through `registerOSRoutes` inside `api.ts`.
- ❌ → ✅ **`/api/export/all-logs`** was listed on the API page with no handler behind it, so users got a 404. **Fixed:** I added a CSV export route.

---

## 3 · Wiring: Quantum Intent Engine, Memory and Story

- **QIE → System:** `getOptimalWidget()` is memoised on `logs` and drives the visibility of Self-care and Intentions. ✅
- **QIE → widgets:** 30 or more widgets call `recordSignal` or read `intentionEngine`. The engine store is code-split already (`intentionEngine-*.js`). ✅
- **Memory → Story:** `MemoryWidget` answers become `answer` log events, which feed `/api/story`, which feeds the Memory Story block on the Portrait. ✅
- ❌ → ✅ **Self-care → engines was broken.** The widget writes `self_care_complete`, but six server reads looked for a different name:

  | File | Looked for | Effect |
  |---|---|---|
  | `routes/api.ts` ×2 (community "care moments today") | `self_care` | always 0 |
  | `routes/admin-api.ts` | `self_care` | admin care count always 0 |
  | `utils/energy.ts` | `self_care_completed` | energy boost never applied |
  | `utils/compassionate-interventions.ts` | `self_care_completed` | interventions never saw self-care |
  | `utils/rpg-narrative.ts` ×3 | `self_care_completed` | 10-care achievement could never unlock |

  **Fixed:** all six now match both `self_care_complete` and `self_care_completed`, the same way `scheduled-jobs.ts` already does.

---

## 4 · Widgets as data containers and the Log ("military self-care")

How the widgets break down:
- **Data containers** (they write state): Memory, Check-in, Self-care, Intentions, Planner, Calendar, Recipe, Journal, QuantumSign, SystemProgress feedback.
- **Data displays** (read-only): Stats cards, Dashboard, Biofield, Investor, Time, Pulse, CorrelatedIndexes.
- **Interactive but not written to the Log:** MicroGame, MicroCalculator, MicroImage, QuantumRandom, Breathe, Sound and Radio toggles.

Today only **6 client widgets post directly to the Log** (`useCreateLog`): ContextualPrompts, Planner, SystemProgress, SelfCare, Calendar, Recipe. The others write through their own server endpoints. Weather, time and users-online are captured on Check-in and Self-care entries but not on the other interactive widgets.

**Proposal (not built; needs your decision):** a single `postSitrep()` helper. Each interactive widget would write one terse, consistent line to the Log, for example:

```
0712 · SITREP · SELF-CARE · COMPLETE · "Cold water, 60s" · SKY clear 4°C · NET 12 online
2141 · SITREP · BREATHE · 4-7-8 ×3 · SKY rain 9°C
```

The format is fixed (time, callsign, action, context), short, and makes no judgements. It suits the monk / pure-transparency principle: one honest line per action, nothing hidden and nothing embellished.

---

## 5 · Monk lifestyle and transparency

- ✅ Sound is off by default and toggled only by the user. Breathe is off by default.
- ⚠️ **The MicroGame sound effects ignore the global Sound toggle.** `sovietGameSounds.ts` plays even when Sound is Off. Recommend gating them on `stores.isSoundOn`.
- ⚠️ **The Portrait is public by default** (`isPublicProfile: true` when no privacy settings exist). This is transparent, but users don't consent to it explicitly. This is a product decision.
- ✅ Free-tier System is minimal (4 widgets), which matches a low-stimulus ethos.

---

## 6 · The 15-month reveal (Digital UX routine)

**Finding:** no calendar-month reveal schedule exists in code. Reveal works in two ways:
1. **Account tier:** free users get 4 widgets; R&D and Usership users get the full layout.
2. **Evolution:** `getFeatureUnlocks()` in `utils/interfaceEvolution.ts` declares **14 unlock flags**, but **only 2 actually gate a widget** (`patternInsights` gates PatternInsightsWidget and `moodPatterns` gates MoodAnalytics). The other 12 are declared and never read: `advancedMemory`, `plannerTemplates`, `communityRich`, `intentionHistory`, `narrativeReflection`, `achievementGallery`, `customThemes`, `badgeSelection`, `widgetArrange`, `exportData`, `socialMentions`, `privateSpaces`.

**Proposed 15-month map** (by membership month; you can override it):

| Month | Reveal |
|---|---|
| 1 | Time, Memory, Check-in |
| 2 | Self-care, Breathe, Sound |
| 3 | Intentions, Planner |
| 4 | Recipe / Fasting, MonthlyPulse |
| 5 | Calendar, Journal |
| 6 | Community: PatternInsights, MoodAnalytics |
| 7 | CohortConnect, ChatCatalyst |
| 8 | Narrative / Story, GoalJourney |
| 9 | Micro set: Calculator, Game, Image |
| 10 | QuantumSign, CosmicUpdate |
| 11 | Biofield: QuantumState, SignalStream |
| 12 | PatternRecognition, AIFeedback, Integrity |
| 13 | Dashboard: UserMetrics, CorrelatedIndexes |
| 14 | Quantum Engine Connect, Stats |
| 15 | SystemProgress, Architect, Benchmark (full instrument) |

To implement it: add `monthsSinceJoin` to `EvolutionState` and gate each System group with one `revealAt(month)` check.

---

## 7 · Load speed (optimisations applied)

Before this run, the critical `app.js` bundle contained:

| Module | Minified |
|---|---|
| `utils/badges.ts` | 207 KB |
| `SystemProgressWidget.tsx` (mostly release-history data) | 177 KB |
| `react-dom` | 127 KB |
| `Logs.tsx` | 120 KB |

**Applied:**
1. `SystemProgressWidget` and `ArchitectWidget` (which imports from it) are now loaded with `React.lazy`, so they are split out of `app.js` and fetched on demand.
2. The Biofield, Dashboard, Architect, Stats, Calendar and Benchmark groups now mount through `DeferredStack` (`LazyMount` + `Suspense`). Their roughly 20 API queries, including six `/api/stats/*` polls every 2 minutes, now start only when the user scrolls near them instead of on first paint.

**Result:** `app.js` went from **716 KB to 532 KB** raw and from **185 KB to 133 KB** gzip.

**Next candidates (not done):** move `badges.ts` (207 KB) to a lazy chunk or move its codex text server-side; route-split `Logs.tsx`.

---

## 8 · Lag test (buttons, sounds, controls, loading)

The method was static: I traced every click handler and timer. There is no live database in this environment, so I didn't run the app end to end.

| Area | Result |
|---|---|
| Sound / Radio / Breathe toggles | ✅ State changes immediately. The 300 ms `isSoundToggling` is only a double-tap guard. |
| Audio | ✅ One shared `AudioContext` that resumes when suspended. No per-click construction. |
| Timers | ✅ 23 `setInterval` calls against 27 `clearInterval`. The only interval with no clear is the app-level `initRecipeWidget`, which is meant to run for the whole session. |
| ❌ → ✅ **Intentions flicker** | The visibility logic wrote `intentions-last-shown` *during render*. The next re-render, which happens on every weather, users-online or live-message tick, then saw the cooldown as unmet and unmounted the widget. **Fixed:** the decision is now made once per mount. |
| ❌ → ✅ **Subscribe flicker** | The 20% chance was re-rolled on every render. **Fixed:** it is rolled once per mount. |
| Badge codex collision | ⚠️ `elixir_found` and `quarter_drop` are each defined twice with **different** badges, so the second definition silently replaces the first (the Codex v30 RPG "Quarter Drop" and the v25 "Elixir Found"). Renaming an ID affects stored user badges, so I left it for your decision. |

---

## 9 · Widget usage data log

**Finding:** the platform has **no per-widget usage telemetry**. The only signal is indirect: Log `event` types (top writers: `emotional_checkin` ×7 call sites, `note` ×5, `answer` / `badge_unlock` / `system_feedback` ×3 each) plus one `cohort_widget_viewed` QIE signal. There was no database access from this run, so I couldn't produce platform-wide counts.

**Recommendation:** `WidgetErrorBoundary` already wraps every group with a `name`. Adding a mount and first-interaction beacon there (batched, one `widget_usage` row per user per day) would give a complete usage ledger with a single change. This needs your decision, because it adds a data-collection surface.

---

## 10 · Changes in this push

| File | Change |
|---|---|
| `src/client/components/System.tsx` | Lazy-load SystemProgress and Architect; add `DeferredStack` around the 6 below-fold groups; make the Intentions and Subscribe visibility decisions once per mount |
| `src/server/routes/api.ts` | Add `GET /api/export/all-logs` (CSV); fix the two "care moments today" counts |
| `src/server/routes/admin-api.ts` | Fix the care-moments count |
| `src/server/utils/energy.ts`, `compassionate-interventions.ts`, `rpg-narrative.ts` | Accept both self-care event names |
| `docs/diagnostics/WIDGET-HEALTH-SCAN-2026-12-11.md` | This report |

## 11 · Decisions needed

1. Badge ID collision (`elixir_found`, `quarter_drop`): which badge keeps each ID?
2. Widget-usage telemetry beacon in `WidgetErrorBoundary`: yes or no?
3. The 15-month reveal map and the `postSitrep()` Log format: approve as drafted or adjust?
4. Gate MicroGame sounds on the global Sound toggle? Should the Portrait be public by default?
