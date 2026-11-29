<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE 12-MONTH ORBIT

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — PRODUCT DESIGN DOCTRINE              ║
║  USERSHIP · 12-MONTH EVOLUTION · DAY 1 → LOT® AI                ║
║  Drafted 2026-11-29 · Authorized: S-2 // VADIK MARMELADOV       ║
║  Reference end-state: lot-systems.com/u/machiavelli             ║
╚══════════════════════════════════════════════════════════════════╝
```

> The first day of Usership is a quiet room with five objects in it.
> The 365th day is a personal operating system that knows the person well
> enough to write their story back to them — one paragraph per month.

---

## 00 · INDEX

```
01  Premise — what the person must feel
02  The four evolution currencies
03  The Month Seal — how a month is "unlocked"
04  Memory Compression Ladder — day → week → month → quarter → year
05  The 12 Months — master table
06  The 12 Months — chapter cards (M01 … M12)
07  Usership-only widgets (Orbit, Capsule, Month Toast, Echo, Portrait)
08  Badges — the Orbit Codex (12 + 4 + 1)
09  Machiavelli mapping — the M12 reference account, field by field
10  UI evolution in four frames (Day 1 · M3 · M6 · M12)
11  Edge cases — pauses, gaps, cancellation
12  Data model & engineering hooks
13  Gaps found in the current code
14  Ship plan (phased)
```

---

## 01 · PREMISE

The person pays $99/month. They must be able to answer one question every
30 days without thinking: **"What did this month give me?"**

The answer is always three tangible things:

```
1.  A SEAL        — the month is visibly closed in the Orbit (●), with a grade.
2.  A CAPSULE     — one paragraph written by LOT® AI about who they were this month.
3.  A NEW ROOM    — one new widget / view / profile field the system opens for them.
```

Rules of the orbit:

| # | Rule | Why |
|---|------|-----|
| R1 | **Never regress.** A sealed month never un-seals; unlocked widgets never disappear. | Self-care is not a punishment loop. |
| R2 | **Tenure opens the door, practice furnishes the room.** Time unlocks the month; activity determines its grade and the richness of its Capsule. | Paying members always progress; active members progress *visibly better*. |
| R3 | **One new thing per month.** Never more than one major unlock per seal. | Tangibility comes from scarcity. Twelve clear steps beat forty blurred ones. |
| R4 | **The AI speaks more each month.** Month 1 the AI says one line. Month 12 it writes a portrait. | The voice itself is the evolution. |
| R5 | **Everything compresses upward.** Day logs → month capsule → quarter chapter → year portrait. Nothing is lost; everything gets shorter and truer. | "Memory compression" is the product. |

---

## 02 · THE FOUR EVOLUTION CURRENCIES

These are the only inputs that move the Orbit. All four already exist as LOG
events in `displayableEvents` (`src/server/routes/api.ts:1084`).

```
CURRENCY     LOG EVENT(S)                          WEIGHT   WHY THIS WEIGHT
────────     ────────────                          ──────   ───────────────
LOG          note  (journal entries, thoughts)      35%     Highest-signal input. Words are
                                                            the raw material of the Capsule.
CHECK-IN     emotional_checkin  (morning first)     25%     The daily heartbeat. Morning
                                                            check-in = +50% bonus credit.
CARE         self_care_complete / _completed        25%     The behaviour being trained.
                                                            Each click is a rep.
MEMORY       answer  (Memory widget responses)      15%     Feeds the Memory Story directly;
                                                            lower weight because it is prompted.
```

### Month Density Score (MDS · 0–100)

```
MDS = 35 · min(1, LOG_entries      / 20)
    + 25 · min(1, CHECKIN_days     / 22)     // morning check-ins count 1.5
    + 25 · min(1, CARE_clicks      / 30)
    + 15 · min(1, MEMORY_answers   / 25)
