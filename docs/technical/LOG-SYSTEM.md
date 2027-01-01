<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® LOG SYSTEM — OPERATIONS MANUAL

```
DOCUMENT        LOG-SYSTEM
STATUS          BUILT AND TESTED ON BRANCH. NOT DEPLOYED.
REVISION        2027-01-01
SCOPE           LOG ENTRY · COMMANDS · /story · /system · FOLLOW-UP LOOP
AUTHORITY       S-2 // VADIK MARMELADOV
```

## 1. Mission

The Log is a journal with no prompts and no questions. The operator writes.
The machine records the moment around the words, compresses it, and hands it
back as a story that ends in one question. The answer becomes the next entry.

```
 OPERATOR WRITES        MACHINE KEEPS           MACHINE RETURNS
 ───────────────        ─────────────           ───────────────
 Log entry         →    text + context     →    /story: story + question
 Check-in, answer  →    mood, choice            Memory: follow-up question
        ▲                                              │
        └──────────────── answer ──────────────────────┘
```

## 2. The entry

Each entry is a row in `logs` with `event = 'note'`. On first save the server
attaches the moment (`getLogContext`):

| Reading | Source |
|---|---|
| Temperature, humidity, sky | Cached weather for the operator's city |
| City, country, time zone, local time | Operator settings |
| Moon phase, hourly and western zodiac, rokuyō | Computed for local time |

**Saving.** An entry is saved 7 seconds after typing stops, on Ctrl/Cmd+Enter,
when the tab is hidden, and when the editor closes. Clearing an entry deletes it.

**A bare command is not an entry.** `/system` or `/story month` on its own is
never saved. Any other word on the page, or a lone emoji, is an entry and is.

**Dating.** The empty row is created when the page loads and can wait days for
its first word. Stories therefore use the local time captured with the context,
and fall back to `createdAt`.

## 3. Commands

One registry, `src/shared/constants/log-commands.ts`, drives detection, the
`/system` screen, and the removal of commands from AI prompts.

| Command | Aliases | Action |
|---|---|---|
| `/story` `[day\|week\|month\|year]` | 📖 | Compressed story. Default: week |
| `/qi [question]` | | Ask the Quantum Intelligence engine |
| `/prayer` | `/candle` 🕯️ | Scripture for this entry |
| `/breathe` | `/breath` | 4-2-6 breathing |
| `/freeze` | `/pause` 🧊 | Pause and reflect |
| `/fast` | | Orthodox fasting calendar |
| `/how` | | Open the LOT AI check-in |
| `/scan` | `/ai` | System status |
| `/qos` | `/os-report` | Quantum OS state |
| `/assembly` | `/assemble` | Self-assembly status |
| `/phys` | `/cohort-report` | Physiological report |
| `/arcade` | `/level` | Level, arc and open quests (section 6) |
| `/silent` | `/quiet` `/sil` `/silence-check` | Signal silence check |
| `/system` | `/commands` | List every command |
| `/synth` | `/keyboard` 🎹 | Keyboard sound |
| `/radio` | 🎧 | Radio |
| `/night` | 🌙 | Dark mode |

Most commands fire on the keystroke that completes them. `/story` and `/qi`
take an argument, so they wait for a 1.5 second pause.

A status reading stays open while its command is in the text and closes when
the command is removed or replaced.

**To add a command:** add it to `LOG_COMMANDS`, then add its handler in
`NoteEditor` (`src/client/components/Logs.tsx`). `/system` updates itself.

## 4. /story

```
/story month
   │
   ▼
LOAD       this period and the one before it          log-story-data.ts
   ▼
CLEAN      operator's words only                      log-story.ts
   ▼
DETECT     peak · low · tone · spike · rhythm
   ▼
COMPRESS   ≤ 24 moments spread over the period
           + up to 6 earlier chapters
           + the last question and what was written next
   ▼
WRITE      AI engine (Together AI preferred)
           offline story if no engine answers
   ▼
STORE      logs, event = 'generated_story'
```

