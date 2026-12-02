# LOT Self-Assembly Session Report
## 2026-12-02 | Astrology Widget v2 — Logs Resonance + Day-Boundary Fix

**Branch:** `claude/practical-curie-3gr7lg`
**Base commit:** `9f2b88c`
**Previous astrology session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

This is a standing recurring instruction. Keep evolving the Astrology block (today's zodiac hour, moon phase
and rokuyo; ambient conditions, not a personal natal chart). Work on personalization and on keeping it in
sync with the other widgets. Keep it synchronized with Logs entries. Push a full understanding and
features-breakdown `.md` every session.

---

## PART 1 — FULL UNDERSTANDING (system map as of v2)

The Astrology block is **not** a standalone component. It is inlined in the master dashboard
`src/client/components/System.tsx` and fed by one shared pure-math module.

```
                 src/shared/utils/astrology.ts   (pure, isomorphic, no I/O)
                 ├─ getHourlyZodiac / getWesternZodiac / getRokuyo / getMoonPhase
                 ├─ getAstrologyReading(date)  ← v2: single reading shape
                 ├─ ROKUYO_HINTS               ← v2: one-line day meaning
                 └─ getAstroResonance(logs, today) ← v2: Logs read-back
                         │                          │
        ┌────────────────┘                          └──────────────────┐
        ▼  CLIENT                                                      ▼  SERVER
 System.tsx                                                    server/utils/logs.ts
  • astrology = getAstrologyReading(now), 15-min tick          getLogContext(user)
    (paused while the tab is hidden)                             • reading in user.timeZone
  • astroResonance = getAstroResonance(useLogs(), astrology)     • snapshots astro* fields into
  • renders 2 lines (compact + cycling "pro" block)                Log.context (JSONB), ~17 call
  • once/day → recordAstrologySignal(..., resonance)               sites in routes/api.ts
        │                                                               │
        ▼                                                               ▼
 stores/intentionEngine.ts (QIE)                               Log rows → /api/logs → useLogs()
  • Tier 0 source 'astrology'                                   ├─ Logs.tsx SYS: block prints
  • deps: system, cosmic ← astrology                              │  ASTRO: rokuyo · phase (illum%) · hour
  • signal 'ambient_reading' {…, auspicious,                      └─ feeds back into getAstroResonance
    resonance*, dominantPhase, resonantDay}                          (closed loop)
```

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure date math. No API, no birth data |
| Dashboard | `src/client/components/System.tsx` | Compute, display, daily QIE emit |
| Signal bus | `src/client/stores/intentionEngine.ts` | `recordAstrologySignal`, `WIDGET_DEPENDENCY_MAP.astrology` |
| Logs write | `src/server/utils/logs.ts` | `getLogContext` snapshots the reading per entry, timeZone-aware |
| Logs type | `src/shared/types/index.ts` | `LogContext.astro*` fields |
| Logs read | `src/client/components/Logs.tsx` | `SYS:` block `ASTRO:` line |

---

## PART 2 — WHAT CHANGED THIS SESSION (v2)

### 1. Bug fix: rokuyo flipped at UTC midnight, not local midnight
`getRokuyo` subtracted the raw timestamp from `new Date('2000-01-01')`, which is **UTC** midnight. On
a device west of UTC the six-day cycle moved to tomorrow's value in the evening (7 PM in New York). East
of UTC it moved in the morning (9 AM in Tokyo). The dashboard therefore disagreed with itself for part
of every day, and with the server's Logs snapshot. The fix compares calendar days built from the date's
own local Y/M/D (`Date.UTC(y, m, d)` on both sides). A double modulo now guards dates before 2000.
I checked it under `TZ=America/New_York`, `Asia/Tokyo` and `UTC`. In each zone, 23:30 on Jan 1 2000
gives Sensho, 00:05 on Jan 2 gives Tomobiki, and Dec 31 1999 gives Shakku.

### 2. One shared reading shape: `getAstrologyReading(date)`
The dashboard useMemo and the server's `getLogContext` now call the same function. Each used to build
the reading by hand from four calls, so the dashboard, the QIE and the Logs can no longer drift apart.

### 3. Personalization from Logs: `getAstroResonance(logs, today)`
This is personalization without a natal chart. The user's own history is read back through the same
ambient lens:
- It counts entries the user wrote (`note` with text, `answer`, `emotional_checkin`, `intention`).
- It prefers the server snapshot `log.context.astroMoonPhase` / `astroRokuyo`, which is correct for
  the user's timeZone. Older entries that predate v1 snapshots fall back to a reading derived from
  `createdAt`, so the whole history counts and nothing needs a backfill migration.
- It returns `total`, `rokuyoMatches`, `phaseMatches`, `dominantPhase` and `dominantRokuyo`. The two
  dominant values are null when there are fewer than 3 entries.

