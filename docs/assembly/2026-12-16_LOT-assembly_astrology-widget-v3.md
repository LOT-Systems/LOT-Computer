# LOT Self-Assembly Session Report
## 2026-12-16 | Astrology Widget v3: Rokuyo Forecast · Lunar Echo · QIE Patterns

**Branch:** `claude/practical-curie-0gc8d1`
**Base:** `9f2b88c` (master) + merged v2 branch `claude/practical-curie-sy4fca` (`bb8376a`)
**Previous passes:** v1 `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` · v2 `docs/assembly/2026-12-15_LOT-assembly_astrology-widget-v2.md`
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

The standing instruction has three parts:

- Keep evolving the Astrology block: today's zodiac hour, moon phase and rokuyo. These are **ambient conditions, not a personal natal chart**.
- Personalize it for the user and keep it in sync with other widgets and with Logs entries.
- Push a full understanding and features breakdown each session.

### Continuity note (important)

Each scheduled run gets a fresh branch from `master`. **Earlier v2 runs were never merged**, so about 20 branches each rebuilt "v2" from scratch. You can list them with `git log --all --grep=astrolog`. This session **merged yesterday's v2 branch (`practical-curie-sy4fca`) first** and built v3 on top of it. Because of that merge, this branch holds v2 and v3 together.
**Recommended:** merge this branch to `master` so the next run starts from v3 and doesn't repeat v2 again.

---

## PART 1: UNDERSTANDING (full system map, post-v3)

The Astrology block is not a standalone component. It is inlined in the master dashboard, `src/client/components/System.tsx`, and fed by one shared, pure, isomorphic module.

| Layer | Location | Role |
|---|---|---|
| Math (legacy) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`; `getJapaneseZodiac` and `getMoonEmoji` are unused |
| Math (v2) | same file | `getWallClock`, `getRokuyoForCalendarDate`, `getRokuyoWindow`, `getAmbientReading`, `getAstroLogAffinity` |
| Math (**v3**) | same file, last section | `getDaysUntilRokuyo`, `getRokuyoForecast`, `getLunarEcho` |
| Dashboard compute | `System.tsx`: `astrology` useMemo | `getAmbientReading(now, me.timeZone)`, recomputed every 15 min while the tab is visible |
| Dashboard personalization | `System.tsx`: `astroAffinity`, `astroPersonalLine`, **`lunarEcho`, `astroEchoLine`** | Read the user's own Logs back |
| Render site A | compact layout, `Block label="Astrology:"` | Line 1 reading · Line 2 window + affinity + forecast · **Line 3 Logs echo** |
| Render site B | "pro" layout, cycling Astrology → Psychology → My Journey → Biofield | Same three lines on the Astrology face |
| Signal bus (QIE) | `src/client/stores/intentionEngine.ts` | Tier 0 source `astrology`. `recordAstrologySignal` sends `ambient_reading` once per dayKey, **only after Logs load**. **New:** `getLatestAstrologyReading()` getter and **2 authored patterns** |
| Logs write | `src/server/utils/logs.ts`: `getLogContext(user)` | Writes an `astro*` snapshot onto every log's `context` JSONB |
| Logs type | `src/shared/types/index.ts`: `LogContext` | `astroRokuyo`, `astroRokuyoWindow`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac`, `astroDayKey` |
| Logs read | `src/client/components/Logs.tsx`: `SYS:` block | `ASTRO:` line, **plus `· echo` when the entry shares today's moon phase** |
| Tests | `scripts/tests/test-astrology.ts` (`npm run test:astrology`) | 16 pure-function checks |

### Data flow (v3)

