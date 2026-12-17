# LOT Self-Assembly Session Report
## 2026-12-17 | Astrology Widget v4: Lunar Countdown · Lunar Mood · Cosmic Sync

**Branch:** `claude/practical-curie-hbbjsr`
**Base:** `9f2b88c` (master) + merged v3 branch `claude/practical-curie-0gc8d1` (`8ad143f`, which already holds v2)
**Previous passes:** v1 `2026-07-27_…personalization-sync.md` · v2 `2026-12-15_…-v2.md` · v3 `2026-12-16_…-v3.md` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Live site access:** not attempted. All work comes from reading the repo.

---

## MISSION BRIEF

The standing instruction:

- Keep evolving the Astrology block: today's zodiac hour, moon phase and rokuyo. These are **ambient conditions, not a personal natal chart**.
- Personalize it for the user and keep it in sync with other widgets and with Logs entries.
- Push a full understanding and features breakdown each session.

### Continuity note (still important)

v2 and v3 were never merged to `master`. This session merged yesterday's v3 branch first, so **this branch holds v2 + v3 + v4**.
**Recommended:** merge `claude/practical-curie-hbbjsr` to `master`. Until then, each run has to carry the chain forward by merging the previous day's branch.

---

## PART 1: UNDERSTANDING (full system map, post-v4)

The Astrology block is not a standalone component. It is inlined in the master dashboard, `src/client/components/System.tsx`, and fed by one pure, isomorphic module that the server also uses.

| Layer | Location | Role |
|---|---|---|
| Math (legacy) | `src/shared/utils/astrology.ts` | `getHourlyZodiac`, `getWesternZodiac`, `getRokuyo`, `getMoonPhase` (`getJapaneseZodiac`, `getMoonEmoji` unused) |
| Math (v2) | same file | `getWallClock`, `getRokuyoForCalendarDate`, `getRokuyoWindow`, `getAmbientReading`, `getAstroLogAffinity` |
| Math (v3) | same file | `getDaysUntilRokuyo`, `getRokuyoForecast`, `getLunarEcho` |
| Math (**v4**) | same file, last section | `getLunarCountdown`, `formatLunarCountdown`, `getLunarMoodProfile`, `POSITIVE_EMOTIONAL_STATES` |
| Dashboard compute | `System.tsx` `astrology` useMemo | `getAmbientReading(now, me.timeZone)`, recomputed every 15 min while the tab is visible. **v4:** `lunarCountdown` follows the same tick |
| Dashboard personalization | `System.tsx` | `astroAffinity`, `astroPersonalLine`, `lunarEcho`, **`lunarMood`**, `astroEchoLine` |
| Render site A | compact layout, `Block label="Astrology:"` | Line 1 reading **+ lunar countdown** · Line 2 window, affinity, forecast · Line 3 Logs echo **+ Lunar Mood** |
| Render site B | "pro" layout, cycling Astrology → Psychology → My Journey → Biofield | Same three lines on the Astrology face |
| Signal bus (QIE) | `src/client/stores/intentionEngine.ts` | Tier 0 source `astrology`; `recordAstrologySignal` sends `ambient_reading` once per dayKey after Logs load; `getLatestAstrologyReading()`; P-ASTRO patterns (**now 5**) |
| Widget consumer (**v4**) | `src/client/components/CosmicUpdateWidget.tsx` | First reader of `getLatestAstrologyReading()`: moon-phase motif in the image prompt, phase + rokuyo in the captions |
| Logs write | `src/server/utils/logs.ts` `getLogContext(user)` | `astro*` snapshot on every log's `context` JSONB. **v4:** adds `astroMoonAge` |
| Logs type | `src/shared/types/index.ts` `LogContext` | `astroRokuyo`, `astroRokuyoWindow`, `astroMoonPhase`, `astroMoonIllumination`, `astroHourlyZodiac`, `astroWesternZodiac`, `astroDayKey`, **`astroMoonAge`** |
| Logs read | `src/client/components/Logs.tsx` `SYS:` block | `ASTRO:` line with `· echo` marker; **v4:** `· moon day N` |
| Tests | `scripts/tests/test-astrology.ts` (`npm run test:astrology`) | **24 checks** (16 from v2/v3, 8 new) |

### Data flow (v4)

