# LOT® WIDGET HEALTH — SCAN REPORT

```
REPORT ID   LOT-WH-20261216-01
ROUTINE     LOT® Widget Health (scheduled)
FIRED       2026-12-16 03:31 UTC
BRANCH      claude/charming-albattani-ddb78c
BASE        master @ 9f2b88c (unchanged since 2026-11-17)
STATUS      GREEN · 2 new bugs fixed · sound latency fix · 2026-12-15 fixes carried forward
            tsc server 0 · tsc client 104 → 94 (0 new) · production client build OK
```

---

## 0. SITREP (read this first)

> **FIXES FROM THIS ROUTINE ARE NOT REACHING PRODUCTION.**
> `master` has not moved since 2026-11-17 (`9f2b88c`). Every Widget Health run pushes to a new
> `claude/charming-albattani-*` branch (126 such branches on origin). None has been merged, and there
> is no open PR for any of them. Each run starts from the same broken base and finds the same bugs
> again: **the Dashboard crash, the hidden MonthlyPulse and the blank CARE value are still live on master today.**
> **Action for S-2:** merge this branch, or yesterday's `claude/charming-albattani-ypwjvg`, which has
> the same fixes. This branch already includes yesterday's fix commit (cherry-picked), so it is the one to merge.

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | **UserMetricsWidget throws on every render** (`classifyPhysiologicalCohort()` is called with no args). The crash trips the shared **Dashboard** boundary, so UserMetrics · CorrelatedIndexes · SystemProgress · SystemPulse all show "Dashboard: Failed to load". | CRITICAL | Still on master · **fix carried forward** |
| 2 | **MonthlyPulseWidget (month-to-month reveal) never shows.** `/api/me` does not send `joinedAt`. | HIGH | Still on master · **fix carried forward** |
| 3 | **Quantum Engine Connect shows a blank CARE value** (`dimensions.selfcare` vs `selfCare`). | MEDIUM | Still on master · **fix carried forward** |
| 4 | SystemProgressWidget (176 KB) sits in the main bundle. SystemPulse polls while below the fold. | HIGH (load) | **fix carried forward** (lazy chunk + LazyMount) |
| 5 | **NEW: the Memory widget can show the literal text "undefined".** A double tap posts the same answer twice. The server's 30 s dedup guard returns `{ ok, duplicate }` with no `response`, and the client then builds `undefined + "\n\n" + stoic reflection` and displays it. | MEDIUM | **FIXED** |
| 6 | **NEW: the System tab shows a bare "%" for Humidity** when the weather provider returns `humidity: null`. It now shows "—". | LOW | **FIXED** |
| 7 | **Sound lag: 5 separate AudioContexts.** Each one must be resumed on its own after a user gesture, and browsers cap live contexts. The first click, chime or game blip after a gesture could be silent or late. | MEDIUM (lag) | **FIXED**: 4 of 5 now share one context |

---

## 1. WIRING · DATA STORAGE · TESTING

**Inventory:** 39 `*Widget*.tsx` components. All are mounted from `components/System.tsx` in two layouts:
Simple (Time, Memory, Game, Subscribe) and Pro (R&D/Usership), where `WidgetErrorBoundary` groups them into
named stacks. The full stack and data-path tables are in `LOT-WIDGET-HEALTH-20261215.md` §1.1–1.2. Nothing
structural changed on master since that scan.

**Data storage recount (today):**
- 22 component files emit QIE signals (`recordSignal`).
- 4 widgets write Logs through `useCreateLog`: Calendar · Planner · Recipe · SelfCareMoments. ContextualPrompts and SystemProgress post through other paths.
- 13 distinct `localStorage` keys are written directly from components, plus `usePersistedState` keys.

