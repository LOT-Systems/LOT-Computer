<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

```
================================================================================
LOT SYSTEMS / USERSHIP 12-MONTH EVOLUTION
DOCUMENT: USERSHIP-12M  rev A (DRAFT — design brainstorm, not yet implemented)
CLASS:    ENGINEERING / PRODUCT
S-2:      VADIK MARMELADOV
DATE:     2026-12-10
REFERENCE END-STATE: lot-systems.com/u/machiavelli (demo account)
================================================================================
```

# Usership: Twelve Chapters

A Usership member starts on day one with a bare system of five blocks.
Twelve months later they are running **LOT® AI**: a personal OS that knows them,
has a public face, and holds their year compressed into a single page of
memory.

Each month is a **Chapter**. A chapter is *unlocked by time* and
*written by signal*. At the end of each month the system:

1. **Compresses** that month's journal, Memory answers, check-ins and self-care
   into one paragraph: the **Chapter Memory**.
2. **Affirms** the operator with one sentence built from their own data,
   never a generic line.
3. **Unlocks** one new capability in the interface.
4. **Mints** one tenure badge.

The operator always sees the evolution in four places: the interface they
use, the paragraph about them, the badge on their profile and the counter
`Months unlocked: N/12`.

---

## 0. Contents

```
01  Principles
02  The four signal channels (what "evolution" is made of)
03  The Chapter Mechanic (time key + signal key)
04  The Compression Ladder (Memory Story delivery: day → year)
05  The Twelve Chapters (month-by-month spec)
06  Usership Widgets (new + evolved)
07  Tenure Badges (12 + 4 seals + 1 crown)
08  Public OS evolution (/u/username) mapped to Machiavelli
09  Signal ladder (on-track numbers per month)
10  Data model + API + jobs
11  Gaps found in the current codebase
12  Build order (phased implementation)
13  Open questions for S-2
```

---

## 01 // Principles

| # | Principle | Meaning in practice |
|---|-----------|---------------------|
| P1 | **Form follows tenure** | Day 1 is bare on purpose. Features arrive when the operator has the data to make them meaningful. An archetype on day 3 is a guess; in month 4 it is a reading. |
| P2 | **Time unlocks, signal writes** | A month always unlocks on schedule (they paid for it). Signal decides how *rich* the chapter is, never whether the operator moves forward. |
| P3 | **Never regress** | Nothing unlocked is ever taken away. A quiet month produces a quiet chapter, not a lock. |
| P4 | **The operator's own words** | Every chapter paragraph quotes or paraphrases at least one thing the operator actually wrote. Affirmations cite real numbers. No generic wellness copy. |
| P5 | **Compression is the product** | The value of the year is the **Chapter Memory**: twelve paragraphs, four arcs, one page. Everything else feeds it. |
| P6 | **Military purity** | ASCII symbols, `LABEL:` blocks, instrument readings. No emojis, no superlatives (LEXICON: MILITARY PURITY, COCKPIT-RULE). |
| P7 | **Self-care, not streak anxiety** | Gaps are named calmly ("A quiet month. 6 entries. The system held your place."). No fire icons, no loss-aversion pressure. |

---

## 02 // The Four Signal Channels

These four channels are the material evolution is made of. All four already
exist as log events.

| Channel | Log event(s) | UI surface | What it gives the AI |
|---------|-------------|------------|----------------------|
| **LOG** (journal / thoughts) | `note` | Log tab | Voice: the operator's words, themes, sentiment. Primary source for quotes. |
| **MEMORY** (answers) | `answer` | `Memory:` widget | Facts and preferences: the Memory Story substrate. |
| **CHECK-IN** (morning biofield) | `emotional_checkin` (counted as *morning* when local time < 12:00) | `Mood:` / EmotionalCheckIn | Rhythm and emotional baseline over time. |
| **SELF-CARE** (button clicks) | `self_care_complete` (+ `self_care_completed`) | SelfCareMoments | Body and practice: what the operator actually does for themselves. |

**Signal Weight (per month)**, a single number used for chapter richness:

```
SW = notes×3 + answers×2 + morning_checkins×2 + selfcare×1
     + active_days×1
```

Notes are weighted highest because they carry the operator's voice. The
compression quality depends most on them.

---

## 03 // The Chapter Mechanic

