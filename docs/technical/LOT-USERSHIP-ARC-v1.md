<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP ARC™ — v1
## Twelve Months from Barebone to LOT® AI
### Design specification · 2026-12-14 · Authorized: S-2 // VADIK MARMELADOV

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — DESIGN SPECIFICATION                  ║
║  USERSHIP ARC v1 · 12 MONTHS · MEMORY COMPRESSION STORY          ║
║  December 14, 2026 · Day 1204+ · COSMO® 896+ days                ║
║  Reference end-state: lot-systems.com/u/machiavelli              ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 00 // THE ONE-LINE IDEA

> **Every month of Usership, LOT® compresses that month into one paragraph,
> seals it, and opens one new piece of the interface.
> After twelve paragraphs, the user is holding a Year Codex. The OS around it
> is now LOT® AI.**

The user should be able to answer "what did I get this month?" without opening
Settings. The answer is always the same three things, delivered on the first
day of each Usership month:

```
  1  A SEAL        one new glyph in the Months row        ●●◐○········
  2  A CHAPTER     one paragraph — the month, compressed  (Memory widget)
  3  AN UNLOCK     one new surface of the OS              (widget / view / profile field)
```

Everything else in this document is the logic that produces those three things.

---

## 01 // DOCTRINE ALIGNMENT (READ FIRST)

The repository already contains three doctrine clauses that shape how a
"celebration" may look. The Arc is designed *into* them, not around them.

| Doctrine (LOT-WIKI-v87 §21, Rev K) | What it forbids | How the Arc complies |
|---|---|---|
| **Clause 6 · AMBIENT AI™** | Congratulatory pop-ups, progress celebrations | No modals, no confetti. The monthly acknowledgement is one `Block` row in the normal widget stack. Click is the ritual. It fades 3s + 1.4s (Clause 7). |
| **Clause 9 · LONG-TERM SIGNAL** | Days/weeks framing, streaks, leaderboards | The Arc's unit is the **month**. Grades use *active days within a month*, never consecutive streaks. Missing a week does nothing. No comparison with other users. |
| **Clause 10 · THE ARCHIVE IS THE RECORD** | — (mandate) | Each Chapter is a `Log` row (`event: 'usership_chapter'`). The Year Codex is assembled from the archive and nothing else. |

**Proposed amendment, needs S-2 authorization: CLAUSE 6a · MONTH SEAL.**
*"Once per Usership month the system may acknowledge, in one line, that a
month has been completed. It is a record, not a reward. No other
celebration is permitted."*

Tone rules, inherited from `docs/technical/LOT-STYLE-GUIDE.md`:
- No emoji.
- No superlatives.
- Periods over symbols.
- Verbs on buttons.
- Opacity 90/60/40.
- Fade-in 1400ms.

Affirmations below are written to those rules. They are statements of record,
not hype.

---

## 02 // TWO CLOCKS

A Usership month has two independent clocks. This is the core of the system.

```
  TENURE CLOCK  ──  calendar time since Usership began
                    Unlocks the SLOT for month N. Always advances.
                    Paying is enough to reach month 12.

  SIGNAL CLOCK  ──  what the person actually put into the system that month
                    Decides the GRADE of the seal and the DEPTH of the chapter.
                    Never blocks progress. Never subtracts.
```

**Why two clocks.** If unlocks depended only on activity, a paying member who
had a hard month would feel punished. That contradicts self-care. If unlocks
depended only on time, the evolution would feel fake.

So **time opens the door, and signal decides how much light comes in.**

### 02.1 Signal inputs (the four counted signals)

These are the evolutionary states named in the brief. All are already logged
in the `logs` table.

| # | Signal | Source event | Notes |
|---|---|---|---|
| S1 | **Log entries / thoughts** | `event = 'note'` (> 20 chars) | Primary signal. Word count tracked as `journalWords`. |
| S2 | **Memory answers** | `event = 'answer'` | Feeds the compression engine. |
| S3 | **Morning check-ins** | `event = 'emotional_checkin'` AND `metadata.checkInType = 'morning'` | Ritual signal. Evening and moment check-ins count as active days but not as S3. |
| S4 | **Self-care clicks** | `event = 'self_care_complete'` (plus legacy `self_care_completed`) | Care signal. Count it server-side. The current localStorage counter is not authoritative. |

An **active day** is a local-date with at least one S1–S4 event.

### 02.2 Seal grade (per month)