```
                ┌──────────────── shared/utils/astrology.ts ─────────────────┐
                │ getAmbientReading · getAstroLogAffinity                     │
                │ getDaysUntilRokuyo · getRokuyoForecast · getLunarEcho (v3)  │
                └───────┬─────────────────────────────────────┬──────────────┘
                        │                                     │
  client: System.tsx ◄──┘                                     └──► server: getLogContext(user)
   (me.timeZone)                                                     │  stamps astro* on every Log
    │  ├─ affinity  ("your day" / "you log most on X")                ▼
    │  ├─ forecast  ("next Taian in 4d")                       Log.context.astro*
    │  ├─ echo      ("Logs: 2 entries today • last Waxing           │
    │  │             Crescent logged Nov 17")  ◄── useLogs() ◄──────┤
    │  └─ recordAstrologySignal (after logs load, once/dayKey)      │
    │         └─► QIE Tier 0 'astrology' ──► system, cosmic         │
    │                ├─ getLatestAstrologyReading() (any widget)    │
    │                └─ P-ASTRO patterns → intentions / selfcare    │
    └──────────────────────────────────────── Logs.tsx ASTRO: … · echo
```

---

## PART 2: WHAT CHANGED THIS SESSION (v3)

### 1. Rokuyo forecast (personalization)

- `getDaysUntilRokuyo(dayKey, target)` returns 0–5, or null for a bad key or an unknown name.
- `getRokuyoForecast(dayKey, n)` returns the next n days, and handles month and year boundaries.
- The dashboard's second line now ends with the forecast whenever today isn't the user's *own* most-logged rokuyo. For new users without enough logs, it uses Taian instead. Examples: `next Taian in 4d`, `next Sensho tomorrow`.

### 2. Lunar Echo (Logs → Astrology sync)

`getLunarEcho(logs, reading)` reads the `astro*` stamps and returns four values:

- `phaseCount`: earlier entries logged under the current moon phase
- `lastPhaseDayKey`: the most recent earlier day under this moon phase
- `todayCount`: entries already logged today
- `todayFavoredCount`: how many of today's entries fell in a favored window

The new dimmed third line reads, for example: `Logs: 2 entries today (1 favored) • last Waxing Crescent logged Nov 17`. The line is hidden when there's nothing to say. Logs older than v2 have no `astroDayKey`, so they still count toward `phaseCount` but can't be dated.

### 3. Astrology → Logs marker

