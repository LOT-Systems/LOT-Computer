# LOT Self-Assembly Session Report
## 2026-12-26 | Astrology Widget v2: lunar rokuyo, personal layer, Logs sync

**Branch:** `claude/practical-curie-c3p58a`
**Previous session:** `2026-07-27_LOT-assembly_astrology-widget-personalization-sync.md`
**Session type:** Automated / scheduled

---

## 1. What the block is

Ambient conditions for the current moment: Western sign, zodiac hour, rokuyo,
moon phase. It is not a natal chart. The app stores no birth data and this
session adds none. Personalization comes from two things the user already has:
their saved timeZone and their own Logs.

## 2. Defects fixed

| Defect | Effect | Fix |
|---|---|---|
| Rokuyo was `days since 2000-01-01 % 6` | Wrong on 307 of 365 days in 2026, on the dashboard and in saved log context | (lunar month + lunar day) mod 6, using the runtime's built-in lunar calendar |
| The daily OS snapshot job saved `context: {}` | It is the only writer of `system_snapshot`, so the `ASTRO:` line added on 2026-07-27 could never show; `POS:`, `TMP:` and `HUM:` were empty too | The job now calls `getLogContext(user)`; the Logs page computes the reading itself, so old snapshots show it as well |
| Dashboard used device time, Logs used the saved timeZone | The same moment could read differently in the two places | Both use the saved timeZone, then device time if none is saved |
| Server passed a shifted wall-clock date to the moon calculation | Illumination off by up to about half a day of lunar motion | The moon uses the true instant |
| Refresh every 15 minutes, skipped while the tab was hidden | Stale for up to 15 minutes after an hour change or on returning to the tab | Checks each minute and on tab return; re-renders only if the reading changed |
| About said Shakku's noon is the risky part | Reversed from tradition, where only midday is favored | Text corrected |

## 3. Features

**Dashboard block** (both layouts, one shared component)
- One line: `Capricorn • Snake • Butsumetsu • Waning Gibbous (96%)`
- Tap the line to open or close the detail:
  - current zodiac hour and its clock range (follows the 12h/24h setting)
  - what today's rokuyo means
  - **Your hour:** the zodiac hour with most of your entries (from 10 entries)
  - **Under this moon phase:** your most frequent check-in state (from 3 check-ins)
  - **Logged today:** your own entries since midnight in your timeZone
- In the full layout, tapping the label still cycles to Psychology, My Journey and Biofield.

Only entries the user made are counted. Background-job events and empty notes
are excluded. These lines are counts, not predictions.

**Logs**
- `SYS:` entries show `ASTRO: hour · rokuyo · moon phase`.
- Hovering an entry's timestamp (desktop) adds the same reading after weather and city, for entries that have a city.
- The reading is recomputed from the entry's creation time, so old entries display the corrected rokuyo. Stored rows were not modified.

**Other widgets**
- Quantum Sign, patches view: a `Now:` line with the live reading.
- QIE: still one `ambient_reading` signal per day, now with the corrected rokuyo, so the `auspicious` (Taian) flag is right.
- Any widget can call `useAmbientReading()` for the same live reading.

## 4. Code map

| Piece | Location |
|---|---|
| Calculations, personal summary | `src/shared/utils/astrology.ts` |
| Live reading, daily QIE signal | `src/client/hooks/useAstrology.ts` |
| Block content | `src/client/components/AstrologyReading.tsx` |
| Used by | `System.tsx`, `Logs.tsx`, `QuantumSignWidget.tsx` |
| Context saved with each log | `src/server/utils/logs.ts` |
| Snapshot job | `src/server/scheduled-jobs.ts` |
| `timeZone` added to the `/api/me` profile | `src/server/models/user.ts`, `src/shared/types/index.ts` |
| Checks | `scripts/tests/test-astrology.ts` |

## 5. Verification

- `npm run test:astrology`: passes. Covers rokuyo dates, a leap month, timeZone boundaries, an invalid timeZone, hour ranges and the personal thresholds.
- `npm run server:build` and `npm run client:build`: pass.
- Full client type check: 104 errors before this session, the same ones after. None are new.
- Browser run of the built app with a mocked API, device in New York and profile in Tokyo: dashboard detail, `SYS:` line and entry context all showed the Tokyo reading.
- Not tested: the snapshot job against a real database, the Quantum Sign line in a browser, and the live site.

## 6. Known limits

- The lunar calendar is the Chinese one. Japan computes new moons in its own timeZone, so rokuyo can differ from a printed Japanese calendar for a lunar month when a new moon falls near midnight.
- If a runtime has no lunar calendar, rokuyo is left out rather than guessed.
- `astroRokuyo` in log rows saved before this version still holds the old wrong value. Do not read it for analysis; recompute from `createdAt`.
- A traveller sees the reading for their saved city until they change it in Settings, while the clock widget follows the device.
- The snapshot job now makes one weather-cache lookup per active user.

## 7. Next candidates

1. Moon phase names: "New Moon" and "Full Moon" begin at the exact moment and run about 1.5 to 2 days after it, so the evening before a full moon still reads Waxing Gibbous. Centering the windows would fix it.
2. The daily astrology signal counts as a signal source, so it may raise "unique sources" in QIE patterns without user action. Worth auditing before adding an astrology pattern.
3. Show the phase and mood relation in Mood Analytics once users have enough check-ins.
