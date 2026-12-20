# LOT® Log Command System & Story Compression Engine (SCE v1)

## Classification: RESTRICTED // S-2 EYES

**Author:** LOT Systems Corporation
**S-2:** Vadik Marmeladov
**Date:** 20 December 2026
**Status:** OPERATIONAL (pending production deploy)
**Engine:** Together AI via `aiEngineManager.getEngine('together')`
**Branch of record:** `claude/youthful-ritchie-7pazaw`

---

## 1. DOCTRINE

The Log is a **passive AI surface**. The operator writes; the machine does not
prompt, interrupt or question inside the Log. Every entry is stored with the
moment it was written: time, weather (temperature, humidity), place (city,
country, timezone) and sky (moon phase, zodiac hour, rokuyo). No photo, no sound.
The context *is* the snapshot.

Slash commands are the only way the operator addresses the machine from inside
the Log. Two of them form the narrative core:

| Command | Purpose |
|---------|---------|
| `/system` | Show every command the Log understands. |
| `/story [day\|week\|month\|year]` | Compress the period into a story and hand it back to the operator. |

The story closes the loop described in the LOT® AI brief:

```
LOT User data ─▶ LOT Quantum Intent Engine ─▶ AI vendor processor ─▶ LOT personalized data stored
 (Log + context)   (SCE: NarrativeFrame)        (Together AI)          (Log event: generated_story)
                         │
                         └─▶ fallbackStory()  (vendor offline — deterministic)
```

Each `generated_story` record is itself stored with context metadata, so the next
compression can see when and where the operator last asked for their story.

---

## 2. COMPONENT MAP

| ID | Component | File | Role |
|----|-----------|------|------|
| LCR | Log Command Registry | `src/client/utils/logTriggers.ts` (`LOG_COMMANDS`, `buildSystemHelp`) | Single source of truth for `/system`. |
| LTD | Log Trigger Detector | `src/client/utils/logTriggers.ts` (`detectTriggers`, `detectNewTriggers`) | Detects `/word` and emoji triggers on delta. |
| SCE | Story Compression Engine | `src/shared/utils/story-compression.ts` | Pure compression of logs → `NarrativeFrame`; prompt block, header, fallback, arcade. |
| STR | Story route | `src/server/routes/api.ts` → `POST /api/story` | Window query, SCE, vendor call, persistence. |
| SUI | Story UI | `src/client/components/Logs.tsx` (`NoteEditor`) | Debounced submit, header + story block, appends `📖` to entry. |
| TST | Self-test | `scripts/tests/test-log-commands.ts` (`yarn test:log-commands`) | Registry parity + SCE behaviour (12 checks). |

---

## 3. `/system` — COMMAND INDEX

### 3.1 Behaviour

Typing `/system` (or `/commands`) anywhere in a Log entry renders the
**LOG COMMAND INDEX** block under the editor. The screen is generated from
`LOG_COMMANDS` at render time; there is no second hand-maintained list.

### 3.2 Current index

| Group | Usage | Description |
|-------|-------|-------------|
| NARRATIVE | `/story [day\|week\|month\|year]` 📖 | Compressed story of your period (default: week) |
| NARRATIVE | `/prayer` 🕯️ | Contextual scripture for this moment |
| NARRATIVE | `/how` | Open LOT AI check-in (System tab) |
| INTELLIGENCE | `/qi [query]` | Ask the Quantum Intelligence engine |
| INTELLIGENCE | `/scan` | System status overview |
| INTELLIGENCE | `/qos` | Quantum OS state analysis |
| INTELLIGENCE | `/assembly` | Self-assembly module status |
| INTELLIGENCE | `/phys` | Physiological cohort report |
| SELF-CARE | `/breathe` | 4-2-6 breathing exercise |
| SELF-CARE | `/freeze` 🧊 | Pause and reflect protocol |
| SELF-CARE | `/silent` | Signal silence check |
| SELF-CARE | `/fast` | Orthodox fasting calendar |
| SELF-CARE | `/sil` | Silence-pattern check |
| ENVIRONMENT | `/synth` 🎹 | Toggle keyboard sound |
| ENVIRONMENT | `/radio` 🎧 | Toggle radio |
| ENVIRONMENT | `/night` 🌙 | Night mode |
| SYSTEM | `/system` | This command index |

Hidden by design: `❗` / `‼️` (cohort-support) — an emoji-only distress signal,
not advertised in the index.

