# LOT® AI: LOG STORY COMPRESSION ENGINE (SCE-1)
## Field Manual · Log Command Surface `/system` · `/story [period]`

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL FIELD MANUAL                ║
║  SCE-1 · STORY COMPRESSION ENGINE                                ║
║  December 3, 2026 · Branch: claude/youthful-ritchie-ipoo4n       ║
║  Authorized: S-2                                                 ║
║  Classification: INTERNAL · ENGINEERING                          ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BOTTOM LINE UP FRONT (BLUF)

| # | Item | Status |
|---|------|--------|
| 1 | `/system` lists every Log command, grouped by function | **OPERATIONAL** |
| 2 | `/story` compresses a **day / week / month / year** into a story | **OPERATIONAL** |
| 3 | Journal entries now actually feed the story (event-name defect fixed) | **FIXED** |
| 4 | Deterministic digest (QIE stage) before the AI vendor stage | **NEW** |
| 5 | Arcade XP, level, rank, streak and combo in every story | **NEW** |
| 6 | Spike, silence and mood-trend detection → machine follow-up questions | **NEW** |
| 7 | Offline fallback story generated from the digest (never empty) | **NEW** |
| 8 | Story + full digest stored as `generated_story` for future loops | **NEW** |

**Critical defect corrected:** the previous `/story` route filtered journal rows by
event `log_entry` / `journal`. Live Log entries are stored as event **`note`**,
so the AI never saw the user's own journal text. SCE-1 reads `note`, `journal`
and `log_entry`.

---

## 1. MISSION

The Log is a **passive AI interface**. The operator writes, and nothing asks them
anything. Every entry is stamped with the environment (temperature, humidity,
weather, city, time zone, moon phase, zodiac, rokuyo) by `getLogContext()`.

SCE-1 turns that stream back into a **compressed narrative**, so the loop closes:

```
  operator writes ──► context-stamped Log ──► SCE-1 digest ──► story
        ▲                                                      │
        └────────── follow-up question (machine asks first) ◄──┘
```

---

## 2. PIPELINE ARCHITECTURE

Doctrine: **LOT User data → LOT Quantum Intent Engine → AI vendor processor (Together AI) → LOT personalized data stored**

```
┌──────────────────────┐   ┌───────────────────────────┐   ┌──────────────────┐   ┌──────────────────────┐
│ STAGE 1 · USER DATA  │──►│ STAGE 2 · QIE DIGEST      │──►│ STAGE 3 · VENDOR │──►│ STAGE 4 · STORAGE    │
│ Log rows in window   │   │ compressLogs()            │   │ Together AI      │   │ Log.event =          │
│ + lifetime rows (XP) │   │ renderDigestBlock()       │   │ generateCompl.   │   │  'generated_story'   │
│ note / checkins /    │   │ deterministic · pure      │   │ ── on failure ──►│   │ metadata.digest      │
│ answers / context    │   │ src/shared/utils/         │   │ renderFallback   │   │ metadata.period      │
│                      │   │  story-compression.ts     │   │  Story(digest)   │   │ metadata.engine      │
└──────────────────────┘   └───────────────────────────┘   └──────────────────┘   └──────────────────────┘
```

| Stage | Location | Failure mode | Behaviour on failure |
|-------|----------|--------------|----------------------|
| 1 | `POST /api/story` (`src/server/routes/api.ts`) | DB error | 500 (standard Fastify) |
| 2 | `src/shared/utils/story-compression.ts` | none (pure function) | n/a |
| 3 | `aiEngineManager.getEngine('together')` | vendor down / empty | `engine: 'fallback'`, digest prose |
| 4 | `fastify.models.Log.create` | write error | story still returned, `logId: null` |

The digest is **deterministic**: same logs + same `now` give the same digest. It is
the stable, auditable layer between raw data and the probabilistic vendor.

---

## 3. COMMAND SURFACE (LOG)

### 3.1 `/system`: command index

Typing `/system` (or `/commands`) anywhere in a Log entry opens the **SYSTEM:** block:

```
LOT® AI — STORY
/story        Compress your week into a story
/story day    Compress today (alias: d, today, 24h)
/story week   Compress the last 7 days (alias: w, 7d)
/story month  Compress the last 30 days (alias: m, 30d)
/story year   Compress the last 365 days (alias: y, 365d)

INTELLIGENCE
/qi [query] · /scan · /qos · /assembly · /phys · /silent (/sil) · /how

SELF-CARE
/breathe · /freeze · /prayer · /fast

ENVIRONMENT
/synth · /radio · /night · /system (/commands)

EMOJI KEYS
📖 story · 🕯️ prayer · 🎹 synth · 🎧 radio · 🌙 night · 🧊 freeze
```

### 3.2 `/story [period]`: compressed story