```
                 ┌────────────── TIME KEY ──────────────┐
usershipSince ──▶│ month boundary = same day-of-month    │──▶ Chapter N UNLOCKED
                 └───────────────────────────────────────┘        │
                                                                  ▼
                 ┌────────────── SIGNAL KEY ─────────────┐   Chapter N-1 SEALED
 month's logs ──▶│ SW → richness tier (QUIET/STEADY/FULL) │──▶ paragraph + affirmation
                 └───────────────────────────────────────┘   + badge + UI unlock
```

- **Month clock** counts from `usershipSince` (the date the Usership tag was
  first applied), **not** `joinedAt`. A free user who upgrades in their 8th
  month starts at Chapter 1.
- **Pause:** if Usership lapses, the clock pauses. Resuming continues at the
  same chapter. Nothing is lost (P3).
- **Richness tier** (per month) controls the chapter's *depth*, not access:

| Tier | Condition | Chapter output |
|------|-----------|----------------|
| `QUIET` | SW < 40 or active days < 4 | 2–3 sentences. Names the quiet calmly; carries forward one open question. |
| `STEADY` | SW 40–149 | Standard paragraph (80–120 words), 3 data points, 1 own-words quote. |
| `FULL` | SW ≥ 150 and ≥ 3 of 4 channels used | Paragraph plus **pattern line** ("Tuesdays are your clearest days") and a bonus **seal mark** `◆` on the chapter. |

**Unlock vs. Full.** The UI capability for month N unlocks on schedule. A
`FULL` chapter additionally adds a seal mark `◆` to that month's badge, so the
badge row on the profile shows how fully each month was lived:
`■◆ ■ ■◆ □ …`.

---

## 04 // The Compression Ladder: Memory Story Delivery

This is the core of the product: making a year of Memory *tangible*.

```
LEVEL  UNIT            CADENCE           SIZE                 WHERE THE OPERATOR SEES IT
─────  ──────────────  ────────────────  ───────────────────  ──────────────────────────────
L0     Entry           continuous        raw                  Log tab
L1     Week Trace      every Sunday      1 line (≤ 20 words)  Log: WEEK: block (from M2)
L2     Chapter         monthly           1 paragraph (≤120w)  Memory: widget · Chapters page
L3     Arc             M3, M6, M9, M12   1 paragraph + name   Arc card · profile
L4     Year Book       M12               1 page               Year Book page · /u/ Memory Story
```

**Hierarchical compression rule:** each level is generated from the level
directly below it **plus** a small sample of raw entries (top 5 by length or
sentiment intensity) to keep the operator's voice. This fixes the current
100-answer ceiling of `/memory/story` (see §11). A year of 2,000+ entries
compresses without ever sending them all to the model at once.

### L2 Chapter format (the monthly deliverable)

```
CHAPTER 04 · PORTRAIT                          Nov 10 – Dec 9 · STEADY
─────────────────────────────────────────────────────────────────────
This was the month you stopped apologising for rest. You wrote on
14 of 30 days, most often after 22:00, and three times you used the
word "enough". Your morning check-ins moved from tired to calm in the
second half, the same week you started the evening tea. Self-care
held at 4–5 a week and never broke.

"I don't need to earn the evening." (your words, Nov 23)

NOTES 14 · ANSWERS 31 · MORNINGS 19 · SELF-CARE 18 · SW 162
Open question for Chapter 05: what does "enough" look like at work?
```

Structure (enforced by prompt + validator):

1. **Opening sentence:** the month's theme, in second person.
2. **Evidence sentences:** 2–3 claims, each backed by a real count or a time pattern.
3. **Own-words line:** one quote from a `note` or `answer`, dated.
4. **Instrument line:** counts (COCKPIT-RULE: data only).
5. **Forward question:** seeds the next month's Memory Engine prompts
   (feeds PLANNER-CONTEXT-style injection into `buildPrompt()`).

### L3 Arc format (quarterly)

Three chapters become one named arc: e.g. *ARC I · THE GROUNDING (M1–M3)*.
One paragraph, plus the single sentence from each chapter that best predicted
what came next.

### L4 Year Book (month 12)

```
YEAR BOOK · <First Name> · Usership Year 1
─────────────────────────────────────────
I    THE GROUNDING    M1–M3   <arc sentence>
II   THE PORTRAIT     M4–M6   <arc sentence>
III  THE PRACTICE     M7–M9   <arc sentence>
IV   THE ARCHITECT    M10–M12 <arc sentence>

<one final paragraph: this becomes the public Memory Story on /u/username,
 the same slot Machiavelli's "The art of governance…" paragraph fills>

12 chapter lines (one sentence each) · 12 tenure badges · own-words index
```

