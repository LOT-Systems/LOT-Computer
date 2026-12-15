# LOG COMMAND SYSTEM — FIELD MANUAL
## LOT® AI · Passive Journal Interface · `/system` · `/story` · `/arcade`
### Classification: INTERNAL · Revision 2026-12-15 · Authorized S-2

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL FIELD MANUAL                ║
║  LOG (JOURNAL) COMMAND SYSTEM                                    ║
║  Context-based personal narrative engine                         ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. MISSION

The Log is a **passive AI surface**. The operator writes; the machine does not
prompt, interrupt, or ask. Every save is stamped with the environmental context
of the moment (weather, humidity, city, time zone, moon phase, zodiac hour) —
a snapshot of the moment without a photo or sound record.

Slash commands are the **only** way the operator speaks *to* the machine from
inside the Log. Everything else is data.

```
OPERATOR CLICK / ENTRY ──► LogContext stamp ──► Log row (Postgres)
                                                   │
              /story [scope] ──────────────────────┤
                                                   ▼
                     STAGE 1  compressLogs()  (deterministic, on-server)
                                                   │  StoryDigest
                                                   ▼
                     STAGE 2  Quantum-Intent prompt (renderDigestPrompt)
                                                   │
                                                   ▼
                     STAGE 3  AI vendor processor — Together AI
                                                   │   (offline → deterministicStory)
                                                   ▼
                     STAGE 4  generated_story Log row (scope + digest persisted)
                                                   │
                                                   ▼
                     Rendered in Log as 📖 block; appended to entry text
```

---

## 2. COMMAND REGISTRY

Type any command anywhere in a Log entry. Detection is token-bounded
(`/scan` fires, `/scandalous` does not). Triggers fire once per appearance —
editing around an existing command does not re-fire it.

| Command | Aliases / Emoji | Trigger ID | Effect |
|---|---|---|---|
| `/system` | `/commands` | `system-help` | Lists every command (this registry) |
| `/story [day\|week\|month\|year]` | `📖`, `/story today`, `d/w/m/y` | `story-mode`, `story-scope` | Compressed story of the scope window |
| `/arcade` | `/rank`, `/xp`, `🕹️` | `arcade-rank` | Rank, level, XP, streak readout |
| `/prayer` | `🕯️`, `/candle` | `prayer-mode` | Contextual scripture |
| `/scan` | `/ai` | `ai-scan` | System status overview |
| `/qi [query]` | — | `qi-rfi` | Quantum Intelligence request |
| `/assembly` | `/assemble` | `assembly-check` | Self-assembly module status |
| `/phys` | `/cohort-report` | `phys-report` | Physiological cohort report |
| `/qos` | `/os-report` | `qos-report` | Quantum OS state |
| `/fast` | — | `force-fast` | Orthodox fasting calendar |
| `/breathe` | `/breath` | `breathe` | 4-2-6 breathing |
| `/freeze` | `🧊`, `/pause` | `freeze-widgets` | Pause-and-reflect protocol |
| `/silent` | `/quiet` | `silent-mode` | Signal-silence check |
| `/sil` | `/silence-check` | `sil-check` | Silence pattern check |
| `/synth` | `🎹`, `/keyboard` | `toggle-synth` | Keyboard sound |
| `/radio` | `🎧` | `radio-toggle` | Radio |
| `/night` | `🌙` | `night-mode` | Dark theme |
| `/how` | — | `how-checkin` | Opens LOT AI check-in (System tab) |
| — | `❗` `‼️` | `cohort-support` | Cohort support signal |

Source of truth: `src/client/utils/logTriggers.ts` (`RULES`).
Handler: `NoteEditor` trigger effect in `src/client/components/Logs.tsx`.

---

## 3. `/story` — SCOPED COMPRESSION

### 3.1 Scopes

| Scope | Window | Word budget | Max rows read | Vendor tokens |
|---|---|---|---|---|
| `day` | last 24 h | 80–140 | 600 | 512 |
| `week` *(default)* | last 7 d | 100–200 | 600 | 512 |
| `month` | last 30 d | 140–240 | 1500 | 700 |
| `year` | last 365 d | 180–300 | 3000 | 900 |

Unknown arguments (`/story banana`) fall back to `week`.

### 3.2 Client debounce

`/story` fires the moment it is typed, but the operator may still be typing the
scope. The client therefore **schedules** generation 1.2 s out and restarts the
timer on every keystroke while the request is pending. Scope is parsed from the
final text at fire time. If the operator later appends a scope
(`/story` → `/story month`), the `story-scope` trigger fires and regenerates.

### 3.3 Stage 1 — `compressLogs()` (deterministic)

Module: `src/shared/utils/storyCompression.ts` (pure; shared client/server).

