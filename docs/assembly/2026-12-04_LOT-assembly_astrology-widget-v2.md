# LOT Self-Assembly Session Report
## 2026-12-04 | Astrology Widget: Personalization + Widget Sync + Logs Sync | v2

**Branch:** `claude/practical-curie-j6jt7o`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated, scheduled (recurring routine)
**Scope:** The Astrology block shows today's zodiac hour, moon phase and rokuyo. These are ambient conditions, not a personal natal chart.

---

## 1. Understanding: what the Astrology block is

The Astrology block is not a standalone component. It sits inline in the master dashboard,
`src/client/components/System.tsx`, and renders in two places:

| Render site | Where | Behaviour |
|---|---|---|
| A: compact layout | `System.tsx`, `<Block label="Astrology:">` | Static reading, plus the Logs resonance line (new) |
| B: "pro" layout | `System.tsx`, cycling block | Clicking the label cycles Astrology → Psychology → My Journey → Biofield. The Astrology face shows the reading and the resonance line (new) |

### Data flow (as of this session)

```
                 src/shared/utils/astrology.ts   (pure, isomorphic)
                 ├─ getHourlyZodiac / getWesternZodiac / getRokuyo / getMoonPhase
                 ├─ toZonedWallClock(date, tz)            ← NEW (Intl-based)
                 ├─ getAstrologyReading(date, tz)         ← NEW single source of truth
                 └─ getAstroLogResonance(logs, reading)   ← NEW Logs sync
                        │                         │
        client (System.tsx)                server (utils/logs.ts)
        reading(now, me.timeZone)          getLogContext(user)
        ├─ renders block + "Logs:" line     └─ reading(now, user.timeZone)
        ├─ resonance from useLogs()             → Log.context.astro* (JSONB)
        └─ recordAstrologySignal(...)                  │
               │ once per user-tz day                  ▼
               ▼                            Logs.tsx  SYS: → ASTRO: line
        QIE intentionEngine ('astrology' Tier 0 source)
               └─ WIDGET_DEPENDENCY_MAP: system, cosmic depend on astrology
```

### Components of the reading

| Field | Basis | Anchored to |
|---|---|---|
| Western zodiac (sun sign of the *day*) | month/day table | user's saved timeZone |
| Zodiac hour (十二時辰, 2-hour animal) | wall-clock hour | user's saved timeZone |
| Rokuyo (六曜, six-day cycle) | calendar-day count from 2000-01-01 (Sensho) | user's saved timeZone, **local midnight** |
| Moon phase + illumination % | synodic month from known new moon 2000-01-06 18:14Z | absolute instant (the same everywhere) |
| `auspicious` | `rokuyo === 'Taian'` | derived |

No birth data exists or is used anywhere. The `User` model has no birth date, time or place.

---

## 2. What changed this session

### 2.1 Bug fix: rokuyo flipped at UTC midnight, not local midnight
`getRokuyo` diffed `date.getTime()` against `new Date('2000-01-01')` (a UTC instant), so the
reading changed at 00:00 UTC. That is mid-afternoon or evening in the Americas and morning in Asia.
The dashboard could therefore show two different rokuyo during one local day, and could disagree
with the `ASTRO:` line on a log written the same evening. The function now counts whole days from
the date's own local Y/M/D (`Date.UTC(y, m, d)`) and uses a negative-safe modulo. Verified: a
single value holds for all 24 local hours, and the anchor day (2000-01-01) is still Sensho.

### 2.2 Bug fix: server moon phase was computed from a shifted instant
v1 built a "wall-clock" Date and passed it to `getMoonPhase`. That moved the absolute time by the
offset between the user's timeZone and the server's, so illumination could be off by hours of lunar
motion. The moon phase now always uses the real instant. Only the calendar parts use wall-clock time.

### 2.3 Personalization: the dashboard follows the user's saved timeZone
Before this session, only the server Logs snapshot respected `user.timeZone`. The dashboard used
device-local time, so a user travelling or on a misconfigured device saw a different zodiac hour or
rokuyo than their journal recorded. The dashboard now computes
`getAstrologyReading(now, me.timeZone)`. It falls back to device-local time when no timeZone is set
or the zone is invalid; in that case `reading.timeZone` is `null`.

`toZonedWallClock` uses `Intl.DateTimeFormat#formatToParts`, so no dayjs timezone plugin is added
to the client bundle. The server's private `toWallClockDate` helper was removed, and both sides now
share the same function.

### 2.4 Logs sync: the resonance line
New `getAstroLogResonance(logs, reading)` reads the `astro*` snapshot that every log has carried
since v1. It counts:
- `tagged`: logs that carry an astrology snapshot
- `sameRokuyo`: logs written on today's rokuyo
- `sameMoonPhase`: logs written under the current moon phase

Both render sites show a dimmed line when `tagged > 0`:

```
Sagittarius • Goat • Sensho • Waning Crescent (28%)
Logs: 4 on Sensho • 7 in Waning Crescent
```

This personalizes the block from the user's own history, without any natal chart. Logs created
before v1 have no snapshot and are skipped. The counts cover the logs the client has loaded
(`useLogs()`), not necessarily the full archive.

