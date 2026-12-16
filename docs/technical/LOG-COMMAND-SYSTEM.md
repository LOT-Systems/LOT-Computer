<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG COMMAND SYSTEM — TECHNICAL ORDER LOT-TO-LOG-01

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL ORDER                       ║
║  SUBJECT : LOG (JOURNAL) COMMAND SYSTEM · /system · /story       ║
║  REV     : 1.0 · 16 DEC 2026                                     ║
║  AUTH    : S-2 // VADIK MARMELADOV                                ║
║  CLASS   : INTERNAL — ENGINEERING                                ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

1. Every Log slash command is now declared **once**, in `src/shared/utils/logCommands.ts`. The detector and the `/system` help screen both derive from it. Drift between "what works" and "what is documented" is no longer possible.
2. `/story` accepts a **scope**: `/story day | week | month | year` (default `week`). The server compresses every record in that window into a bounded digest, then hands the digest — not raw logs — to Together AI.
3. **Defect corrected:** `/story` previously filtered journal entries by `event === 'log_entry' | 'journal'`. Log entries are stored as `event: 'note'`. The story module was blind to the journal. Self-care and memory answers had the same mismatch (`memory_answer`/`self_care_checkin` vs the real `answer`/`self_care`). All fixed.
4. Vendor failure no longer returns a placeholder. A **deterministic digest story** built only from recorded facts is served and persisted with `source: 'digest'`.
5. Each story carries an **Arcade** line: level, rank, XP, streak. XP rewards *showing up*, never "good" moods.

---

## 1. MISSION

LOT® AI is a passive, context-first narrative system. The operator writes in the Log without prompts. Each entry is sealed with the **context of the moment** — time, temperature, humidity, sky, city, moon phase, zodiac — via `getLogContext()` (`src/server/utils/logs.ts`). No photo, no audio: the environment *is* the snapshot.

The Log command system is the operator's only explicit control surface inside that passive UI. It must be:

| REQUIREMENT        | IMPLEMENTATION                                              |
|--------------------|-------------------------------------------------------------|
| Discoverable       | `/system` renders the full index from the registry          |
| Non-intrusive      | Commands are typed inline; ordinary text is never parsed as a command (`/storyteller` ≠ `/story`) |
| Delta-safe         | `detectNewTriggers()` fires only on newly-appeared triggers |
| Bounded cost       | `/story` prompt size is constant regardless of window       |
| Fail-soft          | Every AI path has a deterministic fallback                  |

---

## 2. ARCHITECTURE

```
 OPERATOR TYPES IN LOG
        │
        ▼
 ┌──────────────────────────┐   derives RULES   ┌───────────────────────────────┐
 │ logTriggers.ts           │◄──────────────────│ #shared/utils/logCommands.ts  │
 │ detectNewTriggers()      │                   │  LOG_COMMANDS  (registry)     │
 └───────────┬──────────────┘                   │  renderSystemHelp()           │
             │ LogTrigger                       │  parseStoryScope()            │
             ▼                                  │  stripStoryCommand()          │
 ┌──────────────────────────┐                   │  coerceStoryScope()           │
 │ Logs.tsx · NoteEditor    │───────────────────┤                               │
 │  /system → help block    │                   └───────────────────────────────┘
 │  /story  → 1200ms settle │
 └───────────┬──────────────┘
             │ POST /api/story { logText, scope, quantumState, userIndex }
             ▼
 ┌──────────────────────────────────────────────────────────────────────────┐
 │ api.ts  POST /story   (Usership-gated · 5 req/min)                       │
 │                                                                          │
 │  LOT USER DATA ──► QUANTUM INTENT COMPRESSION ──► AI VENDOR ──► STORAGE  │
 │  Log.findAll         compressStory()               Together AI   Log     │
 │  (window, ≤3000)     #shared/utils/                generateCompletion    │
 │                      storyCompression.ts           (400|700 tok) event:  │
 │                                                                generated_│
 │                      digest ──► digestToPrompt()                story    │
 │                             └─► renderDigestFallback() ── on vendor fail │
 └──────────────────────────────────────────────────────────────────────────┘
```

This implements the doctrine pipeline: **LOT User data → LOT Quantum Intent Engine → AI vendor processor (Together AI) → LOT personalized data stored.**

---

## 3. COMMAND REGISTRY

### 3.1 Source of truth

`src/shared/utils/logCommands.ts` → `LOG_COMMANDS: LogCommand[]`

```ts
interface LogCommand {
  id: LogCommandId          // stable trigger id, e.g. 'story-mode'
  keywords: string[]        // slash words, first = canonical
  emojis: string[]          // literal emoji triggers
  args?: string             // hint shown in /system
  description: string
  category: 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'
  hidden?: boolean          // detected, not listed
}
```

### 3.2 Command index (as rendered by `/system`)

