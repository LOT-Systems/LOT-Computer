<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® AI — LOG ENTRY SYSTEM · FIELD MANUAL

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT® AI · LOG ENTRY SYSTEM · FM-LOG-01                          ║
║  CLASSIFICATION: INTERNAL · OPERATOR REFERENCE                   ║
║  REVISION: 1 · 2026-12-13                                        ║
║  AUTHORITY: S-2                                                  ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

1. The Log is a **passive AI surface**. The operator writes; the machine listens. No prompts, no questions inside the editor.
2. Every entry is stored with a **context snapshot** (temperature, humidity, sky, city, time zone, moon phase, hourly/western zodiac, rokuyo) — a record of the moment without photo or sound.
3. Typing **`/system`** in any Log entry renders the full command index, generated from a single registry.
4. Typing **`/story [day|week|month|year]`** compresses that period of the record into a story. Default: `week`.
5. Typing **`/arcade`** shows the operator's rank, XP and streak — the gamified evolution of the record, built on the doctrine **PRESENCE OVER VOLUME**.

---

## 1. MISSION

Build a context-based personal narrative engine. Each widget click and each Log entry contributes one record to the operator's narrative. The machine compresses those records into stories at increasing time scales and returns them to the operator, closing the loop:

```
 click / entry ──► record + context ──► compression ──► story ──► operator
        ▲                                                            │
        └───────────────── next entry, more self-aware ◄─────────────┘
```

---

## 2. PIPELINE — ORDER OF BATTLE

```
┌──────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐   ┌──────────────────────┐
│ LOT USER DATA    │──►│ LOT QUANTUM INTENT    │──►│ AI VENDOR PROCESSOR   │──►│ LOT PERSONALIZED     │
│ Log rows +       │   │ ENGINE (client state) │   │ Together AI           │   │ DATA STORED          │
│ context snapshot │   │ + Story Compression   │   │ (aiEngineManager      │   │ Log.event =          │
│                  │   │   Engine packet (SCE) │   │  .getEngine('together'))│ │ 'generated_story'    │
└──────────────────┘   └───────────────────────┘   └───────────────────────┘   └──────────────────────┘
```

| Stage | Location | What leaves the stage |
|---|---|---|
| User data | `Log` table (`text`, `event`, `context`, `metadata`) | Rows in the period window |
| QIE | `getUserState()` / `getUserIndex()` on client | energy · clarity · alignment · user index |
| SCE | `src/shared/utils/story-compression.ts` | `CompressionPacket` — deterministic, identity-free |
| Vendor | `POST /api/story` → Together AI | Story text (word budget by period) |
| Store | `Log` row `generated_story`, `metadata.packet` + `metadata.period` + `metadata.source` | Chapter for the next compression level |

**OPSEC:** the vendor receives the packet, QIE state and the operator's note only. No email, no name, no user id. Server log lines reference the internal user id, not the email.

---

## 3. COMMAND REGISTRY (`/system`)

Single source of truth: `LOG_COMMANDS` in `src/client/utils/logTriggers.ts`. `/system` renders `buildSystemHelp()`. The test battery fails the build if a keyword trigger exists without a registry entry, or a registry usage does not parse to its trigger — the help screen can no longer drift from the parser.

| Group | Command | Effect |
|---|---|---|
| AI | `/story [day\|week\|month\|year]` | Compressed story of the period |
| AI | `/qi [query]` | Quantum Intelligence RFI |
| AI | `/scan` | System status overview |
| AI | `/prayer` | Contextual scripture |
| STATE | `/arcade` | Rank · XP · streak |
| STATE | `/assembly` | Self-assembly module status |
| STATE | `/phys` | Physiological cohort report |
| STATE | `/qos` | Quantum OS state analysis |
| STATE | `/sil` | Signal silence check (alias of `/silent`) |
| RITUAL | `/breathe` · `/freeze` · `/silent` · `/fast` | Self-care rituals |
| ENVIRONMENT | `/synth` · `/radio` · `/night` | Ambient toggles |
| NAVIGATION | `/how` · `/system` | Check-in · this index |

Emoji equivalents: 🎹 synth · 🎧 radio · 🌙 night · 🕯️ prayer · 🧊 freeze · 📖 story · 🕹️ arcade · ❗ cohort support (emoji-only).

**Trigger semantics:** commands fire on *appearance* (delta vs. previous text). Editing around an existing command does not re-fire it.

---

## 4. `/story` — STORY COMPRESSION ENGINE (SCE)

### 4.1 Operator flow

1. Operator types `/story month` anywhere in an entry.
2. The trigger arms; a **1.2 s debounce** waits for the last keystroke so the period argument is read in full.
3. The `📖 MONTH` block shows a terminal header (packet summary) and then the story.
4. The story is appended to the entry as `📖 [MONTH] …` so it survives editor remount.

### 4.2 Periods

| Arg (aliases) | Window | Word budget |
|---|---|---|
| `day` (`today`, `d`, `daily`) | 24 h | 60–110 |
| `week` (`w`, `weekly`, `7d`) — **default** | 7 d | 100–170 |
| `month` (`m`, `monthly`, `30d`) | 30 d | 140–220 |
| `year` (`y`, `yearly`, `annual`, `365d`) | 365 d | 180–280 |

