<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG COMMAND SYSTEM & STORY COMPRESSION ENGINE — FIELD SPECIFICATION

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT® AI · LOG SUBSYSTEM · FIELD SPECIFICATION                   ║
║  DOC ID      LOT-TS-LOG-CMD-001                                  ║
║  REVISION    A · 2026-12-07                                      ║
║  AUTHORITY   S-2                                                 ║
║  STATUS      ACTIVE · GREEN BUILD                                ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

1. The Log (Journal) is a **passive AI interface**. The operator writes; the
   machine does not ask questions inside the Log. Every entry is stored with a
   context snapshot (time, time zone, city, country, temperature, humidity,
   weather, moon phase, rokuyo, hourly and western zodiac). No photo, no audio.
2. Slash commands typed into the Log trigger system actions. `/system` lists all
   of them. `/story` returns a **compressed story** of the operator's week.
3. New this revision: `/day`, `/week`, `/month`, `/year` scoped stories,
   `/arcade` evolution card, and the **Story Compression Engine (SCE)**: a pure,
   deterministic compressor that sits between raw Log data and the AI vendor.
4. **Defect fixed:** `/story` was filtering for events `log_entry` / `journal`,
   which are never written. Journal entries are stored as `note`. Before this
   revision, `/story` never saw the Journal. Memory answers (`answer`) were also
   missed (filtered as `memory_answer`).

---

## 1. DATA FLOW (DOCTRINE)

```
 OPERATOR ── types in Log ──► Log row {event:'note', text, context}
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │ STORY COMPRESSION ENGINE      │  src/shared/utils/
                    │ (pure · deterministic · no AI)│  story-compression.ts
                    └──────────────┬───────────────┘
            digest (totals, environment, moods, peaks, spikes,
                    silence, follow-ups, arcade)
                                   │
              ┌────────────────────┼─────────────────────┐
              ▼                    ▼                     ▼
   QUANTUM INTENT ENGINE     AI VENDOR (Together AI)   ARCADE LEDGER
   (client quantumState,     POST /api/story           GET /api/log-digest
    userIndex in request)    prompt = rules + digest
                                   │
                                   ▼
                    Log row {event:'generated_story',
                             metadata:{scope, digest, story}}
                                   │
                                   ▼
                    Next compression cycle reads it back (loop)
```

**Principle:** the AI vendor never receives the raw Journal stream for the
window — only the compressed digest plus the five most recent entries. This
bounds token cost, keeps the prompt shape stable across vendors, and leaves a
usable story when the vendor is down.

---

## 2. COMMAND REGISTRY

Source of truth: `COMMAND_HELP` in `src/client/utils/logTriggers.ts`.
`/system` renders it through `buildSystemHelpLines()`. A test enforces that
every listed command resolves to a live trigger.

| GROUP        | COMMAND        | ACTION                                         | AI  |
|--------------|----------------|------------------------------------------------|-----|
| STORY        | `/story` 📖    | Compressed story, WEEK window                  | YES |
| STORY        | `/day`         | Compressed story, last 24 h                    | YES |
| STORY        | `/week`        | Compressed story, last 7 days                  | YES |
| STORY        | `/month`       | Compressed story, last 30 days                 | YES |
| STORY        | `/year`        | Compressed story, last 365 days                | YES |
| STORY        | `/arcade` 🕹️   | Arcade evolution card (aliases `/xp`, `/level`) | NO  |
| INTELLIGENCE | `/qi [query]`  | Quantum Intelligence RFI                       | YES |
| INTELLIGENCE | `/scan`        | System status overview                         | NO  |
| INTELLIGENCE | `/qos`         | Quantum OS state                               | NO  |
| INTELLIGENCE | `/assembly`    | Self-assembly module status                    | YES |
| INTELLIGENCE | `/phys`        | Physiological cohort report                    | NO  |
| INTELLIGENCE | `/how`         | Open LOT AI check-in (System tab)              | NO  |
| PRACTICE     | `/prayer` 🕯️   | Contextual scripture                           | YES |
| PRACTICE     | `/breathe`     | 4-2-6 breathing                                | NO  |
| PRACTICE     | `/freeze` 🧊   | Pause protocol                                 | NO  |
| PRACTICE     | `/fast`        | Orthodox fasting calendar                      | NO  |
| PRACTICE     | `/silent`      | Signal silence check                           | NO  |
| ENVIRONMENT  | `/synth` 🎹    | Keyboard sound toggle                          | NO  |
| ENVIRONMENT  | `/radio` 🎧    | Radio toggle                                   | NO  |
| ENVIRONMENT  | `/night` 🌙    | Dark mode                                      | NO  |
| SYSTEM       | `/system`      | Help screen                                    | NO  |

