# LOG COMMAND SYSTEM — FIELD MANUAL
## LOT® AI · Log (Journal) · `/system` · `/story` · Story Compression · Arcade Ledger
### Classification: ENGINEERING REFERENCE · Revision 1 · 2026-12-05 · Authorized: S-2

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL FIELD MANUAL                ║
║  LOG COMMAND SYSTEM · REV 1                                      ║
║  Scope: Log entry triggers, /system help, /story compression     ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. MISSION

The Log is a **passive AI surface**. The operator writes; the machine does not prompt, interrupt or ask
questions inside the Log. Every entry is stamped with the environment of the moment
(time, temperature, humidity, weather, city, moon phase, Rokuyo, hourly and western zodiac) by
`getLogContext()` — a snapshot of the moment with no photo and no sound.

Slash commands are the operator's only way to *pull* from the machine inside the Log.
Two of them are the subject of this manual:

| Command    | Function                                                                 |
|------------|--------------------------------------------------------------------------|
| `/system`  | Lists every command the Log understands, grouped by function.            |
| `/story`   | Compresses a period of the operator's life into a short story, with a deterministic ledger header (signal, mood, environment, peaks, Arcade level). |

---

## 1. DATA FLOW

```
 OPERATOR TYPES IN LOG
        │
        ▼
 NoteEditor (src/client/components/Logs.tsx)
        │  useDebounce(value, TRIGGER_SETTLE_MS = 900)
        ▼
 detectNewTriggers(text, previousScan)        ← src/client/utils/logTriggers.ts
        │
        ├── system-help ─► formatSystemHelp() ─► "AVAILABLE COMMANDS" block (client only)
        │
        └── story-mode ──► parseStoryPeriod(text) + stripStoryCommand(text)
                               │
                               ▼
                POST /api/story { logText, period, quantumState, userIndex }
                               │                         (src/server/routes/api.ts)
                               ▼
        ┌──────────── LOT USER DATA ─────────────┐
        │ Log rows in window [now − period, now] │
        │ events: note · emotional_checkin ·     │
        │ answer · self_care · self_care_complete│
        └────────────────────────────────────────┘
                               │
                               ▼
        compressLogsForStory()  ← src/shared/utils/story-compression.ts  (pure)
           • journal text cleaned (generated 📖/🕯️ output + slash commands removed)
           • context folded: °C, humidity, weather, city, moon per entry
           • moods tallied, self-care answers captured
           • peaks: LOW / HIGH mood days, writing spikes
           • Arcade: XP · level · rank · streak
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
     formatLedgerHeader()             formatLedgerForPrompt()
     (deterministic, always shown)    (Quantum Intent prompt block)
                                               │
                                               ▼
                                 AI VENDOR: Together AI (aiEngineManager 'together')
                                               │
                         success ◄─────────────┴─────────────► failure / empty period
                            │                                        │
                            ▼                                        ▼
            Log.create(event: 'generated_story',          buildFallbackStory(ledger)
              metadata: period, header, ledger summary)   (data-grounded, no vendor call)
                            │                                        │
                            └──────────────► { story, header, period, source } ◄──┘
                                               │
                                               ▼
                         Client renders 📖 block: header grid + story,
                         appends "📖 <story>" to the log entry (persisted).
```

Mapping to the doctrine **LOT User data → LOT Quantum Intent Engine → AI vendor processor (Together AI) →
LOT personalized data stored**:

| Doctrine stage            | Implementation                                                   |
|---------------------------|------------------------------------------------------------------|
| LOT User data             | Period-scoped `Log` rows with `context` metadata                 |
| Quantum Intent Engine     | `compressLogsForStory` ledger + client `quantumState` / `userIndex` |
| AI vendor processor       | Together AI via `aiEngineManager.getEngine('together')`          |
| Personalized data stored  | `generated_story` Log row with `period`, `header`, `ledger` summary |

---

## 2. COMMAND REGISTRY

