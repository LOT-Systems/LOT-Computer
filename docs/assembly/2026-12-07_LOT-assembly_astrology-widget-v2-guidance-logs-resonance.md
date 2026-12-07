# LOT Self-Assembly Session Report
## 2026-12-07 | Astrology Widget — v2: Rokuyo Guidance + Logs Resonance

**Branch:** `claude/practical-curie-vjgn29`
**Base commit:** `9f2b88c`
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md` (v1)
**Session type:** Automated / scheduled (recurring routine)
**Build:** `npm run build` PASS (client + server)

---

## MISSION BRIEF

Standing instruction: keep evolving the Astrology block (today's zodiac hour,
moon phase, rokuyo — ambient conditions, not a personal natal chart) for user
personalization and synchronization with other widgets, keep it synchronized
with Logs entries, and push a full understanding + features breakdown each
session.

v1 (2026-07-27) built the outbound path: Astrology → QIE signal bus, and
Astrology → every Log's `context` snapshot. v2 closes the loop with the
**return path**: Logs → Astrology. The block now reads the user's own entries
back and reflects them. v2 also fixes two correctness bugs found while
auditing the math.

---

## PART 1 — UNDERSTANDING (how the feature works, end to end)

### Where it lives

The Astrology block is not its own component. It is inlined in the dashboard,
`src/client/components/System.tsx`, and rendered in two places:

| Site | Layout | Behavior |
|---|---|---|
| A | Compact/basic layout | Static `Block label="Astrology:"` |
| B | "Pro" layout | Cycling block, clicking the label cycles Astrology → Psychology → My Journey → Biofield |

### Data flow

```
                    src/shared/utils/astrology.ts   (pure date-math, isomorphic)
                    ├─ getHourlyZodiac  getWesternZodiac  getMoonPhase
                    ├─ getRokuyo        getRokuyoGuidance (v2)
                    └─ getAstroLogResonance (v2)
                               │
        ┌──────────────────────┼─────────────────────────────┐
        ▼                      ▼                             ▼
  CLIENT System.tsx       SERVER logs.ts                QIE intentionEngine.ts
  useMemo(astrologyTick)  getLogContext(user)           recordAstrologySignal()
  recomputes every 15min  stamps astro* fields on       'astrology' Tier-0 source,
  while the tab is        every Log.context (user's     feeds `system` + `cosmic`
  visible                 saved timeZone)               in WIDGET_DEPENDENCY_MAP
        │                      │                             ▲
        │                      ▼                             │
        │              Logs.tsx  SYS: block                  │
        │              "ASTRO: Senpu · Waning Crescent       │
        │               12% · Horse hour"                    │
        │                      │                             │
        └──── useLogs() ◄──────┘                             │
              getAstroLogResonance ──► "Logs: N under …" ────┘ (phaseResonance,
                                                               topPhase, favoredWindow
                                                               in the daily signal)
