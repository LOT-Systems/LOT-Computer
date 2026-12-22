# LOT Log Entry System

**Classification:** RESTRICTED // S-2 EYES
**S-2:** Vadik Marmeladov
**Date:** 22 December 2026 (Rev 2)
**Status:** Built and tested on a feature branch. Not deployed.

The Log is the journal. The operator writes; nothing prompts them. Each entry is
stored with the context of its moment. Commands typed into the same field let the
operator ask the machine for something back, chiefly `/system` and `/story`.

---

## 1. Data path

```
LOT user data        logs table: notes, answers, check-ins, care, plans, goals
      |              + context: temperature, humidity, sky, city, moon, zodiac
      v
Quantum Intent       client: energy, clarity, alignment, user index
Engine                       |
      |                      v
      +----------->  digest  (src/server/utils/story.ts, no AI)
                             |
                             v
AI processor         Together AI, or the next available engine
                             |  none available: local story from the digest
                             v
Stored               logs table: event generated_story, with its own context
```

## 2. Files

| File | Role |
|------|------|
| `src/shared/utils/log-commands.ts` | Command registry, argument parsing, journal text cleanup |
| `src/client/utils/logTriggers.ts` | Detects newly typed commands |
| `src/client/components/Logs.tsx` | Editor, command output, Log list |
| `src/server/utils/story.ts` | Digest, prompt, follow-up, local story |
| `src/server/routes/api.ts` | `POST /api/story`, `PUT /api/logs/:id` |
| `scripts/tests/test-log-system.ts` | Tests: `yarn test:log` |

## 3. Commands

`/system` is generated from the registry that detection uses, so the directory
cannot fall behind the code.

| Command | Also | Result |
|---------|------|--------|
| `/story [day\|week\|month\|year]` | 📖 | The record, compressed into a story (Usership) |
| `/prayer` | `/candle` 🕯️ | Contextual scripture |
| `/qi <question>` | | Answer from the operator's own record |
| `/scan` | `/ai` | System status |
| `/assembly` | `/assemble` | Self-assembly directive |
| `/phys` | `/cohort-report` | Physiological cohort report |
| `/qos` | `/os-report` | Quantum OS state |
| `/how` | | Opens the check-in on the System tab |
| `/breathe` | `/breath` | 4-2-6 breathing |
| `/fast` | | Orthodox fasting calendar |
| `/freeze` | `/pause` 🧊 | Pause protocol |
| `/silent` | `/quiet` `/sil` `/silence-check` | Signal silence check |
| `/night` | 🌙 | Dark mode |
| `/radio` | 🎧 | Radio on or off |
| `/synth` | `/keyboard` 🎹 | Keyboard sound on or off |
| `/system` | `/commands` | This directory |

**Timing.** Most commands run on the keystroke that completes them. `/story` and
`/qi` take an argument, so they run after typing pauses for 1.5 seconds, and
again only if the argument changes.

**Saving.** A new entry holding only commands is not saved. An entry with words
and a command is saved as typed.

**Adding a command.** Add it to `LOG_COMMANDS` with a `help` block, then handle
its trigger in `Logs.tsx`. Detection and `/system` need no further change.

## 4. /story

### Window

Rolling, ending now. Default is `week`.

| Period | Window | Word limit | Moments sent |
|--------|--------|-----------:|-------------:|
| day | 24 hours | 60 | 12 |
| week | 7 days | 110 | 20 |
| month | 30 days | 140 | 28 |
| year | 365 days | 180 | 40 |

When there are more moments than the limit, they are sampled evenly across the
window. The query reads at most 5,000 rows.

### What the digest finds

| Signal | Rule |
|--------|------|
| High and low point | Most intense positive and hard check-in; latest wins a tie. The nearest entry written within 12 hours is attached. |
| Shift | Average mood moved by 0.5 or more (scale -1 to 1) against the previous window. Needs two check-ins in each. |
| Spike | One entry of 60+ words, at least 2.5 times the median of the others. Needs three entries. |

### Follow-up

If the window holds a low point with words attached, a spike or a shift, the
system asks one question after the story. Code writes it, not the model, so any
quotation is the operator's own text.

### Arcade line

`LVL 13 · XP 17 · STREAK 3D · 6 SIGNALS COMPRESSED`

Level and XP use the same curve as `/api/narrative`. Streak counts consecutive
local days with a signal and is not lost until a full day passes without one. It
is measured over at least 90 days. There is no penalty text for a broken streak.

### Truth rules

- The prompt allows only facts from the record and tells the model to write less
  when the record is thin. This guides the model; it does not guarantee it.
- An empty window returns a plain message and never calls the AI.
- Command words and earlier machine output are removed from entries first, so
  the engine does not read its own writing as the operator's.
- The previous story for the same period is passed on for continuity.

### Privacy

- Journal excerpts, answers and check-in notes are sent to the AI engine, as
  `/qi` already does. `medical_record` events are excluded.
- `/story` no longer prints the operator's email or journal text to server logs.
  `/qi` and `/prayer` still do.

### API

`POST /api/story`, 5 requests per minute, Usership only (403 otherwise).

```
Request   { period?, logText?, quantumState?, userIndex? }
Response  { story, period, followUp, signals, arcade: { level, xp, streak }, logId }
```

Stored as `generated_story` with `metadata.version = 2`. Stories saved before
version 2 are hidden from the list, because they were already appended to their
journal entry. Operators who hide activity logs see a story when it is generated
but not in the list afterwards.

### Known limit

XP counts every row in the Log, including stories, so each `/story` adds 1 XP.
This matches `/api/narrative`. To stop it, exclude `generated_story` in both.

## 5. Open item: background jobs

`package.json` maps `#server/*` to `./dist/server/server/*.js`. An import written
as `#server/models/log.js` therefore looks for `log.js.js` and fails in the built
server. All 48 job functions in `scheduled-jobs.ts` used that form. The weekly
story job is corrected; **47 still fail when they run.** The weekly summary import
in the Memory route fails for the same reason.

They were left alone because repairing them changes what members receive:

- the monthly job emails every eligible Usership member on the 1st;
- the others begin writing events into members' Logs.

Eleven of them also contain `Number(userId)`, which turns a UUID into `NaN`.
Both faults need repair. Recommended order: decide which jobs should exist,
enable those one at a time, and leave the monthly email for last.
