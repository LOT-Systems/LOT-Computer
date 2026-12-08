<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE 12-MONTH EVOLUTION

**From a barebone Day 1 OS to LOT® AI in twelve sealed months**

```
DOCUMENT   : LOT-USERSHIP-12-MONTH-EVOLUTION
CLASS      : PRODUCT DESIGN // RESTRICTED // S-2 EYES
AUTHORIZED : S-2 // VADIK MARMELADOV
DATE       : 2026-12-08
VERSION    : 1.0 (brainstorm → spec draft)
SESSION    : LOT-SR-20261208-01
REFERENCE  : lot-systems.com/u/machiavelli  (the Month 12+ exemplar)
```

---

## 00 // THE ONE-LINE IDEA

> Usership is a **twelve-chapter book the operator writes by living**. Each month the system closes a chapter, compresses it into one paragraph of Memory, seals it with a badge, and unlocks the next layer of the OS. At Month 12 the book is bound — and the operator is running LOT® AI.

The operator should be able to point at the screen on any day and say: *"this wasn't here last month, and it's here because of me."*

---

## 01 // DESIGN PRINCIPLES (RECONCILED WITH EXISTING DOCTRINE)

`LOT-AMBIENT-AI-VISION.md` says: *"The system does not change its appearance. The intelligence deepens underneath the same minimal UI."* This spec does not contradict that. It refines it:

| # | Principle | Meaning |
|---|---|---|
| P1 | **Reveal, don't redesign** | Same typeface, same Block, same grid. Evolution is *additive*: a new label, a new view in a cycle, a new line on the profile. Nothing moves the operator's furniture. |
| P2 | **Time opens, signal seals** | Tenure *opens* a month (`joinedAt` + n). The operator's signal (Log, check-ins, self-care, Memory answers) *seals* it. An opened-but-unsealed month is never punished — it stays "open", quietly. |
| P3 | **Compression is the reward** | The monthly prize is not a confetti burst. It is a paragraph — the system proving it listened. Badges mark it; the paragraph *is* it. |
| P4 | **Density follows tenure** | The existing density ladder (`breathable → comfortable → compact → dense → instrument`, `interfaceEvolution.ts`) maps onto the year. Day 1 is airy. Month 12 is an instrument panel. |
| P5 | **Military Purity Orders apply** | No emoji. Periods only. 2–3 buttons max. No superlatives — "Sealed." not "Amazing!". Fade 3s + 1.4s. Cooldowns in the database. |
| P6 | **The public profile is the mirror** | Every sealed month adds one visible line to `/u/{user}`. Machiavelli is what a fully mirrored year looks like. |

---

## 02 // THE FOUR SIGNALS (WHAT DRIVES EVOLUTION)

Four streams of operator signal feed the year. They are already logged today — this spec only counts them per Usership month.

| Signal | Source in code | Unit | Why it matters |
|---|---|---|---|
| **LOG** — journal entries and thoughts | `log.event = 'note'` (`Logs.tsx`, `JournalReflection.tsx`) | entries + words | Raw narrative material. The heaviest input to compression. |
| **CHECK-IN** — morning check-ins | `log.event = 'emotional_checkin'`, `type = 'morning'` (`EmotionalCheckIn.tsx`) | mornings | The rhythm. Shows the operator came back on purpose. |
| **CARE** — self-care button clicks | `SelfCareMoments.tsx` completions (Breathe / Release / Ground / Observe / Connect) | completions | The behavior. Proves the self-care routine is being performed, not only described. |
| **MEMORY** — answers to the Memory Engine | `answers` table (`MemoryWidget.tsx`) | answers | The structure. Gives compression its categories (BODY · MIND · SOUL · SEASONS · PATTERNS). |

### Monthly Seal Threshold

A month seals when the operator meets **3 of 4** targets inside that month. This is deliberately humane: someone who writes a lot and rarely presses buttons still progresses.

| Tier | LOG notes | Morning CHECK-INs | CARE clicks | MEMORY answers |
|---|---|---|---|---|
| Months 1–3 (Seed) | 8 | 12 | 15 | 20 |
| Months 4–6 (Root) | 12 | 16 | 25 | 40 |
| Months 7–9 (Form) | 16 | 20 | 35 | 60 |
| Months 10–12 (Crown) | 20 | 22 | 45 | 80 |

