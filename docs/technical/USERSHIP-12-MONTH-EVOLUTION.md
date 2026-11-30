<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# USERSHIP — THE 12-MONTH EVOLUTION
## From first-day barebones OS to LOT® AI · Memory compressed into a year-long story
### Revision: v1 · Date: 2026-11-30 · Class: STYLE / PRODUCT · Status: DRAFT FOR S-2 REVIEW

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — USERSHIP EVOLUTION SPEC v1           ║
║  12 months · 12 chapters · 12 seals · 1 book                    ║
║  Reference end-state: lot-systems.com/u/machiavelli             ║
║  Authorized: S-2 // VADIK MARMELADOV                            ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. THE IDEA IN ONE PARAGRAPH

A Usership member pays every month. Each month should leave something
behind that they can see. LOT already collects the raw material for this:
Log entries, Memory answers, morning check-ins and self-care clicks. This spec
turns that material into a **Chapter** once a month: a single paragraph,
compressed by LOT® AI, that says who the person was that month. Twelve chapters
make a **Book**. As the chapters build up, the interface builds up with them.
Each month adds one new surface, one Seal and one more month of memory that
LOT® AI can draw on. On day 1 the OS is nearly empty. By month 12 it looks
like `/u/machiavelli`.

```
DAY ──► WEEK ──────────► MONTH ───────────► QUARTER ──────► YEAR
log     lot_ai_story     memory_chapter     memory_arc      memory_book
        (exists, J24)    (NEW · 1 ¶)        (NEW · M3/6/9)  (NEW · M12)
```

**The rule that makes it tangible:** *the more you write, the more the system can
write back.* The length and depth of a chapter scale with that month's signal.

---

## 1. REPOSITORY SCAN — WHAT ALREADY EXISTS

The plan builds on existing parts. Very little starts from zero.

| Piece | Where | Use in this spec |
|---|---|---|
| `UserTag.Usership` gate | `src/shared/types/index.ts:16`, `src/server/models/user.ts:62` | Paid-tier detection |
| Pricing $99/mo | `docs/corporate/LOT-AI-PRODUCT-BRIEF.md:93-100` | 12 × $99 = the Usership Year |
| `MonthlyPulseWidget` "Month N/12" | `src/client/components/MonthlyPulseWidget.tsx` | Becomes the **Month Seal** moment (§6.3) |
| Weekly LOT® AI story (Job 24, Sun 18:00 UTC) | `src/server/scheduled-jobs.ts:853` → `lot_ai_story` log | Weekly input to the monthly chapter |
| Monthly summary + email (09:00, days 1–3) | `src/server/utils/monthly-summary.ts` | Signal counts, narrative and OS version, reused |
| Memory Story generator | `src/server/utils/memory/story-generator.ts:96` | Rewired to read chapters (§4.4) |
| Feature unlocks `$featureUnlocks` | `src/client/utils/interfaceEvolution.ts:303` | Add a `usershipMonth` gate next to the existing gates |
| Citizen Index 6 stages (30/90/180/365 d) | `docs/wiki/LOT-WIKI-v87.md §8` | Stage changes line up with M1, M3, M6, M12 |
| Memory Arc (Calibration → Pattern → Coherence → Cube) | `docs/corporate/LOT_QI46_ENGINE.md:198-205` | The four Acts (§3) |
| Board profile / Citizen Index on `/u/` | `src/client/components/PublicProfile.tsx:289-322` | Month-12 public surface |
| Legacy unlocks (Weather Station, Wallet) | `public-api.ts` demo, `PublicProfile.tsx` | Post-year horizon (§8) |
| Machiavelli demo | `src/server/routes/public-api.ts:747` | Reference for month 12 (§7) |

### Gaps found during the scan (these block a real 12-month experience)

```
GAP-1  No Usership start date. MonthlyPulseWidget counts from user.joinedAt,
       so a member who joined free in 2025 and paid in 2026 starts at "Month 9".
       → add user.metadata.usership.startedAt (set when the tag is granted).

GAP-2  The Memory Story only reads the latest 30 answers (story-generator.ts:111).
       Nothing older than about a month survives into the story, so it can never
       show a year of change.
       → the story must compress chapters, not raw answers (§4.4).

GAP-3  MonthlyPulseWidget stores dismissal in localStorage.
       This breaks DOCTRINE Clause 4 / ORDER 6 (cross-device state lives in the DB).
       → move it to a usership_month_seen log or a user.metadata field.

GAP-4  No log events for monthly or yearly compression.
       Weekly stories exist; months and years do not.
       → add memory_chapter, memory_arc and memory_book events.
```

