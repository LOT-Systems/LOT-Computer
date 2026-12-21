# LOT Self-Assembly Session Report
## 2026-12-21 | Astrology Widget v5: True Sky · Lunisolar Rokuyo · Lunation Journey

**Branch:** `claude/practical-curie-ajkwo4`
**Base:** `claude/practical-curie-hbbjsr` (`6437859`), which holds v2 + v3 + v4 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27_…personalization-sync.md` · v2 `2026-12-15_…-v2.md` · v3 `2026-12-16_…-v3.md` · v4 `2026-12-17_…-v4.md` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

The standing instruction:

- Keep evolving the Astrology block: today's zodiac hour, moon phase and rokuyo. These are **ambient conditions, not a personal natal chart**.
- Personalize it for the user and keep it in sync with other widgets and with Logs entries.
- Push a full understanding and features breakdown each session.

### Continuity note (important, read first)

None of v2 to v4 has been merged to `master`. Worse, the runs on Dec 18, 19 and 20 (`practical-curie-4fbfgo`, `-dn1g0k`, `-x53yuc`) each started again from `master` and rebuilt their own "v2". So the repo now has **four separate, partly overlapping astrology branches**.

This run picked the longest chain (`hbbjsr`: v2 → v3 → v4) and built v5 on top of it. It also ported the best idea from the side branches: the true-moon and lunisolar math from `4fbfgo`, reworked to fit the v4 API.

**This branch (`claude/practical-curie-ajkwo4`) is a superset of every earlier astrology pass and is the one to merge.** The three side branches can be closed. Until a merge happens, the next run should start from this branch, not from `master`.

---

## PART 1: UNDERSTANDING (full system map, post-v5)

The Astrology block is not a standalone component. It is inlined in the main dashboard, `src/client/components/System.tsx`. One pure, isomorphic module feeds it, and the server uses the same module.

| Layer | Location | Role |
|---|---|---|
| Math (legacy) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase` (`getJapaneseZodiac` and `getMoonEmoji` are unused) |
| Math (v2) | same file | `getWallClock`, `getRokuyoForCalendarDate`, `getRokuyoWindow`, `getAmbientReading`, `getAstroLogAffinity` |
| Math (v3) | same file | `getDaysUntilRokuyo`, `getRokuyoForecast`, `getLunarEcho` |
| Math (v4) | same file | `getLunarCountdown`, `formatLunarCountdown`, `getLunarMoodProfile`, `POSITIVE_EMOTIONAL_STATES` |
| Math (**v5**) | same file, last section | Astronomical core: `truePhaseJD`, `solarLongitude`, `lunationAtOrBefore` (private). Exported: `getLunarDate`, `formatLunarDate`, `getLunarDateForDayKey`, `getMoonAge`, `getLunationJourney`, `rokuyoOfStamp`, `getFlatRokuyoForCalendarDate` |
| Dashboard compute | `System.tsx` `astrology` useMemo | `getAmbientReading(now, me.timeZone)`, recomputed every 15 minutes while the tab is visible |
| Dashboard personalization | `System.tsx` | `astroAffinity`, `astroPersonalLine`, `lunarEcho`, `lunarMood`, `astroEchoLine`. **v5:** `lunationJourney`, `psychologyAmbientLine` |
| Render site A | compact layout, `Block label="Astrology:"` | Line 1: reading **with lunar date** and countdown · Line 2: window, affinity, forecast · Line 3: Logs echo and Lunar Mood |
| Render site B | "pro" layout, cycling Astrology → Psychology → My Journey → Biofield | Astrology face as above. **v5:** the Psychology and My Journey faces now read astrology too |
| Signal bus (QIE) | `src/client/stores/intentionEngine.ts` | Tier 0 source `astrology`. `recordAstrologySignal` sends `ambient_reading` once per dayKey after Logs load. `getLatestAstrologyReading()`. 5 P-ASTRO patterns |
| Widget consumer | `src/client/components/CosmicUpdateWidget.tsx` | Reads `getLatestAstrologyReading()` for the moon motif and captions. It now gets the true-moon phase with no code change |
| Logs write | `src/server/utils/logs.ts` `getLogContext(user)` | `astro*` snapshot on every log's `context` JSONB. **v5:** adds `astroLunarDate` and `astroRokuyoModel` |
| Logs type | `src/shared/types/index.ts` `LogContext` | `astroRokuyo`, `astroRokuyoWindow`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac`, `astroDayKey`, `astroMoonAge`, **`astroLunarDate`**, **`astroRokuyoModel`** |
| Logs read | `src/client/components/Logs.tsx` `SYS:` block | `ASTRO:` line. **v5:** the lunar date follows the rokuyo, e.g. `ASTRO: Taian 11/13 (favored) · Snake hr · Waxing Gibbous 91% · moon day 13` |
| Tests | `scripts/tests/test-astrology.ts` (`npm run test:astrology`) | **41 checks** (24 from v2 to v4, 4 of them rewritten for the new calendar; 17 new) |

### Data flow (v5)

```
           ┌──────────────────── shared/utils/astrology.ts ─────────────────────┐
           │ v5 core: Meeus true new/full moons · solar terms · 旧暦 lunar date │
           │   ├─ getMoonPhase / getLunarCountdown / getMoonAge  (true moon)    │
           │   └─ getRokuyoForCalendarDate  ((lunar month + day) % 6)           │
           │ getAmbientReading (+ lunarDate) · affinity (rokuyoOfStamp)         │
           │ echo · Lunar Mood · v5: getLunationJourney                         │
           └──────┬──────────────────────────────────────────────┬─────────────┘
                  │                                              │
 client: System.tsx (me.timeZone)                     server: getLogContext(user)
  ├─ Astrology face: "Taian (11/13) • Waxing Gibbous    stamps astro* + astroLunarDate
  │    (91%, full in 3d)"                                     + astroRokuyoModel
  ├─ Psychology face: "Under Waxing Gibbous: mostly calm"        │
  ├─ My Journey face: "5 moons logged • 3 in a row • 12 this moon"│
  │        ▲ useLogs() ◄──────────────────────────────── Log.context.astro*
  └─ recordAstrologySignal (once per dayKey)                     │
        └─► QIE Tier 0 'astrology' (+ lunar date, journey)       ▼
              ├─ getLatestAstrologyReading() ──► CosmicUpdateWidget
              └─ P-ASTRO patterns ──► intentions / selfcare / journal
                                                    Logs.tsx: ASTRO: Taian 11/13 …
