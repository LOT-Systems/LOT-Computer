<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® Log Command System & Story Compression Engine

## Classification: RESTRICTED // S-2 EYES
## Document: LOT-TM-LOG-001 · Revision A · 2026-11-29
## Status: OPERATIONAL (build green · 27/27 tests pass)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT® AI — LOG (JOURNAL) COMMAND LAYER                           ║
║  /system · /story [day|week|month|year] · Story Compression v1   ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. Bottom Line Up Front (BLUF)

1. **`/system`** in any Log entry prints every Log command, grouped by doctrine.
   The list now comes from one registry (`src/client/utils/logCommands.ts`), so it
   cannot drift from the code.
2. **`/story`** compresses the user's Journal into a story. It now takes a period:
   `/story` (week, default), `/story day`, `/story month`, `/story year`.
3. A new pure module, the **Story Compression Engine (SCE)**
   (`src/shared/utils/story-compression.ts`), turns raw Log entries plus their
   context meta-data (weather, humidity, city, timezone, moon phase) into a bounded
   **Compression Packet**. The packet is what Together AI receives, and it is
   also the deterministic fallback story when the vendor is unavailable.
4. **Defect fixed (P1):** the old `/story` endpoint selected journal rows with
   `event IN ('log_entry','journal')`. Log entries are stored as `event = 'note'`,
   so the story never saw a single journal line. The SCE treats `note` as the
   canonical journal event.
5. **Arcade layer:** every story header shows a **Journal Rank** (level, title, XP
   bar, streak). It rewards coming back rather than volume.

---

## 1. Doctrine

The Log is a **passive AI UI**. The user writes and the machine listens. There are
no prompts, no chat box, and no questions inside the Journal. Every entry is
stamped with its moment (weather, place, sky) without a photo or a sound record.

Slash commands are the only way to talk to the machine from the Log. They are:

- **Inline:** typed anywhere in an entry, detected as whole tokens (`/story`,
  not `/storyline`).
- **Additive:** several commands may share one entry.
- **Non-destructive:** a command never deletes the user's words. Generated output
  (📖 story, 🕯️ scripture) is appended below the entry.
- **Excluded from signal:** the SCE removes slash tokens and generated blocks
  before it analyzes text, so the machine never learns from its own voice.

---

## 2. Pipeline

```
 ┌──────────────────────┐   user types "/story month"
 │  LOG (NoteEditor)    │──────────────────────────────┐
 │  Logs.tsx            │   1.4 s settle window         │
 └──────────────────────┘   (reads period arg)          ▼
                                            ┌──────────────────────────┐
  Quantum Intent Engine (client store) ───▶ │ POST /api/story          │
  getUserState() · getUserIndex()           │ { logText, period,       │
                                            │   quantumState, index }  │
                                            └────────────┬─────────────┘
                                                         │
                         Log rows: note|log_entry|journal|emotional_checkin
                                                         ▼
                                            ┌──────────────────────────┐
                                            │ STORY COMPRESSION ENGINE │
                                            │ compressEntries()        │
                                            │ → CompressionPacket      │
                                            └──────┬─────────────┬─────┘
                                                   │             │
                                renderPacketForPrompt()   renderFallbackStory()
                                                   ▼             │
                                       ┌────────────────────┐    │
                                       │ TOGETHER AI        │    │ vendor down /
                                       │ (AI vendor proc.)  │    │ 0 entries
                                       └─────────┬──────────┘    │
                                                 ▼               ▼
                                       ┌─────────────────────────────────┐
                                       │ Log.create(event='generated_    │
                                       │ story', metadata:{period,source,│
                                       │ header, packet, ...}, context)  │
                                       └─────────────────────────────────┘
                                                 │
                                   { story, header, period, source, logId }
                                                 ▼
                                Log UI: 📖 block (header + story)
                                Entry text: "📖 <story>" appended
```

The design follows the proposed logic:
**LOT User data → LOT Quantum Intent Engine → AI vendor processor (Together AI) →
LOT personalized data stored.** The full packet is stored with every generated story
(`metadata.packet`). Later compressions and follow-ups can therefore read the
machine's earlier view of a period without recomputing it.

---

## 3. Command Registry (`/system`)

Source: `src/client/utils/logCommands.ts` → `LOG_COMMANDS`, `renderSystemHelp()`.

