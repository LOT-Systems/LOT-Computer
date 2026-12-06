<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® LOG COMMAND SYSTEM & STORY COMPRESSION ENGINE

## Classification: RESTRICTED // S-2 EYES

| Field | Value |
|---|---|
| Document | LOT-TM-LOG-CMD-001 |
| Revision | 1.0 |
| Date | 06 December 2026 |
| Authority | S-2 // Vadik Marmeladov |
| Status | OPERATIONAL — green build, 16/16 tests |
| Scope | Log (Journal) entry system · `/system` · `/story [horizon]` · `/qi` · Arcade progression |
| Source of truth | `src/client/utils/logTriggers.ts` · `src/server/utils/story-compression.ts` · `POST /api/story` |

---

## 0. BLUF (Bottom Line Up Front)

1. **`/story` now produces a compressed story of a time horizon.** `/story`, `/story week`, `/story month`, `/story year` (aliases `d w m y`). The raw history never leaves the server: a deterministic **Compression Packet** (counts, environment context, high/low peaks, pattern shifts, follow-up candidates, Arcade state) is the only payload sent to the AI vendor.
2. **Critical defect fixed.** The previous `/story` filtered journal entries by `event IN ('log_entry','journal')`. Log entries are stored as `event = 'note'`. **The story engine had never read a single journal entry.** It now reads them.
3. **`/system` is generated from a single registry** (`SYSTEM_COMMANDS`). The help screen can no longer drift from the implementation.
4. **Argument commands commit on Enter.** `/story week` and `/qi <query>` previously fired on the first keystroke after the command word, which locked `/story` to the default and sent `/qi` with an empty query (the query was then silently dropped). They now fire when the operator presses ↵.
5. **Story re-fire loop closed.** The appended output (`📖 …`, `🕯️ …`) contained the trigger emoji and could re-trigger the generator (bounded only by the 5/min rate limit). The trigger scanner now marks appended output as already scanned.
6. **Vendor failure is no longer a dead end.** If Together AI fails or returns nothing, a deterministic story is rendered from the packet. Empty history is answered honestly without calling the vendor.

---

## 1. Doctrine

The Log is a **passive AI surface**. The operator writes; the machine does not prompt, interrupt or question inside the Journal. Every entry is stored with its context metadata (weather, temperature, humidity, sky, city, timezone, moon phase, zodiac — see `LogContext` in `src/shared/types`). Every widget click elsewhere on the site writes a context snapshot of the moment, without photo or sound.

The machine speaks in three narrow channels only:

| Channel | Trigger | Initiator |
|---|---|---|
| Morning question (site widget / LOT® device) | Schedule + Memory Engine | Machine asks first |
| Slash command in the Log (`/story`, `/qi`, …) | Operator types a command | Operator |
| Follow-up on an entry | Spike or pattern change detected | Machine (queued, not inline) |

`/story` is the operator-pulled half of the compression loop: the machine returns the compressed narrative of the operator's own data, surfacing the high and low peaks, so the next entry is sharper and the next compression is denser.

---

## 2. Pipeline

```
 ┌──────────────────────────┐
 │ LOT USER DATA            │  notes (journal), emotional_checkin, answer,
 │ Log rows + context meta  │  self_care_*, every widget click (snapshot)
 └────────────┬─────────────┘
              │  window + equal-length baseline window (≤ 8000 rows)
              ▼
 ┌──────────────────────────┐
 │ LOT QUANTUM INTENT ENGINE│  story-compression.ts  (PURE, deterministic)
 │ — compression stage —    │  classify → aggregate → peaks → shifts →
 │                          │  follow-ups → arcade → packet
 └────────────┬─────────────┘
              │  packet only (~0.5–2 KB), + client QIE state / user index
              ▼
 ┌──────────────────────────┐
 │ AI VENDOR PROCESSOR      │  Together AI (aiEngineManager 'together')
 │ narrative compression    │  320 tok (day) · 640 tok (week/month/year)
 └────────────┬─────────────┘
              │  on failure / empty → renderFallbackStory(packet)
              ▼
 ┌──────────────────────────┐
 │ LOT PERSONALIZED DATA    │  Log(event='generated_story')
 │ STORED                   │  metadata: { story, horizon, source, packet, … }
 └──────────────────────────┘
```

---

## 3. Command Registry (`/system`)

Single source of truth: `SYSTEM_COMMANDS` in `src/client/utils/logTriggers.ts`. `renderSystemHelp()` produces the screen; `Logs.tsx` renders any line with a 2+ space gap as a command row and every other non-empty line as a section label.

