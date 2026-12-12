<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# SESSION REPORT — LOT-SR-20261212 · USERSHIP 12-MONTH EVOLUTION
## Date: 2026-12-12 · Branch: claude/elegant-mendel-wm57yj
### Session Type: Product Design · Digital UX · Memory Story Compression

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  USERSHIP · 12 MONTHS · FROM BAREBONE TO LOT® AI                 ║
║  December 12, 2026 · Day 1202+                                   ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. SESSION FRAMEWORK — COMPLIANCE

| Step | Requirement                         | Status | Notes |
|------|-------------------------------------|--------|-------|
| 1    | Scan the repository                 | DONE   | `src/` (client widgets, stores, server routes, memory engine), `docs/` tree, git log through `9f2b88c` (Badge Codex v33). |
| 2    | Read the .MDs                       | DONE   | 381 .md files indexed. Read in full or in part: `README.md`, `docs/README.md`, `LOT-DOCTRINE`, `LOT-MANIFEST`, `LOT-LEXICON`, `LOT-STYLE-GUIDE`, `INTERFACE_EVOLUTION`, `WIDGETS`, `MEMORY-ENGINE-COMPRESSION-ARCHITECTURE`, the Memory compression loop assembly (2026-06-30), `LOT-FEATURE-INVENTORY-2026`, `LOT-SR-20261117-CODEX-v33`. The rest were checked by keyword (usership, month, memory story, badge). |
| 3    | Push the session with a detailed .MD | DONE   | This file. |
| 4    | Focus: 12 months you can feel, delivered through the compressed Memory story | DONE | Sections 3–6. |

**Demo reference account.** `lot-systems.com/u/machiavelli` was blocked by this environment's network policy. I used the source of truth instead: the hardcoded demo payload in `src/server/routes/public-api.ts:745–902`. Every block that page renders comes from that payload, so it stands in for the live page here.

---

## 1. WHAT EXISTS TODAY (REPO SCAN FINDINGS)

| Asset | Location | Relevance to the 12-month system |
|-------|----------|----------------------------------|
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | **The seed.** Usership-only. Shows one static line per month, `Month N:` and `N / 12 months`, and is dismissed to localStorage. It has no data, no Memory, no badge. |
| Interface Evolution store | `src/client/stores/evolution.ts`, `utils/interfaceEvolution.ts` | 5 DENSITY-TIERs (`breathable → instrument`), story chapters 1–4 by level, feature unlocks (`customThemes ≥5`, `widgetArrange ≥10`, `intentionHistory ≥15`, `moodPatterns ≥20`, `exportData ≥25`, `narrativeReflection ≥30`). |
| Memory Engine | `src/server/utils/memory.ts`, `memory/story-generator.ts` | Daily question loop plus Memory Story generation. Reads `answer`, `note`, `emotional_checkin`, `plan_set`, `self_care_complete/skip`. |
| Public profile `/u/:id` | `src/client/components/PublicProfile.tsx` | Blocks: Team, Profile, Activity, Memory Engine, Clearance level, Memory Story, Psychological Profile (archetype → pattern strength), Indexes, Weather Station, Wallet. |
| Machiavelli demo | `src/server/routes/public-api.ts:747` | The fully evolved rendering: OS v.531, The Strategist, 2,847 answers, 1,469 notes, 842 active days, composite 92.4, Legacy unlocks (Weather Station, Wallet). |
| Usership gate | `src/server/models/user.ts:62` | `memoryEngine: 'ai'` only when the account has the Usership tag and an AI engine. |
| Badge Codex | `docs/badges/…_v33.md` | 843 badges and an ASCII-only vocabulary. No badges are tied to Usership tenure yet. |

### Gaps found

