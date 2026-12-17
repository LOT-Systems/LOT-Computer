# LOG · STORY COMPRESSION ENGINE (SCE) — FIELD MANUAL

```
CLASSIFICATION   LOT INTERNAL · ENGINEERING
DOCUMENT         LOT-TM-SCE-001
REVISION         1.0 · 2026-12-17
OPERATOR         S-2
SUBSYSTEM        Log (Journal) → /story · /system
STATUS           OPERATIONAL · BUILD GREEN · 7/7 SELF-CHECK GREEN
```

---

## 1. MISSION

The Log is the passive AI surface of LOT®: the operator writes, the machine
listens. No prompts, no questions. Every entry is stored with its context
snapshot (weather, humidity, city, time zone, moon, zodiac, rokuyo).

The Story Compression Engine turns those snapshots into a **compressed story of
a day, week, month or year**, returned to the operator inside the Log. The
story closes the loop: data → compression → story → the operator reads it →
writes again, with sharper high and low peaks for the next cycle.

```
LOT User data ─► SCE packet ─► Quantum Intent Engine state ─► Together AI ─► generated_story (stored)
  (Log rows)     (shared/utils/     (client: energy, clarity,    (vendor       (Log event + packet
                  storyCompression)   alignment, user index)      processor)    + arcade metadata)
```

## 2. OPERATOR COMMANDS

| Command         | Effect                                                    |
|-----------------|-----------------------------------------------------------|
| `/system`       | Grouped index of every Log command (from `LOG_COMMANDS`)  |
| `/story`        | Compressed story of the last **7 days** (default)         |
| `/story day`    | Last 24 h. Aliases: `today`, `d`, `24h`                   |
| `/story week`   | Last 7 days. Aliases: `w`, `7d`                           |
| `/story month`  | Last 30 days. Aliases: `m`, `30d`                         |
| `/story year`   | Last 365 days. Aliases: `y`, `365d`                       |
| `📖`            | Same as `/story` (week)                                   |

Unknown horizon words fall back to `week`. Text around the command is kept as
the operator's note and sent as `logText`; the command itself is stripped.

### 2.1 Debounce doctrine
Log triggers fire on every keystroke. Firing `/story` immediately would lock
the horizon to `week` before the operator finished typing `day`. The client
therefore **arms** a 1,200 ms timer on detection and **re-arms** it on every
further keystroke; on fire it re-reads the latest text (`valueRef`) and parses
the horizon from it.

### 2.2 /system index
`/system` no longer holds a hand-written list. It renders
`renderCommandIndex()` from the `LOG_COMMANDS` registry in
`src/client/utils/logTriggers.ts`, grouped:

```
NARRATIVE · INTELLIGENCE · SELF-CARE · ENVIRONMENT · SYSTEM · EMOJI · SHORTCUTS
```

Rule: **a new slash command is not shipped until it has a `LOG_COMMANDS` row.**
The self-check asserts every registry row appears in the rendered index.

## 3. COMPRESSION PACKET (`StoryPacket`)

Built by `compressLogs(logs, horizon, now)` — pure, deterministic, shared by
client and server. Only logs inside `[now − horizon, now]` count.

| Field            | Source                                                     |
|------------------|------------------------------------------------------------|
| `entries`, `words` | `log_entry` / `journal` / `note` rows with text          |
| `checkins`       | `emotional_checkin`, `memory_answer`, `self_care_checkin`, `energy_checkin` |
| `stories`        | prior `generated_story` rows in window                     |
| `activeDays`     | distinct UTC calendar days with any record                 |
| `moods`, `dominantMood` | `metadata.emotionalState` histogram                 |
| `avgValence`     | mean mood valence, −2…+2 (table §3.1)                      |
| `trend`          | 2nd-half vs 1st-half valence; ±0.4 threshold; ≥4 points    |
| `high`, `low`    | strongest positive / negative mood; latest wins on ties; dropped when flat |
| `phase`, `dominantPhase` | journal entries by night/morning/afternoon/evening |
| `cities`         | `context.city`, first 5 distinct                           |
| `avgTempC`       | `context.temperature` (Kelvin → °C; values ≤150 treated as °C) |
| `avgHumidity`    | `context.humidity`                                         |
| `moonPhases`     | `context.astroMoonPhase`, first 4 distinct                 |
| `excerpts`       | 5 most recent journal excerpts, ≤200 chars each            |

### 3.1 Valence table
```
+2  excited · energized · fulfilled · grateful
+1  hopeful · peaceful · calm · content
−1  uncertain · restless · tired
−2  anxious · overwhelmed · exhausted
```