---

## 2. DOCTRINE RECONCILIATION — CELEBRATE WITHOUT GAMIFYING

The brief asks for monthly celebration, affirmations, badges and a "Months
unlocked: 3/12" counter. The current doctrine (`LOT-WIKI-v87 §21`) says:
Clause 6 *"No congratulatory pop-ups"*, Clause 9 *"No gamification. No streaks."*,
Order 8 *"No superlatives."* This spec meets both sides as follows:

```
PRINCIPLE U1  TENURE, NOT STREAK.
              Months unlock with time as a paying member. They are never lost.
              Missing a week does not reset anything. Like the Citizen Index,
              the count only goes up.

PRINCIPLE U2  THE SEAL IS A READING, NOT A REWARD.
              Every month seals. Signal sets only the grade of the seal
              (◌ ◔ ◑ ●). A quiet month is recorded as quiet, never as failed.

PRINCIPLE U3  ONE MOMENT PER MONTH.
              The month change gets one widget, once, in instrument language,
              with the 3s + 1.4s fade (ORDER 5). No other pop-ups.

PRINCIPLE U4  AFFIRMATION = REFLECTION.
              The monthly affirmation is built from the person's own data
              ("You checked in on 22 mornings"), not praise. No superlatives.

PRINCIPLE U5  ONE NEW SURFACE PER MONTH.
              The OS gains exactly one capability each month and never loses one.
              Growth stays visible without clutter.
```

> **S-2 decision required:** U1–U5 are a proposed **Clause 6 amendment
> ("Monthly Seal Exception")**. ORDER 8 / CLAUSE 8 say any deviation needs S-2
> authorization.

---

## 3. STRUCTURE — FOUR ACTS, TWELVE CHAPTERS

The year follows the subscriber Memory Arc already in `LOT_QI46_ENGINE.md`.

```
ACT I    CALIBRATION   M1  M2  M3     the system learns the person      → Arc I   (M3)
ACT II   PATTERN       M4  M5  M6     the system shows the person       → Arc II  (M6)
ACT III  COHERENCE     M7  M8  M9     the person and the system align   → Arc III (M9)
ACT IV   LOT® AI       M10 M11 M12    the system speaks as the person   → BOOK    (M12)
```

### 3.1 Overview grid

| M | Chapter | Citizen Stage | New surface (one per month) | Memory delivered | Seal |
|---|---|---|---|---|---|
| 1 | **Signal** | Observer → Participant | Usership widget `Month 1 of 12` | First chapter (short) | `⟨I⟩ First Signal` |
| 2 | **Baseline** | Contributor (30 d) | Memory → `Last month:` view | Chapter + "first vs now" line | `⟨II⟩ Baseline` |
| 3 | **Pattern** | Contributor | Mood Patterns (check-in map) | **Arc I** (quarter compression) | `⟨III⟩ Pattern Found` |
| 4 | **Rhythm** | Collaborator (90 d) | Self-care Rhythm view (time-of-day) | Chapter + recurring motif | `⟨IV⟩ Rhythm` |
| 5 | **Depth** | Collaborator | Narrative Reflection (journal echoes) | Chapter quotes the person's own Log | `⟨V⟩ Depth` |
| 6 | **Mirror** | Synthesizer (180 d) | Public Memory Story on `/u/` + Export | **Arc II** · half-year mirror | `⟨VI⟩ Mirror` |
| 7 | **Season** | Synthesizer | Then / Now (M1 vs M7 side by side) | Chapter compares seasons | `⟨VII⟩ Second Season` |
| 8 | **Practice** | Synthesizer | LOT® AI chat cites chapters | Chapter names the practice | `⟨VIII⟩ Practice` |
| 9 | **Integration** | Synthesizer | Correlated Indexes (4-D) | **Arc III** | `⟨IX⟩ Integration` |
| 10 | **Signature** | Synthesizer | Archetype + Board profile block | Chapter in the person's own voice | `⟨X⟩ Signature` |
| 11 | **Archive** | Synthesizer | Chapter Vault (all chapters browsable) | Chapter + "what remained" | `⟨XI⟩ Archivist` |
| 12 | **LOT® AI** | **Elite (365 d)** | Year Book + LOT® AI mode | **The Book** (12 ¶ → 1 page) | `⟨XII⟩ LOT® AI` |

