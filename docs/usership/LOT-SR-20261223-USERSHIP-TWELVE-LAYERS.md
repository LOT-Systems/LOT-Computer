# Usership: twelve layers

LOT Systems · Digital UX · Session LOT-SR-20261223 · For S-2
Status: design proposal. No application code was changed.
Storyboard: [`twelve-layers.html`](./twelve-layers.html) (open in a browser, pick a month)

## 1. The proposal

**Each month of Usership closes into one layer: a paragraph, a sentence and a word.** After twelve months the member holds twelve words, twelve sentences that read as a portrait, and one drawing, the Core, that no other member has.

1. **The month always arrives.** Time opens the layer. Activity decides how dense it is. A quiet month gets a short, honest story and is never withheld.
2. **The story is made from the member's own material.** Every paragraph contains at least one real count and one real quote from that month.
3. **The screen grows for ten months, then folds.** Modules arrive month by month. In months 11 and 12 they fold under one `LOT® AI:` line. That is how a barebone UI becomes LOT® AI.

**Fix first:** the current code cannot deliver this. The monthly widget never appears, the Memory Story stops updating at 100 answers, and the interface stops evolving around month 3 (section 2).

## 2. What the repository does today

I read the code paths and ran the level, achievement and density functions against a simulated member who is active every day.

### Found by reading the code

| # | Finding | Effect on the member | Where |
|---|---|---|---|
| 1 | `/api/me` does not return `joinedAt`. `MonthlyPulseWidget` treats a missing date as month 0 | The monthly message never shows, for anyone | `models/user.ts:46`, `MonthlyPulseWidget.tsx:74` |
| 2 | Story logs are capped at 100, and the cache is reused when the count is unchanged. At 100+ answers the count is always 100 | The Memory Story freezes at about 100 answers | `routes/api.ts:2624`, `:2658` |
| 3 | Each new story overwrites the last one | No past month can be shown | `routes/api.ts:2675` |
| 4 | The story reads the newest 30 Memory answers. Journal entries are not used | The most personal material is missing | `utils/memory.ts:873` |
| 5 | The monthly email matches the tag `usership` exactly. The admin screen saves `Usership` | Members tagged there receive no email | `scheduled-jobs.ts:104`, `admin-api.ts:2061` |
| 6 | The email also requires 3 months of membership and 60% active days | Months 1 and 2, and every quiet month, are silent | `scheduled-jobs.ts:87`, `:189` |
| 7 | The self-care button logs `self_care_complete`. The achievement counts `self_care_completed` | The Care dimension stays at zero | `SelfCareMoments.tsx:202`, `rpg-narrative.ts:229` |
| 8 | Achievements are named `first_checkin` and `first_answer`. The evolution code looks for `first_breath` and `mirror_gazer` | Exploration stops at one third | `rpg-narrative.ts`, `interfaceEvolution.ts` |
| 9 | No Usership start date is stored. Tenure and "Total invested" use the account join date | Someone who upgraded late is shown the wrong month and amount | `public-api.ts:1256` |

Finding 5 depends on how tags are stored in production, which I could not check.

### Found by running the code

Simulated member: every day a check-in, three answers, self-care, a plan and a login, plus regular notes and messages.

| Month | Level | Refinement | Layout |
|---|---|---|---|
| 1 | 66 | 0.43 | Compact |
| 2 | 85 | 0.59 | Dense |
| 3 | 90 | 0.60 | Dense |
| 6 | 90 | 0.60 | Dense |
| 12 | 90 | 0.60 | Dense |

- **Nothing changes after month 3.** `/narrative` reads only the latest 500 logs, so the level stops at 90.
- **"Instrument", the last layout, was never reached.** It needs 0.75. With the 500-log cap removed, this member still stops at 0.73.
- **The streak counter is wrong.** "7 days in a row" unlocks after 22 daily check-ins, not 7. "30 days" unlocks after about 437, so not within a year.

**Conclusion:** the level, streak and badge systems should stay as they are for play, but they cannot be the clock for the year. Usership needs its own.

## 3. Two clocks

| Clock | Driven by | Controls |
|---|---|---|
| **Time** | Months since Usership began | Which layer opens, which modules arrive, `Months unlocked: 3/12` |
| **Depth** | What the member did that month | How dense the layer is drawn and how long the story runs |

Depth combines the four signals in the brief. The journal weighs most.

```
depth = 0.40 × min(1, journal entries / 12)
      + 0.25 × min(1, morning check-ins / 20)
      + 0.20 × min(1, self-care completed / 16)
      + 0.15 × min(1, Memory answers / 30)

Quiet < 0.35     Clear < 0.70     Deep < 0.90     Full ≥ 0.90
```

- A journal entry counts from 20 words. One check-in counts per morning.
- Targets are capped, so there is nothing to grind. Twelve entries is about three a week.
- The targets are starting values. Check them against real member months before launch.
- Depth is shown as a word, never as a score or a percentage.

## 4. The twelve months

Four seasons of three months. Everything in Usership stays reachable from day one under `All modules:`. The table shows what comes to the front.

