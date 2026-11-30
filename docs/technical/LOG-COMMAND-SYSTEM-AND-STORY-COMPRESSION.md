<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® LOG — COMMAND SYSTEM & STORY COMPRESSION

## Classification: RESTRICTED // S-2 EYES

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL ORDER                       ║
║  TO-LOG-001 · Log Command System + /story Compression Engine     ║
║  Effective: 30 November 2026 · Status: OPERATIONAL               ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

| Field            | Value |
|------------------|-------|
| Order            | TO-LOG-001 |
| Supersedes       | Hard-coded `/system` list and unbounded `/story` prompt in `Logs.tsx` / `api.ts` (pre-2026-11-30) |
| Engine           | Together AI (narration only) · deterministic compression (local) |
| Primary files    | `src/shared/utils/story-compression.ts` · `src/client/utils/logTriggers.ts` · `src/client/components/Logs.tsx` · `src/server/routes/api.ts` (`POST /api/story`) |
| Verification     | `yarn test:log` (12 suites, all assertions green) · `yarn build` green |

---

## 1. MISSION

The Log is LOT's **passive AI surface**. The operator writes; the machine does not
prompt, interrupt or chat. Every entry is stored with a snapshot of the moment —
time, weather, temperature, humidity, city, moon phase, zodiac — without a photo
or a sound recording.

Two commands make that record useful to the operator:

| Command | Mission |
|---------|---------|
| `/system` | Show every command the Log understands. One table, never out of date. |
| `/story [day\|week\|month\|year]` | Compress the operator's entries and their context snapshots for the period into a short second-person story, surfacing the **high peak** and **low peak**, and hand back one follow-up question. |

The story is the return leg of the compression loop: the machine reads the
operator's period, compresses it, and gives it back so the next entries are
written with that context. It is how the machine "follows up" on a spike or
pattern change without becoming a chatbot.

---

## 2. OPERATOR PROCEDURE

### 2.1 `/system`

1. Type `/system` anywhere in a Log entry.
2. The **SYSTEM:** block opens under the entry with the command index, grouped:

```
LOT® LOG — COMMAND INDEX

NARRATIVE
  /story [day|week|month|year]  Compressed story of your period · default week
  /prayer                       Contextual scripture

INTELLIGENCE
  /qi [query]                   Ask the Quantum Intelligence engine
  /scan                         System status overview
  /qos                          Quantum OS state analysis
  /assembly                     Self-assembly module status
  /phys                         Physiological cohort report

SELF-CARE
  /breathe                      4-2-6 breathing exercise
  /freeze                       Pause and reflect protocol
  /silent                       Signal silence acknowledgement
  /sil                          Signal silence check
  /fast                         Orthodox fasting calendar
  /how                          LOT AI check-in (System tab)

ENVIRONMENT
  /synth                        Toggle keyboard sound
  /radio                        Toggle radio
  /night                        Dark mode

SYSTEM
  /system                       This command index

EMOJI
  🎹 synth · 🎧 radio · 🌙 night · 🕯️ prayer · 🧊 freeze · 📖 story · ❗ cohort support

SHORTCUTS
  Ctrl+Enter  Save log immediately

Every entry is stored with its moment: time, weather, place, moon.
```

### 2.2 `/story`

| Typed | Period | Window |
|-------|--------|--------|
| `/story` | week (default) | last 7 × 24 h |
| `/story day` · `/story today` · `/story d` · `/story 24h` | day | last 24 h |
| `/story week` · `/story w` · `/story 7d` | week | last 7 days |
| `/story month` · `/story m` · `/story 30d` | month | last 30 days |
| `/story year` · `/story y` · `/story annual` · `/story 365d` | year | last 365 days |
| `/story:month` · `/story-month` | month | colon / hyphen forms accepted |
| `📖` | week | emoji trigger |

1. Type `/story` and, optionally, a period. The editor waits **1.5 s** after the
   trigger so the period argument can be read before the request leaves.
