# Usership: twelve months to LOT® AI

**Date:** 2026-12-28 · **For:** S-2 · **Status:** Proposal. No application code changed.
**Prototype:** open `usership-12-months.html` (this folder) in a browser and step from Day 1 to month 12.

## 1. The idea

Time opens the month. The record gives it depth.

- **The person cannot lose a month.** Each month of Usership closes and is delivered, even a quiet one. It is paid for, so it is never withheld for low activity.
- **What they put in decides how much comes back.** Log entries, morning check-ins and self-care set the depth of the monthly letter.
- **A widget opens when the record can fill it.** Day 1 is almost empty because there is nothing true to show yet.
- **The AI gets quieter.** It asks often at first, then rarely. By month 12 it answers from a year of memory.

"Months unlocked" counts closed months: Day 1 is `0/12`, the first monthly anniversary is `1/12`, the first year is `12/12`.

## 2. What blocks this today

Found by reading the code. The first two would break the Memory delivery, so they come first in the build order.

| # | Finding | Effect | Where |
|---|---|---|---|
| 1 | **The Memory Story freezes at 100 answers.** The cache is reused when the saved answer count equals the current one, but the query is capped at 100, so both stay 100. | At 10–15 questions a day, a fully active member's story can stop changing in about 10 days. | `src/server/routes/api.ts`, `GET /memory/story` |
| 2 | **The story reads only Memory answers**, and only the latest 30. | Log entries, check-ins and self-care never reach it. For a fully active member, 30 answers is two or three days. | `generateMemoryStory` in `utils/memory.ts` and `utils/memory/story-generator.ts` |
| 3 | **No month is kept.** Each new story overwrites the last in `metadata.lastMemoryStory`. | There is no past to look back on. | same |
| 4 | **The paid layout has no first day.** It mounts 52 widget components at once (many hide themselves). Tenure changes nothing. | Month 1 and month 12 differ mainly in spacing. | `System.tsx` |
| 5 | **Months are counted from account signup**, not from Usership. | Someone who joined free a year ago and pays today is told "One year with LOT". | `MonthlyPulseWidget.tsx` |
| 6 | **The Usership start date is not stored.** | Nothing can count from it. | tags are set in `PUT /admin-api/users/:userId` |
| 7 | **Self-care clicks are saved as `self_care_complete`**, but three modules look for `self_care_completed`. | The "Gentle With Self" achievement and the self-care energy gain do not respond to the button. | `rpg-narrative.ts`, `energy.ts`, `compassionate-interventions.ts` |
| 8 | **`/story` looks for journal events named `log_entry` and `journal`.** Log entries are saved as `note`. | The generated story does not see the Log. | `api.ts`, story generation route |
| 9 | **The monthly email needs 3+ months since signup and 60% daily activity.** | New members receive nothing in the months that matter most. | `scheduled-jobs.ts` |
| 10 | **The browser receives at most 500 log rows.** | Yearly counts must be computed on the server. | `GET /logs` |

## 3. The year at a glance

| Season | Months | The AI | Questions a day, at most | Densest layout allowed |
|---|---|---|---|---|
| Awakening | 1–3 | It asks | 8 | breathable |
| Exploration | 4–6 | It connects | 5 | comfortable |
| Integration | 7–9 | It listens | 3 | compact |
| Mastery | 10–12 | It hands over the pen | 1 | dense |

Today the limit is 10–15 questions a day on every day after the third. Lowering it by season makes the compression something the person can feel: fewer, better questions.

Season names match the chapters already in `rpg-narrative.ts`. The layout tiers already exist in `interfaceEvolution.ts`. The season sets the ceiling, and the existing refinement score decides how soon a person reaches it.

