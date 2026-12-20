# LOT Self-Assembly Session Report
## 2026-12-20 | Astrology Widget — Personal Resonance + Logs Sync | v2

**Branch:** `claude/practical-curie-x53yuc`
**Base commit:** `9f2b88c`
**Previous session:** [`2026-07-27 … personalization-sync.md`](./2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md) (v1)
**Session type:** Automated / Scheduled (recurring routine "The Astrology Widget")
**Build:** `npm run build` → PASS (server tsc + client esbuild)

---

## 1. WHAT THE ASTROLOGY BLOCK IS

An **ambient-conditions** reading for *right now* — not a natal chart. No birth data
exists or is collected (`User` has no birth date/time/place). Personalization is built
from the user's **timeZone** and, as of this session, their **own Logs history**.

| Field | Source fn | Cycle | Meaning |
|---|---|---|---|
| Western sign | `getWesternZodiac` | ~30 days | Sun sign of the current date |
| Zodiac hour | `getHourlyZodiac` | 2 h (changes at odd hours) | Japanese 十二時辰 animal governing the hour |
| Rokuyo | `getRokuyo` | 6 days | 六曜 day quality (Taian = auspicious, Butsumetsu = inauspicious…) |
| Moon phase + % | `getMoonPhase` | 29.53 days | 8-phase name + illumination 0–100% |
| Rokuyo guidance | `ROKUYO_GUIDANCE` | — | **new** short hint, e.g. "Morning favored" |
| Next zodiac hour | `getAstrologyReading` | — | **new** "Dog in 116m" countdown |
| Resonance | `summarizeAstroResonance` | — | **new** which conditions the user writes under |

---

## 2. ARCHITECTURE MAP (current state)

```
src/shared/utils/astrology.ts      pure, isomorphic math (client + server)
  ├─ getAstrologyReading(date)     NEW — single bundled reading (all fields above)
  ├─ summarizeAstroResonance(logs) NEW — personal resonance from Logs history
  └─ isInResonance(reading, res)   NEW — today matches top moon phase or rokuyo

src/client/components/System.tsx   the widget (inlined, two layouts)
  ├─ astrologyTick (15-min, off-tab paused)  → astrology = getAstrologyReading(now)
  ├─ astroResonance = summarizeAstroResonance(useLogs())
  ├─ render A: compact "Astrology:" block
  ├─ render B: cycling block Astrology → Psychology → My Journey → Biofield
  │            (last-chosen face now remembered in localStorage 'astrology_view')
  └─ daily QIE signal (once/day, after Logs load) → recordAstrologySignal(…, personal)

src/client/stores/intentionEngine.ts  QIE signal bus
  ├─ source 'astrology', signal 'ambient_reading'
  ├─ metadata: rokuyo, moonPhase, moonIllumination, hourlyZodiac, westernZodiac,
  │            auspicious, resonant, resonantMoonPhase, resonantRokuyo, resonanceSample
  └─ WIDGET_DEPENDENCY_MAP: astrology ← ['log'];  system, cosmic ← astrology

src/server/utils/logs.ts  getLogContext(user) — snapshot on EVERY new log row
  └─ context.astro{Rokuyo,MoonPhase,MoonIllumination,HourlyZodiac,WesternZodiac,Auspicious}

src/client/components/Logs.tsx  SYS: entry prints
  ASTRO: Taian · Waxing Gibbous (82%) · Rooster hour
```

---

## 3. WHAT CHANGED THIS SESSION

### 3.1 Bug fix — rokuyo rolled over at UTC midnight, not local midnight
`getRokuyo` diffed raw timestamps against `new Date('2000-01-01')` (UTC midnight). In the
browser this made the day boundary fall at **UTC** midnight: a user in Los Angeles saw
*tomorrow's* rokuyo from 4 PM local onward, and the widget disagreed with the server
Logs snapshot (which used a wall-clock date). Now counts days from the date's **local
calendar fields** (`Date.UTC(y, m, d)` on both sides) with a safe positive modulo.
Verified under `TZ=America/Los_Angeles`: 08:00 and 23:30 on the same day give the same
rokuyo; 00:10 next day advances; 2000-01-01 = Sensho anchor preserved.