| Group | Command | Fires | Emoji |
|---|---|---|---|
| STORY | `/story [day\|week\|month\|year]` | ↵ | 📖 (instant, day) |
| STORY | `/prayer` | instant | 🕯️ |
| INTELLIGENCE | `/qi <query>` | ↵ | — |
| INTELLIGENCE | `/scan` · `/qos` · `/phys` · `/assembly` · `/how` | instant | — |
| SELF-CARE | `/breathe` · `/freeze` · `/silent` · `/fast` | instant | 🧊 (freeze) |
| ENVIRONMENT | `/radio` · `/synth` · `/night` | instant | 🎧 · 🎹 · 🌙 |
| SYSTEM | `/system` | instant | — |

**Adding a command:** (1) add the trigger to `LogTrigger` and `RULES` (instant) or to `parseCommittedCommands` (argument command); (2) add one row to `SYSTEM_COMMANDS`; (3) handle it in the trigger effect in `Logs.tsx`; (4) add a test case to `scripts/tests/test-log-commands.ts`.

### 3.1 Firing rules

| Class | Detector | Rule |
|---|---|---|
| Instant | `detectNewTriggers(text, prev)` | `/word` as a whole token, or the emoji, newly present vs previous text |
| Committed (argument) | `detectNewCommittedCommands(text, prev)` | A line `/story …` or `/qi …` **followed by a newline**; multiset diff by command + argument, so editing elsewhere or appending output never re-fires |

Committed regex: `(^|\n)[ \t]*\/(story|qi)\b([^\n]*)\n`. `/qi` requires ≥ 2 characters of query.

---

## 4. Compression Packet (v1)

Built by `buildCompressionPacket(logs, horizon, now, { priorXp })`.

### 4.1 Horizons

| Horizon | Aliases | Window (rolling) | Baseline | Story length |
|---|---|---|---|---|
| day | `d` `today` | 24 h | previous 24 h | 60–110 words |
| week | `w` | 7 d | previous 7 d | 110–170 words |
| month | `m` | 30 d | previous 30 d | 150–220 words |
| year | `y` | 365 d | previous 365 d | 180–260 words |

### 4.2 Stream classification

| Event(s) | Stream | XP |
|---|---|---|
| `note` (non-empty) | journal | 10 |
| `answer` | answer | 8 |
| `self_care_complete`, `self_care_completed`, `self_care` | selfcare | 6 |
| `emotional_checkin` | mood | 5 |
| `self_care_skip` | skip | 1 |
| any other operator event (clicks) | snapshot | 1 |
| `generated_story`, `prayer_scripture`, `assembly_directive`, `qi_rfi`, `system_feedback`, `badge_unlock`, `settings_change`, `system_snapshot`, `quantum_intent_signal`, `lot_ai_story` | **excluded** (machine output) | 0 |

Journal text is cleaned before analysis: slash-commands and machine-appended lines (`📖`, `🕯️`) are removed so the machine never reads its own output as the operator's voice.

### 4.3 Fields

| Field | Meaning |
|---|---|
| `counts` | Records per stream + total within the window |
| `activeDays / windowDays` | Distinct UTC days with any record |
| `context` | Top 3 cities, temperature min/max °C (Kelvin auto-converted), mean humidity, top sky descriptions, moon phases, dominant sun sign |
| `moods` | Top 3 moods + mean valence |
| `journal` | Mean lexicon valence, up to 6–8 recent excerpts (≤160 chars), top 5 themes |
| `peaks.high / peaks.low` | Day with highest / lowest mean valence, with representative line, city, sky. High requires > 0, low requires < 0; a single day is never both (except day horizon) |
| `shifts` | Pattern changes vs baseline (see 4.4) |
| `followUps` | Up to 3 entries the machine may ask about later: valence ≤ −0.5 or ≥ 400 chars |
| `arcade` | See §5 |
| `compression` | Raw chars in window vs packet chars → ratio |

### 4.4 Spike / pattern-change detection

Streams checked: `all`, `journal`, `mood`, `selfcare`. Minimum volume: `max(current, baseline) ≥ 3`.

| Condition | Result |
|---|---|
| baseline = 0, current ≥ 3 | spike — "appeared after a silent previous {horizon}" |
| current ≥ 2 × baseline | spike — "×ratio" |
| current ≤ 0.5 × baseline | drop — "% below" |
| \|valence_now − valence_base\| ≥ 0.5 | valence spike/drop — "emotional tone moved up/down" |

### 4.5 Valence model

Transparent and auditable by design. Mood valence: fixed table of 31 states in [−1, 1]. Text valence: `(pos − neg) / (pos + neg)` over a 24-word positive and 28-word negative prefix lexicon; 0 when no signal words. Self-care completion contributes +0.3 to its day. **This is a signal for narrative emphasis, not a clinical measure.** The vendor prompt forbids diagnosis and medical advice.