Single source of truth: `LOG_COMMANDS` in `src/client/utils/logTriggers.ts`.
`/system` is rendered from it by `formatSystemHelp()`. **Rule:** a new trigger is not
shipped until it has a row in `LOG_COMMANDS`; the test
`every registry trigger is detectable from its syntax` enforces that each row resolves.

Rendered `/system` output (Rev 1):

```
AVAILABLE COMMANDS

NARRATIVE
/story         Compressed story of your week (default)
/story day     Compress today
/story month   Compress the last 30 days
/story year    Compress the last 365 days
/prayer        Contextual scripture for this entry

INTELLIGENCE
/qi [query]    Ask the Quantum Intelligence engine
/scan          System status overview
/qos           Quantum OS state analysis
/assembly      Self-assembly directive
/phys          Physiological cohort report

SELF-CARE
/how           Open LOT AI check-in (System tab)
/breathe       4-2-6 breathing exercise
/freeze        Pause and reflect protocol
/fast          Orthodox fasting calendar
/silent        Signal silence check
/sil           Alias of /silent

ENVIRONMENT
/synth         Toggle keyboard sound (🎹)
/radio         Toggle radio (🎧)
/night         Dark mode (🌙)

SYSTEM
/system        This help screen

SIGNALS
❗ · ‼️         Cohort support signal
📖 · 🕯️ · 🧊   /story · /prayer · /freeze

SHORTCUTS
Ctrl+Enter     Save log immediately

Every entry is stamped with time, weather, place and sky.
Write freely — the machine follows up when it sees a pattern.
```

### 2.1 Trigger settle (TRIGGER_SETTLE_MS = 900)

Triggers are scanned only after typing has been idle for 900 ms. Without this, the scan
ran on every keystroke and:

* `/story month` fired as `/story` (week) the moment the `y` was typed;
* `/qi what is my pattern` fired `/qi` with an empty query;
* `/silent` fired `/sil` on the way through, then `/silent` again.

Emoji toggles (🎹 🎧 🌙) now respond after the same 0.9 s settle.

---

## 3. `/story` — SPECIFICATION

### 3.1 Syntax

| Input                                    | Period | Window          |
|------------------------------------------|--------|-----------------|
| `/story`                                 | week   | last 7 days     |
| `/story day` · `d` · `today` · `daily`   | day    | last 24 h       |
| `/story week` · `w` · `weekly`           | week   | last 7 days     |
| `/story month` · `m` · `monthly`         | month  | last 30 days    |
| `/story year` · `y` · `yearly` · `annual`| year   | last 365 days   |
| `📖`                                     | week   | last 7 days     |
| `/story <anything else>`                 | week   | last 7 days     |

Any text on the same entry, minus the command, is sent as `CURRENT LOG LINE` context.

### 3.2 Request / Response

```
POST /api/story            rate limit: 5 / minute · Usership tag required (403 otherwise)

Body     { logText: string, period?: 'day'|'week'|'month'|'year',
           quantumState?: {...}, userIndex?: {...} }

Response { story: string, logId: string|null, period, header: string[],
           source: 'ai' | 'ledger' }
```

`period` in the body wins; otherwise it is parsed from `logText`.

### 3.3 Ledger header (deterministic)

Always computed server-side, shown above the story even when the vendor is down:

```
COMPRESSION     WEEK · 2026-11-28 → 2026-12-05
SIGNAL          3 ENTRIES · 14 WORDS · 3/7 DAYS
MOOD            CALM
ENVIRONMENT     10°C · 70% · LIGHT RAIN · BROOKLYN
PEAK ▲          2026-12-05 · 2 BRIGHT CHECK-INS (CALM)
PEAK ▼          2026-12-03 · 2 LOW CHECK-INS (TIRED)
ARCADE          LVL 1 INITIATE · 105/300 XP · STREAK 3D
```

### 3.4 Peak detection