| Group        | Command          | Trigger id        | Effect                                    |
|--------------|------------------|-------------------|-------------------------------------------|
| STORY        | `/story`         | `story-mode`      | Compressed story, last 7 days             |
| STORY        | `/story day`     | `story-mode`      | Last 24 h                                 |
| STORY        | `/story month`   | `story-mode`      | Last 30 days                              |
| STORY        | `/story year`    | `story-mode`      | Last 365 days                             |
| INTELLIGENCE | `/qi [query]`    | `qi-rfi`          | Ask Quantum Intelligence                  |
| INTELLIGENCE | `/scan`          | `ai-scan`         | System status overview                    |
| INTELLIGENCE | `/qos`           | `qos-report`      | Quantum OS state                          |
| INTELLIGENCE | `/phys`          | `phys-report`     | Physiological cohort report               |
| INTELLIGENCE | `/assembly`      | `assembly-check`  | Self-assembly module status               |
| SELF-CARE    | `/how`           | `how-checkin`     | Opens LOT AI check-in (System tab)        |
| SELF-CARE    | `/breathe`       | `breathe`         | 4-2-6 breathing                           |
| SELF-CARE    | `/freeze`        | `freeze-widgets`  | Pause and reflect                         |
| SELF-CARE    | `/prayer`        | `prayer-mode`     | Contextual scripture                      |
| SELF-CARE    | `/fast`          | `force-fast`      | Orthodox fasting calendar                 |
| SELF-CARE    | `/silent`        | `silent-mode`     | Signal silence check                      |
| ENVIRONMENT  | `/radio`         | `radio-toggle`    | Toggle radio                              |
| ENVIRONMENT  | `/synth`         | `toggle-synth`    | Toggle keyboard sound                     |
| ENVIRONMENT  | `/night`         | `night-mode`      | Dark mode                                 |
| SYSTEM       | `/system`        | `system-help`     | This screen                               |

Period aliases accepted by `/story`: `d · today · 24h`, `w · 7d`, `m · 30d`,
`y · 365d`. Anything else falls back to `week`.

### 3.1 Adding a command (SOP)

1. Add the rule to `RULES` in `src/client/utils/logTriggers.ts`.
2. Add the handler branch in the NoteEditor trigger effect in `Logs.tsx`.
3. Add one row to `LOG_COMMANDS`.
4. Run `yarn test:story`. The test "every registry usage maps to its trigger"
   fails if steps 1 and 3 disagree.

### 3.2 Render contract

`renderSystemHelp()` returns newline text. In `Logs.tsx`:
- lines starting with `/` are command rows, split on two or more spaces;
- other non-empty lines are section labels (11 px, letter-spaced);
- empty lines are spacers.

---

## 4. Story Compression Engine (SCE) v1

File: `src/shared/utils/story-compression.ts`. It is pure: no DOM, no stores, and
no I/O. `now` is always injected. It is shared by the client (period parsing, text
cleaning) and the server (`/api/story`).

### 4.1 Compression Packet

| Field               | Meaning                                                           |
|---------------------|-------------------------------------------------------------------|
| `period/from/to`    | Window: `now − N days` → `now` (N = 1 / 7 / 30 / 365)             |
| `entryCount`        | Journal entries with non-empty user text in the window            |
| `activeDays`        | Distinct UTC days with ≥1 entry                                   |
| `totalWords/avg…`   | Word counts after cleaning                                        |
| `timeOfDay`         | dawn 5–8 · morning 8–12 · afternoon 12–17 · evening 17–22 · night, computed in the **entry's own `context.timeZone`** |
| `cities`            | Top 3 `context.city`                                              |
| `avgTempC`          | Mean of `context.temperature` (stored in Kelvin; values > 150 are converted) |
| `avgHumidity`       | Mean `context.humidity`                                           |
| `weather`           | Top 3 `context.weatherDescription`                                |
| `moonPhases`        | Top 2 `context.astroMoonPhase`                                    |
| `moods`             | Counts of `emotional_checkin.metadata.emotionalState`             |
| `keywords`          | Top 8 non-stopword tokens (> 3 chars)                             |
| `sentiment`         | Mean lexicon polarity in [−1, 1], with simple negation            |
| `peaks`             | Strongest **high** and **low** entry, with date, city and excerpt (≤140 chars) |
| `signals`           | `spike`, `drop`, `shift` (see 4.2)                                |
| `arcade`            | Journal Rank (see §5)                                             |

### 4.2 Pattern signals (the follow-up hooks)

| Signal  | Rule                                                                   |
|---------|------------------------------------------------------------------------|
| `spike` | entries in window ≥ 2× entries in the preceding equal window (prior ≥ 3) |
| `drop`  | entries in window ≤ 0.4× prior window (prior ≥ 3)                      |
| `shift` | mean sentiment of 2nd half − 1st half ≥ 0.6 in absolute value (≥ 4 entries) |

Signals go into the AI prompt and into `metadata.packet.signals` on the stored
story. They are the **detected spike or pattern change** that the doctrine says the
machine may later follow up on. The machine asks first, through the morning
question or a widget, and never inside the Log.

### 4.3 Bounding

- At most 14 entries are sampled for week, month and year, and 8 for day. They are
  **evenly spaced across the window**, so a year story is not just the last ten
  days.
- Each sample is ≤ 180 chars.
- Packet text stays under about 6 k chars for any history (enforced by test).
- The server reads ≤ 5,000 rows, filtered by event in SQL (`Op.in`).

