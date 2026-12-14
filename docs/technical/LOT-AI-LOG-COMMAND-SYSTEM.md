<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® AI — LOG COMMAND SYSTEM · FIELD MANUAL

```
CLASSIFICATION   INTERNAL · ENGINEERING
DOCUMENT         LOT-FM-LOG-CMD-001
REVISION         1.0 · 2026-12-14
AUTHORITY        S-2
SUBSYSTEM        Log (Journal) · Story · Peaks · Arcade
STATUS           GREEN — BUILD PASS · 47/47 VERIFICATION CHECKS
```

---

## 0. MISSION

The Log is a **passive AI surface**. The operator writes; the machine listens.
No prompts, no questions inside the Log. Each entry is stored with its
environment snapshot (weather, humidity, city, time zone, moon phase, zodiac
hour, rokuyo). Over time the machine **compresses** this stream into a story of
the day / week / month / year and hands it back — closing the loop so the next
entry is more honest than the last.

Slash commands are the operator's only explicit controls inside the Log.

---

## 1. SYSTEM ARCHITECTURE

```
 ┌──────────────┐   click / entry    ┌───────────────────────┐
 │  LOT USER    │ ─────────────────▶ │  Log row (Postgres)   │
 │  Log + widgets│  + context snapshot│  event · text · meta  │
 └──────────────┘                    │  context · createdAt  │
                                     └──────────┬────────────┘
                                                │  scope window (day/week/month/year)
                                                ▼
                                ┌──────────────────────────────┐
                                │  LOG COMPRESSION ENGINE (LCE)│  src/shared/utils/log-compression.ts
                                │  · daily series (zero-filled)│  pure · no I/O · deterministic
                                │  · peaks (z-score ≥ 1.5)     │
                                │  · pattern shifts (⅔ vs ⅓)   │
                                │  · moods · env · streak      │
                                │  · sampled excerpts          │
                                └───────┬───────────────┬──────┘
                                        │ digest        │ digest (numbers only)
                                        ▼               ▼
                     ┌──────────────────────────┐   ┌────────────────────┐
                     │ QUANTUM INTENT ENGINE    │   │ /peaks · /rank      │
                     │ client state (energy,    │   │ GET /api/story/     │
                     │ clarity, alignment, idx) │   │      digest         │
                     └───────────┬──────────────┘   └────────────────────┘
                                 ▼
                     ┌──────────────────────────┐
                     │ AI VENDOR · Together AI  │  aiEngineManager.getEngine('together')
                     └───────────┬──────────────┘
                                 ▼
                     ┌──────────────────────────┐
                     │ Log row event=           │  metadata.scope · metadata.digest
                     │   generated_story        │  (peaks, shifts, streak, counts)
                     └──────────────────────────┘
```

**Doctrine:** the AI vendor receives the **digest**, never the raw archive.
Excerpts are sampled (5 / 7 / 10 / 10 per scope), truncated to 180 chars, and
stripped of slash commands and command emojis.

---

## 2. COMMAND REGISTRY

Single source of truth: `SYSTEM_COMMANDS` in `src/client/utils/logTriggers.ts`.
Typing `/system` (or `/commands`) in any Log entry renders this list.

| Command | Aliases | Surface | Backend | AI? |
|---|---|---|---|---|
| `/story [scope]` | 📖 | `📖 SCOPE` block, appended to entry | `POST /api/story` | Yes (Usership) |
| `/peaks [scope]` | `/peak` | `PEAKS:` block | `GET /api/story/digest` | No |
| `/rank` | `/level`, `/xp` | `ARCADE:` block | `GET /api/story/digest` | No |
| `/prayer` | 🕯️ `/candle` | scripture block | `POST /api/prayer` | Yes |
| `/scan` | `/ai` | scan block | client | No |
| `/qi [query]` | — | QI block | `POST /api/qi` | Yes |
| `/assembly` | `/assemble` | ASM block | assembly API | Yes |
| `/phys` | `/cohort-report` | PHYS block | client | No |
| `/qos` | `/os-report` | QOS block | client | No |
| `/fast` | — | FAST block | client | No |
| `/breathe` | `/breath` | breathing pacer | client | No |
| `/freeze` | 🧊 `/pause` | FREEZE block | client | No |
| `/silent` | `/quiet` | SIGNAL block | client | No |
| `/synth` | 🎹 `/keyboard` | toggles key sound | client | No |
| `/radio` | 🎧 | toggles radio | client | No |
| `/night` | 🌙 | dark theme | client | No |
| `/how` | — | navigates to System tab | client | No |
| `/system` | `/commands` | help screen | client | No |

