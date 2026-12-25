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
REVISION        2026-12-25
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
| `/silent` | `/quiet` `/sil` `/silence-check` | Signal silence check |
| `/system` | `/commands` | List every command |
| `/synth` | `/keyboard` 🎹 | Keyboard sound |
| `/radio` | 🎧 | Radio |
| `/night` | 🌙 | Dark mode |

Most commands fire on the keystroke that completes them. `/story` and `/qi`
take an argument, so they wait for a 1.5 second pause.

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
   ▼
WRITE      AI engine (Together AI preferred)
           offline story if no engine answers
   ▼
STORE      logs, event = 'generated_story'
```

Access: Usership. Limit: 5 per minute. Endpoint: `POST /api/story`.

```
REQUEST     { period, logText, quantumState, userIndex }
RESPONSE    { story, header, logId }
```

### 4.1 Periods

Rolling windows ending now: 1, 7, 30 and 365 days.

### 4.2 What the story reads

Journal entries, Memory answers, check-ins, completed self-care, intentions
and plans.

It does **not** read medical records, community messages or machine events.
Text the machine appended to an entry (stories, scripture) is removed first,
so a story is never written from an earlier story as if the operator wrote it.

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
so a year reads as a year and not as its last two weeks. Earlier stories join
as chapters: weeks feed months, months feed the year.

### 4.5 Where the story appears

The story is added to the entry after 📖. The `STORY:` header below it shows
readings only and disappears when the page reloads. If the entry would pass
3,000 characters, the story is shown below it and kept only as a
`generated_story` record.

### 4.6 If something fails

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

Each story is a numbered **chapter**. Writing and returning is the only way
to advance. There is no penalty for a gap, no lost streak and no score for how
the operator feels: a heavy week makes as full a chapter as a bright one.

## 7. Verification

```
npm run test:log      26 tests, no server, database or key needed
```

Results on 2026-12-25:

| Check | Result |
|---|---|
| `npm run test:log` | 26 of 26 pass |
| Server and client builds | Pass |
| Server type check | 0 errors |
| Client type check | 103 errors, all older than this work (`master`: 104) |
| Compiled server, temporary PostgreSQL, Chromium, stand-in AI engine | Pass: Ctrl+Enter save, `/system`, `/story month`, `/qos`, `/qi`, owner check, recipe record, weekly job run twice |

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

## 9. Open items — S-2 decision required

1. **Other scheduled jobs cannot run in the compiled server.** 88 imports in
   `scheduled-jobs.ts` still carry the `.js` suffix, and so do
   `weekly-summary.ts`, `monthly-summary.ts` and the `test-ai-engines` route.
   Removing the suffix is mechanical, but it would start dozens of dormant
   jobs at once, including **monthly emails to users**. Review the jobs first,
   then enable them in groups.
2. **Public diagnostic routes show parts of API keys** (first 8 and last 4
   characters) in `src/server/routes/public-api.ts`. Recommend removing the
   previews or requiring admin access.
3. **Merge one branch, close the rest.** The scheduled task starts from `master`
   each day. The Log work never reached `master`, so 143 earlier branches named
   `claude/youthful-ritchie-*` each rebuilt it. This branch continues the
   2026-12-24 build and adds the fixes that only the 2026-12-23 build had. Once
   it is merged, the others can be deleted after a check for anything wanted.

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