| Month | Name | New on the screen | What LOT® AI does | Spacing |
|---|---|---|---|---|
| **Day one** | | Memory, Log, `Months unlocked: 0/12` | Asks one question | Breathable |
| **Season I: Arrival** | | | | |
| 1 | Arrival | Check-in, Weather | Only asks | Breathable |
| 2 | Body | Self-care, Breathe, Sound, `Last month:` | Offers one routine | Breathable |
| 3 | Rhythm | Plan, Intention | Names the best hour | Comfortable |
| **Season II: Voice** | | | | |
| 4 | Weather within | Mood, Energy | Links a mood to what helped | Comfortable |
| 5 | Language | `Your words:` | Quotes the member back | Compact |
| 6 | Mirror | Archetype, Core values | Compares now with month 1 | Compact |
| **Season III: Direction** | | | | |
| 7 | Pattern | Pattern | States a pattern, accepts correction | Dense |
| 8 | Company | Cohort, public page | Notices the effect of people | Dense |
| 9 | Direction | Direction, Next | Names what the entries circle | Dense |
| **Season IV: Authorship** | | | | |
| 10 | Anticipation | Nothing new | Prepares the day | Instrument |
| 11 | Compression | Modules fold | Asks less | Instrument |
| 12 | Author | The year | Greets in the member's own terms | Instrument |

**How LOT® AI earns its voice:** it asks (1), offers (2 to 3), remembers (4 to 6), observes (7 to 9), prepares (10), then goes quiet (11 to 12). It should not claim to know something before it has the entries to support it. If depth is low, it stays at the earlier voice even when the month has moved on.

## 5. The compression ladder

This is the tangible part. Each step is kept, so the member can always go back down.

| Span | Becomes | Seen in |
|---|---|---|
| A day | The entries themselves | Log |
| A week | A short summary (Job 24 already writes one) | Log |
| **A month** | **A paragraph, a sentence, a word** | `Story:` and `Last month:` |
| A season | One sentence made from three | Close of months 3, 6, 9, 12 |
| **A year** | **Twelve words and twelve sentences** | `The year:` and the public page |

As the year goes on, `Last month:` itself gets shorter: the full paragraph in months 2 and 3, three sentences in months 4 to 9, one sentence from month 10.

### Naming the month

At each close the AI offers three words found in that month. The member taps one. It takes one tap, like every Memory question, and it makes the member the author of their own record. If they skip it, the first word is kept and can be changed later.

### The Core

A column of twelve strata, oldest at the bottom, drawn with the four hover patterns LOT already uses for layout density:

```
12  ▦▦▦▦▦▦▦▦▦▦▦▦  Author      Full
11  ▦▦▦▦▦▦▦▦▦▦▦▦  Less        Full
10  ▦▦▦▦▦▦▦▦▦▦▦▦  Patience    Full
 9  ▦▦▦▦▦▦▦▦▦▦▦▦  Purpose     Full
 8  ▦▦▦▦▦▦▦▦▦▦▦▦  Company     Full
 7  ·  ·  ·  ·    Rest        Quiet
 6  ▦▦▦▦▦▦▦▦▦▦▦▦  Evening     Full
 5  ▦▦▦▦▦▦▦▦▦▦▦▦  Letters     Full
 4  ▨▨▨▨▨▨▨▨▨▨▨▨  Temper      Deep
 3  ▦▦▦▦▦▦▦▦▦▦▦▦  Morning     Full
 2  ▨▨▨▨▨▨▨▨▨▨▨▨  Walking     Deep
 1  ────────────  Quiet       Clear
```

**This is the Usership badge.** One badge that grows for a year says more than twelve more in a codex of 843. It appears on the public page beside the existing `Level:` symbol. The quiet month is what makes it look like a real life.

## 6. Three widgets

### `Month 3:` the celebration

Replaces `MonthlyPulseWidget`. It shows once, at the first check-in after the month ends, and follows the style guide's 1400ms fade.

```
Month 3:            24 mornings. That is a rhythm.
Story:              Your days found an order this month. You checked in on
                    24 mornings, usually before seven...
In one line:        You gave the morning a shape and it held.
Name it:            [ Morning ]  [ Order ]  [ Path ]
Season I:           You arrived restless, learned to walk, and built a
                    morning nobody else owns.
Months unlocked:    3/12  |||·········
Layer:              Full. 9 entries, 24 mornings, 18 self-care, 42 answers.
```

### `Last month:` the memory

On the screen every day from month 2. Tapping the label cycles `Last month:` → `Sources:` → `Year so far:`. Sources lists the counts and links each quote to its Log entry, so the member can check the story.

### `LOT® AI:` the voice

One line, at the top, from month 2. One statement a day at most, and it can be corrected with a tap. From month 11 it carries what the folded modules used to show.

## 7. Affirmations

An affirmation states something that happened. No superlatives, no exclamation marks, no praise for the length of a streak.