### 3.3 Adding a command (SOP)

1. Add the trigger to the `LogTrigger` union and a rule to `RULES`.
2. Add one row to `LOG_COMMANDS` (usage, trigger, group, description, optional emoji).
3. Handle the trigger in the `NoteEditor` trigger effect in `Logs.tsx`.
4. Run `yarn test:log-commands`. The parity check fails if a user-facing trigger
   is not in the registry or if a registry usage does not fire its trigger.

---

## 4. `/story` — STORY COMPRESSION

### 4.1 Operator flow

```
T+0.0s  operator types "/story"            LTD fires 'story-mode' (once, delta-based)
T+0.0s  UI shows "📖 COMPRESSING..."
T+1.4s  debounce expires                   SUI reads latest text → parseStoryScope()
        operator may have typed " month"   scope = 'month'
T+1.4s  POST /api/story {logText, scope, quantumState, userIndex}
T+~3-8s response {story, header, frame, scope, logId}
        UI renders header + story; entry text gets "📖 [HEADER]\n<story>" appended and saved
```

The 1.4 s debounce exists because the trigger detector fires as soon as
`/story` is a complete token. Without it, the scope argument would never be read.

### 4.2 Scopes

| Scope | Window | Target length | Row cap |
|-------|--------|---------------|---------|
| `day` (alias `today`) | rolling 24 h | 60–110 words | 1000 |
| `week` (default) | rolling 7 d | 100–180 words | 1000 |
| `month` | rolling 30 d | 140–220 words | 1000 |
| `year` | rolling 365 d | 180–280 words | 3000 |

Windows are rolling, not calendar-aligned. The server does not know the
operator's local midnight, so a rolling window is the only correct choice.

### 4.3 Input events

| Event | Treated as |
|-------|-----------|
| `note`, `journal`, `log_entry` | Journal entry |
| `emotional_checkin` | Mood point (`metadata.emotionalState`, `metadata.intensity`) |
| `memory_answer`, `self_care_checkin`, `energy_checkin`, `answer` | Self-care answer |

> **DEFECT CLOSED (SCE-D1):** the previous `/story` handler filtered on
> `log_entry | journal`. Real Log entries are stored as `event: 'note'`, so the
> old story never saw a single journal entry. SCE reads `note` first.

### 4.4 Text hygiene

`cleanJournalText()` removes, before anything reaches the vendor:

- everything after the first machine marker `📖` or `🕯️` (generated story or scripture), so the story never feeds on itself;
- slash commands and their scope argument (`/story month`, `/system`, …);
- surplus whitespace.

Entries that are empty after cleaning are dropped (e.g. an entry that was only `/system`).

### 4.5 NarrativeFrame

`compressNarrative(logs, scope, now)` returns:

| Field | Meaning |
|-------|---------|
| `entries`, `words` | Journal volume after cleaning |
| `checkins`, `selfCare` | Mood and self-care volume |
| `activeDays` | Distinct days with any of the above |
| `streakDays` | Consecutive journal days ending today (or yesterday, if nothing yet today) |
| `moodCounts`, `dominantMood`, `moodValence` | Mood distribution; valence −1…+1 from `MOOD_VALENCE` |
| `timeBands`, `dominantBand` | night (22–05) / morning (05–12) / afternoon (12–18) / evening (18–22) |
| `avgTempC`, `avgHumidity` | Means of context metadata (context temperature is Kelvin; converted) |
| `places`, `moonPhases` | Distinct cities (by frequency) and moon phases seen |
| `peaks` | High / low peaks (see 4.6) |
| `excerpts`, `selfCareNotes` | Grounding material for the vendor (not persisted) |
| `arcade` | Arcade standing (see §5) |

### 4.6 Peak detection

| Peak | Rule |
|------|------|
| HIGH mood | Max of `valence × (0.5 + intensity/20)`, only if > 0 |
| LOW mood | Min of the same score, only if < 0 |
| HIGH volume | A day with ≥ max(3, 3 × mean daily entries) journal entries (needs ≥ 4 entries over ≥ 2 days) |

Each peak carries the nearest journal excerpt within ±6 h. This is how the story
names *what surrounded* the high or the low, rather than just the label. The
same frame is the hook for the follow-up doctrine: a later job can ask about a
peak instead of the operator being asked an open question.

### 4.7 Vendor prompt

