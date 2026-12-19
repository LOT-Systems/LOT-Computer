# LOT® Log Command System & Story Compression Engine (SCE)

## Classification: RESTRICTED // S-2 EYES

**Author:** LOT Systems Corporation
**S-2:** Vadik Marmeladov
**Date:** 19 December 2026
**Status:** OPERATIONAL (code merged on branch, pending deploy)
**Engine:** Together AI (via `aiEngineManager.getEngine('together')`)
**Companion docs:** `MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md`, `MEMORY-AND-QUANTUM-INTENT-ENGINES.md`, `QUANTUM-INTENT-ENGINE-WHITE-PAPER.md`

---

## 0. BLUF (Bottom Line Up Front)

1. The Log (Journal) has **one command registry**: `src/client/utils/logCommands.ts`. Detection (`logTriggers.ts`) and the `/system` index are both derived from it. They cannot drift apart again.
2. `/story [day|week|month|year]` now runs the **LOT Story Compression Loop**: a deterministic digest is computed first (`src/shared/utils/storyCompression.ts`), and only that digest goes to the AI vendor.
3. Every story response carries a **terminal readout**: signals, rhythm, high/low peaks, activity spikes, recurring threads, environment and Arcade XP. It renders instantly from the local cache, before the vendor replies.
4. **Fixed a critical defect:** the old `/story` endpoint filtered journal rows by `event IN ('log_entry','journal')`. Journal rows are stored as `event = 'note'`. The story generator had **never seen a single journal entry**.
5. `/arc` (aliases `/level`, `/xp`) shows Arcade progression: level, rank, XP bar, weekly XP and streak. The rule is **presence over volume**: XP never punishes a low mood.
6. `/story` and `/qi` are now **armed**. They wait 900 ms after the operator stops typing, so arguments are captured. Before this, `/qi` fired as soon as `/qi` was typed, before the query existed.

---

## 1. Doctrine

The Log is a **passive AI surface**. The operator writes, and the machine does not prompt, interrupt or ask in the Log. Each entry is stored with the moment's environment context: temperature, humidity, city, timezone, astrology. That makes every entry a snapshot of the moment without any photo or audio.

Commands are the operator's **explicit** channel back to the machine. Nothing fires unless the operator types it.

`/story` closes the loop. The machine compresses the operator's own signals into a narrative and hands it back. The narrative is stored as a `generated_story` Log row, so it becomes context for the next compression. The loop gets tighter each time it runs:

```
 ┌───────────────────────────────────────────────────────────────────────┐
 │                       LOT STORY COMPRESSION LOOP                      │
 └───────────────────────────────────────────────────────────────────────┘

   OPERATOR SIGNALS                         (journal · mood · self-care ·
   Log rows + context                        widget clicks · environment)
          │
          ▼
   ┌──────────────────────┐   pure, deterministic, shared client+server
   │  SCE  compressLogs() │   src/shared/utils/storyCompression.ts
   │  → StoryDigest       │   totals · rhythm · peaks · spikes · threads
   └──────────┬───────────┘   · environment · excerpts · Arcade XP
              │
              ├──────────────► digestToLines()  → instant terminal READOUT
              │
              ▼
   ┌──────────────────────┐
   │  QIE state           │   energy / clarity / alignment / User Index
   │  (client, attached)  │   from #client/stores/intentionEngine
   └──────────┬───────────┘
              ▼
   ┌──────────────────────┐   digestToPrompt() only. The vendor never
   │  TOGETHER AI         │   receives the raw archive.
   │  narrate the digest  │   Fallback: digestToFallbackStory()
   └──────────┬───────────┘
              ▼
   ┌──────────────────────┐
   │  STORED              │   Log { event:'generated_story',
   │  generated_story row │         metadata:{ scope, source, digest } }
   └──────────┬───────────┘
              │   excluded from future digests as a *signal*,
              │   kept as an archive of compressions
              └──────────────► next /story · Memory Engine follow-ups
```

---

## 2. Command Registry

**File:** `src/client/utils/logCommands.ts`

Each command is declared **once**:

