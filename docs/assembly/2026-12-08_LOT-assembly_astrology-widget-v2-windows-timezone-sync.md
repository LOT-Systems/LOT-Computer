# LOT Self-Assembly Session Report
## 2026-12-08 | Astrology Widget — v2 · Rokuyo Windows · TimeZone Personalization · Logs/QIE Sync

**Branch:** `claude/practical-curie-uvdndw`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted — all work sourced from repo inspection

---

## MISSION BRIEF

Standing instruction: evolve the Astrology block (today's zodiac hour, moon
phase, rokuyo — ambient conditions, **not** a personal natal chart) for user
personalization and synchronization with other widgets; keep it synchronized
with Logs entries; push a full understanding + features breakdown each session.

---

## 1. UNDERSTANDING — how the feature works (current state, v2)

The Astrology block is not its own component. It lives inside the master
dashboard `src/client/components/System.tsx`, in two render sites:

| Site | Where | Behavior |
|---|---|---|
| A — compact layout | `System.tsx` `Block label="Astrology:"` | static line |
| B — "pro" layout | `System.tsx` cycling block | Astrology → Psychology → My Journey → Quantum (click to cycle) |

Both render the same line:

```
Sagittarius • Snake • Taian • Waning Crescent (1%) • auspicious all day
 └ sign       └ hour  └ rokuyo └ moon phase + illum.  └ rokuyo window hint (v2)
```

### Data flow

```
                  src/shared/utils/astrology.ts
                  getAmbientReading(instant, timeZone)   ← single source of truth (v2)
                   │            │                    │
     client (System.tsx)   QIE bus (intentionEngine)   server (utils/logs.ts)
     me.timeZone → reading  recordAstrologySignal()    getLogContext(user)
     render sites A + B     source 'astrology', Tier 0  user.timeZone → reading
     15-min tick, off-tab   → system, cosmic deps        → Log.context JSONB
     paused                 getLatestAstrologyReading()  → Logs.tsx SYS: ASTRO/WIN
```

### Files

| File | Role |
|---|---|
| `src/shared/utils/astrology.ts` | Pure isomorphic math: `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`, **v2:** `getRokuyoWindow`, `toZonedWallClock`, `getAmbientReading`, `AmbientReading` type |
| `src/client/components/System.tsx` | Computes the reading (profile timeZone), renders it, pushes it to the QIE |
| `src/client/stores/intentionEngine.ts` | `'astrology'` signal source, Tier 0 dep-map entry, `recordAstrologySignal`, **v2:** `getLatestAstrologyReading` |
| `src/server/utils/logs.ts` | `getLogContext(user)` — snapshots the reading onto every new Log (~17 call sites in `api.ts`) |
| `src/shared/types/index.ts` | `LogContext.astro*` fields |
| `src/client/components/Logs.tsx` | Renders `ASTRO:` / `WIN:` lines in the `SYS:` (system_snapshot) entry |
| `src/client/components/About.tsx` | User-facing docs for the widget |

---

## 2. WHAT CHANGED THIS SESSION

### 2.1 Bug fixes

1. **Moon phase skew in Logs** — v1 fed the timeZone-shifted wall-clock
   `Date` into `getMoonPhase`, which uses absolute time. The log snapshot's
   moon phase/illumination was off by the user's UTC offset (up to ±14 h).
   v2 computes the moon from the real instant; only calendar parts use
   wall-clock time.
2. **Rokuyo off-by-one east of UTC** — `getRokuyo` diffed `getTime()` against
   a UTC-midnight anchor (`new Date('2000-01-01')`). On devices/zones east of
   UTC, local midnight is the previous UTC day, so the same calendar date
   produced a different rokuyo than in the Americas/Europe. v2 counts whole
   calendar days from the date's own Y/M/D (`Date.UTC` diff). Also made the
   modulo positive for pre-2000 dates. *Effect:* users east of UTC will see
   the rokuyo shift by one day to the consistent value.
3. **About page accuracy** — Tomobiki ("midday fortune") and Shakku
   ("morning and evening safe, noon risky") described the opposite of the
   traditional windows. Corrected to match the code.

### 2.2 Personalization

- **Profile timeZone on the dashboard.** The block now resolves the reading
  in `me.timeZone` (falls back to device-local when unset/invalid) — closing
  v1's pending item. Dashboard and journal now use the same zone, so what the
  user sees is exactly what gets stamped on their Logs.
