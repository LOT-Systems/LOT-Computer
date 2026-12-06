# LOT Assembly — Astrology Widget · Personal Resonance from Logs · 2026-12-06

**Branch:** `claude/practical-curie-gqi7qk`
**Scope:** The Astrology block on the System dashboard. It shows ambient conditions (zodiac hour, moon phase, rokuyo), not a personal natal chart.
**Previous session:** `docs/assembly/2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md`
**Build:** `npm run build` passes (client + server). Client `tsc --noEmit`: 104 errors before and 104 after, all pre-existing and none in the new code.

---

## 1. Understanding: how the widget works end to end

```
           shared/utils/astrology.ts
   getAmbientAstrology(date)  ── one reading: zodiac hour, western sign,
          │                       rokuyo + guidance, moon phase + %, auspicious
          │
   ┌──────┴───────────────────────────┐
   │ CLIENT (System.tsx)              │ SERVER (server/utils/logs.ts)
   │ re-reads every 15 min while the  │ getLogContext(user) takes a snapshot
   │ tab is visible                   │ in the user's saved timeZone on EVERY
   │                                  │ new log → log.context.astro*
   │                                  │
   │ computeAstrologyResonance(logs) ◄┘ Logs entries come back via useLogs()
   │   → the user's own rhythm
   │
   ├─► renders the Astrology block (in both layouts)
   ├─► recordAstrologySignal(...) → QIE Tier 0 'astrology' signal
   │      read by the 'system' + 'cosmic' widget dependencies
   └─► Logs.tsx SYS: block prints ASTRO: rokuyo · moon · zodiac hour
```

The loop between the widget and Logs now runs both ways:
1. **Widget → Logs:** each log saves the ambient reading it was written under (since 2026-07-27).
2. **Logs → Widget (new this session):** the widget reads those saved readings back and shows the user's personal rhythm.

## 2. What changed this session

| # | Change | File |
|---|--------|------|
| 1 | **Rokuyo day-boundary fix.** `getRokuyo` counted raw UTC milliseconds, so rokuyo flipped at UTC midnight instead of local midnight. Depending on timeZone, users saw the next or previous day's rokuyo for part of the day. It now counts local calendar days, and positive modulo keeps pre-2000 dates valid. On the server this matches `toWallClockDate`. | `src/shared/utils/astrology.ts` |
| 2 | **Rokuyo guidance.** `getRokuyoGuidance()` gives a short traditional reading per day: Sensho "Morning favored", Tomobiki "Good for shared plans", Senpu "Afternoon favored", Butsumetsu "Rest, keep it simple", Taian "Auspicious all day", Shakku "Midday only, take care". | `astrology.ts` |
| 3 | **Single source of truth.** `getAmbientAstrology(date)` is used by both the client widget and the server log snapshot, so the dashboard and Logs entries can't disagree. | `astrology.ts`, `System.tsx`, `server/utils/logs.ts` |
| 4 | **Personal resonance from Logs.** `computeAstrologyResonance(logs)` reads each log's `context.astroRokuyo` / `astroMoonPhase` and returns the rokuyo and moon phase the user logs most under, plus the rokuyo where their emotional check-ins are lightest (share of positive states; needs ≥3 check-ins on that rokuyo). It shows only after ≥7 astro-tagged logs. No birth data is used. | `astrology.ts` |
| 5 | **Widget display.** Line 1 stays as before. Line 2 adds the rokuyo guidance. Line 3, shown once the history threshold is met, reads `Your rhythm: Taian • Full Moon • Lighter on Shakku • Today aligns`. The same body is used in both dashboard layouts, which removes a duplicated JSX block. | `System.tsx` |
| 6 | **QIE synchronization.** The `ambient_reading` signal now also carries `rhythmDay`, `activeRokuyo`, `brightRokuyo` and `resonanceSample`, so the cosmic and system widgets can react when today matches the user's rhythm. The dedupe key changed from date-only to `date:rokuyo:rhythmDay`, so the signal is sent again when the day flips or the resonance changes. localStorage access is now in try/catch. | `System.tsx`, `stores/intentionEngine.ts` |
| 7 | **Logs display.** The `ASTRO:` line in the journal's SYS: block now also shows the zodiac hour, e.g. `ASTRO: Taian · Full Moon · Horse hour`. New logs also save `astroAuspicious`. | `Logs.tsx`, `server/utils/logs.ts`, `shared/types/index.ts` |

## 3. Features breakdown (current state)

**Ambient inputs** (pure date math, no API, no personal birth data)
- Western zodiac sign (for the current date)
- Japanese zodiac hour: 12 two-hour animal periods
- Rokuyo: six-day auspicious cycle (simplified Gregorian version), plus guidance
- Moon phase: 8 named phases plus illumination %
- Auspicious flag: true on Taian days

**Personalization**
- Server log snapshots use the user's saved timeZone. The client uses the device's local time.
- Personal rhythm comes from the user's own Logs entries: most active rokuyo and moon phase, and the rokuyo with the lightest mood.
- "Today aligns" appears when today's rokuyo matches either of the user's rhythm days.

**Freshness**
- Re-reads every 15 minutes while the tab is visible and pauses when the tab is hidden.
- Rokuyo now changes at local midnight.

**Widget synchronization (QIE)**
- Tier 0 source `astrology`, used by the `system` and `cosmic` widget dependencies.
- Signal `ambient_reading` → `{ rokuyo, moonPhase, moonIllumination, hourlyZodiac, westernZodiac, auspicious, rhythmDay, activeRokuyo, brightRokuyo, resonanceSample }`

**Logs synchronization**
- Every new log saves `astroRokuyo, astroMoonPhase, astroMoonIllumination, astroHourlyZodiac, astroWesternZodiac, astroAuspicious` in `context`.
- The journal SYS: block shows `ASTRO: rokuyo · moon · zodiac hour`.
- The widget reads those snapshots back to build the personal rhythm.

**Where it renders**
- System dashboard, both layouts. In the second layout the label cycles Astrology → Psychology → My Journey → Biofield.

## 4. Verification

```
npm run build                 PASS (client esbuild + server tsc)
tsc --noEmit (client)         104 errors before = 104 after (all pre-existing, none in new code)
tsx smoke test:
  getRokuyo(2000-01-01 00:00) = Sensho, (23:59) = Sensho, (1999-12-31) = Shakku   ✓
  getAmbientAstrology(2026-12-06 09:00) = Sagittarius · Snake · Senpu "Afternoon favored" · Waning Crescent 10%
  resonance(8 logs) = active Taian · Full Moon · bright Shakku 67% · ready ✓; empty → not ready ✓
```

## 5. Notes and future work

- **Older logs:** logs written before 2026-07-27 have no astro snapshot, so they don't count toward the resonance. Resonance builds up as new logs are written.
- **Existing snapshots:** after the rokuyo fix, logs saved earlier near midnight may carry a rokuyo that is one day off. This is expected; the history was not rewritten.
- **Next:** add a QIE pattern that reacts to `rhythmDay` together with goals/intentions, e.g. a gentle nudge on a user's rhythm day. That needs a full benchmark session (pattern number, wiki, doctrine).
- **Next:** read the client display from `user.timeZone` when it differs from the device timeZone.
- **Next:** a moon-phase mood breakdown (same approach as the rokuyo one) once there is enough check-in data.
- `getJapaneseZodiac` and `getMoonEmoji` are still unused.

*LOT Self-Assembly Engine — scheduled session*