| Month | Name | What LOT® learns | Opens at the close |
|---|---|---|---|
| 1 | Arrival | Your mornings. What you drink, where you sit, what the first hour feels like. | Summary, Calendar |
| 2 | Rhythm | Your hours. Which days run long, and what the next morning says about it. | Intention, Planner |
| 3 | Pattern | What repeats. Two things that keep happening on the same day. | Pattern Index, Psychology |
| 4 | Body | Sleep, food and strength. What the body asks for before the mind names it. | Needs, Dinner idea, Body |
| 5 | Voice | Your own words. The phrases you use when no one is asking a question. | Arc, Story |
| 6 | Mirror | Change. January and June, read side by side. | Journey, Indexes |
| 7 | Others | The people in the record. Who gives strength, and who costs it. | Cohort, Connect, Community Wellness |
| 8 | Weather | Context. Heat, light, season and place, and what they do to you. | Context, Biofield State |
| 9 | Practice | What stays. The habits that no longer need a reminder. | Recognized Patterns, Directive |
| 10 | Foresight | What comes next. The hard week, seen a few days before it arrives. | Signal Bus, Quantum OS |
| 11 | Authorship | What you would change. You correct the story and the system keeps the correction. | Citizen Index, Architect |
| 12 | Portrait | The whole. A year of days, read as one person. | LOT® AI, Portrait |

**Day 1 keeps** everything a free account shows, except the Subscribe prompt, so paying never removes anything. It adds the AI-written Memory question, the check-in, self-care and the Months line. Care interventions stay active from Day 1 and are never gated.

**Outside the sequence:** Micro Game, Image, Number, Cosmic Update and Quantum Sign appear as small surprises in any month. Investor widgets keep their Settings switch. System Progress, System Pulse, Integrity, Benchmark and the remaining stats panels open at month 12.

## 4. What arrives each month

Six things, always the same, in this order:

1. **Letter.** One paragraph, up to 90 words, in second person. Every statement comes from that month's record.
2. **Kept line.** One sentence the person wrote, quoted exactly. They can swap it for another.
3. **Word.** One word for the month. Twelve of them become the spine of the year.
4. **Affirmation.** One factual sentence, such as "You came back on 22 days." No superlatives, as the style guide asks.
5. **Badge.** `[01]` to `[12]`, for tenure. It cannot be lost and does not depend on a streak.
6. **Opening.** One new part of the system, with the reason it opened.

### How a year compresses

| Layer | Made from | Length | When |
|---|---|---|---|
| Week line | that week's raw record | 1 to 2 sentences, internal | weekly |
| Monthly letter | week lines, plus the person's own entries | up to 90 words | monthly anniversary |
| Season page | three letters | about 120 words | months 3, 6, 9 |
| Portrait | twelve letters, corrections included | 365 words | month 12 |
| Spine | twelve words | 12 words | month 12 |

Month 12 delivers the Portrait in place of a fourth season page. Each layer is built from the one below, so January still counts in December.

### Depth

Count days, not clicks, so pressing a button repeatedly earns nothing.

```
depth = 0.50 × min(1, days with a Log entry ÷ 12)
      + 0.25 × min(1, mornings answered     ÷ 20)
      + 0.25 × min(1, days with self-care   ÷ 15)

Quiet   below 0.30    up to 30 words. Says only what is known.
Steady  0.30 to 0.69  up to 60 words, one pattern.
Deep    0.70 and up   up to 90 words, a pattern and a change.
```

The Log carries half the weight because it is the only signal in the person's own words. The targets and cut-offs are first guesses, to be adjusted against real accounts. The level is internal: the person is never told their month was "quiet".

### Rules for the letter

- Never invent. With too little to say, the letter is short.
- Never treat absence as failure.
- In a hard month, skip the celebration. Keep the letter plain, and let the existing care protocol lead.
- Leave medical answers and trauma indicators out of letters.
- Letters are private. A public profile shows months, words and badges only if the person turns each on.
- The person can edit or delete any letter. Later layers use the corrected version.

## 5. The screens

**Months widget**, near the top. Clicking the label cycles three views.

```
Months unlocked:    3/12
                    ■■■□□□□□□□□□

This month:         Body. One self-care act before noon.

Record:             19 Log entries · 21 mornings · 12 days of care
```

**Month close**, on the first visit after the anniversary. It replaces the current `Month N:` message, fades in over 1400ms and waits as long as needed.

```
Memory:             March. River.

                    The walk to the river became the hinge of the day...

                    You wrote: "The river is the only adviser
                    who does not want something."

                    [03] Pattern
                    Opens: Pattern Index, Psychology

                    [Keep]  [Change line]
```

After **Keep**, the letter moves to the Log as a `MONTH:` entry and to a Story page that holds every letter. The new widget appears with the grid pattern behind it for that visit.

**Season page**, months 3, 6 and 9: three words, three kept lines, one page.

**Portrait**, month 12: the 365 words, the twelve lines and the spine. It opens **LOT® AI**, where the person can ask their year a question and get an answer that names the month it came from.