| Input | Period | Window |
|-------|--------|--------|
| `/story` | week (default) | last 7 days |
| `/story day` · `d` · `today` · `24h` · `1d` | day | last 24 h |
| `/story week` · `w` · `7d` · `weekly` | week | last 7 days |
| `/story month` · `m` · `30d` · `monthly` | month | last 30 days |
| `/story year` · `y` · `365d` · `yearly` · `annual` | year | last 365 days |
| `📖` (emoji only) | week | last 7 days |

**Settle timer (1.2 s).** The trigger detector fires as soon as `/story` is
typed. The old code sent the request at that moment, so a period argument could
never arrive. SCE-1 **arms** the command on detection and **fires** 1.2 s after
the last keystroke. It then re-parses the full text, so `/story month` is read
whole. If the command is deleted before the timer fires, nothing is sent.

**Word-boundary safety.** `/storyteller` does not trigger. `/story weekend` resolves
to the default period, and `stripStoryCommand` keeps "weekend" in the text it sends.

### 3.3 Output in the Log

```
📖 MONTH:
PERIOD          MONTH · 30D · 2026-11-03 → 2026-12-03
ENTRIES         41 LOG · 88 SIGNALS · 3120 WORDS
COVERAGE        22/30 DAYS (73%)
MOOD            CALM · TREND RISING
THREADS         ocean · deadline · tea · sleep · mother
HIGH PEAK       2026-11-29 · GRATEFUL
LOW PEAK        2026-11-12 · EXHAUSTED
SPIKE           2026-11-12 · 3.5× BASELINE
FIELD           LOS ANGELES · 18°C · 52% · CLEAR SKY
SKY             WAXING GIBBOUS · SAGITTARIUS
RHYTHM          EVENING WRITER
ARCADE          · LVL 12 INITIALIZING · 7480 XP · +970 TO NEXT
STREAK          9D · COMBO ×1.1

<story paragraphs, second person, ending in one forward question>
```

The story is also appended to the entry text as `📖 MONTH — <story>`, so it
persists through NoteEditor remounts. This is the same persistence pattern `/prayer` uses.

---

## 4. DIGEST SPECIFICATION (`StoryDigest`)

| Field | Derivation |
|-------|-----------|
| `journalEntries` | non-empty rows with event ∈ {`note`,`journal`,`log_entry`} |
| `totalSignals` | all user rows in the window, machine events excluded¹ |
| `activeDays` / `coverage` | distinct UTC days with ≥1 signal ÷ period days |
| `words`, `topTerms` | tokens ≥3 chars (Latin + Cyrillic), stopwords removed, top 8 |
| `moods`, `dominantMood` | `metadata.emotionalState` counts / mode |
| `moodTrend` | mean valence, 2nd half − 1st half: > +0.5 rising · < −0.5 falling · else steady |
| `highPeak` / `lowPeak` | per-day valence (check-in mood preferred, else text lexicon), max / min, with excerpt ≤140 chars |
| `spikes` | days with ≥3 journal entries **and** ≥2× median daily journal count (top 3) |
| `silenceGapDays` | longest run of days with zero signals |
| `dominantWindow` | mode of NIGHT / DAWN / MORNING / AFTERNOON / EVENING (UTC hour) |
| `context` | mode city / weather / moon / zodiac; mean temp (K→°C) and humidity |
| `arcade` | see §5 |
| `followUps` | see §6 |

¹ Machine events excluded: `generated_story`, `lot_ai_story`, `prayer_scripture`,
`system_snapshot`, `settings_change`, `qi_rfi`, `assembly_directive`.

**Mood valence table** (`MOOD_VALENCE`):

```
+2  excited · energized · fulfilled · grateful
+1  hopeful · calm · peaceful · content
-1  uncertain · restless · tired
-2  anxious · overwhelmed · exhausted
```

---

## 5. ARCADE: GAMIFIED EVOLUTION (SELF-CARE GRADE)

LOT is a self-care company, so the Arcade rewards **rhythm and honesty, not volume**.

### 5.1 XP weights (`ARCADE_XP`)

| Signal | XP |
|--------|----|
| Log entry (`note`/`journal`/`log_entry`, non-empty) | 10 |
| Emotional check-in | 6 |
| Memory answer / self-care / energy check-in | 5 |
| Intention / goal progress | 4 |
| Chat message | 2 |
| Any other user signal | 1 |
| Machine-generated rows, empty notes | 0 |

### 5.2 Curve, combo, ranks

```
XP to reach level L  = 50 · L²          (L1 = 50 · L5 = 1 250 · L10 = 5 000 · L20 = 20 000)
Combo multiplier     = 1 + 0.1 per full streak week, capped at ×2.0
Streak               = consecutive active days ending today or yesterday
```

| Level | Rank | Glyph |
|-------|------|-------|
| 50+ | TRANSPARENT | ◉ |
| 40–49 | OPTIMIZED | ◯ |
| 30–39 | COMPILED | ○ |
| 20–29 | INTEGRATED | ∘ |
| 10–19 | INITIALIZING | · |
| 0–9 | BOOTSTRAPPING | · |

