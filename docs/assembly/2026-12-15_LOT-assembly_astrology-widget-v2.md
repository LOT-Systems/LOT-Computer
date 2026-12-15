# LOT Self-Assembly Session Report
## 2026-12-15 | Astrology Widget v2 — Canonical Reading · Rokuyo Windows · Logs Affinity

**Branch:** `claude/practical-curie-sy4fca`
**Base commit:** `9f2b88c`
**Previous pass:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1, commit `b75f65b`)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Live site access:** not attempted — all work sourced from repo inspection

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (today's zodiac hour,
moon phase, rokuyo — **ambient conditions, not a personal natal chart**) for
user personalization and synchronization with other widgets, keep it
synchronized with Logs entries, and push a full understanding + features
breakdown each session.

---

## PART 1 — UNDERSTANDING (full system map, as of this session)

The Astrology block is not a standalone component. It is inlined in the master
dashboard `src/client/components/System.tsx` and fed by one shared, pure,
isomorphic module.

| Layer | Location | Role |
|---|---|---|
| Math (legacy) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`, `getJapaneseZodiac` (unused), `getMoonEmoji` (unused) |
| Math (v2, new) | same file, bottom section | `getWallClock`, `getRokuyoForCalendarDate`, `getRokuyoWindow`, `getAmbientReading`, `getAstroLogAffinity` |
| Dashboard compute | `System.tsx` — `astrology` useMemo | `getAmbientReading(new Date(), me.timeZone)`; re-ticks every 15 min while the tab is visible (`astrologyTick`) |
| Dashboard personalization | `System.tsx` — `astroAffinity`, `astroPersonalLine` | Reads the user's own Logs back to find their most-logged rokuyo |
| Render site A | `System.tsx` compact layout — `Block label="Astrology:"` | Reading line + personal line (dimmed) |
| Render site B | `System.tsx` "pro" layout — cycling block Astrology → Psychology → My Journey → Biofield | Same two lines when on the Astrology face |
| Signal bus | `src/client/stores/intentionEngine.ts` (QIE) | Tier 0 source `'astrology'`; `recordAstrologySignal(...)` emits `ambient_reading` once per day; `system` and `cosmic` list `astrology` as a dependency in `WIDGET_DEPENDENCY_MAP` |
| Logs write | `src/server/utils/logs.ts` — `getLogContext(user)` | Called by every log-creation path in `src/server/routes/api.ts`; snapshots `astro*` fields into each log's `context` JSONB |
| Logs type | `src/shared/types/index.ts` — `LogContext` | `astroRokuyo`, `astroRokuyoWindow`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac`, `astroDayKey` |
| Logs read | `src/client/components/Logs.tsx` — `system_snapshot` (`SYS:`) block | Renders `ASTRO:` line |
| Tests | `scripts/tests/test-astrology.ts` (`npm run test:astrology`) | 10 pure-function checks |

### Data flow

```
             ┌──────────── shared/utils/astrology.ts ────────────┐
             │  getAmbientReading(instant, timeZone)              │
             │  getAstroLogAffinity(logs, currentRokuyo)          │
             └──────────────┬───────────────────────┬────────────┘
                            │                       │
   client: System.tsx  ◄────┘                       └────►  server: getLogContext(user)
   (me.timeZone)                                            (user.timeZone)
     │   │                                                        │
     │   └─► recordAstrologySignal ──► QIE Tier 0 'astrology'     ▼
     │          (once per dayKey)        └─► system, cosmic    Log.context.astro*
     │                                                            │
     └──── getAstroLogAffinity(logs) ◄──── useLogs() ◄────────────┘
            "you log most on Taian"          (Logs.tsx renders ASTRO:)
```

The loop is now closed: the server stamps every log with the reading, the
dashboard reads those stamps back to personalize the block, and the result is
pushed onto the QIE bus for other widgets.

---

## PART 2 — WHAT CHANGED THIS SESSION

### 1. Bug fix: rokuyo rolled over early west of UTC