**Public profile**, on `/u/user`: `Year: ■■■□□□□□□□□□`, then the words and badges the person chose to show.

**Badges:** 12 monthly, plus one per season, brings the set from 843 to 859. The streak milestones (7 to 365 days) stay separate: streaks reward intensity, months reward staying.

**After month 12:** the count continues at 13, and each letter is read beside the same month a year earlier.

## 6. The twelve months, as the demo account lives them

All sample writing for `lot-systems.com/u/machiavelli`. These are not historical quotations.

Year total: 295 active days, 229 mornings, 158 days of care, 266 Log entries.

### 1. Arrival · January · *Threshold*

**Practice:** Answer the morning check-in. Nothing else is asked.

> You arrived in the cold part of the year and answered fourteen mornings. Most of them said tired. You mentioned warm water, a desk facing the courtyard, and boots left at the door. You wrote seven times, always after dark. It is a small record, and it already has a shape. The day is for other people. The evening is yours.
>
> *You wrote: “I take my boots off at the door and the day comes off with them.”*

**Affirmation:** You came back on 22 days. That is how a record begins.\
**Badge:** `[01] Arrival` · **Opens:** Summary, Calendar, because a month of check-ins can now be read back.\
**Record:** 22/31 days, 14 mornings, 8 care days, 7 entries on 5 days. Depth 0.52, Steady.

### 2. Rhythm · February · *Evening*

**Practice:** Close the desk at the same hour three nights a week.

> A rhythm showed itself. On nights you closed the desk before ten, the next morning usually said calm. On nights you answered letters until late, it said tired. You noticed this before the system did, and wrote it down on the ninth. Nine days had a walk in them. Eleven entries, four more than January.
>
> *You wrote: “Nothing I decide before bread is worth keeping.”*

**Affirmation:** 16 mornings answered. The rhythm is yours, not the calendar’s.\
**Badge:** `[02] Rhythm` · **Opens:** Intention, Planner, because there is enough rhythm to plan around.\
**Record:** 21/28 days, 16 mornings, 9 care days, 11 entries on 7 days. Depth 0.64, Steady.

### 3. Pattern · March · *River*

**Practice:** Walk before the first letter of the day.

> The walk to the river became the hinge of the day. On most of the twelve days you took it, you wrote. On most of the others, you did not. You called the river a colleague who never interrupts. Twenty-one mornings answered, and hopeful appeared for the first time, on a Tuesday, in the rain.
>
> *You wrote: “The river is the only adviser who does not want something.”*

**Affirmation:** Three months. The walk is no longer a decision.\
**Badge:** `[03] Pattern` · **Opens:** Pattern Index, Psychology, because three months is the shortest honest pattern.\
**Record:** 27/31 days, 21 mornings, 12 care days, 19 entries on 11 days. Depth 0.91, Deep.

### 4. Body · April · *Bread*

**Practice:** One self-care act before noon.

> You turned toward the body this month. Sixteen days had some act of care in them, the most so far. Bread before letters became a rule you kept without effort. Your shoulder stopped appearing in your entries around the twentieth. You did not mention that it had stopped. The record noticed the silence.
>
> *You wrote: “I have governed my appetite better than I ever governed a room.”*

**Affirmation:** 16 days of care. The body keeps this record too.\
**Badge:** `[04] Body` · **Opens:** Needs, Dinner idea, Body, because food and energy answers now have a baseline.\
**Record:** 25/30 days, 19 mornings, 16 care days, 14 entries on 9 days. Depth 0.86, Deep.

### 5. Voice · May · *Ink*

**Practice:** Write one line in the Log before sleep. One is enough.

> You stopped answering and started writing. Forty-one entries, more than the first three months together. They grew longer after the tenth, when you began a page about a difficult friend and did not finish it. You use the word patience when you mean waiting, and the word fortune when you mean weather. The questions are shorter now because you are saying more.
>
> *You wrote: “I write to find out what I have already decided.”*

**Affirmation:** 41 entries. The story is written in your words now.\
**Badge:** `[05] Voice` · **Opens:** Arc, Story, because the Log holds enough of your own language to quote.\
**Record:** 28/31 days, 22 mornings, 14 care days, 41 entries on 18 days. Depth 0.98, Deep.

### 6. Mirror · June · *Half*