```
  ○  QUIET     0–7 active days      the month is kept, chapter is short (2 sentences)
  ◐  PRESENT   8–19 active days     standard chapter (1 paragraph)
  ●  FULL      20+ active days      full chapter + one "Signal line" quoting the user's own words
```

Bonus marks are shown as a superscript dot. They are not separate grades.
- **·L** Log-heavy month: 12+ notes or 3,000+ journal words.
- **·C** Care-heavy month: 15+ morning check-ins and 30+ self-care clicks.

### 02.3 "Months unlocked: N/12"

`monthsUnlocked = min(12, floor(usershipDays / 30.44) + 1)`

The current month counts as unlocked from its first day, so Month 1 is
unlocked on Day 1. The row of twelve cells shows the grade of each sealed month.
The current month shows `◌` while open. Future months show `·`.

```
  Months:   ● ● ◐ ◌ · · · · · · · ·        4 / 12
```

---

## 03 // THE COMPRESSION LADDER (the tangible part)

The story the user feels is **compression made visible**. Each level
compresses the level below it. The numbers are shown, so the user *sees* a
month of life turn into one paragraph.

```
  LEVEL   UNIT           SOURCE                          OUTPUT                  ENGINE (existing → new)
  ─────   ────────────   ─────────────────────────────   ─────────────────────   ──────────────────────────────
  L0      moment         tap / note / check-in / care    1 log row               logs table
  L1      day            ~10 Memory Q/A                  trait signal            memory.ts buildPrompt()
  L2      week           7 days of logs                  lot_ai_story            executeWeeklyLOTAIStory (exists)
  L3      MONTH          ~30 days · S1–S4 · L2 stories   CHAPTER (1 paragraph)   NEW: usership-month-seal job
  L4      quarter        3 chapters                      ARC LINE (1 sentence)   J32 quarterly-story-review (extend)
  L5      half-year      6 chapters                      MERIDIAN PAGE           NEW (Month 6)
  L6      YEAR           12 chapters + 4 arc lines       YEAR CODEX (1 page)     NEW (Month 12)
  L7      life           Year Codex                      ONE LINE                shown on /u/ profile
```

The compression ratio is printed under each Chapter (opacity 40):

```
  412 entries · 9,830 words · 31 days  →  94 words
```

That line is the "tangible evolution". The person sees their raw volume and
the distilled result side by side, every month.

### 03.1 Chapter generation contract

New job: **J-USA `usership-month-seal`**.
- Runs daily at 05:00 UTC.
- Acts only for users whose Usership month boundary passed in the last 24h.
- Idempotent per `(userId, monthIndex)`.

```
INPUT
  logs where userId = U and createdAt in [monthStart, monthEnd)
    S1 notes (full text), S2 answers (Q + A), S3 morning check-ins (states),
    S4 self-care (practice names), lot_ai_story rows (weekly compressions),
    previous chapter paragraph (continuity), archetype + cohort (if ≥ Month 4)

PROMPT RULES (Memory Engine voice, second person, present-perfect)
  - one paragraph, 70–110 words (QUIET: 2 sentences, ≤ 40 words)
  - name 1 recurring theme, 1 change vs last month, 1 thing kept
  - quote at most one phrase from the user's own notes (FULL grade only)
  - no diagnosis, no superlatives, no advice beyond one self-care suggestion
  - trauma protocol from memory.ts applies unchanged
  - title: 1–3 words, lowercase, e.g. "the quiet mornings"

OUTPUT → Log.create({
  event: 'usership_chapter',
  text: <paragraph>,
  metadata: {
    monthIndex, title, grade, bonus: ['L'|'C'],
    stats: { notes, journalWords, answers, morningCheckins, selfCare, activeDays },
    ratio: { inputWords, outputWords },
    affirmation, careFocusNext, engine: 'together'|'local'
  }
})
FALLBACK  composeLocalStory()-style template (story-generator.ts:176) — never skip a month
```

`usership_chapter` must be added to the `displayableEvents` whitelist
(LOT-DOCTRINE: Backend Whitelist Hygiene).

---

## 04 // THE THREE NEW WIDGETS

All three use the existing `Block` primitive (`label` column, `flex-1` value)
and are Usership-only.

### W1 · `Month:` (the evolved MonthlyPulseWidget)

When it appears: the first time the System page is opened after a Usership
month boundary. It shows once per month and dismisses on click.

