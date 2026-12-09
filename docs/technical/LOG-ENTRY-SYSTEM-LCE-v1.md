<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG ENTRY SYSTEM — FIELD MANUAL
## Log Compression Engine (LCE) v1 · `/system` · `/story` · `/rank`

```
╔══════════════════════════════════════════════════════════════════╗
║  CLASSIFICATION : INTERNAL — ENGINEERING REFERENCE               ║
║  DOCUMENT       : LOT-FM-LOG-LCE-v1                              ║
║  EFFECTIVE      : 2026-12-09 · Day 1199+                         ║
║  AUTHORITY      : S-2 // VADIK MARMELADOV                        ║
║  STATUS         : GREEN — build verified, 10/10 checks passed    ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

1. The Log is a **passive AI surface**. The operator writes; the machine never prompts inside the Log. Every entry is stamped with context (weather, humidity, city, moon phase, western zodiac, hourly zodiac, rokuyo, local time).
2. `/story [day|week|month|year]` now produces a **compressed story** of that period, built from a deterministic **Compression Packet** and narrated by Together AI.
3. `/system` lists every Log command, grouped by mission area.
4. `/rank` (aliases `/xp`, `/level`) shows the operator's **Arcade evolution**: XP, level, rank. XP never decays.
5. **Defect closed:** `/story` previously filtered for `log_entry`/`journal` events. Log entries are stored as `note`. The story engine never read the journal. Fixed.

---

## 1. MISSION

Turn click-by-click, entry-by-entry context into a narrative the operator can recognize as their own, then feed that narrative back into the loop so each pass compresses further and surfaces the high and low peaks with more precision.

```
 OPERATOR ──► LOG ENTRY (+context stamp) ──► Log table (event: note)
                                                  │
                     /story <period>              ▼
                 ┌──────────────── LCE v1 ── Compression Packet
                 │                                │
                 │          Quantum Intent Engine (state + index from client)
                 │                                │
                 │                                ▼
                 │                     Together AI (vendor processor)
                 │                                │
                 └──── generated_story log ◄──────┘  (packet stored in metadata)
                              │
                              ▼
                  next /story or weekly Job 24 reads it back → tighter loop