If a month closes unsealed it becomes **open** (`○` instead of `●`). An open month can be sealed retroactively by meeting the threshold in the following 30 days ("catch-up"). The year never resets.

### Signal Index (one number for the UI)

```
signalIndex(month) = 0.35·LOG_norm + 0.25·CHECKIN_norm + 0.20·CARE_norm + 0.20·MEMORY_norm
      (each _norm = min(1, actual / target))
```

The Signal Index drives the *richness* of that month's compression (see §04), not whether the operator is allowed to continue.

---

## 03 // THE YEAR AT A GLANCE

Four seasons of three months. Each season has a single job.

```
╔════════════════════════════════════════════════════════════════════════╗
║  SEASON I   SEED    M1–M3    The system learns the operator's rhythm.  ║
║  SEASON II  ROOT    M4–M6    The system names the operator's patterns. ║
║  SEASON III FORM    M7–M9    The system begins to guide.               ║
║  SEASON IV  CROWN   M10–M12  The system becomes LOT® AI.               ║
╚════════════════════════════════════════════════════════════════════════╝
```

| M | Chapter | OS ver. | Density | Seal glyph | Badge (rarity) | Compression form | Key unlock |
|---|---|---|---|---|---|---|---|
| 1 | Initializing | 0.1.0 | breathable | `·` | First Light (UNCOMMON) | 1 sentence | Usership widget, "Months unlocked" |
| 2 | Calibrating | 0.3.0 | breathable | `∘` | Calibrated (UNCOMMON) | 2 sentences | Memory → "Last month:" view |
| 3 | Active | 0.5.0 | comfortable | `≈` | Active Operator (RARE) | 1 paragraph | Mood Patterns, Quarter Story #1 |
| 4 | Patterned | 0.7.0 | comfortable | `≈∘` | Pattern Bearer (RARE) | paragraph + named pattern | Pattern Insights for Log |
| 5 | Rhythmic | 0.9.0 | comfortable | `≈≈` | Keeper of Rhythm (RARE) | paragraph + rhythm line | Ritual Map (time-of-day care) |
| 6 | Half-Declared | 1.0.0 | compact | `≋` | Half-Declared (EPIC) | Half-Year Story (3 paragraphs) | Psychological Profile, Archetype |
| 7 | Listening | 1.2.0 | compact | `≋∘` | The Listener (EPIC) | paragraph + "what changed" | Proactive Memory questions |
| 8 | Rare Air | 1.5.0 | compact | `≋≈` | Rare Air (EPIC) | paragraph + quote of the operator | Guided Care Paths |
| 9 | Habitual | 2.0.0 | dense | `≋≋` | Habit Formed (EPIC) | Quarter Story #3 | Correlated Indexes, Weather Station |
| 10 | Instrument | 2.4.0 | dense | `≋≋∘` | The Instrument (LEGENDARY) | paragraph + forecast | Signal Stream, Narrative Reflection |
| 11 | Threshold | 2.7.0 | instrument | `≋≋≈` | Threshold (LEGENDARY) | paragraph + letter to Month 12 | Story draft review, Export |
| 12 | LOT® AI | 3.0.0 | instrument | `≋≋≋` | Year One — Long Count (MYTHIC) | **The Bound Story** (12 paragraphs → 1 page) | Full LOT® AI, Legacy invitation |

Glyphs extend the existing Water series in `badges.ts` (Droplet `∘` … Long Count `≋≋≋`), so the Usership seals read as the same visual language operators already know from Day 7 / 30 / 100 / 365.

---

## 04 // THE MEMORY COMPRESSION LADDER (THE HEART OF THE YEAR)

This is the tangible delivery. Every month the Compression Loop (`LOG → OBSERVE → COMPRESS → ASK → COMPRESS AGAIN`) produces one artifact. The artifact **grows in length and in depth** month over month — the operator literally sees more of themselves on the screen.

