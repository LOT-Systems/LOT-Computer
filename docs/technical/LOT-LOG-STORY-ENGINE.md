# LOT® LOG — COMMAND AND STORY ENGINE

```
================================================================================
LOT SYSTEMS / TECHNICAL SPECIFICATION
DOCUMENT: LOT-LOG-STORY-ENGINE
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-28
STATUS:   BUILT AND TESTED LOCALLY. NOT DEPLOYED.
================================================================================
```

## 1. Purpose

The Log is a journal with no prompts. The operator writes, and each entry is
stored with its environment. `/story` compresses those records into a short
narrative and returns one question. `/system` lists every command.

## 2. Operator commands

| Command | Result |
|---|---|
| `/system` | Lists every Log command and its aliases |
| `/story` or `/story week` | Story of the last 7 days |
| `/story day` | Last 24 hours |
| `/story month` | Last 30 days |
| `/story year` | Last 365 days |
| `/qi [question]` | Question to the Quantum Intelligence engine |

- Windows are rolling, so a story asked for on a Monday still has a full week.
- `/story` runs 1.2 s after typing stops. `/qi` runs after 2.5 s.
- Changing the period runs the command again. Opening an old entry does not.
- Any other word after `/story` is treated as journal text. The period is a week.

## 3. Data flow

```
Log entries, moods, answers, plans, intentions, self-care   (with environment)
        |
        v
compressLogs()        counts, timeline, high point, low point, question
        |
        v
buildStoryPrompt()    under 8,000 characters, even for 3,000 entries in a year
        |
        v
Together AI           writes the prose (other vendors are the fallback)
        |             if none answers: composeLocalStory()
        v
generated_story       stored as its own Log record, shown as STORY:
        |
        v
next /story of the same period continues from this chapter
```

The live QIE state (energy, clarity, alignment, user index) is sent with the
request and added to the prompt.

**The vendor writes prose only.** Peaks, counts and the question are computed
from records by LOT code.

## 4. Compression rules

| Item | Rule |
|---|---|
| Sources | `note`, `journal`, `emotional_checkin`, `answer`, `plan_set`, `intention`, `self_care_complete(d)`. Background job output is excluded. |
| High and low point | Average mood value per local day (per check-in for `day`). Shown only when a day is actually positive or negative. |
| Note at a peak | The entry closest in time on the same local day |
| Leading mood | Most logged mood. A tie gives none. |
| Excerpts | Up to 12 entries, evenly spaced, 240 characters each |
| Time zone | The operator's own. UTC when not set. |
| Record limit | The newest 5,000 records in the window |

Machine text is removed from entries before compression: slash commands,
stories and scripture that older versions wrote into the entry, and Recipe
widget suggestions.

## 5. The question

One question closes each chapter. It names a recorded state, low point first,
and never asks why it happened. This follows the trauma-informed protocol in
`MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md`, source 8. The operator answers by
writing an entry, or ignores it.

## 6. Arcade

Every story is a numbered chapter (`CH 01`, `CH 02`). The number is the count of
stories on record. It carries no streak and no penalty. No badges were added.

## 7. API

`POST /api/story` — Usership only, 5 requests per minute.

```
Request   { period?, logText?, quantumState?, userIndex? }
Response  { story, logId, period, chapter, question }
```

| Case | Result |
|---|---|
| No records in the window | Message, `logId: null`, nothing stored |
| No AI vendor available | Local story, stored with `engine: "local"` |
| No Usership | 403 |

Stored metadata: `period, chapter, engine, from, to, signals, activeDays, counts,
tone, dominantMood, high, low, question`.

## 8. Defects corrected

| Defect | Effect before |
|---|---|
| `/story` filtered on event names the Log never writes | Stories never used journal entries or Memory answers |
| `generated_story` missing from the `GET /api/logs` list | Stored stories never appeared |
| Import path ended in `.js.js` after build (`api.ts`, 4 places) | `/story`, `/qi`, `/prayer` and `/assembly` could not load the AI engine in a production build |
| `/story` and `/qi` fired on the last letter of the command | No argument possible; a typed `/qi` question was never sent |
| Story text and error text were written into the entry | Machine prose was later read as the operator's words |
| `PUT /api/logs/:id` did not check the owner | A signed-in user who knew an entry's id could change or delete it |
| `/sil` was recognised but did nothing | Now the same as `/silent` |
| Weekly story job used `parseInt` on a UUID | The write would fail |

## 9. Open: decision for S-2

**The scheduled jobs do not run in a production build.** The same `.js.js`
import defect is in `scheduled-jobs.ts` (90 imports) and `public-api.ts` (1).
Run from the built server, the weekly story job stops with `Cannot find module`.
With the path corrected in a temporary copy, it succeeded.

It is left in place on purpose. Correcting it would start the background jobs
together, including the monthly review email to users. The change is mechanical: remove
`.js` from `import('#server/...js')`.

## 10. Files

| File | Role |
|---|---|
| `src/shared/utils/story.ts` | Command grammar, machine-text removal |
| `src/server/utils/log-story.ts` | Digest, prompt, local story |
| `src/server/routes/api.ts` | Endpoint, Log list, owner check |
| `src/client/utils/logTriggers.ts` | `COMMAND_GUIDE`, the list `/system` prints |
| `src/client/components/Logs.tsx` | Command timing, `STORY:` and `SYSTEM:` blocks |
| `scripts/tests/test-log-story.ts` | Tests: `yarn test:log-story` |

To add a command, add its rule and its `COMMAND_GUIDE` line in `logTriggers.ts`.
The tests fail if a listed command is not wired.

## 11. Verification

| Check | Result |
|---|---|
| `yarn test:log-story` | 9 of 9 pass |
| Server and client build | Pass |
| Type check | No new errors. 104 existing client errors remain. |
| Built server with local Postgres | `/story` with and without a vendor, empty window, 403, owner check |
| Browser, desktop and phone width | `/system`, `/story month`, `/qi`: one request each, correct argument, no repeat after reload |

Not verified: story quality from the live Together AI model. No vendor key was
available, so a stand-in replaced the vendor.

```
================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-LOG-STORY-ENGINE
================================================================================
```