```

Proposed logic, as built: **LOT user data → LCE packet → QIE state → Together AI → stored `generated_story`**.

---

## 2. COMMAND REGISTRY

Detection lives in `src/client/utils/logTriggers.ts`. A command fires when `/word` appears as a whole token (so `/scandalous` does not fire `/scan`). Commands fire once per appearance; editing around an existing command does not re-fire it.

### 2.1 LOT AI — Story Loop

| Command | Action |
|---|---|
| `/story` | Compressed story of the last 7 days (default period) |
| `/story day` | Compress the last 24 hours (`today`, `d` also accepted) |
| `/story week` | Compress the last 7 days (`w`) |
| `/story month` | Compress the last 30 days (`m`) |
| `/story year` | Compress the last 365 days (`y`) |
| `📖` | Same as `/story` |
| `/qi [query]` | Ask the Quantum Intelligence engine |
| `/how` | Open the LOT AI check-in on the System tab |

### 2.2 Arcade

| Command | Action |
|---|---|
| `/rank` · `/xp` · `/level` | Level, XP, progress bar, rank, plus this week's entries / active days / streak / shift |

### 2.3 State + Diagnostics

`/scan` · `/assembly` · `/phys` · `/qos` · `/silent`

### 2.4 Self-care

`/prayer` (🕯️) · `/breathe` · `/freeze` (🧊) · `/fast`

### 2.5 Environment

`/synth` (🎹) · `/radio` (🎧) · `/night` (🌙) · `/system` (`/commands`)

### 2.6 Shortcuts

`Ctrl/Cmd + Enter` saves the entry immediately. Otherwise autosave fires 7 s after typing stops.

---

## 3. `/story` OPERATING PROCEDURE

### 3.1 Settle window

`/story` matches as soon as the bare keyword is typed. To let the operator add a period, the client waits **1500 ms** (`STORY_SETTLE_MS`), then reads the latest text and parses the period. The block shows `COMPRESSING…` → `COMPRESSING MONTH…` while it waits.

### 3.2 Request

`POST /api/story` (Usership only; rate limit 5/min)

```json
{
  "logText": "operator note with the command stripped",
  "period": "week",
  "quantumState": { "energy": "...", "clarity": "...", "alignment": "..." },
  "userIndex": { "overall": 71, "trend": "rising" }
}
```

If `period` is missing or invalid, the server parses it from `logText`, then falls back to `week`.

### 3.3 Server pipeline

1. Window = `now − {1|7|30|365} days`.
2. Query `Log` for `note`, `log_entry`, `journal`, `emotional_checkin`, `memory_answer`, `self_care_checkin`, `energy_checkin` within the window (limit 1000; 3000 for `year`).
3. `compressLogs()` → Compression Packet.
4. `loadLogArcade()` → lifetime XP state.
5. Prompt = Story rules + `renderPacket()` + self-care answers + QIE state.
6. Together AI `generateCompletion(prompt, 512)`.
7. Persist `generated_story` log with `{ story, period, packet, logText, quantumState }` and the current context stamp.
8. Respond `{ story, logId, period, packet, arcade }`.

### 3.4 Failure mode

If the AI vendor fails, the server returns `composeFallbackStory(packet)`, a deterministic narrative built from the operator's own aggregates, plus the packet and arcade state. The old generic string ("The system holds your data quietly…") remains only as the client-side last resort when the request itself fails.

### 3.5 Client display

The `📖` block shows a meta line above the story:

```
WEEK · 6 ENTRIES · 6/7 DAYS · SHIFT STEADY · 3 PEAKS · L4 FIELD OPERATOR
```

The story is also appended to the entry as `📖 …` so it survives remounts. `cleanJournalText()` strips those lines on the next compression, so the AI never reads its own output back as the operator's words.

---

## 4. COMPRESSION PACKET SPEC

Source: `src/shared/utils/log-compression.ts` (pure; no DB, no DOM, no dayjs; runs on server and client).

| Field | Meaning |
|---|---|
| `period`, `from`, `to`, `spanDays` | Window definition |
| `entries`, `words` | Journal entries with non-empty cleaned text, and their total words |
| `activeDays`, `longestStreak` | Distinct UTC days with entries; longest consecutive run |
| `timeBands`, `dominantBand` | night (22–05) · morning (05–12) · afternoon (12–18) · evening (18–22), using the local hour from `context.date` |
| `weather` | Average, min, and max °C (from Kelvin); average humidity |
| `places` | Top 3 cities |
| `moonPhases`, `zodiac` | Top 2 of each (the "sky") |
| `moods`, `moodBalance` | Check-in counts; balance −1…+1 (positive minus negative, over total) |
| `peaks[]` | `high` = brightest mood day, `low` = heaviest mood day (needs ≥2 mood days), `spike` = writing days above mean + 1.5σ (needs ≥3 days; max 2) |
| `shift` | Second half vs first half entry count: `rising` (>1.5×), `falling` (<⅔), `steady`, or `insufficient` (<4 entries) |
| `excerpts[]` | The 3 most recent entries with ≥3 words, each ≤160 chars |

Mood valence:
- **Positive:** energized, calm, hopeful, fulfilled, grateful, content, peaceful, excited
- **Negative:** tired, anxious, exhausted, restless, overwhelmed, uncertain

### 4.1 Privacy posture

The packet holds aggregates, at most three short excerpts, and the city name. No email, no user ID, no coordinates. This is the only operator data that goes to the AI vendor for `/story`.

---

## 5. ARCADE EVOLUTION (SELF-CARE SAFE)

LOT is a self-care company. The Arcade layer rewards presence, not volume, and never punishes absence.

### 5.1 XP table

| Source | XP |
|---|---|
| Journal entry (cleaned text non-empty) | 10 base + ⌊words/10⌋ (capped at +20) + 2 if context-stamped → **max 32** |
| Emotional check-in | 5 |
| Generated story | 3 |
| Command-only entry (e.g. just `/system`) | 0 |
| Anything else | 0 |

### 5.2 Level curve

`XP to reach level n = 50 · (n−1) · n` → L2 = 100, L3 = 300, L4 = 600, L5 = 1000, … L10 = 4500.

### 5.3 Ranks

| Level | Rank |
|---|---|
| 1 | RECRUIT |
| 3 | FIELD OPERATOR |
| 6 | SIGNAL KEEPER |
| 10 | NAVIGATOR |
| 15 | ARCHIVIST |
| 21 | CHRONICLER |
| 30 | ORACLE |

### 5.4 Doctrine

- XP never decays. There is no "streak lost" message.
- The length cap stops anyone from being pushed to write more than feels right.
- The `/rank` screen ends with: `XP NEVER DECAYS. REST DAYS COST NOTHING.`
- Lifetime XP is computed from the most recent 5000 qualifying logs.

### 5.5 Endpoint

`POST /api/log-arcade` (rate limit 10/min) → `{ arcade: { xp, level, rank, xpIntoLevel, xpForNextLevel, progress }, week: { entries, words, activeDays, longestStreak, shift } }`

---

## 6. FILE MAP

| File | Role |
|---|---|
| `src/shared/utils/log-compression.ts` | **NEW.** LCE v1: period parsing, packet, rendering, fallback story, Arcade |
| `src/server/routes/api.ts` | `/api/story` rebuilt on LCE; journal-event fix; `loadLogArcade()`; **NEW** `/api/log-arcade` |
| `src/client/utils/logTriggers.ts` | `arcade-rank` trigger (`/rank`, `/xp`, `/level`) |
| `src/client/components/Logs.tsx` | Grouped `/system` screen; `/story` settle window + period; story meta line; `RANK:` block |
| `src/client/queries.ts` | `useStoryGeneration` typed with `period`/`packet`/`arcade`; **NEW** `useLogArcade` |
| `scripts/tests/test-log-compression.ts` | **NEW.** Verification grid (`npm run test:lce`) |

---

## 7. VERIFICATION GRID

```
CHECK                                         RESULT
─────────────────────────────────────────────────────
npm run test:lce (10 checks)                   GREEN
tsc -p tsconfig.server.json                    GREEN (0 errors)
tsc -p tsconfig.json (client)                  128 errors, all pre-existing; 0 introduced
npm run build (client esbuild + server tsc)    GREEN
runtime import #shared/utils/log-compression   GREEN (14 exports resolved)
```

---

## 8. FOLLOW-ON OBJECTIVES (NEXT PASSES)

1. **Spike follow-up.** When a packet shows a `low` peak or a `falling` shift, queue one gentle follow-up question for the next morning check-in (System tab / LOT device). Keep it out of the Log, which stays passive.
2. **Recursive compression.** Feed prior `generated_story` packets (week → month → year) into longer-period stories, so a year story compresses 52 weekly packets instead of 3000 raw entries.
3. **Arcade × Badges.** Mint rank-up badges (FIELD OPERATOR → ORACLE) in the badge engine.
4. **Device surface.** Expose `/api/log-arcade` and the latest story to the personal LOT® computer device morning brief.