**Memory path (deep check this run):** `MemoryWidget` → `useCreateMemory` → `POST /api/memory/answer`.
The server has 3 return shapes: `badParams` · `{ok, duplicate}` (30 s dedup) · `{response, insight, answerCount}`.
The client type declared only `{response}`, which hid both the `duplicate` shape and the `insight` field. The type now
lists all of them, and `onSuccess` ignores a duplicate response, because the first request already drives the UI. (Finding #5)

**Type health (client `tsc --noEmit`):**

| Step | Errors |
|---|---|
| master @ 9f2b88c | 104 |
| + carried-forward fixes | 96 |
| + this run | **94** |

Remaining widget-adjacent type debt that may affect what renders:
- `PublicProfile.tsx` (Portrait) reads `version`, `streak` and `patternStrengthIndex`, which are not on its response type. If the API does not send them, those rows render empty. **Next run: confirm against the route.**
- `RecipeWidget.tsx:261` (`MealTime | null`) · `EmotionalCheckIn.tsx:154` · `SelfCareMoments.tsx:140,175` (nullable strings) are type-only issues; at runtime `null` is treated as `undefined`.
- `entries/app.tsx` reads `user.metadata`. `/api/me` does send `metadata`; only the `UserProfile` type is stale. No runtime impact.

**Tests:** there is still no widget test suite. A smoke test that mounts `<System/>` and fails on
any `[WidgetErrorBoundary] … crashed` log would have caught Finding #1 months ago. It is still recommended. *(Not added this run: it needs a jsdom/React test harness, which the repo does not have yet.)*

## 2. WIRING WITH LOT® AI · SYSTEM TAB · PORTRAIT

- **LOT® AI:** AI-facing widgets read through `useLogContext` / `useProfile` / `useOSDiagnostics`. `memoryEngine: 'ai' | 'standard'` is still resolved server-side in `User.useProfileView()`. ✔
- **Memory → AI insight:** the server returns an `insight` (a pattern line for users with 10+ answers). The widget shows it only when `featureUnlocks.advancedMemory` is on. The wiring is correct, and it is now typed.
- **System tab:** weather · time · users online come in through `/api/me` (`usersTotal`, `usersOnline` seeded on first paint) and the sync stream. Humidity null-handling is fixed (#6).
- **Portrait:** see the PublicProfile type drift in §1.

## 3. WIRING WITH QUANTUM INTENT ENGINE · MEMORY · STORY

- **QIE:** `stores/intentionEngine.ts` receives signals from 22 component files. The `micro_game` source is added to the union (carried forward).
- **CARE dimension:** the Quantum Engine Connect panel now reads `selfCare` (carried forward).
- **Memory → QIE:** a Memory answer writes the `Answer` row and `memory` QIE signals. Because duplicate posts no longer reach the UI flow, a double tap can no longer show a broken response.
- **Story:** generated server-side (`utils/memory/story-generator.ts`, exposed at `GET /api/memory/story`). No widget shows Story directly; it reaches the UI through Narrative/Evolution. Unchanged.

## 4. DATA CONTAINER vs DATA DISPLAY · CONTEXT SYNC · LOG (military style)

The classification is unchanged from 2026-12-15 §4: 9 containers, 13 interactive displays, 17 pure displays.
The proposed single **field-entry** helper still stands. It would stamp each interaction with synced context and post one Log line:

```
0331Z · MEMORY · ANSWER LOGGED · WX 4°C CLR · HUM — · 12 ONLINE · ACK
```

Note: today's humidity fix gives that line a clean "—" placeholder instead of "null%". The helper is **not implemented**,
because it changes what users see in their Log. It needs S-2 sign-off.

## 5. MONK LIFESTYLE · LOT® AI AS TRANSPARENCY

Today's fixes follow the same discipline:
- **Nothing surfaces garbage.** "undefined" and a bare "%" are small breaches of a pure, transparent surface. Both are closed.
- **One instrument, one voice.** All UI sounds now share one context, so one gesture unlocks every sound. Before, five contexts could each sit suspended on their own.
- **Process transparency.** The biggest transparency gap is the process itself: fixes are recorded every night but never land on master (§0). An unmerged fix is invisible to the user.

## 6. 15-MONTH MONTH-TO-MONTH REVEAL (Digital UX routine)

- `MonthlyPulseWidget` is the only calendar-gated widget. It is **non-functional on master** until the `joinedAt` fix merges.
- `MONTH_MESSAGES` still covers **months 1–12 only**. Months 13–15 fall back to the generic line. Copy for 13–15 is still needed from S-2.
- Other progression (`$featureUnlocks`, `$layoutDensity`) is based on usage, not on calendar months.

## 7. LOADING-SPEED OPTIMIZATION

Production esbuild (`scripts/build/client.build.ts -prod`) on this branch:

| Metric | master | this branch |
|---|---|---|
| `app.js` | 1213 KB | **539.5 KB** |
| app + shared chunks (critical path) | ~1356 KB | **~1240 KB** |
| SystemProgressWidget | in main bundle | **own lazy chunk, 181 KB** |

The lazy split comes from the carried-forward commit. This run's sound change adds a 0.6 KB module and removes 4 duplicate init paths.
Next targets: `badges.ts` (~207 KB) and `intentionEngine.ts` (~140 KB) static data → dynamic chunks; lazy-load the Biofield and Stats stacks.

## 8. LAG TEST (static audit — buttons · sounds · controls · loading)

| Area | Finding | Verdict |
|---|---|---|
| **Sound** | Before: 5 `AudioContext` instances (`sovietKeyboard`, `sovietGameSounds`, `sovietChime`, `stores/plannerWidget`, `utils/sound`). After: the first 4 share `utils/sharedAudioContext.ts`. `utils/sound.ts` keeps its own context, because it `close()`s that context during ambient teardown, which would kill the shared one. | **FIXED** (4→1 for UI sounds) |
| Buttons / Memory | Double tap → duplicate POST → "undefined" shown. Now ignored on the client. The server dedup guard stays. | **FIXED** |
| Timers | 9 widget `setInterval`s, all cleared. TimeWidget ticks every 1 s while the tab is hidden. That keeps the hourly chime accurate, so it was left as is. | ✔ |
| Polling | SystemPulse polls only near the viewport (carried forward). React-Query hooks: 120 s with no background refetch. | ✔ |
| Mount timing | `window.__LOT_WIDGET_PERF__` (per-stack mount ms, warns above 50 ms) is available for live checks in DevTools. | ✔ |

*A live headless lag run was not done: it needs a seeded DB and a running server, and none is available in this container.*

## 9. WIDGET USAGE DATA LOG — PLATFORM-WIDE

There is still no server-side widget-usage table. Usage today is spread across 3 sources:
(a) the client-only QIE signal stream (22 emitters), (b) Log rows from container widgets, and (c) `Answer` rows (Memory).
About 17 widgets emit nothing. The privacy-preserving `widget_usage {user, day, widget, action, count}` aggregate
(proposed 2026-12-15) is **still recommended**, and it needs a migration and S-2 sign-off.

---

## 10. CHANGES IN THIS PUSH

**Carried forward (cherry-pick of `fb0cf888`, 2026-12-15 run):** UserMetrics crash fix · `joinedAt` in `/api/me` ·
`selfCare` CARE fix · `micro_game` signal source · `usershipTransmission.ts` split · lazy SystemProgress · deferred SystemPulse.

**New this run:**

| File | Change |
|---|---|
| `src/client/queries.ts` | `useCreateMemory` response type now matches the server: `response?`, `insight?`, `answerCount?`, `ok?`, `duplicate?` |
| `src/client/components/MemoryWidget.tsx` | `onSuccess` ignores duplicate responses or responses with no `response`, so "undefined" is never shown |
| `src/client/components/System.tsx` | Humidity: null-safe color check, shows "—" when null |
| `src/client/utils/sharedAudioContext.ts` | **New**: one lazy, auto-resuming AudioContext for UI sounds |
| `src/client/utils/sovietKeyboard.ts`, `sovietGameSounds.ts`, `sovietChime.ts`, `stores/plannerWidget.ts` | Use the shared context instead of a private one |

**Verification**
- `tsc -p tsconfig.server.json`: 0 errors
- `tsc -p tsconfig.json` (client): 96 → 94. The only diff is the two removed errors (MemoryWidget `insight`, System `humidity`); no new errors.
- `NODE_ENV=production esr scripts/build/client.build.ts -prod`: **Client build completed**

**Needs S-2:** **merge this branch** (§0) · month 13–15 reveal copy · Log field-entry helper · `widget_usage` table · widget smoke-test harness.

```
END OF REPORT · LOT-WH-20261216-01
```
