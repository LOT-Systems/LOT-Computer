# LOT Self-Assembly Session Report
## 2026-12-19 | Astrology Widget — v2: Profile-TimeZone Personalization + Logs Resonance

**Branch:** `claude/practical-curie-dn1g0k`
**Base commit:** `9f2b88c`
**Previous astrology session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

Standing recurring instruction: keep evolving the Astrology block (today's zodiac
hour, moon phase, rokuyo). It shows ambient conditions, not a personal natal chart.
Each session should add user personalization, sync it with the other widgets, keep
it in sync with Logs entries, and push a full understanding + features breakdown `.md`.

---

## PHASE 0 — ORIENTATION (state at session start, post-v1)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure date math: `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`, `getJapaneseZodiac`, `getMoonEmoji` |
| Compute + render | `src/client/components/System.tsx` | `astrology` useMemo (15-min visible-tab tick), two render sites: compact `Block label="Astrology:"` and the "pro" cycling block (Astrology → Psychology → My Journey → Quantum) |
| QIE sync | `src/client/stores/intentionEngine.ts` | Tier 0 source `astrology`, consumed by `system` + `cosmic`. `recordAstrologySignal()` runs once/day |
| Logs sync | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astroRokuyo/MoonPhase/MoonIllumination/HourlyZodiac/WesternZodiac` onto every `Log.context` |
| Journal render | `src/client/components/Logs.tsx` | `SYS:` block prints `ASTRO: rokuyo · moonPhase` |
| Sibling | `src/client/components/QuantumSignWidget.tsx` | Has its own day-of-year "astrology patch" (separate, untouched) |

### Defects found this session

1. **Rokuyo flipped at UTC midnight, not local midnight.** `getRokuyo` diffed
   `date.getTime()` against `new Date('2000-01-01')`, which is parsed as UTC.
   For any user west of Greenwich, the "day's" rokuyo changed mid-afternoon or
   evening local time (16:00 in Los Angeles). On the server it also depended on the
   process timeZone.
2. **Server moon phase was skewed.** v1's `toWallClockDate()` trick works for
   the calendar/hour readers. But `getMoonPhase` reads the absolute instant, so feeding it
   a wall-clock-shifted Date offset the phase/illumination by the user's UTC
   offset (up to ±14h).
3. **Dashboard ignored the saved profile timeZone** (v1 pending item). It used
   device time only, so the dashboard and the journal snapshot could disagree for a
   travelling user.
4. **Logs were write-only for astrology.** Every entry has carried an astro
   snapshot since 2026-07-27, but nothing ever read it back.

---

## PHASE 1 — BUILD

### 1. Rokuyo correctness (`astrology.ts`)
`getRokuyo` now counts whole **calendar days** from the date's own wall-clock
Y/M/D (`Date.UTC(y, m, d) − Date.UTC(2000, 0, 1)`), with a negative-safe modulo
for pre-2000 dates. The rokuyo now changes at the user's local midnight. Verified
that consecutive days advance exactly one step through the 6-day cycle.

### 2. One shared reading: `getAstrologyReading(timeZone?, now?)`
New single source of truth used by **both** the dashboard and the server's log
snapshot, so they always agree for the same user and instant.
- `getWallClockDate(timeZone)`: uses `Intl.DateTimeFormat#formatToParts`, so the
  client needs no dayjs tz plugin. It returns a Date whose local readers report the
  wall clock in that timeZone. Missing or invalid zones fall back to `now`.
- Calendar/hour readers (zodiac hour, Western sign, rokuyo) run on the wall
  clock. **Moon phase runs on the real instant** (fixes defect 2).
- Returns `{ hourlyZodiac, westernZodiac, moonPhase, moonIllumination, rokuyo, auspicious, timeZone }`.

`src/server/utils/logs.ts`: `toWallClockDate` removed. `getLogContext()` now calls
`getAstrologyReading(user.timeZone)`. The Log.context field names are unchanged.

### 3. Profile-timeZone personalization (dashboard)
- `UserModel.useProfileView()` now includes `timeZone` (the user's own saved
  value, returned only to themselves via `/api/me`). `UserProfile` type gained
  `timeZone?: string | null`.
- `System.tsx` computes `astrology = getAstrologyReading(me.timeZone)`. Devices
  set to a different zone than the profile now show the same reading as the
  journal. Users with no saved zone fall back to device time, as before.
- The once-per-day QIE record now keys its date stamp on the **user-timeZone**
  calendar day. `localStorage` access is wrapped in try/catch (private
  windows / blocked storage).

### 4. Logs ↔ Astrology resonance (new personalization layer)
`getAstroLogResonance(logs, current)` reads back the astro snapshot on each of the
user's own Log entries (it skips `system_snapshot` / `settings_change`
bookkeeping) and returns:

| Field | Meaning |
|---|---|
| `sampled` | user-authored logs carrying an astro snapshot |
| `phaseCount` / `rokuyoCount` / `hourCount` | how many were written under today's moon phase / rokuyo / current zodiac hour |
| `dominantPhase` / `dominantHour` | the moon phase / zodiac hour this user writes under most |

