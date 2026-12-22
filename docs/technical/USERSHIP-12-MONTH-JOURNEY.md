<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# Usership: twelve months, twelve chapters

S-2: Vadik Marmeladov · First written 21 December 2026, updated 22 December 2026 · Branch `claude/elegant-mendel-plvqmq`, which contains `claude/elegant-mendel-z0purm`

Usership is a year. Each month the system compresses what a person wrote and did into one paragraph, and gives it back to them. After twelve months they hold a book of twelve paragraphs, and the last one is their portrait.

The first part of this is built and running on the branch: the monthly chapter, the congratulation, "Months unlocked: 3/12", the year view, and a finished year on the Machiavelli demo account. The month-by-month opening of the rest of the interface is designed below and needs your decision before it is built.

## 1. The idea

Two things move, and they are kept apart on purpose.

| | What moves it | What it does | Can it be lost? |
|---|---|---|---|
| **Time** | One month of Usership passes | Opens the next chapter | No |
| **Practice** | Log entries, Memory answers, check-ins, self-care | Decides how much the chapter has to say | No |

A month away does not break the year. The chapter says "A quiet month. The system held your place." This follows the Style Guide: no pressure from streaks, and truth over validation.

Each chapter carries one mark:

| Mark | Meaning | Rule |
|---|---|---|
| ○ | Quiet | Fewer than 5 active days |
| ◐ | Kept | 5 or more active days |
| ● | Full | 16 or more active days, using at least 3 of the 4 practices |

Clicking one button many times never fills a chapter. Days and variety do.

## 2. The year

Four seasons of three months. Each season ends with a seal, using the water badges LOT already has.

| Month | Chapter | What the person feels | Affirmation |
|---|---|---|---|
| **Opening** | | | |
| 1 | Arrival | It noticed me | You arrived, and you came back. That is the whole first month. |
| 2 | Rhythm | My days repeat on purpose | Two months. Your days have begun to repeat on purpose. |
| 3 ∘ | Pattern | It sees a shape | Three months. There is a shape here, and you drew it. |
| **Practice** | | | |
| 4 | Care | Looking after myself is normal | Four months. Looking after yourself is part of the day now. |
| 5 | Depth | I answer honestly | Five months. You have gone past the first answer. |
| 6 ≈ | Mirror | I can read myself | Half a year. You can read yourself from here. |
| **Self** | | | |
| 7 | Voice | This sounds like me | Seven months. The words in your Log sound like you. |
| 8 | Weather | Hard days pass | Eight months. Hard days pass through. You have the record. |
| 9 ≋ | Direction | I know where I am going | Nine months. What you return to is where you are going. |
| **LOT® AI** | | | |
| 10 | Dialogue | We talk both ways | Ten months. The questions are as much yours as the system's. |
| 11 | Foresight | I see it coming | Eleven months. You know what this season asks of you. |
| 12 ◉ | Portrait | This is me | One year. The portrait is yours. It keeps moving. |

## 3. How the Memory story is delivered

This is the tangible part, so it is the part that was built first.

**The morning a month closes**, the top of the System tab changes:

![Month 3 on the System tab](usership-journey/month-3.png)

1. **Month 3.** The chapter name, the seal if a season closed, the affirmation, and "Months unlocked: 3/12".
2. **Read.** The label becomes "Memory:" and one paragraph appears. Under it is the evidence: what the month held, and "2,240 words became 41."
3. **Keep.** The paragraph fades into the year. The widget returns to one quiet line until the next month.

**On every other day** there is one line, `Months unlocked: 3/12 ▪▪▪ ··· ··· ···`. It opens into the year, and any past month opens into its paragraph. The current month shows its day and its counts so far.

**The compression is recursive**, so the story deepens instead of repeating:

| Chapter | What the AI reads |
|---|---|
| Ordinary month | This month, plus the chapter before it. It says one thing that moved. |
| Months 3, 6, 9 | This month, plus its season. It names the one line that runs through all three. |
| Month 12 | This month, plus all eleven chapters. It writes the portrait. |

The paragraph is 50 to 80 words, in second person, and uses only what is in the record. It gives no advice and no diagnosis. If a month was hard, it says so gently and does not repeat the details. Chapters never appear on a real public profile.

### The finished year: Machiavelli

The demo account now shows all twelve chapters at `/u/machiavelli`, as the picture of where a new member is heading.

