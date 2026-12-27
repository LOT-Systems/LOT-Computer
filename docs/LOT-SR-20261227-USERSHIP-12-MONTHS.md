# LOT-SR-20261227 — USERSHIP: THE TWELVE MONTHS

```
S-2:       VADIK MARMELADOV
DATE:      2026-12-27
BRANCH:    claude/elegant-mendel-n94a4h
SCOPE:     12-month evolution of the paid tier · compressed Memory story
STATUS:    First slice built and tested. Widget reveal schedule awaits S-2.
```

---

## 1. SUMMARY

A Usership year is twelve months in four acts. Each month opens with a name, an affirmation and one practice. When it closes it is compressed into one paragraph, its **chapter**. Twelve chapters become the **year story**.

Built this session:

- **Months widget.** Greets each new month with the last month's chapter, then settles into `Months unlocked: 3/12`. Its label opens the full year.
- **Machiavelli demo.** `/u/machiavelli` now shows a complete 12/12 year with twelve readable chapters.
- **Crash fix.** On `master`, the System page crashes for signed-in users on a return visit. Fixed here (section 6).

Decisions needed from S-2 are in section 7.

---

## 2. WHAT THE SCAN FOUND

| Finding | Consequence |
|---|---|
| A new paid member gets the complete System page, about 45 widgets, on day one | There is no barebone start, so nothing is left to unlock |
| The July `MonthlyPulseWidget` read `joinedAt`, which `/api/me` does not return | It never appeared for anyone |
| No date is stored for when Usership begins | A year could only be counted from signup |
| The Memory Story reads the newest 30 answers and nothing else | Journal pages, check-ins and self-care never reach the story |
| The story cache compared a list capped at 100 | The story stopped changing after 100 answers |
| The monthly email needs 3 months of membership and activity on 60% of days | The first three months, when a member decides to stay, are silent |
| Layout density already has five levels, breathable to instrument | The visual evolution exists; it needs a visible story |

---

## 3. PRINCIPLES

1. **Time unlocks, activity deepens.** A paid month always opens. Pages, check-ins and self-care decide how dense its mark is.
2. **No blame.** A quiet month reads "Nothing was asked of you and nothing was lost." Growth is mentioned, decline is not.
3. **Real facts only.** Chapters use counted facts and the member's own answer.
4. **Private by default.** Journal text is counted, never quoted. Medical and trauma-informed answers are never replayed. Chapters are not on real public profiles.
5. **Care is never locked.** Interventions, Breathe, Memory, Check-in and Self-care are available from day one.

---

## 4. THE TWELVE MONTHS

The affirmations and practices below are live in `src/shared/utils/usershipYear.ts`. The "Interface opens" column is a **proposal**. Nothing is hidden from members today.

### Act I — Arrival: the person shows up

| Month | Affirmation | Practice | Interface opens (proposal) |
|---|---|---|---|
| 1 Arrival | The system is beginning to know you. | One check-in each morning. | Name, time, weather, Breathe, Memory, Check-in, Self-care, Log, Months |
| 2 Rhythm | You came back. That is how a practice starts. | Add one self-care moment to the check-in. | First chapter · Planner · Recipe |
| 3 Signal | Your days have a shape now. | Write one page in the Log each week. | Mood analytics · Energy |

### Act II — Pattern: the system notices

| Month | Affirmation | Practice | Interface opens (proposal) |
|---|---|---|---|
| 4 Pattern | What repeats is starting to show. | Notice what comes before a good day. | Pattern insights · Contextual prompts · Act I story |
| 5 Depth | The portrait deepens. | Write past the first sentence. | Narrative · Psychology and Journey views |
| 6 Season | Half a year. The light outside has changed, and you were here for it. | Set one intention for the second half. | Intentions · Goal journey · Calendar |

### Act III — Portrait: the person recognizes themselves

| Month | Affirmation | Practice | Interface opens (proposal) |
|---|---|---|---|
| 7 Voice | Your Log sounds like you. | Say one thing plainly. | Public story (opt-in) · Cohort connect · Act II story |
| 8 Mirror | You can see yourself from here. | Reread your first chapter. | Citizen Index · Correlated indexes |
| 9 Compass | You know what steadies you. | Choose the one routine you would keep. | Biofield state · Pattern recognition |

### Act IV — System: LOT® AI

| Month | Affirmation | Practice | Interface opens (proposal) |
|---|---|---|---|
| 10 Architecture | The routine holds without effort. | Remove one thing you no longer need. | System progress · Architect · Act III story |
| 11 Resonance | Eleven months. One more. | Do the small things on an ordinary day. | AI feedback · Engine widgets · Signal stream |
| 12 Portrait | The portrait is nearly complete, and still evolving. | Write to yourself one year ago. | The complete System, as it looks today |

**One year.** The year story replaces the monthly greeting. `LOT_QI46_ENGINE.md` already places the Quantum Cube delivery at this milestone; the year story could be printed and shipped with it.

### Early opening

A widget should open at its month **or** when the member has earned it, whichever comes first. Suggested early gates: 10 pages for Pattern, 25 for Depth, 50 for Voice. An intense writer reaches LOT® AI sooner; a slow one still arrives.