| Month | Affirmation (demo account) | Quiet version |
|---|---|---|
| 1 | 18 mornings. You were here. | You arrived. That counts. |
| 2 | You tended to yourself 16 times. | One routine is enough. |
| 3 | 24 mornings. That is a rhythm. | The morning is still there. |
| 4 | You came back after every hard day. | You came back. |
| 5 | 14 entries. You found your voice. | A few words were enough. |
| 6 | Half a year. You are easier to recognize. | Half a year. Your place is kept. |
| 7 | (quiet month in the demo) | 9 mornings. The month is still yours. |
| 8 | You returned, and not alone. | The door stayed open. |
| 9 | Your notes started pointing one way. | Nothing has to point anywhere yet. |
| 10 | 27 mornings, and most had work in them. | A slow month is a month. |
| 11 | You kept what mattered. | You kept what mattered. |
| 12 | One year. You wrote it. | One year. It is yours. |

Any line that makes a claim, such as month 4, is used only when the data supports it. Otherwise the quiet version is shown.

## 8. The demo account as a finished year

I could not open lot-systems.com from this environment, so this is based on the hardcoded profile in `public-api.ts:747`.

The profile shows an impressive account but not a year. It lists 842 active days, a 1,469 day streak and a tenure counted from 1469. Its Memory Story is a monologue that mentions none of his activity.

**Proposal: give him one real year.** In 1513, out of office, Machiavelli lived on his farm and described his day in a letter to Francesco Vettori: the wood in the morning, cards at the inn, then at the door he changed his clothes and read for four hours. It is a self-care routine, and *The Prince* came out of it.

- All twelve paragraphs, sentences and words are written in the storyboard. Quotes and counts are invented for the demo.
- The year reads: **Quiet · Walking · Morning · Temper · Letters · Evening · Rest · Company · Purpose · Patience · Less · Author**
- Totals: 140 entries, 271 mornings, 220 self-care, 424 answers. "Total invested" becomes $1,188.
- Month 7 is quiet on purpose. It shows a prospective member that a missed month does not break anything.

## 9. Story rules for the AI

**Input:** that month's journal entries first, then check-ins, self-care and answers, plus the earlier monthly sentences for continuity.

**Output:** `{ paragraph, sentence, words[3], sources[] }`

1. Second person, past tense, plain words. 60 to 90 words, or 25 to 45 for a Quiet month.
2. At least one count and one exact quote. Include one comparison with an earlier month when there is one.
3. No diagnosis, no advice, no superlatives.
4. Do not mention absence as a failure.
5. **Check before saving.** Every quote must exist in the member's logs and every number must match a computed value. If a check fails, retry once, then use a template built from the counts.
6. If the existing struggle or trauma signals are active, drop the comparison and use the quiet affirmation. Never quote medical or trauma-related answers.

## 10. Privacy

- **Monthly stories are private by default.** Today `showMemoryStory` defaults to on for public profiles. A story built from journal entries must not inherit that.
- The member can edit, hide or delete any layer. Deleting a Log entry removes its quote from the story.
- If Usership ends, finished layers stay readable. They belong to the member.

## 11. Build order

**Step 1: repairs.** Findings 1 to 8, plus the streak counter. Fixing finding 5 will start emails to members who may never have received one, so check the recipient list first.

**Step 2: the record.** Store `usershipSince`, then add one table:

```
usership_months
  userId, monthIndex (unique together), startsAt, endsAt
  journal, checkins, selfcare, answers, depth
  paragraph, sentence, words, chosenWord, seasonSentence
  sources, status (open | closed), seenAt, isPublic
```

A table is safer than user metadata, where several routes rewrite the whole object and can overwrite each other. A daily job closes any month that has ended, in the member's time zone. It must be safe to run twice.

**Step 3: the widgets.** `Month N:`, `Last month:` and the Core. This alone delivers the monthly moment, before any screen changes.

**Step 4: the quiet start.** Month-by-month modules, for new members only.

**Step 5: LOT® AI and the year.** The daily line, folding, the year page and the new demo account.

**How to tell it works:** share of members who open their monthly story, share who name the month, share who return after a Quiet month, and renewal at months 3, 6 and 12.

## 12. Decisions for S-2

1. **Quiet start for new members only?** I recommend yes. Existing members would see modules disappear from something they pay for.
2. **Where does the Usership start date come from?** Billing records are the best source. The join date would overstate tenure for anyone who upgraded later.
3. **Can the story read journal entries?** The design depends on it. I recommend asking once, on day one, in plain words.
4. **Replace the demo numbers with one real year?** I recommend yes.
5. **What ships at month 12?** `LOT_QI46_ENGINE.md` promises the Quantum Cube at that point. The Core could be engraved on it. If the Cube is not ready, month 12 should not mention it.

After month 12 a new Core begins beside the first one, and the count becomes `Year 2: 1/12`.

## 13. Session record

- **Scan:** repository structure, server routes, jobs, widgets, stores and badge engine.
- **Reading:** the repository holds 381 Markdown files, 6.8 MB, too much to read in full in one session. I read parts of the product, design, Memory Engine, doctrine, lexicon, widget, latest wiki and latest session documents, and searched the full set for Usership, monthly and 12-month content. Older wiki and codex versions were searched, not read.
- **Storyboard checks:** no script errors, no sideways scroll at 380px, light and dark both viewed. Counts quoted in the stories were compared with each month's data.
- **Not done:** no application code changed, no build run, live site not viewed.
