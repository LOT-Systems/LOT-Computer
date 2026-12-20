<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# SESSION REPORT: USERSHIP 12-MONTH EVOLUTION BLUEPRINT
## Date: 2026-12-20 · Branch: claude/elegant-mendel-f3jnqn
### Session type: Product design / UX architecture, "LOT® AI: Digital UX" routine

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION: SESSION REPORT                         ║
║  USERSHIP · TWELVE CHAPTERS · FROM BLANK TERMINAL TO LOT® AI     ║
║  December 20, 2026                                               ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. TL;DR

A Usership member starts with a **near-empty terminal** on Day 1. On each monthly
anniversary of their Usership the system:

1. **Compresses the past month into a Memory Chapter**: one paragraph with a title,
   an affirmation and three keywords, written from that month's Log entries, Memory answers,
   morning check-ins and self-care clicks.
2. **Unlocks one new layer of the OS**: new widgets, and new blocks on their public
   `/u/user` profile.
3. **Seals a Usership badge**, one of 12 seals in ASCII.
4. **Advances the counter on the Usership Pass widget** (`Months unlocked: 3/12`).

Time decides **which** month you are in, and your engagement decides **how vivid** it is
(the chapter's fidelity). You can't fail a month. A quiet month still gets a short,
honest chapter.

By Month 12 the account looks like the demo account at
`lot-systems.com/u/machiavelli`: Citizen Index, Biofield State, Activity, Memory Engine,
full clearance, Indexes, Memory Story. The Memory Engine then produces a **Year Story**
that compresses 12 chapters and 4 arcs into one artifact the member owns.

---

## 1. SESSION FRAMEWORK COMPLIANCE

| # | Framework step | Status | Notes |
|---|---|---|---|
| 1 | Scan the repository | ✅ | Branch clean at `9f2b88c`. I scanned `src/client/components` (64 components), `System.tsx`, `PublicProfile.tsx`, `public-api.ts` (the Machiavelli demo), `stores/evolution.ts`, `utils/memory/story-generator.ts` and `shared/types`. |
| 2 | Read the .MDs | ✅ (targeted) | There are 381 .md files. I read `README.md` (the Memory Engine narrative), `docs/README.md` (the doc map) and the latest session report `LOT-SR-20261117-CODEX-v33.md` (format and badge state: 843 badges), and grepped every .md for Usership, monthly and 12-month references. The wiki series v55–v87 mentions Usership, but none of it defines a month-by-month UI evolution. **This document is the first specification of one.** |
| 3 | Push with a detailed .MD | ✅ | This file. |
| 4 | Focus: 12-month tangibility of the compressed Memory story | ✅ | §4 (compression pyramid), §5 (the 12 chapters), §7 (widgets). |

### 1.1 Findings from the scan (current state)

| Finding | Location | Impact on this blueprint |
|---|---|---|
| **Paid accounts get the full pro layout from Day 1.** `isPaidAccount` toggles straight from the free layout to the full layout. | `src/client/components/System.tsx:404-542` | There is no "barebone first day" yet. §8 proposes a `usershipMonth` gate. |
| `MonthlyPulseWidget` already exists: 12 month messages, `n / 12 months`, dismissible, localStorage-scoped. | `src/client/components/MonthlyPulseWidget.tsx` | Good seed. It evolves into the **Month Opening** ceremony (§7.2). |
| `MonthlyPulseWidget` counts months from `user.joinedAt`, not from the Usership start. | `MonthlyPulseWidget.tsx:73-79` | ⚠ Users who joined free and upgraded later show the wrong month. A `usershipStartedAt` field is needed (§8.1). |
| Server already computes `assemblyPhase`: dormant → awakening → forming → assembled → integrated. | `src/server/routes/public-api.ts:1324` | Reused as the four **Acts** of the year (§3). |
| `$layoutDensity` already makes the layout denser as the user progresses ("breathable → instrument"). | `src/client/stores/evolution.ts:61` | Reused: density steps up once per Act. |
| A Memory Story generator exists. | `src/server/utils/memory/story-generator.ts:96` | Base for the monthly chapter, arc and year compression jobs. |
| The Machiavelli demo has profile blocks Citizen Index, Biofield, Activity, Memory Engine, Clearance, Indexes, Weather Station and Wallet, with numbers at a legendary scale (1,469 notes, 2,847 answers, 842 active days). | `public-api.ts:747-900`, `PublicProfile.tsx` | This is the **Month 12+ target look**. Its numbers are years of use (Legacy tier), so §6 sets realistic 12-month targets. |

---

## 2. DESIGN PRINCIPLES

1. **Subtraction first.** Day 1 is almost empty. Each month adds one layer. When the UI
   is sparse at the start, every addition is noticed.
2. **Time unlocks, engagement illuminates.** The calendar opens a month. Logs, check-ins and
   self-care decide the chapter's *fidelity*: Faint, Clear, Vivid or Luminous. A member
   is never locked out, so nothing feels like a punishment.
3. **The Memory chapter is the product.** Widgets are the frame and the compressed story is
   the painting. Every month ends with something written *about you*.
4. **Two surfaces evolve together.** The private OS (`/`) and the public OS
   (`/u/user`) both grow, so the member can show their evolution to others.
5. **The LOT voice.** Short, declarative, calm: "The system remembers." No exclamation
   marks, emoji or gamified noise. The badges use ASCII.
6. **Nothing is ever deleted.** Earlier chapters stay readable forever, and the Year Story
   embeds them.

---

## 3. THE STORY STRUCTURE: FOUR ACTS, TWELVE CHAPTERS

```
 ACT I · AWAKENING          ACT II · FORMING          ACT III · ASSEMBLING       ACT IV · INTEGRATED
 assemblyPhase=awakening    assemblyPhase=forming     assemblyPhase=assembled    assemblyPhase=integrated
 density: breathable        density: balanced         density: condensed         density: instrument
 ┌────┬────┬────┐           ┌────┬────┬────┐          ┌────┬────┬────┐           ┌────┬────┬────┐
 │ I  │ II │III │ → Arc I   │ IV │ V  │ VI │ → Arc II │VII │VIII│ IX │ → Arc III │ X  │ XI │XII │ → Arc IV
 └────┴────┴────┘           └────┴────┴────┘          └────┴────┴────┘           └────┴────┴────┘
  Signal Rhythm Pattern      Portrait Ritual Mirror     Echo Circle Craft         Oracle Archive LOT®
                                          ↓                                                 ↓
                                  HALF-YEAR LETTER                                     YEAR STORY
```

Each Act closes with an **Arc**, a compression of its three chapters. Month 6 adds the
**Half-Year Letter** and Month 12 adds the **Year Story**.

---

## 4. THE MEMORY COMPRESSION PYRAMID

This is the core mechanism. Raw signal is compressed upward and every layer is shown to the
member at a set moment.

```
                         ▲  YEAR STORY        1 sentence + ~300 words + 12 titles     Month 12
                        ▲▲▲ HALF-YEAR LETTER  ~200 words, 2nd person ("You…")         Month 6
                      ▲▲▲▲▲ ARC (×4)          ~120 words, compresses 3 chapters       Months 3/6/9/12
                   ▲▲▲▲▲▲▲▲ CHAPTER (×12)     title · ~90-word paragraph · affirmation · 3 keywords
                ▲▲▲▲▲▲▲▲▲▲▲ WEEKLY DIGEST      3 bullets, internal (shown from Month 7: Echo)
        ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ RAW SIGNAL        Log entries · Memory answers · check-ins · self-care clicks
```

### 4.1 Chapter anatomy (monthly deliverable)

```
┌ Chapter III · Pattern ─────────────────────────────── Vivid ┐
│ "The month you noticed your mornings."                      │
│                                                             │
│ March began loud and ended quiet. You wrote 47 times, most  │
│ often before 8am, and green tea appeared in a third of your │
│ entries. Three evenings of low energy followed late screens.│
│ The Breathe button became your reset after hard calls. You  │
│ named your mother twice, both times with warmth.            │
│                                                             │
│ Affirmation: You are learning your own weather.             │
│ Keywords: mornings · tea · reset                            │
│ ─────────────────────────────────────────────────────────── │
│ 47 entries · 22 mornings · 96 self-care · 26 active days    │
└─────────────────────────────────────────────────────────────┘
```

| Field | Source | Rule |
|---|---|---|
| Title | LLM | 4–8 words, starting "The month you…" |
| Paragraph | LLM over the month's signal | 60–120 words, concrete nouns from the member's own words, second person, no diagnosis |
| Affirmation | LLM, constrained | One sentence, present tense, "You are…" or "You can…" |
| Keywords | Frequency + LLM | Three lowercase words |
| Stats line | Database counts | entries · mornings · self-care · active days |
| Fidelity | Signal volume | See §4.2 |

### 4.2 Fidelity: engagement made visible

| Fidelity | Monthly signal score* | Chapter length | Visual |
|---|---|---|---|
| **Faint** | < 15 | 1–2 sentences ("A quiet month. The system kept your place.") | text at 40% opacity |
| **Clear** | 15–59 | ~60 words | normal |
| **Vivid** | 60–149 | ~90 words + keywords | normal + `◆` |
| **Luminous** | ≥ 150 | ~120 words + a quote from one of the member's own entries | accent color + `✦` |

\* **Signal score** = `logEntries×3 + memoryAnswers×2 + morningCheckIns×2 + selfCareClicks×0.5 + activeDays×1`.
Journal entries are weighted highest because they are the richest material for compression.
Morning check-ins sit at the same weight as Memory answers to reward rhythm.

---

## 5. THE TWELVE CHAPTERS: MONTH BY MONTH

Every month follows the same seven-part template:
**Name · Act · UI unlock (private OS) · Profile unlock (`/u/user`) · AI guidance focus ·
Memory deliverable · Seal badge.**

---

### MONTH 1 · SIGNAL `[·]`
*Act I: Awakening · "The system is beginning to know you."*

| | |
|---|---|
| **Day 1 UI (barebone)** | Header (name, week, date, city) · Time · Weather · **Usership Pass** (`Months unlocked: 1/12`) · **Morning check-in** (one tap: mood word) · **Memory** (one question per day) · Log link |
| **Profile unlock** | `/u/user` shows: name, city, local time, `Team: Usership` |
| **AI guidance** | Learn the basics: wake time, morning beverage, energy word. One question per day, never more. |
| **Self-care routine** | *One breath before the screen*: the Breathe block is offered after the check-in. |
| **Memory deliverable** | **The First Sentence.** At day 30 the system writes one sentence: *"You are someone who starts the day with tea and silence."* |
| **Seal** | `[·] SIGNAL`: "First light on the terminal." |
| **Tangible change** | The empty screen gets its first written line about the member. |

### MONTH 2 · RHYTHM `[··]`
*Act I · "Patterns are starting to form."*

| | |
|---|---|
| **UI unlock** | **Self-care Moments** buttons (Breathe, Water, Stretch, Rest) · streak counter · **evening check-in** |
| **Profile unlock** | `Sound:` and `Weather:` blocks |
| **AI guidance** | Pair a morning anchor with an evening close. Ask about sleep. |
| **Self-care routine** | *Morning anchor + evening close*: two check-ins a day. |
| **Memory deliverable** | **Chapter I** (retroactive, for Month 1) + **Chapter II**, the first full paragraphs |
| **Seal** | `[··] RHYTHM`: "Two beats make a pulse." |
| **Tangible change** | The day gets a beginning and an end. The streak counter becomes visible. |

### MONTH 3 · PATTERN `[≡]`
*Act I closes · "You have reached Active User status."*

| | |
|---|---|
| **UI unlock** | **Mood Analytics** (30-day mood strip) · **Pattern Insights** ("You log more on rainy days.") |
| **Profile unlock** | **`Memory Story:`** block appears on `/u/user` (opt-in, uses `showMemoryStory`) |
| **AI guidance** | Name one pattern a week and offer one micro-routine for it. |
| **Self-care routine** | *Pattern response*: when the pattern fires, suggest the matching self-care button. |
| **Memory deliverable** | Chapter III + **ARC I: AWAKENING** (compresses I–III into ~120 words) |
| **Seal** | `[≡] PATTERN`: "The noise has a shape." |
| **Tangible change** | The member's story becomes **public-capable** for the first time. |

---

### MONTH 4 · PORTRAIT `[◇]`
*Act II: Forming · "The portrait deepens."*

| | |
|---|---|
| **UI unlock** | **Archetype** card (`The Strategist`-style) · **Core Values** (5 words) · density → *balanced* |
| **Profile unlock** | `Profile:` block (archetype + values), as on Machiavelli |
| **AI guidance** | Ask values questions ("What did you protect today?"). |
| **Self-care routine** | *Values check*: a weekly 3-minute reflection on Sunday evening. |
| **Memory deliverable** | Chapter IV, the first chapter that references the archetype |
| **Seal** | `[◇] PORTRAIT`: "A face appears in the mirror of data." |

### MONTH 5 · RITUAL `[◈]`
*Act II · "Consistency is its own reward."*

| | |
|---|---|
| **UI unlock** | **Planner** + **Intentions** · **Recipe** (meals tuned to logged energy) · AI-proposed **personal routine** card ("Your ritual: tea → 10-min walk → write") |
| **Profile unlock** | `Activity:` block (memories, journal entries, active days) |
| **AI guidance** | Turn the observed patterns into a named ritual the member can accept or edit. |
| **Self-care routine** | *Your Ritual v1*, the first routine **co-authored** by the member and the AI |
| **Memory deliverable** | Chapter V |
| **Seal** | `[◈] RITUAL`: "Repetition becomes devotion." |

### MONTH 6 · MIRROR `[◐]`
*Act II closes · "The journey is half-declared."*

| | |
|---|---|
| **UI unlock** | **Correlated Indexes** (Self-awareness · User · Person · Longevity) · **Half-Year** view in Memory |
| **Profile unlock** | `Indexes:` block |
| **AI guidance** | A mid-year review: what to keep, what to release. |
| **Self-care routine** | *Release ritual*: the member chooses one habit to drop. |
| **Memory deliverable** | Chapter VI + **ARC II: FORMING** + **THE HALF-YEAR LETTER**, a ~200-word letter in the second person, signed "— LOT" |
| **Seal** | `[◐] MIRROR`: "Half the circle drawn." |
| **Tangible change** | The **largest ceremony before Month 12**. The letter is pinned to the top of the OS for 7 days. |

---

### MONTH 7 · ECHO `[◑]`
*Act III: Assembling · "The system has been listening."*

| | |
|---|---|
| **UI unlock** | **Echo** widget: "Six months ago today you wrote: '…'" · **weekly digests** become visible · density → *condensed* |
| **Profile unlock** | `Biofield State:` (energy · clarity · alignment) |
| **AI guidance** | Use the member's own past words as the guide ("You once said walks fix this."). |
| **Self-care routine** | *Return to what worked*: the AI resurfaces the self-care routine that previously had the best effect on mood. |
| **Memory deliverable** | Chapter VII, the first chapter that compares with an earlier one ("Unlike April…") |
| **Seal** | `[◑] ECHO`: "Your past self answers." |

### MONTH 8 · CIRCLE `[○]`
*Act III · "Rare air."*

| | |
|---|---|
| **UI unlock** | **Cohort** widget (anonymous peers with the same archetype) · **Shared emotion** · Chat Catalyst |
| **Profile unlock** | `Citizen Index:` block |
| **AI guidance** | Connect. One prompt a week to reach a real person. |
| **Self-care routine** | *Care outward*: one act of care for someone else, logged. |
| **Memory deliverable** | Chapter VIII, which mentions the people in the member's story (names stay private) |
| **Seal** | `[○] CIRCLE`: "No one assembles alone." |

### MONTH 9 · CRAFT `[▣]`
*Act III closes · "The self-care practice is a habit now."*

| | |
|---|---|
| **UI unlock** | **Custom themes** (base and accent color) · **Widget arrange** · Badge selection for the profile |
| **Profile unlock** | Custom theme visible on `/u/user` · badge row |
| **AI guidance** | Hand over control: the member designs their own OS. |
| **Self-care routine** | *Your Ritual v2*, edited by the member, with the AI as editor only |
| **Memory deliverable** | Chapter IX + **ARC III: ASSEMBLING** |
| **Seal** | `[▣] CRAFT`: "The user becomes the designer." |

---

### MONTH 10 · ORACLE `[◎]`
*Act IV: Integrated · "Almost there."*

| | |
|---|---|
| **UI unlock** | **Proactive guidance**: contextual prompts *before* the pattern fires ("Rain tomorrow. Your low-energy days follow rain. Tea is ready.") · Quantum widgets · density → *instrument* |
| **Profile unlock** | `Memory Engine: AI-Powered` |
| **AI guidance** | Anticipate instead of reacting. |
| **Self-care routine** | *Pre-care*: routines scheduled by forecast (weather, calendar, cycle). |
| **Memory deliverable** | Chapter X, which includes one forward-looking line ("November will ask for rest.") |
| **Seal** | `[◎] ORACLE`: "The system sees the next step." |

### MONTH 11 · ARCHIVE `[▤]`
*Act IV · "One more."*

| | |
|---|---|
| **UI unlock** | **Story Timeline**: all chapters as a vertical scroll in `/log` · **Export** (Markdown/PDF of the chapters) |
| **Profile unlock** | `Clearance level:` climbs (see §6.2) |
| **AI guidance** | Look back across the whole timeline and give gratitude prompts. |
| **Self-care routine** | *Gratitude sweep*: one line per past month. |
| **Memory deliverable** | Chapter XI |
| **Seal** | `[▤] ARCHIVE`: "Eleven rooms, one house." |

### MONTH 12 · LOT® AI `[■]`
*Act IV closes · "One year with LOT. The portrait is complete — and still evolving."*

| | |
|---|---|
| **UI unlock** | **LOT® AI**: the full OS, with every widget, instrument density and the complete `/u/user` matching Machiavelli |
| **Profile unlock** | `Clearance level: Full` · `Total invested:` · the full board profile |
| **AI guidance** | Write the next year's intention together. |
| **Self-care routine** | *Your Ritual v3*, the year's distilled routine, saved as the default |
| **Memory deliverable** | Chapter XII + **ARC IV: INTEGRATED** + **THE YEAR STORY** (§5.1) |
| **Seal** | `[■] LOT®`: "The terminal is assembled. You are the system." |
| **After Month 12** | Year 2 begins (`Months unlocked: 12/12 · Year II`). The **Legacy** path opens: Weather Station and Wallet (the Machiavelli Legacy unlocks), unlocked by the ongoing signal score rather than by time. |

#### 5.1 The Year Story (Month 12 artifact)

```
╔══════════════════════════════════════════════════════════════╗
║  THE YEAR OF  [FIRST NAME]                                   ║
║  Usership · Dec 2025 – Dec 2026 · 12/12 months               ║
╠══════════════════════════════════════════════════════════════╣
║  In one sentence:                                            ║
║  "You learned that rest is not the opposite of ambition."    ║
║                                                              ║
║  I    Signal    The month you arrived.                 ·     ║
║  II   Rhythm    The month you found two beats.         ◆     ║
║  III  Pattern   The month you noticed your mornings.   ◆     ║
║  ...                                                         ║
║  XII  LOT®      The month you wrote next year.         ✦     ║
║                                                              ║
║  [~300-word story compressed from the 4 Arcs]                ║
║                                                              ║
║  612 entries · 288 mornings · 1,104 self-care · 301 days     ║
║  Archetype: The Gardener · Values: patience, craft, home     ║
║                                                              ║
║  — LOT                                                       ║
╚══════════════════════════════════════════════════════════════╝
```

The member can export it as PDF, show it on `/u/user` as `Year Story:`, and pin it as their
profile's Memory Story.

---

## 6. ENGAGEMENT CURVE & TARGETS

### 6.1 Cumulative "Luminous track" targets (a guide, never a gate)

| Month | Log entries | Memory answers | Morning check-ins | Self-care clicks | Active days |
|---|---|---|---|---|---|
| 1 | 20 | 25 | 18 | 40 | 20 |
| 2 | 45 | 52 | 40 | 110 | 44 |
| 3 | 75 | 80 | 64 | 190 | 70 |
| 4 | 110 | 110 | 88 | 280 | 96 |
| 5 | 150 | 140 | 112 | 380 | 122 |
| 6 | 195 | 170 | 138 | 490 | 150 |
| 7 | 245 | 200 | 162 | 600 | 176 |
| 8 | 300 | 230 | 186 | 720 | 202 |
| 9 | 360 | 262 | 210 | 840 | 228 |
| 10 | 425 | 295 | 236 | 960 | 254 |
| 11 | 500 | 328 | 262 | 1,080 | 280 |
| **12** | **580** | **365** | **288** | **1,200** | **306** |
| *Machiavelli (Legacy, multi-year)* | *1,469* | *2,847* | *n/a* | *n/a* | *842* |

The gap between Month 12 and Machiavelli is intentional: Machiavelli is the **Legacy
horizon**, Year 3 and beyond. The demo should be labelled "12+ months · Legacy" so prospects
read it as aspiration rather than as the Month 12 norm.

### 6.2 Clearance ladder (profile `Clearance level:`)

| Months | Clearance |
|---|---|
| 1–2 | Signal |
| 3–5 | Observer |
| 6–8 | Resident |
| 9–11 | Architect |
| 12 | Full |
| Legacy | Full · Legacy |

---

## 7. WIDGET SPECIFICATIONS (USERSHIP-EXCLUSIVE)

All widgets use the existing `Block` primitive (`label:` + content, click-to-cycle) so they
stay native to the LOT terminal aesthetic.

### 7.1 Usership Pass: `Months unlocked: 3/12`
Always visible in the header zone from Day 1. Clicking cycles through three views:

```
Months unlocked:   3/12   ■■■□□□□□□□□□          ← view 1: progress
Next chapter:      in 9 days · IV Portrait       ← view 2: countdown + next unlock name
Seals:             [·] [··] [≡]                  ← view 3: earned seals
```
After Month 12: `Months unlocked: 12/12 · Year II`.

### 7.2 Month Opening (evolution of `MonthlyPulseWidget`)
Shown once on the first OS visit after each anniversary. It has three beats, each revealed
by a click:

```
Month 4:          The portrait deepens.                          ← beat 1: existing MONTH_MESSAGES
Last month:       47 entries · 22 mornings · 96 self-care  ◆     ← beat 2: stats + fidelity
Unlocked:         Archetype · Core Values   ·  Seal [◇]          ← beat 3: what's new
                                                     Onward.     ← existing DISMISS_PHRASES
```

### 7.3 Chapter (Memory insight widget)
For the **first 7 days** of each month it shows last month's chapter paragraph (§4.1).
After that it collapses to one line: `Chapter III: The month you noticed your mornings.`
Clicking it opens the Story Timeline.

### 7.4 Affirmation of the Month
One line, shown in the morning check-in once the check-in is complete:
`Affirmation: You are learning your own weather.` It rotates through the current
chapter's affirmation and the previous ones.

### 7.5 Echo (Month 7+)
`Echo: 6 months ago today: "I want slower mornings."` It is surfaced only when the old
entry is relevant to today's mood or weather, and appears at most once a day.

### 7.6 Story Timeline (Month 11+, in `/log`)
A vertical list of chapters: roman numeral, title, fidelity glyph, expandable paragraph.
Arcs sit between Acts as dividers, and the Half-Year Letter and the Year Story are pinned.

---

## 8. IMPLEMENTATION NOTES (FOR THE ENGINEERING SESSION)

### 8.1 Data

- **`users.usershipStartedAt`** (timestamp). Set it when the Usership tag is first applied.
  Backfill from Stripe or tag history, falling back to `joinedAt`.
  `MonthlyPulseWidget` should switch to it (bug noted in §1.1).
- **`memory_chapters`** table:

```
id · userId · kind ('chapter'|'arc'|'letter'|'year') · index (1–12 | 1–4)
periodStart · periodEnd · title · body · affirmation · keywords jsonb
fidelity ('faint'|'clear'|'vivid'|'luminous') · stats jsonb
  { logEntries, memoryAnswers, morningCheckIns, selfCareClicks, activeDays, signalScore }
sealBadgeId · createdAt
```

### 8.2 Jobs (`src/server/scheduled-jobs.ts`)

- **Daily at 04:00 in the user's timezone**: for each Usership user whose
  `usershipStartedAt` anniversary is today, run `compressMonth(user, n)`. This calls
  `generateMemoryStory` with a month-scoped prompt, then `compressArc` when `n % 3 === 0`,
  `writeHalfYearLetter` when `n === 6`, and `writeYearStory` when `n === 12`.
- The job must be idempotent and keyed on `(userId, kind, index)`.

### 8.3 UI gating (`System.tsx`)

Replace the binary `isPaidAccount` branch with month-indexed gating:

```ts
const USERSHIP_UNLOCKS: Record<string, number> = {
  UsershipPass: 1, MorningCheckIn: 1, Memory: 1, Time: 1, Weather: 1,
  SelfCareMoments: 2, EveningCheckIn: 2, Streak: 2,
  MoodAnalytics: 3, PatternInsights: 3,
  Archetype: 4, CoreValues: 4,
  Planner: 5, Intentions: 5, Recipe: 5, Ritual: 5,
  CorrelatedIndexes: 6,
  Echo: 7, Biofield: 7,
  CohortConnect: 8, SharedEmotion: 8, ChatCatalyst: 8,
  CustomThemes: 9, WidgetArrange: 9,
  ContextualPrompts: 10, QuantumWidgets: 10,
  StoryTimeline: 11, Export: 11,
  // 12: everything
}
const unlocked = (w: string) => usershipMonth >= (USERSHIP_UNLOCKS[w] ?? 12)
```

- **R&D, Admin and the demo** bypass the gate (`usershipMonth = 12`).
- **Existing Usership members** get `usershipMonth` computed from the real start date. To avoid
  taking widgets away, anyone already past a gate keeps their current layout ("grandfathered").
- `/u/user`: the same map drives which `PublicProfile` blocks render.
- `$layoutDensity`: step it once per Act (months 1, 4, 7 and 10) in addition to
  the current evolution-state logic.

### 8.4 Badges
Add 12 **Usership Seals** as a new codex category, separate from the 843 existing badges:
`[·] [··] [≡] [◇] [◈] [◐] [◑] [○] [▣] [◎] [▤] [■]`. Optional fidelity variants: a month
sealed at Luminous shows the glyph with `✦`, for example `[≡]✦`.

### 8.5 Rollout order
1. `usershipStartedAt` + the `MonthlyPulseWidget` fix (small, high value)
2. Usership Pass widget (`Months unlocked: n/12`)
3. `memory_chapters` + the monthly compression job + Chapter widget
4. Month Opening ceremony (three beats)
5. The `USERSHIP_UNLOCKS` gate for **new** Usership members only
6. Arcs, Half-Year Letter, Echo, Story Timeline
7. Year Story + export; relabel the Machiavelli demo as "12+ months · Legacy"

---

## 9. DAY 1 vs MONTH 6 vs MONTH 12: AT A GLANCE

```
DAY 1                          MONTH 6                         MONTH 12
─────────────────────────      ─────────────────────────       ─────────────────────────
Ada                            Ada                             Ada
Week 51; Dec 20, Sun           Week 25; Jun 20, Sat            Week 51; Dec 20, Sun
                               Month 6: Half the circle drawn  Year Story: "You learned
Months unlocked: 1/12                                            that rest is not…"
                               Months unlocked: 6/12           Months unlocked: 12/12
Time:     10:03 PM             ■■■■■■□□□□□□                    Chapter XII: The month you
Weather:  Clear, 6℃            Chapter V: The month you          wrote next year. ✦
                                 chose a ritual. ◆             Affirmation: You are the
Check-in: How are you?         Affirmation: You can keep         system.
                                 what is yours.                Oracle: Rain tomorrow. Tea
Memory:   What do you drink    Self-care: Breathe · Water ·      is ready.
          first each morning?    Stretch · Rest  (streak 41)   Archetype · Values · Indexes
                               Archetype: The Gardener         Biofield · Cohort · Echo
                               Indexes: 71 · 68 · 74 · 80      Planner · Ritual v3
                               Planner · Intentions · Recipe   Seals: [·]…[■]  (12/12)
                               Seals: [·][··][≡][◇][◈][◐]      Clearance: Full
                               Clearance: Resident             density: instrument
density: breathable            density: balanced
```

---

## 10. OPEN QUESTIONS FOR S-2

1. **Month anchor**: should months count from the Usership anniversary (recommended, since it
   is personal) or from calendar months (simpler, and lets the community celebrate together)?
2. **Faint months**: should a member be able to "re-light" a faint chapter by adding
   retroactive Log entries within 7 days?
3. **Public default**: should chapters be private by default with per-chapter publishing, or
   follow the existing `showMemoryStory` toggle globally?
4. **Machiavelli demo**: should the demo carry full 12-chapter sample data so prospects can
   browse a complete Story Timeline?
5. **Lapsed Usership**: should a paused subscription freeze the month count (recommended) and
   keep all chapters readable?

---

## 11. SESSION LOG

| Step | Action | Result |
|---|---|---|
| 1 | Scanned the repository, branch and recent commits | Clean tree, HEAD `9f2b88c` |
| 2 | Read the key .MDs and grepped all 381 .md files for Usership and 12-month references | No existing 12-month UI spec was found |
| 3 | Read the code: `System.tsx`, `MonthlyPulseWidget.tsx`, `PublicProfile.tsx`, the Machiavelli demo in `public-api.ts`, `evolution.ts` | Five reusable primitives and one month-anchor bug identified |
| 4 | Designed the Acts, chapters, compression pyramid, fidelity, widgets, data model and rollout | This document |
| 5 | Committed and pushed to `claude/elegant-mendel-f3jnqn` | Documentation only, no code changed, so no build impact |

```
END OF REPORT · LOT SYSTEMS CORPORATION · S-2 CLEARANCE
```