### 2.1 Trigger mechanics

- Detector: `detectNewTriggers(text, previousText)` — fires only on the delta,
  so editing around an existing command does not re-fire it.
- Match rule: `/word` as a whole token, case-insensitive. `/weekend` does not
  match `/week` **as a finished string**.
- **Known limitation (pre-existing, all commands):** detection runs on every
  keystroke, so typing `/daylight` passes through `/day` and fires it. Commands
  must be typed as standalone words. A submit-time detector would remove this;
  it is listed as follow-on work (§8).
- Command text is stripped from the entry before it is sent as `logText`.

### 2.2 Adding a command (procedure)

1. Add the trigger to the `LogTrigger` union.
2. Add a `RULES` row (emojis + keywords).
3. Add a `COMMAND_HELP` row (group, command, description).
4. Handle the trigger in the `NoteEditor` effect in `src/client/components/Logs.tsx`.
5. Run `npm run test:log-commands`. The registry test fails if step 3 is skipped
   for a command that is listed, or if a listed command has no trigger.

---

## 3. STORY COMPRESSION ENGINE (SCE)

File: `src/shared/utils/story-compression.ts` · Shared by server and tests.

### 3.1 Inputs

`CompressionLog[]` — `{ event, text, createdAt, context, metadata }`.

| Event class | Events                                                              |
|-------------|---------------------------------------------------------------------|
| NOTE        | `note` (Journal). Empty/whitespace drafts are ignored.              |
| ANSWER      | `answer` (Memory questions)                                         |
| CHECK-IN    | `emotional_checkin`, `self_care`, `energy_checkin`, `self_care_checkin` |

All other events (chat, settings, generated stories) are excluded, so the
engine never compresses its own output.

Time zone is injected: the server passes `dayKey`/`hourOf` built from the
operator's `timeZone`, so "day" means the operator's local day.

### 3.2 Windows

| Scope | Days | Silence follow-up threshold |
|-------|------|-----------------------------|
| DAY   | 1    | not issued                  |
| WEEK  | 7    | ≥ 72 h                      |
| MONTH | 30   | ≥ 72 h                      |
| YEAR  | 365  | ≥ 72 h                      |

### 3.3 Digest fields

| Field                 | Derivation                                                         |
|-----------------------|--------------------------------------------------------------------|
| `totals`              | Counts per class; `words` = Journal word volume                    |
| `activeDays`, `coveragePct` | Distinct local days with any record / window days            |
| `dominantDaypart`     | NIGHT <05, MORNING <12, AFTERNOON <18, EVENING <22, NIGHT          |
| `cities`              | Distinct `context.city` (max 5)                                    |
| `tempRangeC`          | min/max of `context.temperature` (Kelvin → °C)                     |
| `avgHumidity`         | mean `context.humidity`                                            |
| `moods.top`           | Top 3 `emotionalState` by count                                    |
| `moods.trend`         | Mean valence 2nd half − 1st half: ≥ +0.5 RISING, ≤ −0.5 FALLING, else STEADY (needs ≥ 4 check-ins) |
| `spikes`              | Days with Journal words ≥ 2× daily mean **and** ≥ 40 words (needs ≥ 3 days) |
| `peaks`               | HIGH = most positive check-in (> 0); LOW = most negative (< 0); excerpt from that day's Journal. If no positive check-in, the top volume spike becomes the HIGH peak. |
| `longestSilenceHours` | Largest gap between records, including trailing gap to now        |
| `followUps`           | Machine-first questions (max 3), §3.4                              |
| `arcade`              | §4                                                                 |

Mood valence table (`MOOD_VALENCE`):

```
+2  energized excited fulfilled grateful
+1  hopeful peaceful content calm
-1  uncertain restless tired
-2  anxious overwhelmed exhausted
```

### 3.4 Follow-up doctrine ("the machine asks first")

The Log stays passive. Follow-ups are **returned**, never injected into the
Journal text. They render under the story as `→` lines and are stored in the
`generated_story` digest, where morning-question jobs and widgets can pick them
up.

| Condition            | Follow-up                                                        |
|----------------------|------------------------------------------------------------------|
| Volume spike         | "On {day} you wrote {n}× your usual. What was happening?"        |
| Mood FALLING         | "Your check-ins have been trending lower. What would make tomorrow lighter?" |
| Mood RISING          | "Your check-ins are rising. What changed that you want to keep?" |
| Silence ≥ 72 h       | "There was a {n}-day quiet stretch. Rest, or something else?"    |
| Empty window         | "No records in this window yet. One line is enough to start."    |

### 3.5 Outputs