**Tangibility checklist:** each month the operator can
- **read** a new paragraph about themselves (Chapter),
- **see** a new badge mark on their profile,
- **use** a new capability in the System tab,
- **count** the step: `Months unlocked: N/12`,
- **re-read** every previous chapter on the Chapters page (the story is cumulative, never overwritten).

---

## 05 // The Twelve Chapters

Each chapter has: **name · theme · UI state · unlock · AI guide behaviour ·
monthly ceremony · badge · public profile delta**.

The arc follows existing system vocabulary: `awakening → forming → assembled → integrated`
plus the Usership-only final state `LOT® AI`.

```
 ARC I  THE GROUNDING      M1  SIGNAL      M2  RHYTHM       M3  PATTERN
 ARC II THE PORTRAIT       M4  PORTRAIT    M5  VOICE        M6  MERIDIAN
 ARC III THE PRACTICE      M7  PROTOCOL    M8  DEPTH        M9  CONSTANCY
 ARC IV THE ARCHITECT      M10 ARCHITECT   M11 THRESHOLD    M12 LOT® AI
```

---

### ▌ARC I · THE GROUNDING · M1–M3 · *the system learns to listen*

#### M1 · SIGNAL · `[■□□□□□□□□□□□]` · phase: awakening

- **Theme:** Arrival. Just show up; the system is listening.
- **UI state (barebone, five blocks + Log):**
  ```
  <Name>
  Week 50; December 10, Thursday
  Time:        09:14
  Mood:        [check in]
  Self-care:   [one suggestion]
  Memory:      [one question]
  Usership:    Day 1 · Chapter 01 · Months unlocked: 0/12
  ```
  Density tier `breathable`. No widgets beyond these. The Log tab is fully open from day 1.
