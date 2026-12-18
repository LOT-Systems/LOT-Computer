# LOT Self-Assembly Session Report
## 2026-12-18 | Astrology Widget — True Lunisolar Rokuyo · Time-Zone Personalization · Logs Rhythm | v2

**Branch:** `claude/practical-curie-4fbfgo`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / scheduled (recurring routine "The Astrology Widget")

---

## 1. WHAT THE ASTROLOGY BLOCK IS

An ambient-conditions readout on the System dashboard. It shows the sky and
calendar right now, not a personal natal chart:

| Field | Meaning | Source |
|---|---|---|
| Western zodiac | Sun sign for today's date | civil date in user's zone |
| Zodiac hour (十二時辰) | One of 12 animals, each rules 2 hours (Rat 23–01 … Pig 21–23) | wall-clock hour in user's zone |
| Rokuyo (六曜) | Japanese 6-day auspice cycle: Sensho, Tomobiki, Senpu, Butsumetsu, Taian, Shakku | **lunisolar date** (new this session) |
| Moon phase + illumination | 8 named phases + % lit | true astronomical new moons (new this session) |

It is rendered in two places in `src/client/components/System.tsx`: the
compact layout (static `Astrology:` block) and the pro layout (block that
cycles Astrology → Psychology → My Journey → Biofield when you click the label).
Both now share one `astrologyContent` element.

---

## 2. WHAT CHANGED THIS SESSION

### 2.1 Rokuyo was wrong: now it follows the real calendar
**Bug:** `getRokuyo` counted a flat 6-day cycle from 2000-01-01. Real rokuyo is
`(lunar month + lunar day) % 6` on the Japanese lunisolar calendar (旧暦), so it
**resets at every new moon**. The old code went out of step with printed
Japanese calendars at every month boundary, so it was wrong on most days.

**Fix:** `src/shared/utils/astrology.ts` now has a small astronomy core with no
dependencies:
- `trueNewMoonJD(k)`: Meeus ch.49 true new moon with 25 periodic terms (accurate to about a minute), ΔT applied.
- `solarLongitude(jd)`: Meeus ch.25 apparent solar longitude, used to find the principal solar terms (中気).
- `getLunarDate(y, m, d)`: Tenpō-rule lunisolar date, evaluated in JST. Month number comes from the principal term inside the lunation (冬至 270° → month 11). A lunation with no principal term is a **leap month** (`isLeapMonth`).
- `getRokuyoForCivilDate(y, m, d)`: memoized, bounded cache.
- `getRokuyo(date)` keeps its old signature, so existing callers still work.

Checked against published calendars: lunar new years 2023-01-22, 2025-01-29 and
2026-02-17 (all Sensho); leap months 閏2月 2023-03-22 and 閏6月 2025-07-25; 7月
2025-08-23; 2024-01-01 = 11/20 Shakku.

### 2.2 Moon phase: true lunation, and a timezone skew bug fixed
- `getMoonPhase` measures moon age between the real new moons on either side
  of the instant. Before, it used a mean 29.53-day cycle from a single 2000
  epoch, which could be off by up to about 14h. Phase windows scale with the
  actual lunation length.
- **Bug (server Logs):** `getLogContext` passed a Date shifted to wall-clock
  time into `getMoonPhase`, which moved the moon instant by the user's UTC
  offset (up to ±14h). Moon phase now always uses the real instant.
- Checked: 2024-04-08 eclipse = New Moon, 2024-04-23 = Full Moon at 100%.

### 2.3 Personalization: the dashboard uses the user's saved time zone
New `getAstrologyReading(instant, timeZone)` uses `Intl.DateTimeFormat`, so it
works the same in the browser and on the server. An invalid zone falls back
to local time. The dashboard now passes `me.timeZone`, which closes the v1
follow-up "client still uses device time". **The dashboard and the Logs
snapshot now call the same function with the same zone, so they always agree.**

The reading also returns:
- `rokuyoGuidance`: a one-line practical reading (e.g. Taian: "Auspicious all day — begin things")
- `lunarMonth` / `lunarDay` / `isLeapMonth`
- `moonAge` (days since new moon)
- `daysUntilTaian`: next auspicious day within 6 days
- `daysUntilFullMoon`

### 2.4 Logs sync: "Your rhythm"
New `summarizeAstroRhythm(logs)` works out which **zodiac hour, moon phase and
rokuyo the user actually writes under**. This personalizes from behaviour,
without any birth data.
- Uses the astro snapshot stored on `log.context` (entries since 2026-07-27).
- **Back-fills older entries** from `createdAt` plus the log's saved
  `context.timeZone`, so the whole journal history counts, not just new entries.
- Needs at least 5 entries and looks at no more than 500. 500 back-filled logs take about 8ms.

