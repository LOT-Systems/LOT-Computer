# LOT Self-Assembly Session Report
## 2026-12-10 | Astrology Widget v2 — TimeZone Personalization · Logs Resonance · Rokuyo Guidance

**Branch:** `claude/practical-curie-b0y98v`
**Base commit:** `9f2b88c`
**Previous astrology session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted. All work comes from inspecting the repo.

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (today's zodiac hour,
moon phase, rokuyo; ambient conditions, not a personal natal chart). The goals
are user personalization, sync with other widgets and sync with Logs entries.
Each session also pushes a full .md breakdown of how the feature works and what
it does.

---

## PHASE 0 — UNDERSTANDING (state at session start = end of v1)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure isomorphic date math: hourly zodiac, Western sign, rokuyo, moon phase + illumination, Japanese year animal, moon emoji |
| Compute site | `src/client/components/System.tsx` | `astrology` useMemo, re-ticked every 15 min while the tab is visible |
| Render sites | `System.tsx` | (A) compact `Block label="Astrology:"`; (B) cycling block Astrology → Psychology → My Journey → Biofield |
| QIE bus | `src/client/stores/intentionEngine.ts` | `astrology` = Tier 0 source; `system` and `cosmic` depend on it; `recordAstrologySignal()` emits one `ambient_reading` per day |
| Logs (write) | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astroRokuyo / astroMoonPhase / astroMoonIllumination / astroHourlyZodiac / astroWesternZodiac` into every log's `context` JSONB using the user's saved timeZone |
| Logs (read) | `src/client/components/Logs.tsx` | `SYS:` block shows `ASTRO: {rokuyo} · {moonPhase}` |

### Defects found this session

1. **Rokuyo day-boundary bug.** `getRokuyo` diffed raw timestamps against
   `new Date('2000-01-01')`, which is **UTC** midnight. In any negative-offset
   timeZone (all of the Americas), the evening of day N already showed day
   N+1's rokuyo. Example: 10 Dec 2026, 20:00 in Los Angeles showed
   *Tomobiki* when it should show *Sensho*.
2. **Negative modulo.** For dates before the epoch anchor, `getRokuyo`,
   `getJapaneseZodiac` and `getMoonPhase` all used JS `%`. That gives a negative
   index, so the result is `undefined` or a negative phase.
3. **Dashboard vs Logs disagreed.** v1 left this open. Logs were stamped in
   the user's **saved** timeZone, but the dashboard read **device** time. A
   user travelling, or on a device set to another zone, saw one rokuyo on the
   dashboard and a different one on the log they had just written.
4. **Server moon phase from the wall-clock Date.** v1 computed the moon phase
   from a Date rebuilt from local wall-clock fields. Its instant is shifted by
   the UTC offset, so the phase near a boundary could be wrong by up to ~14h.
   Moon phase depends on the instant, not the wall clock.
5. **The daily QIE signal keyed on device-local `dayjs()`**, not on the
   reading's own date. After a timeZone change it could skip a day or record a
   day twice.

---

## PHASE 1 — BUILD

### 1. Shared math: fixes + v2 API (`src/shared/utils/astrology.ts`)

- `getRokuyo` now counts whole **calendar days** from the date's own local
  Y/M/D (`Date.UTC(y, m, d)`). There is no timestamp/UTC skew any more.
- New `mod()` helper (always positive) is used by `getRokuyo`,
  `getJapaneseZodiac` and `getMoonPhase`.
- **`toZonedWallClock(date, timeZone)`**: Intl-only conversion to
  wall-clock time. It works on the client, where the dayjs `tz` plugin is not
  loaded, and on the server. A null or invalid zone falls back safely to
  device time.
- **`ROKUYO_GUIDANCE` / `getRokuyoGuidance()` / `isRokuyoWindowOpen()`**:
  the traditional meaning of each day, turned into an action hint and a
  favourable window:

  | Rokuyo | Hint | Window |
  |---|---|---|
  | Sensho 先勝 | Act early | before 12:00 |
  | Tomobiki 友引 | Share with others | all day |
  | Senpu 先負 | Act after noon | from 12:00 |
  | Butsumetsu 仏滅 | Rest and close loops | (closed) |
  | Taian 大安 | Begin something | all day |
  | Shakku 赤口 | Act at midday | 11:00–13:00 |

- **`getAstrologyReading(date, timeZone)`**: one entry point that returns
  the full `AstrologyReading`: `hourlyZodiac, westernZodiac, moonPhase,
  moonIllumination, moonEmoji, rokuyo, guidance, windowOpen, timeZone,
  dateKey`. Moon phase comes from the true instant. Everything else comes from
  the zone's wall clock.
- **`getAstrologyResonance(logs, reading)`**: the personalization layer.
  It scans the user's own Logs for `context.astro*` stamps and returns:
  `stampedCount`, `samePhaseCount`, `sameRokuyoCount`, `peakPhase`,
  `peakRokuyo` (null until at least 3 stamped logs exist) and `inPeakPhase`.
  It answers "which ambient conditions do *I* actually write under?" from
  behaviour, with no birth data.

### 2. Personalization: dashboard follows the saved timeZone (`System.tsx`)

`astrology = getAstrologyReading(new Date(), me?.timeZone)` uses the saved
zone and falls back to device time. The dashboard and the `ASTRO:` line on
Logs now always agree. The 15-minute visible-tab re-tick from v1 is kept.

### 3. Logs sync, both directions

- **Write (server):** `getLogContext()` now calls `getAstrologyReading(new
  Date(), user.timeZone)`. The ad-hoc `toWallClockDate` helper is gone. The
  same function is used on client and server, so the two can no longer drift.
- **Read (journal):** the `SYS:` entry now shows
  `ASTRO: Sensho · New Moon (3%) · Dog hour`. Before, it showed only rokuyo
  and phase.
- **Read (dashboard):** a new second line in the Astrology block,
  `AstrologyPersonalLine`, shows today's rokuyo hint and one of:
  - `Your peak phase`, when today's moon phase is the one this user logs
    under most, or
  - `N logs under this moon`, the count of past entries under the same phase.

  The line is dimmed (`opacity-60`) when the rokuyo's window is closed, for
  example Sensho after noon. It appears in both the compact layout and the
  cycling layout.

### 4. Widget synchronization (QIE, `intentionEngine.ts`)

`recordAstrologySignal(reading, resonance?)` now takes the reading object and
the optional resonance. The `ambient_reading` signal metadata now carries:

```
rokuyo, moonPhase, moonIllumination, hourlyZodiac, westernZodiac,
guidance, windowOpen, timeZone, dateKey,
auspicious (Taian), inauspicious (Butsumetsu),
logResonance { stampedCount, samePhaseCount, sameRokuyoCount,
               peakPhase, peakRokuyo, inPeakPhase }