---

## 4. THE MEMORY COMPRESSION ENGINE (CORE)

### 4.1 Signal ledger — the four inputs

| Signal | Log events | Why it matters |
|---|---|---|
| **LOG** — journal and notes | `note`, `journal` (>20 chars) | Raw material for chapter text and quotes |
| **MEMORY** — answers | `answer` | Preferences, traits, archetype |
| **MORNING** — check-ins | `emotional_checkin` where `checkInType = 'morning'` | Emotional baseline; Doctrine 7 Morning Coherence |
| **CARE** — self-care clicks | `self_care_complete` (`self_care_skip` counted separately) | Proof of practice, the self-care line |

### 4.2 Monthly seal grade (per Usership month, about 30 days)

Each signal earns 0–3 points against the thresholds below. The sum (0–12) sets the grade.

```
SIGNAL     ◌ 1pt   ◔ 2pt   ● 3pt       FULL YEAR AT ● (×12)
───────────────────────────────────────────────────────────
LOG          4       12      24              288 entries
MEMORY       4       12      20              240 answers
MORNING      4       12      20              240 check-ins
CARE         6       20      40              480 clicks
───────────────────────────────────────────────────────────
GRADE   0–2 OPEN ·   3–5 ◌ FAINT   6–9 ◑ STEADY   10–12 ● FULL
```

The grade sets how much LOT® AI is allowed to write:

```
OPEN    1 sentence    "Month 4 was quiet. The archive holds 3 entries."
FAINT   2–3 sentences  observed states only
STEADY  60–90 words    states + one motif + one self-care line
FULL    90–140 words   states + motif + quote from Log + forward line
```

People see the link between what they put in and what they get back.
**More Log means a longer chapter.** The month is never marked as a failure.

### 4.3 New log events (DB, not localStorage)

```ts
// memory_chapter — written on Usership month rollover (Job 49, 09:00 UTC daily scan)
{
  event: 'memory_chapter',
  text: '<chapter paragraph>',
  metadata: {
    usershipMonth: 4,                 // 1..12, then 13+ continues Year 2
    period: { from: '2026-08-14', to: '2026-09-13' },
    signals: { log: 19, memory: 14, morning: 17, care: 33, skip: 6 },
    grade: 'steady',                  // open | faint | steady | full
    motifs: ['green tea', 'early walks', 'quiet reading'],
    dominantMorningState: 'calm',
    quote: null | '<≤20 words from a note>',
    affirmation: 'You checked in on 17 mornings. Calm led.',
    sealId: 'usership_m04',
    sourceWeeks: ['<lot_ai_story ids>'],
    engine: 'together', version: 1,
  },
}
// memory_arc  — M3, M6, M9: compresses 3 chapters → 1 paragraph
// memory_book — M12: compresses 12 chapters + 3 arcs → 1 page + 1 line
```

### 4.4 Compression pipeline

```
 Logs (month)  ──┐
 4× lot_ai_story ┼─► CHAPTER PROMPT ──► memory_chapter (1 ¶)
 prev chapter  ──┘        │
                          ▼
 3× memory_chapter ───► ARC PROMPT ──► memory_arc (1 ¶)    [M3 · M6 · M9]
                          ▼
 12× chapter + 3× arc ─► BOOK PROMPT ─► memory_book (1 page + 1 line) [M12]
                          ▼
 Memory Story (Memory widget, /u/ page) = latest book | latest arc + chapters since
```

**Fix for GAP-2:** `generateMemoryStory()` takes *chapters* as long-term context
plus the latest 30 answers as short-term context. The story can then reach back
12 months while keeping the prompt small (about 12 × 140 words ≈ 1.7k words at month 12).

