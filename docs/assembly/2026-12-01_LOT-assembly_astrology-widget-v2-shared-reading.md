# LOT Self-Assembly Session Report
## 2026-12-01 | Astrology Widget — v2 · One Shared Reading · Logs Resonance

**Branch:** `claude/practical-curie-4vtifi`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)

---

## MISSION BRIEF

Standing instruction: evolve the Astrology block (today's zodiac hour, moon
phase, rokuyo — ambient conditions, not a personal natal chart) for user
personalization and synchronization with other widgets; keep it synchronized
with Logs entries; push a full understanding + features breakdown each session.

---

## PHASE 0 — UNDERSTANDING (state found at session start)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure isomorphic date math: zodiac hour, Western sign, rokuyo, moon phase/illumination |
| Dashboard | `src/client/components/System.tsx` | Inline `Astrology:` block in two layouts (compact + cycling Astrology → Psychology → My Journey → Biofield). 15-min recompute tick, paused off-tab |
| Signal bus | `src/client/stores/intentionEngine.ts` | Tier 0 `astrology` QIE source; feeds `system`, `cosmic`; one `ambient_reading` signal per day |
| Logs | `src/server/utils/logs.ts` → `getLogContext()` | Stamps `astro*` fields onto every Log's `context` JSONB |
| Journal render | `src/client/components/Logs.tsx` | `SYS:` block prints `ASTRO: {rokuyo} · {moonPhase}` |

### Problems found

1. **Rokuyo day-boundary bug.** `getRokuyo()` subtracted `getTime()` from
   UTC-midnight 2000-01-01, so the rokuyo flipped at **UTC midnight**, not
   local midnight: 4 pm in Los Angeles, 7 pm in New York. The block showed
   tomorrow's rokuyo all evening.
2. **Dashboard and Logs could disagree.** The dashboard read device-local
   time and the server read the user's saved `timeZone`, through two
   separate code paths. A user on a device set to a different zone, or anyone
   affected by bug 1, saw one rokuyo on screen and another stamped on their
   log.
3. **Moon phase on the server was skewed.** The server passed a timezone-shifted
   wall-clock `Date` into `getMoonPhase()`, which uses absolute time. That
   moved the phase by the user's UTC offset (up to ±14 h).
4. **No personalization from the user's own data.** Logs had been collecting
   astro snapshots since v1, but nothing read them back.

---

## PHASE 1 — BUILD

### 1. One shared reading: `getAmbientReading(instant, timeZone)`

New in `src/shared/utils/astrology.ts`, used by **both** the dashboard and
`getLogContext()`. A log now records exactly the reading the user saw on screen.

- Calendar values (zodiac hour, Western sign, rokuyo) are read from the
  wall-clock in `timeZone` via the new `toZonedWallClock()` (Intl-only,
  isomorphic; falls back to the instant itself if the zone is invalid or
  missing).
- The moon phase is computed from the **true instant** (fixes bug 3).
- Returns `{ westernZodiac, hourlyZodiac, rokuyo, rokuyoGuidance, auspicious,
  moonPhase, moonIllumination, moonEmoji, localDate }`.

### 2. Rokuyo fix

`getRokuyo()` now counts whole **local calendar days** using `Date.UTC(y, m, d)`
and takes a non-negative modulo, so it is also safe for dates before 2000.

### 3. Dashboard reads the user's saved timeZone

- `UserProfile` gains an optional `timeZone`, and `useProfileView()` now
  includes it in the `/me` payload. The change is additive; the field was
  already stored on `User`.
- `System.tsx` computes `getAmbientReading(new Date(), me.timeZone)` and
  recomputes on the 15-minute tick or when the zone changes.

### 4. Personalization: rokuyo guidance + Logs resonance

- `getRokuyoGuidance()` gives each rokuyo a short meaning, for example Sensho →
  "Morning favored" and Taian → "Auspicious all day".
- `getAstroLogResonance(logs, reading)` counts the user's past logs that were
  written under today's moon phase and today's rokuyo, using the `context`
  snapshots v1 began storing.
- New second line under the Astrology block (`AstroDetail`, dimmed), for
  example: `Quiet day, go slow • 7 logs under Waning Gibbous`. The count
  only appears once at least one matching log exists.

### 5. Widget sync (QIE)

