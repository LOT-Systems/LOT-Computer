# LOG COMMAND SYSTEM — FIELD SPECIFICATION

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL SPECIFICATION               ║
║  LOG COMMAND SYSTEM · rev 1 · 2026-12-11                         ║
║  Classification: INTERNAL · Owner: S-2 // VADIK MARMELADOV       ║
║  Ref: SR-20261211-01 · commit 57fff23                            ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. MISSION

The Log is LOT's passive AI surface. The operator writes; the machine never
prompts inside the Log. Every entry is stored with an environment context
snapshot (time, weather, humidity, city, sky/astrology). Slash commands are
the only active channel: the operator *pulls* from the machine, the machine
does not *push* into the journal.

```
OPERATOR ──types──▶ LOG ENTRY (+context snapshot) ──▶ Log row (event 'note')
                        │
                        └─ "/command" detected ──▶ handler ──▶ Block readout
```

Two commands anchor the system:

| COMMAND   | FUNCTION                                                          |
|-----------|-------------------------------------------------------------------|
| `/system` | Index of every available command, grouped by function             |
| `/story`  | Compressed narrative of the operator's own records for a window   |

---

## 1. COMMAND INDEX (rendered by `/system`)

Source of truth: `COMMANDS` in `src/client/utils/logTriggers.ts`.
The help screen is generated from that table — there is no second list.

| GROUP     | USAGE              | FUNCTION                                   |
|-----------|--------------------|--------------------------------------------|
| NARRATIVE | `/story`           | Compressed story of today                  |
| NARRATIVE | `/story week`      | Compress the last 7 days                   |
| NARRATIVE | `/story month`     | Compress the last 30 days                  |
| NARRATIVE | `/story year`      | Compress the last 365 days                 |
| NARRATIVE | `/prayer`          | Contextual scripture                       |
| ENGINE    | `/qi [query]`      | Ask the Quantum Intent Engine              |
| ENGINE    | `/scan`            | System status overview                     |
| ENGINE    | `/qos`             | Quantum OS state analysis                  |
| ENGINE    | `/assembly`        | Self-assembly module status                |
| ENGINE    | `/phys`            | Physiological cohort report                |
| ENGINE    | `/silent`          | Signal silence check                       |
| ENGINE    | `/sil`             | Silence pattern probe                      |
| RITUAL    | `/breathe`         | 4-2-6 breathing exercise                   |
| RITUAL    | `/freeze`          | Pause and reflect protocol                 |
| RITUAL    | `/fast`            | Orthodox fasting calendar                  |
| RITUAL    | `/how`             | Open LOT AI check-in (System tab)          |
| ARCADE    | `/level`           | Arcade rank, XP and next unlock            |
| INTERFACE | `/synth`           | Toggle keyboard sound                      |
| INTERFACE | `/radio`           | Toggle radio                               |
| INTERFACE | `/night`           | Dark mode                                  |
| INTERFACE | `/system`          | This command index                         |

Aliases (detected, not listed): `/commands`→`/system`, `/xp`→`/level`,
`/keyboard`→`/synth`, `/quiet`→`/silent`, `/pause`→`/freeze`, `/ai`→`/scan`.
Emoji triggers: 🎹 🎧 🌙 🕯️ 🧊 📖 ❗.

### 1.1 Drift guard

`auditCommandRegistry()` returns `{ undocumented, orphaned }`:

- **undocumented** — a slash trigger in `RULES` with no `COMMANDS` row
- **orphaned** — a `COMMANDS` row whose trigger no rule can fire

Both must be empty. Enforced by `yarn test:log-commands`. Before rev 1 the
help list was hand-written in `Logs.tsx` and `/sil` had drifted out of it.

### 1.2 Adding a command — procedure

1. Add the trigger to the `LogTrigger` union.
2. Add a `RULES` row (keywords lower-case, no slash).
3. Add a `COMMANDS` row (usage, one-line desc, group).
4. Handle it in the trigger effect in `Logs.tsx` (`NoteEditor`).
5. Body output obeys COCKPIT-RULE: `KEY             VALUE` lines, no prose.
6. Run `yarn test:log-commands`. Must be green.

---

## 2. `/story` — COMPRESSION PIPELINE

### 2.1 Syntax

```
/story            → day   (last 24h)
/story week | w | 7d      → week  (7 days)
/story month | m | 30d    → month (30 days)
/story year | y | 365d    → year  (365 days)
```

Unknown arguments fall back to `day` and are kept as journal text
(`/story weekend plans` → period `day`, text `weekend plans`).
The command and its period token are stripped before the text is sent.

### 2.2 Data path

```
Logs.tsx ── parseStoryPeriod / stripStoryCommand
   │  POST /api/story { logText, period, quantumState, userIndex }
   ▼
api.ts  ── normalizePeriod()  (allow-list: day|week|month|year)
   │  Log.findAll WHERE userId, createdAt ≥ window, event IN (…)
   │          LIMIT PERIOD_ROW_LIMIT[period]   attributes: 5 cols
   ▼
story-compression.ts  (pure — no DB, no network, `now` injected)
   ├─ window filter + chronological sort
   ├─ journal: even-sampled notes, stamped "MM-DD · City 15°C"
   ├─ moods:   valence series  (MOOD_VALENCE × intensity/5)
   ├─ HIGH / LOW peak          (max>0 / min<0, with check-in note)
   ├─ SHIFT                    (2nd-half avg − 1st-half avg, ≥4 points)
   └─ activeDays               (distinct dates with any care signal)
   ▼
renderStoryDataBlock + buildStorySystemPrompt(period)
   ▼
Together AI (aiEngineManager 'together', fallback chain intact)
   ▼
Log row event 'generated_story'
   metadata { story, period, window, peaks, shift, quantumState, … }
   ▼
Response { story, logId, meta } ── client renders 📖 Block:
   WINDOW  WEEK · 12 ENTRIES · 6 ACTIVE DAYS
   HIGH    2026-12-10 GRATEFUL
   LOW     2026-12-05 EXHAUSTED — "deadline"
   SHIFT   RISING +2.4
   <story text>
```