`getRokuyo()` computed `floor((date − new Date('2000-01-01')) / 1 day)`. The
anchor parses as UTC midnight, but the date passed in was a local instant, so
for anyone west of UTC the rokuyo flipped to *tomorrow's* value in the
evening (e.g. 16:00+ in Los Angeles). The server, which passed a
wall-clock-shifted Date, could disagree with the client for the same moment.

Fix: new `getRokuyoForCalendarDate(y, m, d)` diffs two `Date.UTC` calendar
dates (with a safe modulo for pre-2000 dates). Legacy `getRokuyo(date)` now
delegates to it using local calendar fields, so all callers are fixed.

### 2. One canonical reading for client + server (synchronization)

New `getAmbientReading(instant, timeZone?)` returns
`{ westernZodiac, hourlyZodiac, rokuyo, rokuyoWindow, rokuyoHint, moonPhase,
moonIllumination, dayKey, timeZone }`.

- Calendar/hour fields use the wall clock in `timeZone`, via
  `Intl.DateTimeFormat.formatToParts` (works in Node and browsers, no dayjs
  plugin needed in shared code). An invalid zone falls back to device-local.
- Moon phase uses the **true instant**. Before, the server fed it a
  wall-clock-shifted Date, which skewed the phase by the user's UTC offset (up
  to ±14 h).