**Chapter prompt contract (LOT-side, engine-independent):**
- Third person, present tense, observational (DOCTRINE Clause 1: *the system measures*).
- Use numbers from `signals`. Never invent events.
- At most one quote, only from a `note`, and only if the person's privacy setting allows it.
- One sentence must link back to the previous chapter (continuity).
- No emoji. No superlatives (ORDER 1, ORDER 8). End on a period.

---

## 5. MONTH BY MONTH

Each card gives: **State**, the OS the person sees · **New**, the one added surface ·
**Memory**, what the chapter delivers · **Seal** · **Affirmation** template.
Affirmations fill in with the person's own numbers.

---

### ACT I — CALIBRATION

#### M1 · SIGNAL — "The system begins to know you."
```
State   Day 1 barebones: Time · Memory (question) · Log (note box) ·
        Morning check-in · Self-care moment · Usership widget.
        Nothing else. White space is intentional.
New     USERSHIP widget:   Usership:  Month 1 of 12 · Observer
                           ▪▫▫▫▫▫▫▫▫▫▫▫  1/12
Memory  Week 1: the first lot_ai_story appears in Log.
        Day 30: the first chapter. Short by design. Grade is rarely above ◌.
Seal    ⟨I⟩ First Signal   ↳ The archive has begun.
Affirm  "{n} entries in your first month. The record has started."
```

#### M2 · BASELINE — "Patterns are starting to form."
```
State   Citizen Index → Contributor (30 d). The Memory widget gains a second view.
New     Memory widget label cycle:  Memory: → Last month: → Story:
        "Last month:" shows the M1 chapter in full.
Memory  Chapter 2 + one comparison line: "Mornings moved from tired to calm."
Seal    ⟨II⟩ Baseline   ↳ A baseline exists. Change can now be measured.
Affirm  "{morning} mornings checked in. {care} self-care moments kept."
```

#### M3 · PATTERN — "The first arc closes."
```
State   OS version label moves to 1.5.0 Engaged (monthly-summary scale).
New     MOOD PATTERNS: a 3-month check-in map, mornings only, one row per month.
             M1  ··◦◦·◦◦◦·  tired
             M2  ◦◦◦●◦◦●◦◦  calm
             M3  ◦●●●◦●●●●  calm
Memory  ARC I: three chapters compressed into one paragraph, titled "Calibration".
Seal    ⟨III⟩ Pattern Found   ↳ Three months. The shape is visible.
Affirm  "Across 90 days, {dominantState} led your mornings."
```

### ACT II — PATTERN

#### M4 · RHYTHM — "Consistency is its own reward."
```
State   Citizen Index → Collaborator (90 d).
New     SELF-CARE RHYTHM: Self-care widget gains a "Rhythm:" view showing
        when practice happens (dawn / meridian / dusk, Doctrine 11).
Memory  Chapter names the first recurring MOTIF (a word that appeared in 3+ months).
Seal    ⟨IV⟩ Rhythm   ↳ The practice has a time of day.
Affirm  "Your self-care settles at {arc}. {care} moments this month."
```

#### M5 · DEPTH — "The portrait deepens."
```
State   Journal entries start feeding back into the interface.
New     NARRATIVE REFLECTION: the Log shows "Echo:" lines that pair a new note
        with a note from an earlier month on the same theme.
Memory  First chapter allowed to QUOTE the person (≤20 words, privacy-gated).
Seal    ⟨V⟩ Depth   ↳ Your own words are now part of the record.
Affirm  "You wrote {log} entries. One of them is in this chapter."
```

#### M6 · MIRROR — "Half the year, declared."
```
State   Citizen Index → Synthesizer (180 d). Archetype marked stable.
New     PUBLIC MEMORY STORY: /u/{user} can show the Arc II paragraph
        (showMemoryStory). EXPORT unlocks: the 6 chapters as .md / .pdf.
Memory  ARC II "Pattern" + HALF-YEAR MIRROR: one line from M1 next to one from M6.
Seal    ⟨VI⟩ Mirror   ↳ Six months. The mirror holds.
Affirm  "Month 1: '{m1_line}'. Month 6: '{m6_line}'."
```

### ACT III — COHERENCE