### 2.1 Scope argument

| Input | Resolves to | Window | Story word budget | Max tokens |
|---|---|---|---|---|
| `day` `d` `today` `1d` | `day` | 24 h | 120 | 512 |
| *(none)* `week` `w` `7d` | `week` | 7 d | 180 | 512 |
| `month` `m` `30d` | `month` | 30 d | 240 | 720 |
| `year` `y` `365d` | `year` | 365 d | 320 | 900 |

Unknown arguments fall back to `week`.

### 2.2 Grace window

Triggers fire the instant `/story` is typed — before the operator can add
` month`. Scoped commands (`/story`, `/peaks`) therefore wait
`SCOPE_ARG_GRACE_MS = 1500` and read the **current** editor value
(`valueRef.current`) before parsing scope. Trigger de-duplication
(`detectNewTriggers`) guarantees a single fire per entry.

---

## 3. LOG COMPRESSION ENGINE (LCE)

File: `src/shared/utils/log-compression.ts` — shared by server and client.

### 3.1 Event classes

| Class | Events | Counts as |
|---|---|---|
| JOURNAL | `note`, `log_entry`, `journal` | entry (only if text remains after `stripCommands`) |
| CHECK-IN | `emotional_checkin`, `energy_checkin`, `self_care_checkin`, `memory_answer`, `answer`, `self_care_complete(d)`, `intention`, `plan_set`, `goal_set`, `goal_complete` | check-in |
| MOOD | any event with `metadata.emotionalState` | valence sample |

### 3.2 Mood valence (−2 … +2)

```
+2  energized · excited · fulfilled · grateful
+1  hopeful · peaceful · content · calm
−1  uncertain · restless · tired
−2  anxious · overwhelmed · exhausted
```

### 3.3 Peak detection

1. Build zero-filled daily series over the window.
2. **Volume** = entries + check-ins per day. **Mood** = mean valence per day.
3. Peak when `|z| ≥ 1.5` (requires ≥ 4 points with non-zero variance).
4. Thin mood data (< 4 points): surface absolute extremes if `≥ +1.5` / `≤ −1.5`.
5. Return top 6 by `|z|`.

### 3.4 Pattern shift

Split the window: earlier ⅔ vs latest ⅓ (requires ≥ 6 days).

- **Volume shift:** relative change ≥ 50 % **and** absolute change ≥ 0.5/day.
- **Mood shift:** mean valence change ≥ 0.75, each side ≥ 2 samples.

This is the hook for the follow-up doctrine: *the machine may follow up when it
detects a spike or a pattern change.* Shifts are persisted in
`generated_story.metadata.digest.shifts` for downstream jobs.

### 3.5 Streak

Consecutive calendar days (UTC) with ≥ 1 non-empty journal entry, ending today
— or yesterday if today has not been written yet (grace).

---

## 4. ARCADE — GAMIFIED EVOLUTION

LOT is a self-care company. The Arcade rewards **showing up for yourself**,
never volume. Caps make spam strictly worse than consistency.

### 4.1 XP rules

| Action | XP | Daily cap |
|---|---|---|
| Journal entry | 10 | 5 entries |
| Check-in / widget answer | 5 | 6 |
| Generated story | 15 | 1 |
| Streak bonus | 5 × streak days | 30 days |

Verified: 100 entries in one day = **55 XP**; one calm month of daily entries
and check-ins outranks it.

### 4.2 Level curve

`xpForLevel(L) = 50 · (L − 1) · L` → L2 = 100, L3 = 300, L4 = 600, L5 = 1000 …

### 4.3 Titles