The route sends a system prompt plus `frameToPromptBlock(frame)`:

```
WINDOW: WEEK (2026-12-13 → 2026-12-20)
VOLUME: 3 journal entries, 12 words, 3 mood check-ins, 1 self-care answers, 4 active days, streak 3d
MOODS: grateful×2, overwhelmed×1 (valence 0.37)
RHYTHM: writes mostly in the morning (night 0, morning 2, afternoon 0, evening 1)
ENVIRONMENT: 16°C avg, 50% humidity, places: Los Angeles, Malibu, moon: Waxing Crescent
PEAKS:
- HIGH 2026-12-18 07:00 GRATEFUL — "Swim at dawn"
- LOW 2026-12-19 22:00 OVERWHELMED — "Long call, felt heavy afterwards"
JOURNAL (newest first): ...
SELF-CARE: ...
```

Prompt rules: second person, data only, name peaks and their surroundings, no
diagnosis, **never praise good moods** (acknowledge attention instead), end with
one quiet forward sentence or a question the operator could answer tomorrow.

### 4.8 Failure modes

| Condition | Response | Persisted |
|-----------|----------|-----------|
| No Usership tag | HTTP 403, notice text | No |
| Empty window | `fallbackStory()` ("Nothing recorded … yet"), no vendor call | No |
| Vendor error / empty completion | `fallbackStory(frame)`, deterministic | Yes, `metadata.source = 'fallback'` |
| Network failure (client) | Client fallback text | No |
| Rate limit | 5 requests / minute / user (Fastify rate-limit) | — |

### 4.9 Persistence

`Log { event: 'generated_story', text: story, context: getLogContext(user) }` with
`metadata = { story, scope, source: 'ai'|'fallback', header, frame (without excerpts and selfCareNotes), logText, quantumState, timestamp }`.
Journal excerpts are **not** copied into story metadata, so raw journal text is not duplicated.

### 4.10 API contract

```
POST /api/story
Body:    { logText: string, scope?: 'day'|'week'|'month'|'year', quantumState?, userIndex? }
200:     { story: string, logId: string|null, scope, header: string, frame: NarrativeFrame }
403:     { story: string, logId: null }
```

Backward compatible: callers that omit `scope` get `week`; extra response fields are additive.

---

## 5. ARCADE LAYER — NARRATIVE RANK

LOT is a self-care company. The Arcade layer rewards **attention**, never
outcome. XP comes only from showing up:

```
XP = entries×10 + min(words, 20000)/25 + checkins×5 + selfCare×3 + streakDays×15
```

| Rank | XP |
|------|----|
| SIGNAL | 0 |
| OBSERVER | 50 |
| CARTOGRAPHER | 150 |
| NARRATOR | 400 |
| CHRONICLER | 900 |
| ARCHIVIST | 2000 |
| ORACLE | 4500 |

Rank is computed per window, so `/story day` and `/story year` show different
standings: the day is a sprint and the year is the campaign. Mood never changes
XP. A hard week written honestly is worth exactly as much as a bright one.

Header format shown above every story (and saved into the entry):

```
WEEK · 3 ENTRIES · 4D ACTIVE · STREAK 3D · GRATEFUL · OBSERVER 93XP
```

---

## 6. VERIFICATION

| Gate | Command | Result (2026-12-20) |
|------|---------|---------------------|
| SCE + LCR self-test | `yarn test:log-commands` | 12/12 PASS |
| Server typecheck | `tsc --project tsconfig.server.json --noEmit` | 0 errors |
| Client typecheck | `tsc -p tsconfig.json --noEmit` | 104 errors, all pre-existing (unchanged baseline, 0 new) |
| Full build | `yarn build` | PASS |

Not verified in this session: a live vendor call against Together AI, and an
end-to-end browser run (needs a database and a Usership account).

---

## 7. ROADMAP (NEXT ORDERS)

1. **Peak follow-up job:** a scheduled job reads the last `generated_story`
   frame and, when a LOW peak repeats across two windows, queues a morning
   question about it (System widget / LOT® device) instead of an open prompt.
2. **Story ladder:** day stories compress into the week story, and weeks into the
   month (hierarchical compression instead of re-reading raw rows for `year`).
3. **Operator timezone:** pass the client TZ so `day` can be calendar-aligned.
4. **Badge hooks:** first `/story year` and first ORACLE rank become badges in the
   existing Badge Codex.
