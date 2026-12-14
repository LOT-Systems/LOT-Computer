# LOT Self-Assembly Session Report
## 2026-12-14 | Astrology Widget: Personalization, Logs Resonance, Time-Zone Sync | v2

**Branch:** `claude/practical-curie-e3qkhw`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (today's zodiac hour,
moon phase, rokuyo). It shows ambient conditions, not a personal natal chart.
Work on user personalization and synchronization with other widgets, keep it
in step with Logs entries, and push a full understanding and features
breakdown each session.

---

## 1. UNDERSTANDING: HOW THE FEATURE IS BUILT (as of this session)

| Piece | Location | Role |
|---|---|---|
| Math + reading engine | `src/shared/utils/astrology.ts` | Pure, isomorphic functions. The new **`getAstrologyReading(now, timeZone)`** is now the single source of truth for both client and server |
| Dashboard compute | `src/client/components/System.tsx` | Calls `getAstrologyReading(new Date(), me.timeZone)` every 15 min while the tab is visible |
| Dashboard render | `System.tsx`, two sites | Compact layout `Astrology:` block, plus the cycling pro block (Astrology → Psychology → My Journey → Biofield). Both now show a second, dimmed detail line |
| Signal bus (QIE) | `src/client/stores/intentionEngine.ts` | Tier 0 source `astrology`. `recordAstrologySignal()` emits one `ambient_reading` per day. Consumed by `system` and `cosmic` in `WIDGET_DEPENDENCY_MAP` |
| Logs snapshot | `src/server/utils/logs.ts` `getLogContext()` | Every new log stores `astro*` fields in its `context` JSONB, using the user's saved timeZone |
| Logs render | `src/client/components/Logs.tsx` | `SYS:` block shows a line like `ASTRO: Taian · Waxing Crescent (22%) · Snake hour` |
| Profile | `src/server/models/user.ts` `useProfileView()` | Now exposes `timeZone` to the client (`UserProfile.timeZone`) |

Data flow:

```
            user.timeZone (saved profile)
                 │
   ┌─────────────┴──────────────┐
   ▼                            ▼
getLogContext()            System.tsx (me.timeZone)
   │ getAstrologyReading       │ getAstrologyReading
   ▼                            ▼
Log.context.astro*  ──────►  getAstrologyResonance(logs, reading)
   │  (Logs SYS: line)          │
   │                            ▼
   │                   detail line + recordAstrologySignal(extra)
   │                            │
   └────────────────────────────▼
                     QIE 'astrology' → system, cosmic
```

---

## 2. WHAT CHANGED THIS SESSION

### 2.1 One shared reading engine (sync)
`getAstrologyReading(now, timeZone)` returns `{ hourlyZodiac, westernZodiac,
rokuyo, rokuyoGuidance, moonPhase, moonIllumination, daysToFull, daysToNew,
auspicious, timeZone }`. The dashboard and the Logs snapshot both use it, so
a log written now shows the same reading the dashboard shows.

- Calendar-bound values (zodiac hour, sun sign, rokuyo) use the **wall clock
  in the user's saved timeZone**. The new `toZonedWallClock()` does this with
  `Intl.DateTimeFormat`, so it works in the browser and in Node. An invalid or
  missing timeZone falls back to device or server time.
- The moon uses the **true instant**, because the sky is the same everywhere.

### 2.2 Bugs fixed
1. **Moon skew in Logs.** v1 computed the moon from a time-zone-shifted
   wall-clock `Date`. Because `getMoonPhase` reads `getTime()`, the snapshot's
   moon could be off by up to ±14h. It now uses the real instant.
2. **Rokuyo day boundary.** `getRokuyo` compared absolute instants against UTC
   midnight on 2000-01-01, so the day changed at an hour that depended on the
   runtime's time zone. It now counts whole calendar days from the date's own
   Y/M/D, so it changes at the reader's local midnight. A negative-modulo guard
   was also added. Some users may see that day's rokuyo shift by one, which
   corrects the off-by-one.