Access: Usership. Limit: 5 per minute. Endpoint: `POST /api/story`.

```
REQUEST     { period, logText, quantumState, userIndex }
RESPONSE    { story, log }        log = the stored record, or null
```

### 4.1 Periods

Rolling windows ending now: 1, 7, 30 and 365 days.

### 4.2 What the story reads

Journal entries, Memory answers, check-ins, completed self-care, intentions
and plans.

It does **not** read medical records, community messages or machine events.
Text the machine appended to an entry (stories, scripture) is removed first,
so a story is never written from an earlier story as if the operator wrote it.

The entry being written counts as one entry, once, whether or not it has been
saved yet (`withCurrentEntry`).

### 4.3 Signals

| Signal | Fires when |
|---|---|
| `PEAK` / `LOW` | Best and heaviest check-in days differ |
| `TONE` | Average mood moves ≥ 0.75 against the period before, with ≥ 3 check-ins on each side |
| `SPIKE` | An entry of ≥ 40 words is ≥ 2.5 × the operator's median, with ≥ 4 other entries |
| `RHYTHM` | Journal days halve (from ≥ 3) or double (to ≥ 3) |

Mood scores: ±1 for strong states (grateful, exhausted), ±0.5 for mild ones
(calm, tired). All baselines are the operator's own. The thresholds are
first settings, not tuned on live data.

### 4.4 Compression

A long period is cut into 24 slices and the fullest moment is kept from each,
so a year reads as a year and not as its last two weeks.

Earlier stories join as chapters (`selectChapters`):

- Shorter stories from inside the period: days feed a week, weeks a month,
  months a year. One from each fifth of the period, the longest-reaching first.
- The last story of the same length.

At most 4,000 records are read. If an operator has more, the period before is
left out of the comparison, so a cut-off period is never read as a change.

### 4.5 The question and the answer

Every story ends in one question. The next story, of any length, receives that
question and the first entry written after it (`findLoop`).

| Written since the question | The story engine is told |
|---|---|
| An entry | If it answers, carry it into the story and go one step further. If not, leave it |
| Nothing | Do not mention it |

It is always told not to ask the same question twice. The offline story does
not repeat its last question either.

The entry that asked for a story is often saved a few seconds after it. To keep
it from being taken for the answer, each story stores the length and a SHA-256
hash of that entry (`metadata.asked`), not its text. Words added to the same
entry afterwards do count as an answer.

### 4.6 Where the story appears

The story is its own Log record, shown as `STORY:` directly below the entry
being written, with its readings (chapter, period, peak, low). It is still
there after a reload, and also when the operator hides activity logs.

It is **never written into the operator's note**. The note keeps only what the
operator typed. If the AI is slow and the note has already moved down, the
story still appears and the open editor is not touched.

Entries written before this revision may contain a story after 📖. They are
left as they are; the engine removes that text before compressing.

### 4.7 If something fails

| Condition | Result |
|---|---|
| No AI engine answers | Offline story built from the signals |
| Nothing in the Log for the period | A short notice. Nothing stored, no AI call |
| Not Usership, or rate limited | A notice below the entry. The entry is not changed |

## 5. Follow-up loop

When the Memory Engine writes its next question for a Usership operator, it
also checks the last 7 days for tone, spike and rhythm changes
(`getJournalSignals`). If one fired, the prompt asks for a gentle question
about it, without quoting the journal, mentioning detection, or assuming a
cause. If nothing fired, the prompt is unchanged.

Every Sunday at 18:00 UTC, the weekly job writes a short `lot_ai_story` for
each operator with 3 or more records that week. It also feeds `/story`. A week
already told is not told again, even if the server restarts during the hour.
**This job starts working when this branch is deployed.** It sends no email.

## 6. Arcade doctrine

