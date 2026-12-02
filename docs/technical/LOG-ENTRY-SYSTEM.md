<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG ENTRY SYSTEM — FIELD MANUAL

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT® AI · LOG ENTRY SYSTEM · DOCTRINE + OPERATING PROCEDURE    ║
║  Rev. 2026-12-02 · Authorized: S-2                              ║
║  Classification: INTERNAL · ENGINEERING                         ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

- The **Log** is LOT®'s passive AI journal. The operator writes; the machine listens. No prompts, no questions inside the editor.
- Every entry is saved with an **environment context snapshot** (place, weather, humidity, sky / astrology, time zone). No photo, no audio.
- Slash commands typed into any entry invoke the machine on demand:
  - **`/system`** — lists every command (rendered from a single registry, cannot drift).
  - **`/story [d|w|m|y]` + Enter** — the **compressed story** of the operator's day / week / month / year, with high/low peaks, pattern shift and **Arcade** rank.
- If the AI vendor (Together AI) is down, `/story` still returns a **deterministic, data-built story** — never a generic placeholder.

---

## 1. MISSION

Click by click, entry by entry, LOT® builds a context of the operator's life. The Log is the densest source of that context. The Log Entry System's mission:

1. **Capture** — record the entry + its environment meta-data, silently.
2. **Compress** — fold a window of entries into a terse, measurable summary.
3. **Return** — send that compression back as a story, closing the loop so the operator sees their own high and low peaks.

---

## 2. PIPELINE

```
 ┌──────────────┐   ┌────────────────────────┐   ┌───────────────────────┐
 │ LOT USER DATA│──▶│ STORY COMPRESSION       │──▶│ QUANTUM INTENT ENGINE │
 │ Log (note)   │   │ shared/utils/           │   │ state + user index    │
 │ + context    │   │ story-compression.ts    │   │ (client-supplied)     │
 │ mood checkins│   │ window · peaks · arcade │   └──────────┬────────────┘
 └──────────────┘   └────────────────────────┘              │
                                                            ▼
 ┌────────────────────────────┐         ┌──────────────────────────────┐
 │ LOT PERSONALIZED DATA      │◀────────│ AI VENDOR PROCESSOR          │
 │ Log event 'generated_story'│         │ Together AI (aiEngineManager)│
 │ metadata: scope,           │         │ fallback: fallbackStory()    │
 │ compression, arcade        │         └──────────────────────────────┘
 └────────────────────────────┘
```

| Stage | Component | File |
|-------|-----------|------|
| Capture | Log editor (`NoteEditor`) + `getLogContext()` | `src/client/components/Logs.tsx`, `src/server/utils/logs.ts` |
| Detect | Slash-command detector + registry | `src/client/utils/logTriggers.ts` |
| Compress | `compressLogs()`, `computeArcade()` | `src/shared/utils/story-compression.ts` |
| Process | `POST /api/story` → Together AI | `src/server/routes/api.ts` |
| Store | `Log` row, event `generated_story` | `src/server/models` |

---

## 3. COMMAND DOCTRINE

### 3.1 Firing rules

| Rule | Behaviour |
|------|-----------|
| **Instant commands** | `/system`, `/scan`, `/breathe`, … fire the moment the token is complete. |
| **Argument commands** | `/story`, `/qi` fire **only when the line is committed with Enter**. Prevents firing on the bare keyword before the argument is typed. |
| **Delta-only** | A command fires once per appearance. Editing around an existing command never re-fires it (`detectNewTriggers`). |
| **Whole-token** | `/scandalous` does **not** fire `/scan`. |
| **Emoji aliases** | `📖` fires `/story` instantly (default scope `week`). |

### 3.2 Command table (source: `LOG_COMMANDS`)