2. The **📖** block opens with a loading indicator, then shows:
   - **Grid** — terminal readout of the compressed period (§4.3)
   - **Story** — the narrative (Together AI, or deterministic fallback)
   - **↳ Follow-up** — one question, only when a low peak, spike or downward shift was detected
3. The story is appended to the entry as `📖 STORY · <PERIOD>\n<story>` so it
   persists across editor remounts. It is **excluded from future compressions**
   (§5.3) — the machine never re-reads its own narration as the operator's words.

Rate limit: 5 requests / minute / operator. Usership tag required (unchanged).

---

## 3. ARCHITECTURE — THE FOUR-STAGE PIPELINE

```
 ┌───────────────────────┐   ┌─────────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐
 │ STAGE 1               │   │ STAGE 2                 │   │ STAGE 3              │   │ STAGE 4              │
 │ LOT USER DATA         │──▶│ QUANTUM INTENT ENGINE   │──▶│ AI VENDOR PROCESSOR  │──▶│ LOT PERSONALIZED     │
 │                       │   │ compressStory()         │   │ Together AI          │   │ DATA STORED          │
 │ Log rows in window:   │   │ deterministic, pure     │   │ narration only       │   │ Log event            │
 │  event = note         │   │ → StoryDigest           │   │ ≤512 tokens          │   │ 'generated_story'    │
 │  event = emotional_   │   │ → digestToPromptBlock() │   │                      │   │ metadata.digest      │
 │          checkin      │   │ → renderDigestGrid()    │   │ on failure:          │   │ metadata.period      │
 │ + context snapshot    │   │                         │   │ renderDigestNarrative│   │ metadata.source      │
 └───────────────────────┘   └─────────────────────────┘   └──────────────────────┘   └──────────────────────┘
```

**Doctrine: the AI narrates, it does not compress.** Stage 2 is pure TypeScript
with no imports and no network. A digest is always produced. If Together AI is
unreachable, Stage 3 falls back to `renderDigestNarrative()` and the operator
still receives a true, grounded story. Under the previous build the operator
received a placeholder sentence.

### 3.1 Request / response contract — `POST /api/story`

Request:

```json
{
  "logText": "long walk today /story week",
  "period": "week",
  "quantumState": { "energy": "…", "clarity": "…", "alignment": "…" },
  "userIndex": { "overall": 72, "trend": "rising" }
}
```

`period` is optional. If absent or invalid, the server parses it from `logText`
(`parseStoryPeriod`). Unknown arguments (`/story about cats`) resolve to `week`.

Response:

```json
{
  "story": "This week you wrote 6 entries across 4 days in Lisbon…",
  "logId": "uuid | null",
  "period": "week",
  "grid": "STORY           WEEK · 2026-11-23 → 2026-11-30\n…",
  "followUp": "On 2026-11-27 you wrote \"…\". How does that sit with you now?",
  "arcade": { "xp": 151, "level": 2, "rank": "SCRIBE", "nextLevelXp": 200, "progress": 0.67 },
  "source": "together | deterministic"
}
```

All new fields are additive; older clients that read only `story` / `logId` are
unaffected.

---

## 4. STAGE 2 — COMPRESSION SPECIFICATION

Module: `src/shared/utils/story-compression.ts` (shared by client, server, tests).

### 4.1 Input filtering

| Rule | Purpose |
|------|---------|
| `createdAt` ∈ [now − period, now] | Window |
| `event === 'note'` (or unset) for journal | Only operator-authored Log entries |
| `event === 'emotional_checkin'` → `metadata.emotionalState` | Mood stream, blended into tone |
| Text starting with `📖` / `🕯️`, or a bare `/command` | Excluded (machine output / command echo) |
| `stripGeneratedTail()` removes `\n\n📖 …` / `\n\n🕯️ …` | Prevents self-ingestion of prior stories |
| `stripStoryCommand()` removes `/story [period]` | Command text never scored |

> **Defect corrected:** the previous `/story` route filtered on events `log_entry`
> and `journal`, which LOT never writes (journal rows are `note`). Recent entries
> were therefore always empty and the AI wrote from moods alone. Fixed.

### 4.2 Digest fields