### 2.5 Widget sync: richer QIE signal
`recordAstrologySignal(...)` accepts a new optional `personal` argument, and its metadata now
includes `timeZone`, `logsTagged`, `logsSameRokuyo` and `logsSameMoonPhase`, alongside the existing
fields and `auspicious`. Downstream QIE patterns, such as the `system` and `cosmic` dependents, can
now tell a familiar ambient day (many past logs under the same conditions) from a novel one. The
signal is still recorded once per day. That day is now keyed on the user-timeZone `dayKey` rather
than the device date, and `localStorage` access is wrapped in try/catch for private mode.
The parameter is optional, so other callers are unaffected.

### 2.6 Logs render: fuller ASTRO line
In `Logs.tsx` the `SYS:` block now shows
`ASTRO: Taian · Full Moon 98% · Horse hour`. Illumination and zodiac hour were already stored on
each log but never shown. Older logs without those fields degrade cleanly.

---

## 3. Features breakdown (current state, after this session)

| # | Feature | Status | Since |
|---|---|---|---|
| F1 | Western sign of the day | live | v1.0.0 (Dec 2025) |
| F2 | Zodiac hour (2-hour animal) | live, user-tz | v1.0.0 → tz in v2 |
| F3 | Rokuyo six-day cycle | live, local-midnight correct | v1.0.0 → fixed v2 |
| F4 | Moon phase + illumination % | live, instant-correct | v1.0.0 → % shown v1 → instant fix v2 |
| F5 | Re-derive every 15 min while the tab is visible | live | v1 (2026-07-27) |
| F6 | QIE Tier 0 `astrology` signal, once per day | live | v1 |
| F7 | `system` and `cosmic` depend on `astrology` in the dependency map | live | v1 |
| F8 | Every log snapshots the ambient reading (`context.astro*`) | live | v1 |
| F9 | `ASTRO:` line in the Logs `SYS:` block | live, fuller | v1 → v2 |
| F10 | Dashboard anchored to the user's saved timeZone | **new** | v2 |
| F11 | Shared `getAstrologyReading` used by client and server | **new** | v2 |
| F12 | Logs resonance line (same rokuyo / same moon phase) | **new** | v2 |
| F13 | Personal resonance + tz in QIE signal metadata | **new** | v2 |
| ✗ | Natal chart / birth data | deliberately not built | n/a |

---

## 4. Verification

```
npm install --legacy-peer-deps   (node_modules absent in fresh container)
npm run build                    → PASS (server tsc + client esbuild)
```

Spot checks with `npx tsx`, run under process `TZ=America/New_York` for the instant 2026-12-04T05:30Z:

| tz | dayKey | hour | rokuyo | moon |
|---|---|---|---|---|
| device (NY) | 2026-12-04 | Rat | Sensho | Waning Crescent 28% |
| America/Los_Angeles | 2026-12-03 | Pig | Shakku | Waning Crescent 28% |
| Asia/Tokyo | 2026-12-04 | Goat | Sensho | Waning Crescent 28% |
| UTC | 2026-12-04 | Rabbit | Sensho | Waning Crescent 28% |
| invalid zone | 2026-12-04 | Rat (fallback) | Sensho | same; `timeZone: null` |

Rokuyo held one value across all 24 local hours. The resonance helper ignores logs whose context is
null or missing.

---

## 5. Files

```
src/shared/utils/astrology.ts          MODIFIED  rokuyo fix + toZonedWallClock, getAstrologyReading, getAstroLogResonance
src/server/utils/logs.ts               MODIFIED  uses shared reading; private wall-clock helper removed
src/client/components/System.tsx       MODIFIED  user-tz reading, resonance line, richer daily signal
src/client/stores/intentionEngine.ts   MODIFIED  recordAstrologySignal gains optional `personal` metadata
src/client/components/Logs.tsx         MODIFIED  ASTRO line adds illumination % and zodiac hour
docs/assembly/2026-12-04_LOT-assembly_astrology-widget-v2.md  ADDED
```

---

## 6. Pending / next sessions

1. **Accurate rokuyo.** Real rokuyo resets with each lunisolar month: `(lunarMonth + lunarDay) % 6`,
   where 0 is Taian. The current value is a simplified continuous six-day cycle, so it will not match
   printed Japanese calendars on most days. Fixing it needs a new-moon and solar-term (中気)
   calculation to number the kyūreki months. That is self-contained in `astrology.ts` and worth a
   dedicated pass with a table of known dates to test against.
2. **QIE pattern on the signal.** Use `auspicious` plus `logsSameRokuyo` with `goals` and
   `intentions`, for example a gentle nudge on Taian days. This needs a full benchmark pass
   (pattern number, wiki, doctrine, lexicon and Field Manual sync). It was deferred in v1 and is
   still deferred.
3. **Resonance beyond loaded logs.** If `useLogs()` is paginated, a small server aggregate
   (`GET /api/logs/astro-resonance`) would count the whole archive.
4. **About page.** The "Astrology Widget" section in `About.tsx` does not yet describe
   timeZone anchoring or the resonance line.
5. `getJapaneseZodiac` and `getMoonEmoji` are still unused. They only fit an opt-in birth-year
   feature, which is outside the ambient-only scope.

---

*LOT Self-Assembly Engine: automated session*
