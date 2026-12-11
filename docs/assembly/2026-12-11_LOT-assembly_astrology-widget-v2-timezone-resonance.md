# LOT Self-Assembly Session Report
## 2026-12-11 | Astrology Widget — v2: Home-TimeZone Anchor + Logs Resonance | v2

**Branch:** `claude/practical-curie-nwu1vf`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted — all work sourced from repo inspection

---

## MISSION BRIEF

Standing recurring instruction: keep evolving the Astrology block (today's
zodiac hour, moon phase, rokuyo — ambient conditions, not a personal natal
chart) for user personalization and synchronization with other widgets, keep
it synchronized with Logs entries, and push a full understanding + features
breakdown document each session.

---

## PART 1 — UNDERSTANDING (full system map, as of end of this session)

The Astrology block is not a standalone component. It lives inside the
dashboard, `src/client/components/System.tsx`, and draws on four other
layers:

```
                 ┌───────────────────────────────────────────┐
                 │ src/shared/utils/astrology.ts  (pure, isomorphic)
                 │  getAmbientReading(now, timeZone)  ◀── v2 single source
                 │  getAstroResonance(logs)           ◀── v2 personalization
                 │  getZonedWallClock / getRokuyo / getMoonPhase / ...
                 └──────────────┬───────────────────────┬────┘
                                │                       │
          client (dashboard)    │                       │   server (every log write)
  ┌─────────────────────────────▼──┐      ┌─────────────▼────────────────────┐
  │ System.tsx                     │      │ src/server/utils/logs.ts         │
  │  astrology = getAmbientReading │      │  getLogContext(user)             │
  │    (now, me.timeZone)          │      │   → context.astro* (JSONB)       │
  │  astroResonance =              │◀─────┤  ~17 call sites in routes/api.ts │
  │    getAstroResonance(logs)     │ logs └──────────────────────────────────┘
  │  recordAstrologySignal(...) ───┼──▶ QIE (src/client/stores/intentionEngine.ts)
  └────────────────────────────────┘     source 'astrology', Tier 0 → system, cosmic
                                    Logs.tsx renders `ASTRO:` line on SYS: entries
```

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure date math, no API, no birth data |
| Unified reading | `getAmbientReading(now, timeZone?)` | Calendar/hour fields in the user's saved timeZone; moon from absolute instant; `auspicious` (Taian) + `inauspicious` (Butsumetsu) flags |
| TZ helper | `getZonedWallClock(date, timeZone?)` | Intl-based (no dayjs-tz on client), falls back to input on missing/invalid zone |
| Personalization | `getAstroResonance(logs)` | Most-frequent rokuyo / moon phase / zodiac hour across the user's astro-stamped Logs; `null` under `ASTRO_RESONANCE_MIN_ENTRIES` (5) |
| Dashboard | `System.tsx` | One `astrologyContent` node rendered in both layouts (compact `Astrology:` block and the cycling Astrology → Psychology → My Journey → Biofield block) |
| Freshness | `System.tsx` `astrologyTick` | 15-min re-derive, paused while tab hidden (v1) |
| Widget sync | `intentionEngine.ts` | `'astrology'` signal source, Tier 0 in `WIDGET_DEPENDENCY_MAP`, dependency of `system` + `cosmic`; one `ambient_reading` signal/day |
| Logs sync (write) | `src/server/utils/logs.ts` `getLogContext` | Stamps `astroRokuyo`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac` on every new log |
| Logs sync (read) | `Logs.tsx` `SYS:` block | `ASTRO: {rokuyo} · {moon} ({illum}%) · {animal} hour` |
| Profile | `UserProfile.timeZone` (`/api/me` via `useProfileView`) | Home timeZone, set server-side from the user's saved city |

---

## PART 2 — WHAT CHANGED THIS SESSION

### 1. Bug fix — rokuyo flipped at UTC midnight, not local midnight

`getRokuyo` diffed milliseconds against `new Date('2000-01-01')`, which is UTC
midnight. Effect: users east of UTC (e.g. Tokyo, where the rokuyo matters
most) saw *yesterday's* rokuyo from local midnight until 09:00, and the
server Logs snapshot (built from a wall-clock Date) could disagree with the
dashboard. It now counts whole calendar days from the date's own local Y/M/D
fields (`Date.UTC(y, m, d)` diff, negative-safe modulo). Anchor unchanged:
2000-01-01 = Sensho.

### 2. Bug fix — server moon phase was shifted by the user's UTC offset

v1 fed the moon calculation a "wall-clock passthrough" Date, which moves the
absolute instant by the user's offset (up to ±14h of lunar drift, enough to
mis-name the phase near a boundary). The moon is now computed from the real
instant; only calendar/hour fields use the zone's wall clock.

### 3. One reading for dashboard and Logs (synchronization)

New `getAmbientReading(now, timeZone)` is called by both
`System.tsx` and `getLogContext`. The server-only `toWallClockDate` +
dayjs-tz path is gone. The dashboard reads `me.timeZone` (now exposed on
`/api/me` — `'timeZone'` added to `useProfileView`'s pick list and
`UserProfile`), falling back to device-local time when unset. So the block
always shows exactly what a Logs entry written right now will record.

Why the saved zone rather than the device zone: `user.timeZone` is derived
from the user's saved city (`POST /settings` → geocode → tz lookup) — it is
their *home* sky, and it is what Logs already used. Matching the two was the
standing "synchronize with Logs" requirement.

### 4. Personalization — "Your rhythm" (from Logs, no birth data)

`getAstroResonance(logs)` reads back the astro snapshot stamped on every log
since v1 and finds the user's most-journaled rokuyo, moon phase and zodiac
hour. Once ≥5 stamped entries exist the block shows a second, dimmed line:

```
Sagittarius • Dragon • Taian ✦ • Waxing Gibbous (72%)
Your rhythm: Taian · Waxing Gibbous · Horse hour — today resonates
```

`✦` marks a Taian day. "today resonates" appears when today's rokuyo equals
the user's most-journaled one. This is the first loop where Logs feed *back*
into the widget (v1 only wrote astro data into Logs).

### 5. QIE signal enriched (widget synchronization)

`recordAstrologySignal` takes an optional `personal` payload; the daily
`ambient_reading` signal now carries `inauspicious`, `timeZone`,
`resonantRokuyo`, `resonantMoonPhase`, `resonantDay`, `stampedLogs`. Other
widgets/patterns can key off "resonant day" without recomputing anything.
The localStorage day-guard is now wrapped in try/catch (private mode /
blocked storage no longer throws inside the effect).

### 6. Logs render richer

The `ASTRO:` line on `SYS:` entries adds illumination % and zodiac hour.

---

## PART 3 — FEATURES BREAKDOWN (current state)

| Feature | Since | Notes |
|---|---|---|
| Western sun sign of the day | v0 | Calendar sign of *today*, not the user's |
| Zodiac hour (12 two-hour animals) | v0 | Read in home timeZone (v2) |
| Rokuyo six-day cycle | v0 | Local-midnight boundary (v2 fix) |
| Moon phase + illumination % | v1 | Absolute-instant moon (v2 fix) |
| Taian marker `✦` | v2 | |
| 15-min refresh, off-tab paused | v1 | |
| Home-timeZone anchor | v2 | Device-local fallback |
| QIE `astrology` signal, daily | v1 | Enriched with resonance (v2) |
| Dependency graph: → `system`, `cosmic` | v1 | |
| Astro snapshot on every Log | v1 | Same function as dashboard (v2) |
| `ASTRO:` line in Logs | v1 | + illumination, hour (v2) |
| "Your rhythm" resonance line | v2 | ≥5 stamped logs |
| Natal chart / birth data | — | Out of scope by design |

---

## PART 4 — VERIFICATION

```
npm install --legacy-peer-deps   (node_modules absent in fresh container)
npm run build                    -> PASS (client esbuild + server tsc)
tsc --noEmit -p tsconfig.json    -> 17 errors in touched files before, same 17 after
                                    (all pre-existing; zero introduced)