| CATEGORY     | COMMAND                          | ALIASES / EMOJI       | ACTION |
|--------------|----------------------------------|-----------------------|--------|
| NARRATIVE    | `/story [day\|week\|month\|year]`| 📖                    | Compressed story of the window |
| NARRATIVE    | `/prayer`                        | `/candle`, 🕯️          | Contextual scripture |
| INTELLIGENCE | `/qi [query]`                    | —                     | Quantum Intelligence RFI |
| INTELLIGENCE | `/scan`                          | `/ai`                 | System status overview |
| INTELLIGENCE | `/qos`                           | `/os-report`          | Quantum OS state |
| INTELLIGENCE | `/assembly`                      | `/assemble`           | Self-assembly status |
| INTELLIGENCE | `/phys`                          | `/cohort-report`      | Physiological cohort report |
| INTELLIGENCE | `/how`                           | —                     | Open LOT AI check-in |
| SELF-CARE    | `/breathe`                       | `/breath`             | 4-2-6 breathing |
| SELF-CARE    | `/freeze`                        | `/pause`, 🧊          | Pause-and-reflect protocol |
| SELF-CARE    | `/fast`                          | —                     | Orthodox fasting calendar |
| SELF-CARE    | `/silent`                        | `/quiet`              | Signal-silence acknowledgement |
| SELF-CARE    | `/sil`                           | `/silence-check`      | Signal-silence pattern check |
| ENVIRONMENT  | `/synth`                         | `/keyboard`, 🎹       | Toggle keyboard sound |
| ENVIRONMENT  | `/radio`                         | 🎧                    | Toggle radio |
| ENVIRONMENT  | `/night`                         | 🌙                    | Night mode |
| SYSTEM       | `/system`                        | `/commands`           | This index |
| SYSTEM (hidden) | —                             | ❗ ‼️                 | Cohort support signal |

### 3.3 Procedure — adding a command

1. Add the id to `LogCommandId`.
2. Add one entry to `LOG_COMMANDS` (keywords, emojis, description, category).
3. Handle the trigger in `Logs.tsx` → NoteEditor trigger effect.
4. Run `npx tsx --tsconfig tsconfig.json scripts/tests/test-log-commands.ts`. The registry tests reject duplicate ids/keywords and verify `/system` lists every visible command.

No other file needs to change. `/system` updates itself.

---

## 4. `/story` — COMPRESSED NARRATIVE

### 4.1 Operator usage

```
/story              → last 7 days (default)
/story day          → last 24 h        aliases: today, d, 24h
/story week         → last 7 days      aliases: w, 7d
/story month        → last 30 days     aliases: m, 30d
/story year         → last 365 days    aliases: y, 365d
📖                  → same as /story
slept badly /story day   → command may appear anywhere in the entry
```

Unknown scope words fall back to `week` and are **kept** as entry text.

### 4.2 Settle window (client)

The detector matches `/story` the instant it is typed (end-of-string is a valid boundary). To let the operator finish typing a scope word, NoteEditor waits **1200 ms**, then reads the final text from `valueRef`, parses the scope, strips the command, and submits. The timer is cleared on unmount.

### 4.3 Compression (server, deterministic)

`compressStory(logs, scope, windowStart, windowEnd) → StoryDigest`

| FIELD          | DERIVATION |
|----------------|------------|
| `totals`       | Counts of journal (`note`,`journal`), moods (`emotional_checkin`), self-care (`self_care`,`self_care_checkin`,`energy_checkin`), answers (`answer`,`memory_answer`), intentions; active days; journal word count |
| `moodCounts`, `dominantMood` | Frequency of `metadata.emotionalState`; ties resolve to the most recent |
| `valence`      | Mean of `MOOD_VALENCE[state]` ∈ [-1, 1] |
| `valenceTrend` | Second-half mean minus first-half mean (≥4 moods): `>+0.15 rising`, `<-0.15 falling`, else `steady` |
| `peaks`        | Mood peaks: `valence × intensity/10`, \|score\| ≥ 0.3. Journal peaks: entry > 2× mean length and > 280 chars. Top 3 high + top 3 low |
| `places`, `moonPhases`, `weather` | Top 3 from each entry's sealed context |
| `samples`      | ≤ 12 journal entries, evenly spaced, first and last kept, 220 chars each, each prefixed with its context line (°C · humidity · sky · city · moon · zodiac) |
| `answers`      | Last 8 memory Q→A pairs |
| `arcade`       | See §5 |

**Size guarantee:** output is bounded (12 samples, 6 peaks, 8 answers) regardless of whether the window holds 3 or 3000 records. Verified by test (500 entries → prompt < 6 000 chars).

**Temperature:** `LogContext.temperature` is Kelvin; `contextLine()` converts to °C.

### 4.4 Vendor stage