```

Targets are per-30-day month and deliberately humane — roughly *"most days,
one or two touches."* A person who only journals 20 times still earns 35/100.

### Cumulative 12-month reference line (a "full orbit" member)

```
           M1    M2    M3    M4    M5    M6    M7    M8    M9    M10   M11   M12
LOG        12    30    52    75    98   122   146   170   194   218   242   266
CHECK-IN   15    36    58    80   102   124   146   168   190   212   234   256
CARE       18    44    74   104   134   164   194   224   254   284   314   344
MEMORY     20    45    70    95   120   145   170   195   220   245   270   300
──────────────────────────────────────────────────────────────────────────────
TOTAL      65   155   254   354   454   555   656   757   858   959  1060  1166
```

Machiavelli (`/u/machiavelli`) is the *structural* target, not the numeric one:
his counters (2,847 answers · 1,469 notes · 842 active days) represent a
multi-year legacy account. A real member at M12 lands near ~1,100–1,300 total
entries and should see **every module Machiavelli shows** — that is the promise.

---

## 03 · THE MONTH SEAL

Month boundaries are **Usership anniversaries**, not calendar months
(start on 14 Mar → M1 seals 14 Apr). On the anniversary a server job seals the
month and writes one `usership_month_seal` LOG event.

```
GRADE      GLYPH   MDS       MEANING                         CAPSULE LENGTH
─────      ─────   ───       ───────                         ──────────────
OPEN        ○      0–24      Month passed, little signal.    1 sentence (system voice)
KEPT        ◐      25–59     The practice is present.        ~60 words
SEALED      ●      60–89     The practice is a habit.        ~100 words
RADIANT     ◉      90–100    The month is fully lived.       ~120 words + pull-quote
```

OPEN still advances the Orbit (R2). The person *sees* the difference between
`○` and `●` forever after — that is the incentive, not a lock.

---

## 04 · MEMORY COMPRESSION LADDER

This is the spine of the whole product. Every level is shorter than the one
below it and is shown in the UI with its **compression ratio** — so the person
literally watches their life being distilled.

```
LEVEL     UNIT        SOURCE                          OUTPUT                     LIVES IN
─────     ────        ──────                          ──────                     ────────
L0        Day         raw LOG (notes, check-ins,      —                          Log tab
                      care, answers)
L1        Week        7 days of L0                    3 signal words             Weekly summary
                                                      ("steady · tired · open")  (existing)
L2        MONTH       ~30 days L0 + 4 × L1            CAPSULE: headline +        Capsule widget,
                      + previous Capsule              1 paragraph + shift +      Orbit, LOG
                                                      affirmation
L3        QUARTER     3 Capsules                      CHAPTER: 1 paragraph,      Story Thread,
                                                      titled I / II / III / IV   /u/ profile
L4        YEAR        4 Chapters + 12 headlines       PORTRAIT: 12 lines +       /u/ memoryStory
                                                      1 paragraph (~200 words)   (M12)