```
          ┌──────────────────── shared/utils/astrology.ts ────────────────────┐
          │ getAmbientReading · getAstroLogAffinity · forecast · getLunarEcho  │
          │ v4: getLunarCountdown · getLunarMoodProfile                        │
          └──────┬───────────────────────────────────────────────┬────────────┘
                 │                                               │
 client: System.tsx (me.timeZone)                    server: getLogContext(user)
  ├─ line 1: reading + "full in 7d"  (countdown)        stamps astro* + astroMoonAge
  ├─ line 2: window · affinity · forecast                         │
  ├─ line 3: Logs echo · "under this moon you're          Log.context.astro*
  │          mostly calm" (Lunar Mood) ◄── useLogs() ◄───────────┤
  └─ recordAstrologySignal (once/dayKey, after Logs load)        │
        └─► QIE Tier 0 'astrology' ──► system, cosmic            ▼
              ├─ getLatestAstrologyReading() ──► CosmicUpdateWidget (v4)
              └─ P-ASTRO patterns ──► intentions / selfcare / journal
                                                        Logs.tsx: ASTRO: … · moon day N · echo
```

---

## PART 2: WHAT CHANGED THIS SESSION (v4)

### 1. Lunar countdown (ambient)

`getLunarCountdown(instant)` returns `moonAgeDays`, `waxing`, `nextEvent` (`Full Moon` or `New Moon`, whichever is nearer) and `daysToEvent`. It uses the same epoch and cycle length as `getMoonPhase()`, so the two always agree (checked against a month of samples in the tests).

Line 1 of the block now reads, for example:
`Sagittarius • Snake • Tomobiki • First Quarter (52%, full in 7d)`.
Labels: `full today`, `full tomorrow`, `new in 9d`.

### 2. Lunar Mood (Logs → Astrology)

`getLunarMoodProfile(logs, moonPhase)` reads `emotional_checkin` entries. It uses `metadata.emotionalState` and the `astroMoonPhase` stamp from `getLogContext()`. It returns:

- `phaseCheckins`: check-ins under the current phase
- `phaseTopState`: the most common state under this phase (needs 3 or more check-ins)
- `phasePositiveShare` and `overallPositiveShare` (0–100)
- `delta`: the phase share minus the overall share, in points

The positive/negative split is the same one the QIE emotional score already uses, now exported as `POSITIVE_EMOTIONAL_STATES`.

Line 3 adds, for example: `under this moon you're mostly calm`. When the phase differs from the user's baseline by 15 points or more, it adds `, lighter than usual` or `, heavier than usual`.

### 3. Logs stamp: moon age

Every new log entry carries `astroMoonAge`, the days since the new moon to one decimal. The Logs `ASTRO:` line shows it as `· moon day N`. Older entries simply don't show it. No migration is needed because `context` is JSONB.

### 4. QIE signal enriched + 3 new patterns

The `ambient_reading` metadata gained five fields: `nextLunarEvent`, `daysToLunarEvent`, `moonAgeDays`, `lunarMoodTopState` and `lunarMoodDelta`.

New passive patterns in `analyzeIntentions()`. The countdown is recomputed from the live instant, not from the once-a-day signal.

| Pattern | Fires when | Suggests | Confidence |
|---|---|---|---|
| `astro-new-moon-intention` | New moon within 24h and no intention set | `intentions` | 0.50 |
| `astro-full-moon-review` | Full moon within 24h and an intention is set | `journal` | 0.50 |
| `astro-lunar-mood-dip` | The user's check-ins under this phase run 15+ points heavier than their baseline | `selfcare` | 0.45 |

All three are passive and low-confidence, like the v3 patterns. They're gentle nudges that never override stronger signals.

### 5. Widget sync: Cosmic Update reads the astrology bus

The v3 report noted that nothing consumed `getLatestAstrologyReading()`. Cosmic Update is now the first consumer:

- It takes the day's moon phase and rokuyo from the bus. It falls back to computing them locally when the bus has no reading for today yet.
- The phase becomes a motif in the 1-bit image prompt, for example `small thin crescent moon in the upper corner`. The motif is inserted before the `64x64, monochrome…` constraints.
- Captions read `…a monochrome transmission under First Quarter.` and `Reflection received under First Quarter · Tomobiki.`

---

## PART 3: FEATURES BREAKDOWN (current state)