### 3.2 Bug fix — server moon phase skewed by user UTC offset
The Logs snapshot fed the *wall-clock-shifted* Date into `getMoonPhase`, which is an
absolute-instant calculation, shifting phase/illumination by the user's offset. Moon now
uses the real `new Date()`; calendar-bound fields keep the wall-clock date.

### 3.3 Single source of truth — `getAstrologyReading(date)`
Widget and server both call one function, so field names and math cannot drift.

### 3.4 Personalization — Personal Resonance from Logs
`summarizeAstroResonance(logs)` scans the user's own entries (`note`, `answer`,
`emotional_checkin`), using each log's stored astro context when present and
**re-deriving from `createdAt`** for older entries (deterministic math, so full history
counts, not just post-2026-07-27 rows). Produces top moon phase, top rokuyo, top zodiac
hour, and the dominant check-in mood per moon phase. Shown once ≥ 7 entries exist:

```
Sagittarius • Rooster • Butsumetsu • Waxing Gibbous (82%)
Rest, avoid starts • Dog in 116m • In resonance
You write most under Waxing Gibbous · Taian • Waxing Gibbous mood: calm
```

### 3.5 Widget synchronization
- QIE daily signal now carries `resonant` + resonant moon/rokuyo + sample size, so
  `cosmic`/`system` can tell a generic day from one this user historically engages on.
- Dependency graph: `astrology` now depends on `log` (resonance is Logs-derived), so a
  `log` invalidation cascades through astrology → system/cosmic.
- Signal now waits for Logs to load (`isSuccess`) before the once-a-day record, so
  resonance fields are never recorded empty for users who have history.
- localStorage access wrapped in try/catch (private windows / blocked storage).

### 3.6 Logs entry sync
- New `context.astroAuspicious` flag on every log row (`LogContext` type updated).
- `SYS:` render now shows illumination and zodiac hour, not just rokuyo · phase.

---

## 4. FULL FEATURE BREAKDOWN (cumulative)

| # | Feature | Since |
|---|---|---|
| 1 | Western sign · zodiac hour · rokuyo · moon phase display | original |
| 2 | Moon illumination % surfaced | v1 2026-07-27 |
| 3 | 15-min recompute, paused off-tab | v1 |
| 4 | QIE `astrology` Tier-0 signal, daily | v1 |
| 5 | Astro snapshot on every Log row (user timeZone) | v1 |
| 6 | `ASTRO:` line in `SYS:` log entries | v1 |
| 7 | Rokuyo local-midnight fix | **v2** |
| 8 | Server moon-phase offset fix | **v2** |
| 9 | `getAstrologyReading` unified reading | **v2** |
| 10 | Rokuyo guidance hint | **v2** |
| 11 | Next zodiac-hour countdown | **v2** |
| 12 | Personal Resonance from Logs history (incl. backfill from createdAt) | **v2** |
| 13 | "In resonance" day flag + mood-by-moon-phase | **v2** |
| 14 | QIE signal carries resonance; `astrology ← log` dependency | **v2** |
| 15 | Cycling block remembers last face | **v2** |
| 16 | `astroAuspicious` + richer `ASTRO:` log line | **v2** |

---

## 5. KNOWN LIMITATIONS / NEXT SESSION CANDIDATES

1. **Rokuyo is a simplified continuous 6-day cycle.** Real 六曜 = (lunar month + lunar
   day) mod 6 on the Japanese lunisolar calendar and resets at each lunar month start,
   so it will diverge from printed Japanese calendars on some days. A correct version
   needs new-moon times in JST + solar-term month numbering — worth a dedicated pass
   with a verification table against a published calendar.
2. **Moon phase uses mean synodic month** (±~14 h near phase boundaries). Could add the
   main periodic correction terms.
3. **Resonance is frequency-based**, so it reflects how often each condition occurs as
   well as user preference. Normalizing by days-elapsed per condition would give a truer
   "lift" score.
4. A QIE pattern reacting to `resonant` + goals/intentions ("aligned-day nudge") is still
   unauthored — the signal is now rich enough to build it.
5. The 15-min tick means the countdown can lag up to 15 min; acceptable for ambient use.

---

## 6. VERIFICATION

```
npm install --legacy-peer-deps   (node_modules absent in fresh container)
npm run build                    -> PASS (exit 0)
esbuild-bundled math check, TZ=America/Los_Angeles -> all expectations met
```