```

### The Capsule schema (L2 — the monthly deliverable)

```ts
interface MonthCapsule {
  month: number                 // 1..12
  grade: 'open'|'kept'|'sealed'|'radiant'
  headline: string              // ≤ 8 words. "The month you started writing at night."
  paragraph: string             // 60–120 words, second person, specific
  signals: [string,string,string] // three words for the month
  shift: { from: string; to: string } // "scattered → rhythmic"
  pullQuote?: string            // RADIANT only — a line the person actually wrote
  affirmation: string           // one line, present tense
  invitation: string            // one self-care practice suggested for next month
  compression: { inputWords: number; outputWords: number } // shown as "4,812 → 94"
  counts: { log: number; checkin: number; care: number; memory: number; mds: number }
}
```

### Capsule writing rules (prompt doctrine)

```
C1  Cite at least two concrete details from THIS month's entries. No generic lines.
C2  From M2 onward, reference the previous Capsule ("Last month you … this month …").
C3  Second person, present-past. Never diagnose. Never moralise.
C4  Name one shift (from → to). Evolution must be stated, not implied.
C5  End on the person, not on LOT.
C6  If grade = OPEN, write one kind sentence and one invitation. No guilt.
```

### Example Capsule — Month 4, grade SEALED

```
┌─ MONTH 4 · SEALED ● ─────────────────────────── 4,812 → 97 words ─┐
│                                                                    │
│  The month you started writing before coffee.                      │
│                                                                    │
│  In March you checked in mostly at night; in April eighteen of     │
│  your check-ins came before 9am. You wrote about your father       │
│  three times and each entry was shorter and calmer than the last.  │
│  "Ground" became your most-used practice — eleven times, usually   │
│  after a "tired" check-in. The Memory answers say you prefer       │
│  quiet mornings and warm food; the journal says you are learning   │
│  to give yourself both.                                            │
│                                                                    │
│  signals   early · steady · softer                                 │
│  shift     night-processing → morning-intent                       │
│                                                                    │
│  “You are allowed to begin the day before the day begins you.”     │
│                                                                    │
│  Next month's practice: Observe — 2 minutes, after the check-in.   │
└────────────────────────────────────────────────────────────────────┘
```

---

## 05 · THE 12 MONTHS — MASTER TABLE

Four quarters, each with its own register. Each month = one seal, one capsule,
one new room, one badge.

```
Q    M    CODENAME     THE PERSON FEELS          NEW ROOM (UNLOCK)                 AI VOICE        BADGE
──   ──   ────────     ────────────────          ─────────────────                 ────────        ─────
I    01   BOOT         "It's quiet. It's mine."  Orbit + AI Memory engine on       1 line          [I]   ∘ Boot
I    02   SIGNAL       "It noticed something."   Mood pattern line + streak        2 lines         [II]  · Signal
I    03   RHYTHM       "I have a rhythm."        Chapter I · Story Thread · theme  1 paragraph     [III] ≈ Rhythm
───────────────────────────────────────────────────────────────────────────────────────────────────────────────
II   04   PORTRAIT     "It sees me."             Archetype + core values           paragraph +     [IV]  ◇ Portrait
                                                 (psych profile v1)                values
II   05   CADENCE      "My care has a language." Correlated Indexes · care         paragraph +     [V]   ∿ Cadence
                                                 language → technical              numbers
II   06   MERIDIAN     "I'm halfway — and        Chapter II · Half-Year Letter     a letter        [VI]  ◐ Meridian
                        different."              · QI RFI terminal
───────────────────────────────────────────────────────────────────────────────────────────────────────────────
III  07   ECHO         "It remembers me."        Echo widget ("7 months ago…")     cross-month     [VII] ⟲ Echo
                                                                                   recall
III  08   DEPTH        "It asks the right        Deep Memory questions · Cohort    asks back       [VIII]≋ Depth
                        question."               Connect
III  09   INTEGRATION  "The parts fit."          Chapter III · Integrity + Pattern synthesis       [IX]  ⊕ Integration
                                                 Recognition widgets
───────────────────────────────────────────────────────────────────────────────────────────────────────────────
IV   10   SIGNATURE    "This is my system."      Board Profile · QOS signature ·   signature       [X]   ✦ Signature
                                                 Weather Station
IV   11   LEGACY       "It's worth keeping."     Wallet · data export · Legacy     reflective      [XI]  ⌘ Legacy
                                                 preview on /u/
IV   12   LOT® AI      "It knows my story."      Year Portrait · full /u/ profile  the portrait    [XII] ◉ LOT® AI
                                                 · Legacy tag · Chapter IV
```

Quarter registers:

```
Q I    FOUNDATION    The system listens.          Interface: barebone, monochrome, 5 objects.
Q II   REFLECTION    The system mirrors.          Interface: profile appears, numbers appear.
Q III  RECALL        The system remembers.        Interface: time-depth — past months surface.
Q IV   AUTHORSHIP    The system writes with you.  Interface: full OS, public, portable, legacy.
```

---

## 06 · CHAPTER CARDS

Each card: **Interface state · Unlock · Capsule specifics · Affirmation · Badge ·
Public profile delta (`/u/user`).**

### M01 · BOOT  `[I] ∘`
```
INTERFACE    Barebone. Time · Emotional Check-In · Self-Care Moments · Log · Memory.
             No profile numbers. One ultra-quiet Usership line at the top:
             "Usership · Day 1 of 365".
