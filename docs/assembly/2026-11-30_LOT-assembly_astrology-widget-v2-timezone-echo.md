# LOT Self-Assembly Session Report
## 2026-11-30 | Astrology Widget v2 — TimeZone Personalization + Lunar Echo from Logs

**Branch:** `claude/practical-curie-ocwzxd`
**Base commit:** `9f2b88c`
**Previous session:** `2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (zodiac hour, moon
phase, rokuyo; ambient conditions, not a natal chart) for user personalization
and sync with other widgets, keep it in sync with Logs entries, and push a full
understanding + features breakdown each session.

---

## PHASE 0: UNDERSTANDING (state at session start = v1)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure isomorphic readers: hour animal, Western sign, rokuyo, moon phase/illumination, year animal, moon emoji |
| Dashboard compute | `src/client/components/System.tsx` | `astrology` useMemo, re-ticked every 15 min while the tab is visible |
| Render sites | `System.tsx` | (A) compact layout `Astrology:` block; (B) pro layout cycling block Astrology → Psychology → My Journey → Biofield |
| Widget sync | `src/client/stores/intentionEngine.ts` | Tier 0 QIE source `astrology`; dependency of `system` and `cosmic`; `recordAstrologySignal()` once per day |
| Logs sync | `src/server/utils/logs.ts` `getLogContext()` | Every log's `context` JSONB carries `astroRokuyo / astroMoonPhase / astroMoonIllumination / astroHourlyZodiac / astroWesternZodiac` |
| Logs render | `src/client/components/Logs.tsx` | `SYS:` block prints `ASTRO: rokuyo · moon` |

### Defects found while re-reading v1

1. **Rokuyo flipped at UTC midnight, not local midnight.** `getRokuyo` diffed
   raw milliseconds against `new Date('2000-01-01')` (UTC midnight). A user in
   Los Angeles saw tomorrow's rokuyo from 4 PM local time.
2. **Server moon phase was skewed by the user's UTC offset.** v1 passed a
   zone-shifted "wall-clock" Date into `getMoonPhase`. Moon age depends on the
   real instant, so phase/illumination in Logs could be off by up to ±14 h.
3. **Dashboard and Logs could disagree.** The dashboard used the device clock
   and Logs used the profile `timeZone`, so a reading could differ between the
   two (v1 listed this as pending work).
4. **The daily QIE signal was keyed by device-local date**, and
   `localStorage` access had no try/catch (throws in some private modes).

---

## PHASE 1: BUILD

### 1. One shared reading: `getAstrologyReading(instant, timeZone)`
`src/shared/utils/astrology.ts`
- `toZonedWallClock()` uses `Intl.DateTimeFormat` to get the user's wall
  clock in any IANA zone. It runs the same way in the browser and on the
  server, and falls back to runtime-local time if the zone is missing or invalid.
- `getAstrologyReading()` returns `{hourlyZodiac, westernZodiac, rokuyo,
  rokuyoGuidance, moonPhase, moonIllumination, moonEmoji, auspicious, dateKey,
  timeZone}`. The hour, sign, rokuyo and day key come from the wall clock;
  the moon comes from the real instant.
- `ROKUYO_GUIDANCE` gives a plain-language line for each day quality
  (e.g. Taian → "Auspicious all day", Butsumetsu → "Rest, avoid launches").
- `getRokuyo` now counts local calendar days (fixes defect 1). The
  `(x % 6 + 6) % 6` keeps it correct for dates before the epoch.

### 2. Personalization: the dashboard follows the profile timeZone
`System.tsx`: the block now reads `getAstrologyReading(new Date(), me.timeZone)`,
so the dashboard and every Logs ASTRO snapshot use the same zone (fixes defect 3).

### 3. Sync with Logs: Lunar Echo
`getAstrologyEcho(logs, reading)` is a pure function over the user's own Logs.
Since v1, every log already stores the ambient reading in `context.astro*`.
The echo counts past entries written under the **current moon phase** and the
**current rokuyo**, and finds the most frequent `emotionalState` in
`emotional_checkin` logs under each. Entries from today are excluded so the day
doesn't echo itself. It needs at least 2 mood samples before claiming a pattern.

The block gains a second, dimmed line:

```
Sagittarius • Dog • Butsumetsu • Waning Gibbous (59%)
Rest, avoid launches • Past Waning Gibbous moons: mostly calm
```

Fallback order: moon mood → rokuyo mood (`Past Taian days: mostly hopeful`) →
plain count (`4 past entries under Full Moon`) → guidance only.

### 4. Widget sync: richer QIE signal
`recordAstrologySignal(…, personal?)` adds an optional `personal` payload:
`dateKey`, `echoMoonEntries`, `echoMoonMood`, `echoRokuyoMood`. Downstream
`cosmic` / `system` widgets and future patterns can now key on the user's own
lunar mood history, not only the ambient reading. The signal is recorded once
per **user-timeZone** day (`astrology.dateKey`), and the storage calls are now
wrapped in try/catch (fixes defect 4). The signature stays backward-compatible.

### 5. Logs: server snapshot and render
- `logs.ts`: `getLogContext` uses the shared reading (fixes defect 2), removes
  the ad-hoc `toWallClockDate`, and adds `astroAuspicious` (Taian flag) to
  `LogContext`.
- `Logs.tsx`: `SYS:` now prints `ASTRO: Taian · Full Moon 98% · Horse hr`.
  `BIO [...]` emotional check-ins now show a dimmed `moon · rokuyo` line, so the
  echo's raw data is visible in the journal.

---

## PHASE 2: TEST

```
helper smoke test (tsx, TZ=UTC)
  2026-12-01T05:00Z  LA    → dateKey 2026-11-30, hour Dog
                     Tokyo → dateKey 2026-12-01, hour Goat, Butsumetsu
  7 consecutive local days → Senpu,Butsumetsu,Taian,Shakku,Sensho,Tomobiki,Senpu  (clean 6-cycle)
  invalid tz "Not/AZone"   → falls back, no throw
  echo, 3 calm check-ins under same phase → "Past Waning Gibbous moons: mostly calm"
  echo, empty logs         → line null