| Peak          | Rule                                                                   |
|---------------|------------------------------------------------------------------------|
| LOW ▼         | Day with ≥ 2 low-mood check-ins, or more low than high                 |
| HIGH ▲        | Day with ≥ 2 high-mood check-ins, or more high than low                |
| HIGH ▲ spike  | Day whose journal word count ≥ 2× period mean and ≥ 40 words           |

Low set: anxious, sad, tired, exhausted, stressed, overwhelmed, angry, lonely, down, low,
irritated, frustrated. High set: happy, grateful, energized, calm, joyful, content, excited,
inspired, peaceful, focused, motivated, loved.

Peaks feed the AI prompt; the story is instructed to end with **one follow-up question on the
most significant peak** — the machine asks first, as the product doctrine requires.

### 3.5 Fallback story

`buildFallbackStory(ledger)` builds every sentence from ledger values (entry count, days,
time of day, city, temperature, weather, dominant mood, peaks, latest words, streak). It replaces
the old generic sentence. It is returned when the vendor throws, and for an empty period
(no vendor call is made).

### 3.6 Text hygiene

* Text after a generated marker (`📖`, `🕯️`) is dropped — machine output is never fed back as
  the operator's words.
* Slash commands (with optional period argument) are removed from journal text.
* Entries are capped at 220 characters; at most 24 entries in the ledger, 15 in the prompt.

---

## 4. ARCADE LEDGER

LOT is a self-care company; the Arcade layer is quiet and earned, never pushy.
XP is **period-scoped** — it measures this day / week / month / year, not a lifetime grind.

| Action                    | XP                                   |
|---------------------------|--------------------------------------|
| Journal entry             | +10, plus +1 per 10 words (max +10)  |
| Mood check-in             | +5                                   |
| Self-care answer          | +8                                   |
| Active day                | +15                                  |
| Streak                    | +5 per consecutive day beyond the first |

Level *n* requires `100·n·(n+1)/2` XP (100 · 300 · 600 · 1000 · …).
Rank = `RANKS[floor(level / 2)]`:

```
LVL 0–1  INITIATE      LVL 8–9   ARCHIVIST
LVL 2–3  OBSERVER      LVL 10–11 CARTOGRAPHER
LVL 4–5  RECORDER      LVL 12–13 KEEPER
LVL 6–7  NAVIGATOR     LVL 14+   ORACLE
```

Streak = consecutive active UTC days ending today (or yesterday, so an evening writer is not
penalized before their entry).

---

## 5. FILE MAP

| File                                         | Role                                         |
|----------------------------------------------|----------------------------------------------|
| `src/shared/utils/story-compression.ts`      | Pure compressor, peaks, Arcade, renderers    |
| `src/client/utils/logTriggers.ts`            | Trigger detection + `LOG_COMMANDS` + `formatSystemHelp` |
| `src/client/components/Logs.tsx`             | Settle-debounced scan, `/story` period wiring, header render, `/sil` handler |
| `src/client/queries.ts`                      | `useStoryGeneration` types (`period`, `header`, `source`) |
| `src/server/routes/api.ts` (`POST /story`)   | Period-scoped query, compression, vendor call, storage |
| `scripts/tests/test-log-story.ts`            | 33 pure tests — `npm run test:log-story`      |

---

## 6. VERIFICATION

```
npm run test:log-story          33 passed
tsc -p tsconfig.server.json     0 errors
tsc -p tsconfig.json            104 errors before = 104 after (all pre-existing, none in new code)
npm run client:js:build         Client build completed
npm run server:build            ESM imports fixed
```

---

## 7. NEXT

1. **Follow-up loop:** when a new LOW peak appears that was not in the previous `generated_story`
   ledger, queue the story's follow-up question for the morning check-in (device or widget).
2. **Scheduled compression:** reuse `compressLogsForStory` in the weekly story job (Job 24) so
   `/story week` and the scheduled story share one ledger.
3. **Timezone day keys:** day keys are UTC today; switch to `user.timeZone` for streaks and peaks.
4. **`/story` history:** `/story last` to re-show the most recent `generated_story` without a vendor call.