| Section | Command | Function |
|---------|---------|----------|
| STORY & AI | `/story [d\|w\|m\|y]` | Compressed story of day / week / month / year |
| STORY & AI | `/qi [query]` | Ask the Quantum Intelligence engine |
| STORY & AI | `/prayer` | Contextual scripture for this entry |
| STORY & AI | `/how` | Open LOT AI check-in (System tab) |
| SYSTEM | `/scan` | System status overview |
| SYSTEM | `/assembly` | Self-assembly module status |
| SYSTEM | `/qos` | Quantum OS state analysis |
| SYSTEM | `/phys` | Physiological cohort report |
| SYSTEM | `/system` | This command list |
| SELF-CARE | `/breathe` | 4-2-6 breathing exercise |
| SELF-CARE | `/freeze` | Pause and reflect protocol |
| SELF-CARE | `/silent` | Signal silence check |
| SELF-CARE | `/fast` | Orthodox fasting calendar |
| AMBIENT | `/synth` | Toggle keyboard sound |
| AMBIENT | `/radio` | Toggle radio |
| AMBIENT | `/night` | Dark mode |

**Procedure to add a command:** (1) add a `LogTrigger` union member and a `RULES` row, (2) add a `LOG_COMMANDS` row, (3) handle the trigger in `NoteEditor`'s trigger effect, (4) run `yarn test:log-commands` — the registry-consistency check fails if step 1 or 2 is missed.

### 3.3 `/story` scope aliases

| Input | Scope | Window |
|-------|-------|--------|
| `/story` (bare) or `📖` | week | 7 days |
| `/story d` · `day` · `today` · `daily` | day | 24 h |
| `/story w` · `week` · `weekly` | week | 7 days |
| `/story m` · `month` · `monthly` | month | 30 days |
| `/story y` · `year` · `yearly` · `annual` | year | 365 days |

---

## 4. STORY COMPRESSION SPEC

`compressLogs(logs, scope, now)` — pure function, deterministic, no I/O.

| Field | Derivation |
|-------|-----------|
| `entries`, `words` | Journal rows (`event: 'note'`, non-empty) inside the window |
| `activeDays` | Distinct UTC days with a journal entry or mood check-in |
| `streakDays` | Consecutive active days ending today (or yesterday) |
| `cities` | Top 3 `context.city` by frequency |
| `avgTempC`, `avgHumidity` | Mean of context snapshots (temperature stored in Kelvin) |
| `moonPhases` | Top 2 `context.astroMoonPhase` |
| `dominantHour` | UTC hour with most journal entries |
| `moods` | Histogram of `emotional_checkin.metadata.emotionalState` |
| `high` / `low` | Max / min mood valence (see 4.1) |
| `patternShift` | Second half vs first half mean valence: `>+0.25 rising`, `<−0.25 falling`, else `steady`; needs ≥ 4 check-ins |
| `excerpts` | Last 5 entries, 160 chars each — the only free text sent to the vendor |

### 4.1 Mood valence

| +1.0 … +0.5 | −0.3 … −0.9 |
|-------------|-------------|
| fulfilled 1.0 · grateful 0.9 · excited 0.9 · energized 0.8 · peaceful 0.7 · content 0.6 · hopeful 0.6 · calm 0.5 | uncertain −0.3 · restless −0.4 · tired −0.4 · anxious −0.7 · overwhelmed −0.9 · exhausted −0.9 |

### 4.2 Terminal output (rendered above the story in the 📖 block — real output from the test fixture)

```
SCOPE           WEEK · 2026-11-25 → 2026-12-02
ENTRIES         2 · 8 WORDS · 3 ACTIVE DAYS
STREAK          3D
CONTEXT         LOS ANGELES · 16°C · 45% RH
SKY             WAXING GIBBOUS
PEAK HOUR       18:00 UTC
MOODS           EXHAUSTED×1 ANXIOUS×1 CALM×1
HIGH PEAK       GRATEFUL · 2026-12-02
LOW PEAK        EXHAUSTED · 2026-11-30
PATTERN         RISING
ARCADE          LVL 1 · OBSERVER I · 95 XP (95/100)
```

---

## 5. ARCADE PROGRESSION

LOT is a self-care company; the Arcade rewards **showing up**, not volume. Per-entry word XP is capped.