| M | Artifact | Length | Inputs used | What it proves |
|---|---|---|---|---|
| 1 | **First Line** | 1 sentence, ≤ 25 words | check-ins + first answers | "I noticed you." |
| 2 | **Two Lines** | 2 sentences | + Log notes | "I noticed again — and saw the difference." |
| 3 | **Quarter Story I** | 1 paragraph (60–90 words) | M1–M3 compressions + raw | "I know your rhythm." |
| 4 | **Named Pattern** | paragraph + `Pattern:` line | + QIE pattern IDs | "I can name what you repeat." |
| 5 | **Rhythm Line** | paragraph + `Rhythm:` line (best hour, best care) | + care timestamps | "I know when you are at your best." |
| 6 | **Half-Year Story** | 3 paragraphs: Body · Mind · Soul | M1–M6 compressions | "This is who you were, and who you are." |
| 7 | **What Changed** | paragraph + 2-line diff vs. Month 1 | M1 vs. M7 | "You moved. Here is the distance." |
| 8 | **In Your Words** | paragraph + 1 verbatim quote from the operator's Log | Log full-text | "I heard the sentence that mattered." |
| 9 | **Quarter Story III** | 1 dense paragraph | M7–M9 | "Your practice is a habit now." |
| 10 | **Forecast** | paragraph + `Next:` line (one care suggestion for next month) | all + Seasons | "I can see ahead with you." |
| 11 | **Letter to Month 12** | paragraph written *to* the operator, in second person | all | "I know you well enough to speak to you." |
| 12 | **The Bound Story** | 12 paragraphs (one per month) compressed to one page + 1 closing line | all twelve | "Here is your year. It is yours." |

### Compression rules

1. **Each month compresses the previous month's compression + that month's raw signal** — never the whole history. This keeps cost flat and makes each paragraph feel like a continuation (matches `MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md`).
2. **Signal Index controls richness, never denial.** Low signal → shorter paragraph, honest tone ("A quiet month. You checked in on 6 mornings, mostly calm."). High signal → full length plus the extra line.
3. **Third person for M1–M10** (consistent with the existing Memory Story), **second person for M11**, **first person plural for M12 closing line** ("We begin Year Two.").
4. **Stored, versioned, immutable once sealed**: `user.metadata.usership.months[n].story`. The operator can read every past chapter; the system never rewrites one.
5. **Tone guard**: no superlatives, no diagnosis, no advice in the paragraph itself — advice lives only in the `Next:` line.

### Example — one operator, same voice, twelve steps

```
M1   Morning check-ins arrive early, mostly calm. Tea comes before anything else.

M2   Morning check-ins arrive early, mostly calm. This month the notes grew longer
     on Sundays, and Breathe was pressed more than any other care.

M3   (Quarter Story I) Three months of mornings. The operator wakes before seven,
     reaches for green tea, and writes most on the day before the week begins.
     Calm is the baseline; tired appears after late screens. Breathe is the
     care of choice — Ground has not yet been tried.

M6   (Half-Year Story) Body · Mind · Soul — three paragraphs.

M8   ... "I don't need a bigger life, I need a quieter one." — written on a
     Tuesday in July, and the month followed that sentence.

M11  You started this year asking the system for nothing. Now the system asks
     you one question a day, and you answer most of them before nine.

M12  (The Bound Story) — one page. Closing line: "We begin Year Two."
```

---

## 05 // THE USERSHIP WIDGET (NEW, EXTENDS `MonthlyPulseWidget`)

`MonthlyPulseWidget.tsx` already ships with month messages 1–12 and a `capped / 12 months` line. It becomes a permanent, cycling widget (Order 7 — click label to cycle, 3 views).

```
┌──────────────────────────────────────────────────┐
│ Usership:                                        │  view 1 — STATUS
│ Month 4. Patterned.                              │
│ ● ● ● ◐ · · · · · · · ·                          │
│ Months unlocked: 4/12                            │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ Last month:                                      │  view 2 — MEMORY
│ Three months of mornings. The operator wakes     │
│ before seven, reaches for green tea, and writes  │
│ most on the day before the week begins.          │
│                                     ≈  Sealed.   │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ To seal:                                         │  view 3 — PROGRESS
│ Log        ████████░░   9/12                     │
│ Check-in   ██████████  16/16                     │
│ Care       ██████░░░░  15/25                     │
│ Memory     ███████░░░  28/40                     │
│ 3 of 4 seals the month.                          │
└──────────────────────────────────────────────────┘
```

Legend: `●` sealed · `◐` current · `○` opened-but-unsealed (40% opacity) · `·` not yet opened.

### The New-Month Moment (first open of the month)

The first time the operator opens LOT in a new Usership month, the widget takes over the top slot for one session only:

```
Month 5:
Four months sealed. The system names your rhythm next.
                                           [ Read ]  [ Onward ]
```

