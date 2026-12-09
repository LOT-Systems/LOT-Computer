# LOT Self-Assembly Session Report
## 2026-12-09 | Astrology Widget v2 — True Lunar Engine · Personal Resonance · Widget Store | v2

**Branch:** `claude/practical-curie-mv5ult`
**Base commit:** `9f2b88c`
**Previous session:** [`2026-07-27 … astrology-widget-personalization-sync.md`](./2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md) (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Build:** `npm run build` PASS · client `tsc --noEmit` 104 errors before / 104 after (all pre-existing, none added)

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (today's zodiac hour,
moon phase, rokuyo; ambient conditions, not a personal natal chart). Add
personalization, sync it with other widgets, sync it with Logs entries, and
push a full understanding and features breakdown each session.

---

## 1. UNDERSTANDING — WHAT THE ASTROLOGY BLOCK IS

The Astrology block is an **ambient-conditions readout** on the System
dashboard. It describes the time you are in, like weather does, and never
describes you by birth data. It has no component of its own. It is rendered
inline in `src/client/components/System.tsx` in two places:

| Render site | Where | Behaviour |
|---|---|---|
| A · compact layout | `Block label="Astrology:"` | Always shows the reading |
| B · pro layout | Cycling block: Astrology → Psychology → My Journey → Biofield (click the label) | Same reading, first view in the cycle |

### Architecture map (post-v2)

```
                 src/shared/utils/astrology.ts  (pure, isomorphic)
                 ┌──────────────────────────────────────────────┐
                 │ getTrueNewMoon(k)   Meeus ch.49 new moons     │
                 │ getSunLongitude(ms) solar longitude           │
                 │ getLunarDate(date)  旧暦 month/day/leap        │
                 │ getRokuyo(date)     (month+day) % 6           │
                 │ getRokuyoTiming()   hour window per rokuyo    │
                 │ getMoonPhase(inst)  true-lunation phase       │
                 │ getAmbientReading() ← single source of truth  │
                 │ getAstroResonance() ← personal, from Logs     │
                 └──────┬──────────────────────────┬────────────┘
                        │                          │
        CLIENT (System.tsx)                SERVER (utils/logs.ts)
        getAmbientReading(new Date())      getAmbientReading(userWallClock, now)
        getAstroResonance(logs)                     │
            │        │         │                    ▼
            │        │         │         Log.context JSONB snapshot
            │        │         │         astroRokuyo / MoonPhase / Illum /
            │        │         │         HourlyZodiac / WesternZodiac /
            │        │         │         astroLunarDate / astroTiming
            │        │         │                    │
            ▼        ▼         ▼                    ▼
        render   $astrology  QIE signal     Logs.tsx: SYS block "ASTRO:" line
        block    atom (live) 'astrology'    + hover context "… – City · Rokuyo"
                 (stores/    1×/day
                 astrology)  (intentionEngine)
                     │                              │
                     └──── other widgets ◄──────────┘ (resonance reads logs back)
```

The loop is now closed. Logs record the ambient reading, the dashboard reads
those logs back to learn the user's resonance day, and that result goes out
to other widgets through the QIE signal and the `$astrology` store.

---

## 2. WHAT CHANGED THIS SESSION

### 2.1 Correctness: a true lunisolar rokuyo (the biggest fix)

**Bug found:** v1 computed rokuyo as a free-running 6-day cycle from
`2000-01-01`. Real rokuyo is defined on the Japanese lunisolar calendar as
`(lunarMonth + lunarDay) % 6`, so it **resets at every new moon** (lunar 1/1
is always Sensho, 11/1 is always Taian, and so on). The v1 value drifted away
from printed Japanese calendars after the first lunar month. It also parsed
its epoch as UTC while reading local days, which added an off-by-one near
midnight.

**v2 engine** (`src/shared/utils/astrology.ts`):
- `getTrueNewMoon(k)`: Meeus *Astronomical Algorithms* ch. 49 with 25
  periodic terms, accurate to about a minute.
- `getSunLongitude(ms)`: low-precision apparent solar longitude (~0.01°).
- `getLunarDate(date)`: finds the lunation that contains the civil day
  (new-moon days are reckoned in JST, like the traditional calendar). It
  numbers the month by the principal solar term (中気) inside it: longitude
  330° → month 1 … 270° (winter solstice) → month 11. A lunation with no
  principal term is a **leap month (閏月)** and takes the previous month's
  number.
- `getRokuyo(date)`: `ROKUYO_BY_SUM[(month + day) % 6]`.

**Verified against known lunar dates (all pass):**

| Civil date | Expected | v2 result |
|---|---|---|
| 2024-02-10 | 1/1 (Lunar New Year) | 1/1 · Sensho ✓ |
| 2025-01-29 | 1/1 (Lunar New Year) | 1/1 · Sensho ✓ |
| 2026-02-17 | 1/1 (Lunar New Year) | 1/1 · Sensho ✓ |
| 2024-09-17 | 8/15 (Mid-Autumn) | 8/15 ✓ |
| 2025-10-06 | 8/15 (Mid-Autumn) | 8/15 ✓ |
| 2023-03-22 | leap 2/1 | L2/1 ✓ |
| 2025-07-25 | leap 6/1 | L6/1 · Shakku ✓ |
| 2025-08-23 | 7/1 | 7/1 · Sensho ✓ |
| 2026-12-09 (today) | 11/1 → Taian | 11/1 · Taian ✓ |

### 2.2 Correctness: moon phase from true new moons

- v1 used a mean 29.53-day cycle, which can be off by up to about 14 hours
  at phase boundaries. v2 measures the moon's age between the two **actual**
  new moons on either side. Spot checks: the 2025-11-05 full moon gives Full
  Moon at 100%, and the 2025-11-20 new moon gives New Moon at 0%.
- Phase naming is now symmetric. Each principal phase (new, quarters, full)
  owns ±1/16 of the cycle.
- `getMoonPhase` also returns `age` (days since new moon).
- **Server bug fixed:** `getLogContext` was passing the *timezone-shifted
  wall-clock* Date to `getMoonPhase`, which skewed the moon by the user's UTC
  offset (up to ±14 h). The server now passes the real instant for the moon
  and the wall clock only for calendar fields.

### 2.3 Personalization: rokuyo timing window + personal resonance

The feature still uses **no birth data**. Personalization comes only from
the user's clock and from how they actually use LOT:

- **Timing window** (`getRokuyoTiming(rokuyo, hour)`): the traditional
  time-of-day guidance, checked against the user's current hour:

  | Rokuyo | Favored window | Hint shown |
  |---|---|---|
  | Taian 大安 | all day | "Favored all day" |
  | Sensho 先勝 | before noon | "Morning favored · act early" / "Morning was favored · slow down" |
  | Senpu 先負 | after noon | "Afternoon favored · ease in" / "… act now" |
  | Tomobiki 友引 | all but 11–13 | "Favored except noon · share" / "Noon is the lull · pause" |
  | Shakku 赤口 | 11–13 only | "Noon window open · act now" / "Only noon favored · go gently" |
  | Butsumetsu 仏滅 | none | "Quiet day · rest, finish, release" |

  The block re-derives every 15 minutes (the v1 tick, paused while the tab is
  hidden), so the hint changes at noon without a reload. When the timing is
  `caution`, the line renders at 60% opacity.

- **Personal resonance** (`getAstroResonance(contexts)`): counts the rokuyo
  stamped on each of the user's own log entries and finds the day they write
  on most. It returns nothing until at least 6 entries carry astro context,
  so a thin history isn't read as a pattern. The block then shows
  `Your day: Taian (34% of logs)`. When today matches, it shows
  `Your day • 34% of your logs land on Taian`.

### 2.4 Widget synchronization

- **New `$astrology` nanostore** (`src/client/stores/astrology.ts`):
  `{ reading, resonance, isResonanceDay, updatedAt }`, published by
  System.tsx on every recompute. Any widget can now `useStore($astrology)`
  for a live reading. It no longer needs to recompute the lunar math or wait
  for the once-a-day QIE signal.
- **QIE signal enriched** (`recordAstrologySignal`, backward-compatible
  optional `extra` arg). The daily `ambient_reading` signal now also carries
  `lunarDate`, `timing`, `resonanceRokuyo` and a derived `resonanceDay`
  boolean, alongside the v1 `auspicious` (Taian) flag. Downstream QIE
  patterns can key off "today is this user's day".
- `WIDGET_DEPENDENCY_MAP.astrology` comment updated with the 2026-12-09
  audit note. The graph edges are unchanged: `system` and `cosmic` consume
  `astrology`.
- The localStorage date guard is now wrapped in try/catch (private mode or
  blocked storage no longer throws during render effects).

### 2.5 Logs synchronization

- `LogContext` (`src/shared/types/index.ts`) gains `astroLunarDate`
  (`"11/1"`, or `"L6/1"` for a leap month) and `astroTiming`
  (`favored | neutral | caution` at the moment of writing).
- `getLogContext` now builds the whole snapshot from the shared
  `getAmbientReading`, so the log and the dashboard can never disagree.
- `Logs.tsx`:
  - SYS block: `ASTRO: Taian · New Moon 0% · LUNAR 11/1 · ✓` (✓ = written
    inside a favored window).
  - Entry hover context (both `LogContainer` and the editable log header):
    `-2°C, 80% – City · Taian`. The day's rokuyo now appears next to the
    weather on every entry that has it.
- No migration needed: `context` is free-form JSONB. Older entries render
  as before, because every new field is optional.

---

## 3. FULL FEATURES BREAKDOWN (current state, v2)

| # | Feature | Source | Since |
|---|---|---|---|
| F1 | Western season sign (date-range) | `getWesternZodiac` | v0 |
| F2 | Japanese zodiac hour (2-hour animal; Rat 23–01) | `getHourlyZodiac` (now table-indexed) | v0 |
| F3 | Rokuyo, **true lunisolar** | `getRokuyo` → `getLunarDate` | v2 |
| F4 | Lunar date incl. leap months | `getLunarDate` | v2 |
| F5 | Moon phase + illumination + age, true new moons | `getMoonPhase` | v0 → v2 |
| F6 | Rokuyo timing window + hint for current hour | `getRokuyoTiming` | v2 |
| F7 | Personal resonance day from Logs | `getAstroResonance` | v2 |
| F8 | 15-min off-tab-safe recompute | `astrologyTick` in System.tsx | v1 |
| F9 | QIE Tier-0 signal, 1×/day, enriched metadata | `recordAstrologySignal` | v1 → v2 |
| F10 | Live widget store `$astrology` | `stores/astrology.ts` | v2 |
| F11 | Log context snapshot (timezone-aware, correct moon instant) | `getLogContext` | v1 → v2 |
| F12 | Journal rendering (SYS block + hover line) | `Logs.tsx` | v1 → v2 |
| F13 | Unified reading for client, server and QIE | `getAmbientReading` | v2 |

**Out of scope by design:** natal charts and birth date/time/place. The
block stays ambient. `getJapaneseZodiac` (year animal) and `getMoonEmoji`
are still exported but not rendered.

---

## 4. FILES

```
src/shared/utils/astrology.ts                 REWRITTEN  lunar engine, timing, resonance, unified reading
src/client/stores/astrology.ts                ADDED      $astrology widget-sync store
src/client/components/System.tsx              MODIFIED   unified reading, resonance, publish, AstrologyDetail line
src/client/stores/intentionEngine.ts          MODIFIED   recordAstrologySignal extra metadata; map audit note
src/server/utils/logs.ts                      MODIFIED   getAmbientReading; moon-instant fix; 2 new context fields
src/shared/types/index.ts                     MODIFIED   LogContext.astroLunarDate / astroTiming
src/client/components/Logs.tsx                MODIFIED   richer ASTRO line; rokuyo in hover context
docs/assembly/2026-12-09_LOT-assembly_astrology-widget-v2-lunar-engine.md  ADDED
```

---

## 5. NEXT SESSION CANDIDATES

1. **QIE pattern on `resonanceDay` / `timing`.** For example, the planner
   widget could suggest scheduling an important task inside today's favored
   window, or the journal could suggest a longer entry on the user's
   resonance day. This needs a pattern number and wiki/Field Manual sync, so
   it belongs in a benchmark pass.
2. **Have `cosmic` (and other widgets) consume `$astrology`.** The store
   exists, but no consumer has been migrated yet.
3. **Resonance by timing.** Measure whether the user writes more inside
   favored windows (`astroTiming` is now stamped on every log), and surface
   that as a second personal stat once enough v2 entries exist.
4. **Logs filter.** Let users filter or group the journal by rokuyo or moon
   phase ("show my full-moon entries").
5. **Profile timezone on the client.** The dashboard still uses the device
   clock, while Logs use `user.timeZone`. Consider showing a hint when they
   differ (for example, while travelling).
6. **Unit tests.** Turn the verification table in §2.1 into a test file for
   the lunar engine.

---

*LOT Self-Assembly Engine — automated session*