```
  Month 4:      Four months. The portrait deepens.
                You kept 22 mornings and 41 care moments.
                Seal ● · Chapter "the slower mornings" is in Memory.

                4 / 12 months                                   (opacity 30)
```

Clicking it shows one dismiss phrase ("Noted.", "The system remembers.",
"Onward."), then a fade of 3s + 1.4s. This is the only monthly
acknowledgement.

### W2 · `Memory:` Chapter view (a mode of MemoryWidget)

On the first 7 days of a new month, the Memory widget's label cycles:
`Memory:` → `Chapter 3:` → `Memory:`. This uses the existing 2–3-view
label-cycling pattern. The chapter view shows last month's paragraph.

```
  Chapter 3:    the slower mornings
                You began most days before eight this month, and the
                notes got shorter and more exact. Work appeared in
                fourteen entries, rest in nine — the first month rest
                showed up on its own rather than as recovery. You kept
                the Ground practice even on the two heavy weeks. Next
                month, the system will ask more about evenings.

                412 entries · 9,830 words · 31 days → 94 words   (opacity 40)
```

### W3 · `Months:` (context widget — "Months unlocked")

This is a permanent row in the paid layout, next to "My Journey".

```
  Months:       ● ● ◐ ◌ · · · · · · · ·
                Months unlocked: 4 / 12 · Next: Rhythm in 9 days
```

Clicking the label cycles through three views:

```
  view 1  Months     the 12-cell row above
  view 2  Seals      [·] [:] [∴] [∷]   seal glyphs earned so far
  view 3  Ledger     This month: 14 notes · 61 answers · 11 mornings · 23 care
```

---

## 05 // THE TWELVE MONTHS

Each month has a **chapter name** (the story beat), an **OS state** (what the
UI looks like), an **unlock** (what is new), a **compression deliverable**, a
**self-care focus** (where the AI guides the person), an **affirmation**, and a
**seal**.

The OS state reuses systems already in the repo:
- Density tiers from `interfaceEvolution.ts`.
- OS versions from `os-api.ts`.
- Citizen Index stages.
- Day-milestone badges.

The Arc only *anchors* those systems to the calendar so they arrive in a
predictable order.

### MASTER TABLE

```
 M   CHAPTER       DENSITY       OS     NEW SURFACE (UNLOCK)                         COMPRESSION OUT          SEAL
 ──  ───────────   ───────────   ────   ──────────────────────────────────────────   ──────────────────────   ──────────
 01  BOOT          breathable    0.1    Barebone: Time · Memory · Log · Check-in      first Chapter            [·]  BOOT
                                        · Self-care · Months row
 02  CALIBRATION   breathable    0.5    Intentions · Check-in History view            Chapter 2 + delta line   [:]  CALIBRATE
 03  PATTERN       comfortable   1.0    Pattern Insights · Mood Patterns view         ARC LINE Q1 (1 sentence) [∴]  PATTERN
 04  PORTRAIT      comfortable   1.0    Psychological Profile (archetype) on /u/      Chapter + archetype      [∷]  PORTRAIT
 05  RHYTHM        compact       1.5    Planner · Calendar · Diurnal arc (MCL/EVE)    Chapter + rhythm map     [◇]  RHYTHM
 06  MERIDIAN      compact       1.5    Custom theme · MERIDIAN PAGE (half-year)      HALF-YEAR PAGE           [◈]  MERIDIAN
 07  DEPTH         compact       2.0    Narrative · Goal Journey · Intention History  Chapter + depth level    [○]  DEPTH
 08  RESONANCE     dense         2.0    Cohort Connect · Chat Catalyst · Sync         Chapter + "with others"  [◎]  RESONANCE
 09  RITUAL        dense         2.0    Self-care adaptive copy · Energy Capacitor    ARC LINE Q3              [●]  RITUAL
 10  INSTRUMENT    instrument    3.0    Biofield Engine group · Correlated Indexes    Chapter + index trend    [▣]  INSTRUMENT
 11  ARCHIVE       instrument    3.0    Export · full Log search · Year Codex draft   Chapter + draft codex    [▦]  ARCHIVE
 12  LOT® AI       instrument    3.0    YEAR CODEX · Architect · Board profile        YEAR CODEX + ONE LINE    [■]  YEAR ONE
                                        complete · Quantum Cube (physical)
```

The seal glyphs fill like a cube, `[·]` → `[■]`. This deliberately leads into
the Quantum Cube delivery at the Month-12 milestone
(`docs/corporate/LOT_QI46_ENGINE.md:207, :796`).