| Field         | Meaning                                                                |
|---------------|------------------------------------------------------------------------|
| `trigger`     | Internal `LogTrigger` id dispatched to `NoteEditor`                     |
| `command`     | Primary keyword (no slash). Empty string means emoji-only (❗)          |
| `aliases`     | Extra keywords that fire the same trigger                              |
| `emojis`      | Literal emoji triggers                                                 |
| `args`        | Argument hint printed in `/system`                                     |
| `section`     | `/system` grouping: NARRATIVE · INTELLIGENCE · STATE · RITUAL · ENVIRONMENT · SYSTEM |
| `armed`       | If true, fire after a 900 ms typing pause so arguments are captured    |

### 2.1 Current command index (`/system` output)

```
LOT® LOG — COMMAND INDEX

NARRATIVE
/story [day|week|month|year]  Compressed story of your window (default week) · 📖
/arc                          Arcade progression — level, rank, XP · /level /xp

INTELLIGENCE
/qi [query]                   Ask the Quantum Intelligence engine
/scan                         System status overview · /ai
/qos                          Quantum OS state analysis · /os-report
/assembly                     Self-assembly module status · /assemble

STATE
/phys                         Physiological cohort report · /cohort-report
/sil                          Signal silence pattern check · /silence-check
/silent                       Signal silence readout · /quiet
/how                          Open LOT AI check-in (System tab)
❗                             Flag the entry for cohort support

RITUAL
/prayer                       Contextual scripture · /candle 🕯️
/breathe                      4-2-6 breathing exercise · /breath
/freeze                       Pause and reflect protocol · /pause 🧊
/fast                         Orthodox fasting calendar

ENVIRONMENT
/night                        Dark mode · 🌙
/radio                        Toggle radio · 🎧
/synth                        Toggle keyboard sound · /keyboard 🎹

SYSTEM
/system                       This command index · /commands /help

SHORTCUTS
Ctrl+Enter                    Save log immediately
```

### 2.2 Adding a command (SOP)

1. Add a member to the `LogTrigger` union in `logCommands.ts`.
2. Add one object to `LOG_COMMANDS` with section and description.
3. Handle the trigger in `NoteEditor`'s detection effect (`src/client/components/Logs.tsx`). For an armed command, handle it in the armed-command effect.
4. Run `yarn test:story`. The registry tests fail on duplicate keywords and on any command missing from `/system`.

### 2.3 Detection rules (unchanged semantics)

- Keywords match as whole tokens: `(^|\s)/word(\s|$|[^a-z0-9_])`, case-insensitive. `/scandalous` does **not** fire `/scan`.
- Emojis match as literal substrings.
- Only **new** triggers fire (`detectNewTriggers`, which diffs against the previous text). Editing around an existing `/story` does not fire it again.

### 2.4 Armed commands

| Phase | Event |
|-------|-------|
| T0    | Keystroke completes `/story`. The detection effect adds `story-mode` to `armedTriggersRef` |
| T0    | The armed effect (declared **after** detection, which is load-bearing) starts a 900 ms timer |
| T0+n  | Each later keystroke resets the timer |
| idle 900 ms | Timer fires `fireStory(value)` → `parseStoryScope(value)` → request |

Instant commands (`/system`, `/arc`, `/breathe` …) still fire on the keyword itself.

---

## 3. `/story` — Story Compression Engine

### 3.1 Scope grammar

| Input            | Scope | Window |
|------------------|-------|--------|
| `/story`         | week  | 7 d (default) |
| `/story day` · `today` · `d` · `24h` | day | 1 d |
| `/story week` · `w` · `7d` | week | 7 d |
| `/story month` · `m` · `30d` | month | 30 d |
| `/story year` · `y` · `365d` | year | 365 d |
| unknown word     | week  | fallback |

### 3.2 Signal classification

| Class     | `event` values | Counts toward |
|-----------|----------------|---------------|
| Journal   | `note`, `log_entry`, `journal` | entries, words, threads, excerpts, peak hour |
| Mood      | `emotional_checkin` (`metadata.emotionalState`) | mood counts, balance, peaks |
| Self-care | `self_care`, `answer`, `intention`, `memory_answer`, `self_care_checkin`, `energy_checkin`, `self_care_complete` | self-care total |
| Excluded  | `generated_story`, `prayer_scripture`, `qi_rfi`, `assembly_directive`, `badge_unlock`, `system_feedback`, `users_total`, `users_online`, `ping`, `community_coherence_pulse`, `live_message` | nothing (machine output) |
| Other     | anything else (widget clicks, settings, chat) | total signals + rhythm only |