The dashboard block now has three lines:
```
Sagittarius • Snake • Tomobiki • Waxing Gibbous (66%)
Shared plans go well, noon is neutral • Taian in 3d
Your rhythm: Horse hour • Waxing Crescent • in rhythm now
```
(The third line says "in rhythm now" when the current zodiac hour matches
your peak hour. Otherwise it shows "N logs on <today's rokuyo>".)

Each Logs `SYS:` entry now shows `ASTRO: Tomobiki · Waxing Gibbous 66% · Snake hour`.
New `LogContext.astroLunarDate` (e.g. `11/10`, or `L6/1` for a leap month) is
stored on every new entry. No migration is needed because `context` is JSONB.

### 2.5 QIE widget sync
`recordAstrologySignal(...)` (`src/client/stores/intentionEngine.ts`) takes a
new optional `extras` argument, so other widgets now get:
`lunarDate`, `daysUntilTaian`, `daysUntilFullMoon`, `rhythmPeakHour`,
`rhythmPeakMoonPhase`, `rhythmSampleSize`, plus the new flags `cautious`
(Butsumetsu/Shakku) and `phaseAligned` (the user's usual writing phase is
today's phase), alongside the existing `auspicious`. It is still emitted once
per calendar day. The localStorage guard is now wrapped in try/catch, so it
works in private mode.

---

## 3. FILES

| File | Change |
|---|---|
| `src/shared/utils/astrology.ts` | Astronomy core, lunisolar calendar, true rokuyo/moon, `getAstrologyReading`, `getWallClock`, `summarizeAstroRhythm`, `ROKUYO_GUIDANCE` |
| `src/client/components/System.tsx` | Zone-aware reading, rhythm, shared 3-line `astrologyContent`, richer QIE signal |
| `src/server/utils/logs.ts` | Uses `getAstrologyReading(new Date(), user.timeZone)`; wall-clock hack removed; adds `astroLunarDate` |
| `src/shared/types/index.ts` | `LogContext.astroLunarDate` |
| `src/client/components/Logs.tsx` | SYS: ASTRO line adds illumination and zodiac hour |
| `src/client/stores/intentionEngine.ts` | `recordAstrologySignal` extras + `cautious`/`phaseAligned` |
| `scripts/tests/test-astrology.ts` + `npm run test:astrology` | 16 regression checks |

---

## 4. VERIFICATION

```
npm run test:astrology  → ALL PASS (16/16)
npm run build           → PASS (client esbuild + server tsc)
```
`tsc -p tsconfig.json` (client, which isn't part of the build) still reports
errors that were there before this session (Logs.tsx L99/L3786,
intentionEngine union casts, System.tsx `weather.humidity`). None of them
come from this session's changes.

Today's reading (2026-12-18 01:00 UTC): Tokyo = 旧暦 11/10 **Tomobiki**,
Snake hour, Waxing Gibbous 66%, Taian in 3 days, Full Moon in 6 days.
Los Angeles (still Dec 17) = 11/9 Sensho, Rooster hour.

---

## 5. FEATURE INVENTORY (cumulative, v1 → v2)

- [x] Western zodiac, zodiac hour, rokuyo, moon phase + illumination
- [x] Recomputes every 15 min, paused while the tab is hidden (v1)
- [x] QIE Tier 0 `astrology` source; `system` + `cosmic` depend on it (v1)
- [x] Astro snapshot stored on every new Log (v1); lunar date added (v2)
- [x] **True lunisolar rokuyo with leap months** (v2)
- [x] **Moon phase from true new moons; server UTC-offset skew fixed** (v2)
- [x] **Dashboard uses the user's saved time zone; one shared function with the server** (v2)
- [x] **Daily guidance line + Taian / Full Moon countdown** (v2)
- [x] **"Your rhythm" from Logs, back-filling older entries** (v2)
- [x] **Richer QIE signal: rhythm, look-ahead, `cautious`, `phaseAligned`** (v2)
- [x] **Regression test script** (v2)
- [ ] Never: personal natal chart (by design, the block stays ambient)

## 6. NEXT SESSION CANDIDATES

1. QIE pattern reacting to `auspicious` / `phaseAligned` together with
   `goals`/`intentions`, e.g. suggesting the user start a pending goal on
   Taian. This needs a pattern number, so it belongs in a benchmark pass.
2. Let `CosmicUpdateWidget` (which already depends on `astrology` in the
   graph) read the shared `getAstrologyReading` so its tone follows the moon/rokuyo.
3. Logs filter or search by rokuyo or moon phase ("show entries written on
   Full Moons"), using the snapshot plus back-fill helper.
4. Show the lunar date (`11/10`) in the block's hover/expanded state.
5. Edge case: the 2033 旧暦 problem (two principal terms in one lunation) is
   not handled specially, which matters only for 2033–2034.

---
*LOT Self-Assembly Engine — automated session*