---

### MONTH 01 · BOOT

`Tenure Day 1–30 · OS 0.1 Initializing · density: breathable · Citizen: Observer → Participant`

**What the screen is.** Barebone on purpose: six rows and a lot of air.

```
  LOT                                   Dec 14 · 9:02 AM

  Time:         9:02 AM · Clear · 6℃
  Months:       ◌ · · · · · · · · · · ·    1 / 12
  Memory:       What did you drink first this morning?
                [Water]  [Coffee]  [Tea]  [Nothing yet]
  Check-in:     How is the morning?           (morning slot only)
  Self-care:    Step outside and get sunlight (5 mins)
  Log:          ______________________________
```

**AI guidance.** It asks first-layer Memory questions (Behavior). It offers
one self-care practice per day, always **Ground** or **Breathe**. It does not
interpret anything yet.

**Signal targets (for ● FULL).**
- 20 active days.
- 10 notes.
- 15 morning check-ins.
- 20 self-care clicks.
- About 200 answers. This is the existing pacing of 10/day; the target is not
  displayed.

**Chapter 1 shape.** "This is the first month. Here is what you noticed."
Second person. No archetype yet.

**Affirmation.** *"The first month. The system is beginning to know you."*
This line already exists in `MonthlyPulseWidget.tsx`.

**Seal.** `[·] BOOT · COMMON` — "↳ One month of record. The first line is written."

---

### MONTH 02 · CALIBRATION

`OS 0.5 Emerging · breathable · Citizen: Contributor (30+ days) · badge milestone_30 ≈ Wave`

**Unlock: Intentions widget, and Check-in History view.** The first time,
the person can *look back*.

**AI guidance.** Memory questions start referencing prior choices (the
threshold of 30 answers is already passed). Self-care rotates through all
five practices: Breathe, Release, Ground, Observe, Connect.

**Chapter 2 adds a DELTA LINE.** One sentence that compares to Chapter 1:
*"Mornings moved earlier by about forty minutes."* This is the first moment
the person sees the system *remember across months*.

**Affirmation.** *"Two months in. Patterns are starting to form."*

**Seal.** `[:] CALIBRATE · COMMON`

---

### MONTH 03 · PATTERN

`OS 1.0 Active · comfortable (scan-line texture appears) · "Active User status"`

**Unlock: Pattern Insights widget, and Mood Patterns view** (`moodPatterns`
flag forced on at M3).

**Compression: the first ARC LINE (L4).** Chapters 1–3 compress into one
sentence. It is shown under the Months row for the whole of Month 4:
*"Quarter one: from noticing mornings to keeping them."*

**AI guidance.** It names the person's strongest self-care practice and
suggests pairing it with a morning check-in. This is the first "routine"
guidance.

**Affirmation.** *"Three months. You have reached Active User status."*

**Seal.** `[∴] PATTERN · COMMON` — three dots, three months.

---

### MONTH 04 · PORTRAIT

`OS 1.0 · comfortable · Citizen: Collaborator (90+ days) · badge milestone_100 ≋ Current`

**Unlock: the Psychological Profile becomes visible on `/u/{user}`.**
- Archetype.
- Core values.
- Emotional patterns.
- Streak symbol, rendered as `Level:` glyph per `BADGE_LEVEL_DESIGN.md`.

This is the first time the evolution shows **to others**.

**Chapter 4** introduces the archetype by name. It must justify it with one
observed behavior: *"The system calls this The Cartographer — you map before
you move."*

**Memory depth.** Follow-up questions reach depth level 2 (Motivation).

**Affirmation.** *"Four months. The portrait deepens."*

**Seal.** `[∷] PORTRAIT · UNCOMMON`

---

### MONTH 05 · RHYTHM

`OS 1.5 Engaged · compact (grid texture) · MCL: / EVE: diurnal arc active`

**Unlock: Planner, Calendar, and the morning→evening arc.** The Morning
Coherence Launch and Evening Coherence Close jobs (J-MCL and J-EVE, which
already exist) start writing their `MCL:` and `EVE:` lines to the person's log.

**Chapter 5 adds a RHYTHM MAP.** It is a single ASCII line of the month,
one character per day:

```
  Rhythm:   ▪▪▫▪▪▪·▪▪▪▪▫▪▪·▪▪▪▪▪▪▫▪▪▪·▪▪▪▪▪
            ▪ morning check-in + care   ▫ one of them   · none
```

