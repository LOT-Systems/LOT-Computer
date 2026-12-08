# LOT® LOG — STORY COMPRESSION v2 + LOG ARCADE
## Field Manual · Technical Directive TD-LOG-002
### Classification: INTERNAL · Authorized: S-2 · Issued: 2026-12-08 · Branch: `claude/youthful-ritchie-0mhrtv`

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL DIRECTIVE TD-LOG-002       ║
║  LOG ENTRY SYSTEM · /story COMPRESSION v2 · /arcade             ║
║  December 8, 2026 · Authorized: S-2                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

| # | Item | Status |
|---|------|--------|
| 1 | `/system` lists every Log command (now incl. scoped `/story` and `/arcade`) | **OPERATIONAL** |
| 2 | `/story [day\|week\|month\|year]` returns a **compressed** narrative of the window | **OPERATIONAL** (new) |
| 3 | **Defect fixed:** `/story` v1 never read the user's Log (filtered on `log_entry`/`journal`; journal entries are stored as `note`) | **CLOSED** |
| 4 | Deterministic compression packet: entries, rhythm spike/drop, daypart, moods, themes, environment, **high & low peaks** | **OPERATIONAL** (new) |
| 5 | Deterministic fallback story when Together AI is unavailable (no more dead-end placeholder) | **OPERATIONAL** (new) |
| 6 | `/arcade` · `/xp` — Log Arcade: rank, XP, level bar, streak, daily quests | **OPERATIONAL** (new) |
| 7 | Self-test suite `npm run test:story` | **27 PASS · 0 FAIL** |
| 8 | Server build (`tsc` server) | **GREEN · 0 errors** |
| 9 | Client build + typecheck | **GREEN · 104 pre-existing errors, 0 new** |

---

## 1. MISSION

The Log is the **passive AI UI** of LOT®: the person writes, without prompts or
questions. Every entry is stored with an environment snapshot (weather, humidity,
sky, place, time, moon, zodiac) — a record of the moment without photo or sound.

This directive hardens the two Log commands the mission depends on:

- **`/system`** — the command surface. One keystroke reveals everything the Log can do.
- **`/story`** — the compression loop. The machine reads a window of the Log, surfaces
  the high and low peaks, and returns a story that ends with **one question** — which
  the person answers in their next Log entry. The loop closes, and tightens.

And it adds the **Log Arcade** — the gamified evolution layer — calibrated for a
self-care company: presence over volume, no penalties, no leaderboards.

---

## 2. PIPELINE (DOCTRINE)

```
 LOT USER DATA                  LOT QUANTUM INTENT ENGINE      AI VENDOR            LOT STORE
 ─────────────                  ─────────────────────────      ─────────            ─────────
 Log entries (event 'note')  ┐
 + context meta (°F, %, sky, │→ compressLogs() ─────────┐
   city, moon, zodiac)       │  [deterministic packet]  │
 Emotional check-ins         │                          ├→ Together AI ──→ Log 'generated_story'
 Self-care events            ┘  QIE state + User Index ─┘   (narrative)     metadata.packet
                                (client: getUserState,       │               metadata.scope
                                 getUserIndex)               └─ on failure → fallbackStory(packet)
```

**Rule 1 — The vendor never sees the raw Log.** It receives a bounded packet
(`renderPacketForPrompt`): counts, themes, environment summary, and at most two
quoted peak excerpts (≤220 chars each). This is the compression.

**Rule 2 — Silence costs nothing.** If the window has zero entries, no vendor call
is made; a gentle deterministic note is returned and nothing is persisted.

**Rule 3 — The machine always answers.** Vendor failure returns `fallbackStory(packet)`,
built from the same packet, persisted with `metadata.source = 'fallback'`.

---

## 3. COMMAND REFERENCE (`/system` output)

| Command | Trigger ID | Effect |
|---|---|---|
| `/story` | `story-mode` | Compressed story of the **last 7 days** (default scope) |
| `/story day` (`today`, `d`, `24h`) | `story-mode` | Last 24 h |
| `/story week` (`w`, `7d`) | `story-mode` | Last 7 days |
| `/story month` (`m`, `30d`) | `story-mode` | Last 30 days |
| `/story year` (`y`, `365d`) | `story-mode` | Last 365 days |
| `📖` | `story-mode` | Same as `/story` |
| `/arcade`, `/xp` | `arcade-status` | Log Arcade panel |
| `/system`, `/commands` | `system-help` | Command list |
| *(unchanged)* `/prayer /scan /qi /assembly /phys /qos /fast /breathe /freeze /silent /synth /radio /night /how` | — | See `src/client/utils/logTriggers.ts` |