| Field | Derivation |
|-------|-----------|
| `entryCount`, `wordCount` | Filtered journal entries |
| `activeDays` | Distinct **user-local** days (`context.date`, falls back to UTC) |
| `longestStreak` | Longest run of consecutive active days |
| `peakDay`, `spike` | Busiest day; spike = ≥3 entries and ≥2× the per-active-day mean, with ≥2 active days |
| `timeOfDay` | morning 05–12 · afternoon 12–17 · evening 17–22 · night 22–05 (local hour) |
| `cities`, `avgTempC`, `avgHumidity`, `dominantWeather`, `dominantMoon`, `dominantZodiac` | Context snapshots (Kelvin → °C) |
| `tone` | Mean valence of entries + mood check-ins → `bright` > 0.15 · `heavy` < −0.15 · else `steady` |
| `shift` | Second-half mean − first-half mean (≥4 entries) → `rising` > 0.2 · `falling` < −0.2 |
| `high`, `low` | Highest positive / lowest negative entry, ≤140-char excerpt + day, hour, city, °C, weather, moon |
| `themes` | Top 5 recurring terms (≥4 chars, stopwords removed, document frequency ≥2) |
| `followUp` | Priority: low peak ≤ −0.3 → spike → falling shift → none |
| `arcade` | §6 |

### 4.3 Valence scorer

Small self-care lexicon (≈55 positive, ≈55 negative terms). Not a clinical
instrument — it **ranks entries relative to each other** to locate peaks.

- Negators (`not`, `never`, `didn't` …) flip the next two tokens **within the same
  clause only**; `. , ; ! ? \n` reset scope. (`"could not sleep. Overwhelmed"` → negative.)
- Score = raw ÷ √max(tokens, 6). The floor of 6 stops two-word entries from
  dominating peaks.
- `!` adds ±0.25 each (max 3) in the direction of the existing sign.

### 4.4 Grid readout (shown above the story)

```
STORY           WEEK · 2026-11-23 → 2026-11-30
ENTRIES         6 · 4/7 DAYS · STREAK 2D
TONE            BRIGHT · TREND FALLING
RHYTHM          AM ████ PM █░░░ EV ░░░░ NT ███░
FIELD           LISBON · 14°C · 75% · FULL MOON
▲ HIGH          2026-11-24
▼ LOW           2026-11-27
⚡ SPIKE         2026-11-27 · 3 ENTRIES
ARCADE          LV2 SCRIBE · 151/200 XP █████░░░
```

### 4.5 Deterministic narrative (fallback / zero-AI mode)

```
This week you wrote 6 entries across 4 days in Lisbon under clear sky and around
14°C, mostly in the morning. What kept returning: work, calm, walk. The high point
came on 2026-11-24: "Morning tea ritual, calm and rested. Long walk in the sun".
The low point, on 2026-11-27, you named honestly: "Exhausted and anxious, could
not sleep. Overwhelmed by work". Your entries grew heavier toward the end. Keep
what is working. Notice it while it is here.
```

Empty period: *"This week is still unwritten. The machine is listening — one line
is enough to begin."* No AI call is made when `entryCount === 0`.

---

## 5. STAGE 3 / 4 — VENDOR & STORAGE

### 5.1 Prompt discipline

The vendor receives `digestToPromptBlock(digest)` plus operator state and the
current entry (≤300 chars). Word budget by period: day 90 · week 140 · month 180 ·
year 220. The system prompt forbids invented events, advice, diagnosis, titles,
lists and exclamation marks, and requires one quiet forward-looking closing line.

### 5.2 Data minimization

| Leaves LOT for the vendor | Stays in LOT |
|---------------------------|-------------|
| Aggregates (counts, rhythm, °C, humidity, moon, tone, themes) | All other entry text |
| Two excerpts ≤140 chars (high + low peak) | Entries outside the window |
| City name | Coordinates, email, user id |

The server log line no longer prints the operator's email or entry text; it
prints user id, period and entry count.

### 5.3 Persistence