- **Unlock at start:** AI Memory Engine (Usership questions), Log.
- **AI guide:** Questions are *foundational*: morning beverage, sleep window,
  what calms you. One self-care suggestion per day, low effort. After the
  first `note`, the system acknowledges it once in `Memory:` ("Noted. The
  system read your first entry.").
- **Ceremony (end of M1):** First Chapter. Affirmation e.g. *"You arrived 22
  times. The system has a first sketch of you."* Seeds MonthlyPulse for M2.
- **Badge:** `usership_m01` `∘·` **Signal** ("First signal received").
- **Public profile delta:** `/u/` shows name, city, local time, `Usership` tag.

#### M2 · RHYTHM · `[■■□□□□□□□□□□]` · phase: awakening → forming

- **Theme:** Morning. Build the check-in ritual.
- **UI unlock:** **Morning Launch block** (`MCL:`): if a check-in happens before
  12:00, the next blocks re-order around it (intention prompt appears under
  Mood). **Week Trace** (L1) begins on Sundays in the Log.
- **AI guide:** Questions follow up on M1 answers ("You said tea calms you;
  does it still in the evening?"). Self-care suggestions adapt to check-in mood.
- **Ceremony:** Chapter 02 + affirmation citing mornings: *"19 mornings. Your
  calmest ones started before 08:00."*
- **Badge:** `usership_m02` `∘∘` **Rhythm**.
- **Public delta:** `Sound:` / weather lines appear on the public OS.

#### M3 · PATTERN · `[■■■□□□□□□□□□]` · phase: forming · ARC I SEAL

- **Theme:** The first patterns. "Active User" status (existing MonthlyPulse copy).
- **UI unlock:** **Intentions + Planner** widgets; **Mood history** (30-day
  ASCII strip `▁▂▃▅▃▂▅▆`).
- **AI guide:** First *pattern statements*: the system can now say "Tuesdays"
  or "after self-care, mood lifts".
- **Ceremony:** Chapter 03 **plus ARC I card**, *The Grounding*: the first
  multi-month compression, shown as a full-width card for 7 days.
- **Badge:** `usership_m03` `≈` **Pattern** + seal `usership_arc1` `├─┤` **Grounded**.
- **Public delta:** **Memory Story** slot becomes public-eligible (opt-in via
  existing `showMemoryStory`), showing the Arc I paragraph.

---

### ▌ARC II · THE PORTRAIT · M4–M6 · *the system describes you back*

#### M4 · PORTRAIT · `[■■■■□□□□□□□□]` · phase: forming → assembled

- **Theme:** Being seen. The first reading of who the operator is.
- **UI unlock:** **Archetype + Core Values** (psychologicalProfile:
  `archetype`, `archetypeDescription`, `coreValues`). Shown as a reading, with
  the count of entries it was built from ("from 214 entries").
- **AI guide:** Questions now probe *why*, not *what*. Self-care suggestions
  match archetype.
- **Ceremony:** Chapter 04. Affirmation names a value: *"Prudence appeared in
  9 of your notes this month."*
- **Badge:** `usership_m04` `≈·` **Portrait**.
- **Public delta:** archetype + core values on `/u/` (as Machiavelli:
  *The Strategist · virtù, prudence, adaptability*).

#### M5 · VOICE · `[■■■■■□□□□□□□]` · phase: assembled

- **Theme:** The journal becomes the centre. Thoughts over taps.
- **UI unlock:** **Journal Reflection**: after a `note`, the system can reply
  with one reflective line (opt-in). **Own-words index**: a quiet list of the
  operator's most-repeated meaningful words.
- **AI guide:** Memory questions start citing the operator's journal phrases.
- **Ceremony:** Chapter 05. If notes ≥ 12 this month, chapter tier is upgraded
  one step (voice is rewarded).
- **Badge:** `usership_m05` `≈≈` **Voice**.
- **Public delta:** `noteCount` / journal entries counter on the board profile.

#### M6 · MERIDIAN · `[■■■■■■□□□□□□]` · phase: assembled · ARC II SEAL · HALF-YEAR

- **Theme:** Half the year. Look back.
- **UI unlock:** **Chapters page** (`/log/chapters` or a Log filter): all
  sealed chapters in one scroll. **Widget Arrange** (existing Level-10 unlock,
  re-gated to tenure).
- **AI guide:** A *Half-Year Portrait*: what changed between Chapter 01 and
  Chapter 06, side-by-side ("In June you wrote about sleep. In November, about
  work boundaries.").
- **Ceremony:** **Half-Year Card**: ARC II paragraph + the M1→M6 diff, shown
  full-width for 7 days. This is the most important mid-point retention moment.
- **Badge:** `usership_m06` `≋` **Meridian** + seal `usership_arc2` `╞═╡` **Portrayed**.
- **Public delta:** `behavioralCohort`, `emotionalPatterns`.

---

### ▌ARC III · THE PRACTICE · M7–M9 · *the system starts to guide*

#### M7 · PROTOCOL · `[■■■■■■■□□□□□]` · phase: assembled → integrated

- **Theme:** From reflection to practice. The operator now has routines.
- **UI unlock:** **Self-care Protocol**: the most-used self-care actions
  become a named personal protocol (e.g. `PROTOCOL: tea · walk · stretch`)
  with adherence %. **QI terminal** (`/qi` RFI): operator can query their own record.
- **AI guide:** Proactive. The system now suggests *when*, not only *what*
  ("Your protocol slipped on travel days; here is a 3-minute version.").
- **Ceremony:** Chapter 07 + affirmation on adherence.
- **Badge:** `usership_m07` `≋·` **Protocol**.
- **Public delta:** `streak` / active days visible.

#### M8 · DEPTH · `[■■■■■■■■□□□□]` · phase: integrated

- **Theme:** Underneath the patterns.
- **UI unlock:** **Pattern Strength** (trait × count bars, Machiavelli
  `patternStrength` format) and **Integrity** reading (existing IntegrityWidget:
  says vs. does).
- **AI guide:** Asks the harder questions. RESILIENCE protocol available if
  depletion arcs are detected (trauma-informed, existing module).
- **Ceremony:** Chapter 08. Includes the first **contradiction** gently
  named (from Integrity), always paired with evidence of growth.
- **Badge:** `usership_m08` `≋≈` **Depth**.
- **Public delta:** `patternStrength` top-5 traits.

#### M9 · CONSTANCY · `[■■■■■■■■■□□□]` · phase: integrated · ARC III SEAL

- **Theme:** The practice is a habit now (existing MonthlyPulse copy).
- **UI unlock:** **Cohort Connect** (physiological cohort matching) +
  **Correlated Indexes** (selfAwareness / userScore / personScore /
  longevityScore).
- **AI guide:** Shifts from coach to partner: fewer prompts, better timed.
- **Ceremony:** Chapter 09 + **ARC III card** *The Practice*.
- **Badge:** `usership_m09` `≋≋` **Constancy** + seal `usership_arc3` `║─║` **Practised**.
- **Public delta:** `correlatedIndexes` composite + trend.

---

### ▌ARC IV · THE ARCHITECT · M10–M12 · *the system becomes yours*

#### M10 · ARCHITECT · `[■■■■■■■■■■□□]` · phase: integrated

- **Theme:** The operator shapes the OS.
- **UI unlock:** **Architect telemetry** (self-assembly modules, density
  `instrument` tier available), custom theme accent, **Export Data**.
- **AI guide:** Invites the operator to *write their own question* for the
  Memory Engine once a week.
- **Ceremony:** Chapter 10. Affirmation addresses the operator as builder.
- **Badge:** `usership_m10` `║·` **Architect**.
- **Public delta:** assembly phase indicator + board tenure months.

#### M11 · THRESHOLD · `[■■■■■■■■■■■□]` · phase: integrated

- **Theme:** One more (existing copy). Anticipation.
- **UI unlock:** **Year Book draft preview**: the first 11 chapter lines are
  visible, the 12th is blank (`XII ────── pending`). The operator can mark
  one chapter line as "keep exactly".
- **AI guide:** Asks retrospective questions designed to fill the Year Book's
  final paragraph ("What would you tell yourself on day 1?").
- **Ceremony:** Chapter 11.
- **Badge:** `usership_m11` `║·║` **Threshold**.
- **Public delta:** none (held for M12 reveal).

#### M12 · LOT® AI · `[■■■■■■■■■■■■]` · phase: LOT® AI · ARC IV SEAL · YEAR

- **Theme:** The portrait is complete, and still evolving.
- **UI unlock:** **LOT® AI**, the full evolved system, matching the
  Machiavelli reference: Legacy-level widgets (**Weather Station**, **Wallet /
  loyalty**), full widget catalogue, `Usership: Year 1 · LOT® AI` header.
- **AI guide:** Memory Engine runs with the **Year Book as system context**:
  every future question is informed by the whole year.
- **Ceremony:** **Year Book** (L4) delivered as a page and as an exportable PDF.
  Final paragraph replaces the public Memory Story (with consent).
- **Badges:** `usership_m12` `✦║✦` **LOT® AI** + seal `usership_arc4` `╔═╗`
  **Architected** + crown `usership_year1` `✦≋✦` **Year One** (MYTHIC, only if
  ≥ 8 of 12 chapters are STEADY or FULL; otherwise the crown remains
  available in Year 2. Time-based badges are still all granted.)
- **Public delta:** full board profile, as Machiavelli.

---

## 06 // Usership Widgets

All widgets use `Block label="X:"` and are Usership-only. They follow
RENDER-ISOLATION (narrow subscriptions) and CSS-ONLY PROGRESSION
(`data-usership-month="N"` on `<html>` drives visual tiers).

### 6.1 `Usership:` progress widget (evolves MonthlyPulseWidget)

Always visible, single line, click cycles views:

```
Usership:  Chapter 04 · Day 103          (view 1: position)
Usership:  Months unlocked: 3/12 ■■■□□□□□□□□□   (view 2: progress)
Usership:  Next: Voice in 17 days         (view 3: next unlock)
Usership:  Sealed ■◆ ■ ■◆                (view 4: chapter seals)
```

### 6.2 `New month:` ceremony widget (replaces MonthlyPulse banner on boundary day)

Shown once per month (server-tracked, not localStorage) at the top of System:

```
New month:   Chapter 05 · VOICE unlocked
             "Prudence appeared in 9 of your notes."      ← affirmation
             + Journal Reflection                          ← new capability
             ≈≈ Voice                                      ← badge
             [read Chapter 04]                             ← link to L2
```

Click to dismiss with existing DISMISS_PHRASES ("Onward." / "The system remembers.").

### 6.3 `Memory:` chapter insight (MemoryWidget secondary view)

Between questions, the Memory widget shows **last month's chapter paragraph**
(first 2 sentences + "read more"). This makes the compression visible daily,
not only on the boundary day.

```
Memory:   Last chapter: "This was the month you stopped apologising for
          rest. You wrote on 14 of 30 days…"   [Chapter 04 →]
```

### 6.4 `Affirmation:` (morning only, after check-in)

One line, rotates daily from a monthly pool of 5 data-grounded affirmations
generated at chapter seal. Shown only after a morning check-in: a reward for
the ritual.

### 6.5 `This month:` live chapter meter

Shows the in-progress chapter's signal by channel, so the operator sees the
paragraph being "written":

```
This month:  LOG ▮▮▮▮▯  MEM ▮▮▮▯▯  AM ▮▮▮▮▮  CARE ▮▮▯▯▯   → STEADY
```

### 6.6 Arc / Half-Year / Year Book cards

Full-width cards on M3, M6, M9, M12 boundaries, shown for 7 days, then
archived to the Chapters page.

---

## 07 // Tenure Badges

New category `usership` in `badges.ts`. Follows the existing Water /
Architecture dual-symbol pattern (provisional symbols, check for collisions
against the 843-badge codex before shipping).

| ID | Symbol (water / arch) | Name | Rarity | Condition |
|----|----------------------|------|--------|-----------|
| usership_m01 | `∘·` / `├` | Signal | common | Chapter 01 sealed |
| usership_m02 | `∘∘` / `├─` | Rhythm | common | Chapter 02 sealed |
| usership_m03 | `≈` / `├─┤` | Pattern | uncommon | Chapter 03 sealed |
| usership_m04 | `≈·` / `╞` | Portrait | uncommon | Chapter 04 sealed |
| usership_m05 | `≈≈` / `╞═` | Voice | uncommon | Chapter 05 sealed |
| usership_m06 | `≋` / `╞═╡` | Meridian | rare | Chapter 06 sealed |
| usership_m07 | `≋·` / `║` | Protocol | rare | Chapter 07 sealed |
| usership_m08 | `≋≈` / `║─` | Depth | rare | Chapter 08 sealed |
| usership_m09 | `≋≋` / `║─║` | Constancy | epic | Chapter 09 sealed |
| usership_m10 | `║·` / `╔` | Architect | epic | Chapter 10 sealed |
| usership_m11 | `║·║` / `╔═` | Threshold | epic | Chapter 11 sealed |
| usership_m12 | `✦║✦` / `╔═╗` | LOT® AI | legendary | Chapter 12 sealed |
| usership_arc1–4 | `├─┤ ╞═╡ ║─║ ╔═╗` | Grounded / Portrayed / Practised / Architected | rare→legendary | Arc sealed |
| usership_year1 | `✦≋✦` | Year One | MYTHIC | ≥ 8 STEADY/FULL chapters |
| usership_full_m | `◆` (modifier) | Full Chapter | — | Chapter tier = FULL (shown as suffix) |

Unlock messages follow the codex voice: `↳ Chapter 06 sealed. Half the year,
held. ≋`.

---

## 08 // Public OS Evolution (/u/username), mapped to Machiavelli

The demo account `machiavelli` (server-hardcoded in
`src/server/routes/public-api.ts`) is the **month-12+ reference**. Every field it
displays is assigned to the month in which a real member earns it:

| Month | Public field earned | Machiavelli value (reference) |
|-------|--------------------|-------------------------------|
| M1 | name, city, local time, `Usership` tag | Niccolò Machiavelli · Florence · RND/Usership/Legacy |
| M2 | weather, sound description | "Renaissance courtyard — distant church bells…" |
| M3 | Memory Story (Arc I paragraph, opt-in) | "The art of governance is the art of understanding human nature…" |
| M4 | archetype, archetypeDescription, coreValues | The Strategist · virtù, prudence, adaptability, fortune, statecraft |
| M5 | journal entries / noteCount | 1,469 |
| M6 | behavioralCohort, emotionalPatterns | Renaissance Polymaths · calculated restraint… |
| M7 | streak / active days | 1,469 / 842 |
| M8 | patternStrength top-5 | Strategic thinking 842 · Historical analysis 631… |
| M9 | correlatedIndexes | composite 92.4 · trend ascending |
| M10 | assembly phase, board tenure months | integrated |
| M11 | (held) | — |
| M12 | weatherStation, wallet/loyalty, full board profile, Year Book paragraph as Memory Story | Palazzo Vecchio Observatory · LOT-MACH-1469-FLOR |

Note: Machiavelli's volumes (2,847 answers, 1,469 notes, 842 active days) are
beyond a single year. He represents the *ceiling*, not the Year-1 target.
Proposal: add `usershipMonth: 12, chapters: [...]` with 12 sample chapter lines to
the demo payload so prospects can read a finished Year Book.

---

## 09 // Signal Ladder (on-track reference numbers)

Cumulative, *suggested* "on-track" values for a member living a STEADY year.
Used for the `This month:` meter targets and for calibrating richness tiers.
These are **provisional design numbers**, to be recalibrated from real Usership
data after the first cohort reaches M3.

| Month | Active days (cum.) | Notes | Answers | Morning check-ins | Self-care | Phase |
|-------|-------------------|-------|---------|-------------------|-----------|-------|
| M1 | 15 | 8 | 30 | 12 | 15 | awakening |
| M2 | 32 | 18 | 65 | 28 | 35 | awakening→forming |
| M3 | 50 | 30 | 100 | 45 | 55 | forming |
| M4 | 68 | 44 | 140 | 62 | 78 | forming→assembled |
| M5 | 86 | 62 | 180 | 80 | 100 | assembled |
| M6 | 105 | 80 | 220 | 98 | 125 | assembled |
| M7 | 124 | 98 | 260 | 116 | 150 | assembled→integrated |
| M8 | 143 | 116 | 300 | 134 | 175 | integrated |
| M9 | 162 | 134 | 340 | 152 | 200 | integrated |
| M10 | 181 | 152 | 380 | 170 | 225 | integrated |
| M11 | 200 | 170 | 420 | 188 | 250 | integrated |
| M12 | 220 | 190 | 460 | 206 | 275 | LOT® AI |

Roughly: 4–5 active days a week, ~4 notes a week, 1–2 Memory answers a day
when active, a morning check-in on most active days, self-care most days.

---

## 10 // Data Model, API, Jobs

### 10.1 Storage (no migration needed for v1)

Store in `user.metadata` (same approach as `lastMemoryStory`):

```ts
metadata.usership = {
  since: '2026-12-10T00:00:00Z',     // first Usership tag date
  pausedDays: 0,                     // lapse handling
  chapters: [
    {
      n: 1,
      name: 'SIGNAL',
      from: '2026-12-10', to: '2027-01-09',
      sealedAt: '2027-01-10T06:00:00Z',
      tier: 'STEADY',                  // QUIET | STEADY | FULL
      counts: { notes: 8, answers: 31, mornings: 12, selfcare: 15, activeDays: 16, sw: 125 },
      paragraph: '…',                  // L2
      quote: { text: '…', date: '2026-12-23', source: 'note' },
      forwardQuestion: '…',
      affirmations: ['…', '…', '…', '…', '…'],
      badge: 'usership_m01',
      ceremonySeenAt: null,            // server-side dismissal (cross-device)
    },
  ],
  arcs: [{ n: 1, name: 'THE GROUNDING', paragraph: '…' }],
  yearBook: null,
}
```

Move to a dedicated `UsershipChapter` table once chapters need querying
across users (analytics / cohort calibration).

### 10.2 API

```
GET  /api/usership/arc            → { month, day, monthsUnlocked, next, chapters[], arcs[], live: counts }
GET  /api/usership/chapter/:n     → full chapter
POST /api/usership/ceremony/seen  → { n }  (cross-device dismissal; emits SSE settings_updated)
POST /api/usership/chapter/:n/keep → mark a line "keep exactly" (M11)
```

Public profile adds `usershipMonth` and the badge-seal row; chapter text is
never public except the opt-in Memory Story paragraph.

### 10.3 Jobs (`scheduled-jobs.ts`)

- **Daily 06:00 UTC: `usership-chapter-seal`**: for each Usership user whose
  month boundary is today: count signals → tier → generate L2 (and L3/L4
  when applicable) → write metadata → `badge_unlock` log → `chapter_sealed`
  log (add to `displayableEvents`: BACKEND WHITELIST HYGIENE).
- **Weekly Sunday: `week-trace`** (from M2): L1 line written as a `week_trace` log.
- Failures: GRACEFUL DEGRADATION. If generation fails, the chapter is sealed
  with counts only and `paragraph: null`; retried next day. The UI unlock is
  never blocked by an AI failure.

### 10.4 Client gating

```ts
// src/client/utils/usership.ts (new)
export const USERSHIP_UNLOCKS: Record<number, string[]> = {
  1:  ['memoryAI', 'log'],
  2:  ['morningLaunch', 'weekTrace'],
  3:  ['intentions', 'planner', 'moodHistory'],
  4:  ['archetype'],
  5:  ['journalReflection', 'ownWords'],
  6:  ['chaptersPage', 'widgetArrange'],
  7:  ['selfcareProtocol', 'qiTerminal'],
  8:  ['patternStrength', 'integrity'],
  9:  ['cohortConnect', 'correlatedIndexes'],
  10: ['architect', 'customAccent', 'exportData'],
  11: ['yearBookPreview'],
  12: ['lotAI', 'weatherStation', 'wallet'],
}
```

`System.tsx` pro layout reads `usershipMonth` once; sets
`document.documentElement.dataset.usershipMonth`. Widgets check
`isUnlocked(key)` from a computed store. R&D / Admin bypass gating (they
keep today's full layout).

---

## 11 // Gaps Found in the Current Codebase (2026-12-10 scan)

| # | Finding | File | Consequence | Fix in this plan |
|---|---------|------|-------------|------------------|
| G1 | Usership users get the **full pro layout on day 1** | `src/client/components/System.tsx` (~L537 "Full pro layout for R&D and Usership") | No barebone start → no felt evolution | §10.4 tenure gating |
| G2 | MonthlyPulse counts months from **`joinedAt`**, not Usership start | `src/client/components/MonthlyPulseWidget.tsx` | A member who upgrades after 8 free months sees "Month 8" on paid day 1 | `usershipSince` |
| G3 | MonthlyPulse dismissal stored in **localStorage** | same | Ceremony reappears per device; lost on clear | server `ceremonySeenAt` (CROSS-DEVICE-SYNC) |
| G4 | MonthlyPulse messages are **generic** per month | same | No personal data → low tangibility | data-grounded affirmations (§6.2) |
| G5 | `/memory/story` reads only the **last 100 answers**, ignores notes, regenerates one flat story | `src/server/routes/api.ts` (~L2608) | By M4+ the story forgets the beginning; journal voice missing | Compression Ladder (§04) |
| G6 | Assembly phase reaches `integrated` at 30 active days / 150 logs | `src/server/routes/public-api.ts` (~L1324) | Saturates in month 1–2; no headroom for a 12-month arc | Usership phase driven by chapter index (§05) |
| G7 | `boardProfile.boardTenureMonths` exists but drives nothing | `src/shared/types/index.ts` | Tenure data unused in UI | reuse as `usershipMonth` source of truth on profile |

---

## 12 // Build Order (phased)

| Phase | Scope | Size | Visible result |
|-------|-------|------|----------------|
| **B1** | `usershipSince` + `usershipMonth` on `getMe`/public profile; fix G2 | S | Correct month count |
| **B2** | `Usership:` widget (Months unlocked N/12), replaces generic MonthlyPulse line | S | Counter on System tab |
| **B3** | Chapter seal job + L2 generation + metadata storage + `chapter_sealed` log | M | First monthly paragraph |
| **B4** | `New month:` ceremony + `Memory:` chapter view + server dismissal (G3, G4) | M | Monthly celebration |
| **B5** | 12 tenure badges + 4 arc seals + crown in `badges.ts` | S | Badges on profile |
| **B6** | Tenure gating of pro layout (G1) with R&D/Admin bypass | M | Barebone day 1 → growing OS |
| **B7** | Arc (L3) + Half-Year card + Chapters page | M | Quarterly arcs |
| **B8** | Year Book (L4) + PDF export + public Memory Story swap; Machiavelli demo chapters | M | The year on one page |

Each phase is shippable alone and should go through the Benchmark green gate.
B1–B3 together deliver the first tangible month.

---

## 13 // Open Questions for S-2

1. **Existing members:** do current Usership members start at Chapter 01 on
   rollout day, or get back-dated chapters from `usershipSince` (counts only,
   with the paragraph generated retroactively)? *Recommendation: back-date
   counts and badges, generate only the latest chapter's paragraph.*
2. **Day-1 barebone vs. current members:** gating (B6) would remove widgets
   existing members already use. *Recommendation: apply gating only to members
   whose `usershipSince` is after rollout; existing members are treated as
   already at their computed month.*
3. **Year 2:** continue as Chapters 13–24 with a new arc vocabulary, or
   restart the counter with a Year-2 badge set?
4. **Public Memory Story:** auto-replace at each Arc, or always ask?
5. **Chapter names** (SIGNAL, RHYTHM … LOT® AI): keep the military/terminal
   register, or align with the current alchemical codex voice (v33)?

---

```
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END USERSHIP-12M rev A
```
