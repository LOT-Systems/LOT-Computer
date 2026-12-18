# LOT® LOG — COMMAND SYSTEM & STORY COMPRESSION ENGINE

```
CLASSIFICATION ......... LOT INTERNAL // ENGINEERING
DOCUMENT ID ............ LOT-TECH-LOG-CMD-001
REVISION ............... 1.0 · 2026-12-18
AUTHORITY .............. S-2 (Owner, LOT®)
SUBSYSTEM .............. Log (Journal) · Story Compression Engine (SCE v1)
STATUS ................. OPERATIONAL · BUILD GREEN
```

---

## 0. BLUF (Bottom Line Up Front)

1. **`/system`** in the Log now renders a **grouped command index generated from a single registry** (`src/client/utils/logTriggers.ts → COMMANDS`). It can no longer drift from the commands that actually exist.
2. **`/story`** is now a **horizon-aware compression** of the operator's life record: `/story day | week | month | year`. With no horizon, the engine **auto-widens** from day → week → month → year until it finds enough material.
3. A new **pure, shared module** — `src/shared/utils/storyCompression.ts` (SCE v1) — builds a deterministic **Compression Packet** (presence, moods, peaks, environment, themes, arcade rank). That packet is the **only** payload sent to the AI vendor (Together AI).
4. **Critical defect fixed:** the old `/api/story` filtered journal entries by event `log_entry`/`journal`, but the Log stores journal entries as **`note`**. The AI never saw a single journal line. SCE reads `note` (plus legacy names).
5. **No empty hands:** if the vendor fails, the server returns a deterministic **offline story** rendered from the packet. The loop never breaks.

---

## 1. MISSION

> LOT® AI is a context-based, personal-narrative system. Each widget contributes to the operator's story, click by click. The Log is the **passive AI surface**: the operator writes without prompts; every entry is sealed with its moment (time, place, weather). The machine later compresses those moments into a story and hands it back — compressing the loop, surfacing the intimate highs and lows.

The Command System gives the operator a terminal-grade control surface **inside** the journal, without turning the journal into a chat.

---

## 2. DATA FLOW (DOCTRINE)

```
 ┌──────────────┐   ┌───────────────────────┐   ┌────────────────────┐   ┌─────────────────────┐   ┌────────────────────┐
 │ LOT USER DATA│──▶│ STORY COMPRESSION ENG │──▶│ QUANTUM INTENT ENG │──▶│ AI VENDOR PROCESSOR │──▶│ LOT PERSONAL STORE │
 │ notes · moods│   │ (SCE v1, pure, shared)│   │ energy/clarity/    │   │ Together AI         │   │ Log event:         │
 │ self-care    │   │ → Compression Packet  │   │ alignment + index  │   │ (offline fallback)  │   │ generated_story    │
 │ + context    │   └───────────────────────┘   └────────────────────┘   └─────────────────────┘   └────────────────────┘
 └──────────────┘
```

| Stage | Location | Contract |
|---|---|---|
| Capture | `Log` model (`event: note`, `emotional_checkin`, `memory_answer`, `self_care_checkin`, `energy_checkin`, `answer`) | Every record carries `context` = `{ date, timeZone, temperature(K), humidity, country, city }` via `getLogContext()` |
| Compress | `src/shared/utils/storyCompression.ts` | Pure; same input + same `now` ⇒ identical packet |
| Intent | Client sends `quantumState` + `userIndex` from QIE | Appended to prompt as `QUANTUM INTENT STATE` |
| Process | `aiEngineManager.getEngine('together')` | Max 640 tokens; prompt = `buildStoryPrompt(packet)` |
| Store | `Log.create({ event: 'generated_story' })` | Stores story, header, horizon, source, packet summary |

---

## 3. COMMAND REGISTRY (`/system`)

### 3.1 Architecture

| Layer | Artifact | Role |
|---|---|---|
| Detection | `RULES` in `logTriggers.ts` | Maps `/keyword` and emoji → `LogTrigger` |
| Registry | `COMMANDS` in `logTriggers.ts` | Display form, description, group, emoji |
| Integrity | `getCommandRegistry()` | Drops any `COMMANDS` entry whose trigger is not in `RULES` |
| Render | `renderSystemHelp()` | Produces grouped terminal lines |
| Display | `Logs.tsx` SYSTEM block | `/…` lines → two-column row; ALL-CAPS lines → group header; other lines → body text |

### 3.2 Command Index (as rendered)