### 4.3 Compression packet

| Field | Source | Notes |
|---|---|---|
| `entries`, `words`, `activeDays` | `note` rows | Empty and command-only entries excluded |
| `checkins`, `moods`, `dominantMood` | `emotional_checkin` | |
| `selfCare` | `self_care_complete`, `memory_answer`, … | |
| `valence` | Lexicon score of entries + mood valence | −1 … +1 |
| `dayparts`, `dominantDaypart` | Entry timestamps | night · morning · afternoon · evening |
| `context` | Row `context` snapshot | avg °C (from Kelvin), avg humidity, top cities, sky, moon |
| `themes` | Token frequency minus stopwords | Top 6 |
| `peaks` | Per-day mean valence | HIGH (>0) and LOW (<0) on distinct days |
| `spikes` | Per-day entry volume | Days above mean + 2σ (≥ 3 active days) — the "follow-up" signal |
| `excerpts` | Last 8 entries, 140 chars | |

### 4.4 Recursive compression

Prior `generated_story` rows inside the window are passed as **PRIOR COMPRESSIONS**. Day stories become chapters of the week story; week stories become chapters of the month; months of the year.

### 4.5 Failure modes

| Condition | Behaviour |
|---|---|
| Empty window | Deterministic "quiet record" story; no vendor call; nothing stored |
| Vendor error / timeout | `fallbackStory(packet)` returned and stored with `source: 'fallback'` |
| Non-Usership | 403 with explanatory story text (unchanged) |
| Rate limit | 5 req/min per route (unchanged) |

### 4.6 Defect closed

The previous `/story` filtered journal rows by `event === 'log_entry' || 'journal'`. Journal entries are stored as `event = 'note'`. **The journal input to every prior story was empty**; stories ran on moods and self-care only. SCE reads `note` (plus the legacy names).

---

## 5. `/arcade` — GAMIFIED EVOLUTION

Module: `src/shared/utils/log-arcade.ts` · Endpoint: `GET /api/log-arcade`.

### 5.1 Doctrine — PRESENCE OVER VOLUME

LOT is a self-care company. The arcade must never reward compulsion.

- Max **3 scored entries per day**. A 50-entry binge scores less than five calm days.
- Missing a day **never subtracts XP**. The streak *rests*; today not yet written does not break it.
- No leaderboards, no loss states, no timers.

### 5.2 XP table

| Action | XP |
|---|---|
| Scored journal entry (≤ 3/day) | 10 |
| Distinct day with an entry | 15 |
| Mood check-in | 5 |
| Self-care completion / answer | 8 |
| `/story` compression | 20 |
| Each day of longest streak | 2 |

Level span: `100 + (level − 1) × 25` XP.

### 5.3 Rank ladder

| Levels | Rank | Meaning |
|---|---|---|
| 1–4 | SIGNAL | The first trace |
| 5–9 | OBSERVER | Noticing the pattern |
| 10–14 | KEEPER | Tending the record |
| 15–19 | NAVIGATOR | Steering by it |
| 20–29 | CARTOGRAPHER | Mapping the inner terrain |
| 30–44 | ARCHIVIST | The record holds years |
| 45+ | ORACLE | The loop closes on itself |

### 5.4 Readout

```
RANK            KEEPER · L11
XP              2140
LEVEL           ▓▓▓▓▓▓▓▓░░░░░░░░░░░░ 140/350
STREAK          6D · BEST 19D
ACTIVE DAYS     88
NEXT            NAVIGATOR @ L15
DOCTRINE        PRESENCE OVER VOLUME · 3 SCORED ENTRIES/DAY
```

---

## 6. FILE MAP

| File | Role |
|---|---|
| `src/shared/utils/story-compression.ts` | SCE — pure, shared client/server |
| `src/shared/utils/log-arcade.ts` | Arcade — pure, shared |
| `src/client/utils/logTriggers.ts` | Trigger parser + `LOG_COMMANDS` registry + `buildSystemHelp()` |
| `src/client/components/Logs.tsx` | `NoteEditor` trigger wiring, debounced `/story`, `ARCADE:` block |
| `src/client/queries.ts` | `useStoryGeneration` — `period`, `header` |
| `src/server/routes/api.ts` | `POST /api/story` (SCE), `GET /api/log-arcade` |
| `scripts/tests/test-lot-ai-log.ts` | 16-check battery · `yarn test:lot-ai` |

---

## 7. VERIFICATION

```
yarn test:lot-ai        # 16 checks — SCE, Arcade, registry integrity
yarn server:build       # tsc + ESM import fix
yarn client:build       # esbuild + postcss
```

---

## 8. NEXT OBJECTIVES

1. **Spike follow-up** — scheduled job reads `packet.spikes` and LOW peaks and queues a gentle Memory question the next morning (machine asks first).
2. **Auto-compression cadence** — nightly day-story, Sunday week-story, month-end month-story, written without operator action; `/story` then reads them as chapters.
3. **LOT® device surface** — expose the latest `generated_story` and arcade readout through the public API for the personal LOT computer.
4. **Arcade × Badges** — mint badges at rank transitions (OBSERVER, KEEPER, …) via the existing badge engine.