- **Rokuyo time-of-day window.** New `getRokuyoWindow(rokuyo, hour)` turns
  the daily label into a "right now" reading:

  | Rokuyo | Window logic | Hints |
  |---|---|---|
  | Sensho | < 14:00 favorable, after neutral | morning favored / afternoon quieter |
  | Tomobiki | 11–13 caution, otherwise favorable | midday pause / shared plans favored |
  | Senpu | < 14:00 caution, after favorable | morning slower / afternoon favored |
  | Butsumetsu | all day caution | rest & reset |
  | Taian | all day favorable | auspicious all day |
  | Shakku | 11–13 favorable, otherwise caution | noon window open / proceed gently |

  Hints are deliberately soft, non-predictive phrasing (calendar context,
  not fortunes — consistent with the About page's stance).
- `toZonedWallClock` uses `Intl.DateTimeFormat` only — no dayjs tz plugin on
  the client needed.

### 2.3 Widget synchronization (QIE)

- `recordAstrologySignal` gains optional `window` + `timeZone` args; metadata
  now carries `window`, `windowHint`, `timeZone`, `hour` (old 5-arg calls
  remain valid).
- Recording cadence: v1 recorded once per device day. v2 records once per
  **wall-clock day × window quality** (stamp `YYYY-MM-DD|quality` in
  `localStorage`, try/catch-guarded) — so a Senpu day emits a second signal
  when it turns favorable at 14:00. At most ~3 signals/day.
- New `getLatestAstrologyReading()` — read-only accessor so other widgets
  (cosmic, system, future planner nudges) consume the same reading the block
  shows rather than recomputing it.

### 2.4 Logs synchronization

- `LogContext` gains `astroWindow` (`favorable|neutral|caution`) and
  `astroWindowHint`.
- Journal `SYS:` entry now renders:
  ```
  ASTRO: Taian · Snake hour · Waning Crescent 1%
  WIN: auspicious all day
  ```
  (v1 showed only `ASTRO: rokuyo · moonPhase`.) Older logs without the new
  fields render as before — every line is conditional.

---

## 3. VERIFICATION

```
npm install --legacy-peer-deps   (node_modules absent in fresh container)
npm run build                    PASS  (client esbuild + server tsc)
```

Isomorphism check (scratch script, run under host TZ = UTC, Asia/Tokyo,
America/New_York, Pacific/Kiritimati): readings for an explicit timeZone are
**byte-identical across all host zones** — server-process and device zone no
longer leak into the result. Sample, instant `2026-12-08T18:30Z`:

| timeZone | hour | rokuyo | window | dateKey |
|---|---|---|---|---|
| America/Los_Angeles | Snake | Taian | favorable · auspicious all day | 2026-12-08 |
| Europe/London | Rooster | Taian | favorable | 2026-12-08 |
| Asia/Tokyo | Tiger | Shakku | caution · proceed gently | 2026-12-09 |
| Bad/Zone (invalid) | falls back to host-local, `timeZone: null` | | | |

Anchor check: `2000-01-01 → Sensho`, `1999-12-31 → Shakku` (positive modulo).

No test suite covers this module; no new tests were added (repo has no unit
test harness wired into `npm run build`).

---

## 4. FEATURES BREAKDOWN (post-session)

- **Inputs:** zodiac hour (12 × 2 h), Western sign, rokuyo (6-day cycle),
  moon phase + illumination, **rokuyo window (v2)**. Pure date math, no API,
  no personal birth data.
- **Personalization:** profile timeZone on client **and** server (v2);
  device-local fallback.
- **Freshness:** 15-min recompute while tab visible; recomputes immediately
  when profile timeZone changes.
- **QIE sync:** Tier 0 `astrology` source → `system`, `cosmic`; signals on
  day change and window flip; `auspicious` flag; `getLatestAstrologyReading()`.
- **Logs sync:** every new Log carries rokuyo, hour, sign, moon + %, window +
  hint, in the user's zone; journal shows `ASTRO:` + `WIN:`.
- **Out of scope by design:** natal chart (birth date/time/place, sun/moon/
  rising).

---

## 5. PENDING / NEXT SESSION CANDIDATES

1. **Accurate rokuyo.** The current 6-day modular cycle is a simplification;
   real rokuyo = (lunisolar month + lunar day) mod 6 and resets at each lunar
   month. Needs a Japanese lunisolar (旧暦) table/algorithm — the biggest
   remaining correctness gap.
2. **Window-boundary latency.** The 15-min tick means a window flip
   (11:00/13:00/14:00) can surface up to 15 min late. Could schedule a
   one-shot timeout to the next boundary instead.
3. **QIE pattern** reacting to `astrology.window === 'favorable'` together
   with `goals`/`intentions`/`planner` (gentle "favorable window" nudge) —
   still deferred to a dedicated benchmark pass (pattern number, wiki,
   doctrine, Field Manual sync).
4. **Logs filtering/aggregation** — e.g. mood or note counts by moon phase or
   rokuyo window over time, now that every log carries the fields.
5. `getJapaneseZodiac` and `getMoonEmoji` remain unused.

---

## 6. DEPLOY

```
src/shared/utils/astrology.ts          MODIFIED  (+ window, zoned wall clock, ambient reading; rokuyo day fix)
src/server/utils/logs.ts               MODIFIED  (shared reading, moon fix, window fields)
src/shared/types/index.ts              MODIFIED  (LogContext.astroWindow/astroWindowHint)
src/client/components/System.tsx       MODIFIED  (profile tz, window hint, window-aware QIE cadence)
src/client/stores/intentionEngine.ts   MODIFIED  (signal metadata, getLatestAstrologyReading)
src/client/components/Logs.tsx         MODIFIED  (ASTRO + WIN lines)
src/client/components/About.tsx        MODIFIED  (rokuyo descriptions corrected, window/tz note)
docs/assembly/2026-12-08_LOT-assembly_astrology-widget-v2-windows-timezone-sync.md  ADDED
```

*LOT Self-Assembly Engine — automated session*