- Engine: `aiEngineManager.getEngine('together')`.
- Token budget: 400 (day) / 700 (week, month, year).
- Prompt rules: second person; **facts only from the digest**; surface high and low peaks; weave environment in only where meaningful; compassion over advice; one forward-looking closing sentence.
- Empty window (`allEvents === 0`) → no vendor call; deterministic line returned.

### 4.5 Persistence

```
Log {
  event: 'generated_story',
  text: <story>,
  context: getLogContext(user),         // the moment the story was asked for
  metadata: {
    story, scope, source: 'ai' | 'digest',
    digest: { totals, peaks, arcade, valence, valenceTrend },
    logText, quantumState, timestamp
  }
}
```

Persisting the digest summary (not raw samples) lets future loops compress stories-of-stories (week → month → year) without re-reading raw entries.

### 4.6 Response contract

```ts
POST /api/story
→ { story: string, header?: string, scope?: StoryScope, logId: string | null }
```

`header` is a two-line terminal block rendered above the story:

```
SCOPE WEEK · 5D ACTIVE · 4 ENTRIES
LVL 2 INITIATE · 122/150 XP · STREAK 5D
```

---

## 5. ARCADE LAYER — SELF-CARE PROGRESSION

LOT is a self-care company; the arcade must never punish a hard week. **XP is earned by showing up, not by feeling good.**

| ACTION             | XP |
|--------------------|----|
| Journal entry      | 10 |
| Self-care record   | 6  |
| Memory answer      | 5  |
| Intention          | 5  |
| Mood check-in      | 4  |
| Active day         | 8  |
| Streak day         | 3  |

Level *n* → *n+1* at cumulative `50·n·(n+1)/2` XP (50, 150, 300, 500, 750 …).

Ranks (every 2 levels): `INITIATE → SIGNAL → OPERATOR → NAVIGATOR → ARCHIVIST → CARTOGRAPHER → SENTINEL → ORACLE → ARCHITECT → LUMINARY`.

Arcade values are **per window** — a `/story year` shows the year's level; `/story day` shows today's. They complement, and do not replace, the Badge Codex (`src/client/utils/badges.ts`).

---

## 6. FAILURE MODES

| CONDITION                    | BEHAVIOUR |
|------------------------------|-----------|
| Non-Usership operator        | 403 + explanatory story text (unchanged) |
| Rate limit (>5/min)          | Fastify 429 (unchanged) |
| Empty window                 | Deterministic "still unwritten" line, `logId: null`, no vendor cost |
| Together AI error / timeout  | `renderDigestFallback()` story, persisted with `source: 'digest'` |
| Persist fails after fallback | Story still returned, `logId: null` |
| Client mutation error        | Existing client fallback text (unchanged) |
| Invalid `scope` in body      | `coerceStoryScope()` → `week` |

---

## 7. PRIVACY

- Server log line now records **user id**, not email (previous `/story` logged email).
- Only the operator's own logs are read (`where: { userId: req.user.id }`).
- Vendor receives the bounded digest: ≤ 12 × 220-char excerpts, never the full journal.

---

## 8. VERIFICATION

```
npx tsx --tsconfig tsconfig.json scripts/tests/test-log-commands.ts   → 16 PASS · 0 FAIL
yarn build                                                             → exit 0
node -e "import('#shared/utils/storyCompression')"                     → resolves from dist
tsc -p tsconfig.json (client)    → no new errors (4 pre-existing in Logs.tsx, unchanged)
```

---

## 9. FILE MANIFEST

| FILE | STATUS | ROLE |
|------|--------|------|
| `src/shared/utils/logCommands.ts` | NEW | Registry, `/system` renderer, scope parsing |
| `src/shared/utils/storyCompression.ts` | NEW | Digest, prompt, fallback, arcade |
| `src/client/utils/logTriggers.ts` | MOD | RULES derived from registry |
| `src/client/components/Logs.tsx` | MOD | `/system` from registry; `/story` settle + scope + header |
| `src/client/queries.ts` | MOD | `scope` param; `header`/`scope` response |
| `src/server/routes/api.ts` | MOD | `/story` compression pipeline, event-name fix, fallback |
| `scripts/tests/test-log-commands.ts` | NEW | Pure-module self-test |

---

## 10. NEXT OPERATIONS (RECOMMENDED)

1. **Machine-initiated follow-up:** run `compressStory(…, 'day')` in a scheduled job; when `valenceTrend === 'falling'` or a new low peak appears, queue a gentle morning question (the machine asks first).
2. **Story-of-stories:** month/year scopes should read prior `generated_story` digests (already persisted in metadata) before raw logs.
3. **Device channel:** expose `/api/story` digest header to the LOT® computer device morning screen.
4. **Arcade surfacing:** feed `arcade.rank` transitions into the Badge Codex as milestone unlocks.

---

```
END OF TECHNICAL ORDER LOT-TO-LOG-01 · S-2 · 16 DEC 2026
```