3. **Dashboard vs Logs mismatch.** The client used device time and Logs used
   the saved timeZone, so they could disagree. The dashboard now uses
   `me.timeZone` too (v1 pending item #2, closed).
4. `localStorage` reads and writes in the daily signal guard are now wrapped
   in try/catch, so private mode or blocked storage can't throw.

### 2.3 Personalization from Logs (Logs sync)
`getAstrologyResonance(logs, reading)` scans the user's own log entries for
`context.astroMoonPhase` and `context.astroRokuyo` and returns
`{ phaseCount, rokuyoCount, total }`. It only describes the past and makes no
predictions. The dashboard shows it as, for example:

```
Sagittarius • Snake • Taian • Waxing Crescent (22%)
Auspicious • Full Moon in 10d • 4 logs under Waxing Crescent
```

### 2.4 Plain-language guidance + lunar countdown
- `getRokuyoGuidance()`: Sensho → *Act early*, Tomobiki → *Shared plans*,
  Senpu → *Act later*, Butsumetsu → *Rest, reflect*, Taian → *Auspicious*,
  Shakku → *Midday only*.
- `getNextLunarEvents()`: whole days to the next Full Moon and New Moon. The
  detail line shows whichever comes sooner.

### 2.5 Richer QIE signal (widget sync)
`recordAstrologySignal(..., extra?)` takes an optional `extra` with
`daysToFull`, `daysToNew`, `timeZone`, `resonancePhase` and `resonanceRokuyo`,
which are spread into the signal metadata. Downstream widgets (`cosmic`,
`system`, future patterns) can react to "near full moon" or "this user writes
a lot under this phase" without recomputing anything. Existing callers don't
need changes.

### 2.6 Logs entries
- New `LogContext.astroAuspicious` (boolean). No migration, because `context`
  is JSONB.
- The Logs `SYS:` line now also shows illumination % and the zodiac hour.

---

## 3. FEATURES BREAKDOWN (current state)

| Feature | Status |
|---|---|
| Western sun sign of the day | ✅ |
| Japanese zodiac hour (2h blocks) | ✅ user-timeZone |
| Rokuyo six-day cycle | ✅ local-midnight correct |
| Rokuyo guidance text | ✅ new |
| Moon phase + illumination % | ✅ true-instant |
| Days to next Full / New Moon | ✅ new |
| 15-min recompute, paused off-tab | ✅ (v1) |
| Dashboard follows saved profile timeZone | ✅ new |
| Logs context snapshot (`astro*`) | ✅ + `astroAuspicious` |
| Logs `SYS:` ASTRO line | ✅ + illumination, hour |
| Resonance: your logs under this phase/rokuyo | ✅ new |
| QIE Tier 0 `astrology` signal, once per day | ✅ + extra metadata |
| Dependency graph: `system`, `cosmic` ← `astrology` | ✅ (v1) |
| Natal chart / birth data | ❌ out of scope by design |

---

## 4. VERIFICATION

```
npm install --legacy-peer-deps   -> OK (pre-existing peer conflict)
npm run build                    -> PASS (client esbuild + server tsc)
tsc --noEmit (client)            -> no new errors in touched lines
                                    (System.tsx timeZone error fixed by
                                    adding UserProfile.timeZone; remaining
                                    errors are pre-existing, in other code)
```

Smoke test of `getAstrologyReading` at 2026-12-14T01:06Z:

| timeZone | hour | rokuyo | moon |
|---|---|---|---|
| (none, UTC runtime) | Ox | Taian | Waxing Crescent 22%, Full in 10d |
| America/Los_Angeles | Rooster | Butsumetsu (still Dec 13 locally) | same |
| Asia/Tokyo | Snake | Taian | same |
| `bad/zone` | Ox (fallback) | Taian | same |

The moon stays the same across zones and the calendar values follow the local
date, which is the intended behavior.

---

## 5. FILES

```
src/shared/utils/astrology.ts          reading engine, resonance, guidance, rokuyo fix
src/client/components/System.tsx       uses engine + me.timeZone, detail line, richer signal
src/client/stores/intentionEngine.ts   recordAstrologySignal(extra?)
src/server/utils/logs.ts               uses engine; moon skew fix; astroAuspicious
src/server/models/user.ts              profile view exposes timeZone
src/shared/types/index.ts              UserProfile.timeZone, LogContext.astroAuspicious
src/client/components/Logs.tsx         ASTRO line: illumination + hour
docs/assembly/2026-12-14_LOT-assembly_astrology-widget-v2.md  (this file)
```

---

## 6. NEXT SESSION CANDIDATES
- **Mood × moon correlation:** join resonance with mood or energy log values
  (for example, "your energy averages higher near Full Moon"). Needs a
  minimum sample size (about 20 tagged logs) before showing anything.
- **True lunisolar rokuyo:** real rokuyo is `(lunar month + lunar day) % 6` on
  the Japanese lunisolar calendar. The current one is a continuous six-day
  cycle, which drifts at each lunar month boundary. It needs a small new-moon
  table or an algorithmic lunisolar conversion.
- **QIE pattern:** an auspicious-day plus goals/intentions nudge (deferred
  since v1; needs a full benchmark pass).
- **Click-through:** tapping the detail line could filter Logs to entries
  written under the current moon phase.