### 3.1 Scope grace window

Triggers fire the moment the token is typed. For `/story`, the scope word arrives
on the *next* keystrokes, so the client **defers** the fire:

- On detection, a timer of `STORY_SCOPE_GRACE_MS = 1200 ms` is armed.
- Every keystroke while armed re-arms it.
- On expiry, `parseStoryCommand(valueRef.current)` reads the final scope and text.

Unknown arguments are not scopes: `/story about mom` → scope `week`, text `about mom`.

### 3.2 Log rendering

The `📖` block now shows a compression header above the narrative:

```
SCOPE           WEEK · 7D
ENTRIES         4 · 31 WORDS · 4/7 DAYS
RHYTHM          SPIKE (PREV 1)
DAYPART         MORNING
MOOD            ANXIOUS
THEMES          LAUNCH
ENV             10…10°C · CLEAR SKY
MOON            WAXING CRESCENT
PEAKS           ▲ 3  ▼ -3.5
```

The story is still appended to the entry text as `📖 …` (survives remount). On
the next compression, `humanText()` strips everything after `\n\n📖` / `\n\n🕯️`
and all slash commands, so **machine text never feeds back into the human signal**.

---

## 4. COMPRESSION PACKET — FIELD SPEC

Source: `src/shared/utils/storyCompression.ts` → `compressLogs(logs, scope, now, hourOf)`

| Field | Derivation |
|---|---|
| `entries` / `words` / `activeDays` | Non-empty `note` entries in `(now − N days, now]` after `humanText()` |
| `previousEntries` | Same count for the previous window of equal length |
| `rhythmShift` | `spike` if ratio ≥ 1.75 and Δ ≥ 2 · `drop` if ratio ≤ 0.5 and Δ ≥ 2 · `first` if no previous · else `steady` |
| `daypartCounts` / `dominantDaypart` | Local hour (user `timeZone` via `Intl`) → night <5, morning <12, afternoon <18, evening <23 |
| `moods` / `dominantMood` | `emotional_checkin.metadata.emotionalState` tally |
| `themes` | Top 5 words (>3 chars, non-stopword, EN+RU), counted once per entry, recurring ≥2× |
| `avgValence`, `highPeak`, `lowPeak` | Lexical valence in [−5, 5] with negation flip and `!` intensifier; ±0.5 nudge from same-day mood check-ins. High peak requires > 0; low peak requires < 0 |
| `tempRangeC` | Context °F → °C, min/max |
| `dominantSky`, `dominantMoonPhase`, `places` | Mode / distinct of context fields |
| `selfCareActions` | `self_care_checkin`, `energy_checkin`, `memory_answer`, `emotional_checkin`, `breathe`, `self_care_complete` |

**Why lexical, not an LLM, for peaks:** determinism, zero cost, testability, and the
peaks are *evidence* handed to the vendor — the vendor narrates, it does not judge.
The `rhythmShift` field is the first concrete hook for the follow-up doctrine
("the machine can follow up on any entry if it detects a spike or pattern change").

### 4.1 Prompt contract (Together AI)

- Second person, 1–3 paragraphs, word budget by scope: day 80–120 · week 120–180 · month 150–220 · year 180–260.
- Name both peaks honestly, notice rhythm change, tone mirrors average valence, no pep talk.
- **Must end with exactly one question** answerable in the next Log entry (loop closure).
- `max_tokens` 640.

### 4.2 Persistence

`Log { event: 'generated_story', text, context, metadata: { story, scope, source: 'together'|'fallback', packet, logText, quantumState, timestamp } }`

Persisting the full packet makes every story auditable and lets later jobs compress
stories-of-stories (week → month → year) without re-reading raw entries.

---

## 5. LOG ARCADE — DOCTRINE & RULES

Self-care tech, arcade grammar. The Arcade rewards **showing up**, never grinding.