| # | Feature | Since | Where it shows |
|---|---|---|---|
| F1 | Western zodiac (season) | original | Line 1 |
| F2 | Hourly zodiac (2-hour animal), timeZone-aware | orig → v2 | Line 1, Logs |
| F3 | Rokuyo (6-day cycle), calendar-correct | orig → v2 fix | Line 1, Logs |
| F4 | Moon phase + illumination %, true instant | v1 → v2 | Line 1, Logs |
| F5 | 15-min recompute, paused when the tab is hidden | v1 | — |
| F6 | Rokuyo time window + hint | v2 | Line 2, Logs, QIE |
| F7 | Readings anchored to the profile timeZone | v2 | Whole block + Logs.tsx |
| F8 | Personal rokuyo affinity from Logs | v2 | Line 2, QIE |
| F9 | QIE Tier 0 `astrology` signal, once per dayKey | v1 → v3 → **v4 (enriched)** | Bus |
| F10 | Astro snapshot on every log entry | v1 → v2 → **v4 (+moon age)** | `Log.context` |
| F11 | Pure-function test suite | v2 → v3 → **v4 (24 checks)** | `npm run test:astrology` |
| F12 | Rokuyo forecast (days to personal/Taian day) | v3 | Line 2, QIE |
| F13 | Lunar Echo (today count, last same-phase day) | v3 | Line 3, QIE |
| F14 | `· echo` marker on matching Logs entries | v3 | Logs `SYS:` |
| F15 | `getLatestAstrologyReading()` bus getter | v3 | Any widget |
| F16 | P-ASTRO favored-window / caution-rest | v3 | QIE → intentions, selfcare |
| F17 | **Lunar countdown (full/new in Nd)** | **v4** | Line 1, QIE |
| F18 | **Lunar Mood (feelings under this phase, from check-ins)** | **v4** | Line 3, QIE |
| F19 | **`· moon day N` on Logs entries** | **v4** | Logs `SYS:` |
| F20 | **P-ASTRO new-moon-intention / full-moon-review / lunar-mood-dip** | **v4** | QIE → intentions, journal, selfcare |
| F21 | **Cosmic Update synced to the astrology bus** | **v4** | Cosmic Update prompt + captions |
| — | Natal chart (birth date/time/place) | never, by design | — |

---

## PART 4: VERIFICATION

```
npm run test:astrology   -> 24/24 ok ("ALL ASTROLOGY TESTS PASSED", "ALL ASTROLOGY v4 TESTS PASSED")
npm run build            -> PASS (client + server)
tsc --noEmit             -> 104 errors before and 104 after; all pre-existing, none on lines changed this session
```

Sample reading for this run's instant (2026-12-17 ~01:15 UTC):

| Zone | dayKey | Hour | Rokuyo | Window | Moon | Countdown |
|---|---|---|---|---|---|---|
| America/Los_Angeles | 2026-12-16 | Rooster | Sensho | neutral | First Quarter 52% | full in 7d (moon age 7.6) |
| Asia/Tokyo | 2026-12-17 | Snake | Tomobiki | favored | First Quarter 52% | full in 7d (moon age 7.6) |

---

## PART 5: FILES

```
src/shared/utils/astrology.ts              MODIFIED  (v4: countdown, Lunar Mood, POSITIVE_EMOTIONAL_STATES)
src/shared/types/index.ts                  MODIFIED  (LogContext.astroMoonAge)
src/server/utils/logs.ts                   MODIFIED  (stamps astroMoonAge)
src/client/components/System.tsx           MODIFIED  (countdown on line 1, Lunar Mood on line 3, richer QIE signal)
src/client/components/Logs.tsx             MODIFIED  ("· moon day N")
src/client/stores/intentionEngine.ts       MODIFIED  (3 new P-ASTRO patterns, signal fields)
src/client/components/CosmicUpdateWidget.tsx MODIFIED (reads the astrology bus)
scripts/tests/test-astrology.ts            MODIFIED  (+8 checks)
docs/assembly/2026-12-17_LOT-assembly_astrology-widget-v4.md  ADDED
(+ the v2 and v3 changes carried in from practical-curie-0gc8d1)
```

---

## KNOWN LIMITS / NEXT PASSES

- **Merge to master.** This is the single most useful next step.
- The moon model is the mean synodic month. Real full/new moons can be up to about 14 hours off, so `full today` and `full tomorrow` near the boundary are approximate. A Meeus-style true-phase formula would fix this, but it would shift phase names already logged, so it should be an announced change.
- Rokuyo is still the simplified 6-day Gregorian cycle, not the lunisolar (旧暦) one.
- Lunar Mood needs three or more check-ins under a phase, and only entries made after v1 carry a moon stamp, so most users will see it only after a few weeks.
- `/api/logs` has no LIMIT, so every Logs-derived read (affinity, echo, mood) covers whatever the client loaded. A server aggregate would scale better.
- Next candidates: let Psychology / My Journey faces read Lunar Mood; have the Cosmic Update server log store the moon motif in metadata for later reflection.

---

*LOT Self-Assembly Engine — automated session*