`recordAstrologySignal(reading, resonance)` now takes the whole reading.
The `ambient_reading` signal metadata gains `rokuyoGuidance`, `localDate`,
`moonPhaseLogs` and `rokuyoLogs`, so downstream widgets (`cosmic`, `system`,
future patterns) can react to how the user has engaged under similar
conditions, not just the conditions themselves. Each day is now keyed on
the reading's own `localDate` in the user's zone, and all localStorage access
is wrapped in try/catch.

### 6. Logs sync

- `getLogContext()` uses the shared reading and stores a new
  `astroAuspicious` boolean in `LogContext`. `context` is JSONB, so no
  migration is needed.
- The journal `SYS:` line now prints illumination and zodiac hour:
  `ASTRO: Taian · Full Moon (98%) · Horse hour`.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps   (container had no node_modules; pre-existing peer conflict)
npm run build                    -> PASS (client esbuild + server tsc)
tsc --noEmit (full project)      -> 104 errors before, 104 after: none new; the one this
                                    session introduced (me.timeZone) was fixed by typing UserProfile
```

Smoke test, instant `2026-12-02T01:30Z`:

| Zone | localDate | Hour | Rokuyo | Moon |
|---|---|---|---|---|
| America/Los_Angeles | 2026-12-01 | Rooster | Butsumetsu | Waning Gibbous 50% |
| Asia/Tokyo | 2026-12-02 | Snake | Taian | Waning Gibbous 50% |
| `Bad/Zone` | falls back to the instant, no throw | | | |

The moon phase matches across zones because it is a global value. The rokuyo
advances on the local day, so the bug-1 behavior is gone. Resonance counting
skips logs whose `context` is null.

---

## PHASE 3 — FEATURES BREAKDOWN (current state, post-session)

| Feature | Status |
|---|---|
| Western sign · zodiac hour · rokuyo · moon phase + illumination | Live, both layouts |
| Rokuyo plain-language guidance | **New (v2)** |
| Reading in the user's saved timeZone (dashboard) | **New (v2)**; v1 only did this for Logs |
| Single shared reading for dashboard and Logs | **New (v2)** |
| Correct local-midnight rokuyo rollover | **Fixed (v2)** |
| Moon phase from the true instant (server) | **Fixed (v2)** |
| Recompute every 15 min, paused off-tab | v1 |
| Logs-derived resonance ("N logs under {moon}") | **New (v2)** |
| QIE Tier 0 `astrology` signal, daily | v1, enriched in v2 (guidance, localDate, resonance counts) |
| Every Log stamped with ambient reading | v1 (+ `astroAuspicious` in v2) |
| Journal `SYS:` ASTRO line | v1, extended in v2 (illumination, hour) |
| Natal chart / birth data | **Not implemented, by design** |

---

## PHASE 4 — FILES

```
src/shared/utils/astrology.ts          rokuyo fix; getRokuyoGuidance, toZonedWallClock,
                                       getAmbientReading, getAstroLogResonance
src/server/utils/logs.ts               uses getAmbientReading; +astroAuspicious
src/server/models/user.ts              profile view exposes timeZone
src/shared/types/index.ts              UserProfile.timeZone?, LogContext.astroAuspicious?
src/client/components/System.tsx       shared reading in user tz; AstroDetail line; enriched signal
src/client/stores/intentionEngine.ts   recordAstrologySignal(reading, resonance)
src/client/components/Logs.tsx         richer ASTRO line
docs/assembly/2026-12-01_LOT-assembly_astrology-widget-v2-shared-reading.md
```

---

## PENDING / NEXT SESSION

- **QIE pattern** that reacts to `astrology` together with `goals`/`intentions`
  (for example, a nudge on Taian days, or "you tend to write more under Full
  Moon" once `moonPhaseLogs` crosses a threshold). The signal now carries
  everything this needs. Still deferred to a dedicated benchmark pass, which
  needs a pattern number plus wiki, lexicon and Field Manual sync.
- **Logs filter:** let a user tap the resonance line to filter the journal to
  entries under the same moon phase.
- **Rokuyo accuracy:** the six-day cycle is still the simplified Gregorian
  approximation. True rokuyo resets on each lunisolar month (old calendar), so
  it drifts from printed Japanese calendars. Consider a lunisolar-month table.
- `moonEmoji` is now part of the reading but not rendered; that is a design
  call (the block is text-only today).
- `getJapaneseZodiac` (year animal) remains unused while the feature stays
  ambient-only.

---

*LOT Self-Assembly Engine — automated session*