| Action | XP |
|--------|----|
| Journal entry | +10 |
| Every 20 words in an entry | +1 (max +10 / entry) |
| Context-rich entry (city + weather) | +5 |
| Mood check-in | +5 |
| Active day (any of the above) | +15 |

**Level curve:** cumulative XP to reach level *L* = `50 · (L−1) · L` → L2 100 · L3 300 · L4 600 · L5 1 000 · L10 4 500.

**Ranks** (3 tiers each, I–III): OBSERVER → RECORDER → OPERATOR → NAVIGATOR → CARTOGRAPHER → ARCHIVIST → ARCHITECT → CUSTODIAN → ORACLE → SOVEREIGN (L28+).

The Arcade line complements the Badge Codex (`src/client/utils/badges.ts`) — badges mark moments; Arcade level marks continuity.

---

## 6. API CONTRACT — `POST /api/story`

**Auth:** session user, `Usership` tag required (403 otherwise). **Rate limit:** 5 / min.

Request:
```json
{ "logText": "…", "scope": "week", "quantumState": { "energy": "…" }, "userIndex": { "overall": 72 } }
```
`scope` optional — if absent, parsed from `logText` (`/story m`), default `week`.

Response:
```json
{
  "story": "You …",
  "logId": "uuid | null",
  "scope": "week",
  "compression": ["SCOPE  WEEK · …", "…"],
  "arcade": { "xp": 340, "level": 3, "rank": "OBSERVER III", "xpIntoLevel": 40, "xpForNextLevel": 300 }
}
```

**Data read:** up to 5 000 most recent rows of `note`, `emotional_checkin`, `memory_answer`, `self_care_checkin`, `energy_checkin` for the user (all-time → Arcade; scope window → compression).
**Data written:** one `Log` row, `event: 'generated_story'`, metadata `{ story, scope, compression, arcade, logText, quantumState }`.

---

## 7. FAILURE MODES

| Failure | Effect | Mitigation |
|---------|--------|-----------|
| Together AI error / timeout | No AI prose | `fallbackStory(compression)` — data-built second-person story; compression still shown |
| Empty window | Nothing to compress | Story: "This *scope* is still unwritten…" |
| Non-Usership user | 403 | Message rendered in 📖 block |
| Rate limit | 429 | Client `onError` fallback message |
| User types `/story` without Enter | Nothing fires (by design) | `/system` help states "(Enter)" |

---

## 8. FIX LOG — 2026-12-02

| ID | Severity | Finding | Fix |
|----|----------|---------|-----|
| LES-01 | **HIGH** | `/story` filtered journal entries by events `log_entry` / `journal`, which are never written — Log entries are `note`. Every story was generated with **zero journal input**. | Compression reads `event: 'note'`. |
| LES-02 | MED | `/story` and `/qi` fired on the bare keyword keystroke; arguments typed afterwards were never seen (`/qi` query always empty when typed live). | `commitOnNewline` rule: argument commands fire on Enter. |
| LES-03 | LOW | `/system` help was a hand-maintained string list, separate from the detector. | `LOG_COMMANDS` registry + `renderSystemHelp()` + consistency test. |
| LES-04 | LOW | Vendor failure returned a generic placeholder. | Deterministic `fallbackStory()`. |

---

## 9. VERIFICATION

```
yarn test:log-commands   # 15 checks — detector, registry, scopes, compression, arcade
yarn server:build        # tsc — 0 errors
yarn client:js:build     # esbuild — completed
```

---

## 10. NEXT ACTIONS (not yet built)

1. **Spike follow-up** — scheduled job compares this week's compression to the previous one; on `patternShift: falling` or a new low peak, queue a gentle follow-up question on the operator's next entry / morning question on the LOT® device.
2. **Scheduled compressions** — nightly `day`, Sunday `week`, month-end `month`, 31 Dec `year`, stored as `generated_story` and surfaced as the morning question.
3. **`/xp`** — instant Arcade readout without generating a story.
4. **Local-time buckets** — `dominantHour`/streak are UTC; switch to `context.timeZone`.