- `dayKey` (YYYY-MM-DD in the reading's zone) is the day identity that widgets
  and logs sync on.

`getLogContext()` and `System.tsx` both call it. The `toWallClockDate` helper
in `logs.ts` was removed.

### 3. Personalization: dashboard uses the user's saved profile timeZone

The open item from v1 is done. The dashboard now reads `me.timeZone`, the same
field the server uses for logs, and falls back to the device's timeZone. A user
travelling with a laptop set to another zone sees the same reading their
journal entries record.

### 4. New feature: rokuyo time windows

`getRokuyoWindow(rokuyo, hour)` applies traditional time-of-day guidance to the
current hour:

| Rokuyo | Favored | Otherwise |
|---|---|---|
| Taian 大安 | all day | — |
| Sensho 先勝 | before 12:00 | neutral |
| Senpu 先負 | from 12:00 | neutral ("wait") |
| Tomobiki 友引 | all but 11–13 | caution at noon |
| Shakku 赤口 | 11–13 only | caution |
| Butsumetsu 仏滅 | — | caution all day ("rest, reflect, close loops") |

Rendered as the second, dimmed line of the block, e.g.
`Favored — Morning favored — act early`.

### 5. New feature: personal rhythm from Logs (Logs → widget sync)

`getAstroLogAffinity(logs, currentRokuyo)` reads the `astro*` snapshot on each
of the user's loaded logs (written since v1) and returns `topRokuyo`, its
share, `topMoonPhase`, sample size, and today's-rokuyo count. It needs at
least 6 tagged entries, so it stays quiet for new users or old logs.

The dashboard appends one of:
- `your day (42% of logs)` when today's rokuyo is the user's most-logged one
- `you log most on Taian` otherwise

This is personal but still ambient: it comes from *when the user writes*,
not from birth data.

### 6. QIE signal enrichment (widget synchronization)

`recordAstrologySignal(...)` gained an optional `extra` argument (fully
backward compatible). The daily `ambient_reading` now carries:
`rokuyoWindow`, `dayKey`, `timeZone`, `personalRokuyo`, `personalMatch`.
Downstream widgets (`system`, `cosmic`, and any future pattern) can now key off
"favored window" or "this is the user's own day" without recomputing.

The once-per-day guard is now keyed on the timeZone-aware `dayKey` instead of
device-local `dayjs()`, and `localStorage` access is wrapped in try/catch
(private mode / blocked storage no longer throws).

### 7. Logs rendering

The `SYS:` block now prints the full stamp:
`ASTRO: Taian (favored) · Rooster hr · Waxing Crescent 31%`. Each part is
conditional, so pre-v2 logs (no window) and pre-v1 logs (no astro at all)
still render cleanly.

---

## PART 3 — FEATURES BREAKDOWN (current state, post-session)

| # | Feature | Since | Where it shows |
|---|---|---|---|
| F1 | Western zodiac (season) | original | Block line 1 |
| F2 | Hourly zodiac (2-h animal) — timeZone-aware | original → v2 | Block line 1, Logs |
| F3 | Rokuyo (6-day cycle) — calendar-correct, timeZone-aware | original → v2 fix | Block line 1, Logs |
| F4 | Moon phase + illumination % — true-instant | v1 → v2 fix | Block line 1, Logs |
| F5 | 15-min recompute, paused off-tab | v1 | — |
| F6 | Rokuyo time window (favored / neutral / caution) + hint | **v2** | Block line 2, Logs, QIE |
| F7 | Profile-timeZone anchoring on the dashboard | **v2** | Whole block |
| F8 | Personal rokuyo affinity from Logs | **v2** | Block line 2, QIE |
| F9 | QIE Tier 0 `astrology` signal, once per dayKey | v1 → v2 enriched | Bus → `system`, `cosmic` |
| F10 | Astro snapshot on every log entry | v1 → v2 (+window, +dayKey) | `Log.context` |
| F11 | Pure-function test suite | **v2** | `npm run test:astrology` |
| — | Natal chart (birth date/time/place) | never, by design | — |

---

## PART 4 — VERIFICATION

```
npm install --legacy-peer-deps   -> OK (node_modules absent in container; known peer conflict)
npm run test:astrology           -> 10/10 ok
npm run server:build             -> PASS
npm run client:build             -> PASS (pre-existing duplicate-key warning in badges.ts, unrelated)
tsc --noEmit (client, full)      -> pre-existing errors only; none on lines changed this session
```

Test cases cover: anchor date, 6-day cycle, pre-2000 negative modulo,
timeZone-aware dayKey (LA vs Tokyo at the same instant), LA rokuyo uses the
local calendar date, timeZone-aware hour animal, moon phase being equal
across zones, invalid-zone fallback, affinity counting and share, and the
minimum-sample gate.

Sample reading for this run's instant (2026-12-15 01:06 UTC):

| Zone | dayKey | Hour | Rokuyo | Window | Moon |
|---|---|---|---|---|---|
| America/Los_Angeles | 2026-12-14 | Rooster | Taian | favored | Waxing Crescent 31% |
| Asia/Tokyo | 2026-12-15 | Snake | Shakku | caution | Waxing Crescent 31% |

---

## PART 5 — FILES

```
src/shared/utils/astrology.ts          MODIFIED  (v2 API + getRokuyo fix)
src/server/utils/logs.ts               MODIFIED  (uses getAmbientReading; +window, +dayKey)
src/shared/types/index.ts              MODIFIED  (LogContext +astroRokuyoWindow, +astroDayKey)
src/client/components/System.tsx       MODIFIED  (profile tz, personal line, enriched QIE sync)
src/client/components/Logs.tsx         MODIFIED  (full ASTRO: line)
src/client/stores/intentionEngine.ts   MODIFIED  (recordAstrologySignal extra metadata)
scripts/tests/test-astrology.ts        ADDED
package.json                           MODIFIED  (test:astrology script)
docs/assembly/2026-12-15_LOT-assembly_astrology-widget-v2.md  ADDED
```

---

## KNOWN LIMITS / NEXT PASSES

- **Rokuyo is the simplified 6-day Gregorian cycle**, not the true
  lunisolar (旧暦) rokuyo, which resets on each lunar month's first day. A
  real implementation needs a lunisolar month table and would change displayed
  values, so it is a deliberate, visible step for a future pass. The anchor
  stays as-is for continuity with logged history.
- **Affinity uses only the logs `useLogs()` has loaded** (recent page), not
  all history. A server-side aggregate endpoint would give a stable long-run
  answer.
- **First QIE signal of the day may fire before logs load**, so
  `personalRokuyo` can be `null` on that one signal. The dashboard line still
  updates once logs arrive. Possible fix: defer the signal until `useLogs`
  settles.
- **QIE pattern still not authored.** A pattern combining `astrology`
  (`rokuyoWindow`, `personalMatch`) with `goals`/`intentions` (for example, a
  gentle nudge in a favored window) remains a dedicated self-assembly task.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused. They stay out of
  scope while the feature is ambient-only.

---

*LOT Self-Assembly Engine — automated session*