1. **The tenure clock is wrong.** `MonthlyPulseWidget` counts months from `user.joinedAt`, not from the day the paid tier started. A free user who upgrades in their 8th month would see "Month 8" on their first paid day.
2. **Nothing is earned.** The month advances with the calendar alone. No presence (journal, check-ins, self-care) is required, so the month means nothing.
3. **No compression is delivered.** Months produce no artifact. The Memory Story is one rolling paragraph with no chapters.
4. **No tenure badges.** The 843-badge codex has no monthly Usership track.
5. **The profile looks the same in Month 1 and Month 12.** `/u/user` shows a block as soon as its data exists, so nothing reveals the story of the year.

---

## 2. CORE MODEL — HOW A MONTH IS EARNED

> Evolution is not something you can fork from a repo. It is earned through presence.
> — `stores/evolution.ts`

A Usership month has **two clocks**, and both must turn:

```
  TIME CLOCK          30 days elapsed since the previous month unlocked
        +
  PRESENCE CLOCK      minimum presence quota met inside that window
        =
  MONTH UNLOCKED      chapter compressed · badge issued · UI layer revealed
```

**Rule of grace (non-punitive).** If the time clock turns but the presence quota does not, the month stays **OPEN**, not failed. The widget reads `Month IV: open. 3 check-ins remain.` The month unlocks as soon as the quota is met, even late. Months are never lost. They can only be delayed. Billing stays monthly and is independent of this.

### 2.1 The four presence signals (the primary evolution drivers)

| Signal | Log event | Why it matters |
|--------|-----------|----------------|
| **Journal / Log entries** | `note` (text > 20 chars) | The raw material. It feeds Memory Story compression directly. |
| **Memory answers** ("thoughts into Log") | `answer` | It shapes the psychological profile (archetype, values, cohort). |
| **Morning check-ins** | `emotional_checkin` (before 12:00 local) and `plan_set` | The rhythm. It builds the mood trajectory and the Diurnal Arc. |
| **Self-care clicks** | `self_care_complete` | The practice. It powers BRES / RCASE / VITAL-CAS patterns. |

### 2.2 Monthly presence quota (gentle floor, not a target)

| Month | Journal | Memory answers | Morning check-ins | Self-care | Note |
|-------|---------|----------------|-------------------|-----------|------|
| I     | 3       | 7              | 5                 | 5         | First week of habit |
| II–III| 5       | 12             | 8                 | 8         | |
| IV–VI | 6       | 15             | 10                | 10        | |
| VII–IX| 8       | 18             | 12                | 12        | |
| X–XII | 10      | 20             | 14                | 14        | Roughly every other day |

The quota is the minimum needed to compress a meaningful chapter. Below it, the AI has too little signal to write an honest paragraph. **That is the in-product explanation, and it is true.**

### 2.3 Expected trajectory (engaged operator, cumulative)

| End of month | Journal | Answers | Check-ins | Self-care | Profile version | Density |
|-------------:|--------:|--------:|----------:|----------:|-----------|---------|
| I   | 8   | 25   | 18  | 15  | OS v.1   | breathable |
| III | 45  | 110  | 70  | 75  | OS v.12  | comfortable |
| VI  | 120 | 260  | 160 | 190 | OS v.48  | compact |
| IX  | 220 | 440  | 250 | 320 | OS v.120 | dense |
| XII | 365 | 650  | 340 | 480 | OS v.200+| instrument |

Machiavelli (`OS v.531`, 2,847 answers, 1,469 notes) is the **multi-year Legacy ceiling**. Month XII is the first time a real operator's UI **has the same shape as** Machiavelli's: every block present, at lower magnitudes. The demo page is the promise. Month XII keeps it.

---

## 3. MEMORY STORY COMPRESSION — THE SPINE OF THE YEAR

This is the main deliverable of the system: **each month becomes one paragraph, and the year becomes one story.**

### 3.1 Compression hierarchy