```
L1  Observer            L7  Rhythm Holder
L2  Recorder            L8  Narrative Pilot
L3  Field Writer        L9  Inner Cartographer
L4  Pattern Keeper      L10 Archivist of Self
L5  Signal Reader       L11+ LOT Operator
L6  Context Weaver
```

### 4.4 Output

```
LEVEL           4 · PATTERN KEEPER
XP              742
NEXT            ██████░░░░░░░░░░░░░░ 142/400
STREAK          12 DAYS
UNLOCKS         SIGNAL READER
```

---

## 5. API CONTRACT

### `GET /api/story/digest?scope=week`

Auth: session. Rate limit 20/min. Returns `{ digest, rank }`; `digest.excerpts`
is always `[]` (numbers only leave the server on this route).

### `POST /api/story`

```json
{ "logText": "slow day /story month", "scope": "month",
  "quantumState": { "energy": "low", "clarity": "mid", "alignment": "high" },
  "userIndex": { "overall": 61, "trend": "up" } }
```

Auth: session + `usership` tag (403 otherwise). Rate limit 5/min.
`scope` in body wins; otherwise parsed from `logText`.
Response: `{ story, logId, scope }`. Persists `event = generated_story` with
`metadata.scope` and `metadata.digest` (counts, streak, valence, peaks, shifts).

---

## 6. CHANGES IN THIS SORTIE (2026-12-14)

| # | Type | Change |
|---|---|---|
| 1 | **BUG** | `/story` read only `log_entry`/`journal` events — Log notes are stored as `event = 'note'`, so the operator's own journal was **never** in the story prompt. Fixed via LCE `JOURNAL_EVENTS`. |
| 2 | **PRIVACY** | Story route logged user email + 80 chars of entry text to stdout. Now logs `user id`, scope and counts only. |
| 3 | FEAT | `/story day|week|month|year` — scoped compression with per-scope word/token budgets. |
| 4 | FEAT | `/peaks [scope]` — high/low peaks and pattern shifts, no AI call. |
| 5 | FEAT | `/rank` `/level` `/xp` — Arcade rank with capped XP. |
| 6 | FEAT | `GET /api/story/digest`. |
| 7 | REFACTOR | `/system` list generated from `SYSTEM_COMMANDS` registry. |
| 8 | QA | `scripts/check-log-commands.ts` — 47 checks; registry ↔ trigger parity enforced. |
| 9 | UX | 1.5 s grace window so scope arguments are read. |

### Files

```
NEW  src/shared/utils/log-compression.ts
NEW  scripts/check-log-commands.ts
NEW  docs/technical/LOT-AI-LOG-COMMAND-SYSTEM.md
MOD  src/server/routes/api.ts          (story route, digest route)
MOD  src/client/utils/logTriggers.ts   (peaks/rank triggers, SYSTEM_COMMANDS)
MOD  src/client/components/Logs.tsx    (handlers, render blocks, grace window)
MOD  src/client/queries.ts             (scope param, fetchStoryDigest)
```

---

## 7. VERIFICATION PROTOCOL

```
npx tsx scripts/check-log-commands.ts   → GREEN — 47/47
yarn build                              → EXIT 0 (client + server)
npx tsc --noEmit -p tsconfig.json       → 128 errors, all pre-existing (baseline 128, Δ 0)
node -e "import('#shared/utils/log-compression')"  → resolves from dist
```

Not verified this sortie: live Together AI completion (no credentials in the
build container) and in-browser render of the new blocks.

---

## 8. KNOWN LIMITS · NEXT SORTIES

1. **Time-of-day** uses server clock (UTC). Next: bucket by `context.timeZone`.
2. **Proactive follow-up**: a scheduled job should read `metadata.digest.shifts`
   from the latest `generated_story` and queue a morning question on the
   System tab / LOT® device when a mood-down shift persists 2 cycles.
3. **Auto-compression**: nightly `day`, Sunday `week`, 1st-of-month `month`
   stories, delivered as the next morning's prompt.
4. **Arcade surface**: render rank in `EvolutionWidget` and tie level-ups to
   the badge codex (`badge_unlock`).
5. Persist `/peaks` outputs as `peaks_scan` events for longitudinal analysis.

---

```
END OF DOCUMENT · LOT-FM-LOG-CMD-001 · S-2
```