### 4. The dashboard block now has a second line
Both render sites (compact layout and the cycling Astrology/Psychology/Journey/Biofield block):
```
Sagittarius • Dog • Butsumetsu • Waning Gibbous (50%)
Rest, go gently • 5 of your entries under Waning Gibbous — your phase
```
- The first part comes from `ROKUYO_HINTS`, a one-line meaning for each rokuyo day (Taian → "Auspicious").
- The second part appears only when there are 3 or more entries. "— your phase" is added when today's moon
  phase is the one the user writes under most (a *resonant day*).

### 5. Widget sync: the QIE signal carries resonance
The `recordAstrologySignal(…, resonance?)` metadata now includes `resonanceTotal`,
`resonanceRokuyoMatches`, `resonancePhaseMatches`, `dominantPhase`, `dominantRokuyo` and
`resonantDay`. `cosmic` and `system` both depend on `astrology` in the dependency map, so they get a
personal, history-based cue next to the ambient `auspicious` flag.
The daily emit now **waits for `useLogs().isFetched`**, so the one signal per day doesn't fire early
with zero resonance. `localStorage` access is wrapped in try/catch (private mode / blocked storage).

### 6. Logs sync: fuller ASTRO line
`Logs.tsx` `SYS:` now prints `ASTRO: Taian · Full Moon (98%) · Horse hour`. Before, it printed only
rokuyo · phase, even though illumination and the zodiac hour were already stored on every entry.

---

## PART 3 — FEATURES BREAKDOWN (current state, post-v2)

| # | Feature | Since | Notes |
|---|---|---|---|
| F1 | Western sun sign of the day | v0 | Season, not personal |
| F2 | Zodiac hour (12 two-hour animals) | v0 | Device-local on the dashboard |
| F3 | Rokuyo six-day cycle | v0 | Simplified Gregorian cycle (not lunisolar); **local-midnight correct since v2** |
| F4 | Moon phase + illumination % | v1 | |
| F5 | 15-min recompute, off-tab paused | v1 | |
| F6 | QIE Tier 0 source `astrology` → `system`, `cosmic` | v1 | |
| F7 | Daily `ambient_reading` signal + `auspicious` (Taian) | v1 | |
| F8 | Log.context astro snapshot, user timeZone | v1 | All log-creation paths |
| F9 | Logs `SYS:` ASTRO line | v1 → **v2 adds illum% + hour** | |
| F10 | Shared `getAstrologyReading` | **v2** | One shape everywhere |
| F11 | Rokuyo meaning hint | **v2** | `ROKUYO_HINTS` |
| F12 | Logs resonance (phase/rokuyo echo, dominant phase) | **v2** | Personalization from history |
| F13 | Resonance in the QIE signal (`resonantDay`, …) | **v2** | Widget sync |

Still left out on purpose: natal-chart data (birth date/time/place, rising sign). The feature stays
ambient. Personalization comes only from the user's own Logs.

---

## PART 4 — TEST

```
npm install --legacy-peer-deps   (container had no node_modules)
npm run build                    PASS (client esbuild + server tsc)
  duplicate-key warnings: 2 before, 2 after (pre-existing, src/client/utils/badges.ts)
tsc --noEmit -p tsconfig.json    no new errors on any changed line
                                 (pre-existing errors in Logs.tsx:99/103, System.tsx weather.humidity,
                                  intentionEngine.ts are untouched by this session)
esbuild + node smoke test of getRokuyo / getAstrologyReading / getAstroResonance under 3 TZs: PASS
```

---

## PART 5 — FILES

```
src/shared/utils/astrology.ts          MODIFIED  rokuyo fix, getAstrologyReading, ROKUYO_HINTS, getAstroResonance
src/client/components/System.tsx       MODIFIED  shared reading, resonance line, logs-gated daily signal
src/client/stores/intentionEngine.ts   MODIFIED  recordAstrologySignal resonance metadata
src/server/utils/logs.ts               MODIFIED  getLogContext uses getAstrologyReading
src/client/components/Logs.tsx         MODIFIED  ASTRO line + illumination + hour
docs/assembly/2026-12-02_LOT-assembly_astrology-widget-v2.md  ADDED
```

---

## PENDING / NEXT SESSION (v3 candidates)

- **The dashboard uses device-local time, while Logs use `user.timeZone`.** Read the time on the
  dashboard in `me.timeZone` so the two always agree, even when the user travels with a device set to
  another zone.
- **A QIE pattern that consumes `resonantDay` / `auspicious`**, such as a gentle "your phase: good day
  to write" nudge on the Intentions or Memory widget. This needs the full benchmark treatment (pattern
  number, wiki/doctrine/FM sync).
- **Per-entry ASTRO line on note/answer logs.** Today only `SYS:` shows it. Consider a subtle footer
  on `LogContainer`.
- **Mood × moon correlation.** `emotional_checkin` logs carry a mood. Look for "you tend to feel X under
  Waxing Crescent" once a user has 20 or more check-ins.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused.
- Real lunisolar rokuyo (an old-lunar-calendar lookup table) in place of the simplified Gregorian cycle.

---

*LOT Self-Assembly Engine — automated session*