```

---

## PART 2: WHAT CHANGED THIS SESSION (v5)

### 1. True moon (fixes a v4 known limit)

v1 to v4 placed the moon on a mean 29.53-day cycle counted from one new moon in January 2000. Real lunations vary by more than half a day, so phase names, illumination and "full today" could be up to about 14 hours off.

v5 adds a small dependency-free astronomical core:

- `truePhaseJD(k, full)` computes the true new moon or full moon of lunation `k`, using Meeus *Astronomical Algorithms* ch. 49 periodic terms (accurate to about a minute).
- `getMoonAge(date)` returns the age since the last true new moon and the length of that lunation.
- `getMoonPhase` keeps the same eight names, but scales each window to the real lunation length.
- `getLunarCountdown` counts down to the true full or new moon, not to the midpoint of a mean cycle.

Checked against published times: new moon 2026-12-09 ~00:52 UTC, full moon 2026-12-24 ~01:28 UTC.

**This is an announced change.** Phase names logged near a boundary before v5 may differ from what v5 would compute for the same instant. Old stamps are left as they were.

### 2. Lunisolar rokuyo (fixes the other v4 known limit)

Real rokuyo is defined on the Japanese lunisolar calendar (旧暦): `(lunar month + lunar day) % 6`. It **resets at every new moon**. Lunar 1/1 is always Sensho. v2 to v4 used a flat 6-day cycle from 2000-01-01, which drifts away from printed Japanese calendars after the first month boundary.

- `getLunarDate(y, m, d)` gives the lunisolar month, day and leap-month flag. It uses true new moons and the principal solar terms (中気), evaluated in JST as printed calendars are. A month with no principal term is a leap month.
- `getRokuyoForCalendarDate` (same name, same callers) now derives from the lunar date. Results are memoized because the forecast and Logs reads call it repeatedly.
- `getFlatRokuyoForCalendarDate` keeps the old flat cycle for comparing old stamps.
- `getDaysUntilRokuyo` now walks 14 days instead of 6, because a reset at the month boundary can skip a rokuyo.

Verified: lunar new year 2025-01-29 and 2026-02-17 are Sensho. 2025-01-01 is lunar 12/2 (Sensho). 2023 has a leap 2nd month starting 2023-03-22. 2026-12-09 is lunar 11/1, and today, 2026-12-21, is 11/13, Taian.

### 3. Lunar date on the widget and in Logs

- `AmbientReading` gains `lunarDate` (e.g. `"11/13"`), `lunarMonth` and `lunarDay`.
- Line 1 of the Astrology face shows it next to the rokuyo it produces: `Sagittarius • Snake • Taian (11/13) • Waxing Gibbous (91%, full in 3d)`.
- Every new log entry is stamped `astroLunarDate` and `astroRokuyoModel: 'lunisolar'`. The Logs `ASTRO:` line shows the lunar date after the rokuyo. No migration is needed because `context` is JSONB.

### 4. Personal affinity across the calendar switch

If old and new stamps were counted together, a user's "most-logged rokuyo" would be split across two calendars. `rokuyoOfStamp(context)` fixes this inside `getAstroLogAffinity`:

- A v5 stamp (`astroRokuyoModel: 'lunisolar'`) is trusted as recorded.
- A v2 to v4 stamp that has an `astroDayKey` gets its rokuyo **re-derived** from that day under the lunisolar model.
- A v1 stamp with no dayKey keeps what it recorded.

The user's existing history therefore carries over into the corrected calendar right away.

### 5. Lunation Journey (Logs → My Journey face)

`getLunationJourney(logs, todayKey)` counts the user's entries by lunar month (new moon to new moon). It dates each entry by `astroDayKey`, or by the `createdAt` date for entries older than the stamps, so it works on the **whole** history. It returns:

- `lunationsLogged`: distinct lunar months with at least one entry
- `thisMoonEntries` and `lastMoonEntries`
- `moonStreak`: consecutive lunar months with entries, ending at this one or the last one

The My Journey face of the cycling block adds a line such as `5 moons logged • 3 in a row • 12 this moon`.

### 6. Widget sync: the Psychology face reads astrology

Before v5, only the Astrology face of the cycling block used the reading. The Psychology face now adds a second line:

- With enough check-in history: Lunar Mood, e.g. `Under Waxing Gibbous: mostly calm`.
- Otherwise: the rokuyo hint for right now, e.g. `Taian: Auspicious all day`.

### 7. QIE signal enriched

`ambient_reading` metadata gains `lunarDate`, `lunarMonth`, `lunarDay`, `lunationsLogged`, `moonStreak` and `thisMoonEntries`. Any widget can read them through `getLatestAstrologyReading()`. Cosmic Update and the P-ASTRO patterns pick up the true-moon phase and countdown automatically.

---

## PART 3: FEATURES BREAKDOWN (current state)

| # | Feature | Since | Where it shows |
|---|---|---|---|
| F1 | Western zodiac (season) | original | Line 1 |
| F2 | Hourly zodiac (2-hour animal), timeZone-aware | orig → v2 | Line 1, Logs |
| F3 | Rokuyo, calendar-correct | orig → v2 → **v5 (lunisolar)** | Line 1, Logs |
| F4 | Moon phase + illumination % | v1 → v2 → **v5 (true moon)** | Line 1, Logs |
| F5 | 15-minute recompute, paused while the tab is hidden | v1 | — |
| F6 | Rokuyo time window + hint | v2 | Line 2, Logs, QIE, **Psychology face** |
| F7 | Readings anchored to the profile timeZone | v2 | Whole block + Logs.tsx |
| F8 | Personal rokuyo affinity from Logs | v2 → **v5 (re-derived across the calendar switch)** | Line 2, QIE |
| F9 | QIE Tier 0 `astrology` signal, once per dayKey | v1 → v3 → v4 → **v5 (enriched)** | Bus |
| F10 | Astro snapshot on every log entry | v1 → v2 → v4 → **v5 (+lunar date, model)** | `Log.context` |
| F11 | Pure-function test suite | v2 → v3 → v4 → **v5 (41 checks)** | `npm run test:astrology` |
| F12 | Rokuyo forecast (days to personal or Taian day) | v3 → **v5 (14-day walk)** | Line 2, QIE |
| F13 | Lunar Echo (today count, last same-phase day) | v3 | Line 3, QIE |
| F14 | `· echo` marker on matching Logs entries | v3 | Logs `SYS:` |
| F15 | `getLatestAstrologyReading()` bus getter | v3 | Any widget |
| F16 | P-ASTRO favored-window / caution-rest | v3 | QIE → intentions, selfcare |
| F17 | Lunar countdown (full or new in N days) | v4 → **v5 (true moons)** | Line 1, QIE |
| F18 | Lunar Mood (feelings under this phase, from check-ins) | v4 | Line 3, QIE, **Psychology face** |
| F19 | `· moon day N` on Logs entries | v4 | Logs `SYS:` |
| F20 | P-ASTRO new-moon-intention / full-moon-review / lunar-mood-dip | v4 | QIE → intentions, journal, selfcare |
| F21 | Cosmic Update synced to the astrology bus | v4 | Cosmic Update prompt + captions |
| F22 | **Lunisolar (旧暦) date, with leap months** | **v5** | Line 1, Logs `ASTRO:`, QIE |
| F23 | **Lunation Journey (moons logged, streak, this moon)** | **v5** | My Journey face, QIE |
| F24 | **Psychology face ambient line** | **v5** | Psychology face |
| F25 | **Stamp model marker + legacy re-derivation** | **v5** | `Log.context`, affinity |
| — | Natal chart (birth date, time or place) | never, by design | — |

---

## PART 4: VERIFICATION

```
npm run test:astrology   -> 41/41 ok (v2/v3, v4 and v5 suites all print "PASSED")
npm run build            -> PASS, exit 0 (client + server). Duplicate-key warnings in badges.ts are old and unrelated.
tsc --noEmit             -> 104 errors, the same count as the v4 baseline. All are old; none are on lines changed this session.
```

Sample reading for this run's instant (2026-12-21 ~01:10 UTC):

| Zone | dayKey | Hour | Lunar date | Rokuyo (v5) | Rokuyo (old flat cycle) | Moon | Countdown |
|---|---|---|---|---|---|---|---|
| America/Los_Angeles | 2026-12-20 | Rooster | 11/12 | Butsumetsu | Taian | Waxing Gibbous 91% | full in 3d (age 12.0) |
| Asia/Tokyo | 2026-12-21 | Snake | 11/13 | Taian | Shakku | Waxing Gibbous 91% | full in 3d (age 12.0) |

---

## PART 5: FILES

```
src/shared/utils/astrology.ts              MODIFIED  (v5 core: true moons, lunisolar calendar, Lunation Journey, rokuyoOfStamp)
src/shared/types/index.ts                  MODIFIED  (LogContext.astroLunarDate, astroRokuyoModel)
src/server/utils/logs.ts                   MODIFIED  (stamps lunar date + rokuyo model)
src/client/components/System.tsx           MODIFIED  (lunar date on line 1, Psychology + My Journey faces, richer QIE signal)
src/client/components/Logs.tsx             MODIFIED  (lunar date on the ASTRO: line)
src/client/stores/intentionEngine.ts       MODIFIED  (signal metadata type)
scripts/tests/test-astrology.ts            MODIFIED  (4 checks rewritten, 17 added)
docs/assembly/2026-12-21_LOT-assembly_astrology-widget-v5.md  ADDED
(+ v2, v3 and v4 carried in from practical-curie-hbbjsr)
```

---

## KNOWN LIMITS / NEXT PASSES

- **Merge this branch to master.** It is the single most useful next step, and it stops future runs from forking again.
- Lunar dates can be a day off from printed calendars in rare cases where a new moon or solar term falls within minutes of JST midnight. The 2033 problem (旧暦2033年問題) is not handled specially.
- ΔT is fixed at 69 s. That is fine for this decade but will slowly drift.
- `/api/logs` has no LIMIT, so every Logs-derived read (affinity, echo, mood, journey) covers whatever the client loaded. A server-side aggregate would scale better.
- Next candidates: a P-ASTRO pattern that reacts to a broken moon streak (the previous moon had entries, this one has none yet), and Cosmic Update storing its moon motif and lunar date in the log metadata for later reflection.

---

*LOT Self-Assembly Engine — automated session*