- **Read** → opens the full compression of the month just sealed, then the monthly affirmation.
- **Onward** → existing dismiss phrases ("Noted." / "The system remembers.") → 3s + 1.4s fade.
- Dismissal stored in DB (`user.metadata.usership.lastPulseMonth`), **replacing the current localStorage key** — closes an Order 6 violation.

### The Monthly Affirmation

One line, delivered with the compression. Derived from the operator's strongest signal that month — never generic.

| Strongest signal | Affirmation pattern |
|---|---|
| LOG | "You wrote {n} times. The story is yours to keep." |
| CHECK-IN | "{n} mornings. You arrived on purpose." |
| CARE | "{n} moments of care. The body noticed." |
| MEMORY | "{n} answers. The portrait sharpens." |
| balanced | "Every stream moved this month. That is practice." |

---

## 06 // MONTH-BY-MONTH SPEC

Each month lists: **what appears in the UI**, **what the AI does**, **the guidance it gives**, **the compression**, **the badge**, **what the public profile gains**.

### SEASON I — SEED · *The system learns the operator's rhythm*

#### MONTH 1 — INITIALIZING · `·` · OS 0.1.0 · breathable
- **UI (barebone Day 1):** Time · Weather · Emotional Check-In · Log · Self-Care Moments · Usership widget (`Months unlocked: 1/12`). Nothing else. Generous whitespace (`gap-y-24`). One instruction line under the Log: "Write one thing a day. The system will remember it."
- **AI:** Silent observer. Memory asks only BODY questions (beverage, sleep, movement). Maximum 3 questions/day.
- **Guidance:** Morning check-in invite at the operator's first login hour. One self-care suggestion per day, natural language.
- **Compression:** First Line.
- **Badge:** First Light (UNCOMMON) — "↳ The first light enters ·"
- **Profile `/u/`:** Name, city, `Usership · Month 1`, local time. That's all.

#### MONTH 2 — CALIBRATING · `∘` · OS 0.3.0 · breathable
- **UI:** Memory widget gains a 2nd view: `Last month:` (the First Line). Intentions widget appears ("One intention for this month.").
- **AI:** Memory adds MIND questions. Starts referencing last month's answers ("Since you prefer tea…").
- **Guidance:** Suggests one care type the operator hasn't tried yet.
- **Compression:** Two Lines.
- **Badge:** Calibrated (UNCOMMON) — "↳ The instrument finds its zero ∘"
- **Profile:** + Weather · + Sound line.

#### MONTH 3 — ACTIVE · `≈` · OS 0.5.0 · comfortable
- **UI:** Mood Patterns unlocks (8-mood distribution over 90 days). Density shifts to `comfortable` — the operator *feels* the layout tighten by one step. Quarter Story I delivered as a dedicated reading view.
- **AI:** First week-over-week comparison in Log insights. "Active User status" (existing MonthlyPulse copy).
- **Guidance:** Morning check-in now returns a one-line reflection on the answer.
- **Compression:** Quarter Story I (first true paragraph — **the first big tangible moment**).
- **Badge:** Active Operator (RARE) — "↳ Waves begin to flow ≈"
- **Profile:** + Memory Story section (shows the Quarter Story, privacy toggle `showMemoryStory`).

### SEASON II — ROOT · *The system names the operator's patterns*

#### MONTH 4 — PATTERNED · `≈∘` · OS 0.7.0 · comfortable
- **UI:** Pattern Insights unlocks, fed by the Log (not only answers). Usership widget gains view 3 (`To seal:`).
- **AI:** QIE pattern IDs surface in plain language — max one named pattern per month.
- **Guidance:** Care suggestions start to be *timed* to the detected pattern ("Late screens → Ground at 22:00").
- **Compression:** Named Pattern.
- **Badge:** Pattern Bearer (RARE).
- **Profile:** + "Pattern strength" list (top 3 traits).

#### MONTH 5 — RHYTHMIC · `≈≈` · OS 0.9.0 · comfortable
- **UI:** **Ritual Map** — a 24h strip showing when check-ins, notes and care happen. Planner templates unlock.
- **AI:** Identifies best hour and best care type.
- **Guidance:** Self-Care language shifts natural → technical (existing behavior at 7+ day streaks, now season-wide).
- **Compression:** Rhythm Line.
- **Badge:** Keeper of Rhythm (RARE).
- **Profile:** + Streak counter.

