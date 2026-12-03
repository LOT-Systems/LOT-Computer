# LOT Self-Assembly Session Report
## 2026-12-03 | Astrology Widget — Logs Resonance (personal rhythm) | v2

**Branch:** `claude/practical-curie-i5148y`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

Standing recurring instruction: keep evolving the Astrology block (today's
zodiac hour, moon phase and rokuyo: ambient conditions, not a personal natal
chart) for user personalization and for sync with other widgets. Keep it in
sync with Logs entries, and push a full understanding + features breakdown
document each session.

---

## 1. FULL UNDERSTANDING: how the Astrology block works today

### 1.1 Architecture map

| Piece | Location | Role |
|---|---|---|
| Math (isomorphic, pure) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase`, `getJapaneseZodiac` (unused), `getMoonEmoji` (unused), **new:** `getAstrologyResonance` |
| Compute site | `src/client/components/System.tsx` → `const astrology = useMemo(…, [astrologyTick])` | Reads the clock on mount and every 15 minutes (the tick pauses when the tab is hidden) |
| Personal layer (**new**) | `System.tsx` → `astrologyResonance`, `astrologyResonanceLine` | Combines the astro stamps stored on Logs entries with the live reading |
| Render site A | `System.tsx` compact layout, `Block label="Astrology:"` | Line 1: ambient reading. Line 2 (**new**): personal resonance |
| Render site B | `System.tsx` "pro" cycling block (Astrology → Psychology → My Journey → Biofield) | Same two lines when on the Astrology view |
| QIE signal bus | `src/client/stores/intentionEngine.ts` → `recordAstrologySignal()` | One `astrology/ambient_reading` signal per calendar day (localStorage date guard). **New:** now also carries the personal-rhythm fields |
| QIE dependency graph | `WIDGET_DEPENDENCY_MAP` | `astrology: []` is Tier 0. Both `system` and `cosmic` depend on it |
| Logs write path | `src/server/utils/logs.ts` → `getLogContext(user)` | Stamps every Log row with `astroRokuyo`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac`, computed in the user's saved timeZone |
| Logs type | `src/shared/types/index.ts` → `LogContext` | Typed optional `astro*` fields stored in the JSONB `context` column (no migration needed) |
| Logs read path | `src/client/components/Logs.tsx` context panel | `ASTRO: {rokuyo} · {moonPhase}`. **New:** adds `· {zodiac} hour` |

### 1.2 Data flow (after this session)

```
clock ──► astrology.ts ──► System.tsx `astrology` (live reading, 15-min tick)
                                   │
 Log write ──► getLogContext ──► Log.context.astro*  (stamp per entry, user TZ)
                                   │
           useLogs() ──► getAstrologyResonance(logs, live) ──► resonance line (UI)
                                   │
                                   └─► recordAstrologySignal(..., resonance) ──► QIE
                                                                     └─► system, cosmic widgets
```

The loop is now closed. Logs **receive** the astro stamp when they are
written (v1), and the Astrology block now **reads those stamps back** to
personalize itself (v2). Before this session, the only place the stamps were
read was the Logs context panel, which only showed rokuyo and moon phase.

### 1.3 Scope guardrail (unchanged)

The data model still has no birth date, birth time or birth place. All
personalization comes from **when the user actually writes**, not from a
natal chart. The resonance line describes the user's observed rhythm against
ambient conditions. It never claims a horoscope.

---

## 2. THIS SESSION: what was built

### 2.1 `getAstrologyResonance(logs, current)`: new pure function

File: `src/shared/utils/astrology.ts`

Inputs: any Log-shaped objects (`{ event, text, context }`) and the current
`{ hourlyZodiac, moonPhase }`.

Behavior:
- Counts only entries that carry `context.astroHourlyZodiac`. Entries written
  before the 2026-07-27 stamping went live are skipped.
- Skips empty `note` entries (no text), so placeholder rows don't skew the
  rhythm.
- Tallies zodiac hours, moon phases and rokuyo days.
- Returns `peakHour`, `peakHourCount`, `peakMoonPhase`, `peakRokuyo`,
  `entriesThisHour`, `entriesThisMoonPhase`, `sampleSize`.
- `isPeakHourNow` / `isPeakMoonNow` are only true once
  `sampleSize >= ASTROLOGY_RESONANCE_MIN_SAMPLE` (5), so a user with two logs
  isn't told they have a "peak".
- `resonance` (0–100) = the share of stamped entries written under the
  current zodiac hour, averaged with the share written under the current moon
  phase. Higher means "you usually write in conditions like these".

It reads no clock and does no I/O, so it is isomorphic and the server can use
it later (for example, in a QIE pattern or a weekly digest).

### 2.2 Personalized second line in the Astrology block

File: `src/client/components/System.tsx` (both render sites)

```
Sagittarius • Rat • Taian • Waning Crescent (12%)
Your hour: Rat • Your moon: Full Moon • Resonance 34%
```

- When the current hour is not the user's peak, it shows how many past logs
  fall in the current hour: `Your hour: Rat (3 logs now)`.
- A `✓` follows the moon phase when the current phase is the user's peak
  phase.
- The line is hidden until there are at least 5 stamped entries, so new users
  see the plain ambient line exactly as before.
- Shown at `opacity-60`, so the ambient reading stays primary.
- It recomputes when `logs` changes (React Query) or when the zodiac hour or
  moon phase changes (15-min tick). Writing a new log updates the line live.