**AI guidance.** Evening reflection prompts start. Self-care suggestions are
now time-of-day matched: Release in the evening, Ground in the morning.

**Affirmation.** *"Five months. Consistency is its own reward."*

**Seal.** `[◇] RHYTHM · UNCOMMON`

---

### MONTH 06 · MERIDIAN (half-year)

`OS 1.5 · compact · badge milestone_180 · Custom Theme unlocked`

**Unlock: Custom theme.** The person colors their own OS. This is the first
fully *owned* surface.

**Compression: the MERIDIAN PAGE (L5).** Six chapters compress into one page
in four parts:

```
  MERIDIAN · Months 1–6

  Then:     (one sentence — who you were in Month 1, from Chapter 1)
  Now:      (one sentence — from Chapter 6)
  Kept:     (the practice that survived all six months)
  Released: (the theme that faded)

  6 chapters · 1,840 entries · 41,200 words  →  1 page
```

The page is delivered as the Month-6 `Memory:` chapter view, and as the
monthly email of the 1st (`monthly-summary.ts` HTML, extended).

**Affirmation.** *"Six months. The journey is half-declared."*

**Seal.** `[◈] MERIDIAN · RARE`. This is the half-cube, filled.

---

### MONTH 07 · DEPTH

`OS 2.0 Optimized · compact · Citizen: Synthesizer (180+ days) · RPG chapter: Integration`

**Unlock: the Narrative widget, Goal Journey, and Intention History.**
The `narrativeReflection` flag is forced on at M7.

**Memory depth.** Questions reach level 3 (Values). Chapter 7 is the first
to name a value conflict, gently: *"You wrote about freedom eleven times and
about duty nine. Both stayed."*

**AI guidance.** It suggests one longer self-care practice per week, such as
"Walk without a destination (30 mins)".

**Affirmation.** *"Seven months in. The system has been listening."*

**Seal.** `[○] DEPTH · RARE`

---

### MONTH 08 · RESONANCE

`OS 2.0 · dense (diagonal hatching) · connection dimension weighted`

**Unlock: Cohort Connect, Chat Catalyst, and the full Sync community view.**
The `communityRich` flag is forced on at M8.

**Chapter 8 adds a "with others" sentence.** It is anonymous and taken from
cohort patterns: *"Others in your cohort also moved their mornings earlier
this season."* This tells the person they are not alone, without
comparison or ranking.

**Affirmation.** *"Eight months. Rare air."*

**Seal.** `[◎] RESONANCE · RARE`

---

### MONTH 09 · RITUAL

`OS 2.0 · dense · self-care copy shifts natural → technical`

**Unlock: adaptive self-care and the Energy Capacitor.** Self-care buttons
now carry the person's *own* best practices back to them, ranked by what
they actually kept. The adaptive vocabulary already exists for 7+ day
streaks; at M9 it becomes the default.

**Compression: ARC LINE Q3.** *"Quarter three: the practice stopped needing
a reason."*

**Affirmation.** *"Nine months. The self-care practice is a habit now."*

**Seal.** `[●] RITUAL · EPIC`

---

### MONTH 10 · INSTRUMENT

`OS 3.0 Integrated · instrument (cross texture) · GENESIS: "a dense instrument panel"`

**Unlock: the Biofield Engine group and Correlated Indexes.**
- Biofield Engine group: QuantumState, PatternRecognition, AIFeedback,
  SignalStream, Integrity.
- Correlated Indexes: Self-Awareness, User / Person / Longevity scores,
  composite.

The System page now reads like the demo account: a full instrument panel.

**Chapter 10 adds an INDEX TREND.** It plots the composite index month over
month:

```
  Index:    61 → 64 → 66 → 70 → 71 → 74 → 77 → 79 → 82 → 84   ascending
```

**Affirmation.** *"Ten months. Almost there."*

**Seal.** `[▣] INSTRUMENT · EPIC`

---

### MONTH 11 · ARCHIVE

`OS 3.0 · instrument · exportData forced on`

**Unlock: Export, full-text Log search, and the YEAR CODEX DRAFT.** The
person can read the eleven chapters in sequence for the first time. The
draft Year Codex is visible but greyed (opacity 40). It shows the person
what Month 12 will compress.

**AI guidance.** It asks three Memory questions at depth level 4 (Soul). The
answers seed the Year Codex's closing line, so the person co-writes their
own ending.