The rank ladder mirrors the EvolutionWidget CQGS stages, so the Log and the widget
show the same identity. The AI prompt limits the Arcade to **one quiet mention**
per story ("never as hype").

---

## 6. MACHINE-FIRST FOLLOW-UPS

The machine asks first when a pattern shifts. `deriveFollowUps()` emits up to 3
questions. They go into the prompt, and the first one closes the fallback story:

| Detector | Condition | Question template |
|----------|-----------|-------------------|
| Spike | top spike present | "On {day} you wrote {n} entries — {r}× your usual rhythm. What was moving that day?" |
| Falling | `moodTrend = falling` | "Your check-ins have been trending lower. What would make tomorrow 10% lighter?" |
| Rising | `moodTrend = rising` | "Your check-ins are rising. What changed that you want to keep?" |
| Silence | gap ≥ 3 days | "There was a {n}-day silence in this {period}. Was that rest or distance?" |
| Low peak | valence ≤ −1 | "{day} read as your lowest point. Is it still with you?" |

The digest and its follow-ups are stored in `metadata.digest`. Morning questions,
widgets and the LOT® computer device can read them later without re-running the LLM.

---

## 7. API CONTRACT

`POST /api/story` · rate limit 5/min · Usership tag required (403 otherwise)

**Request**
```json
{
  "logText": "string",
  "period": "day | week | month | year",
  "quantumState": { "energy": "", "clarity": "", "alignment": "", "needsSupport": "" },
  "userIndex": { "overall": 0, "dimensions": {}, "trend": "" }
}
```
`period` is optional and defaults to `week`. Invalid values also fall back to `week`.

**Response**
```json
{
  "story": "string (never empty)",
  "logId": "uuid | null",
  "period": "week",
  "digest": { "…StoryDigest…": "" },
  "header": "PERIOD  WEEK · 7D · …",
  "engine": "together | fallback"
}
```

**Stored row:** `Log { event: 'generated_story', text: story, context: getLogContext(),
metadata: { story, period, engine, digest, logText, quantumState, timestamp } }`

**Query bounds:** window rows limit 2 000 (year: 5 000). Lifetime XP rows limit 20 000,
attributes `event,text,createdAt` only.

---

## 8. PRIVACY & SECURITY POSTURE

- Server logs record the user **id** and counts. Email and journal text are no longer printed (the old route printed both).
- The prompt receives at most 12 journal samples of ≤220 chars plus the digest. Full journals are never sent.
- Excerpts in the digest are capped at 140 chars.
- The digest module is pure and has no I/O. It cannot leak data on its own.
- Usership gate and rate limit are unchanged.

---

## 9. FILE MANIFEST

| File | Change |
|------|--------|
| `src/shared/utils/story-compression.ts` | **NEW**: SCE-1 engine (parse, window, compress, arcade, follow-ups, renderers) |
| `src/server/routes/api.ts` | `/story` rewritten: period window, QIE digest, Together AI, fallback, storage |
| `src/client/components/Logs.tsx` | settle timer, period parse, grouped `/system`, digest header in 📖 block |
| `src/client/queries.ts` | `useStoryGeneration` request/response types (period, digest, header, engine) |
| `src/client/utils/logTriggers.ts` | `story-mode` doc comment |
| `scripts/test-story-compression.ts` | **NEW**: regression checks |
| `docs/technical/LOG-STORY-COMPRESSION-ENGINE.md` | this manual |

---

## 10. VERIFICATION RECORD

| Check | Command | Result |
|-------|---------|--------|
| SCE-1 regression checks | `npx tsx scripts/test-story-compression.ts` | **PASS** (23 assertions) |
| Server type check | `npx tsc --project tsconfig.server.json --noEmit` | **PASS** (exit 0) |
| Client bundle | `npm run client:build` | **PASS** (duplicate-key warnings in `badges.ts` were already there) |
| Client type check (touched files) | `npx tsc --noEmit -p tsconfig.json` | 4 errors in `Logs.tsx`, **identical to baseline**, none introduced |

Not verified in this session: live Together AI completion and DB write. Both need
production credentials. The fallback path covers the vendor stage when it is unavailable.

---

## 11. NEXT OPERATIONS (RECOMMENDED)

1. **Scheduled compression.** Run `compressLogs(…, 'week')` in `scheduled-jobs.ts`. Push `followUps[0]` as the Monday morning question (widget + LOT® device).
2. **Year in review.** On 31 Dec, run `/story year` automatically. Store the result as `lot_ai_story` with `period: 'year'`.
3. **Timezone-true days.** Bucket days in `user.timeZone` rather than UTC. The digest currently uses UTC days.
4. **Story chain.** Feed the previous period's stored `digest` into the next prompt, so stories compress stories ("the loop compresses the loop").
5. **Arcade badges.** Map `ARCADE_RANKS` transitions to Badge Codex unlocks (`LVL-UP` toasts via `EvolutionMilestoneToast`).

---

```
END OF FIELD MANUAL · SCE-1 · LOT SYSTEMS CORPORATION · S-2
```