This is the proposed LOT loop in production form:
**LOT user data → Quantum Intent state (client) → story-compression
(deterministic) → AI vendor (Together AI) → LOT personalized record stored.**

### 2.3 Period parameters

| PERIOD | DAYS | NOTES SAMPLED | ROW LIMIT | WORDS    | MAX TOKENS |
|--------|------|---------------|-----------|----------|------------|
| day    | 1    | 10            | 300       | 80–150   | 512        |
| week   | 7    | 14            | 800       | 120–220  | 768        |
| month  | 30   | 20            | 2000      | 160–260  | 768        |
| year   | 365  | 24            | 5000      | 200–320  | 768        |

### 2.4 Mood valence table

| +2                                    | +1                         | −1                          | −2                                |
|---------------------------------------|----------------------------|-----------------------------|-----------------------------------|
| energized · fulfilled · grateful · excited | calm · hopeful · content · peaceful | tired · restless · uncertain | anxious · exhausted · overwhelmed |

Score = valence × (intensity / 5), intensity clamped 1–10; absent intensity = ×1.
SHIFT thresholds: `≥ +0.75` RISING · `≤ −0.75` FALLING · else STEADY.

### 2.5 Prompt doctrine

- Numbers (peaks, shift, counts) are computed in code. The model narrates;
  it does not measure. This is what makes "high and low peaks" trustworthy.
- Model is instructed to use ONLY supplied data, name the peaks, follow the
  shift, mention place/weather only when stamped.
- No diagnosis, no advice lists, one quiet forward-looking closing line.

### 2.6 Defect closed in rev 1

The pre-rev-1 route filtered journal text on `event === 'log_entry' ||
'journal'`. Log entries are persisted as `event: 'note'`. Result: `/story`
never saw a single journal entry — it narrated moods and self-care only.
`JOURNAL_EVENTS = ['note', 'log_entry', 'journal']` fixes it; a test asserts
`note` rows are counted.

---

## 3. `/level` — ARCADE RANK

Gamified evolution, self-care rules. Source: `src/client/utils/arcade.ts`.

### 3.1 XP by badge rarity

| RARITY    | XP    |
|-----------|-------|
| common    | 10    |
| uncommon  | 25    |
| rare      | 60    |
| epic      | 150   |
| legendary | 400   |
| mythic    | 1000  |
| cosmic    | 2500  |

### 3.2 Rank ladder

| CODE | NAME      | XP ≥   |
|------|-----------|--------|
| R0   | SIGNAL    | 0      |
| R1   | OPERATOR  | 50     |
| R2   | NAVIGATOR | 200    |
| R3   | PILOT     | 600    |
| R4   | ARCHITECT | 1500   |
| R5   | SAGE      | 4000   |
| R6   | ORACLE    | 10000  |
| R7   | COSMONAUT | 25000  |

### 3.3 Readout (COCKPIT-RULE)

```
LEVEL:
RANK            R3 PILOT
XP              1070
BAND            ▓▓▓▓▓░░░░░ 52%
NEXT            ARCHITECT IN 430 XP
BADGES          3/843
MIX             MYT 1 · RAR 1 · COM 1
DECAY           NONE — RETURN IS REWARDED
```

### 3.4 Self-care constraints (non-negotiable)

- **No decay.** Absence never costs XP. The Arcade rewards return.
- **Depth over grind.** Rarity weighting means one rare care act outweighs
  many routine ones.
- **No leaderboard.** Rank is private to the operator.

---

## 4. VERIFICATION

```
yarn test:log-commands     21 assertions · registry · parsing · compression · arcade
yarn build                 client esbuild + server tsc · GREEN
npx tsc -p tsconfig.json   104 pre-existing errors · 0 introduced
```

---

## 5. FILE MAP

| FILE                                      | ROLE                                    |
|-------------------------------------------|-----------------------------------------|
| `src/client/utils/logTriggers.ts`         | RULES, COMMANDS, help, period parsing   |
| `src/client/utils/arcade.ts`              | XP, ranks, LEVEL readout                |
| `src/client/components/Logs.tsx`          | Trigger handlers, Blocks (SYSTEM/📖/LEVEL) |
| `src/client/queries.ts`                   | `useStoryGeneration` types (+period, meta) |
| `src/server/utils/story-compression.ts`   | Pure compression engine                 |
| `src/server/routes/api.ts`                | `POST /api/story`                       |
| `scripts/tests/test-log-commands.ts`      | Verification suite                      |

> NOTE: `.gitignore` line `server/` matches `src/server/`. New server files
> must be added with `git add -f` or they silently stay out of the repo
> (see DOCTRINE: GITIGNORE-SERVER).

---

## 6. NEXT ORDERS (not executed this session)

1. **Morning ask** — surface yesterday's `/story` LOW peak as the morning
   Memory question ("The machine asks first").
2. **Spike follow-up** — when SHIFT = FALLING on week window, enqueue a
   single gentle follow-up via the Memory Engine, never inside the Log.
3. **Story chain** — feed the last `generated_story` of the shorter period
   into the longer one (day→week→month→year) for recursive compression.
4. **Server-side rank** — mirror `computeArcadeRank` on the server so the
   rank survives device changes (badges already hydrate from server).