![Machiavelli's finished year](usership-journey/machiavelli-year.png)

His year reads in four lines:

- **Month 1.** "You arrived with one question about mornings and answered it in three words. Wine, bread, the window."
- **Month 6.** "... you stopped performing for the page."
- **Month 8.** "You kept the river walk and the evening check-in, and little else. That turned out to be enough."
- **Month 12.** "You arrived restless, with three words about bread and a window. ... The small book is finished. You still open the window first."

### Walking the year (added 22 December)

The demo account can now be read as it stood in any month. `/u/machiavelli` still opens on the finished year. **Day 1**, **Earlier** and **Later** move through it, and `/u/machiavelli?month=3` links straight to a month.

![Day 1, month 3, month 6 and month 12](usership-journey/machiavelli-walk.png)

Each chapter opens the section that shares its subject, and the spacing tightens as the system fills:

| Month | Chapter | Section that opens |
|---|---|---|
| Day 1 | | Name, city, the hour, 0/12 |
| 1 | Arrival | Memory |
| 2 | Rhythm | Weather and Sound |
| 3 | Pattern | Emotional patterns |
| 4 | Care | Biofield State |
| 5 | Depth | Core values |
| 6 | Mirror | Soul archetype |
| 7 | Voice | Memory Story, in his own voice |
| 8 | Weather | Weather Station |
| 9 | Direction | Cohort and traits |
| 10 | Dialogue | Citizen Index |
| 11 | Foresight | Indexes |
| 12 | Portrait | The full system |

Real profiles are not staged. They show every section, as before.

**The line from month one.** From month 6, each chapter carries the sentence that opened the first one: "In month 1: You arrived with one question about mornings and answered it in three words." It appears on the demo and for real members, and only when month 1 was compressed from the person's own words.

## 4. How the interface opens (proposal)

Today a new Usership member sees nearly the full cockpit on day one: every widget stack is mounted at once. That leaves nothing to evolve into. The proposal is to start bare and open a few surfaces each month. Everything listed already exists in `System.tsx`; only the order is new.

| Month | What opens | Density | Badge moment |
|---|---|---|---|
| Day 1 | Name, date, Time, Memory, Check-in, Months unlocked | breathable | First cell: `···` |
| 1 | Self-care, Breathe | breathable | `▪··` |
| 2 | Weather, Sound, Recipe | breathable | `▪▪·` |
| 3 | Planner, Pattern Insights | comfortable | `▪▪▪` and ∘ |
| 4 | Biofield Capacitor, Intentions | comfortable | |
| 5 | Psychology and My Journey views, Goal Journey | compact | |
| 6 | Mood Analytics | compact | ≈ |
| 7 | Narrative, Quantum Sign, Cosmic Update | compact | |
| 8 | Chakra Ergonomics | dense | |
| 9 | Cohort Connect, Chat Catalyst, Calendar | dense | ≋ |
| 10 | Quantum State, Pattern Recognition, Feedback | dense | |
| 11 | Contextual Prompts, Correlated Indexes | instrument | |
| 12 | Architect, System Progress | instrument | ◉ |

Three rules for this:

- **Care is never gated.** The Interventions widget stays available from day one. Support cannot wait for a month number.
- **Nobody loses a widget.** Anyone who is a member before launch keeps the full layout. Staging applies to new members only.
- **There is a way through.** One setting, "Show everything", opens the full system on request. The person has paid for it.

**Month 12 ends quiet.** When the portrait is written, the System tab opens with one sentence from LOT® AI above everything else. The year starts bare, becomes an instrument, and finishes with a single line that knows you.

## 5. More ideas, in the order I would build them

1. **Then and now.** The first form is built: the line from month one, in section 3. The next form sets the person's first answer to a question beside their latest.
2. **Chapters feed the questions.** Give the sealed chapters to the Memory Engine. Today it reads recent logs only, so by month 9 it has lost month 1.
3. **The monthly email carries the chapter.** The existing email goes only to members past three months who are active on 60% of days. A chapter email could reach everyone, including in month 1.
4. **The printed year.** Twelve paragraphs fit on one card. It could ship with the Quantum Cube, which `LOT_QI46_ENGINE.md` already promises at month 12.
5. **Year two.** The bar begins again beside the first, and month 13 reads the portrait.

## 6. Decisions for S-2

1. **Stage the interface by month for new members?** My recommendation is yes, with the three rules above. It is the largest change to the feel of the product, and it is not built for members. The demo walk in section 3 shows how it would feel. For comparison, a new member's System tab today is about 9,400 pixels tall on the first day.
2. **What is the price?** Settings and the Subscribe widget say $99 a month. The Field Manual (`About.tsx`) says $50.
3. **Can a member who leaves still read their chapters?** Right now the year is hidden without the Usership tag, and returns in full if the tag is restored. I would let people keep reading what is theirs.

## 7. What was built

| Part | File |
|---|---|
| Chapters, dates, marks, copy | `src/shared/utils/journey.ts` |
| Writing and storing chapters | `src/server/utils/usership-journey.ts` |
| Demo year | `src/server/utils/demo-journey.ts` |
| New-month widget | `src/client/components/MonthlyPulseWidget.tsx` |
| Year view | `src/client/components/JourneyYear.tsx` |
| Month walk on the demo | `src/client/components/DemoMonthWalk.tsx`, `src/client/utils/demoMonths.ts` |
| Endpoints | `GET /api/usership/journey`, `POST /api/usership/journey/read` |
| Checks | `npm run test:journey` |

How it behaves:

- **Storage.** Each chapter is one row in the Log, dated to the day its month closed. No migration is needed. "Read" status is stored on the server, so it follows the person across devices; the old widget kept it in one browser.
- **Start date.** The year starts the day the Usership tag is granted. Members from before this feature count from their join date, so a member of a year or more will see 12/12 on their first visit.
- **Cost.** One AI call per member per month. On a first visit only the newest month uses AI, and older months are stated from the record.
- **If the AI is down.** The chapter states the record plainly, claims no compression, and tries again on each visit until it has been read.
- **Story fix.** The Memory Story in Settings stopped updating once someone passed 100 answers. It now keeps up. This mattered here because an engaged member passes 100 in the first weeks.

The badge codex was not changed. The twelve month cells and four seals live in the chapters, because `/api/sync-badges` saves only three badges (day 7, 30 and 100). The other 840 exist in one browser and are lost on a new device.

## 8. Problems on the System tab

Fixed on 22 December, in one commit that applies to `master` without the rest of this work:

| Problem | Cause | Where |
|---|---|---|
| **The whole System tab was replaced by "Something went wrong. dayMs is not defined"** as soon as one signal was stored in the browser. In the code since 3 August (`1846b80`) | A constant that was never defined | `intentionEngine.ts:3332` |
| Dashboard stack crashed | A function called without its signals | `UserMetricsWidget.tsx` |
| Biofield stack crashed on the first signal | Hooks after an early return, in two widgets | `SignalStreamWidget.tsx`, `QuantumStateWidget.tsx` |
| Citizen Index stack crashed | The same | `EvolutionWidget.tsx` |
| Community stack crashed | An endless render loop while the Log loads, and a store written during render | `usePunctuationContext.ts`, `CohortConnectWidget.tsx` |

Still open:

- **Reloading twice in a minute can give a blank page.** One visit makes about 64 requests, scripts included, and the limit is 100 a minute per IP address (`src/server/index.ts`). Not counting static files would solve it. This is a security setting, so it is left for S-2.
- **97 type errors remain in the client**, and the build does not stop on them. The `dayMs` crash was one of these: the type checker had reported it all along.

## 9. Session record

**Read.** The repository holds 381 `.md` files, about 6.8 MB. I read the Style Guide, Interface Evolution, Doctrine and Lexicon in full, and the relevant parts of the Memory Engine compression, Widgets, badge, feature inventory, QI·46 and ledger documents. I searched all 381 for Usership, 12-month and monthly material. I did not read every file end to end; most are dated wiki and codex versions.

**Checked.**

| Check | Result |
|---|---|
| Server and client build | Pass, no new type errors |
| `npm run test:journey` | Pass |
| Real app on a local database: new, 3-month, lapsed and 14-month members, plus a free account | Pass |
| Five page loads at once | No duplicate chapters |
| AI down, then back (stand-in AI) | Chapter rewritten once, then stable |
| Read, Keep, then a new visit | Celebration does not return |
| Demo year on desktop and phone widths | Displays correctly |

**Not checked.**

- No chapter has been written by the real AI, because this environment has no key. Read the first few before release.
- The live site could not be reached from here, so the demo account was checked from the code.
- The tag-grant date was tested as a function, not through the admin page.

AUTHORIZED BY: S-2 // VADIK MARMELADOV