**Dashboard:** both render sites show a second, dimmed line once ≥3 entries are
sampled:
```
Sagittarius • Ox • Butsumetsu • Waxing Gibbous (73%)
Logs: 12 under Waxing Gibbous • 5 on Butsumetsu • most under Full Moon
```
(`most under …` is hidden when it equals today's phase.) This is still not a natal
chart. It describes the user's own writing rhythm against the ambient sky.

### 5. QIE widget sync, extended
`recordAstrologySignal(..., logResonance?)` now adds to the daily
`ambient_reading` signal metadata: `logSampled`, `logPhaseCount`,
`logRokuyoCount`, `logHourCount`, `dominantLogPhase`, `dominantLogHour`, and
**`resonant`** (true when today's moon phase is the one the user logs under most,
with ≥3 samples). Any widget or pattern that depends on Tier 0 `astrology`
(`system`, `cosmic`) can now key off the user's personal rhythm, not just the raw
sky. The signature change is backward compatible (the new argument is optional).

### 6. Journal render (`Logs.tsx`)
`SYS:` block's ASTRO line now prints full detail when present:
`ASTRO: Taian · Full Moon (98%) · Horse hour`.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps   (node_modules absent in fresh container; pre-existing nanostores peer conflict)
npm run build                    -> PASS (server tsc + client esbuild)
```
Ran a standalone check of `astrology.ts`, bundled with esbuild and run under `TZ=UTC`:
- 2026-12-19T01:00Z → null/London: Ox, Butsumetsu. Los Angeles (17:00 Dec 18):
  Rooster, **Senpu** (the previous day's rokuyo, correct). Tokyo (10:00): Snake, Butsumetsu.
  The moon phase is identical across zones (Waxing Gibbous 73%), as it should be.
- Invalid zone `Bad/Zone` falls back to the instant without throwing.
- Seven consecutive local days advance the rokuyo by exactly one each:
  `Butsumetsu, Taian, Shakku, Sensho, Tomobiki, Senpu, Butsumetsu`.
- Pre-2000: 1999-12-31 → Shakku, 2000-01-01 → Sensho (negative modulo OK).
- Resonance fixture: `system_snapshot` and context-less logs excluded; counts
  and dominant phase/hour correct.

---

## PHASE 3 — FULL FEATURES BREAKDOWN (current state, post-v2)

**What it is:** an ambient "sky right now" readout on the System dashboard. It uses no
external API and no birth data.

| Feature | Since | Detail |
|---|---|---|
| Western sun sign of the day | v0 | Fixed date ranges |
| Zodiac hour (Japanese 2-hour animal) | v0 | Rat 23–01 … Pig 21–23 |
| Rokuyo (六曜) | v0, **fixed v2** | 6-day cycle, now changes at local midnight. Simplified Gregorian anchor, not the true lunisolar rokuyo (see pending) |
| Moon phase + illumination % | v0 / v1 | 8 named phases, synodic month 29.5306d, now always from the real instant |
| Freshness | v1 | 15-min recompute, paused off-tab |
| Profile-timeZone personalization | **v2** | Dashboard follows saved `user.timeZone`, falls back to device |
| Shared reading fn | **v2** | `getAstrologyReading()`, same on client + server |
| Logs snapshot | v1 | Every Log.context carries the astro reading at creation (user TZ) |
| Journal display | v1, **richer v2** | `SYS:` ASTRO line with illumination + zodiac hour |
| Logs resonance | **v2** | Counts of the user's entries under today's phase/rokuyo, plus dominant phase/hour, shown on the dashboard |
| QIE signal | v1, **extended v2** | Tier 0 `astrology` → `system`, `cosmic`. Daily `ambient_reading` with `auspicious` + resonance fields + `resonant` flag |
| Natal chart | never | Out of scope by standing instruction |

**Data flow**
```
                getAstrologyReading(tz)  ← astrology.ts (pure)
                 │                    │
   server getLogContext(user)     client System.tsx (me.timeZone)
                 │                    │
         Log.context.astro*  ──────►  getAstroLogResonance(logs)
                 │                    │
        Logs.tsx SYS: ASTRO      dashboard line 2  +  recordAstrologySignal()
                                                    │
                                     QIE Tier 0 'astrology' → system, cosmic
```

**Files changed this session**
```
src/shared/utils/astrology.ts          getRokuyo fix + getWallClockDate, getAstrologyReading, getAstroLogResonance
src/server/utils/logs.ts               uses shared reading; moon phase from real instant
src/server/models/user.ts              profile view exposes timeZone
src/shared/types/index.ts              UserProfile.timeZone
src/client/components/System.tsx       TZ-personalized reading, resonance line, signal payload, safe storage
src/client/stores/intentionEngine.ts   recordAstrologySignal resonance metadata
src/client/components/Logs.tsx         richer ASTRO line
docs/assembly/2026-12-19_…v2….md       this report
```

---

## PENDING / NEXT SESSIONS

- **True rokuyo:** the real rokuyo derives from the lunisolar (kyūreki) month and day
  (`(month + day) % 6`). The current anchor-based cycle drifts from published Japanese
  calendars at every lunar new month. A next pass could use the existing moon-phase math
  to approximate the lunar day.
- **A QIE pattern on `resonant` / `auspicious`:** still deferred to a dedicated benchmark
  session (pattern number, wiki/doctrine/Field Manual sync). The signal fields are ready.
- **`cosmic` widget consumption:** it is registered as dependent, but its render does
  not yet read the astrology signal metadata.
- **Resonance over time windows:** e.g. last 90 days only, or the share of entries
  rather than raw counts, once log volumes grow.
- `getJapaneseZodiac` and `getMoonEmoji` remain unused (the emoji conflicts with the
  terminal-text aesthetic).

---

*LOT Self-Assembly Engine — automated session*
