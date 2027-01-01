# The Usership Year

Twelve months from a barebone UI to LOT® AI.
S-2: VADIK MARMELADOV · 2026-12-30, revised 2027-01-01

## The idea

A member pays for a system that does not know them yet. Each month it opens one more part of itself and hands back one paragraph: their month, compressed from what they wrote, answered and practiced. Every third month those paragraphs fold into one. After a year they hold twelve months, four seasons, one paragraph for the whole year, and a full instrument.

Three rules hold it together:

1. **Time opens a month.** Nobody is locked out for a bad month.
2. **Practice deepens it.** Journal entries, check-ins, self-care and Memory answers fill the month's cell and give the story its material.
3. **Care is never locked.** Check-in, self-care, Memory, breathing and supportive interventions are open from the first day.

## The twelve months

Seasons follow the four chapters already in the Interface Evolution system. Badges continue its water marks.

| # | Name | Badge | Affirmation | The month asks for | The System tab opens |
|---|---|---|---|---|---|
| | **Awakening** | | | | |
| 1 | Arrival | ∘ | You arrived. That is the whole task. | One check-in each morning. | Memory, check-in, self-care, Log |
| 2 | Rhythm | ∘∘ | You came back. A rhythm is only that, repeated. | Check in, then set one intention. | Recipes, intentions, planner |
| 3 | Pattern | ∘≈ | What repeats is now visible to you. | Name the mood before you explain it. | Pattern insights, mood analytics, context prompts |
| | **Exploration** | | | | |
| 4 | Depth | ≈ | You wrote past the first sentence. | Three lines in the Log, on any evening. | Narrative, goal journey |
| 5 | Body | ≈∘ | You listened before the body had to repeat itself. | One self-care practice before noon. | Energy, ergonomics |
| 6 | Mirror | ≈≈ | Half a year. You can recognize yourself in it. | Read an old entry. Answer it. | Citizen Index, interface evolution, metrics |
| | **Integration** | | | | |
| 7 | Kin | ≈≋ | Care that began with you now reaches someone else. | Send one kind message in Sync. | Community pulse, cohort, conversations |
| 8 | Direction | ≋ | You know which way you are walking. | Put one good thing on the calendar. | Calendar, correlated indexes |
| 9 | Coherence | ≋∘ | What you feel, write and do have started to agree. | Check in, care, write. The same day, once a week. | Biofield state, signals, integrity |
| | **Mastery** | | | | |
| 10 | Foresight | ≋≈ | You see the hard week before it arrives. | Rest one day earlier than you need to. | Quantum engine, AI feedback |
| 11 | Authorship | ≋≋ | The story is in your handwriting. | Write one entry to the person who arrived. | Statistics, cosmic update, quantum sign |
| 12 | LOT® AI | ≋≋≋ | One year. The system knows you because you told it. | Keep the routine that kept you. | Architect, system progress, the full instrument |

Text, badges and names live in one file: `src/shared/constants/usership-year.ts`.

## What the member sees

**A new month** greets them at the top of System: name, badge, affirmation, last month's story, what opens, and one button. Pressing it writes a `MONTH [3]:` line into their Log, so it is remembered on every device.

**A season closes** after months 3, 6 and 9. The next greeting also carries the three stories folded into one: "Awakening, three months in one".

**The year closes** the day month 12 ends. The greeting is the whole year in one paragraph, and the button says "Keep the year". It writes `YEAR [1]:` into the Log. A member who has already passed twelve months receives this first, instead of a month opening.

**The rest of the month** the widget is quiet. Clicking the label turns it:

```
Month 3:    Pattern ∘≈
            Name the mood before you explain it.

            Months unlocked: 3/12
            ■ ■ □ · · · · · · · · ·

            Next: one self-care practice. Month 4 in 26 days.

Story:      The month's paragraph, with Earlier and Later.
            "Month 1. 43 entries, compressed to 36 words."

Season:     The folded paragraph, with Earlier and Later. Appears from month 4.
            "Arrival, Rhythm, Pattern. 3 stories, folded to 52 words."

Year:       Unlocked months by name and badge. The rest stay unnamed.
```

"Next" suggests whichever practice has been quietest this month.