### 3.3 Computations

| Metric | Algorithm |
|--------|-----------|
| **Mood valence** | −2..+2 map: excited/energized/fulfilled/grateful = +2 · hopeful/calm/content/peaceful = +1 · uncertain = 0 · tired/restless = −1 · anxious/overwhelmed/exhausted = −2 |
| **High / low peak** | Max / min valence in the window. Ties go to the most recent. A flat line has no opposite peak; a neutral flat line has none at all. |
| **Spike** | Per-day signal count over every day in the window (zeros included). Standard score z = (count − μ)/σ. **z ≥ 2 is a surge.** Requires a window of 7 days or more. Top 5 kept. |
| **Streak** | Consecutive active UTC days ending today, or yesterday if today has nothing yet |
| **Threads** | Tokenised journal text. Slash commands, appended 📖/🕯️ lines, stop-words, numbers and words under 3 letters are stripped. Top 8 by frequency (≥2 occurrences unless the vocabulary is tiny). |
| **Environment** | Mean °C (from stored °F), mean humidity, up to 5 distinct cities |
| **Excerpts** | The 3 longest entries plus the most recent, each truncated to 180 characters, in chronological order |

Day keys are **UTC** (`toISOString().slice(0,10)`), so the server and every client agree.

### 3.4 Data minimisation (vendor boundary)

The AI vendor receives **only**:
- the operator's note with `/story` stripped (≤300 chars)
- QIE state line (energy/clarity/alignment, User Index)
- `digestToPrompt(digest)`: aggregates, peaks (date + mood + ≤120-char note), spikes, threads, environment averages, ≤4 excerpts of ≤180 chars

The vendor does **not** receive the user's email, user id, the full archive or other users' data. The server log line records `user.id` and the signal count; the old version logged the email address.

### 3.5 Prompt contract

- Second person. Use **only** facts in the digest; never invent events, people or places.
- Name the high and low peaks with compassion.
- Treat spikes as moments the operator leaned in. Wonder about them; do not diagnose.
- Tone follows mood balance.
- End with **one quiet question** the operator can answer in the next log entry. This feeds the passive loop: the answer becomes a new journal signal.
- Length by scope: day 60–120 · week 100–180 · month 140–220 · year 180–280 words.
- `max_tokens`: 512 / 512 / 700 / 900.

### 3.6 Failure modes

| Condition | Behaviour | Stored? |
|-----------|-----------|---------|
| Not Usership | 403 with message, empty readout | no |
| Empty window | `digestToFallbackStory` ("The {scope} is quiet…"), no vendor call | no |
| Vendor error / empty completion | Digest-built fallback story | yes, `source:'fallback'` |
| Persist error | Story still returned, `logId: null` | no |
| Client network error | Existing offline fallback text | n/a |

### 3.7 API

`POST /api/story` (rate limit 5/min)

Request:
```json
{ "logText": "slow day /story month", "scope": "month",
  "quantumState": { "energy": "...", "clarity": "...", "alignment": "..." },
  "userIndex": { "overall": 72, "trend": "up" } }
```
`scope` is optional. If it is missing, the server parses `logText`.

Response:
```json
{ "story": "…", "logId": "uuid|null", "scope": "month",
  "readout": ["COMPRESSION     MONTH · 30D WINDOW", "SIGNALS ...", "..."] }
```

### 3.8 Readout format (sample)

```
COMPRESSION     WEEK · 7D WINDOW
SIGNALS         23 · 9 LOG · 6 MOOD · 4 CARE
ACTIVE          6/7 DAYS · STREAK 4
DOMINANT        CALM · BALANCE +0.7
HIGH PEAK       2026-12-17 · GRATEFUL
LOW PEAK        2026-12-14 · OVERWHELMED
THREADS         GARDEN · MOTHER · SLEEP · RIVER · TEA
ENVIRONMENT     4°C · 71% · BROOKLYN
ARC             LV 3 OPERATOR · 40/150 XP · +221 THIS WEEK
```

