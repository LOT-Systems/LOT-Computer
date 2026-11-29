# LOT Self-Assembly Session Report
## 2026-11-29 | Astrology Widget — Personalization + Widget Sync + Logs Sync | v2

**Branch:** `claude/practical-curie-lwjfxf`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / Scheduled (recurring routine)
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

Standing recurring instruction: keep evolving the Astrology block for user
personalization and for sync with other widgets, keep it in sync with Logs
entries, and push a full understanding + features breakdown each session. The
block shows today's zodiac hour, moon phase and rokuyo. These are ambient
conditions, not a personal natal chart.

---

## PHASE 0 — UNDERSTANDING (state at session start = end of v1)

| Piece | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure, isomorphic: `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase` (+ unused `getJapaneseZodiac`, `getMoonEmoji`) |
| Dashboard | `src/client/components/System.tsx` | `astrology` useMemo, re-ticked every 15 min while the tab is visible. Rendered in two places: the compact layout `Block label="Astrology:"` and the cycling pro block (Astrology → Psychology → My Journey → Biofield) |
| QIE bus | `src/client/stores/intentionEngine.ts` | `'astrology'` Tier 0 source; `system` + `cosmic` depend on it; `recordAstrologySignal()` fires once per day |
| Logs (write) | `src/server/utils/logs.ts` `getLogContext(user)` | Every log row's `context` JSONB snapshots `astroRokuyo / astroMoonPhase / astroMoonIllumination / astroHourlyZodiac / astroWesternZodiac`, in the user's saved timeZone |
| Logs (read) | `src/client/components/Logs.tsx` | `SYS:` (system_snapshot) block prints `ASTRO: rokuyo · moonPhase` |

### Gaps found this session

1. **Rokuyo rolled over at UTC midnight, not local midnight.** `getRokuyo`
   took a `getTime()` difference against `new Date('2000-01-01')`, which is
   UTC midnight. Anyone west or east of UTC saw the wrong rokuyo for part of
   every day, and the server-side wall-clock trick made it depend on the
   server's own timeZone too.
2. **Dashboard and journal could disagree.** The server read the user's saved
   `timeZone`, but the dashboard used the device's local time. The v1
   "pending" list already noted this.
3. **The moon was shifted by the timeZone offset on the server.** The
   wall-clock Date was also passed to `getMoonPhase`, which works on absolute
   time. The moon phase is the same everywhere on Earth, so this skewed the
   phase by up to ±14 h.
4. **Logs were written but never read back.** Every entry since v1 has an
   astro snapshot, but nothing used that history. This was the obvious next
   step for personalization.
5. **The `journal` dependency entry didn't list `astrology`,** even though
   every journal entry now carries an astrology snapshot.

---

## PHASE 1 — BUILD

### 1. One shared entry point: `getAmbientReading(date, timeZone)`
`src/shared/utils/astrology.ts`
- `toZonedWallClock(date, tz)` is built on `Intl.DateTimeFormat`, with no
  dayjs plugin, so the same code runs on client and server. If the timeZone
  is missing or invalid it returns the input date unchanged.
- `getAmbientReading()` returns `{ hourlyZodiac, westernZodiac, rokuyo,
  rokuyoGuidance, auspicious, moonPhase, moonIllumination, nextHourlyZodiac,
  nextHourlyZodiacAt, timeZone }`. The calendar fields come from the zoned
  wall clock. The moon comes from the true instant (fixes gap 3).
- `ROKUYO_GUIDANCE` gives a one-line reading of each day (e.g. Taian →
  "Auspicious all day", Butsumetsu → "Rest, go gently").
- `getRokuyo` now counts whole calendar days from the date's own wall-clock
  fields, using `Date.UTC(y, m, d)` minus a `Date.UTC(2000, 0, 1)` anchor. It
  also handles negative day counts (fixes gap 1). For UTC dates the result is
  the same as before.

### 2. Personalization from Logs: `computeAstroResonance(logs, reading)`
This tallies the user's own entries (`note`, `answer`, `emotional_checkin`)
by their `context.astroMoonPhase` and `context.astroRokuyo`. It returns
`tagged`, `samePhase`, `sameRokuyo`, `topPhase`, `topRokuyo` and
`inPersonalPhase`. The personalization is behavioral: the more the user
writes, the more the block reflects *their* rhythm. It needs no birth data
and no new storage.

### 3. Dashboard (`System.tsx`)
- Reads `me.timeZone` and calls `getAmbientReading(now, me.timeZone)`, so
  the dashboard and the journal snapshot are always the same computation
  (fixes gap 2).
- Both render sites share one `astrologyDetail` fragment:
  - Line 1 (unchanged): `Sagittarius • Horse • Tomobiki • Waning Gibbous (79%)`
  - Line 2 (new, dimmed): `Shared plans favored • Next: Goat at 13:00`
    (follows the 12h/24h setting)
  - Line 3 (new, dimmed, only after ≥3 tagged logs):
    `Your phase • 12 of 31 logs` when today's moon phase is the user's
    most-logged one, otherwise `4 of 31 logs this phase • Most: Full Moon`
- `localStorage` access is now wrapped in try/catch, so private windows or
  blocked storage can't break the dashboard.