**Practice:** Reread your first letter. Answer it in one line.

> Half the year is written. In January most mornings said tired. In June most said calm. In January you wrote only after dark; in June nine entries came before noon. One thing has not moved: you still leave your boots at the door, and you still mention it. The unfinished page about the friend is finished. It took five lines.
>
> *You wrote: “I was waiting for the season to change. It was waiting for me.”*

**Affirmation:** Six months. January would recognize you, and be surprised.\
**Badge:** `[06] Mirror` · **Opens:** Journey, Indexes, because there are two halves to compare.\
**Record:** 26/30 days, 20 mornings, 13 care days, 27 entries on 14 days. Depth 0.97, Deep.

### 7. Others · July · *Table*

**Practice:** Send one message to a person you wrote about.

> You wrote less and sat with people more. Ten entries, and eight of them have someone else in them. Dinner moved later and lasted longer. The mornings after company said grateful, a word you had not used before this month. You ate outdoors when the heat allowed. Fewer lines in the Log is not less of a month.
>
> *You wrote: “A long table forgives a short temper.”*

**Affirmation:** You made room at the table. The record is quieter and warmer.\
**Badge:** `[07] Others` · **Opens:** Cohort, Connect, Community Wellness, because you know your own pattern before you see others’.\
**Record:** 24/31 days, 15 mornings, 11 care days, 10 entries on 7 days. Depth 0.66, Steady.

### 8. Weather · August · *Still*

**Practice:** Rest. The month opens whether or not you write.

> A quiet month. You were here on nine days and wrote twice, both times about the heat. That is all the record says, so that is all this letter says.
>
> *You wrote: “Too hot for opinions.”*

**Affirmation:** The month is yours either way. Nothing was lost.\
**Badge:** `[08] Weather` · **Opens:** Context, Biofield State, because a season of weather sits beside a season of moods.\
**Record:** 9/31 days, 4 mornings, 3 care days, 2 entries on 2 days. Depth 0.18, Quiet.

### 9. Practice · September · *Return*

**Practice:** Choose the one routine you would keep if you kept only one.

> You came back on the second and took the river walk the same day, as if August had been a comma. Seventeen days of care, the most so far. Nothing had to be rebuilt. The desk closed before ten on most nights and you no longer wrote about it. A routine stops being news when it becomes yours.
>
> *You wrote: “I did not begin again. I continued.”*

**Affirmation:** You returned. 22 mornings, without being asked twice.\
**Badge:** `[09] Practice` · **Opens:** Recognized Patterns, Directive, because a pattern that survives a break can be trusted.\
**Record:** 26/30 days, 22 mornings, 17 care days, 22 entries on 12 days. Depth 1.00, Deep.

### 10. Foresight · October · *Harvest*

**Practice:** Prepare on Sunday for the hour you know will be hard.

> The heavy week came in the middle of the month, as it did in February and in May. This time you saw it. You planned two early nights and moved one dinner. The mornings in that week said calm four times out of six. Eighteen days of care, the highest count yet. You are no longer surprised by yourself.
>
> *You wrote: “Fortune arrives on schedule if you have kept the schedule.”*

**Affirmation:** You saw the hard week coming, and you packed for it.\
**Badge:** `[10] Foresight` · **Opens:** Signal Bus, Quantum OS, because the record is long enough to look forward.\
**Record:** 29/31 days, 25 mornings, 18 care days, 29 entries on 15 days. Depth 1.00, Deep.

### 11. Authorship · November · *Author*

**Practice:** Edit one letter from this year. Strike a line, or add one.

> You went back and changed the record. In the February letter you struck the word tired and wrote unwilling. In the July letter you added a name. Thirty-eight entries, several of them replies to your own earlier lines. The system asked one question a day and you often answered a better one.
>
> *You wrote: “I would rather be corrected by myself than praised by anyone else.”*

**Affirmation:** You corrected the record. It is more true, and it is yours.\
**Badge:** `[11] Authorship` · **Opens:** Citizen Index, Architect, because the last tools show how the system itself works.\
**Record:** 28/30 days, 24 mornings, 17 care days, 38 entries on 17 days. Depth 1.00, Deep.

### 12. Portrait · December · *Whole*

**Practice:** Read the year on the last evening. Then write the first line of the next.