Two readings, both without penalty: no lost streak, no score for how the
operator feels. A heavy week makes as full a chapter as a bright one.

**Chapter.** Each `/story` is numbered. Asking for one adds the next chapter.

**Level.** `/arcade` shows the level engine the System tab already uses
(`rpg-narrative.ts`, `GET /api/narrative`). It keeps no score of its own.

| Reading | Meaning |
|---|---|
| `LEVEL` `XP` | 1 XP per Log record, any type, over the whole record |
| `ARC` | Stage of the evolution, 1 to 5 |
| `NEXT` | Next milestone: Explorer 10, Practitioner 30, Master 60, Sage 90 |
| `ACHIEVED` | Achievements unlocked |
| `QUEST` | Open quests and progress |

**Rules of the engine**

- The whole record counts. There is no cut-off.
- The empty row kept ready for the next entry earns nothing.
- What is earned is kept. A streak achievement needs one run of that length at
  any time; a later gap does not take it back.
- A day is a calendar day in the operator's time zone.
- An achievement carries the date it was earned.

**On deployment:** operators with more than 500 records will see a higher level,
and some will see achievements they had already earned. A level can drop
slightly where empty rows had been counted.

`weekly-summary.ts` and `monthly-summary.ts` use the same engine but load their
own records. They are dormant (section 9, item 1).

## 7. Verification

```
npm run test:log      41 tests, no server, database or key needed
```

Results on 2027-01-01:

| Check | Result |
|---|---|
| `npm run test:log` | 41 of 41 pass |
| Server and client builds | Pass |
| Server type check | 0 errors |
| Client type check | 103 errors, the same ones as before this revision |
| Compiled server, temporary PostgreSQL, Chromium, stand-in AI engine | 9 of 9 pass: `/system`, three stories, question and answer carried between them |
| Operator with 4,150 records, same rhythm in both years, `/story year` | No false `RHYTHM` |

Level engine on one test operator, 2026-12-31 (827 activities, 4 empty rows, a seven-day
run 60 days ago), before and after this revision:

| Reading | Before | After |
|---|---|---|
| `XP` | 500 | 827 |
| `LEVEL` | 90 | 96 |
| `ACHIEVED` | 1 of 14 | 6 of 14 |

The stand-in engine records the prompt and returns fixed text, so this run
checks what the AI is given, not how well it writes. `/arcade` and phone width
were last checked in the browser on 2026-12-31, the owner check on 2026-12-30.

The browser run was done by hand and is not in the repository. **Story quality
with the live Together AI model has not been checked.**

## 8. Defects corrected in this revision

