# LOT Self-Assembly Session Report
## 2026-12-12 | Astrology Widget — v2: Profile timeZone, Guidance, Two-Way Logs Sync

**Branch:** `claude/practical-curie-nd43yc`
**Base commit:** `9f2b88c`
**Previous pass:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted. Everything here comes from reading the repo and running local builds.

---

## MISSION BRIEF

Standing instruction: keep improving the Astrology block (today's zodiac hour,
moon phase and rokuyo, which are ambient conditions and not a personal natal
chart). Make it more personal, keep it in sync with the other widgets and with
Logs entries, and push a full write-up of how it works and what it does each
session.

---

## PHASE 0 — UNDERSTANDING (state at session start)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure isomorphic date-math: hourly zodiac, Western sign, rokuyo, moon phase + illumination |
| Compute + render | `src/client/components/System.tsx` | `astrology` useMemo, 15-min visible-tab tick, two render sites (compact `Astrology:` block + cycling pro block Astrology → Psychology → My Journey → Biofield) |
| Widget sync | `src/client/stores/intentionEngine.ts` | Tier 0 QIE source `astrology`; consumed by `system`, `cosmic`; `recordAstrologySignal()` once per day |
| Logs (write) | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields into every log's `context` JSONB, in the user's saved timeZone |
| Logs (read) | `src/client/components/Logs.tsx` | `SYS:` block prints `ASTRO: rokuyo · moonPhase` |

Problems found:

1. **Rokuyo day-boundary bug (correctness).** `getRokuyo` subtracted epoch ms
   from a `new Date('2000-01-01')` anchor, which is UTC midnight. For any
   timeZone east of UTC, the rokuyo changed hours late. Asia/Tokyo, the home of
   rokuyo, showed **yesterday's rokuyo until 09:00 local**. Dates before 2000
   produced a negative index (`undefined`). `getJapaneseZodiac` had the same
   negative-modulo bug before 1900.
2. **Dashboard and Logs used different clocks.** Logs used the profile
   `timeZone`, but the dashboard used the device clock. `/me` never sent
   `timeZone` to the client (v1 PENDING item).
3. **Logs sync went one way only.** Readings were written into Logs, but the
   widget never read them back.
4. **The display only showed raw data.** There was no meaning line, and the
   time-of-day windows of Sensho, Senpu and Shakku were never shown.

---

## PHASE 1 — BUILD

### 1. Correctness: rokuyo and Japanese zodiac
- `getRokuyo` now counts **calendar days** from the date's own wall-clock fields
  (`Date.UTC(y, m, d)` minus `Date.UTC(2000, 0, 1)`). The result doesn't depend
  on the process timeZone.
- Added a non-negative `mod()` helper, used by `getRokuyo` and `getJapaneseZodiac`.

### 2. A single source for the reading: `getAstrologyReading(now, timeZone)`
New in `astrology.ts`. It returns `{ hourlyZodiac, westernZodiac, rokuyo,
moonPhase, moonIllumination, moonBucket, moonEmoji, auspicious, guidance,
windowNote, dayKey }`.
- `toWallClockInTimeZone(date, tz)` uses only `Intl` (no dayjs), so it runs on
  both client and server. It falls back to the device clock when the timeZone
  is missing or invalid.
- The moon phase is computed from the absolute instant, so it doesn't depend
  on the timeZone. Rokuyo, zodiac hour and sign follow the user's timeZone.
- `getLogContext` (server) and `System.tsx` (client) now **both** call this
  function. The dashboard and the Logs can no longer disagree. The server's
  private `toWallClockDate` helper was removed.

### 3. Personalization: profile timeZone on the dashboard
- `User.useProfileView()` now includes `timeZone`, and `UserProfile.timeZone?`
  was added to the type. The only caller is the user's own `/me`, so this
  exposes nothing to other users.
- `System.tsx` reads `me.timeZone`. A user who travels or uses a device with a
  different timeZone sees the same reading their Logs record.

### 4. Guidance line (both render sites)
A second, dimmed line under the reading:

```
Sagittarius • Ox • Senpu • Waxing Crescent (5%)
Ease in, act later · build · window ahead · Your peak waxing phase
```

- Rokuyo meaning (`ROKUYO_GUIDANCE`): Sensho *Act early*, Tomobiki *Shared plans
  favored*, Senpu *Ease in, act later*, Butsumetsu *Rest, avoid launches*, Taian
  *Good day to begin*, Shakku *Midday only, take care*.
- Moon bucket verb: new → *set intentions*, waxing → *build*, full → *review*,
  waning → *release*.
- `windowNote`: a live hint for rokuyo with a time window. Sensho shows
  morning open/passed, Senpu shows afternoon ahead/open, and Shakku shows the
  11:00–13:00 window. The 15-minute tick keeps it current.

### 5. Logs → Astrology (the missing half of the sync)
`getLogAstrologyResonance(contexts, today)` reads the `astro*` snapshots
already stored in the user's own logs (from the `useLogs()` data the dashboard
already loads, so there's no new request). It returns the total, how many logs
share today's rokuyo and moon bucket, and the user's most frequent moon bucket
and rokuyo. A peak needs at least 6 logs, and ties don't count as a peak. The
summary line works like this:
- today matches the user's most frequent moon bucket → `Your peak waxing phase`
- today matches the user's most frequent rokuyo → `Your most-logged Taian day`
- otherwise → `N of M logs in waxing phase`
- fewer than 6 logs → `N logs with sky context`
- no logs → nothing is shown