```

Behavioral spot-check (`tsx`, `TZ=UTC`, instant 2026-12-10T23:30Z):

| Zone | Hour animal | Rokuyo | Moon |
|---|---|---|---|
| Asia/Tokyo (Dec 11 08:30) | Dragon ✓ | Tomobiki | New Moon 3% |
| America/Los_Angeles (Dec 10 15:30) | Monkey ✓ | Sensho (one day earlier ✓) | New Moon 3% (same ✓) |
| invalid zone | falls back to runtime-local ✓ | | |

Rokuyo anchor: 2000-01-01 → Sensho, 1999-12-31 → Shakku (negative modulo ✓),
2000-01-07 → Sensho. Resonance: 6 logs → `Taian ×4`; 3 logs → `null` ✓.

---

## PART 5 — FILES

```
src/shared/utils/astrology.ts          getRokuyo fix; getZonedWallClock, getAmbientReading, getAstroResonance
src/server/utils/logs.ts               uses getAmbientReading (moon fix, one source)
src/server/models/user.ts              useProfileView exposes timeZone
src/shared/types/index.ts              UserProfile.timeZone
src/client/components/System.tsx       home-TZ reading, resonance line, Taian marker, shared render node
src/client/stores/intentionEngine.ts   recordAstrologySignal personal payload
src/client/components/Logs.tsx         richer ASTRO: line
docs/assembly/2026-12-11_LOT-assembly_astrology-widget-v2-timezone-resonance.md  ADDED
```

---

## PENDING / NEXT SESSION CANDIDATES

- The daily QIE signal can fire before `/api/logs` resolves, so on a cold
  load that day's signal may carry `stampedLogs: 0`. Gate on the logs query
  being loaded, or re-emit once when resonance first becomes non-null.
- Logs written before v1 (2026-07-27) have no astro stamp and are ignored by
  resonance; a backfill could compute it from `createdAt` + `context.timeZone`
  (pure math, no external data).
- Author a QIE pattern keyed on `resonantDay` / `auspicious` together with
  `goals`/`intentions` (gentle nudge on resonant Taian days). Needs the full
  self-assembly treatment (pattern number, wiki/doctrine/Field Manual).
- Optional "show device time instead" toggle for travelling users.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused.

---

*LOT Self-Assembly Engine — automated session*