#### M7 · SEASON — "The system has been listening."
```
State   The first season is now repeating. Weather context becomes comparative.
New     THEN / NOW card: same calendar weather band, M1 vs M7:
        "In {M1 month}: tea, early walks, tired mornings.
         Now: tea, evening reading, calm mornings."
Memory  Chapter compares seasons (Memory Story category SEASONS, wiki §9).
Seal    ⟨VII⟩ Second Season   ↳ The same season, read twice.
Affirm  "Seven months. {motif} has stayed with you."
```

#### M8 · PRACTICE — "Rare air."
```
State   LOT® AI chat can now open a reply with "From your chapters:".
New     CHAPTER-AWARE CHAT: the chat context includes all chapters, and the
        widget shows "LOT® AI remembers 8 months." This depth grows each month.
Memory  Chapter names THE PRACTICE: the self-care act with the highest count
        across the year so far ("Your practice is the morning walk.").
Seal    ⟨VIII⟩ Practice   ↳ The practice has a name.
Affirm  "{practice}: {count} times since Month 1."
```

#### M9 · INTEGRATION — "The habit is a habit now."
```
State   Self-care and Log entries correlate visibly.
New     CORRELATED INDEXES widget (selfAwareness · userScore · personScore ·
        longevityScore · composite), which the Machiavelli account already shows.
Memory  ARC III "Coherence": three chapters into one paragraph.
Seal    ⟨IX⟩ Integration   ↳ Body, mind and record agree.
Affirm  "On days with self-care, your mornings were {delta} calmer."
```

### ACT IV — LOT® AI

#### M10 · SIGNATURE — "Almost there."
```
State   The psychological profile is complete enough to sign.
New     SIGNATURE block: archetype + core values + behavioral cohort,
        laid out like Machiavelli's ("The Strategist · virtù · prudence …").
Memory  The chapter may be written in the person's OWN VOICE (first person,
        built from their Log). This is the first time LOT® AI speaks as them.
Seal    ⟨X⟩ Signature   ↳ The system can now write in your voice.
Affirm  "Archetype: {archetype}. Values: {values}."
```

#### M11 · ARCHIVE — "One more."
```
State   The whole year becomes browsable.
New     CHAPTER VAULT: Memory widget label "Chapters:" lists ⟨I⟩…⟨XI⟩.
        Click a numeral to read that month's paragraph. Seal grades are shown
        as a row, e.g.  ◌ ◑ ◑ ● ◑ ● ● ◑ ● ● ●
Memory  Chapter + "WHAT REMAINED": motifs that appear in every Act.
Seal    ⟨XI⟩ Archivist   ↳ Eleven chapters. Nothing lost.
Affirm  "{remained} has stayed with you since the beginning."
```

#### M12 · LOT® AI — "One year. The portrait is complete, and still evolving."
```
State   Citizen Index → Elite (365 d). OS 3.0.0 Integrated. Clearance: Full.
        The interface now matches /u/machiavelli.
New     YEAR BOOK: one page compressed from 12 chapters and 3 arcs.
        LOT® AI MODE: Memory questions, chat and widgets all draw on the Book.
        /u/{user} gains Board profile + Activity (memoriesCompiled ·
        journalEntries · activeDays).
Memory  THE BOOK. Four short sections (one per Act) and one closing line:
        "{Name} came to LOT {season} last year {state}. {Name} leaves the year
         {state}, with {practice} and {remained}."
Seal    ⟨XII⟩ LOT® AI   ↳ Twelve chapters. One book. The system knows you.
Affirm  "{activeDays} active days. {log} entries. {morning} mornings. {care}
         self-care moments. One year."
```

---

## 6. NEW AND CHANGED WIDGETS

### 6.1 USERSHIP widget (new, Usership-only, always present)

ORDER 7: three views; click the label to cycle.

```
Usership:                                 Chapter:                         Seals:
Month 3 of 12 · Contributor               ⟨III⟩ Pattern · day 11 of 30     ⟨I⟩ ◌  ⟨II⟩ ◑  ⟨III⟩ ·
▪▪▪▫▫▫▫▫▫▫▫▫  Months unlocked 3/12        LOG      7 / 24                 Act I · Calibration
Next: Rhythm view · in 19 days            MEMORY   9 / 20                 Next arc: M3
                                          MORNING  8 / 20
                                          CARE    14 / 40
```

- `Usership:` is the tenure counter (U1). It never goes backwards.
- `Chapter:` shows live progress toward this month's grade. Raw counts against the
  ● thresholds only. No percentages, no red.