### 6. Astrology → QIE (widget sync)
`recordAstrologySignal(…, extras)` signal metadata now also carries
`moonBucket`, `guidance`, `logResonance`, `peakMoonBucket`, `inauspicious`
(Butsumetsu) and `peakAlignment` (today's moon bucket is the user's most
frequent). Other widgets and future QIE patterns can use these without redoing
the math. The once-per-day guard now uses `dayKey` in the user's timeZone, not
the device date, and the localStorage access is wrapped in try/catch.

### 7. Logs rendering
`Logs.tsx` `SYS:` line → `ASTRO: Taian · Waxing Gibbous 78% · Horse hour`.
New log contexts also store `astroMoonBucket` and `astroGuidance`. `context`
is JSONB, so no migration is needed.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps      (deps absent in container; pre-existing peer conflict)
tsx astro-check.ts (scratch, TZ=UTC and TZ=Asia/Tokyo):
  ok anchor Sensho (2000-01-01)        ok day+4 Taian
  ok pre-2000 no negative index        ok pre-1900 Japanese zodiac
  ok Tokyo 01:00 JST → dayKey 2026-12-12, local-day rokuyo, Ox hour
  ok New York same instant → 2026-12-11, Horse hour (11:00 EST)
  ok invalid timeZone → device-clock fallback
  ok resonance peak/summary          ok empty logs → silent
npm run build (client esbuild + server tsc)   PASS
tsc --noEmit -p tsconfig.json                 no new errors in touched lines
                                              (pre-existing errors elsewhere untouched)
```

One build failure happened during the session and was fixed: two sibling
`<div>`s in a ternary branch of the pro layout, now wrapped in a fragment.

---

## PHASE 3 — FULL FEATURES BREAKDOWN (post-session)

| Feature | Status | Where |
|---|---|---|
| Western sun sign of the day | live | `getWesternZodiac` |
| Zodiac hour (12 × 2h animals) | live, profile tz | `getHourlyZodiac` |
| Rokuyo six-day cycle | live, **day-boundary fixed**, profile tz | `getRokuyo` |
| Moon phase + illumination % | live (absolute instant) | `getMoonPhase` |
| Moon bucket (new/waxing/full/waning) | **new** | `getMoonBucket` |
| Guidance line (rokuyo meaning · moon verb) | **new** | `ROKUYO_GUIDANCE`, `getAstrologyReading` |
| Rokuyo time-window hint | **new** | `windowNote` |
| Profile-timeZone personalization (dashboard) | **new** | `/me` → `me.timeZone` |
| Profile-timeZone personalization (Logs) | live since v1 | `getLogContext` |
| 15-min visible-tab refresh | live since v1 | `astrologyTick` |
| Astrology → Logs stamping | live since v1, +bucket/guidance | `LogContext.astro*` |
| Logs → Astrology resonance | **new** | `getLogAstrologyResonance` |
| QIE Tier 0 signal, once per user-tz day | live, enriched | `recordAstrologySignal` |
| Dependents in QIE graph | `system`, `cosmic` | `WIDGET_DEPENDENCY_MAP` |
| Natal chart / birth data | **not implemented, by design** | — |

Data flow:

```
            ┌────────────── getAstrologyReading(now, user.timeZone) ──────────────┐
            │                                                                      │
   server: getLogContext ──► Log.context.astro*  ──(useLogs)──►  client: getLogAstrologyResonance
                                     │                                   │
                              Logs.tsx  SYS/ASTRO                System.tsx Astrology block
                                                                         │
                                                         recordAstrologySignal ──► QIE (system, cosmic)
```

---

## PHASE 4 — DEPLOY

```
Branch: claude/practical-curie-nd43yc
  src/shared/utils/astrology.ts          MODIFIED  (fix + v2 reading/resonance layer)
  src/client/components/System.tsx       MODIFIED  (profile tz, guidance, resonance, signal)
  src/client/stores/intentionEngine.ts   MODIFIED  (signal extras)
  src/client/components/Logs.tsx         MODIFIED  (richer ASTRO line)
  src/server/utils/logs.ts               MODIFIED  (single-source reading)
  src/server/models/user.ts              MODIFIED  (timeZone in own profile view)
  src/shared/types/index.ts              MODIFIED  (UserProfile.timeZone, LogContext bucket/guidance)
  docs/assembly/2026-12-12_LOT-assembly_astrology-widget-v2.md   ADDED
```

No PR opened (the routine pushes to the branch only).

---

## PENDING / NEXT SESSION

- **Rokuyo accuracy (biggest remaining gap).** Real rokuyo is
  `(lunar month + lunar day) mod 6` on the Japanese lunisolar calendar, and it
  resets at each lunar new month. The current function is a continuous six-day
  cycle from a fixed anchor, so it drifts from published Japanese calendars.
  Next pass: compute the lunisolar month and day from the existing moon-age math
  (new-moon instants in JST) and derive the real rokuyo. Validate it against a
  few known calendar dates.
- **QIE pattern.** The signal now has `peakAlignment`, `auspicious` and
  `inauspicious`. A dedicated pattern (for example, nudging toward starting a
  goal on Taian plus the waxing phase, or suggesting rest on Butsumetsu) still
  needs the full self-assembly treatment with wiki, doctrine and Field Manual
  updates.
- **Moon emoji.** `moonEmoji` is computed but not rendered. LOT's text-only
  register argues against showing it. Keep it in the data unless design asks
  for it.
- **Users without a profile timeZone** still get the device clock on the
  dashboard and server time in Logs. Consider sending the device timeZone with
  log writes.

---

*LOT Self-Assembly Engine — automated session*