| Group | Command | Function | Emoji alias |
|---|---|---|---|
| NARRATIVE | `/story` | Compressed story, adaptive horizon | 📖 |
| NARRATIVE | `/story day` · `week` · `month` · `year` | Fixed horizon compression | — |
| NARRATIVE | `/prayer` | Contextual scripture | 🕯️ |
| INTELLIGENCE | `/qi [query]` | Quantum Intelligence RFI | — |
| INTELLIGENCE | `/qos` | Quantum OS state analysis | — |
| INTELLIGENCE | `/phys` | Physiological cohort report | — |
| INTELLIGENCE | `/assembly` | Self-assembly module status | — |
| INTELLIGENCE | `/how` | Open LOT AI check-in (System tab) | — |
| SELF-CARE | `/breathe` | 4-2-6 breathing | — |
| SELF-CARE | `/freeze` | Pause and reflect | 🧊 |
| SELF-CARE | `/fast` | Orthodox fasting calendar | — |
| SELF-CARE | `/silent` | Signal silence check | — |
| ENVIRONMENT | `/synth` | Keyboard sound | 🎹 |
| ENVIRONMENT | `/radio` | Radio | 🎧 |
| ENVIRONMENT | `/night` | Dark mode | 🌙 |
| SYSTEM | `/scan` | System status overview | — |
| SYSTEM | `/system` | This index | — |

### 3.3 Standing Order — Adding a Command

1. Add the trigger to the `LogTrigger` union and a rule to `RULES`.
2. Add one `COMMANDS` entry (group + description).
3. Handle the trigger in `Logs.tsx` (`NoteEditor` trigger effect).
4. `/system` updates itself. **Do not** hand-edit help text anywhere.

---

## 4. `/story` — OPERATIONAL SEQUENCE

```
T+0.0s   Operator types "/story"           → detectNewTriggers fires 'story-mode'
         UI shows "📖 COMPRESSING..."
T+0.0–1.2s Operator may continue: " week"  → no re-fire (delta detection)
T+1.2s   Client reads valueRef.current
         horizon  = parseStoryHorizon(text)    // 'week' | null
         logText  = stripStoryCommand(text)
         POST /api/story { logText, horizon, quantumState, userIndex }
Server   fetch ≤2000 records, last 365 days, story-relevant events only
         packet = buildCompressionPacket(records, horizon, now)
         prompt = buildStoryPrompt(packet, logText) + QIE state
         story  = Together AI  ── on failure ──▶ renderOfflineStory(packet)
         persist Log{ event: 'generated_story', metadata: {header, horizon, source, packet…} }
Client   Block "📖" shows header line + story
         Story is appended to the entry as "📖 …" so it survives remount
```

### 4.1 Horizon aliases

| Input | Horizon |
|---|---|
| `day` `today` `d` `24h` | day (24 h) |
| `week` `w` `7d` | week (7 d) |
| `month` `m` `30d` | month (30 d) |
| `year` `y` `365d` | year (365 d) |
| *(none / unknown)* | **adaptive** |

### 4.2 Adaptive horizon

Start at **day**; if the window holds fewer than `MIN_ENTRIES_FOR_HORIZON = 3` journal notes (command-only notes excluded), widen to week → month → year. Header marks this with `(AUTO)`.

### 4.3 Response contract

```ts
POST /api/story
→ {
    story: string,
    header?: string,          // "STORY · WEEK · 12 ENTRIES · 5/7 DAYS · 4:1 · CHRONICLER L3"
    horizon?: 'day'|'week'|'month'|'year',
    arcade?: { xp, rank, level, nextRankAt },
    source?: 'together' | 'offline',
    logId: string | null
  }
```

Access control unchanged: **Usership** tag required (403 otherwise). Rate limit unchanged: 5 / minute.

---

## 5. COMPRESSION PACKET — FIELD SPEC

| Field | Derivation | Purpose |
|---|---|---|
| `counts.entries` | `note`/`log_entry`/`journal` with text, excluding command-only lines | Presence |
| `counts.checkins` | `emotional_checkin` | Mood signal volume |
| `counts.selfCare` | `memory_answer`, `self_care_checkin`, `energy_checkin`, `answer` | Routine signal |
| `activeDays / windowDays / coverage` | Distinct UTC days with any record | Consistency |
| `moods.distribution` | Count per emotional state | Texture |
| `moods.dominant` | Highest count; tie → most recent | Headline state |
| `moods.valence` | Mean of `MOOD_VALENCE` (−2…+2) | Polarity |
| `moods.trend` | 2nd half vs 1st half valence, Δ > 0.5 (≥4 check-ins) | Rising / falling / flat |
| `peaks[]` | Highest-valence (>0) and lowest-valence (<0) check-in; longest entry if ≥280 chars and ≥2× median | **High and low peaks** |
| `context.cities` | Distinct cities (≤5) | Place |
| `context.tempRangeC` | Kelvin → °C min/max | Weather |
| `context.humidityAvg` | Mean humidity | Atmosphere |
| `context.timeOfDay` | Notes bucketed night/morning/afternoon/evening in the record's own time zone | Rhythm |
| `themes[]` | Top 6 non-stopword tokens appearing in ≥2 notes | Recurrence |
| `excerpts[]` | Evenly sampled notes across the window (5 for day, 8 otherwise), clipped | Arc preservation |
| `selfCare[]` | Last 6 Q→A pairs | Routine |
| `compressionRatio` | raw chars ÷ (word budget × 6) | Loop compression metric |
| `arcade` | See §6 | Evolution |