```

Downstream widgets (`cosmic` and `system` through `WIDGET_DEPENDENCY_MAP`) can
now tell "it's a full moon" apart from "it's the full moon *this user* tends
to write under". `inauspicious` is the counterpart to v1's `auspicious`,
ready for a rest/close-loops pattern.

The once-per-day guard now keys on `reading.dateKey`, the date in the
reading's own timeZone. Its `localStorage` access is wrapped in try/catch, so
blocked storage still records the signal instead of throwing.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps   -> OK (node_modules absent in fresh container)
npm run build                    -> PASS (client esbuild + server tsc)
```

The only build warning is a duplicate object key `elixir_found` in
`src/client/utils/badges.ts:4825`. It existed before this session and is
unrelated, so it is left for a badge-engine pass.

Spot-check (`TZ=UTC npx tsx`, instant `2026-12-11T04:00Z`):

| Zone | dateKey | Rokuyo | Hour | Window |
|---|---|---|---|---|
| America/Los_Angeles | 2026-12-10 | Sensho | Dog | closed (after noon) |
| Asia/Tokyo | 2026-12-11 | Tomobiki | Goat | open |
| `Bad/Zone` (invalid) | falls back to device | — | — | — |

`getRokuyo(1999-12-31)` gives `Shakku` (was `undefined`). In the resonance
fixture (3 stamped + 1 unstamped log), the peak phase is detected correctly
and `inPeakPhase=true`.

---

## PHASE 3 — FULL FEATURES BREAKDOWN (Astrology block, post-v2)

**What it is:** an ambient reading of *today, here, now*. It is not a natal
chart, and no birth data is read or stored anywhere.

