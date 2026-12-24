<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# The Usership Year

**From a blank page to LOT® AI in twelve months**

Session: 2026-12-24 · Branch: `claude/elegant-mendel-2zpcyc` · For: S-2

---

## 1. The idea

A member pays for twelve months. On day one the system knows nothing about them. On day 365 it is made of them.

The proof has to be something the member can hold, so each month ends with an object: **one chapter**, written from their own log, with a name, a badge and a line of affirmation. They press **Keep**, and it becomes a permanent entry in their Log. Twelve chapters make the year.

Three rules hold it together:

1. **Time opens the month. The log gives it weight.** No month is ever locked for low activity. A quiet month still gets its chapter: "Nothing was written, and the page was kept for you."
2. **Each month the story learns to read one more thing.** Month 1 can only count days. Month 3 finds the word you return to. Month 8 names you. This is the evolution the member feels.
3. **The story only says what the log can prove.** Chapters are counted, not generated. They are the same on every device and need no AI key.

## 2. The twelve months

Four seasons of three months. **Built** means working on this branch. The UI column is a proposal (section 5).

### Season I: Arrival. You talk, it listens.

| | Month | Badge | What the chapter learns to say (built) | What the UI opens (proposed) |
|---|---|---|---|---|
| 1 | **Blank Page** | ∘ | "You wrote 7 entries." | Clock, weather, Memory, Log, check-in. Nothing else. |
| 2 | **Rhythm** | ∘∘ | "You came most often in the evening." | Planner, Intentions, Breathe |
| 3 | **Vocabulary** | ∘∘∘ | "The word that kept returning was 'fortune'." | Journal Reflection, Narrative |

### Season II: Pattern. It notices.

| | Month | Badge | What the chapter learns to say (built) | What the UI opens (proposed) |
|---|---|---|---|---|
| 4 | **Care** | ≈ | "You took care of yourself 21 times." | Self-care practice view, Energy Capacitor |
| 5 | **Weather** | ≈≈ | "The sky over most of it: light rain." | Mood Analytics, Chakra Ergonomics |
| 6 | **Mirror** | ≈≈≈ | "Month 1 held 9 days. This one held 24." | Pattern Insights, first half beside the second |

### Season III: Voice. It speaks back.

| | Month | Badge | What the chapter learns to say (built) | What the UI opens (proposed) |
|---|---|---|---|---|
| 7 | **Depth** | ≋ | "Your longest entry was December 10, 1,513 words." | `/qi`: ask the system about your own record |
| 8 | **Name** | ≋≋ | "The name for how you live: The Strategist." | Archetype, Cohort Connect |
| 9 | **Return** | ≋≋≋ | "You were away 12 days, and you came back." | Goal Journey, Recovery |

### Season IV: System. It is yours.

| | Month | Badge | What the chapter learns to say (built) | What the UI opens (proposed) |
|---|---|---|---|---|
| 10 | **Seasons** | ● | "Your fullest month so far is Month 7, Depth." | Quantum State, Correlated Indexes |
| 11 | **Foresight** | ●● | "Sunday is your most regular day." | Calendar and Contextual Prompts that prepare the week |
| 12 | **LOT® AI** | ●●● | "Across the year: 234 days, 38,950 words." | The full system, and the `/u/` page as a finished portrait |

## 3. How the memory compresses

The same year exists at four sizes. Each is made from the one above it.

```
THE LOG        every entry, check-in, answer and act of care
   ↓
CHAPTER        one short paragraph a month
   ↓
SENTENCE       12 months: 234 days, 38,950 words, 201 acts of care.
   ↓
LINE           ∘ ○ ○ ○ ● ● ● ● ∘ ● ● ●
```

The **year line** is the signature of the product: a person's year in twelve characters. It is drawn from days present in each month.

| Mark | Days present |
|---|---|
| `·` quiet | 0 |
| `∘` light | 1–9 |
| `○` steady | 10–19 |
| `●` deep | 20 or more |
| `–` | not written yet |

A chapter opens with days present, then adds up to three sentences: that month's new reading first, then the most recent earlier ones. If the log can't support a sentence, it is left out.

Kept chapters also feed the Memory Engine prompt, so a whole month reaches the next question in a few lines.

## 4. What the member sees

**Day 1**

```
Months unlocked:    1/12
                    Blank Page. The page is empty. Whatever you
                    write here, the system keeps.
                    Day 1. Month 2 opens in 31 days.
```