### 4.4 Text hygiene

`cleanEntryText()` drops everything from the first line that starts with 📖 or 🕯️.
Generated blocks are always appended last and can span several paragraphs. It
also removes slash tokens along with their period argument.

---

## 5. Arcade Layer: Journal Rank

The self-care company runs an arcade, and the rank rewards return visits rather
than output.

```
XP  = Σ entries (10 + min(words,100)/10)   ← long rants are capped
    + 15 × active days                      ← showing up matters most
    + 5  × current streak                   ← consecutive days ending today/yesterday
Level L → L+1 costs 50·L XP                 ← 50, 100, 150, …
```

| Lvl | Title        | Lvl | Title       |
|-----|--------------|-----|-------------|
| 1   | SIGNAL       | 6   | ARCHIVIST   |
| 2   | OBSERVER     | 7   | CHRONICLER  |
| 3   | SCRIBE       | 8   | ORACLE      |
| 4   | CARTOGRAPHER | 9   | ARCHITECT   |
| 5   | NAVIGATOR    | 10+ | SAGE        |

Rendered in the story header:

```
STORY · MONTH · 23 ENTRIES · 17 DAYS
RANK 6 ARCHIVIST  ▓▓▓▓▓▓░░░░  184/300 XP  ×4 STREAK
```

The rank is computed over **lifetime** journal rows, not only the period. It is
independent of the RPG `currentLevel` in `rpg-narrative.ts`, which counts every
Log event. Journal Rank measures the Journal only.

---

## 6. API Contract

`POST /api/story` (Usership only; 5 requests per minute)

Request:
```json
{ "logText": "walked by the river", "period": "month",
  "quantumState": { "energy": "high", "clarity": "clear", "alignment": "aligned" },
  "userIndex": { "overall": 72, "trend": "rising" } }
```

Response:
```json
{ "story": "This month you…", "header": "STORY · MONTH · …\nRANK …",
  "period": "month", "source": "ai", "logId": "uuid" }
```

`source` is `"compression"` when Together AI failed, returned fewer than 20 chars,
or there were zero entries (no vendor call is made in that case). The response is
the same shape on every path, and the UI never shows an empty block.

Stored row: `event = 'generated_story'`, `text = story`,
`metadata = { story, period, source, header, packet, logText, quantumState, timestamp }`,
`context = getLogContext(user)`.

---

## 7. Client Behaviour

- **Settle window (1.4 s):** `/story` is detected as soon as it is typed, before any
  period argument. The handler waits 1.4 s and then reads the latest text through a
  ref, so `/story month` resolves to `month`. The timer is cleared on unmount.
- The 📖 block renders the two header lines as small letter-spaced labels and the
  story as body text.
- The story (without the header) is appended to the entry as `📖 …` and saved.

---

## 8. Verification

| Check                                  | Result                        |
|----------------------------------------|-------------------------------|
| `yarn test:story` (SCE + registry)     | **27/27 PASS**                |
| `tsc --project tsconfig.server.json`   | 0 errors (baseline 0)         |
| `yarn build` (client + server)         | **GREEN** (pre-existing duplicate-key warnings in `badges.ts` only) |
| Runtime import `#shared/utils/story-compression` from `dist` | resolves, 15 exports |

---

## 9. Known Limits / Next Actions

| ID   | Item                                                                     | Priority |
|------|--------------------------------------------------------------------------|----------|
| N-1  | Feed `metadata.packet.signals` into the morning-question generator (Memory Engine `buildPrompt`) so a spike becomes tomorrow's question | P1 |
| N-2  | Scheduled job: auto-compress week, month and year at period close, and send the result as the next morning prompt (closes the compression loop) | P1 |
| N-3  | Sentiment lexicon is English-only; add RU/JA lexicons                    | P2 |
| N-4  | `/qi` has the same "fires before argument" race that `/story` had; reuse the settle-window pattern | P2 |
| N-5  | Day boundaries use UTC; move `activeDays` and streak to the user's timezone | P3 |
| N-6  | `/rank` command to show Journal Rank without generating a story          | P3 |

---

## 10. File Manifest

| File                                         | Change                               |
|----------------------------------------------|--------------------------------------|
| `src/shared/utils/story-compression.ts`      | **NEW** SCE v1                       |
| `src/client/utils/logCommands.ts`            | **NEW** command registry             |
| `scripts/tests/test-story-compression.ts`    | **NEW** 27 assertions                |
| `src/server/routes/api.ts`                   | `/story` rewritten on SCE; `note` fix |
| `src/client/components/Logs.tsx`             | `/system` from registry; `/story` period + settle; header render |
| `src/client/queries.ts`                      | `useStoryGeneration` types (`period`, `header`, `source`) |
| `package.json`                               | `test:story` script                  |

```
END OF DOCUMENT · LOT-TM-LOG-001 · REV A
```