A `Log` row is written with `event: 'generated_story'`, the request-time context
snapshot, and `metadata = { story, period, source, digest, logText, quantumState, timestamp }`.
The full digest is retained so later jobs (weekly Job 24, month/year compression,
follow-up scheduling) can consume structured data without re-scanning raw logs.
Persistence failure does not block the response (`logId: null`).

---

## 6. ARCADE LAYER — NARRATIVE XP

LOT is a self-care company. The arcade layer rewards **presence**, never volume
or performance, and never penalizes a hard period.

| Source | XP |
|--------|----|
| Entry (max 5 counted per day) | +10 |
| Active day | +15 |
| Each day of the longest streak | +5 |
| Every 25 words (capped at 40 XP × active days) | +1 |
| **Honesty bonus** — a low peak was named | +20 |

Level *n* requires 50·(n−1)² XP → L1 0 · L2 50 · L3 200 · L4 450 · L5 800 · L6 1250 · L7 1800 · L8 2450.

| Lv | Rank |
|----|------|
| 1 | INITIATE |
| 2 | SCRIBE |
| 3 | CHRONICLER |
| 4 | ARCHIVIST |
| 5 | LOREKEEPER |
| 6 | NARRATOR |
| 7 | ORACLE |
| 8+ | MYTHWRIGHT |

Narrative XP is **per period** (a week's XP describes that week). It is returned
in the response and stored in the digest; it is not yet merged into the global
badge ledger (`src/client/utils/badges.ts`). See §9.

---

## 7. COMMAND REGISTRY — SINGLE SOURCE OF TRUTH

`LOG_COMMANDS` in `src/client/utils/logTriggers.ts` holds `{ trigger, usage, description, group }`
for every slash trigger. `/system` renders from it via `renderSystemHelp()`.

**Adding a command (mandatory sequence):**

1. Add the `LogTrigger` union member and a `RULES` entry (keyword / emoji).
2. Add a `LOG_COMMANDS` entry with usage, description, group.
3. Handle the trigger in the `NoteEditor` trigger effect in `Logs.tsx`.
4. Add the keyword to the coverage list in `scripts/tests/test-log-commands.ts`.
5. `yarn test:log && yarn build` — both must be green before push.

> **Defect corrected:** `/sil` was detected but missing from the old hard-coded
> help list. The registry test now fails if any documented keyword is missing.

---

## 8. VERIFICATION

```
$ yarn test:log
LOG COMMANDS
  ✓ /system and /story are detected
  ✓ every slash trigger appears exactly once in the command registry
  ✓ /system help lists /story with periods
STORY PERIOD PARSING
  ✓ parseStoryPeriod
  ✓ stripStoryCommand / stripGeneratedTail
COMPRESSION
  ✓ window + journal filtering
  ✓ peaks
  ✓ spike + rhythm + environment
  ✓ renderers
  ✓ empty period is graceful
  ✓ arcade rewards presence, caps volume
  ✓ negation flips valence

12 passed
```

`yarn build` — client (esbuild) and server (`tsc -p tsconfig.server.json`) green.
Client `tsc --noEmit` reports no errors in any line changed by this order (the
remaining `Logs.tsx` diagnostics at L100/L104/L3792/L3859 predate it).

---

## 9. OPEN ITEMS / NEXT ORDERS

| # | Item | Notes |
|---|------|-------|
| N-1 | Scheduled month / year compression | Reuse `compressStory` in a job beside Job 24; store `monthlyStory` / `yearlyStory` in user metadata. |
| N-2 | Morning question from `followUp` | Feed the last digest's `followUp` into the Memory Engine question builder so the machine asks first (device or widget). |
| N-3 | Merge Narrative XP into badge ledger | e.g. `story_first`, `story_year`, `honest_low` badges triggered on `generated_story`. |
| N-4 | Hierarchical compression | Year story from 12 stored month digests instead of 2000 raw rows. |
| N-5 | Lexicon i18n | Current lexicon is English-only; non-English entries score neutral (still counted for rhythm, place, streak). |

---

*LOT Systems Corporation · TO-LOG-001 · End of order.*