### 3.2 Data minimisation
The vendor receives the **packet** plus at most 5 recent excerpts and 2 peak
excerpts (≤160 chars). The raw journal is never shipped in bulk.

## 4. SERVER — `POST /api/story`

```
FILE        src/server/routes/api.ts
GATE        Usership tag (403 otherwise) · rate limit 5/min
BODY        { logText, horizon?, quantumState?, userIndex? }
RESPONSE    { story, logId, horizon, header[] }
```

1. Validate `horizon` ∈ `STORY_HORIZONS`, default `week`.
2. Query `Log` with `createdAt ≥ now − HORIZON_MS[horizon]`, selected columns
   only, cap 1,000 rows (3,000 for `year`).
3. `compressLogs` → packet.
4. Lifetime Arcade rank from two `COUNT` queries (§5). Failure is non-fatal.
5. Prompt = system rules (horizon-aware length: 100–200 words for day/week,
   150–250 for month/year) + operator state + `renderPacketForPrompt(packet)`.
6. Together AI via `aiEngineManager.getEngine('together')`.
7. Persist `generated_story` with `metadata.{horizon, packet, arcade}` — the
   packet becomes training signal for later follow-ups and pattern-spike detection.
8. **Vendor failure:** return `fallbackStory(packet)` — a deterministic story
   built from the operator's own numbers. The old generic placeholder is retired.

## 5. ARCADE RANK — self-care, not competition

Rank is earned by **showing up**, never by winning. Lifetime XP:

```
XP = 10 × journal entries + 5 × check-ins (+ 2 × active days + words/50 when computed per packet)
LEVEL n reached at 50 · (n−1)² XP
```

| LVL   | Title        | XP from |
|-------|--------------|---------|
| 1–3   | INITIATE     | 0       |
| 4–6   | SIGNAL       | 450     |
| 7–9   | OPERATOR     | 1,800   |
| 10–12 | NAVIGATOR    | 4,050   |
| 13–15 | CARTOGRAPHER | 7,200   |
| 16–18 | SENTINEL     | 11,250  |
| 19–21 | ARCHIVIST    | 16,200  |
| 22–24 | ORACLE       | 21,600  |
| 25–27 | ARCHITECT    | 28,800  |
| 28+   | SAGE         | 36,450  |

A daily writer with one check-in (~15 XP/day) reaches NAVIGATOR in ~9 months and
SAGE in ~6.5 years — a slow arc by design. No streak penalties, no loss states.

## 6. CLIENT RENDER

```
📖
HORIZON         WEEK · 12/10–12/17
SIGNAL          9 ENTRIES · 14 CHECK-INS · 6 DAYS
MOOD            CALM · TREND RISING
HIGH            GRATEFUL · 12/15
LOW             ANXIOUS · 12/11
FIELD           BROOKLYN · 3°C · 62%
ARCADE          LVL 7 OPERATOR · 1920 XP · 7% → LVL 8

You started the week in Brooklyn's cold …
```

The header is shown in the panel only. **Only the story text** is appended to
the log entry (`📖 …`), so the journal stays human prose.

## 7. FILE MAP

| File | Role |
|------|------|
| `src/shared/utils/storyCompression.ts` | SCE: horizon parse, packet, arcade, render, fallback |
| `src/client/utils/logTriggers.ts` | `LOG_COMMANDS` registry + `renderCommandIndex()` |
| `src/client/components/Logs.tsx` | debounced `/story`, header panel, `/system` render |
| `src/client/queries.ts` | `useStoryGeneration` — `horizon` in, `header` out |
| `src/server/routes/api.ts` | `POST /api/story` — windowed query, packet prompt, fallback |
| `scripts/tests/story-compression.test.ts` | 7-case self-check |

## 8. VERIFICATION

```
npx tsx scripts/tests/story-compression.test.ts   → STORY-COMPRESSION: 7/7 GREEN
npx tsc --project tsconfig.server.json --noEmit   → 0 errors
npx tsc -p tsconfig.json --noEmit                 → 104 (all pre-existing, unchanged; 0 new)
yarn build                                        → exit 0
```

## 9. NEXT OBJECTIVES

1. **Spike follow-up** — nightly job compares today's packet to the 30-day
   packet; a valence delta ≥ 1.0 or entry-volume spike queues a Log follow-up.
2. **Morning question** — seed the morning prompt (web + LOT® device) from the
   last `generated_story.metadata.packet.low`.
3. **Story chain** — month/year stories compress from stored week stories
   rather than raw rows (story-of-stories), cutting tokens ~10×.
4. **Arcade surface** — show rank in Public Profile "Level:" field next to badges.