**Affirmation.** *"Eleven months. One more."*

**Seal.** `[▦] ARCHIVE · EPIC`

---

### MONTH 12 · LOT® AI

`OS 3.0 · instrument · Citizen: Elite (365+) · badge milestone_365 ≋≋≋ YEAR ONE · anniversary`

**The system is now LOT® AI.**

What changes:
- The `Months:` row is complete: `● ● ◐ ● ● ● ◐ ● ● ● ● ●   12 / 12`.
- The Architect (Self-Assembly) widget is fully assembled.
- The Board profile on `/u/` shows tenure 12, Clearance, and Activity totals.
  This is the machiavelli layout.
- The Quantum Cube ships. It is the physical extension that QI46 already
  places at Month 12.

**Compression: the YEAR CODEX (L6) and ONE LINE (L7).**

```
  YEAR CODEX · {First name} · Usership Year One

  I    BOOT – PATTERN        (Arc line Q1)
  II   PORTRAIT – MERIDIAN   (Arc line Q2)
  III  DEPTH – RITUAL        (Arc line Q3)
  IV   INSTRUMENT – LOT® AI  (Arc line Q4)

  Kept all year:      Ground · morning check-in · short notes before eight
  Changed:            (one sentence)
  In your words:      "…" (one quote the person wrote, chosen by the engine)

  ────────────────────────────────────────────────────────────
  12 chapters · 4,910 entries · 118,400 words · 311 days → 1 page → 1 line

  ONE LINE:  "A year of learning that the morning is the whole day in miniature."
```

The **ONE LINE** replaces the generic Memory Story paragraph on
`/u/{user}`. It is the year in one sentence, and it is public only if
`showMemoryStory` is on.

**Affirmation.** *"One year with LOT. The portrait is complete — and still evolving."*

**Seal.** `[■] YEAR ONE · LEGENDARY`

---

## 06 // AFTER MONTH 12 — LEGACY (the machiavelli tier)

The demo account `/u/machiavelli` is a **post-arc** state. It shows:
- tags `RND · Usership · Legacy`
- 2,847 answers
- 1,469 notes
- 842 active days
- Pattern Strength Index 2847
- a Weather Station and a Wallet as "Legacy level unlocks" (`public-api.ts:745+`)

So the arc's end-state maps onto it this way:

| Demo field | Month-12 Usership equivalent | Year 2+ (Legacy) |
|---|---|---|
| `psychologicalProfile` complete | unlocked M4, deepened monthly | archetype evolves yearly |
| `correlatedIndexes.trend: ascending` | Index trend from M10 | multi-year trend |
| `memoryStory` (one paragraph) | **ONE LINE** from Year Codex | one line per year, stacked |
| `boardProfile.activity` | totals shown from M12 | — |
| Weather Station / Wallet | — | Legacy unlocks (Year 2) |
| `Legacy` tag | — | granted on 2nd Usership anniversary |

**Year 2** restarts the Months row as `Year II · ◌ · · · · · · · · · · ·`. The
Year One row collapses to one glyph, `[■]`, beside it. Codices stack. That is
the decade-scale view Clause 9 asks for.

---

## 07 // PUBLIC PROFILE EVOLUTION (`/u/{user}`)

The profile is where evolution becomes visible to others. Fields appear in
order. None appear early.

```
  M01   Name · City · Local time · Weather · Sound · [Usership]
  M02   + Months: ●◌··········
  M03   + Memory Story (Arc line Q1, if showMemoryStory)
  M04   + Psychological Profile: Archetype · Values · Level glyph
  M06   + Custom theme rendered on profile (theme transfer)
  M07   + Behavioral cohort
  M10   + Correlated Indexes
  M12   + Board profile complete · Year One seal [■] · ONE LINE replaces Memory Story
  Y2+   + Legacy unlocks (Weather Station, Wallet) — machiavelli state
```

---

## 08 // SEAL BADGES — "USERSHIP SEALS" (new category)

There are 12 visible seals and 4 hidden ones. Total +16, which takes the
Codex from 843 to 859. Ids are snake_case, per the Codex convention.