### 5.1 Mood valence table

| +2 | +1 | −1 | −2 |
|---|---|---|---|
| excited, energized, fulfilled, grateful | hopeful, content, peaceful, calm | uncertain, restless, tired | anxious, overwhelmed, exhausted |

### 5.2 Word budgets

| day | week | month | year |
|---|---|---|---|
| 120 | 180 | 220 | 260 |

---

## 6. ARCADE LAYER — EVOLUTION OF THE OPERATOR

Self-care, gamified **without competition**: XP rewards presence and emotional range, never raw volume alone.

| Signal | XP |
|---|---|
| Journal entry | 5 |
| Emotional check-in | 3 |
| Self-care answer | 2 |
| Active day | 10 |
| Detected peak | 8 |

| Level | Rank | XP ≥ |
|---|---|---|
| L1 | SIGNAL | 0 |
| L2 | OBSERVER | 50 |
| L3 | CHRONICLER | 150 |
| L4 | NARRATOR | 400 |
| L5 | ARCHIVIST | 900 |
| L6 | ORACLE | 2000 |

Rank is computed **per horizon** (a dense week can out-rank a thin month) and stamped into the story header and the stored `generated_story` metadata, so later engines (badges, weekly Job 24 story, morning question) can read it.

---

## 7. PROMPT DOCTRINE (AI VENDOR)

- Second person, plain prose, no title/lists/preamble, under budget.
- Use **only** packet data; cite concrete places, weather, times, the operator's own words.
- Name the low **with compassion**, the high **without hype**.
- Thin presence is stated gently — *absence is data*.
- Close with **one forward-looking question** the machine holds for tomorrow (feeds the "machine asks first" morning loop).

---

## 8. FAILURE MODES & COUNTERMEASURES

| Failure | Countermeasure |
|---|---|
| Together AI down / empty completion | `renderOfflineStory(packet)`; `source: 'offline'` |
| DB write of story fails | Story still returned; `logId: null` |
| Zero records in window | Offline renderer: "holds no records yet… one line is enough" |
| Operator types horizon slowly | 1.2 s dispatch delay reads latest text |
| Editor unmounts mid-delay | Timer cleared on unmount |
| Command-only notes (`/story`) polluting data | Filtered by `isCommandOnly()` |
| Help text drift | Registry + orphan filter |

---

## 9. VERIFICATION

| Check | Command | Result |
|---|---|---|
| SCE unit self-test | `npx tsx scripts/tests/story-compression.test.ts` | **PASS** (parsing, adaptive horizon, packet, peaks, determinism, renderers) |
| Production build | `yarn build` | **GREEN** (client + server) |
| ESM resolution | `node -e "import('#shared/utils/storyCompression')"` | **OK** |
| Client typecheck | `tsc --noEmit` | No new errors (4 pre-existing in `Logs.tsx`, unchanged) |

---

## 10. FILE MANIFEST

| File | Change |
|---|---|
| `src/shared/utils/storyCompression.ts` | **NEW** — SCE v1 |
| `scripts/tests/story-compression.test.ts` | **NEW** — self-test |
| `src/server/routes/api.ts` | `/api/story` rebuilt on SCE; `horizon` param; offline fallback; richer metadata; `note` event fix |
| `src/client/utils/logTriggers.ts` | `COMMANDS` registry, `getCommandRegistry()`, `renderSystemHelp()` |
| `src/client/components/Logs.tsx` | Registry-driven `/system`; deferred `/story [horizon]`; header line |
| `src/client/queries.ts` | `useStoryGeneration` request/response types |

---

## 11. NEXT OBJECTIVES (PROPOSED)

1. **Follow-up engine:** when a new packet's `moods.trend` flips or a low peak appears that wasn't in the previous packet, queue a gentle Log follow-up on that entry.
2. **Morning question:** feed the story's closing question into the morning check-in on web and LOT® device.
3. **Scheduled compression:** reuse SCE inside the weekly Job 24 (`lot_ai_story`) and add monthly/yearly jobs.
4. **Arcade badges:** award badges on rank-up events read from `generated_story.metadata.packet.arcade`.

```
END OF DOCUMENT · LOT-TECH-LOG-CMD-001 · REV 1.0
```