UNLOCK       The Orbit widget (empty: ○○○○○○○○○○○○) + Memory engine switches to AI
             (already wired: user.ts → memoryEngine 'ai' when Usership + AI).
CAPSULE      "First Impression" — the AI's first read. Never longer than 60 words
             even at RADIANT; humility on day 30.
AFFIRMATION  "You showed up. That is the whole first lesson."
/u/ DELTA    Usership tag visible. Nothing else yet.
DAY-1 COPY   Toast on first paid login:  "Usership active. The system is listening."
```

### M02 · SIGNAL  `[II] ·`
```
INTERFACE    A thin 30-day mood line appears under Check-In. Streak counter appears.
UNLOCK       Mood pattern line · streak · Planner.
CAPSULE      First comparison: "Month 1 vs Month 2" — one sentence of change, always.
AFFIRMATION  "Patterns are not judgments. They are your handwriting."
/u/ DELTA    "Member for 2 months" + Orbit dots ●●○○○○○○○○○○.
```

### M03 · RHYTHM  `[III] ≈`   ← first quarter close
```
INTERFACE    Story Thread appears (stacked capsules, newest first). Custom theme opens.
UNLOCK       CHAPTER I compression (3 capsules → 1 paragraph titled "I · Foundation").
             Pattern Insights widget.
CAPSULE      Normal capsule + the Chapter. The Chapter is the first moment the person
             reads a "story" about themselves.
AFFIRMATION  "Three months. You have a rhythm now — and it is yours."
/u/ DELTA    Chapter I headline (opt-in, privacy setting showMemoryStory).
NOTE         Aligns with existing MONTH_MESSAGES[3] "Active User status".
```

### M04 · PORTRAIT  `[IV] ◇`
```
INTERFACE    Psychological profile v1 card: Archetype, 3 core values, 2 emotional patterns.
UNLOCK       psychologicalProfile.{archetype, coreValues, emotionalPatterns}.
CAPSULE      Must explain WHY the archetype — 2 cited entries.
AFFIRMATION  "You are more consistent than you think. Here is the evidence."
/u/ DELTA    Archetype + values (Machiavelli: "The Strategist · virtù · prudence …").
```

### M05 · CADENCE  `[V] ∿`
```
INTERFACE    Correlated Indexes widget (Self-Awareness · User · Person · Longevity).
             Self-Care language shifts natural → technical (existing 7-day rule, now
             permanent for Usership).
UNLOCK       CorrelatedIndexesWidget · Intentions history.
CAPSULE      Includes one number the person can feel: "You chose Breathe 23 times."
AFFIRMATION  "Care repeated becomes character."
/u/ DELTA    Composite index + trend arrow.
```

### M06 · MERIDIAN  `[VI] ◐`   ← half-year
```
INTERFACE    One-time full-screen "Half-Year Letter" (dismiss → stored in Story Thread).
UNLOCK       CHAPTER II · QI RFI terminal (the person can ask the system about
             themselves — Operator RFI doctrine).
CAPSULE      Capsule + Chapter II + the LETTER: AI writes ~200 words addressed to the
             person, comparing M1 headline to M6 headline verbatim.