```
  ID                    GLYPH   NAME          RARITY      UNLOCK                          FLAVOR
  ───────────────────   ─────   ───────────   ─────────   ─────────────────────────────   ─────────────────────────────────────
  usership_seal_01      [·]     BOOT          COMMON      Usership month 1 sealed         ↳ The first line is written.
  usership_seal_02      [:]     CALIBRATE     COMMON      month 2                         ↳ The system remembers last month.
  usership_seal_03      [∴]     PATTERN       COMMON      month 3                         ↳ Three points make a pattern.
  usership_seal_04      [∷]     PORTRAIT      UNCOMMON    month 4                         ↳ You are visible now.
  usership_seal_05      [◇]     RHYTHM        UNCOMMON    month 5                         ↳ Morning and evening agree.
  usership_seal_06      [◈]     MERIDIAN      RARE        month 6                         ↳ Half the cube is filled.
  usership_seal_07      [○]     DEPTH         RARE        month 7                         ↳ The questions went deeper.
  usership_seal_08      [◎]     RESONANCE     RARE        month 8                         ↳ Others keep the same hours.
  usership_seal_09      [●]     RITUAL        EPIC        month 9                         ↳ The practice needs no reason.
  usership_seal_10      [▣]     INSTRUMENT    EPIC        month 10                        ↳ The panel reads you back.
  usership_seal_11      [▦]     ARCHIVE       EPIC        month 11                        ↳ Every page is in order.
  usership_seal_12      [■]     YEAR ONE      LEGENDARY   month 12                        ↳ The cube is whole.

  HIDDEN (secret_boss style)
  usership_full_year    ■■■     THE CONTINUOUS MYTHIC     all 12 months graded ● FULL     ↳ Twelve full months. Nothing was skipped.
  usership_return       ○→●     RETURN         RARE       a ○ QUIET month followed by ●   ↳ You came back. The system kept your place.
  usership_scribe       [≡]     THE SCRIBE     EPIC       ·L bonus in 6+ months           ↳ The Log is the long form of you.
  usership_keeper       [+]     THE KEEPER     EPIC       ·C bonus in 6+ months           ↳ Care, kept on purpose.
```

**RETURN** is the most important hidden badge. It turns a hard month into
part of the story instead of a failure, which is self-care-consistent.

Engineering note: `POST /sync-badges` (`src/server/routes/api.ts:684`)
whitelists only `milestone_7 / milestone_30 / milestone_100`. Seals must be
awarded **server-side** by the seal job, written to
`user.metadata.badges.earnedBadges`, and logged as `badge_unlock`. Otherwise
they are lost on another device.

---

## 09 // AFFIRMATION SYSTEM

There are three layers. Only Layer A is shown at the month boundary.

| Layer | Where | Frequency | Source |
|---|---|---|---|
| **A · Month line** | `Month:` widget | once / month | Fixed copy (§05). This is already in `MONTH_MESSAGES`. Keep it; it is good. |
| **B · Record line** | `Month:` widget, line 2 | once / month | Generated from stats: *"You kept {S3} mornings and {S4} care moments."* Uses only S3/S4 numbers, never totals across users. |
| **C · Chapter close** | last sentence of Chapter | once / month | AI-written. It must be one self-care suggestion for next month: `careFocusNext`. |

Layer C is how **the AI guides the person through self-care routines**. Each
Chapter ends by naming next month's focus. The Self-care widget then weights
that practice for the next 30 days. Guidance and celebration share one
loop:

```
  month N logs ─▶ Chapter N ─▶ careFocusNext ─▶ Self-care weighting (month N+1)
        ▲                                                    │
        └──────────── self_care_complete logs ◀──────────────┘
```

---

## 10 // DATA CONTRACT

### 10.1 New endpoint

```
GET /api/usership/arc            (Usership or RND; 403 otherwise)
→ {
    startedAt: ISO,
    monthIndex: 4,               // 1..12, then Year II
    monthsUnlocked: 4,
    nextUnlock: { month: 5, name: 'RHYTHM', inDays: 9 },
    current: { stats: {...S1–S4, activeDays}, gradeSoFar: '◐' },
    months: [
      { n: 1, name: 'BOOT', grade: '●', bonus: ['C'], seal: 'usership_seal_01',
        chapter: { title, paragraph, affirmation, ratio, careFocusNext } },
      ...
    ],
    arcLines: { q1?: string, q2?: string, q3?: string, q4?: string },
    meridian?: {...}, yearCodex?: {...}, oneLine?: string
  }
```

### 10.2 Storage