| Renderer                 | Consumer                                  |
|--------------------------|-------------------------------------------|
| `digestToLines`          | Digest header in the 📖 block (terminal grid) |
| `digestToPromptBlock`    | `COMPRESSED DIGEST` section of AI prompt   |
| `digestToFallbackStory`  | Story when the AI vendor call fails        |
| `arcadeToLines`          | `/arcade` card                             |

---

## 4. ARCADE EVOLUTION

Gamification in a self-care product, under one rule: **record, don't perform.**
XP rewards showing up, never volume for its own sake, and nothing is ever taken
away. A broken streak only resets the streak bonus.

### 4.1 XP table

| Action                         | XP                                   |
|--------------------------------|--------------------------------------|
| Journal entry                  | 10 + 1 per 10 words (bonus cap +20)  |
| Memory answer                  | 5                                    |
| Check-in                       | 5                                    |
| Active day                     | 5                                    |
| Streak (per day beyond 1st)    | 2 (cap 30 days → max +60)            |

`/arcade` evaluates the YEAR window.

### 4.2 Tiers

| LV | TITLE        | XP     |
|----|--------------|--------|
| 1  | OBSERVER     | 0      |
| 2  | RECORDER     | 100    |
| 3  | CHRONICLER   | 300    |
| 4  | NAVIGATOR    | 700    |
| 5  | CARTOGRAPHER | 1500   |
| 6  | ARCHIVIST    | 3000   |
| 7  | ORACLE       | 6000   |

### 4.3 Card

```
LEVEL           3 · CHRONICLER
XP              420
NEXT            ███░░░░░░░ 30% → NAVIGATOR (280 XP)
STREAK          3D (LONGEST 5D)
RULE            RECORD, DON'T PERFORM. BREAKS NEVER COST XP.
```

Arcade tiers are separate from the Badge Codex (`src/client/utils/badges.ts`).
Badges are discrete unlocks; Arcade is a continuous level computed from the Log.

---

## 5. API CONTRACT

### 5.1 `POST /api/story`

Gate: `usership` tag (403 otherwise; the client then shows the digest anyway).
Rate limit: 5 / min.

Request:
```json
{ "logText": "string", "scope": "day|week|month|year",
  "quantumState": { "energy": "", "clarity": "", "alignment": "" },
  "userIndex": { "overall": 0, "trend": "" } }
```
`scope` is optional; anything else falls back to `week`.

Response:
```json
{ "story": "string", "logId": "uuid|null", "scope": "week",
  "digestLines": ["SCOPE  WEEK · …"], "followUps": ["…"] }
```
Side effect: `Log{event:'generated_story', metadata:{story, scope, digest, logText, quantumState}}`.
On vendor failure: `story = digestToFallbackStory(digest)`, `logId = null`.

### 5.2 `GET /api/log-digest?scope=`

Gate: authenticated user. Rate limit: 20 / min. No AI.

Response: `{ digest, lines: string[], arcadeLines: string[] }`.

Query budget: one `Log.findAll` restricted to six events and the window
(+1 day), capped at 3000 rows.

---

## 6. VERIFICATION

```
$ npm run test:log-commands        18 PASSED · 0 FAILED
$ tsc -p tsconfig.server.json      0 errors
$ tsc -p tsconfig.json (client)    104 errors — identical to baseline, 0 new
$ npm run build                    client ✓ · server ✓ · ESM imports fixed
$ node import('#shared/utils/story-compression')   resolves from dist ✓
```

---

## 7. FILE MAP

| File                                         | Role                                   |
|----------------------------------------------|----------------------------------------|
| `src/shared/utils/story-compression.ts`      | SCE — compression, arcade, renderers   |
| `src/client/utils/logTriggers.ts`            | Triggers, scopes, `/system` registry   |
| `src/client/components/Logs.tsx`             | NoteEditor wiring, 📖 and ARCADE blocks |
| `src/client/queries.ts`                      | `useStoryGeneration(scope)`, `fetchLogDigest` |
| `src/server/routes/api.ts`                   | `POST /story` (digest-fed), `GET /log-digest` |
| `scripts/tests/test-log-commands.ts`         | 18-case verification suite             |

---

## 8. FOLLOW-ON WORK (NOT DONE THIS REVISION)

1. **Submit-time command detection** to end the `/daylight` → `/day` early-fire.
2. **Morning question from follow-ups:** have the scheduled morning job read the
   latest `generated_story.metadata.digest.followUps` and ask the first one on
   the LOT® device / System widget.
3. **Scheduled compression:** a weekly/monthly job writing `generated_story`
   rows without a user command, so the year story compresses month stories
   rather than raw rows (hierarchical compression).
4. **Arcade surface outside the Log:** a small System-tab widget reading
   `/api/log-digest?scope=year`.
5. **Astro context in digest:** moon phase at HIGH/LOW peaks (context already
   stored per row).