```
  DAILY      raw logs                notes · answers · check-ins · self-care     ~40–120 events / month
     │
     ▼ (weekly, background job)
  WEEKLY     digest                  3 lines: dominant mood · repeated theme · practice kept
     │
     ▼ (on month unlock)
  MONTHLY    CHAPTER                 1 paragraph ≤ 90 words + title + 4 numbers + affirmation
     │
     ▼ (months III, VI, IX)
  QUARTERLY  ARC                     3 chapters → 1 paragraph ≤ 120 words ("Arc I: Rhythm")
     │
     ▼ (month XII)
  ANNUAL     STORY                   4 arcs → the Memory Story (≤ 180 words) + 12-line Year Index
```

**Compression ratio, made visible.** Every chapter shows its source count:
`Compressed from 94 entries.` By Month XII the Story reads `Compressed from 1,835 entries → 1 page.` The operator sees the machine reduce a year to its essence. That is the felt product.

### 3.2 Chapter generation spec (server)

- **Trigger:** month unlock (time clock + presence quota). Runs in the `scheduled-jobs.ts` daily pass, as job `usership-chapter-compression`.
- **Input:** the month's `note`, `answer`, `emotional_checkin`, `plan_set`, `self_care_complete` logs, the previous chapter (for continuity), the current archetype and core values.
- **Engine:** the existing `aiEngineManager` chain (Together → … → Claude fallback).
- **Output contract (JSON):**
  ```json
  {
    "month": 4,
    "title": "Portrait",
    "paragraph": "≤ 90 words, second person, cites 2+ specific entries, no superlatives, no emojis",
    "affirmation": "≤ 12 words, present tense, periods not exclamation marks",
    "numbers": { "journal": 31, "answers": 64, "checkins": 22, "selfcare": 27 },
    "theme": "one word",
    "sourceCount": 144
  }
  ```
- **Storage:** append to `user.metadata.usership.chapters[]` and write a `usership_chapter` Log event. **Add `usership_chapter` to `displayableEvents`** (doctrine: Backend Whitelist Hygiene) so the chapter also appears in the LOG as a `CHPT:` block (COCKPIT-RULE: numbers only, label names the event).
- **Voice rules:** use MILITARY PURITY and second person. Name what the operator did, never what they should do. If signal is thin, say less rather than invent.
- **Fallback:** when the AI is unavailable, render a deterministic template from the numbers: `Month IV. 31 entries. Mood steadied mid-month. Self-care held 27 times.` The chapter is never skipped.

### 3.3 Sample chapters (persona: an operator on the Machiavelli trajectory)

> **Chapter I · Threshold**
> You arrived on a Tuesday and wrote about noise. Seven mornings you checked in, five of them tired. The breath practice came twice, then stayed. The system knows little yet: that you write late, and that you answer questions about work faster than questions about rest.
> *Affirmation: You began. That is the whole of Month I.*
> `Compressed from 41 entries.`

> **Chapter VI · Meridian**
> Half a year. The tired mornings fell from five a week to two. You stopped writing about noise in April and started writing about structure: plans, rooms, the order of a day. You skipped self-care eleven times, each time on a Monday. Your archetype settled as The Strategist and has not moved since.
> *Affirmation: You hold the line between ambition and rest.*
> `Compressed from 212 entries.`

> **Story · Year I** (Month XII, replaces the profile Memory Story)
> You came in reading the room and leave reading yourself. The first quarter was rhythm: learning to check in before the day could speak first. The second was portrait: you named your values and kept to three of them. The third was practice: self-care became a Monday discipline instead of a Monday casualty. The fourth was instrument: fewer words, sharper entries, a system that asks what you were already thinking. Twelve chapters. One operator.
> `Compressed from 1,835 entries → 1 page.`

---

## 4. THE 12 MONTHS — CHAPTER BY CHAPTER

Each month delivers the same five things in the same order, so the operator learns the ritual:

```
  ① CHAPTER   compressed paragraph from last month   (Memory Chapter widget)
  ② BADGE     ASCII tenure glyph                      (badge stream + profile)
  ③ LAYER     one new UI surface revealed              (System tab / Log / profile)
  ④ PROFILE   one new block lit on /u/user             (public OS)
  ⑤ AFFIRM    one line, personalized                   (Usership Month widget)
```

