<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG ENTRY SYSTEM — FIELD MANUAL

```
DOCUMENT : LOG-ENTRY-SYSTEM
CLASS    : ENGINEERING
S-2      : VADIK MARMELADOV
DATE     : 2026-12-23
STATUS   : BUILT AND TESTED ON BRANCH. NOT DEPLOYED.
```

## 1. MISSION

The Log is a journal. The person writes; the machine stays quiet. Each entry is
stored with its conditions: weather, humidity, place, local time, astrology. The
machine speaks only when asked with a command, and answers from the record.

```
ENTRY + CONTEXT → SIGNAL COMPRESSION → AI VENDOR → STORED RECORD
 logs table        log-story.ts         Together AI   generated_story
                   (LOT's side)         (prose only)  (feeds the next story)
```

## 2. COMMANDS

One registry holds every command: `src/shared/utils/log-commands.ts`. Detection,
the `/system` screen and server-side stripping all read it.

| Command | Runs | Result |
|---|---|---|
| `/system` | at once | Every command, grouped |
| `/story [day\|week\|month\|year]` | after 1.2 s of rest, or Enter | Compressed story |
| `/qi [question]` | on Enter, or after 3 s of rest | Answer from the person's own record |
| `/prayer` | at once | Scripture |
| `/scan` `/assembly` `/phys` `/qos` | at once | System and state reports |
| `/breathe` `/freeze` `/fast` `/silent` `/how` | at once | Self-care |
| `/synth` `/radio` `/night` | at once | Interface |

**Rules of the editor**

1. A line that is only a command leaves the editor after it runs. It is not saved
   as a journal entry.
2. A command inside a sentence stays where it was written.
3. An unfinished `/qi` line is never removed. Only Enter removes it.
4. A story is never written into the entry. It is its own record.

**To add a command:** add one entry to the registry and one handler in `Logs.tsx`.

## 3. /STORY

### 3.1 Period

Periods are rolling: 24 hours, 7, 30 or 365 days. With no period given, the engine
starts at the week and widens to month, then year, until it finds 3 signals.

### 3.2 What LOT computes

| Fact | Rule |
|---|---|
| Signals | Journal, memory, mood, care, intention |
| High / low point | Day with the best / worst average mood (by hour for `day`) |
| Conditions | Weather and place stored with that check-in |
| Dominant mood | Recorded at least twice and ahead of every other mood |
| Mood shift | Average moves 0.75 or more on a −2 to +2 scale; 3 readings needed in both periods |
| Writing shift | Words doubled or halved against the period before |
| Follow-up | One question from the strongest fact above |

The follow-up asks what helped, never what went wrong. This follows the
trauma-informed protocol in `MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md`, Source 8.
The person answers by writing the next entry.

### 3.3 What the AI vendor does

It turns those facts and a bounded sample of entries into prose. It is told to
invent nothing. If no vendor answers, LOT composes a plain story from the same
facts and marks the record `source: local`.

### 3.4 Arcade layer

`SIGNAL 3/5 · JOURNAL · MEMORY · MOOD` shows which sources fed the story. A
fuller record gives a fuller story. There are no streaks to lose and no penalties.

### 3.5 Contract

`POST /api/story` — Usership only, 5 per minute.

```
IN   { period?, logText?, quantumState?, userIndex? }
OUT  { story, logId, period, source: ai | local | empty, signals, followUp }
```

`empty` means nothing is recorded: no vendor call, no record written.

## 4. DEFECTS FOUND AND CLOSED

| # | Defect | Effect | Evidence |
|---|---|---|---|
| D1 | Autosave wrote back a stale value after an immediate save | **Ctrl+Enter within 7 s of typing deleted the entry** | Reproduced in a browser on the old build; entry survives on the new one |
| D2 | `import('#server/utils/ai-engines.js')` resolves to `ai-engines.js.js` | `/story` `/prayer` `/qi` `/assembly` never reached the AI vendor | Server log; all four reach a stub vendor now |
| D3 | `/story` filtered on event names nothing writes | No journal entry or memory answer ever entered a story | Unit test on the real names |
| D4 | `dayMs` undefined in Pattern 147 | `analyzeIntentions()` threw before saving patterns, since QIE v112 | Browser page error, gone after the fix |
| D5 | Weekly story job: D2, plus `parseInt()` on a UUID | The job could not write a story | Ran against Postgres: one story per user, none on a repeat run |
| D6 | `PUT /logs/:id` did not check the owner | A signed-in user with an entry's id could edit or delete it | Returns 404 now |
| D7 | `/qi` fired on the letter "i", before the question | Typed questions were never sent | Browser test |
| D8 | Stories, and an "engine offline" line, were saved into the entry | The engine read its own words back as the person's | Stripped on read; no longer written |
| D9 | Recipe widget saved suggestions as `note` | Counted as journal writing | Saved as `recipe_viewed` now |

D2 and D5 were read from this build. Production logs were not available.

## 5. OPEN — S-2 DECISION REQUIRED

**5.1 Other background jobs are still down.** The D2 import fault remains at 46
`models/log.js` import sites in `scheduled-jobs.ts`, and in the monthly email job.
Correcting the import map in `package.json` is one line, but it starts all of them
at once, **including monthly emails to real users**. Not done without approval.

**5.2 Five queries use `$gte`,** which this Sequelize version ignores or misreads.
In test, the intention audit reported zero users where one existed. Correct these
to `Op.gte` before enabling 5.1.

**5.3 Weekly story goes live with this change.** On Sundays at 18:00 UTC each
user with 3 or more records that week receives one story in the Log. No email.

## 6. KNOWN LIMITS

- Prose quality was not tested against Together AI: no key in the build
  environment. A stub vendor was used.
- Old fasting suggestions saved as notes ("Water: …") cannot be told apart from
  the person's own words. They age out of the window.
- If a person wrote more text below an old appended story, that text is skipped
  in new stories. The entry itself is untouched.
- An unfinished `/qi` line answered by a pause can be saved with the entry.
- Usership is still required for `/story`. Others see a clear message.

## 7. VERIFICATION

```
yarn server:build && yarn test:log     13 pass / 0 fail   (no database or key needed)
tsc server                             0 errors
tsc client                             103 errors, all pre-existing (104 before)
client build                           GREEN
end to end                             real server, Postgres 16, Chromium, stub vendor
```

## 8. FILES

```
src/shared/utils/log-commands.ts       registry, parsing, stripping        NEW
src/server/utils/log-story.ts          compression, prompt, local story    NEW
scripts/tests/test-log-story.mjs       unit tests                          NEW
src/server/routes/api.ts               /story, owner check, imports
src/server/scheduled-jobs.ts           weekly story job
src/client/components/Logs.tsx         editor, panels, story record
src/client/stores/intentionEngine.ts   Pattern 147
src/client/components/RecipeWidget.tsx event name
```

`.gitignore` contains `server/`, which also matches `src/server/`. New files there
are silently left out of commits. Use `git add -f`.

---
AUTHORIZED BY: S-2 // VADIK MARMELADOV
