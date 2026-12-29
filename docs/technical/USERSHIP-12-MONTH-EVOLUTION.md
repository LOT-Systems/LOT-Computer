<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# Usership: The Twelve-Month Evolution

S-2: VADIK MARMELADOV · 29 December 2026 · Version 1

A member starts with a bare screen and one sentence. Twelve months later they hold twelve paragraphs about their own life, the last of which compresses the whole year. That record is what the paid tier delivers.

**Status key.** BUILT: in this branch and tested. PROPOSED: design only, waiting for S-2.

---

## 1. The idea

Each month closes with a **chapter**: one paragraph, 50 to 90 words, made from the member's journal entries, Memory answers, check-ins and self-care. Under it sits the proof of compression:

```
Usership:    Months unlocked: 12/12

             ·  ∘  ○  □  ▣  ■  ◇  ◈  ◆  ◎  ◉  ●

             Month 9. Compass, closing Depth

             A quarter that began in rain and ended at a desk. You learned
             to let a low day be a low day, you found the one question
             under the others, and then you did something with it. [...]

             317 entries over 3 months → 70 words
```

The paragraph stays the same length while the time behind it grows. Most chapters hold one month. Months 3, 6 and 9 fold a quarter. Month 12 folds the year. This is how a member can see compression happen.

### Rules

1. **Time opens the month.** A paid month is never locked behind activity.
2. **Practice deepens it.** More entries give the chapter more to say. Nothing is scored.
3. **A quiet month is still a month.** It opens, and its chapter says so: "Nothing is owed."
4. **A written chapter does not change.** What the member read is what they keep.
5. **Only the record speaks.** Nothing is invented. With no AI, or too little to go on, the chapter states plain counts.
6. **Pain is named gently, never quoted or turned into a lesson.** Follows the PTSD protocol.
7. **Chapters are private.** They never appear on a member's public profile.

---

## 2. The year

Four acts of three months. Each act has one shape, and the shape fills. The open circle of month 3 returns in the last act and is solid by month 12.

| Month | Act | Title | Seal | What the month leans on | Line shown when it opens | Chapter covers |
|---|---|---|---|---|---|---|
| 1 | Arrival | Signal | · | One Memory answer | You arrived. That is the whole task. | 1 month |
| 2 | Arrival | Rhythm | ∘ | Morning check-ins | You came back. Returning is the practice. | 1 month |
| 3 | Arrival | Pattern | ○ | One line on what repeats | Some of this is repeating. It is yours to notice. | 3 months |
| 4 | Practice | Care | □ | One self-care moment on a hard day | You can be on your own side. | 1 month |
| 5 | Practice | Language | ▣ | Writing the way you speak | Your own words are enough. | 1 month |
| 6 | Practice | Mirror | ■ | Rereading and answering an old entry | Stand still for a moment and look. | 3 months |
| 7 | Depth | Weather | ◇ | Checking in on low days too | A low day is weather. It is not the climate. | 1 month |
| 8 | Depth | Thread | ◈ | Naming the one thread | One thing has run through all of this. | 1 month |
| 9 | Depth | Compass | ◆ | One intention | You know more about what you want than you did. | 3 months |
| 10 | Authorship | Voice | ◎ | One entry you would stand by | You can say it without the preface. | 1 month |
| 11 | Authorship | Archive | ◉ | Choosing what comes with you | What you kept is a kind of self-portrait. | 1 month |
| 12 | Authorship | Portrait | ● | Reading the year | This month does not have to sum up the others. | 12 months |

When month 12 closes, the member sees "Year 1: This is who was here." and the Portrait.

After a year, everything stays unlocked. The titles repeat as a second reading, and the row shows the latest twelve chapters.

---

## 3. What the member sees (BUILT)

| Moment | Screen |
|---|---|
| Day 1 | `Month 1:` one line and a `Begin` button |
| Any day | `Usership:` months unlocked, this month's title and focus, entries so far, next opening date |
| Month opens | `Month 4:` the line, last month's chapter, the compression count, `Open Care` |
| Label tapped | `Chapters:` twelve seals. Tap one to read its chapter |
| Year closes | `Year 1:` the Portrait |
| `/u/machiavelli` | A finished year, all twelve chapters readable |

The opening shows once per device. It never interrupts and sends no notification.

**Memory Engine.** Its questions now lean lightly toward the current month's theme, and never mention the month or the membership.

**Demo account.** The twelve chapters are fiction, set in Machiavelli's first year out of office. They show the target voice: second person, concrete, calm, no praise.

---

## 4. The interface itself, month by month (PROPOSED)

Today a member gets the full System screen, around 45 widgets, on day one. To make "barebone to LOT® AI" literal, the screen would open in stages:

| Opens in | Adds to the screen |
|---|---|
| Month 1 | Time, Weather, Usership, Memory, Check-in |
| Month 2 | Self-care, Recipe, Breathe, Sound |
| Month 3 | Mood Analytics, Pattern Insights, first quarter fold |
| Month 4 | Energy, Interventions |
| Month 5 | Intentions, Planner |
| Month 6 | Goal Journey, Narrative, half-year fold |
| Month 7 | Astrology and Psychology views, Contextual Prompts |
| Month 8 | Cohort Connect, Community |
| Month 9 | Calendar, Correlated Indexes, third fold |
| Month 10 | Quantum widgets, Pattern Recognition |
| Month 11 | Badge feed, Growth Milestones, export of all chapters |
| Month 12 | Everything, at instrument density: LOT® AI |

Not built, because it removes widgets from people who already pay for them. Recommendation: apply it to new members only, with "Show everything" in Settings.

### Further proposals, in order of value

1. **Printed year.** Twelve chapters as one PDF, or one card per month in the physical parcel.
2. **Last year beside this year.** From month 13, show the earlier chapter of the same title next to the new one.
3. **Member's own line.** One sentence the member adds under a chapter.
4. **Chapter by email.** For members who have not opened LOT when the month closes.
5. **Seals in the badge codex.** Kept separate for now: seals mark time, badges mark actions.

---

## 5. How it works

| Part | File |
|---|---|
| The twelve months, date maths, counts | `src/shared/utils/usership.ts` |
| Counting, prompt, writing and storing chapters | `src/server/utils/usership.ts` |
| Demo year | `src/server/utils/usership-demo.ts` |
| Widget; seal row and chapter reader | `src/client/components/UsershipWidget.tsx`, `UsershipYear.tsx` |
| Endpoint, members only | `GET /api/usership/evolution` |
| Checks | `yarn test:usership` |

- **Start date.** Recorded as `metadata.usershipSince` when the Usership tag is first granted. Existing members have no record, so their join date is used and marked as an estimate.
- **Storage.** One `usership_chapter` log row per chapter. No migration.
- **Cost.** One AI call per chapter, at most twelve a year per member. The month that just closed is written while the widget loads (20 second limit). Older chapters fill in one per visit.
- **AI failure.** The member sees the plain-count version. It retries after six hours.
- **What the AI reads.** Up to 60 entries, journal first (40), sent to the AI engine already in use for Memory.
- **What counts as writing.** Recipe suggestions and "Skipped prompt" lines are saved as notes by the system. They are excluded, so a member is never told they wrote something they did not.