| Defect | Effect |
|---|---|
| Autosave wrote a stale value after an early save | Ctrl+Enter, `/story` and `/prayer` saved a new entry, then **deleted** it |
| `PUT /api/logs/:id` did not check the owner | A signed-in user with an entry's id could edit or delete it |
| AI engine imported with a `.js` suffix the import map doubles | `/story`, `/prayer`, `/qi` and `/assembly` never reached the AI in the compiled server |
| `/story` queried event names nothing writes | Journal, answers and self-care were missing from the prompt |
| `/qi` fired before its question was typed | Worked only when pasted |
| `/sil` had no handler, `/qos` showed nothing | Listed commands did nothing visible |
| Weekly story job used `parseInt` on UUIDs, and the same broken import | The job could not run |
| `dayMs` undefined in Pattern 147 (`intentionEngine.ts`) | Pattern analysis stopped with an error once enough signals were present |
| Recipe widget saved its suggestions as `note` | Suggestions were read as the operator's journal. Now `recipe_viewed`; older ones stay as notes |
| `/qi` read appended stories and scripture as journal text | The machine quoted itself as evidence |
| `/qi` and `/prayer` wrote the operator's email and words to the server log | Private text in logs. Now the user id only |
| `.gitignore` rule `server/` also matched `src/server/` | New server files were silently left out of commits. Now `/server/` |
| Story text was appended to the note (fixed 2026-12-29) | Machine words mixed into the journal; long stories vanished on reload |
| Stored stories were not in the Log list (fixed 2026-12-29) | A stored story could not be seen again |
| Endless update loop in `usePunctuationContext.ts` (fixed 2026-12-29) | The tab buttons changed the URL but not the screen, so **the Log could not be opened** in the test build. Same fix as in `claude/charming-albattani-70i3ws` |
| A bare command was saved as an entry after 7 seconds (fixed 2026-12-30) | `/system` entered the journal and its output left the screen |
| Readings stayed open after their command was gone (fixed 2026-12-30) | The `/system` list pushed the next output off the screen |
| Streak counter compared each gap with the growing streak (fixed 2026-12-31) | "7 days in a row" unlocked after **22** days, 100 days never |
| Level engine read only the newest 500 records (fixed 2026-12-31) | XP stopped at 500, and **earned achievements disappeared** as new records arrived |
| "Gentle With Self" read one of the two self-care event names (fixed 2026-12-31) | Practices stored as `self_care_complete` did not count |
| Check-in quest promised +10 XP (fixed 2026-12-31) | It gives 1. The text now says so |
| `/story` ignored the entry being written (fixed 2026-12-31) | A first entry was answered with "holds 0 entries" |
| Earlier stories were cut to 300 characters, which removed the closing question (fixed 2027-01-01) | The engine did not know what it had asked, and could not use the answer |
| The newest 6 stories were used whatever their length (fixed 2027-01-01) | A year could be built on six stories from the same week |
| The 4,000-record limit cut the earlier period short (fixed 2027-01-01) | Active operators could be told they were "busier" when nothing had changed |

## 9. Open items — S-2 decision required

1. **Other scheduled jobs cannot run in the compiled server.** 88 imports in
   `scheduled-jobs.ts` still carry the `.js` suffix, and so do
   `weekly-summary.ts`, `monthly-summary.ts` and the `test-ai-engines` route.
   Removing the suffix is mechanical, but it would start dozens of dormant
   jobs at once, including **monthly emails to users**. Review the jobs first,
   then enable them in groups.
2. **Public diagnostic routes show parts of API keys** (first 8 and last 4
   characters) in `src/server/routes/public-api.ts`. `GET /api/public/verify-api-keys` answers
   without a login. Recommend removing the
   previews or requiring admin access.
3. **Merge, or this work repeats.** The scheduled task starts from `master` each
   day and `master` has not changed since 2026-11-17. 150 branches named
   `claude/youthful-ritchie-*` exist, most of them rebuilding this feature.
   This branch continues 2026-12-31 and takes the separate story record from
   the 12-27 and 12-28 builds. Those branches need no merge of their own.
4. **Merge order.** `claude/quantum-engine-widgets-RgFfC` holds the other daily
   work (191 commits ahead of `master`). Against it, this branch conflicts only
   in `docs/benchmark/LOT-LEDGER.md`: keep the lines from both.
   `claude/charming-albattani-70i3ws` repairs the System tab
   widgets and overlaps with this branch: conflicts in `RecipeWidget.tsx`,
   `intentionEngine.ts`, `api.ts` and `scheduled-jobs.ts`. On this branch alone,
   the Dashboard and Bioethics widget groups can still show "Failed to load".

## 10. File map

```
src/shared/constants/log-commands.ts    Command registry, story periods
src/client/utils/logTriggers.ts         Detection, /system text
src/client/components/Logs.tsx          Editor, handlers, rendering
src/server/utils/log-story.ts           Story engine (pure)
src/server/utils/log-story-data.ts      Story loader, follow-up signals
src/server/utils/memory.ts              Memory prompt, follow-up injection
src/server/routes/api.ts                /logs, /story
src/server/scheduled-jobs.ts            Weekly story job
scripts/tests/test-log-story.ts         Tests
```