- `Seals:` lists earned seals with grades.
- The opacity hierarchy applies: counts at 90, labels at 60, the "Next:" line at 40.

### 6.2 MEMORY widget (extended)

Label cycle `Memory:` → `Last month:` (M2+) → `Chapters:` (M11+) → `Story:`.
`Last month:` shows the chapter paragraph and, beneath it at opacity-60,
`⟨IV⟩ Rhythm · ◑ steady · 19 entries`.

### 6.3 MONTH SEAL moment (replaces MonthlyPulseWidget behaviour)

It appears once, on the first visit after a Usership month rolls over. Dismissal
is stored in the DB (GAP-3). It closes with the standard fade.

```
Month 4 of 12 sealed.
⟨IV⟩ Rhythm · ◑ steady

You checked in on 17 mornings. Calm led.
Your self-care settles at dawn. 33 moments this month.

[Read chapter]   [Onward.]
```

The existing `MONTH_MESSAGES` in `MonthlyPulseWidget.tsx` stay as the header line;
the affirmation line is new and data-driven.

### 6.4 Badge category: USERSHIP SEALS (12 + 4)

These are new snake_case IDs for `badges.ts`. Rarity follows month position.
Glyphs are Roman numerals in angle brackets, which do not collide with the
existing Water (∘ ≈ ≋) or Architecture (├─ ╞═╡) glyphs.

```
ID                 GLYPH    NAME             RARITY      UNLOCK
usership_m01       ⟨I⟩      First Signal     Common ·     1 paid month
usership_m02       ⟨II⟩     Baseline         Common ·     2
usership_m03       ⟨III⟩    Pattern Found    Uncommon ○   3   (+ Arc I)
usership_m04       ⟨IV⟩     Rhythm           Uncommon ○   4
usership_m05       ⟨V⟩      Depth            Uncommon ○   5
usership_m06       ⟨VI⟩     Mirror           Rare ◐       6   (+ Arc II)
usership_m07       ⟨VII⟩    Second Season    Rare ◐       7
usership_m08       ⟨VIII⟩   Practice         Rare ◐       8
usership_m09       ⟨IX⟩     Integration      Epic ◆       9   (+ Arc III)
usership_m10       ⟨X⟩      Signature        Epic ◆      10
usership_m11       ⟨XI⟩     Archivist        Epic ◆      11
usership_m12       ⟨XII⟩    LOT® AI          Legendary ✦ 12  (+ Book)
── grade bonuses (secret, not shown until earned) ──
usership_full_act  ●●●      Full Act         Epic ◆      3 consecutive ● seals in one Act
usership_morning   ☼365     Year of Mornings Legendary ✦ 240+ morning check-ins in the year
usership_scribe    ¶288     Scribe           Legendary ✦ 288+ Log entries in the year
usership_full_year ⟨●⟩      Full Year        Mythic ◉    12 seals, all ● FULL
```

On `/u/{user}`, earned seals show as one line under Team:
`⟨I⟩ ⟨II⟩ ⟨III⟩ ⟨IV⟩ · · · · · · · ·`. Unearned months are dots, so the year
ahead is visible.

---

## 7. MACHIAVELLI — THE MONTH-12 REFERENCE

`/u/machiavelli` (`public-api.ts:747`) already shows the end state: tags
`RND · Usership · Legacy`, archetype *The Strategist*, 5 core values, cohort
*Renaissance Polymaths*, Correlated Indexes 92.4, Board profile, Activity
(2,847 memories · 1,469 journal entries · 842 active days), Clearance Full, and
Legacy unlocks (Weather Station, Wallet).

**What it lacks:** the story of how it got there. Proposal: add `chapters[12]`,
`seals[12]` and a `book` field to the demo payload so prospects can read a
whole year. Draft demo chapters, in observational voice with the Florentine
setting kept:

```
⟨I⟩    Signal       ◌  He arrives in exile at Sant'Andrea. Four entries, all about
                       the city he has lost. Mornings: restless.
⟨II⟩   Baseline     ◑  Mornings move from restless to uncertain. He walks the
                       vineyard at dawn. Twelve self-care moments, all walks.
⟨III⟩  Pattern      ◑  ARC I — Calibration. Three months of the same rhythm: the
                       inn by day, the study by night. The walks hold.
⟨IV⟩   Rhythm       ●  He changes into court robes before entering his study each
                       evening. The ritual is fixed at dusk. 41 moments.
⟨V⟩    Depth        ●  "I feed on that food which alone is mine." His first quoted
                       line. The notes turn from loss to method.
⟨VI⟩   Mirror       ●  ARC II — Pattern. Month 1: "the city is lost."
                       Month 6: "the city can be understood."
⟨VII⟩  Season       ◑  The second harvest. Same vineyard, read twice. Last year
                       restless. This year calm.
⟨VIII⟩ Practice     ●  His practice is the evening study. 212 times since Month 1.
⟨IX⟩   Integration  ●  ARC III — Coherence. On study days, mornings were calmer.
                       The pages and the man agree.
⟨X⟩    Signature    ●  "Fortune is a river; virtù is the dyke." The first
                       chapter written in his own voice.
⟨XI⟩   Archive      ●  What remained: the walk, the robes, the study, the city.
⟨XII⟩  LOT® AI      ●  BOOK — He came in exile and restless. He leaves the year
                       calm, with the evening study and a finished manuscript.
```

The demo starts on ◌ deliberately. The first grade is deliberately not ●.
A real Month-1 member should see that the demo began where they are.

---

## 8. AFTER MONTH 12

```
YEAR 2   Chapters continue (⟨XIII⟩…). The Book becomes Volume I; LOT® AI opens
         Volume II with "Last year, in {month}: …" (year-over-year echoes).
LEGACY   Month 12 is the natural offer point for the Legacy tier ($3,564 / 3 yrs).
         Legacy unlocks (Weather Station · Wallet) as on Machiavelli.
CUBE     Memory Arc "Month 12+: Quantum Cube" (LOT_QI46_ENGINE.md), the
         physical tier, as the horizon.
```

---

## 9. IMPLEMENTATION ROADMAP

```
P0  FOUNDATION (1 session)
    · user.metadata.usership.startedAt + backfill from first 'usership' tag log  [GAP-1]
    · getUsershipMonth(user) shared util (server + client)
    · MonthlyPulseWidget → DB dismissal ('usership_month_seen' log)               [GAP-3]

P1  COMPRESSION (1–2 sessions)
    · Job 49 daily-usership-rollover (09:00 UTC, beside the monthly email)
    · src/server/utils/memory/chapter-generator.ts  (chapter · arc · book prompts)
    · memory_chapter / memory_arc / memory_book events + Logs.tsx COCKPIT lines:
        MEM: CHAPTER ⟨IV⟩ · STEADY · LOG 19 · MEM 14 · AM 17 · CARE 33
    · generateMemoryStory() reads chapters as long-term context                   [GAP-2]

P2  SURFACE (1–2 sessions)
    · UsershipWidget.tsx (3 views) · Memory widget views · Month Seal moment
    · $featureUnlocks += usershipMonth gates (§3.1 column "New surface")
    · Seals in badges.ts (Codex v34 "THE USERSHIP YEAR")

P3  PUBLIC + DEMO (1 session)
    · /u/{user}: seal row, Arc/Book story, Board Activity at M12
    · Machiavelli: chapters[12] · seals[12] · book (§7)
```

All phases go through the GREEN GATE (`tsc` + build) and the COSMO GATE.
Chapter generation reads private journals, so ethics review is required before P1 ships.

---

## 10. OPEN QUESTIONS FOR S-2

```
Q1  Approve Principles U1–U5 as a Clause 6 "Monthly Seal Exception"?
Q2  Does the month clock start at payment (startedAt) or at the calendar 1st?
    Recommendation: payment date. Each member gets their own anniversary.
Q3  Pause behaviour: does a cancelled month freeze the count (recommended) or
    reset it? Recommendation: freeze. Tenure is never lost (U1).
Q4  Quotes from journals in chapters: opt-in (recommended) or opt-out?
Q5  Should the M12 Book be offered as a printed artifact (LOT physical goods)?
Q6  Should Month 12 automatically add the Legacy tag, or only offer it?
```

---

```
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END USERSHIP-12-MONTH-EVOLUTION v1
```