### Month marks

Each closed month leaves one mark. Together they form the member's year:

```
·  ahead    ○  open now    ░  quiet    ▒  light    ▓  steady    █  full

Day one     ○ · · · · · · · · · · ·
Month 6     ░ ▒ ▒ ▓ ▓ ○ · · · · · ·
Machiavelli ░ ▒ ▒ ▓ ▓ █ ▓ ▒ ▓ █ █ █
```

A month's score is active days plus journal pages, with pages capped at 10: 1 is light, 10 is steady, 25 is full. These thresholds are provisional; tune them on real member data. The marks are separate from the 843-badge Codex. Twelve named month badges could join it later.

---

## 5. THE COMPRESSED STORY

```
A month of logs  ->  chapter     one paragraph   BUILT, composed from facts
3 chapters       ->  act story   one paragraph   PROPOSED
12 chapters      ->  year story  one paragraph   BUILT, composed from facts
```

**What a member reads today** (test data):

> You were here on 23 days, mostly in the morning. You left 9 pages in the Log, 15 memories, 30 check-ins and 10 self-care moments. Calm was the feeling you named most. Asked "How do you usually prepare your tea?", you said "Loose leaf, no hurry". 3 more pages than the month before.

**Where it should go.** Machiavelli's chapters are hand-written fiction that set the target voice:

> You found your ritual. Before reading in the evening you change out of the day's clothes. Four hours pass and you forget every trouble. Calm replaced restless as the word you gave most.

Today's chapters are accurate but formulaic: over twelve months the sentence pattern repeats. The next step is an AI-written chapter:

- Written once when a month closes, then stored as its own log record so it never changes.
- Input is that month's answers, check-ins and pages, plus the previous chapter. Each chapter carries the thread forward.
- 60 to 90 words, second person, no advice, no diagnosis, no quotes from sensitive material.
- The fact-based chapter stays as the fallback.

---

## 6. BUILT THIS SESSION

| Area | Change |
|---|---|
| `src/shared/utils/usershipYear.ts` | Twelve months, chapters, marks, year story |
| `GET /api/usership/year` | Usership only. Counts on the server, because `/api/logs` stops at 500 rows |
| `MonthlyPulseWidget`, `UsershipYearView` | Greeting, one-line state, clickable year |
| Admin tag edit | Granting Usership records `usershipStartedAt`; removing and re-granting keeps the first date |
| `/api/memory/story` | Cache compares the real answer count, so the story keeps evolving past 100 |
| `/u/machiavelli` | Twelve chapters and a year story |
| `memorySensitivity.ts` | Sensitive-question list moved out of `MemoryWidget` so chapters share it |

### Crash on `master`

`intentionEngine.ts` used an undefined variable, `dayMs`, in Pattern 147 (commit `1846b80`, 2026-08-03). The line runs on every analysis, which has a 5-minute cooldown. On a return visit the System page shows "Something went wrong. dayMs is not defined". Reproduced on a non-paid account with the unmodified engine; gone after the one-line fix. Whether production runs this commit could not be checked from here.

### Verification

```
Unit tests       11/11   npx tsx scripts/tests/test-usership-year.ts
Server types     0 errors
Client types     4 old errors removed, none added (100 older ones remain)
Build            client and server OK
Real server      temporary Postgres, seeded members at day 1, month 3 and one year
Browser          greeting, dismissal after reload, year view, phone width, demo
Not tested       production, live site, AI-written story, real member data
```

The live demo page could not be opened: this environment's network policy blocks `lot-systems.com`. The demo was reviewed from source and rendered locally.

**Reading scope.** All 381 Markdown files were indexed by heading and searched for this subject. The README, style guide, evolution, compression and latest session documents were opened, several only in part. The older wiki and badge revisions were not read line by line.

---

## 7. DECISIONS FOR S-2

1. **Barebone start.** Hide widgets by month, as in section 4? *Recommendation: yes, for new members only. Existing members should lose nothing.*
2. **Existing members' start dates.** They now count from signup, so an early free user may see 12/12 at once. *Recommendation: fill in real start dates before release.*
3. **AI chapters.** One AI call per member per month. *Recommendation: yes, as the next session.*
4. **Story refresh cost.** Members past 100 answers will again trigger an AI rewrite when they open the story after a new answer. *Recommendation: accept, or limit to once a day.*

---

## 8. FOUND, NOT CHANGED

- **Real profiles lack the board profile and assembly phase that Machiavelli shows.** Two queries read a table named `"Logs"`; it is `logs`. The board query also failed on a tag type cast in the test database. Fixing this would publish members' total invested and activity counts for the first time, so it needs a privacy decision.
- **Badge statistics and community emotion return server errors.** One lacks a user association; the other reads a column that does not exist.

---

## 9. NEXT SESSION

```
1  Start dates for existing members
2  AI chapter, stored once per month
3  Reveal schedule for new members, with early opening
4  Act stories at months 4, 7, 10
5  Monthly email carrying the chapter, from month 1
```

---

AUTHORIZED BY: S-2 // VADIK MARMELADOV
