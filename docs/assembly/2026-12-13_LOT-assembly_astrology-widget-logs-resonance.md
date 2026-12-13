# LOT Self-Assembly Session Report
## 2026-12-13 | Astrology Widget — Logs Resonance + Day-Boundary Fixes | v2

**Branch:** `claude/practical-curie-fjumi4`
**Base commit:** `9f2b88c`
**Previous session:** `2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Scope rule (standing):** ambient conditions only — zodiac hour, moon phase, rokuyo. Never a personal natal chart.

---

## MISSION BRIEF

Keep evolving the Astrology block for user personalization and sync with
other widgets, keep it synchronized with Logs entries, and push a full
understanding + features breakdown each session.

---

## PHASE 0 — UNDERSTANDING (system map, as of this session)

| Piece | Location | Role |
|---|---|---|
| Math (pure, isomorphic) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`, **new:** `getAstroResonance`, `formatAstroResonance`, `ASTRO_RESONANCE_MIN_SAMPLE`; unused: `getJapaneseZodiac`, `getMoonEmoji` |
| Compute site | `src/client/components/System.tsx` | `astrology` useMemo re-derived on a 15-min tick (paused off-tab) |
| Personalization | `System.tsx` | **new:** `astroResonance` useMemo over the user's own `useLogs()` data |
| Render A (compact) | `System.tsx` `Block label="Astrology:"` | Reading line + **new** dim "Your rhythm" line |
| Render B (pro, cycling) | `System.tsx` Astrology → Psychology → My Journey → Biofield | Same two lines in the Astrology view |
| Signal bus (QIE) | `src/client/stores/intentionEngine.ts` | `astrology` Tier 0 source → `system`, `cosmic`; `recordAstrologySignal(...)` once/day, **now carries resonance metadata** |
| Logs snapshot (server) | `src/server/utils/logs.ts` `getLogContext(user)` | Writes `astroRokuyo/MoonPhase/MoonIllumination/HourlyZodiac/WesternZodiac` into every Log `context`, user-timeZone aware |
| Logs render | `src/client/components/Logs.tsx` `SYS:` block | `ASTRO:` line, **now** with illumination % and zodiac hour |
| Types | `src/shared/types/index.ts` `LogContext` | `astro*` fields (unchanged) |

Data flow:

```
clock ──► astrology.ts ──► System.tsx (display) ──► QIE 'astrology' signal ──► system / cosmic widgets
                │                     ▲
                └──► logs.ts ──► Log.context.astro* ──► /api/logs ──► getAstroResonance ──┘
                                        └──► Logs.tsx ASTRO: line
```

The Logs loop is now closed: entries are stamped with the sky they were
written under, and that history flows back into the widget as the user's
personal rhythm.

---

## PHASE 1 — BUILD

### 1. Fix: rokuyo flipped at UTC midnight, not local midnight
`getRokuyo` computed `floor((date − 2000-01-01T00:00Z) / 1 day)`. For any
non-UTC user the rokuyo changed at UTC midnight — e.g. at UTC-5 the
dashboard showed tomorrow's rokuyo from 19:00 local, and could disagree with
the Logs snapshot (which is computed from the user's wall clock). Now counts
whole local calendar days via `Date.UTC(y, m, d)`, and uses a non-negative
modulo (pre-2000 dates previously indexed `ROKUYO[-n]` → `undefined`).
Verified identical output in `America/New_York` and `Asia/Tokyo`, and same
value at 00:05 and 23:30 of one local day.

### 2. Fix: server moon phase skewed by user UTC offset
`getLogContext` passed its wall-clock-passthrough Date to `getMoonPhase`,
which reads `getTime()` — an absolute instant. That shifted the phase by the
user's offset (up to ±14h, enough to mislabel the phase on transition days
and differ from the dashboard). Moon phase now uses the real instant
(`new Date()`); zodiac hour / rokuyo / Western sign keep the wall-clock date.

### 3. Feature: Logs-driven personal resonance
`getAstroResonance(logs, today)` aggregates the `context.astro*` snapshot
of the user's own logs into dominant moon phase, rokuyo and zodiac hour
(with % shares), and checks whether today's ambient reading matches
(`alignedToday` = moon phase or rokuyo match; hour alone is too volatile to
count as a day-level alignment). Returns `null` under 7 tagged logs, so new
users see nothing invented.

Dashboard shows a dim second line under the reading:

```
Sagittarius • Rat • Taian • Waning Crescent (12%)
Your rhythm: Waxing Gibbous 31% • Horse hour — today aligns
```

### 4. Widget sync: resonance in the QIE daily signal
`recordAstrologySignal` accepts the resonance and adds `resonanceSample`,
`resonantToday`, `resonantOn`, `dominantMoonPhase`, `dominantRokuyo` to the
`ambient_reading` metadata. The daily record now waits for the Logs query
(`isFetched`) so the one-per-day signal isn't emitted before the history
is loaded. `localStorage` access is wrapped in try/catch.

### 5. Logs render
`ASTRO:` line now reads e.g. `ASTRO: Taian · Waxing Gibbous 63% · Horse hour`
— it surfaces the illumination and zodiac hour that were already stored but
never shown.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps   (node_modules absent in container; known peer conflict)
npm run build                    -> PASS (server tsc + client esbuild)
tsx smoke test (TZ=America/New_York, TZ=Asia/Tokyo):
  getRokuyo(2000-01-01) = Sensho, (2000-01-07) = Sensho, (1999-12-31) = Shakku
  getRokuyo(2026-12-13 00:05) == getRokuyo(2026-12-13 23:30) == Butsumetsu  (both TZs)
  getAstroResonance(9 logs)   -> dominant phase/rokuyo/hour + alignedOn ['rokuyo']
  getAstroResonance(3 logs)   -> null (below min sample)
```

No repository unit-test harness covers `shared/utils`; smoke test ran out of tree.

---

## PHASE 3 — FEATURES BREAKDOWN (cumulative, post-session)

**Ambient reading**
- Western zodiac (season), Japanese zodiac hour (2-hour blocks), rokuyo
  (six-day cycle, local-day correct), moon phase + illumination %.
- Pure date math, no external API, no birth data.
- Recomputes every 15 min while the tab is visible.

**Personalization**
- *Logs resonance (new):* dominant moon phase / rokuyo / zodiac hour from
  the user's own entries, with share %, and a "today aligns" marker.
- Server Logs snapshot uses the user's saved timeZone; dashboard uses device time.

**Widget synchronization**
- QIE Tier 0 source `astrology` → `system`, `cosmic`.
- One `ambient_reading` signal per day: rokuyo, phase, illumination, zodiac
  hour, Western sign, `auspicious` (Taian), and (new) `resonantToday`,
  `resonantOn`, `resonanceSample`, `dominantMoonPhase`, `dominantRokuyo`.

**Logs synchronization**
- Every log's `context` stores the reading at creation time.
- Journal `SYS:` block shows `ASTRO: rokuyo · phase illum% · hour`.
- That history now feeds back into the widget (resonance).

**Out of scope by design:** natal chart data (birth date/time/place, sun/moon/rising).

---

## PHASE 4 — DEPLOY

```
src/shared/utils/astrology.ts          MODIFIED  (rokuyo fix, resonance API)
src/server/utils/logs.ts               MODIFIED  (moon phase instant fix)
src/client/components/System.tsx       MODIFIED  (resonance line, QIE wiring)
src/client/stores/intentionEngine.ts   MODIFIED  (signal metadata)
src/client/components/Logs.tsx         MODIFIED  (richer ASTRO line)
docs/assembly/2026-12-13_LOT-assembly_astrology-widget-logs-resonance.md  ADDED
```

---

## PENDING / NEXT SESSIONS

1. **QIE pattern** reacting to `resonantToday` + goals/intentions (gentle
   nudge on aligned days) — still needs a dedicated benchmark pass (pattern
   number, wiki/doctrine/Field Manual sync).
2. **Dashboard timeZone:** read `user.timeZone` from profile so display and
   Logs snapshot agree when the device is set to a different zone.
3. **Mood × moon:** correlate resonance with mood/answer logs (e.g. "calmer
   entries under Waxing Gibbous") — needs mood-bearing log types mapped first.
4. **Rokuyo accuracy:** current cycle is a Gregorian simplification;
   true rokuyo resets on lunisolar month starts. A table-driven
   implementation would match printed Japanese calendars.
5. `getJapaneseZodiac` / `getMoonEmoji` still unused.
6. Note: `/api/logs` has no LIMIT; resonance is O(n) over loaded logs —
   fine now, revisit if logs get paginated (resonance would then need a
   server-side aggregate).

---

*LOT Self-Assembly Engine — automated session*