### Tenure badge track: the circle fills over the year

```
  I    II   III  IV   V    VI   VII  VIII IX   X    XI   XII
  ·    ∘    ○    ◌    ◎    ◑    ◐    ◒    ◕    ◉    ◍    ●
  └── Q1: RHYTHM ──┘└─ Q2: PORTRAIT ─┘└─ Q3: PRACTICE ─┘└─ Q4: INSTRUMENT ┘
```

The glyphs go from a dot (seed) to a ring (form) to a half circle (meridian) to a full circle (complete). Stacked on the profile, the 12 glyphs read as a single sentence: `· ∘ ○ ◌ ◎ ◑ ◐ ◒ ◕ ◉ ◍ ●`. Earned months render at full opacity, open months at `opacity-30`, future months are hidden. Each badge gets a Codex v34 entry under a new category, **Usership Tenure** (12 badges plus 4 arc badges).

---

### ━━ Q1 · RHYTHM ━━ *the system learns your day*

#### MONTH I · `·` THRESHOLD: barebone, first day
| | |
|---|---|
| **State** | Paid tier, day 1. DENSITY `breathable`. Five surfaces only: **Time, Memory, Check-in, Self-care, Log.** Nothing else. The emptiness is deliberate. |
| **Layer** | `Usership:` widget appears with one line: `Day 1. Month I of XII. The system is beginning to know you.` |
| **Profile** | `/u/user` shows Profile, Team `[Usership]`, Local time, Weather. That is all. |
| **Story** | No chapter yet. The Memory widget asks first-contact questions: who, where, what for. |
| **Unlock M→II** | 30 days + Month I quota. |
| **Affirm** | *The first month. The system is beginning to know you.* |

#### MONTH II · `∘` PATTERN
| | |
|---|---|
| **Delivered** | **Chapter I** (first compressed paragraph). This is the first "the machine remembered me" moment. |
| **Layer** | **Memory Chapter widget** (`Chapter I:`) appears. Mood widget gains the `History:` view through label cycling. Weekly digest line in the LOG (`WK:`). |
| **Profile** | `Activity:` block lights (journal entries / memories / active days). |
| **Affirm** | *Two months in. Patterns are starting to form.* |

#### MONTH III · `○` RHYTHM, first arc
| | |
|---|---|
| **Delivered** | Chapter II plus **Arc I · Rhythm** (Q1 compressed). |
| **Layer** | DENSITY → `comfortable`. `Months unlocked: 3/12` counter appears. Custom themes unlocked. Self-care gains `Why This:`. |
| **Profile** | **Memory Story** block appears on `/u/user` for the first time, seeded from Arc I (privacy toggle `showMemoryStory`). |
| **Badge** | `○` plus arc badge `[RHYTHM]`. |
| **Affirm** | *Three months. You have reached Active User status.* |

### ━━ Q2 · PORTRAIT ━━ *the system names who you are*

#### MONTH IV · `◌` PORTRAIT
| | |
|---|---|
| **Layer** | **Psychological Profile: OS v.N** header appears. **Soul archetype** is revealed with its description. This is the biggest single reveal of the year, so it is staged with the 1400ms fade-in. |
| **Profile** | `Soul archetype:` line on `/u/user`. |
| **Affirm** | *Four months. The portrait deepens.* |

#### MONTH V · `◎` VALUES
| | |
|---|---|
| **Layer** | `Core values:` (3–5, from Memory answers). Self-care gains the `Practice:` view. Widget arrange unlocked. |
| **Story** | The chapter now cites the operator's own values back to them. |
| **Affirm** | *Five months. Consistency is its own reward.* |