| Feature | Source | Since |
|---|---|---|
| Western sun sign of the day | `getWesternZodiac` | v0 |
| Japanese zodiac hour (2h animals) | `getHourlyZodiac` | v0 |
| Rokuyo six-day cycle | `getRokuyo` (calendar-day correct, negative-safe) | v0, fixed v2 |
| Moon phase + illumination % | `getMoonPhase` (instant-based) | v0, % surfaced v1 |
| Stays fresh in an open tab (15 min, visible only) | `System.tsx` tick | v1 |
| Uses the user's **saved timeZone** on the dashboard | `toZonedWallClock` + `me.timeZone` | **v2** |
| Rokuyo action hint + favourable-window dimming | `ROKUYO_GUIDANCE`, `isRokuyoWindowOpen` | **v2** |
| Personal resonance from Logs (peak phase, count under this moon) | `getAstrologyResonance` | **v2** |
| Every Log stamped with the ambient reading | `getLogContext` | v1, unified v2 |
| Journal `ASTRO:` line with illumination + zodiac hour | `Logs.tsx` | v1, extended v2 |
| QIE Tier 0 signal, once per local day | `recordAstrologySignal` | v1 |
| Signal carries guidance, window, timeZone, auspicious/inauspicious, log resonance | `recordAstrologySignal` | **v2** |
| Dependency graph: `system`, `cosmic` ← `astrology` | `WIDGET_DEPENDENCY_MAP` | v1 |

**Data flow:**

```
          getAstrologyReading(now, user.timeZone)   [shared, pure]
                 │                         │
   server: getLogContext ──► Log.context.astro*  ──► Logs.tsx  ASTRO: line
                                     │
   client: System.tsx ◄── useLogs ───┘
      ├─ getAstrologyResonance(logs, reading)
      ├─ Astrology block line 1: sign • hour • rokuyo • phase (%)
      ├─ Astrology block line 2: guidance • resonance   (dimmed off-window)
      └─ recordAstrologySignal(reading, resonance) ─► QIE ─► cosmic, system
```

**Known limitations:**

- Rokuyo is still the simplified continuous six-day cycle. True rokuyo
  resets on each lunisolar (kyūreki) month and depends on the old-calendar
  month and day. A faithful version needs a lunisolar table or a new-moon
  solver. Candidate for v3.
- Resonance only counts logs written after 2026-07-27, when v1 started
  stamping. Older logs have no `astro*` context and are ignored, not
  back-filled.
- The daily QIE signal may fire before `useLogs` resolves on first mount, so
  that day's `logResonance` can show zero counts. The display line updates
  live either way.
- The moon-phase model is a mean synodic month. Near a phase boundary the
  name can be off by a few hours.

---

## PHASE 4 — DEPLOY

```
Branch: claude/practical-curie-b0y98v
  src/shared/utils/astrology.ts          MODIFIED  (fixes + v2 API)
  src/server/utils/logs.ts               MODIFIED  (unified reading)
  src/client/components/System.tsx       MODIFIED  (tz, resonance line, signal)
  src/client/components/Logs.tsx         MODIFIED  (richer ASTRO line)
  src/client/stores/intentionEngine.ts   MODIFIED  (signal v2 metadata)
  docs/assembly/2026-12-10_LOT-assembly_astrology-widget-v2.md  ADDED
```

---

## PENDING / NEXT SESSION (v3 candidates)

1. **Lunisolar-accurate rokuyo.** Compute the kyūreki month/day from new-moon
   instants, then `(month + day) % 6`.
2. **A QIE pattern that consumes the signal.** For example, on Taian with an
   open window plus an active intention, nudge "begin". On Butsumetsu, bias
   toward close-loops / self-care widgets. This needs the full self-assembly
   treatment (pattern number, wiki, Field Manual).
3. **Tap-to-expand on the Astrology block.** Show the resonance table: logs
   by moon phase and by rokuyo, from `getAstrologyResonance`.
4. **Moon emoji.** `moonEmoji` is now in the reading. It could go in the
   compact block if it fits the LOT terminal aesthetic (design call).
5. Fix the unrelated `elixir_found` duplicate key in `badges.ts`.

---

*LOT Self-Assembly Engine — automated session*