npm run server:build  → PASS
npm run client:build  → PASS (pre-existing duplicate-key warning in badges.ts only)
tsc --noEmit (client) → 104 errors before, 104 after: 0 new (all pre-existing strictness debt)
```

Note: after the rokuyo fix, users west or east of UTC may see a different
rokuyo for part of the day than before. That is the fix working: it now changes
at their local midnight.

---

## PHASE 3: FEATURES BREAKDOWN (current state, v2)

| Feature | Since | Detail |
|---|---|---|
| Zodiac hour (12 × 2 h animals) | v0 | user-timeZone wall clock |
| Western sun sign of the day | v0 | user-timeZone wall clock |
| Rokuyo six-day cycle | v0 → fixed v2 | local-calendar-day based; simplified (not lunisolar) |
| Rokuyo guidance line | **v2** | `ROKUYO_GUIDANCE` |
| Moon phase + illumination % | v1 → fixed v2 | real instant, 8 phases |
| Freshness | v1 | 15-min re-tick, paused off-tab |
| Profile timeZone personalization | **v2** | dashboard = Logs = `me.timeZone` |
| Lunar / Rokuyo Echo | **v2** | personal mood history under the same sky, from Logs |
| QIE Tier 0 source `astrology` | v1 | deps of `system`, `cosmic` |
| QIE personal payload | **v2** | `dateKey`, echo counts/moods |
| Logs context snapshot | v1 → v2 | + `astroAuspicious`; shared reading |
| Logs render | v1 → v2 | `SYS:` full ASTRO line; `BIO:` moon · rokuyo |
| Natal chart / birth data | never | out of scope by design |

### Data flow
```
            ┌──────── shared/utils/astrology.ts ────────┐
            │ getAstrologyReading(instant, timeZone)    │
            │ getAstrologyEcho(logs, reading)           │
            └───────┬───────────────────────┬───────────┘
   server: getLogContext(user)        client: System.tsx (me.timeZone)
        │ context.astro*                  │ block line 1 + 2
        ▼                                 ▼
   Log rows (JSONB) ──── useLogs() ──► Echo ──► recordAstrologySignal(personal)
        │                                           │
   Logs.tsx SYS:/BIO: render              QIE Tier 0 → system, cosmic
```

### Files changed
```
src/shared/utils/astrology.ts          rokuyo fix + reading/echo/guidance
src/server/utils/logs.ts               shared reading, moon fix, astroAuspicious
src/shared/types/index.ts              LogContext.astroAuspicious
src/client/components/System.tsx       timeZone reading, echo line, tz-day signal
src/client/stores/intentionEngine.ts   recordAstrologySignal personal payload
src/client/components/Logs.tsx         richer ASTRO line, BIO moon · rokuyo
docs/assembly/2026-11-30_LOT-assembly_astrology-widget-v2-timezone-echo.md  ADDED
```

---

## PENDING / NEXT SESSION CANDIDATES

- **QIE pattern on the echo:** a composite pattern combining
  `astrology.echoMoonMood` with `mood`/`intentions` (e.g. a gentle note when
  today's phase historically ran "anxious"). This needs a pattern number plus
  wiki/Field Manual sync, so it belongs in a dedicated benchmark pass.
- **Cosmic widget consumption:** `cosmic` is declared dependent on `astrology`
  but doesn't yet read the signal metadata. The next step is to surface
  `auspicious` / echo there.
- **Rokuyo accuracy:** the current cycle is simplified. True rokuyo follows the
  lunisolar month/day (`(month + day) % 6`) and needs a lunisolar conversion table.
- **Echo window:** `useLogs()` returns only the loaded page of logs. A server
  aggregate over full history would make the echo stronger for long-time users.
- `getJapaneseZodiac` is still unused, kept for a possible opt-in "year animal".

---

*LOT Self-Assembly Engine: automated session*