---

## 5. Arcade — Self-Care Progression

LOT is a self-care company; the Arcade layer rewards attention, not volume.

| Rule | Value |
|---|---|
| Level | `floor(sqrt(totalXp / 25)) + 1` |
| XP for level L | `25 × (L − 1)²` |
| Lifetime XP | `xpFromEventCounts(GROUP BY event before window)` + window XP |
| Journal streak | Consecutive UTC days with a journal entry; survives if today is not yet written |

| Level ≥ | Rank |
|---|---|
| 1 | OBSERVER |
| 3 | WITNESS |
| 5 | NAVIGATOR |
| 8 | ARCHIVIST |
| 12 | CARTOGRAPHER |
| 17 | NARRATOR |
| 23 | ORACLE |
| 30 | CHRONICLER |

Constraints (doctrine): no loss mechanics, no streak shaming, skipping self-care earns 1 XP (honesty is signal), machine output earns nothing. The Arcade state is shown as one header line and one prompt line; it never dominates the story.

---

## 6. API Contract

`POST /api/story` — authenticated, Usership tag required, rate limit 5/min.

Request:
```json
{ "logText": "slept badly\n/story week\n", "horizon": "week",
  "quantumState": { "energy": "low", "clarity": "medium", "alignment": "high" },
  "userIndex": { "overall": 62, "trend": "up" } }
```
`horizon` optional — if absent it is parsed from `logText`; default `day`.

Response:
```json
{ "story": "…", "logId": "uuid|null", "horizon": "week",
  "header": ["HORIZON         LAST 7 DAYS", "RECORDS         41 · 9 LOG · 6 MOOD · 4 CARE", "…"],
  "source": "together|fallback", "packet": { "version": 1, "…": "…" } }
```

403 for non-Usership returns the same shape with `packet: null`.

---

## 7. UI Behaviour (Log)

| Step | Behaviour |
|---|---|
| Operator types `/story month` ↵ | Block `📖` appears: `COMPRESSING...` |
| Response | Terminal-Grid header (horizon, records, active days, peaks, shift, arcade, compression ratio) at 40% opacity, then the story at 60% |
| Persistence | Story appended to the entry as `📖 [MONTH] …` (day omits the tag) and saved; separately stored as `generated_story` with the packet |
| Re-fire guard | `lastTriggerScanRef` set to the appended text before `setValue` |

---

## 8. Verification

```
npx tsx scripts/tests/test-log-commands.ts      # or: yarn test:log-commands
yarn build                                      # client + server, green
```

| Suite | Cases | Result |
|---|---|---|
| Story compression | horizon parsing · classification · valence · cleaning · empty packet · week packet (counts/context/peaks/follow-ups/arcade/prompt exclusion) · spike detection · arcade curve | 8/8 PASS |
| Log command system | `/system` instant · `/story` not on keystroke · `/story` commits with horizon · appended output no re-fire · `/qi` commits with query · consecutive commits · 📖 instant · registry completeness | 8/8 PASS |

Type check: server `tsc` 0 errors; client error count unchanged (104 pre-existing, none in changed lines).

---

## 9. Known Limits / Next Actions

| # | Item | Owner |
|---|---|---|
| 1 | Day buckets are UTC; switch to operator `timeZone` from context | QIE |
| 2 | `followUps` are computed and stored in the packet but not yet delivered; wire into the morning question queue (Memory Engine follow-up mode) | Memory Engine |
| 3 | Lexicon valence is English-only | QIE |
| 4 | Year horizon caps at 8000 rows across two years; for heavy operators, pre-aggregate monthly packets and compress packets-of-packets | Infra |
| 5 | Surface Arcade rank on the Profile widget from the same `levelForXp` curve | Client |

---

## 10. Files

| File | Change |
|---|---|
| `src/server/utils/story-compression.ts` | NEW — pure compression engine, renderers, arcade, prompt |
| `src/server/routes/api.ts` | `POST /story` rebuilt on the packet pipeline; journal event bug fixed; fallback story |
| `src/client/utils/logTriggers.ts` | Committed-command detector; `SYSTEM_COMMANDS` registry; `renderSystemHelp()` |
| `src/client/components/Logs.tsx` | Horizon routing, header render, `/qi` on ↵, re-fire guards, registry-driven `/system` |
| `src/client/queries.ts` | `useStoryGeneration` types: `horizon`, `header`, `source`, `packet` |
| `scripts/tests/test-log-commands.ts` | NEW — 16 cases |
| `package.json` | `test:log-commands` script |

*END OF DOCUMENT — LOT-TM-LOG-CMD-001*