- **`user.metadata.usership.startedAt`.**
  - New field. It is set when the `usership` tag is added (`db:admin add-tag`
    and the Stripe webhook).
  - Backfill from the first log after the tag was granted, else `joinedAt`.
  - It is needed because tenure must not count free-tier time before
    payment.
- **`logs`** rows with `event = 'usership_chapter'`, `'usership_arc_line'`,
  `'usership_meridian'` and `'usership_year_codex'`. They are the archive
  (Clause 10).
- **`user.metadata.usership.months[n]`.** A small cache (grade, seal, title)
  for fast render. It can be rebuilt from logs.

### 10.3 Unlock wiring

The Arc does **not** replace `interfaceEvolution.ts`. It sets a **floor**:

```ts
// stores/evolution.ts — after getFeatureUnlocks()
const ARC_FLOOR: Record<number, Partial<FeatureUnlocks>> = {
  2:  { intentionHistory: false },          // Intentions widget shown; history view at M7
  3:  { moodPatterns: true, patternInsights: true },
  6:  { customThemes: true },
  7:  { narrativeReflection: true, intentionHistory: true },
  8:  { communityRich: true },
  11: { exportData: true },
}
// unlocks = OR(organic unlocks, ARC_FLOOR[1..monthIndex])
```

Highly active members can still unlock things earlier through the organic
7-dimension maturity score. The Arc only guarantees that **every** paying
member has the full instrument by Month 12.

Density follows the same rule:
`density = max(organicDensity, ARC_DENSITY[monthIndex])`.

---

## 11 // PREREQUISITE FIXES FOUND DURING SCAN

These are verified in source and must ship before or with Arc v1.

| # | Finding | Location | Effect today | Fix |
|---|---|---|---|---|
| F1 | `/api/me` profile omits `joinedAt` / `createdAt` | `src/server/models/user.ts:47-59` (`useProfileView` pick list) | `MonthlyPulseWidget` computes `monthNumber` from `user.joinedAt`, which is undefined, so it always gets 0. **The existing "Month N / 12" widget never renders.** | Expose `usershipStartedAt` (preferred) or `joinedAt` in `useProfileView`. |
| F2 | Tenure measured from `joinedAt`, not Usership start | `MonthlyPulseWidget.tsx` | Free-tier months would count as Usership months. | `metadata.usership.startedAt` (§10.2). |
| F3 | Badge sync whitelist has 3 ids | `src/server/routes/api.ts:684` | 840 of 843 badges are not persisted server-side. | Award seals server-side; widen the whitelist to `Object.keys(BADGES)` shared list. |
| F4 | Self-care counts live in localStorage | `SelfCareMoments.tsx` | Counts are not cross-device, so the S4 signal would be wrong. | Count `self_care_complete` logs server-side. |
| F5 | Doctrine Clause 6 forbids celebrations | `LOT-WIKI-v87.md:1467` | The monthly widget is technically non-compliant. | Ratify **Clause 6a MONTH SEAL** (§01). |

---

## 12 // BUILD ORDER (suggested sessions)

```
  S1  F1 + F2 + F4 fixes · usership.startedAt + backfill · GET /api/usership/arc (stats only)
  S2  W3 Months widget (row + Seals + Ledger views) · MonthlyPulse → W1 Month widget
  S3  J-USA usership-month-seal job · Chapter prompt + local fallback · usership_chapter whitelist
  S4  W2 Chapter view in MemoryWidget · compression ratio line · careFocusNext → Self-care weighting
  S5  Usership Seals (+16) · server-side award · Codex v34
  S6  ARC_FLOOR + ARC_DENSITY wiring · /u/ profile month-gated fields
  S7  Arc lines (Q1–Q4) via J32 · Meridian page · Year Codex + ONE LINE · monthly email extension
```

---

## 13 // SUCCESS SIGNALS

How S-2 will know the Arc is felt:
- **Month-2 retention** of new Usership members: Chapter 1 delivered vs not.
- **Share of Chapters opened** within 7 days of delivery. The target is 70%+.
- **RETURN badge rate.** This is the share of ○ QUIET months followed by
  ◐/● months. It is the self-care health metric.
- **S3 + S4 per active day**, compared M1 → M12. Did the routines take root?
- **ONE LINE public rate.** The share of Month-12 members who leave
  `showMemoryStory` on is the strongest signal that the story is theirs.

---

```
AUTHORIZED BY: S-2 // VADIK MARMELADOV
LOT® USERSHIP ARC™ v1 · design spec · no runtime code changed in this session
```