**The day a month closes.** The chapter waits here until it is kept.

```
Month 3:            Vocabulary ∘∘∘
                    You were here 17 days. The word that kept returning
                    was "fortune". You came most often in the evening.
                    Your words are doing the work. Keep choosing them.
                    [ Keep ]
```

**The rest of the month.** Tapping the label cycles three views.

```
Months unlocked:    4/12                      → Chapters: → Year:
```

**Month 12.** `/u/machiavelli` now shows a finished year: 12/12, the year line, and twelve chapters to tap through. Its quiet ninth month is deliberate. A real year has one, and the page should show that coming back counts.

### Care in the wording

- If more than half of a month's check-ins were hard ones, the affirmation becomes "This was a heavy month. You kept the record anyway."
- Notes containing words of loss or distress never supply the returning word. The word list is English only today.
- The returning word is found by comparing a member with their own past months, so it works in any language.

## 5. Decisions for S-2

1. **Should day one really be bare?** Today a new member sees every widget at once, which hides the evolution. Recommendation: open widgets by month, following the last column in section 2, **only for members who join after launch**, so nobody loses something they already have. Not built, because it changes what paying members see.
2. **Should members be able to publish their year on `/u/`?** Only the demo account shows it. Recommendation: a setting that is off by default, sharing the line and badges but not the chapters, because chapters can contain a word from a private journal.
3. **When did current members start?** New members are stamped when the tag is granted. Everyone else counts from the day they joined LOT, so a long-time free user who subscribed recently would show too many months. Recommendation: set `usershipStartedAt` for current members before release.
4. **What happens in month 13?** Today the year stays at 12/12. Recommendation: a second line under the first, so Year 2 is read against Year 1.

## 6. Ideas for later

- **Season letters:** at months 3, 6, 9 and 12, three chapters fold into one letter by email. The monthly email job already exists.
- **LOT® AI voice from month 7:** the AI rewrites the counted facts in its own voice, with the counted version as the fallback.
- **The printed year:** at month 12, twelve chapters on one sheet, shipped with a LOT® delivery.

---

## 7. Session record

### Found

- **The monthly widget shipped on 2026-07-07 never appeared for anyone.** It read `joinedAt`, which `/api/me` does not send, so its month was always 0. It is replaced here.
- **The board profile and assembly phase are missing on real `/u/` pages.** The queries in `public-api.ts` name a table `"Logs"` (it is `logs`) and cast `tags` to `jsonb`, which fails when the column is a text array. Not fixed: the repair would start showing "Total invested" publicly on every member's page, and the README promises payment information is never shared.
- **One System page load makes 48 requests against a limit of 100 per minute per IP** (measured locally). A third load inside a minute gets errors.

### Built

| File | Change |
|---|---|
| `src/shared/constants/usership-year.ts` | The twelve months: names, badges, wording |
| `src/server/utils/usership-year.ts` | Turns a log into chapters |
| `src/server/utils/usership-year-demo.ts` | Machiavelli's finished year |
| `src/server/routes/api.ts` | `GET /api/usership/year`, `POST /api/usership/year/keep` |
| `src/server/routes/admin-api.ts` | Stamps the start date when Usership is first granted |
| `src/server/utils/memory.ts` | Kept chapters reach the Memory prompt |
| `src/client/components/UsershipYearWidget.tsx` | The widget. Replaces `MonthlyPulseWidget.tsx` |
| `PublicProfile.tsx`, `Logs.tsx`, `System.tsx`, `queries.ts` | Wiring |
| `scripts/tests/test-usership-year.ts` | 14 checks |

No migration is needed. Badges belong to the chapters and are separate from the 843-badge engine.

### Checked

- Engine: 14 of 14 pass (`npx tsx scripts/tests/test-usership-year.ts`)
- Types: no new errors. Server 7 before and after, client 111 before and 108 after. The rest were already there.
- Real app on a temporary Postgres: day 1, month 4, Keep, reload, Log entry, non-member refused, demo page on desktop and phone.
- Not checked: the live site (blocked from this environment), a real member's data, and the AI prompt with a kept chapter in it.

### Read

The repository holds 6.8 MB of Markdown, too much to read in full in one session. Read closely: the style guide, interface evolution, doctrine, benchmark protocol and latest session report. The rest was searched for Usership, monthly and Machiavelli references.