| Rule | Value | Rationale |
|---|---|---|
| Base XP per entry | 10 | Presence |
| Context bonus | +2 | Entry carried a live environment snapshot (temperature or city) |
| Depth bonus | +5 | Entry ≥ 40 words — depth over volume |
| **Daily cap** | **60** | Anti-grind: 50 one-word entries = 60 XP, same as 4 honest ones |
| Streak bonus | +5 × (run − 1), max +35/day | Continuity, capped at 7 days |
| Missed day | Streak resets to 0 · **XP never lost** | No punishment in self-care |
| Level curve | Level *n* at 50·n·(n+1) XP (100, 300, 600, 1000 …) | Quadratic, slows gracefully |
| Ranks | SEED · SPROUT · ROOT · STEM · LEAF · BUD · BLOOM · GROVE · CANOPY · FOREST | Growth stages — nobody is "behind" |

**Daily quests:** write one entry · write one 40+ word entry · log with live context ·
hold a 3-day streak.

**No stored XP.** `POST /api/log-arcade` recomputes from the Log every call
(`computeArcade`). Nothing to drift, nothing to tamper with, deleting an entry
honestly removes its XP. Day boundaries are UTC (documented limitation, §8).

Panel:

```
RANK            ROOT · LV 2
XP              418
NEXT            ████████░░░░░░░░░░░░ 118/300
STREAK          4D (LONGEST 9D)
ENTRIES         61 ON 37 DAYS

DAILY QUESTS
[x] Write one entry today
[ ] Write one entry of 40+ words
[x] Log with live context (weather/place)
[x] Hold a 3-day streak
```

---

## 6. API SURFACE

| Method | Path | Body | Response | Rate limit |
|---|---|---|---|---|
| POST | `/api/story` | `{ logText, scope?, quantumState?, userIndex? }` | `{ story, logId, scope, header[] }` | 5/min |
| POST | `/api/log-arcade` | `{}` | `{ arcade, lines[] }` | 20/min |

`scope` in the body overrides the one parsed from `logText`. `/api/story` remains
Usership-gated (403 otherwise); `/api/log-arcade` is open to all signed-in users.
Logs fetched for `/story` are bounded to `2 × window` and 5 000 rows.

---

## 7. FILE MANIFEST

| File | Change |
|---|---|
| `src/shared/utils/storyCompression.ts` | **NEW** — pure compression + arcade engine |
| `src/server/routes/api.ts` | `/story` rewritten (v2), `/log-arcade` added, `localHourFn` tz helper |
| `src/client/components/Logs.tsx` | Deferred scoped `/story`, compression header, `ARCADE:` block, `/system` help updated |
| `src/client/utils/logTriggers.ts` | `arcade-status` trigger (`/arcade`, `/xp`) |
| `src/client/queries.ts` | `useStoryGeneration` scope/header types, `useLogArcade` |
| `scripts/tests/test-story-compression.ts` | **NEW** — 27 deterministic assertions |
| `package.json` | `test:story` script |

---

## 8. KNOWN LIMITATIONS / NEXT OPERATIONS

1. **Arcade day boundary is UTC.** A late-evening entry in the Americas can land on
   the next UTC day. Next: pass `localHourFn`-style tz day keys into `computeArcade`.
2. **Valence lexicon is small (EN + minimal RU).** Next: extend, or swap in a
   per-user calibrated baseline (z-score against the person's own history).
3. **Follow-up engine.** `rhythmShift` and peaks are computed on demand only.
   Next: scheduled job that runs `compressLogs(…,'week')` nightly and, on `spike`/`drop`
   or a new low peak below the user's baseline, queues a morning question
   ("the machine asks first") on the System tab / LOT device.
4. **Stories of stories.** Monthly/yearly scopes currently read raw entries; with
   `metadata.packet` now persisted, a cheaper hierarchical compression is possible.
5. **Arcade ↔ Badges.** Ranks are not yet mirrored into the Badge Codex.

---

## 9. VERIFICATION LOG

```
npm run build                       → client OK · server tsc OK · ESM fix OK
tsc -p tsconfig.server.json         → 0 errors (baseline 0)
tsc -p tsconfig.json (client)       → 104 errors (baseline 104) · 0 introduced
npm run test:story                  → 27 PASS · 0 FAIL
```

Not verified in this session: live Together AI completion (no vendor key in the
build container) and in-browser interaction with the grace timer.

```
END OF DIRECTIVE TD-LOG-002 · S-2
```
