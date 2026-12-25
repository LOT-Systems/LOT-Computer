# LOT-SR-20261224 · WIDGET HEALTH

```
DATE    : 2026-12-24
CLASS   : ENGINEERING / DIAGNOSTIC
BRANCH  : claude/charming-albattani-9m2yr4 (not merged, not deployed)
BASE    : 9f2b88c
BUILD   : client PASS · server PASS · hooks lint 6 -> 0 errors · tsc 104 -> 95 errors
```

## 1. Summary

At the base commit, the System tab crashed to a full-page "Something went wrong"
for any user with recorded signals, free or paid. A server route also let any
logged-in user edit or delete another user's note if they had its id. Both are
fixed here, with the smaller faults below.

Whether production runs the base commit was not checked. If it does, merge this first.

## 2. Fixed

| # | Severity | Fault | Fix |
|---|---|---|---|
| 1 | Critical | `analyzeIntentions()` used `dayMs`, which does not exist in that function (pattern P147). System calls it while rendering, so the whole tab crashed. | Uses the existing `dayAgo` |
| 2 | Critical | `PUT /api/logs/:id` never checked the owner. Empty text deleted the note. | Looks up by id and user; others get 404 |
| 3 | High | `UserMetricsWidget` called the cohort classifier with no arguments and crashed the Dashboard stack (4 widgets) | Passes engine state; shows the correct fields |
| 4 | High | Signal Stream, Quantum State and Citizen Index called hooks after an early return, crashing their stacks when data arrived | Hooks moved above the return |
| 5 | High | The punctuation hook looped while logs were loading. It crashed the Community stack and wiped the saved context. | Waits for logs; skips no-op writes |
| 6 | High | Any error from `/api/system/deployment-status` was rendered as data and crashed the Dashboard stack | Checks the response status |
| 7 | High | Row labels with only a row-level click (Breathe, Mirror, Users online, Sunset) looked clickable but did nothing | `Block` handles the label click |
| 8 | High | Signal sync re-uploaded up to 7 days of history after each reload, as duplicate log rows. It also overlapped itself and dropped signals recorded mid-upload. | Last sync time saved; one upload at a time; state re-read |
| 9 | Medium | The monthly reveal never appeared: `/api/me` did not return `joinedAt` | Field added |
| 10 | Medium | The Number widget recorded about 320 "user" signals an hour by itself, filling the 1,000-signal limit in about 3 hours and pushing out real ones | Display only |
| 11 | Medium | Breathe re-rendered the whole System tab 10 times a second | Isolated to its own row |
| 12 | Low | Six widgets wrote signals during render | Deferred |
| 13 | Low | CARE score was blank; the weather suggestion lookup could go out of range below 0 C; User Index lagged one update; signal order flipped at the limit | Corrected |

## 3. Test results

Method: production bundles in headless Chromium against a mock API with invented
data, CPU slowed 4x. There was no real database, AI engine or live site.
"Before" is the base commit, plus fix 1 where the page had to load at all.

| Check | Before | After |
|---|---|---|
| System tab, free and paid, with signals | Full-page crash | Loads |
| Failed widget stacks, paid (with fix 1) | 3 | 0 |
| Breathe on: script time per second | 130 ms | 19 ms |
| Breathe label click | No effect | Works |
| Another user edits / deletes a note | 200 / deleted | 404 / untouched |
| Uploads: one sync with a signal mid-upload, then a reload | 3 x 1,000 signals | 1 x 1,000 |
| Signal recorded during an upload | Lost | Kept |
| Label clicks tested, paid | - | 7 of 7 respond, 24-49 ms |

Idle load and first-mount time did not measurably improve. The before and after
mount times are not comparable, because crashed stacks render less.

Not tested: sound, radio, mirror, real devices, AI replies. The Portrait page,
Memory and Story were read in code only.

## 4. Wiring

| Area | State |
|---|---|
| Intent Engine | Works again. Every analysis had failed once a signal existed. |
| System tab | All stacks render |
| Memory | Answers feed the engine; question requests include energy, clarity and alignment |
| Story (`/story`) | Sends engine state with the request (code read) |
| Portrait | Archetype, cohort, streak and pattern index match between server and page (code read) |

### What each widget records

| Records | Widgets |
|---|---|
| Signal and Log entry | Planner, Self-care, Calendar, Recipe |
| Signal only | Memory, Intentions, Goal Journey, Narrative, Interventions, Contextual Prompts, Chat Catalyst, Cohort Connect, Pattern Insights, Energy, Chakra, Calculator, Game, Image, User Metrics |
| Signal, plus its own check-in record | Emotional Check-in |
| Nothing (display) | Quantum State, Pattern Recognition, AI Feedback, Signal Stream, Integrity, Indexes, System Pulse, Citizen Index, Interface Evolution, Mood Analytics, Architect, Benchmark, Number |
| Nothing (interactive) | Time, Weather rows, Users online, Astrology, Mirror, Sound, Breathe, Monthly Pulse, Cosmic Update, Quantum Sign |

This is an inventory from code. Real usage counts need the production database.

## 5. Month-by-month reveal

- It will now show for Usership members, once a month until dismissed.
- It has messages for months 1-12 only. No 15-month plan exists in the repo. From
  month 13 it repeats the month 12 message.

## 6. Open

1. **Situation report to Log** (weather, time, users online): not built. It would
   write to every user's Log, so the trigger and frequency need a decision.
   Suggestion: at most one a day, on the first interaction, in the `SYS:` format.
2. **Duplicate signal rows** from fault 8 are probably already in the database. Not touched.
3. **OS Journal view** asks for `os_vitals_snapshot` logs, which nothing writes, and the
   server ignores its filter. It shows unrelated entries.
4. **Viewing counts as mood:** Cohort Connect and Interventions record a `mood` signal
   just by being shown, which inflates the emotional score.
5. **Log cleanup** also deletes real notes containing "log record" or "will be deleted"
   (and "type here" on `cleanup-now`). The cleanup page button calls a wrong address.
6. **Dependency map has loops** (journal > planner > intentions > memory > journal).
   `getWidgetTier` and `getWidgetDepth` would never finish, but nothing calls them.
7. **Load size:** `app.js` is 730 KB (185 KB gzipped). Loading Settings, Sync and API
   pages on demand is the next speed step.
8. **The build ignores type errors**, which is how faults 1 and 3 shipped. 95 remain,
   mostly badge categories. Clearing them and gating the build would prevent a repeat.