---

## 4. Arcade Layer — `/arc`

LOT is a self-care company. The Arcade layer exists to make **showing up** feel rewarding. It is not meant to manufacture compulsion.

### 4.1 XP table (`ARCADE_XP`)

| Action | XP | Note |
|--------|----|------|
| Journal entry | 10 | |
| Words | +1 per 20 words | **capped at 15 per entry** |
| Mood check-in | 5 | Same XP for every mood |
| Self-care action | 8 | |
| Active day | 4 | |
| Streak day | 2 | |

### 4.2 Level curve

`xpForLevel(n) = 50 + 25·(n−1)²` → L1 50 · L2 75 · L3 150 · L4 275 · L5 450 … (capped at L99)

| Min level | Rank |
|-----------|------|
| 1  | INITIATE |
| 3  | OPERATOR |
| 6  | NAVIGATOR |
| 10 | ARCHIVIST |
| 15 | CARTOGRAPHER |
| 25 | SAGE |

### 4.3 Rules of engagement

1. A low mood never costs XP. Honesty is rewarded the same as a good day.
2. The per-entry word cap means volume cannot beat presence.
3. `/arc` uses a rolling 365-day window. XP is recomputed from the archive each time and nothing is stored, so it cannot drift or be farmed.
4. Ranks complement the existing **Badge Codex** (843 badges, see `docs/badges/`). Badges mark moments; Arc marks trajectory.

### 4.4 `/arc` readout

```
LEVEL           4
RANK            OPERATOR
XP              112/275  ████████░░░░░░░░░░░░
TOTAL           387 XP · 365D
THIS WEEK       +96 XP
STREAK          5 DAYS
DOCTRINE        PRESENCE OVER VOLUME
```

---

## 5. Files

| File | Role |
|------|------|
| `src/shared/utils/storyCompression.ts` | **NEW**. SCE: scope parsing, `compressLogs`, Arcade math, readout/prompt/fallback renderers. Pure. |
| `src/client/utils/logCommands.ts` | **NEW**. Command registry, `formatSystemHelp`, `isArmedTrigger` |
| `src/client/utils/logTriggers.ts` | Rules now derived from the registry; `LogTrigger` re-exported |
| `src/client/components/Logs.tsx` | Armed-command effect, `fireStory`/`fireQi`, `/arc` handler, story readout block, ARC block, registry-driven SYSTEM block |
| `src/client/queries.ts` | `useStoryGeneration`: `scope` in, `scope` + `readout` out |
| `src/server/routes/api.ts` | `POST /api/story` rewritten on the SCE; windowed query; vendor sees digest only; fallback persisted |
| `scripts/tests/test-story-compression.ts` | **NEW**. 19 deterministic tests (`yarn test:story`) |

---

## 6. Verification

| Gate | Result |
|------|--------|
| `yarn test:story` | **19/19 PASS** |
| `tsc --noEmit -p tsconfig.json` | 128 errors before and after the change. All pre-existing; **0 new** |
| `yarn build` (client esbuild + server tsc + ESM fix) | **PASS** |
| Runtime alias `#shared/utils/storyCompression` from `dist/` | **PASS** (15 exports) |
| Live UI against DB | **NOT RUN**. No database in the build environment. Verify on staging. |

---

## 7. Next Operations (recommended)

1. **Spike follow-ups (passive):** feed `digest.spikes` and `digest.peaks.low` into the Memory Engine's question selection. The morning question can then ask about a detected surge or low ("Tuesday was loud in the archive. What happened?"). The machine still asks first; the Log stays prompt-free.
2. **Scheduled compressions:** a weekly job that stores a `generated_story` with `scope:'week'` on Sunday night and surfaces it as the Monday morning prompt on web and the LOT® device.
3. **Story chain:** the `month` and `year` scopes should read prior `generated_story` digests (stored in `metadata.digest`) to compress compressions instead of re-reading raw rows.
4. **Arc badges:** hook rank transitions (OPERATOR → NAVIGATOR …) into the Badge Codex as rank badges.
5. **Pre-existing debt:** 128 client typecheck errors (e.g. `Logs.tsx` lines 101/105) and a duplicate `elixir_found` key in `badges.ts`. Neither was touched this session.