```

### Inputs (all ambient, none personal)

| Field | Source | Notes |
|---|---|---|
| Western zodiac | calendar date | Sun-sign season for today |
| Zodiac hour | local hour | 12 Japanese animals, 2-hour periods (Rat = 23:00–01:00) |
| Rokuyo | local calendar day | Simplified 6-day cycle anchored at 2000-01-01 = Sensho (not the true lunisolar reset, documented as simplified) |
| Moon phase + illumination | absolute instant | Synodic month from a known new moon (2000-01-06 18:14 UTC) |
| Rokuyo guidance (v2) | rokuyo + local hour | Favored window for the day and whether "now" is inside it |
| Logs resonance (v2) | user's own Log entries | Counts of entries under the current moon phase / rokuyo, and the phase they write under most |

No birth date, time or place is stored or used anywhere. Personalization
comes from the user's timeZone and what they write, not from a natal chart.

---

## PART 2 — WHAT CHANGED THIS SESSION

### Bug fix 1: rokuyo flipped at UTC midnight, not local midnight

`getRokuyo` took the raw epoch-ms difference between the date and
`new Date('2000-01-01')` (UTC midnight). So the day index changed at **UTC**
midnight:

- New York (UTC−5): from 19:00 local the block already showed **tomorrow's** rokuyo.
- Tokyo (UTC+9), where rokuyo actually comes from: **yesterday's** rokuyo until 09:00 local.

Fix: the day index now comes from the date's local calendar fields projected
onto UTC midnights (`Date.UTC(getFullYear(), getMonth(), getDate())`), and the
modulo stays non-negative for dates before 2000. I checked it under
`TZ=America/New_York`, `Asia/Tokyo` and `UTC`: all three give the same rokuyo
for the same local day and flip at local midnight. For UTC users the anchor
and sequence are unchanged, so nothing shifts there.

This also fixes the Logs side. The server's `toWallClockDate()` passes
wall-clock fields through, and the new local-field reader handles them
correctly regardless of the server's own timezone.

### Bug fix 2: server-side moon phase was skewed by the timezone offset

`getLogContext` passed the wall-clock-shifted Date to `getMoonPhase`. Moon
phase depends on the absolute instant, not the local calendar, so the shift
moved it by the server↔user offset (up to about 14 h, enough to mislabel a
phase near a boundary). It now uses `new Date()`.

### Feature 1: rokuyo timing guidance

New `getRokuyoGuidance(rokuyo, hour)` in `astrology.ts`. It gives the
traditional favored window for each day and whether the current hour is
inside it:

| Rokuyo | Window | Label |
|---|---|---|
| Sensho 先勝 | before 14:00 | Morning favored |
| Tomobiki 友引 | all except 11–13 | Favored except noon |
| Senpu 先負 | from 14:00 | Afternoon favored |
| Butsumetsu 仏滅 | none | Quiet day |
| Taian 大安 | all day | Favored all day |
| Shakku 赤口 | 11–13 only | Noon favored |

Both render sites show it as a second line, e.g. `Morning favored • Now`.
It recomputes on the existing 15-minute tick, so `• Now` appears and
disappears as the window opens and closes.

### Feature 2: Logs → Astrology read-back (personalization)

New `getAstroLogResonance(contexts, current)` reads the `astroMoonPhase` and
`astroRokuyo` that v1 started stamping onto every `Log.context`, and returns:

- `tagged`: entries that carry an astro snapshot
- `phaseCount`: entries written under the current moon phase
- `rokuyoCount`: entries written on the current rokuyo day
- `topPhase`: the moon phase the user writes under most

`System.tsx` feeds it the `useLogs()` data (already loaded for Journey).
Housekeeping events (`user_login`, `user_logout`, `settings_change`,
`theme_change`, `weather_update`) are excluded so the count reflects writing.
It renders as:

- Site A: `Logs: 4 under Waning Crescent • 2 on Senpu`
- Site B: the same, plus `• Most under Full Moon` when the user's top phase
  differs from tonight's

The line is hidden until at least one tagged entry exists. Entries from
before v1 (no astro context) are skipped rather than counted as zero.

### Feature 3: richer Logs line

The journal's `SYS:` block now prints the full stamped snapshot:
`ASTRO: Senpu · Waning Crescent 12% · Horse hour`. Before, it showed only
rokuyo and phase name, though illumination and zodiac hour were already
stored.

### Widget sync: richer QIE signal

`recordAstrologySignal` takes an optional `extra` object, merged into the
daily `ambient_reading` signal metadata:
`favoredWindow`, `phaseResonance`, `topPhase`. Downstream QIE patterns and
widgets (`system`, `cosmic`) can now see both the ambient reading and how the
user personally relates to it. The call is backward-compatible: existing
callers don't need to change.

---

## PART 3 — FULL FEATURES BREAKDOWN (state after this session)

| # | Feature | Since | Where |
|---|---|---|---|
| 1 | Western zodiac, zodiac hour, rokuyo, moon phase | origin | `astrology.ts` |
| 2 | Moon illumination % displayed | v1 | `System.tsx` (both sites) |
| 3 | 15-min recompute, paused off-tab | v1 | `System.tsx` `astrologyTick` |
| 4 | QIE Tier-0 source `astrology` → `system`, `cosmic` | v1 | `intentionEngine.ts` |
| 5 | Daily `ambient_reading` signal, `auspicious` (Taian) flag | v1 | `intentionEngine.ts` |
| 6 | Astro snapshot on every Log (user timeZone) | v1 | `server/utils/logs.ts` |
| 7 | `ASTRO:` line in journal SYS block | v1, extended v2 | `Logs.tsx` |
| 8 | Rokuyo flips at local midnight (bug fix) | **v2** | `astrology.ts` |
| 9 | Log moon phase uses absolute instant (bug fix) | **v2** | `server/utils/logs.ts` |
| 10 | Rokuyo favored-window guidance + "Now" | **v2** | `astrology.ts`, `System.tsx` |
| 11 | Logs resonance (phase/rokuyo counts, top phase) | **v2** | `astrology.ts`, `System.tsx` |
| 12 | Signal metadata: `favoredWindow`, `phaseResonance`, `topPhase` | **v2** | `intentionEngine.ts`, `System.tsx` |

---

## PART 4 — VERIFICATION

```
npm install --legacy-peer-deps   (node_modules absent in fresh container)
npm run build                    PASS — client (esbuild) + server (tsc)
```

Only pre-existing warnings (duplicate keys in `src/client/utils/badges.ts`),
none from this session's files.

Spot check of `astrology.ts` (bundled with esbuild, run under three TZs):

```
TZ               00:30  08:00  20:00  23:59 | next 00:01 | 1999-12-31
America/New_York Butsumetsu ×4               | Taian      | Shakku
Asia/Tokyo       Butsumetsu ×4               | Taian      | Shakku
UTC              Butsumetsu ×4               | Taian      | Shakku
getRokuyoGuidance('Shakku', 12) → { window: 'noon', isFavoredNow: true }
getAstroLogResonance(fixture)   → { tagged: 3, phaseCount: 1, rokuyoCount: 2, topPhase: 'Full Moon' }
```

The repo has no unit test harness for `src/shared/utils`, so these checks were
run ad hoc and not committed.

---

## FILES CHANGED

```
src/shared/utils/astrology.ts          getRokuyo fix, getRokuyoGuidance, getAstroLogResonance
src/client/components/System.tsx       guidance + resonance lines (both sites), richer signal
src/client/stores/intentionEngine.ts   recordAstrologySignal optional `extra` metadata
src/server/utils/logs.ts               moon phase from absolute instant
src/client/components/Logs.tsx         ASTRO line adds illumination + zodiac hour
docs/assembly/2026-12-07_LOT-assembly_astrology-widget-v2-guidance-logs-resonance.md  ADDED
```

---

## KNOWN LIMITS / NEXT SESSION

- **Signal timing:** the daily QIE signal fires on first dashboard render of
  the day. If `useLogs()` hasn't resolved yet, that day's `phaseResonance` is
  0. Possible fix: gate the effect on the logs query being settled.
- **Client timeZone:** the dashboard still uses device-local time, while Logs
  use the saved `user.timeZone`. A traveller can see a different rokuyo on the
  dashboard than the one stamped on their entries. Possible fix: read
  `profile.timeZone` and project through dayjs `tz` the way the server does.
- **QIE pattern:** still no composite pattern that consumes `astrology`
  (e.g. nudge intentions/goals inside a Taian or "favored now" window). The
  signal now carries enough data. This needs a dedicated benchmark pass
  (pattern number, wiki/lexicon/Field Manual sync).
- **True rokuyo:** the 6-day cycle is simplified. Real rokuyo resets on each
  lunisolar month's first day, which needs a kyūreki (old calendar) table or
  algorithm.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused.

---

*LOT Self-Assembly Engine — automated session*