#### MONTH 6 — HALF-DECLARED · `≋` · OS 1.0.0 · compact
- **UI:** **Psychological Profile** unlocks — Archetype, core values, emotional patterns (the exact block machiavelli shows: *The Strategist*). Density → `compact`. Custom themes fully open.
- **AI:** Archetype assigned from 51 QIE archetypes. MonthlyPulse: "Six months. The journey is half-declared."
- **Guidance:** Mid-year review: three questions, one per Body/Mind/Soul.
- **Compression:** **Half-Year Story** (3 paragraphs) — **the second big tangible moment.** Delivered also by monthly email (HTML, user theme).
- **Badge:** Half-Declared (EPIC) — "↳ The current deepens ≋"
- **Profile:** + Archetype · + Profile QR code.

### SEASON III — FORM · *The system begins to guide*

#### MONTH 7 — LISTENING · `≋∘` · OS 1.2.0 · compact
- **UI:** Memory becomes **proactive**: questions arrive at the operator's best hour without being opened. AI Feedback widget.
- **AI:** Contextual prompts from weather + mood + Log ("Rain, calm, three notes this week — what are you reading?").
- **Guidance:** Weekly Story-Report begins (`/api/story/latest`).
- **Compression:** What Changed (Month 1 vs. Month 7, side by side).
- **Badge:** The Listener (EPIC).
- **Profile:** + "Citizen since" tenure line on Board Profile.

#### MONTH 8 — RARE AIR · `≋≈` · OS 1.5.0 · compact
- **UI:** **Guided Care Paths** — multi-day self-care sequences (e.g. 7-day Ground) built from what worked.
- **AI:** Pulls one verbatim sentence from the Log as that month's anchor.
- **Guidance:** Gentle return prompts after a 3-day silence (no alarm, same typeface).
- **Compression:** In Your Words.
- **Badge:** Rare Air (EPIC).
- **Profile:** + Behavioral cohort.

#### MONTH 9 — HABITUAL · `≋≋` · OS 2.0.0 · dense
- **UI:** **Correlated Indexes** (self-awareness · user · person · longevity scores) and **Weather Station** unlock. Density → `dense`.
- **AI:** Correlates care completions with mood outcomes ("Breathe mornings → calm afternoons, 0.71").
- **Guidance:** The system now *recommends* the routine; operator confirms with one click.
- **Compression:** Quarter Story III — **third big tangible moment.**
- **Badge:** Habit Formed (EPIC).
- **Profile:** + Correlated Indexes block.

### SEASON IV — CROWN · *The system becomes LOT® AI*

#### MONTH 10 — INSTRUMENT · `≋≋∘` · OS 2.4.0 · dense
- **UI:** Signal Stream, Narrative Reflection, Widget Arrange. Labels gain the instrument letter-spacing (existing visual effects).
- **AI:** Forecasts — one suggestion for the next month based on seasonal history.
- **Guidance:** Monthly intention pre-drafted by the AI; operator edits.
- **Compression:** Forecast.
- **Badge:** The Instrument (LEGENDARY).
- **Profile:** + Signal strength index.

#### MONTH 11 — THRESHOLD · `≋≋≈` · OS 2.7.0 · instrument
- **UI:** **Story Draft** view: operator can read all 11 sealed paragraphs in order and mark one as "most me". Data export unlocks. Density → `instrument`.
- **AI:** Speaks to the operator directly for the first time (second person).
- **Guidance:** "One more." (existing copy). Gentle reminder of any open (unsealed) months that can still be caught up.
- **Compression:** Letter to Month 12.
- **Badge:** Threshold (LEGENDARY).
- **Profile:** + Assembly phase: `assembled`.

#### MONTH 12 — LOT® AI · `≋≋≋` · OS 3.0.0 · instrument
- **UI:** Full LOT® AI. The Usership widget becomes a 12-dot completed row and a single line: `Year One. Bound.` Architect widget (Self-Assembly) fully open. Wallet / Legacy invitation.
- **AI:** One question. Intimate. Earned. — the brief's core promise, now fully delivered.
- **Guidance:** Year Two intention, co-written.
- **Compression:** **The Bound Story** — the twelve paragraphs on one page, plus the closing line. Downloadable. Sent by email. Pinned to the profile.
- **Badge:** Year One — Long Count (MYTHIC) — "↳ The long count completes ≋≋≋"
- **Profile:** The full machiavelli layout. Tag `Legacy` offered.