| Cell | Meaning | Rule |
|---|---|---|
| `·` | Not yet open | |
| `□` | Open | The month has arrived |
| `▣` | Kept | 8 active days, 2 kinds of practice |
| `■` | Deep | 20 active days, all 4 kinds |

## How a month becomes a paragraph

1. The month runs from the member's start date to the same day next month, turning at their local midnight.
2. When it closes, up to 48 entries, spread evenly across the month, go to the existing AI engine.
3. It returns one paragraph of 70 to 110 words addressed to "you". The prompt forbids invention, diagnosis and retelling painful details.
4. The paragraph is saved once and does not change afterwards.
5. If the engine is unavailable, or there are fewer than 5 entries, a factual paragraph is composed from the real counts. A quiet month says so, kindly.

### The four layers

| Layer | Made from | Length | Arrives |
|---|---|---|---|
| Entries | The member | As written | Any day |
| Month | Up to 48 entries | 70 to 110 words | When the month closes |
| Season | Its three month stories | 40 to 60 words | After months 3, 6, 9, 12 |
| Year | The four seasons | 50 to 80 words | After month 12 |

Each layer reads only the layer below it, so a season never reaches back into raw entries. The fold is asked to say what changed between the first story and the last, and to keep one concrete detail.

The visit that closes the year makes three AI calls in order: month 12, Mastery, Year One. They share one 20-second limit. If it runs out, the factual version is shown and the next visit continues where it stopped.

For an existing member, AI writes only the latest completed month, the latest completed season and, once complete, the year. Earlier ones use the factual version, which avoids up to fourteen AI calls on a first visit.

## The Year Book

The year as an object. One printable A5 document that gains a page every time a month closes.

| When | What the member holds |
|---|---|
| Month 1 | A cover, and "Page 1 is being written." The button to open it appears with the first story |
| Months 2 and 3 | Their first two month pages |
| Month 4 | Three month pages, and the first season page in front of them |
| Months 5 to 12 | One more page a month, one more season page after months 6 and 9 |
| Year closed | 19 sheets: cover, the year, four seasons, twelve months, a closing line |

Each month page carries its name, badge, dates, affirmation, story and, at the foot, what was practiced. It reads from the top down, like the demo: the year, a season, its months.

- **Opened from** the Story and Year views of the Month widget. The monthly greeting says "Page 3 of 12 is in your book."
- **Private.** Served only to its owner at `GET /api/usership/book`, never cached. It contains stories and counts, no journal entry.
- **Demo:** the button under Year One on `/u/machiavelli`, or `/api/public/demo/year-book`.
- **No AI call.** It prints the stories already kept.

Code: `src/server/utils/usership-book.ts`.

Endpoint: `GET /api/usership/year`, Usership only. Stories are private to their owner.

## Who starts barebone

Only members whose Usership is granted **after** this ships. Granting the tag in admin now records `usershipStartedAt`, and that date drives the layout.

Current subscribers, R&D and admins keep the full layout. Their year is counted from the day they joined, because no paid start date was ever stored.

Admins can preview any month of the layout at `/?month=1` to `/?month=12`.

## Demo: Machiavelli

`/u/machiavelli` shows a completed year, read from the top down: 1,162 entries, 12 months in 777 words, 4 seasons in 215, 1 year in 59. The page opens on the year; any season or month can be clicked. The stories are fiction, loosely after his letter to Vettori of 10 December 1513. A man exiled to a farm waits for a letter from the city, and ends the year keeping a routine for himself.

## Decisions for S-2

1. **Is barebone right at $99?** The first month shows less than members get today. The alternative is to keep every widget open and let only the stories and badges unfold. To switch, make `getLayoutMonth` return 12.
2. **What happens in month 13?** Today the year stays at 12/12 with all stories readable. Suggested: Year Two, with quarterly stories instead of monthly.
3. **Should members be able to show months on their public profile?** Currently only the demo does.

## Next steps, in order

1. **Read real AI folds.** Only stand-in text has been through the pipeline.
2. **Email.** Send the same monthly paragraph, so mail and widget tell one story.
3. **Memory questions that know the month.** Pass the month's theme to the question generator.