### 2.3 Widget synchronization: richer QIE signal

File: `src/client/stores/intentionEngine.ts` → `recordAstrologySignal()`

There is a new optional 6th parameter, `resonance`. The daily
`astrology/ambient_reading` signal metadata now also carries:

| Field | Meaning |
|---|---|
| `logSample` | Number of stamped log entries counted |
| `personalPeakHour` | The zodiac hour the user writes in most |
| `personalPeakMoon` | The moon phase the user writes in most |
| `personalPeakRokuyo` | The rokuyo day the user writes in most |
| `inPersonalPeak` | True if the current hour or moon phase is the user's peak |
| `resonance` | 0–100 score as above |

The parameter is optional, so the change is backward compatible: any other
caller still compiles. `system` and `cosmic` already depend on the
`astrology` source in `WIDGET_DEPENDENCY_MAP`, so they can now react to
"user is in their personal peak", not only "today is Taian".

### 2.4 Logs entries: complete astro stamp display

File: `src/client/components/Logs.tsx`

The context panel now shows the zodiac hour the entry was written in:
`ASTRO: Taian · Full Moon · Rat hour`. Users can now see the same field the
resonance line is built from.

---

## 3. FEATURES BREAKDOWN (cumulative, v1 + v2)

| # | Feature | Since | Status |
|---|---|---|---|
| F1 | Western zodiac (sun sign of the date) | pre-v1 | live |
| F2 | Japanese zodiac hour (12 × 2-hour periods) | pre-v1 | live |
| F3 | Rokuyo six-day cycle | pre-v1 | live (simplified calculation, see 5.1) |
| F4 | Moon phase name | pre-v1 | live |
| F5 | Moon illumination % | v1 | live |
| F6 | 15-min recompute with off-tab pause (staleness fix) | v1 | live |
| F7 | QIE Tier 0 source `astrology` + daily `ambient_reading` signal | v1 | live |
| F8 | `system` and `cosmic` depend on `astrology` | v1 | live |
| F9 | Every Log entry stamped with astro context in the user's TZ | v1 | live |
| F10 | Logs panel shows rokuyo + moon phase | v1 | live |
| F11 | `getAstrologyResonance`: personal rhythm from Logs | **v2** | live |
| F12 | Personal resonance line in both render sites | **v2** | live |
| F13 | QIE signal carries personal peak hour/moon/rokuyo + resonance | **v2** | live |
| F14 | Logs panel shows zodiac hour | **v2** | live |

---

## 4. VERIFICATION

| Check | Result |
|---|---|
| Unit check of `getAstrologyResonance` (tsx script, scratch): 5 valid entries + 1 empty note + 1 unstamped → `sampleSize 5`, `peakHour Rat`, both peaks true, `resonance 60`; empty input → 0 / false | PASS |
| `tsc --noEmit -p tsconfig.json` | 104 errors, the **same 104** as base commit `9f2b88c` (compared with a diff). **0 new** |
| `yarn run client:js:build` | green |
| `yarn run server:build` | green |

The repo has no test runner wired up (no `*.test.ts` files), so the unit check
was run as a one-off script and not committed.

---

## 5. KNOWN ISSUES / NEXT SESSION CANDIDATES

1. **Rokuyo accuracy.** `getRokuyo` uses a plain six-day count from
   2000-01-01. Real rokuyo is defined by the lunisolar calendar: it resets on
   each lunar month, at (lunar month + lunar day) mod 6. Real calendars will
   drift from this. The fix is to derive the lunar month and day from the
   existing new-moon math in `getMoonPhase`.
2. **`getRokuyo` timezone edge.** `new Date('2000-01-01')` parses as UTC
   midnight while the rest of the code uses local wall-clock time. Near
   midnight, west-of-UTC users can be off by one day. Fold this into fix 1.
3. **Mood × moon correlation.** Mood logs (`event === 'mood'` / emotional
   check-ins) also carry the stamp. A next step is "Your mood under a Full
   Moon tends to be …", reusing `getAstrologyResonance`'s tally loop.
4. **QIE pattern.** Nothing reads `inPersonalPeak` yet. A composite pattern
   (personal peak + Taian + open intention → nudge to write or act) is the
   natural consumer, in a dedicated self-assembly pass with the
   Wiki/Field-Manual bump.
5. **Signal throttling.** The QIE signal still fires once per day, so
   `inPersonalPeak` reflects the first dashboard open of the day. A
   per-zodiac-hour key (`astrology_signal_hour`) would let the bus see peak
   hours as they arrive.
6. Unused helpers `getJapaneseZodiac` and `getMoonEmoji` are still unused.
   Candidates for a year-animal display or a moon glyph, or for deletion.

---

## 6. FILES TOUCHED

- `src/shared/utils/astrology.ts`: added `getAstrologyResonance`,
  `AstrologyResonance`, `AstrologyLogLike`, `ASTROLOGY_RESONANCE_MIN_SAMPLE`
- `src/client/components/System.tsx`: resonance memo + line in both render
  sites; resonance passed to the QIE signal
- `src/client/stores/intentionEngine.ts`: `recordAstrologySignal` takes an
  optional `resonance` and writes 6 new metadata fields
- `src/client/components/Logs.tsx`: shows the zodiac hour in the ASTRO
  context row
- `docs/assembly/2026-12-03_LOT-assembly_astrology-widget-logs-resonance.md`:
  this report