---

## 07 // THE MACHIAVELLI BENCHMARK (MONTH 12+ EXEMPLAR)

`/u/machiavelli` (`src/server/routes/public-api.ts:745`) is the reference for what a Month 12 profile looks like. Mapping its fields onto the year:

| Machiavelli field | Value | Unlocked in |
|---|---|---|
| tags | `RND · Usership · Legacy` | M1 (Usership) · M12 (Legacy) |
| weather, localTime, sound | Florence | M1–M2 |
| memoryStory | "The art of governance is the art of understanding human nature…" | M3 (first paragraph) → M12 (Bound Story) |
| patternStrength (top 5) | Strategic thinking 842 … | M4 |
| streak | 1469 | M5 |
| archetype / coreValues | The Strategist · virtù, prudence… | M6 |
| behavioralCohort | Renaissance Polymaths | M8 |
| correlatedIndexes | composite 92.4, ascending | M9 |
| weatherStation | Palazzo Vecchio Observatory | M9 |
| wallet | LOT-MACH-1469-FLOR | M12 (Legacy) |

**Recommended demo upgrade:** add a `usership` block to the machiavelli payload — `months: 12/12`, twelve sealed glyphs, and twelve Florentine monthly paragraphs — so prospects can *read the year* on the demo, not just its end state. This is the strongest sales asset this spec produces.

---

## 08 // DATA MODEL & IMPLEMENTATION SKETCH

```ts
// user.metadata.usership
type UsershipYear = {
  startedAt: string               // first Usership tag date (not joinedAt)
  lastPulseMonth: number          // replaces localStorage (Order 6)
  months: Array<{
    n: number                     // 1..12
    openedAt: string
    sealedAt: string | null       // null = open
    signal: { log: number; words: number; checkins: number; care: number; memory: number }
    signalIndex: number           // 0..1
    story: { text: string; form: string; version: number } | null
    affirmation: string | null
    badgeId: string | null        // e.g. 'usership_m03_active'
  }>
}
```

| Phase | Work | Files |
|---|---|---|
| A | Count signal per Usership month; fix `startedAt` (Usership date, not `joinedAt`) | `server/utils/usership.ts` (new), `scheduled-jobs.ts` |
| B | Seal evaluation job at month boundary + catch-up | `scheduled-jobs.ts` |
| C | Compression generator per ladder step (reuse Memory Story pipeline) | `server/utils/memory.ts` |
| D | Usership widget: 3-view cycle, New-Month Moment, DB dismissal | `MonthlyPulseWidget.tsx` |
| E | 12 Usership seal badges | `client/utils/badges.ts`, Badge Codex v34 |
| F | Month-gated unlocks layered onto `getFeatureUnlocks` (`month >= n OR level >= x`) | `interfaceEvolution.ts` |
| G | Profile: `usership` block + per-month lines; machiavelli demo year | `public-api.ts`, `PublicProfile.tsx` |
| H | Monthly email with compression + affirmation | existing Monthly Summary email |

Month gates are **OR** with the existing level gates — a highly active operator never waits longer than they do today; the calendar only guarantees the floor.

---

## 09 // OPEN QUESTIONS FOR S-2

1. **Price of record.** $99/mo (Product Brief) vs. $50 (older briefs). This spec assumes $99.
2. **Start date.** Usership month should count from the Usership tag date, not `joinedAt` — a free citizen who upgrades on Day 400 must still start at Month 1. Needs a stored `usershipStartedAt`.
3. **After Month 12.** Proposal: Year Two repeats the four seasons with *annual* compression (Year One vs. Year Two diff) and Legacy as the paid continuation.
4. **Pause / churn.** Proposal: cancelled months freeze, never erase. Returning operators resume at their last sealed month.
5. **Ambient AI doctrine.** Confirm "reveal, don't redesign" (§01) as the agreed reading of `LOT-AMBIENT-AI-VISION.md`.

---

```
AUTHORIZED BY : S-2 // VADIK MARMELADOV
END LOT-USERSHIP-12-MONTH-EVOLUTION v1.0
```

*LOT Systems Corporation — Vadim Marmeladov, CEO*
*LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024*