> Thirty days present, twenty-seven mornings, forty-six entries: the fullest month of the year. You gave away two coats and kept the old boots. On the shortest day you walked to the river in the dark and wrote about the light on the far bank. In January the evening was yours. By December the morning is too.
>
> *You wrote: “The door is the same. I come through it differently.”*

**Affirmation:** One year. The portrait is finished, and still open.\
**Badge:** `[12] Portrait` · **Opens:** LOT® AI, Portrait, because there is a year to speak from.\
**Record:** 30/31 days, 27 mornings, 20 care days, 46 entries on 21 days. Depth 1.00, Deep.

### The portrait

> You arrived in January with cold hands and a rule about boots. The first weeks of your record are mostly the word tired, written after dark, by someone who gave the day away and kept only the evening.
>
> Then a rhythm appeared. You learned that a desk closed before ten makes a calmer morning. You learned it in February, before the system did. In March you began to walk to the river, and the walking brought the writing with it. That was the hinge of the year. Almost everything good that followed can be traced to it.
>
> Spring belonged to the body and the voice. You ate before you worked. A shoulder stopped hurting, and you forgot to mention it. In May you wrote more than in the three winter months together, and some of it was hard. There was a page about a friend that you could not finish. In June you finished it, in five lines. It did not take much. A desk, a lamp, a page, and ten minutes nobody else had asked for.
>
> By summer the record had other people in it. Dinners grew longer and entries grew fewer, and the mornings after company said grateful. Then August came, and you wrote twice, both times about the heat. Nothing was lost in that silence. You returned on the second of September and walked to the river the same day.
>
> Autumn was the season you stopped being surprised by yourself. The heavy week came as it always comes, and you had already moved a dinner and planned two early nights. In November you corrected your own story. You struck the word tired and wrote unwilling. It was the most honest edit of the year.
>
> December was the fullest month. You gave away two coats and kept the boots. On the shortest day you walked out in the dark to look at the light on the far bank.
>
> What stayed the same: the boots, the bread, the river, the closed desk. What changed: the morning. In January it belonged to other people. Now you are awake before they need you, and the first hour is yours.
>
> The record is whole. Tomorrow it continues.

**Demo account change needed:** the live demo shows 842 active days and a 1,469-day streak, which cannot belong to a 12-month member. Use the totals above for the Usership year and keep "Citizen since June 1469" as the joke.

## 7. How to build it

**Storage.** `metadata.usership.startedAt`, set when the tag is first added, plus one new table:

```
memory_chapters
  id · userId · kind (month | season | year) · index · opensAt · closesAt
  word · letter · letterEdited · keptLine · keptLogId · affirmation
  stats (JSONB) · sourceLogIds · depth · status (ready | seen | kept)
  unique (userId, kind, index)
```

**Job.** Run hourly and close any month whose anniversary has passed in the person's time zone. The unique key makes re-runs safe and lets missed months catch up. If the AI is unavailable, write a short letter from the counts and the kept line.

**Routes.** `GET /usership/year` returns months, counts and letters. `PUT /usership/chapters/:id` saves an edit, a changed line or Keep.

| Step | Work | Result |
|---|---|---|
| 1 | Fix findings 1, 2, 7 and 8 | Memory grows again and reads the Log |
| 2 | Store the start date, add the table, count on the server | The year has a clock |
| 3 | Close job, letter writer, fallback | Letters exist |
| 4 | Months widget, month close, Story page | The person feels it |
| 5 | Open widgets by month in `System.tsx` | A real first day |
| 6 | Email each letter from month 1; season pages; badges | The year has rhythm |
| 7 | Portrait, LOT® AI, demo account | Month 12 |

Steps 1 to 4 are the smallest version worth releasing.

**Check before release:** the count starts at payment, not signup · a quiet month still delivers · running the job twice makes one letter · the kept line matches the Log exactly · a corrected letter carries into the season page and Portrait · nothing medical appears · month boundaries hold for the 31st and across time zones.

## 8. Decisions for S-2

1. **Do current members keep the full screen?** Recommended: yes. Only new members start from the bare first day, with a "Show everything" switch in Settings for anyone.
2. **When did current members start?** The start date was never stored. Recommended: set it by hand from payment records where they exist, and otherwise start the count on release day.
3. **What happens to letters if someone leaves?** Recommended: they stay readable and exportable. The story belongs to the person.
4. **Which price is right?** The feature inventory says $99 a month and the systems brief says $50.