Logs entries now show a small `· echo` at the end of their `ASTRO:` line when they were written under the same moon phase as today (today's entries excluded). Logs.tsx computes the reading with the same profile timeZone, so it matches the dashboard.

### 4. QIE signal deferred until Logs load (v2 known limit fixed)

The daily `ambient_reading` signal now waits for `useLogs().isFetched`. Before this, the once-a-day signal could fire first with `personalRokuyo: null`. The signal metadata also gained three fields: `daysToPersonalRokuyo`, `lunarEchoCount` and `lastPhaseDayKey`.

### 5. Widget synchronization: getter + authored patterns (v2 open item)

- `getLatestAstrologyReading()` lets any widget read the day's reading straight from the bus.
- There are two new patterns in `analyzeIntentions()`. Each one recomputes the rokuyo window for the **current hour**, because the signal is stored only once a day and its window can be out of date.
  - `astro-personal-favored-window`: the window is favored, today is the user's own most-logged rokuyo, and an intention is set. It suggests `intentions`, passive, confidence 0.55.
  - `astro-caution-rest`: the window is caution and a low mood was recorded in the last 24h. It suggests `selfcare`, passive, confidence 0.5.
- Both patterns are passive and low-confidence on purpose. They are gentle nudges and never override stronger signals.

---

## PART 3: FEATURES BREAKDOWN (current state)

| # | Feature | Since | Where it shows |
|---|---|---|---|
| F1 | Western zodiac (season) | original | Line 1 |
| F2 | Hourly zodiac (2-hour animal), timeZone-aware | orig → v2 | Line 1, Logs |
| F3 | Rokuyo (6-day cycle), calendar-correct | orig → v2 fix | Line 1, Logs |
| F4 | Moon phase + illumination %, true instant | v1 → v2 | Line 1, Logs |
| F5 | 15-min recompute, paused when the tab is hidden | v1 | — |
| F6 | Rokuyo time window + hint | v2 | Line 2, Logs, QIE |
| F7 | Readings anchored to the profile timeZone | v2 | Whole block + Logs.tsx |
| F8 | Personal rokuyo affinity from Logs | v2 | Line 2, QIE |
| F9 | QIE Tier 0 `astrology` signal, once per dayKey | v1 → v2 → **v3 (deferred, enriched)** | Bus |
| F10 | Astro snapshot on every log entry | v1 → v2 | `Log.context` |
| F11 | Pure-function test suite | v2 → **v3 (16 checks)** | `npm run test:astrology` |
| F12 | **Rokuyo forecast (days to personal/Taian day)** | **v3** | Line 2, QIE |
| F13 | **Lunar Echo (today count, last same-phase day)** | **v3** | Line 3, QIE |
| F14 | **`· echo` marker on matching Logs entries** | **v3** | Logs `SYS:` |
| F15 | **`getLatestAstrologyReading()` bus getter** | **v3** | Any widget |
| F16 | **P-ASTRO patterns (favored-window / caution-rest)** | **v3** | QIE → intentions, selfcare |
| — | Natal chart (birth date/time/place) | never, by design | — |

---

## PART 4: VERIFICATION

```
npm install --legacy-peer-deps   -> OK
npm run test:astrology           -> 16/16 ok ("ALL ASTROLOGY TESTS PASSED")
npm run server:build             -> PASS
npm run client:build             -> PASS
tsc --noEmit                     -> pre-existing errors only; none on lines changed this session
```

Sample reading for this run's instant (2026-12-16 ~01:10 UTC):

| Zone | dayKey | Hour | Rokuyo | Window | Moon | Next Taian | Forecast (next 6) |
|---|---|---|---|---|---|---|---|
| America/Los_Angeles | 2026-12-15 | Rooster | Shakku | caution | Waxing Crescent 42% | 5d | Sensho, Tomobiki, Senpu, Butsumetsu, Taian, Shakku |
| Asia/Tokyo | 2026-12-16 | Snake | Sensho | favored | Waxing Crescent 42% | 4d | Tomobiki, Senpu, Butsumetsu, Taian, Shakku, Sensho |

---

## PART 5: FILES

```
src/shared/utils/astrology.ts          MODIFIED  (v3: getDaysUntilRokuyo, getRokuyoForecast, getLunarEcho)
src/client/components/System.tsx       MODIFIED  (forecast, Lunar Echo line, deferred + enriched QIE signal)
src/client/components/Logs.tsx         MODIFIED  (profile-tz reading, "· echo" marker)
src/client/stores/intentionEngine.ts   MODIFIED  (P-ASTRO patterns, getLatestAstrologyReading, extra fields)
scripts/tests/test-astrology.ts        MODIFIED  (+6 checks)
docs/assembly/2026-12-16_LOT-assembly_astrology-widget-v3.md  ADDED
(+ the v2 changes carried in from practical-curie-sy4fca)
```

---

## KNOWN LIMITS / NEXT PASSES

- **Merge to master.** Until this branch lands, the next scheduled run starts from v1 again.
- **Rokuyo is still the simplified 6-day Gregorian cycle**, not the true lunisolar (旧暦) rokuyo. Switching would change the values already shown and logged, so it should be a deliberate, announced change.
- `/api/logs` has no LIMIT, so affinity and echo cover the full history the client loads. A server-side aggregate would scale better for heavy loggers.
- No consumer reads `getLatestAstrologyReading()` yet. The natural next step is to have the `cosmic` widget show the reading or theme itself around the rokuyo window.
- The P-ASTRO patterns are passive. Feed their hit rate into the pattern-confidence tuning once signals accumulate.

---

*LOT Self-Assembly Engine — automated session*