#### MONTH VI · `◑` MERIDIAN, half-year
| | |
|---|---|
| **Delivered** | Chapter V plus **Arc II · Portrait** plus the **Half-Year Chapter**: both arcs read together as one page. This is the mid-year ceremony. |
| **Layer** | DENSITY → `compact`. **Indexes** block appears (Self-awareness · User score · Person score · Longevity · Composite). `Self-awareness: N%` is shown. |
| **Profile** | Indexes and Self-awareness lit. The tenure row now shows a half circle. |
| **Badge** | `◑` plus `[PORTRAIT]`. |
| **Affirm** | *Six months. The journey is half-declared.* |

### ━━ Q3 · PRACTICE ━━ *self-care becomes identity*

#### MONTH VII · `◐` LISTENING
| | |
|---|---|
| **Layer** | `Emotional patterns:` and `Behavioral cohort:` revealed. **QI terminal** (`/qi` RFI) unlocked: the operator can now question their own record. |
| **Story** | The chapter adds a "what changed since Chapter I" sentence for continuity. |
| **Affirm** | *Seven months in. The system has been listening.* |

#### MONTH VIII · `◒` RARE AIR
| | |
|---|---|
| **Layer** | `Pattern strength:` index with ↳ trait breakdown (like Machiavelli's 5 traits). Narrative reflection unlocked (`narrativeReflection`). |
| **Profile** | Pattern strength appears publicly. |
| **Affirm** | *Eight months. Rare air.* |

#### MONTH IX · `◕` HABIT, third arc
| | |
|---|---|
| **Delivered** | **Arc III · Practice**: the self-care arc, measured as completion against skip ratio over 90 days. |
| **Layer** | DENSITY → `dense`. `Behavioral traits:` revealed. `Level:` (Aquatic symbol, streak ≥ 7) shown. |
| **Badge** | `◕` plus `[PRACTICE]`. |
| **Affirm** | *Nine months. The self-care practice is a habit now.* |

### ━━ Q4 · INSTRUMENT ━━ *the interface becomes LOT® AI*

#### MONTH X · `◉` INSTRUMENT
| | |
|---|---|
| **Layer** | Indexes gain `Correlation: N%`. Data export unlocked. **Year Index preview**: the 9 chapter titles listed as a 9-line column. |
| **Story** | Memory questions shift to synthesis ("Which month changed you most?"). |
| **Affirm** | *Ten months. Almost there.* |

#### MONTH XI · `◍` THE EVE
| | |
|---|---|
| **Layer** | `Clearance level:` and `Memory Engine: AI-Powered` lit. The Memory widget runs a short **retrospective series**: 7 questions over 30 days whose answers seed the Annual Story. |
| **Affirm** | *Eleven months. One more.* |

#### MONTH XII · `●` LOT® AI: complete
| | |
|---|---|
| **Delivered** | Arc IV · Instrument plus the **Annual Story** (replaces the profile Memory Story) plus the **Year Index**. |
| **Layer** | DENSITY → `instrument`. Full System tab. **Legacy unlocks preview**: Weather Station block and Wallet. The interface now has the same shape as `/u/machiavelli`. |
| **Profile** | Every Machiavelli block is present. The tenure row is complete: `· ∘ ○ ◌ ◎ ◑ ◐ ◒ ◕ ◉ ◍ ●`. Team tag adds `[Year I]`. |
| **Badge** | `●` plus `[INSTRUMENT]` plus the year badge **`[LOT® AI · YEAR I]`**. |
| **Affirm** | *One year with LOT. The portrait is complete, and still evolving.* |
| **After** | Month XIII starts **Year II**. The track restarts with a second ring (`·` → `●●`), and chapters roll into a Year II Story. Legacy accounts accumulate years, which is how Machiavelli reached OS v.531. |

---

## 5. NEW WIDGETS & SURFACES (SPEC)

All follow LOT-STYLE-GUIDE: `Block` with label, label cycling, 1400ms fades, no emojis, periods.

### 5.1 `Usership:` widget (evolves `MonthlyPulseWidget`)
Persistent rather than dismiss-once. It collapses to one line after it is read.
```
Usership:        Month VII of XII.  ◐
                 ■■■■■■■□□□□□  Months unlocked: 7/12
                 Next: 18 days · 4 check-ins · 2 entries remain.
```
Label cycle: `Usership:` → `Track:` (12 glyphs with titles) → `Quota:` (four signal bars for the current month).
On unlock day it expands once with the affirmation and badge, then returns to compact.

### 5.2 `Chapter N:` widget (Memory Chapter: the paragraph-long insight)
```
Chapter VI:      Half a year. The tired mornings fell from five a week
                 to two. You stopped writing about noise in April …
                 Compressed from 212 entries.
```
Label cycle: `Chapter VI:` → `Numbers:` (journal · answers · check-ins · self-care, with Δ vs previous month) → `Affirmation:` → `Arc II:` (when present).
Clicking the paragraph steps back through earlier chapters (`Chapter V:`, `Chapter IV:` …). The year becomes readable as a book.

### 5.3 `Year:` widget (Month X+)
A 12-line index, one row per month: glyph · title · theme word · entries.
```
Year:   ·  I    Threshold   noise       41
        ∘  II   Pattern     mornings    88
        ○  III  Rhythm      order       97
        …
        ●  XII  LOT® AI     instrument 203
```

### 5.4 `/u/user` additions
- `Usership:` block: `Month VII · ◐ · Chapter VII: Listening`
- `Tenure:` row: the glyph sequence (earned at full opacity, open at 30%)
- `Memory Story:` gains `Chapter`/`Story` attribution and the compression line.
- **Progressive block reveal**: each block from Section 4 renders only after its month unlocks. This uses the existing render conditions plus `usership.monthsUnlocked >= N`.

### 5.5 LOG events
| Event | LOG label | Body (COCKPIT-RULE) |
|-------|-----------|---------------------|
| `usership_month_unlock` | `USR:` | `M07 · ◐ · J 18 · A 41 · C 13 · S 15` |
| `usership_chapter` | `CHPT:` | `VII · Listening · 212 src · 88w` |
| `usership_arc` | `ARC:` | `II · Portrait · M04–M06` |
| `usership_story` | `STORY:` | `Year I · 1,835 src → 176w` |

All four go into `displayableEvents`.

---

## 6. DATA MODEL & IMPLEMENTATION PLAN

```ts
// user.metadata.usership
interface UsershipState {
  startedAt: string            // paid-tier start, NOT joinedAt (fixes Gap 1)
  monthsUnlocked: number       // 0–12 (then year rollover)
  year: number                 // 1, 2, …
  currentWindowStart: string   // start of the open month
  chapters: Array<{
    month: number; title: string; paragraph: string; affirmation: string
    numbers: { journal: number; answers: number; checkins: number; selfcare: number }
    theme: string; sourceCount: number; sealedAt: string; badge: string
  }>
  arcs: Array<{ index: 1|2|3|4; title: string; paragraph: string; sealedAt: string }>
  story?: { year: number; text: string; sourceCount: number; sealedAt: string }
}
```

### Build order (ship-mode friendly, one feature per ship)

| # | Ship unit | Files | Size |
|---|-----------|-------|------|
| 1 | `usership.startedAt` set on tag grant, with backfill (first Usership tag date, else `joinedAt`) | `models/user.ts`, admin-api | S |
| 2 | Month unlock evaluator (time + quota) in `GET /api/usership` | `routes/api.ts`, new `utils/usership.ts` | M |
| 3 | `Usership:` widget replaces `MonthlyPulseWidget` | `components/UsershipWidget.tsx`, `System.tsx:558` | M |
| 4 | Chapter compression job plus `usership_chapter` event and whitelist | `scheduled-jobs.ts`, `memory/story-generator.ts`, `routes/api.ts:1086` | L |
| 5 | `Chapter N:` widget | `components/MemoryChapterWidget.tsx` | M |
| 6 | Tenure badges (Codex v34 · Usership Tenure, 16 badges) | badge engine, codex md | M |
| 7 | Progressive `/u/` reveal plus `Usership:` and `Tenure:` blocks | `PublicProfile.tsx`, `public-api.ts` | M |
| 8 | Arcs, Annual Story, `Year:` widget | job + widget | M |
| 9 | Machiavelli payload gains `usership` (`monthsUnlocked: 12`, year 41) so the demo shows the finished track | `public-api.ts` | S |

Doctrine notes: subscribe the widgets to `me` only (Render Isolation). Do the compression on the server, never at render time. Defer `recordSignal` on unlock with `setTimeout(0)` (Async Signal Recording).

---

## 7. MILESTONE SNAPSHOTS: SYSTEM TAB

```
MONTH I · breathable                MONTH VI · compact                  MONTH XII · instrument
─────────────────────────           ─────────────────────────           ─────────────────────────
Time:      09:12                    Time:      09:12                    Time: 09:12 · Florence 14℃
                                    Usership:  Month VI ◑  6/12         Usership: Year I ● 12/12
Usership:  Day 1. Month I.          Chapter V: You stopped writing      Story: You came in reading
                                      about noise in April …              the room and leave …
Check-in:  How are you?             Check-in · Mood · History           Year:  · ∘ ○ ◌ ◎ ◑ ◐ ◒ ◕ ◉ ◍ ●
                                    Self-care · Why This · Practice     Check-in · Mood · Patterns
Self-care: Breathe. 2 min.          Memory:  (cites your values)        Self-care · Practice · 480
                                    Indexes: SA 61 · Comp 58.3          Indexes: SA 79 · Comp 81.6
Memory:    Where are you                                                Profile: The Strategist
           writing from?                                                QI · Pattern strength · Traits
                                                                        Weather Station · Wallet
Log:       _                        Log:  CHPT: V · 168 src             Log: STORY: Year I · 1,835 src
```

---

## 8. RISKS & GUARDRAILS

- **No streak anxiety.** Months are delayed, never lost. Missed days never appear in red. "Open" is the only non-earned state.
- **Honesty over flattery.** A chapter cites real entries or says less. It is never generic praise. The deterministic fallback keeps the output truthful.
- **Privacy.** Chapters are private by default. Only the `Usership:` and `Tenure:` rows go public automatically. Memory Story publishing stays under `showMemoryStory`. Medical and resilience logs are excluded from chapter prompts (they follow the existing trauma protocol).
- **Cancellation.** Unlocked months, chapters and badges remain readable forever. The track pauses and resumes from the same month on return.
- **Cost.** One compression call per user per month, plus 4 arc calls and 1 story call per year. This is negligible next to the daily Memory loop.

---

## 9. LEXICON CANDIDATES (for promotion after recurrence)

```
TOKEN              MEANING                                                      REV   SINCE
USERSHIP-MONTH     Tenure unit: 30d time clock + presence quota both satisfied   A     20261212
PRESENCE-QUOTA     Monthly floor of journal/answers/check-ins/self-care          A     20261212
CHAPTER            Monthly Memory compression: 1 paragraph ≤ 90w + affirmation  A     20261212
ARC                Quarterly compression of 3 chapters (Rhythm/Portrait/Practice/Instrument)  A  20261212
YEAR STORY         Annual compression of 4 arcs; replaces profile Memory Story  A     20261212
TENURE TRACK       12-glyph Usership badge row  · ∘ ○ ◌ ◎ ◑ ◐ ◒ ◕ ◉ ◍ ●          A     20261212
CHPT:              LOG block label for usership_chapter                          A     20261212
```

---

## 10. SESSION LEDGER

```
FILES ADDED     docs/LOT-SR-20261212-USERSHIP-12M.md
CODE CHANGED    none (design session — build order in §6)
BUILD           not required (docs only)
NEXT SESSION    Ship unit 1–3: startedAt + unlock evaluator + Usership widget
```

```
================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-SR-20261212-USERSHIP-12M
================================================================================
```
