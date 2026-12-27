# LOG ENTRY SYSTEM — OPERATIONS REFERENCE

```
DOCUMENT   LOT-TM-LOG-01        REVISION   A
DATE       2026-12-27           S-2        VADIK MARMELADOV
STATUS     Tested locally. Not deployed.
SCOPE      Log editor, slash commands, /story, signal shift
```

## 1. Purpose

The Log is a journal with no prompts. The operator writes; the system records the
moment around the entry. Later the machine compresses those records into a story,
and asks one question when something changes.

```
OPERATOR ENTRY + CONTEXT        weather, humidity, city, time zone, moon, zodiac
        |
        v
LOT COMPRESSION                 src/server/utils/story-compression.ts
        |  digest: peaks, moods, sampled entries
        v
AI VENDOR (Together AI first)   if none answers, LOT writes the story from the digest
        |
        v
STORED AS generated_story       shown in the Log as STORY [PERIOD]:
```

The vendor receives the digest and the entry being written. It never receives the
operator's name, email or user id from this route.

## 2. Entry lifecycle

| Step | Behavior |
|---|---|
| Open | Server keeps one empty `note` at the top as the input field |
| Save | 7 s after the last keystroke, or Ctrl/Cmd+Enter, tab switch, or leaving the page |
| Context | Captured once, at the first save |
| Push down | 7 s after the save; a new empty entry opens |
| Delete | Clearing all text deletes the entry |
| Limit | 3,000 characters |
| Access | Only the owner can change an entry. Any other id returns 404 |

## 3. Commands

`/system` prints this list. It is generated from `LOG_COMMANDS` in
`src/client/utils/logTriggers.ts`; a test fails if a typed command is missing.

| Command | Result |
|---|---|
| `/story [day\|week\|month\|year]` | Compressed story. Default: week. `today` = `day` |
| `/system` | All commands |
| `/how` | Opens the LOT AI check-in |
| `/qi [question]` | Answer from the operator's own record |
| `/prayer` | Contextual scripture |
| `/breathe` `/freeze` `/fast` | Breathing, pause protocol, fasting calendar |
| `/scan` `/qos` `/assembly` `/phys` | System, Quantum OS, module and cohort reports |
| `/silent` `/sil` | Signal silence check |
| `/synth` `/radio` `/night` | Keyboard sound, radio, dark mode |

`/story` and `/qi` take an argument, so they run 1.5 s after typing stops.
All others run at once. Opening an old entry never re-runs its command.

## 4. /story

**Endpoint:** `POST /api/story` · Usership only · 5 requests per minute

```
REQUEST   { logText?, period?, quantumState?, userIndex? }
RESPONSE  { story, source, period, from, to, chapter, counts, activeDays,
            dominantMood, high, low, followUp, shift, logId }
```

| Field | Meaning |
|---|---|
| `period` | Rolling window: 1, 7, 30 or 365 days. Unknown values become `week` |
| `source` | `ai`, or `local` when no vendor answered |
| `chapter` | Stories told so far, plus one |
| `high`, `low` | Strongest check-in above and below neutral. `null` if none |
| `followUp` | One question, only when a shift was detected (section 5) |

**Sources read:** `note`, `answer`, `emotional_checkin`, `self_care_complete(d)`,
`plan_set`, `intention`. Background-job output is excluded. At most 2,000 rows are
read, newest first; a year with more rows than that loses its oldest part.

**Machine text is removed first.** Commands, earlier stories and scripture that old
builds appended to notes are stripped, so a story is never built from a story.

**Chapters are the arcade layer.** Each story is the next chapter of one book. There
is no score, streak or penalty for missing a day.

| Condition | Operator sees |
|---|---|
| Nothing logged in the period | Invitation to write one line. Nothing is stored |
| No AI vendor | Local story from the same facts |
| No Usership | "Story generation is available for Usership members." |
| Rate limit or server error | "Story unavailable..." Nothing is written to the journal |

## 5. Signal shift: the machine asks first

`detectShift()` compares the last 3 days with the operator's own previous 18 days.
It returns one shift or none, in this order:

| Shift | Condition |
|---|---|
| `mood-drop` / `mood-rise` | Average moves 1.5+ on a -2..2 scale; 2+ recent and 4+ earlier check-ins |
| `journal-spike` | 80+ words in a day, and 2.5x the usual writing day; 4+ earlier writing days |
| `journal-silence` | No entry for 3 days after writing on 9+ of the 18 days before |

It is used in two places: as `followUp` under a story, and as context for the next
Memory question. The Memory prompt forbids diagnosis, labels and alarm, and
requires an option to pass.

The thresholds are starting values chosen by judgment, not fitted to user data.
This is not a health assessment and does not replace the trauma-informed protocol.

## 6. Weekly story

`weekly-lot-ai-story` runs Sunday 18:00 UTC for operators with 3+ log rows that
week and writes `lot_ai_story`. It uses a template, not a vendor.

## 7. Engineering rules

1. **No `.js` in `import('#server/...')`.** `package.json` "imports" adds it; the
   built server then looks for `.js.js` and fails. TypeScript does not catch this.
2. **New files under `src/server/` need `git add -f`.** `.gitignore` contains
   `server/`, so Git hides them without warning.
3. **Use real event names.** The journal is `note`; Memory is `answer`.
4. **Do not write machine text into a `note`.** Store it as its own event and add
   that event to `displayableEvents`.

## 8. Verification

```
yarn test:log        21 checks; no database, vendor or build needed
yarn build           client and server
```