Output `StoryDigest`:

| Field | Meaning |
|---|---|
| `totalRecords`, `journalEntries`, `activeDays` | Volume and return-frequency |
| `dominantMoods` | Top 3 `emotional_checkin` states |
| `moodAverage` | Mean valence, −2…+2 |
| `moodTrend` | `rising` / `falling` / `steady` / `unknown` (half-vs-half, Δ > 0.5) |
| `peaks[]` | Latest extreme high (+2) and extreme low (−2) with date, city, note |
| `selfCare` | Last 5 Q/A from `memory_answer`, `self_care_checkin`, `energy_checkin` |
| `excerpts` | Last 6 journal excerpts (machine-appended 📖/🕯️ blocks stripped) |
| `cities`, `tempRangeC`, `humidityAvg`, `moonPhases` | Environmental context (temp stored in **Kelvin**) |
| `generatedStories` | Prior `/story` outputs in window (counted, never re-fed) |

Mood valence table:

```
+2  excited · energized · fulfilled · grateful
+1  hopeful · content · peaceful · calm
−1  uncertain · restless · tired
−2  anxious · overwhelmed · exhausted
```

### 3.4 Stage 2–3 — Vendor

`POST /api/story` body: `{ logText, scope?, quantumState?, userIndex? }`.
Usership-gated (403 otherwise). Rate limit 5/min. Prompt rule added this
revision: **"Draw ONLY from the compressed data — never invent events."**

### 3.5 Stage 4 — Persistence & fallback

On success a `generated_story` Log row is written with `metadata.scope` and
`metadata.digest` — the compressed record becomes training context for the
next loop. On vendor failure the route returns `deterministicStory(digest)`
instead of a static placeholder, so `/story` always returns a real compression.

Response: `{ story, logId, scope, header }`. `header` is the terminal-grid
digest rendered above the story:

```
SCOPE           WEEK
RECORDS         7 · 1 LOG · 2 DAYS
MOOD            EXHAUSTED / TIRED / CALM · RISING
PEAK HIGH       GRATEFUL · 2026-12-15
PEAK LOW        EXHAUSTED · 2026-12-14
CONTEXT         LOS ANGELES · 15…20°C · 70%
```

---

## 4. `/arcade` — GAMIFIED EVOLUTION (SELF-CARE FRAMING)

Module: `src/shared/utils/arcade.ts` (pure).

```
XP = records×1 + activeDays×5 + streakDays×10 + badges×25 + stories×15
Level n threshold = 50·n·(n−1)      L2=100 · L3=300 · L4=600 · L5=1000 …
```

| Levels | Rank |
|---|---|
| 1 | RECRUIT |
| 2 | OBSERVER |
| 3–4 | OPERATOR |
| 5–6 | FIELD AGENT |
| 7–9 | NAVIGATOR |
| 10–14 | ARCHITECT |
| 15–19 | SENTINEL |
| 20+ | ORACLE |

**Doctrine:** XP rewards *returning*, not volume. There are no penalties and
no loss states — a broken streak simply stops compounding. This keeps the
arcade layer a self-care instrument, not a compulsion loop.

Streak = consecutive local calendar days with ≥1 record, ending today or
yesterday.

---

## 5. VERIFICATION

```
yarn test:story        # 28 checks — scope parse, compression, peaks,
                       # Kelvin→°C, fallback, arcade curve, streak, triggers
yarn build             # client + server green
```

---

## 6. FILE MAP

| File | Role |
|---|---|
| `src/shared/utils/storyCompression.ts` | Stage-1 compression, prompt/header render, fallback story |
| `src/shared/utils/arcade.ts` | XP, level, rank, streak, readout |
| `src/client/utils/logTriggers.ts` | `story-scope`, `arcade-rank` triggers |
| `src/client/components/Logs.tsx` | Debounced `/story`, `/arcade` block, digest header, `/system` list |
| `src/client/queries.ts` | `useStoryGeneration` — `scope` in, `scope`/`header` out |
| `src/server/routes/api.ts` | `POST /api/story` — scoped query, digest, fallback |
| `scripts/tests/test-story-compression.ts` | Unit checks |

---

## 7. NEXT OPERATIONS (NOT YET BUILT)

1. **Spike follow-up** — compare current-week digest to trailing 4-week
   baseline; on `moodTrend` flip or new extreme peak, queue a single morning
   question referencing the source entry (machine asks first).
2. **Scheduled compression** — nightly `day`, Sunday `week`, month-end `month`
   digests persisted automatically so `/story` reads cached compressions.
3. **Device delivery** — push the morning question to the LOT® personal
   computer device via the same digest.
4. **Server-side arcade** — persist XP so rank is consistent across devices.