### 4. Widget sync (QIE)
`src/client/stores/intentionEngine.ts`
- `recordAstrologySignal(..., resonance?)` now adds `resonanceTagged`,
  `inPersonalPhase`, `personalPhase`, `personalRokuyo` and `timeZone` to the
  `ambient_reading` signal metadata. Downstream widgets can now tell an
  ambient full moon apart from the user's own phase.
- `WIDGET_DEPENDENCY_MAP.journal` now includes `'astrology'` (fixes gap 5),
  so `getWidgetsDependingOn('astrology')` reaches `journal`, `system` and
  `cosmic`.
- The once-per-day signal now also depends on `astroResonance.tagged`, so the
  first signal of the day carries resonance once logs have loaded.

### 5. Logs sync
- `server/utils/logs.ts` now calls the shared `getAmbientReading()`. The local
  `toWallClockDate` helper is removed. A new field `astroAuspicious` was
  added (also added to the `LogContext` type).
- `Logs.tsx` `SYS:` line: `ASTRO: Taian · Full Moon 98% · Horse hour`. It
  now shows illumination and the zodiac hour, and tolerates older entries
  that don't have them.

---

## PHASE 2 — TEST

```
npm install --legacy-peer-deps --ignore-scripts   (node_modules absent in container)
npm run server:build   -> PASS
npm run client:build   -> PASS (only pre-existing duplicate-key warnings in badges.ts)
tsc --noEmit (full)    -> 128 errors before == 128 after (all pre-existing, none new)
```

Ad-hoc script check of the shared functions (`npx tsx`), at instant
`2026-11-29T03:30Z`:
- `America/Los_Angeles` → Nov 28 19:30 → Dog hour, Sensho, next Pig at 21
- `Asia/Tokyo` → Nov 29 12:30 → Horse hour, Tomobiki, next Goat at 13
  (consecutive days, so consecutive rokuyo: correct)
- Invalid zone → device-local fallback, `timeZone: null`
- Rokuyo anchors: 2000-01-01 Sensho, 2000-01-05 Taian, 1999-12-31 Shakku
- Resonance: ignores `user_login` and logs without context, and picks the
  correct top phase and rokuyo

The UI was not run in a browser (that needs a DB/session). The render change
is two dimmed `<div>` lines in an existing Block.

---

## PHASE 3 — FEATURES BREAKDOWN (Astrology block, post-v2)

| Feature | Since | Notes |
|---|---|---|
| Western sign, 2-hour zodiac animal, rokuyo, moon phase + illumination % | v0/v1 | Pure date math, no API |
| 15-min recompute, paused while the tab is hidden | v1 | |
| **User timeZone-aware dashboard** | **v2** | `me.timeZone`, falls back to device-local |
| **Rokuyo rolls over at local midnight** | **v2** | Bug fix |
| **Moon from the true instant** | **v2** | Bug fix (server skew) |
| **Rokuyo guidance line** | **v2** | `ROKUYO_GUIDANCE` |
| **Next zodiac hour + start time** | **v2** | Follows the 12h/24h setting |
| **Personal resonance from Logs** | **v2** | Phase/rokuyo tallies of the user's own entries |
| QIE Tier 0 source → system, cosmic, **journal** | v1/**v2** | |
| `ambient_reading` signal + **resonance metadata** | v1/**v2** | Once per day |
| Every log snapshots astro context (+ **`astroAuspicious`**) | v1/**v2** | Same function as the dashboard |
| Journal `SYS:` shows **illumination + hour** | v1/**v2** | |
| Natal chart (birth date/time/place) | — | Not built, by design: ambient-only |

---

## PHASE 4 — DEPLOY

```
Branch: claude/practical-curie-lwjfxf
  src/shared/utils/astrology.ts            MODIFIED  (getAmbientReading, computeAstroResonance, rokuyo fix)
  src/server/utils/logs.ts                 MODIFIED  (uses shared reading, +astroAuspicious)
  src/shared/types/index.ts                MODIFIED  (+astroAuspicious)
  src/client/components/System.tsx         MODIFIED  (tz-aware, guidance, next hour, resonance)
  src/client/stores/intentionEngine.ts     MODIFIED  (resonance metadata, journal dep)
  src/client/components/Logs.tsx           MODIFIED  (richer ASTRO line)
  docs/assembly/2026-11-29_LOT-assembly_astrology-widget-v2.md  ADDED
```

---

## PENDING / FUTURE WORK (for v3)

- **QIE pattern** keyed on `inPersonalPhase` or `auspicious` together with
  `goals`/`intentions`: for example, a gentle nudge to revisit an intention
  on the user's own phase. This needs a full self-assembly pass (pattern
  number, wiki, doctrine, Field Manual).
- **Mood × phase resonance:** `emotional_checkin` logs carry an emotional
  state in their metadata. Tallying mood by moon phase would show "you tend
  to feel calm around the Waxing Crescent".
- **Logs filter:** let the journal filter entries by moon phase or rokuyo
  (the data is already in `context`).
- The 15-min tick can lag a zodiac-hour change by up to 15 min. A timer
  aligned to `nextHourlyZodiacAt` would be exact.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused.

---

*LOT Self-Assembly Engine — automated session*