AFFIRMATION  "Half a year of attention. You are not the person who started — good."
/u/ DELTA    Orbit half-filled ◐ glyph next to name.
```

### M07 · ECHO  `[VII] ⟲`
```
INTERFACE    Echo widget: "Seven months ago today you wrote: …" (one line, tap to open).
UNLOCK       Echo widget · cross-month recall inside Memory questions.
CAPSULE      Must reference a Capsule ≥ 3 months old (C2 extended).
AFFIRMATION  "What you wrote then is still holding you now."
/u/ DELTA    —  (Echo is private by design.)
```

### M08 · DEPTH  `[VIII] ≋`
```
INTERFACE    Memory questions visibly change register (advancedMemory unlock).
UNLOCK       Deep reflection questions · Cohort Connect (behavioralCohort shown).
CAPSULE      Ends with a question back to the person instead of an invitation.
AFFIRMATION  "You can hold harder questions now. That is strength, not weight."
/u/ DELTA    Behavioral cohort ("Renaissance Polymaths" on Machiavelli).
```

### M09 · INTEGRATION  `[IX] ⊕`   ← third quarter close
```
INTERFACE    Integrity + Pattern Recognition widgets; patternStrength bars.
UNLOCK       CHAPTER III · patternStrength top-5 traits.
CAPSULE      Synthesis: names how LOG, CHECK-IN and CARE relate ("on days you wrote,
             you cared for yourself 2× more").
AFFIRMATION  "The parts are talking to each other. That is integration."
/u/ DELTA    Pattern strength bars.
```

### M10 · SIGNATURE  `[X] ✦`
```
INTERFACE    Board Profile card (member #, member since, memories compiled, journal
             entries, active days). Weather Station.
UNLOCK       boardProfile · weatherStation · QOS signature lock event.
CAPSULE      "Your signature": the 3 behaviours most uniquely yours across 10 months.
AFFIRMATION  "No one else uses this system the way you do."
/u/ DELTA    Board profile + weather station.
```

### M11 · LEGACY  `[XI] ⌘`
```
INTERFACE    Export (all Capsules + Chapters as a PDF/MD "Book of Months").
             Wallet (Usership ledger: months paid ↔ months sealed).
UNLOCK       wallet · exportData · Legacy preview of /u/.
CAPSULE      Anticipatory: "Next month the system writes your year."
AFFIRMATION  "What you built is portable. It goes where you go."
/u/ DELTA    Legacy preview ribbon.
```

### M12 · LOT® AI  `[XII] ◉`   ← full orbit
```
INTERFACE    The full OS. Every module Machiavelli shows. Orbit closes ●●●●●●●●●●●●
             and collapses into a single ◉ next to the person's name.
UNLOCK       YEAR PORTRAIT (L4) → becomes /u/ memoryStory · Chapter IV · Legacy tag ·
             "LOT® AI" label replaces "Memory" as the widget title.
CAPSULE      Month 12 Capsule + Chapter IV + PORTRAIT:
               — 12 lines, one per month headline (the "Year in Twelve Lines")
               — 1 paragraph, ~200 words, the compressed story of the year
               — compression ratio for the whole year ("61,204 → 212 words")
AFFIRMATION  "One year. The portrait is complete — and still evolving."
/u/ DELTA    Full profile: memoryStory = Portrait paragraph, Legacy tag, ◉ seal.
AFTER M12    Year 2 begins a second Orbit drawn as an outer ring. Year 1 Portrait is
             frozen and readable forever.
```

---

## 07 · USERSHIP-ONLY WIDGETS

### 7.1 · ORBIT — "Months unlocked: 3/12"
Always visible on System for Usership. One line collapsed, details on tap
(LOT click-to-cycle convention).

```
Usership:
  ● ● ◐ ○ ○ ○ ○ ○ ○ ○ ○ ○      Months unlocked  3/12
  Day 74 · next seal in 16 days · RHYTHM
```
Cycle view 2 (tap):
```
  LOG 52 · CHECK-IN 58 · CARE 74 · MEMORY 70
  This month: MDS 63 → on track for ●
```
Cycle view 3 (tap):
```
  I   BOOT      ●   "The month you kept showing up."
  II  SIGNAL    ●   "The month mornings got quieter."
  III RHYTHM    ◐   in progress
```

### 7.2 · MEMORY CAPSULE — last month's paragraph
Shown for 7 days after each seal, then folds into Story Thread.
Layout: see example in §04. Header always shows the compression ratio.

### 7.3 · MONTH TOAST — the celebration
Fires once on first visit after a seal (server-flagged, not localStorage-only).
Evolves the existing `MonthlyPulseWidget`.

```
Month 4:
  ◇  PORTRAIT unlocked.
  "You are more consistent than you think. Here is the evidence."
  [ Read your capsule ]                          tap anywhere → "Onward."
```

### 7.4 · ECHO (M07+)
```
Echo:
  4 months ago today — "I want my mornings back."
  You have had 41 mornings back since.
```

### 7.5 · STORY THREAD (M03+)
Vertical timeline, newest first. Chapters render as wider blocks between
capsules. The thread *is* the book; Export (M11) prints it.

```
  ◉ XII  LOT® AI       Portrait ·····························
  ● XI   LEGACY        "The month you kept the receipts."
  ● X    SIGNATURE     "The month you stopped explaining yourself."
  ═══ CHAPTER III · RECALL ══════════════════════════════════
  ● IX   INTEGRATION   …
```

### 7.6 · PORTRAIT (M12)
Replaces Memory Story on `/u/user` and in Settings → Memory Story.

---

## 08 · BADGES — THE ORBIT CODEX

17 badges, Usership-exclusive. Plain ASCII/Unicode, consistent with Badge Codex
v33 (843 badges) and the Aquatic ∘ ≈ ≋ lineage.

```
ID                    GLYPH   NAME           CONDITION                         RARITY
──                    ─────   ────           ─────────                         ──────
orbit_m01             ∘       Boot           Seal M1 (any grade)               COMMON
orbit_m02             ·       Signal         Seal M2                           COMMON
orbit_m03             ≈       Rhythm         Seal M3                           UNCOMMON
orbit_m04             ◇       Portrait       Seal M4                           UNCOMMON
orbit_m05             ∿       Cadence        Seal M5                           UNCOMMON
orbit_m06             ◐       Meridian       Seal M6                           RARE
orbit_m07             ⟲       Echo           Seal M7                           RARE
orbit_m08             ≋       Depth          Seal M8                           RARE
orbit_m09             ⊕       Integration    Seal M9                           EPIC
orbit_m10             ✦       Signature      Seal M10                          EPIC
orbit_m11             ⌘       Legacy         Seal M11                          EPIC
orbit_m12             ◉       LOT® AI        Seal M12                          MYTHIC
──────────────────────────────────────────────────────────────────────────────────────
chapter_i             I       Foundation     Q1 sealed, all 3 ≥ ◐              RARE
chapter_ii            II      Reflection     Q2 sealed, all 3 ≥ ◐              RARE
chapter_iii           III     Recall         Q3 sealed, all 3 ≥ ◐              EPIC
chapter_iv            IV      Authorship     Q4 sealed, all 3 ≥ ◐              EPIC
full_orbit_radiant    ◉◉      Radiant Orbit  All 12 months ◉ RADIANT           SECRET BOSS
```

Grade decoration on any month badge: `[IV ◇ ●]` sealed, `[IV ◇ ◉]` radiant.
The badge row on `/u/` reads like a sentence: `∘ · ≈ ◇ ∿ ◐ ⟲ ≋ ⊕ ✦ ⌘ ◉`.

---

## 09 · MACHIAVELLI MAPPING — THE M12 REFERENCE

Every field the demo payload returns (`src/server/routes/public-api.ts:747`)
is assigned the month it first appears for a real member. This makes the demo
a literal preview of month 12.

```
DEMO FIELD                                   UNLOCKS AT   VIA
──────────                                   ──────────   ───
tags: ['Usership']                            M01         payment
privacySettings / theme (custom)              M03         RHYTHM
memoryStory (Chapter headline → Portrait)     M03 → M12   compression ladder
psychologicalProfile.archetype / description  M04         PORTRAIT
psychologicalProfile.coreValues               M04         PORTRAIT
psychologicalProfile.emotionalPatterns        M04         PORTRAIT
correlatedIndexes (composite, trend)          M05         CADENCE
psychologicalProfile.streak                   M02         SIGNAL
psychologicalProfile.behavioralCohort/traits  M08         DEPTH
psychologicalProfile.patternStrength          M09         INTEGRATION
boardProfile (activity, clearance)            M10         SIGNATURE
weatherStation                                M10         SIGNATURE
wallet                                        M11         LEGACY
tags: ['Legacy']                              M12         LOT® AI
soundDescription                              M12         LOT® AI (AI-written ambient line)
```

Recommendation: add an optional `orbit` block to the demo payload
(`{ monthsUnlocked: 12, grades: ['◉', …], capsules: [...] }`) so `/u/machiavelli`
also *demonstrates* the Orbit and Story Thread, written in his voice
(e.g. M6 headline: "The month the Prince was written in exile.").

---

## 10 · UI EVOLUTION IN FOUR FRAMES

```
DAY 1 ───────────────────────────    MONTH 3 ─────────────────────────
 Usership · Day 1 of 365              Usership  ● ● ◐ ○○○○○○○○○  3/12
                                     
 Time       9:04 AM                   Time       9:04 AM · Day 74
 Check-In   [ calm ][ tired ] …       Check-In   ▁▂▃▅▃▂▅▆  30d mood line
 Self-Care  Breathe · Ground …        Self-Care  Ground ×11 · streak 9
 Memory     "What do you prefer…"     Memory     (AI) "You said mornings…"
 Log        _                         Capsule    "The month mornings got
                                                  quieter." 3,904 → 88
                                      Story      Chapter I · Foundation
                                      Planner    ·  Patterns  ·  Theme

MONTH 6 ─────────────────────────    MONTH 12 ────────────────────────
 Usership  ●●●●●◐ ○○○○○○   6/12        Niccolò ◉  LOT® AI · Legacy
                                      
 Profile   The Explorer · 0.71        Portrait  "A year of turning
           calm · open · steady                 attention into care…"
 Indexes   SA 64 · U 70 · P 66 ↗                 61,204 → 212 words
 Letter    Half-Year Letter ▸         Profile   archetype · values ·
 QI        > ask the system_                    cohort · patterns
 Capsule   "The month you said no              Indexes   92.4 ↗
           without apologising."      Board     #—  · 842 days
 Story     Ch I · Ch II               Weather · Wallet · Echo · QI
                                      Story     Ch I–IV · 12 capsules
                                      Badges    ∘·≈◇∿◐⟲≋⊕✦⌘◉
```

Visual density progression reuses existing `interfaceEvolution.ts`
(`featureUnlockLevel 0–5`, `themeComplexity`, `animationIntensity`). Proposed
Usership floor: `featureUnlockLevel ≥ floor(month / 2.4)` so tenure guarantees
at least the quarter's density even for low-activity members (R2).

---

## 11 · EDGE CASES

```
CASE                          BEHAVIOUR
────                          ─────────
Silent month (MDS < 5)        Seals ○ OPEN. Capsule = 1 kind sentence + invitation.
                              Room still unlocks (R2). No streak shaming copy.
Subscription paused           Orbit freezes; months resume where they stopped.
                              Paused days do not count toward the next seal.
Cancelled                     Orbit + all Capsules remain readable (read-only).
                              Re-subscribing resumes at the next month, never restarts.
Annual prepay                 Identical orbit; M12 seal triggers renewal preview,
                              never a hard sell inside the Portrait.
Joined Free, upgraded later   Orbit starts at Usership start. Free-era logs are
                              included in the M1 Capsule as "before" context.
Privacy                       Capsules/Echo private by default; /u/ shows only
                              headlines/Portrait if showMemoryStory = true.
```

---

## 12 · DATA MODEL & ENGINEERING HOOKS

```
NEW USER METADATA
  metadata.usership = {
    startedAt: ISO,                // set when Usership tag is first added
    pausedDays: number,
    monthsUnlocked: number,        // 0..12 (then year 2 → 13..24)
    grades: Grade[],
    lastSeenSeal: number           // server-side toast flag (replaces localStorage)
  }

NEW LOG EVENTS  (must be added to displayableEvents — Backend Whitelist Hygiene)
  usership_month_seal     { month, grade, counts, mds, capsule: MonthCapsule }
  usership_chapter        { quarter, title, paragraph, compression }
  usership_portrait       { year, lines[12], paragraph, compression }

SCHEDULED JOB  (src/server/scheduled-jobs.ts)
  daily 04:00 UTC → for each Usership user whose anniversary is today:
    1. count currencies in [prevSeal, now)
    2. compute MDS + grade
    3. generate Capsule  (reuse generateMemoryStory pipeline,
                          src/server/utils/memory/story-generator.ts)
    4. if month % 3 == 0 → Chapter; if month == 12 → Portrait
    5. write LOG events, update metadata.usership, award orbit_* badge
    6. queue monthly email (extend monthly-summary.ts — already "LOT plain style")

API
  GET /api/usership/orbit        → { monthsUnlocked, grades, currentMDS, daysToSeal }
  GET /api/usership/capsules     → MonthCapsule[] + chapters + portrait
  public-api /profile            → add `orbit` (headlines + grades only)

CLIENT
  OrbitWidget.tsx                → §7.1
  MemoryCapsuleWidget.tsx        → §7.2
  MonthlyPulseWidget.tsx         → becomes Month Toast (§7.3), server-flagged
  EchoWidget.tsx                 → §7.4  (M07+)
  StoryThread (in Memory tab)    → §7.5
```

---

## 13 · GAPS FOUND IN THE CURRENT CODE (scan 2026-11-29)

| # | Location | Finding | Fix |
|---|----------|---------|-----|
| G1 | `MonthlyPulseWidget.tsx:72` | Month number is computed from `user.joinedAt` (account creation), not from Usership start. A two-year Free user who upgrades today sees "Month 24". | Introduce `metadata.usership.startedAt`; compute from it. |
| G2 | `MonthlyPulseWidget.tsx:44` | Dismissal stored in `localStorage` only — toast re-fires on every new device. | Server flag `lastSeenSeal`. |
| G3 | `MonthlyPulseWidget.tsx:18` | Month messages are static strings; no link to the person's own data. | Replace with Capsule headline + affirmation. |
| G4 | `story-generator.ts` / `memory.ts:873` | Memory Story is regenerated as one ever-growing narrative; no per-period compression or history. | Add L2–L4 compression; Story = latest Portrait/Chapter. |
| G5 | `public-api.ts:747` | Demo account has no Orbit/Capsule data, so the "12-month evolved" reference cannot show the evolution itself. | Add `orbit` block in Machiavelli's voice. |
| G6 | `api.ts:1084` | No `usership_*` events in `displayableEvents`. | Add with the feature (doctrine). |

---

## 14 · SHIP PLAN

```
PHASE   SCOPE                                                  SIZE     DEPENDS
─────   ─────                                                  ────     ───────
P1      usership.startedAt + OrbitWidget ("Months unlocked     S        —
        n/12") from tenure only; fix G1/G2.
P2      Seal job + MDS + grades + orbit_m01..m12 badges.       M        P1
P3      Capsule generation (L2) + MemoryCapsuleWidget +        M        P2
        Month Toast rewrite + monthly email.
P4      Chapters (L3) + Story Thread + Half-Year Letter.       M        P3
P5      Echo widget + unlock map wiring to FeatureUnlocks.     S        P3
P6      Portrait (L4) + /u/ profile Orbit + Machiavelli        M        P4
        demo orbit block + Export "Book of Months".
```

Success metric per month: **% of Usership members who open their Capsule within
7 days of the seal.** Target ≥ 70%. That number *is* tangibility.

---

```
END OF DOCUMENT · LOT-USERSHIP-12-MONTH-EVOLUTION · v1
"Tenure opens the door. Practice furnishes the room. Memory writes the story."
```
