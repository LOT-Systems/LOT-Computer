<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# SESSION REPORT: USERSHIP 12-MONTH EVOLUTION
## Date: 2026-12-11 · Branch: `claude/elegant-mendel-rak9z1`
### Session type: Product design / UX story spec (docs only, no code changed)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION · SESSION REPORT                        ║
║  USERSHIP · TWELVE CHAPTERS · FROM BOOT TO LOT® AI               ║
║  December 11, 2026 · Authorized: S-2 // VADIK MARMELADOV         ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. TL;DR

- A paid **Usership** year is split into **12 Chapters**. Each Chapter unlocks one new
  surface and ends with a **Month Turn**: an affirmation, a compressed one-paragraph
  **Memory** of the month, a badge, and the next unlock.
- **Tenure unlocks Chapters. Signals decide how deep each one goes.** Nobody is locked
  out for a quiet month, and nothing goes backwards (the same rule as the Citizen Index:
  *regression does not occur*).
- The four signals that matter most are **journal entries**, **thoughts written into
  Log**, **morning check-ins** and **self-care clicks**. They set each Chapter's
  depth grade: `QUIET · STEADY · FULL · RADIANT`.
- The thing the user can hold is the **Memory Shelf**: 12 slots, each holding that
  month's compressed paragraph. Every three months it is sealed into a Quarter Seal,
  and at Month 12 it becomes the **Year Chronicle**, the user's Memory Story at
  `lot-systems.com/u/<user>`.
- Month 12 is the target state. It is the **LOT® AI** layout the demo account
  `/u/machiavelli` already shows (Usership + R&D + Legacy tags, Memory Story,
  Citizen Index, Indexes, Weather Station, Wallet).
- 3 new widgets are proposed (`UsershipChapterWidget`, `MemoryShelfWidget`, and the
  `MonthTurn` ceremony, which grows out of the existing `MonthlyPulseWidget`), plus 1
  profile block (`Chapters:`) and 1 background job (`J-CHAPTER-SEAL`).

---

## 1. FRAMEWORK COMPLIANCE

| Step | Requirement | Done |
|---|---|---|
| 1 | Scan repository before session | `git log`, `src/` tree, 64 client components, server routes and models scanned |
| 2 | Read the .MDs | 381 .md files (~6.8 MB) indexed. Read in full or in the relevant sections: `README.md`, `docs/README.md`, `LOT-WIKI-v83/v87` (Usership glossary, Citizen Index, system snapshot), `LOT-SR-20261117-CODEX-v33`, `assembly/2026-06-30_…memory-engine-compression-loop`, `badges/*` index, `corporate/LOT-FEATURE-INVENTORY-2026` (demo account). Other files were grepped for `usership`, `12 month`, `months unlocked` and `machiavelli`. **No earlier 12-month Usership spec exists**, so this is the first one |
| 3 | Push with detailed .MD | This file |
| 4 | Focus on 12-month tangibility of compressed Memory | §4 (Compression Ladder), §5 (the 12 Chapters), §6 (Memory Shelf) |

### 1.1 Ground truth found in the codebase

| Finding | Location | Relevance |
|---|---|---|
| `UserTag.Usership` = paid tier, $99/mo | `src/shared/types/index.ts:16`, Wiki glossary | Tier gate |
| Usership + AI Engine → `memoryEngine: 'ai'` | `src/server/models/user.ts:62-76` | LOT® AI is already gated on Usership |
| Paid layout vs simple free layout | `src/client/components/System.tsx:404-540` | Month 1 starts from this paid layout, kept minimal |
| `MonthlyPulseWidget` already shows "Month N" with fixed messages and `N / 12 months` | `src/client/components/MonthlyPulseWidget.tsx` | Starting point for the Month Turn |
| Layout density `breathable → comfortable → compact → dense → instrument` | `src/client/utils/interfaceEvolution.ts:442` | Visible condensation of the UI over 12 months |
| Feature unlocks (Advanced Memory, Mood Patterns, Custom Themes, Widget Arrange, Export Data …) | `InterfaceEvolutionWidget.tsx`, `stores/evolution.ts` | Already exist and can be assigned to Chapters |
| Citizen Index 6 stages: Observer → Participant → Contributor (30d) → Collaborator (90d) → Synthesizer (180d) → Elite (365d) | Wiki v87 §Citizen Index | Lines up with Chapter boundaries (M1, M3, M6, M12) |
| Log events: `note`, `answer`, `emotional_checkin`, `self_care_complete`, `plan_set` | Compression-loop spec | The four core signals map directly onto these |
| Demo account Machiavelli (hard-coded) | `src/server/routes/public-api.ts:747` | The Month 12 reference state |

### 1.2 Gaps to fix (found while scanning)

1. **Month count uses `joinedAt`, not when Usership started.** A free user who
   upgrades after 14 months gets "Month 14" on their first paid day. The fix is to store
   `metadata.usership.startedAt` when the tag is added and count Chapters from that date.
2. **Month Turn dismissal is stored in `localStorage`** (`lot_pulse_<userId>`), so it
   happens again on every device. It should be stored server-side in
   `metadata.usership.chapters[n].turnSeenAt`.
3. **Month messages are fixed text.** They should be generated from the user's own sealed
   Chapter (§4), with the fixed lines kept only as a fallback.
4. Machiavelli's `memoryStory` is one fixed paragraph. To show the 12-month story,
   the demo should also return a `chapters[]` array (§8.3).

---

## 2. DESIGN PRINCIPLES

```
P1  TENURE UNLOCKS, SIGNAL DEEPENS     Month N always opens Chapter N.
                                       The four signals set its depth grade.
P2  NO REGRESSION                      A Chapter, once unlocked, never closes.
                                       Grades never go down after sealing.
P3  ONE NEW SURFACE PER MONTH          The UI grows by one thing at a time, so
                                       every month feels different.
P4  THE SYSTEM SPEAKS LESS, SAYS MORE  Month 1 speaks in short lines.
                                       Month 12 speaks in a paragraph.
P5  COMPRESSION IS THE GIFT            The reward each month is a shorter, truer
                                       version of the user's own words.
P6  QUIET MONTHS ARE HONOURED          No guilt copy. "A quiet month. The system
                                       kept the light on."
P7  MONO, ASCII, LABEL:                Keep the LOT look: Block labels ending in
                                       ':', ASCII badges, no emojis in UI.
```

---

## 3. THE FOUR CORE SIGNALS AND DEPTH GRADES

| Signal | Log event | UI source |
|---|---|---|
| **Journal entries** | `note` (long form) | `JournalReflection`, `/log` |
| **Thoughts into Log** | `note` (short) + Memory `answer` | `Logs`, `MemoryWidget` |
| **Morning check-ins** | `emotional_checkin` before 11:00 local | `EmotionalCheckIn` |
| **Self-care clicks** | `self_care_complete` | `SelfCareMoments` |

### 3.1 Monthly depth grade (counted within each Chapter's 30-day window)

| Grade | Journal | Thoughts | Morning check-ins | Self-care | Visual |
|---|---|---|---|---|---|
| `QUIET` | < 4 | < 15 | < 6 | < 10 | `[ · ]` |
| `STEADY` | 4+ | 15+ | 6+ | 10+ | `[ ▫ ]` |
| `FULL` | 10+ | 40+ | 15+ | 25+ | `[ ▪ ]` |
| `RADIANT` | 20+ | 80+ | 22+ | 45+ | `[ ■ ]` |

A grade is reached when **3 of the 4** signals meet its threshold, so one weak signal
does not hold the month back. The grade decides how long and rich the Chapter's
compressed paragraph is (§4) and which version of the badge is awarded.

### 3.2 Twelve-month "full track" (cumulative, FULL grade every month)

```
MONTH        01   02   03   04   05   06   07   08   09   10   11   12
Journal      10   20   30   40   50   60   70   80   90  100  110  120
Thoughts     40   80  120  160  200  240  280  320  360  400  440  480
Check-ins    15   30   45   60   75   90  105  120  135  150  165  180
Self-care    25   50   75  100  125  150  175  200  225  250  275  300
```

A RADIANT year is about 2× these numbers (≈240 journal / ≈960 thoughts / ≈264
check-ins / ≈540 self-care). For scale, Machiavelli as the "Legacy" multi-year reference
shows 1469 journal entries, 2847 memories compiled and 842 active days. That is
where a user stands after several RADIANT years, which shows the ceiling is far away.

---

## 4. THE MEMORY COMPRESSION LADDER

This is how the year becomes something the user can hold. Every level up is shorter
and truer.

```
LEVEL  UNIT        SOURCE                         OUTPUT                     WHERE SHOWN
─────────────────────────────────────────────────────────────────────────────────────────
L0     Day         raw Log events                 —                          /log
L1     Week        7 days of L0                   1 line  (≤ 20 words)       Memory: (Week view)
L2     Month       4 L1 + signal stats            1 paragraph (40–110 w)*    Month Turn, Memory Shelf
L3     Quarter     3 × L2                         3 sentences + 1 trait      Quarter Seal (M3/6/9/12)
L4     Year        4 × L3 + 12 × L2 first lines   Memory Story (≈70 w)       /u/<user> Memory Story:
                                                  + 12-line Chapter Index    + Chapters:
```

\* Paragraph length depends on grade: QUIET ≈ 40 words · STEADY ≈ 60 · FULL ≈ 85 · RADIANT ≈ 110.

### 4.1 Month compression prompt (L2), structure

```
INPUT   : week lines L1×4, top 5 recurring words, signal counts, depth grade,
          previous month L2 (for continuity), user archetype (if revealed)
RULES   : second person ("You…"). Quote the user's own words once, at most 6 words.
          Name 1 change since last month. Name 1 thing that held steady.
          End with one forward-looking line (not an instruction).
          No scores, no numbers except the month index. No guilt language.
OUTPUT  : { paragraph, affirmation (≤ 12 w), carriedWord, shiftLine }
```

Example output (Month 4, FULL):

> *You began the month writing about tiredness and ended it writing about light.
> The morning tea held steady; the evening walk arrived around week two and stayed.
> You wrote "slower is still forward" and then lived it. What changed most is how
> quickly you name a hard day, and how quickly you let it pass. Next month
> already has a rhythm waiting for it.*

Privacy: the compression call is stateless on the AI provider, and output is stored only
in the user's own record (`metadata.usership.chapters[]`). This matches the README
promise: "AI providers only execute questions, they never remember your data."

---

## 5. THE TWELVE CHAPTERS

Each Chapter uses the same template so the year reads as one story:

```
CHAPTER  NAME / ARC LINE
UI       what the System screen looks like this month
UNLOCK   the one new surface
AI VOICE how the system speaks (length, tone)
MEMORY   what compression level appears
BADGE    ASCII seal awarded at the Month Turn
CITIZEN  Citizen Index stage alignment
```

The arc has four acts of three months each, matching the Quarter Seals:

```
ACT I    BOOT        M1–M3   the system learns you        → SEAL I   "Signal"
ACT II   RHYTHM      M4–M6   you learn the system         → SEAL II  "Portrait"
ACT III  RESONANCE   M7–M9   the system reflects you      → SEAL III "Pattern"
ACT IV   SYNTHESIS   M10–M12 you and the system are one   → SEAL IV  "Chronicle"
```

---

### ACT I: BOOT

#### CHAPTER 01: FIRST LIGHT
*"The system is beginning to know you."*

| | |
|---|---|
| **UI** | Barebone paid layout: Name · Week / date / city · Memory question · Self-care button · Log. Density `breathable`. Only 5 blocks. |
| **UNLOCK** | `Usership:` chip + `Chapters: 1/12` widget (§7.1). Day 1 shows the empty Memory Shelf: 12 dotted slots `[ · ][ · ]…` |
| **AI VOICE** | Single lines, max 8 words. "Good morning. One question today." |
| **MEMORY** | L0 only. Week 1 produces the first L1 line, shown as a quiet surprise on day 8. |
| **BADGE** | `[ ■□□□□□□□□□□□ ] FIRST LIGHT` |
| **CITIZEN** | Observer → Participant (7 signals / 3 sources, usually by day 3) |

#### CHAPTER 02: CALIBRATION
*"Patterns are starting to form."*

| | |
|---|---|
| **UI** | Morning check-in moves to the top before 11:00. Self-care button shows a tiny 7-day trail `▪▪▫▪▪▪▫`. |
| **UNLOCK** | **First Month Turn ceremony** (§7.2) and the **first Memory paragraph** on the Shelf (slot 01 fills). `Mood Patterns` unlock. |
| **AI VOICE** | Two lines. Starts referencing past answers ("You said tea. Still tea?"). |
| **MEMORY** | L1 week lines become visible in `Memory:` → Week view. |
| **BADGE** | `[ ■■□□□□□□□□□□ ] CALIBRATED` |
| **CITIZEN** | Participant |

#### CHAPTER 03: SIGNAL
*"Three months. You have reached Active User status."*

| | |
|---|---|
| **UI** | Density `comfortable`. `PatternInsightsWidget` appears. |
| **UNLOCK** | **QUARTER SEAL I: "Signal"**: the three monthly paragraphs collapse into a 3-sentence seal with one named trait ("You return to mornings."). Shelf slots 01–03 are joined by a bracket `└── SEAL I ──┘`. |
| **AI VOICE** | Short paragraph (≤ 40 w). The first **affirmation** written for the user specifically. |
| **MEMORY** | L3 appears for the first time. |
| **BADGE** | `╔═ SEAL I ═╗ SIGNAL` (Quarter Seal badge, a rarer tier) |
| **CITIZEN** | Contributor (30d + Memory 3+ sessions) |

---

### ACT II: RHYTHM

#### CHAPTER 04: RHYTHM
*"The portrait deepens."*

| | |
|---|---|
| **UI** | `PlannerWidget` + `IntentionsWidget` join the morning stack. Circadian ordering: morning widgets first, evening widgets after sunset. |
| **UNLOCK** | `Planner Templates`, `Intention History`. Self-care suggestions now come from the Memory Story ("Evening walk, you liked it in Ch.03"). |
| **AI VOICE** | Paragraph-length morning note once a week (Monday). |
| **MEMORY** | Month paragraph now includes a **"carried word"**, the one word that travelled from last month. |
| **BADGE** | `[ ■■■■□□□□□□□□ ] RHYTHM` |
| **CITIZEN** | Contributor |

#### CHAPTER 05: PORTRAIT
*"Consistency is its own reward."*

| | |
|---|---|
| **UI** | `/u/<user>` public profile shows `Memory Story:` for the first time (provisional, labelled `draft`). |
| **UNLOCK** | **Archetype reveal** (provisional), e.g. "The Strategist" on Machiavelli. Shown as a one-time card, then lives in `Profile:`. `Custom Themes`. |
| **AI VOICE** | Speaks about *who*, not only *what*: "You are someone who…" |
| **MEMORY** | Memory Story draft v0.5 = L3 seal + 2 L2 paragraphs, compressed. |
| **BADGE** | `[ ■■■■■□□□□□□□ ] PORTRAIT` |
| **CITIZEN** | Contributor |

#### CHAPTER 06: HALF
*"The journey is half-declared."*

| | |
|---|---|
| **UI** | Density `compact`. Halfway screen: Shelf shows 6 lit slots against 6 dark. |
| **UNLOCK** | **QUARTER SEAL II: "Portrait"** + **Half-Year Letter**: a 2-paragraph letter from LOT® AI comparing Chapter 01 with Chapter 06, quoting the user's first-week words next to their latest ones (`then: … / now: …`). `Widget Arrange`, `Export Data`. |
| **AI VOICE** | Letter form, once. |
| **MEMORY** | L3 ×2. First "then/now" diff. |
| **BADGE** | `╔═ SEAL II ═╗ PORTRAIT` + `◐ HALF` |
| **CITIZEN** | Collaborator (90d + cohort + goal momentum) |

---

### ACT III: RESONANCE

#### CHAPTER 07: RESONANCE
*"The system has been listening."*

| | |
|---|---|
| **UI** | `CohortConnectWidget` appears: anonymous "people in your rhythm" signal. |
| **UNLOCK** | `Rich Community`. Sharing a **single Chapter paragraph** as a link (user's choice, per Chapter). |
| **AI VOICE** | Notices external rhythm: season, weather, cohort. |
| **MEMORY** | Month paragraph may include a seasonal line ("Last autumn you…" appears in year 2). |
| **BADGE** | `[ ■■■■■■■□□□□□ ] RESONANCE` |
| **CITIZEN** | Collaborator |

#### CHAPTER 08: DEPTH
*"Rare air."*

| | |
|---|---|
| **UI** | Density `dense`. `CorrelatedIndexesWidget` + Self-awareness score made visible (Machiavelli: 87). |
| **UNLOCK** | `Indexes:` block on public profile. The **Memory paragraph can be expanded**: tap a sentence to see the 3 Log entries it came from (tracing back to the source). |
| **AI VOICE** | Precise, almost clinical. Names patterns with numbers *outside* the paragraph only. |
| **MEMORY** | Source tracing: every compressed sentence links back to the user's own words. |
| **BADGE** | `[ ■■■■■■■■□□□□ ] DEPTH` |
| **CITIZEN** | Collaborator |

#### CHAPTER 09: PATTERN
*"The self-care practice is a habit now."*

| | |
|---|---|
| **UI** | QOS Kernel panel fully visible (`maintenance / recovery / growth / peak`). |
| **UNLOCK** | **QUARTER SEAL III: "Pattern"**. **Self-care routines authored by AI**: a personal 3-step morning and evening routine built from 9 months of clicks, which the user can accept or edit. |
| **AI VOICE** | Guides rather than asks: "Tomorrow: tea, ten quiet minutes, one line in Log." |
| **MEMORY** | L3 ×3. Archetype confirmed (no longer provisional). |
| **BADGE** | `╔═ SEAL III ═╗ PATTERN` |
| **CITIZEN** | Synthesizer (180d + cross-domain + stable archetype) |

---

### ACT IV: SYNTHESIS

#### CHAPTER 10: SYNTHESIS
*"Almost there."*

| | |
|---|---|
| **UI** | Density `instrument`. The System screen is now the full LOT® AI cockpit. |
| **UNLOCK** | **Ask your Memory**: a question box over the user's own Chapters ("When did I sleep best?"), answered only from sealed Chapters and cited by Chapter number. |
| **AI VOICE** | Conversational, but each answer cites `Ch.04` or `Ch.07`. |
| **MEMORY** | The Chapters become a searchable corpus. |
| **BADGE** | `[ ■■■■■■■■■■□□ ] SYNTHESIS` |
| **CITIZEN** | Synthesizer |

#### CHAPTER 11: ECHO
*"One more."*

| | |
|---|---|
| **UI** | The original Month 1 question comes back exactly as it first appeared, on the same layout (a brief "boot echo" view), then dissolves into the current cockpit. |
| **UNLOCK** | **Echo**: the user answers their Day 1 Memory questions again. The diff becomes the spine of the Year Chronicle. |
| **AI VOICE** | Quiet. Lets the user's two answers sit side by side. |
| **MEMORY** | Pre-compression of the Year (L4 draft, not shown yet). |
| **BADGE** | `[ ■■■■■■■■■■■□ ] ECHO` |
| **CITIZEN** | Synthesizer |

#### CHAPTER 12: LOT® AI / CHRONICLE
*"One year with LOT. The portrait is complete, and still evolving."*

| | |
|---|---|
| **UI** | **Machiavelli parity.** `/u/<user>` shows: Team `[Usership]` + `[Legacy]`, Citizen Index, Biofield State, Activity (memories compiled / journal entries / active days), **Memory Story** (final), **Chapters:** 12/12, Indexes, Weather Station, Wallet. |
| **UNLOCK** | **QUARTER SEAL IV: "Chronicle"** + **Year Chronicle**: Memory Story (≈70 w) + 12-line Chapter Index (the first line of every month) + Year badge. `Legacy` tag. Weather Station and Wallet profile blocks. |
| **AI VOICE** | One full-page letter, the only long text LOT writes all year. |
| **MEMORY** | L4. The Shelf closes into a single bound volume `▐ YEAR I ▌` and a new empty Shelf opens for Year II. |
| **BADGE** | `╔══════ YEAR I ══════╗ CHRONICLE` + grade-dependent variant (`QUIET … RADIANT`) |
| **CITIZEN** | **Elite** (365d + all primary sources + QIE P100+) |

---

## 6. THE MEMORY SHELF (the tangible artifact)

How it looks over the year, in the `Memory:` widget (view: `Chapters`) and on `/u/<user>`:

```
Month 1    Chapters:  [ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ]   0/12

Month 4    Chapters:  [▪01][▫02][■03][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ][ · ]   3/12
                      └──── SEAL I ────┘

Month 12   Chapters:  [▪01][▫02][■03][▪04][■05][▪06][·07][▪08][■09][■10][▪11][■12]  12/12
                      └─ I SIGNAL ─┘└─ II PORTRAIT ┘└─ III PATTERN ┘└ IV CHRONICLE ┘
                      ▐ YEAR I · CHRONICLE · FULL ▌
```

- Tap a slot to read that Chapter's paragraph, carried word and badge.
- `[·07]` = QUIET month. It is still lit and still has a paragraph ("A quiet month. The
  system kept the light on."), which follows P6.
- The grade glyph (`· ▫ ▪ ■`) shows how deep each month went at a glance.

---

## 7. NEW / EVOLVED WIDGETS

### 7.1 `UsershipChapterWidget` ("Months unlocked")

```
Usership:
  Chapter 03 · SIGNAL
  ■■■□□□□□□□□□  3/12 months unlocked
  Next: RHYTHM in 9 days · Planner + Intentions
  This month  journal 6 · thoughts 27 · check-ins 11 · care 19   → STEADY
```

- Click cycles through three views (LOT pattern): `Progress` → `This month` → `Next unlock`.
- Shown only to Usership users. Free users see nothing, so there is no upsell noise in
  the paid flow.

### 7.2 `MonthTurn` (evolves `MonthlyPulseWidget`)

A three-tap ceremony on the first open after the Chapter boundary:

```
TAP 0   Month 4:                          ← fade in 1400ms (existing timing)
        "You kept the mornings."          ← affirmation (generated, ≤ 12 words)
TAP 1   Memory · Chapter 03:              ← compressed paragraph (L2)
        "You began the month writing…"
TAP 2   Unlocked:                         ← badge + new surface
        [ ■■■■□□□□□□□□ ] RHYTHM
        Planner · Intentions
TAP 3   "Onward."                         ← existing dismiss phrase, then fade
```

- Generated copy replaces the fixed `MONTH_MESSAGES`, which stay as the fallback.
- On Quarter months (3, 6, 9, 12) an extra tap shows the Seal.
- Seen-state is stored on the server (fixes gap §1.2-2).

### 7.3 `MemoryShelfWidget` (new view inside `MemoryWidget`)

- Adds a `Chapters` view to the existing `Memory:` view cycle.
- Default: shows **last month's paragraph** in full (the "paragraph-long insight").
- Second tap: the Shelf grid (§6).

### 7.4 Public profile: `Chapters:` block

- New block in `PublicProfile.tsx` next to `Memory Story:`. It follows the
  `privacySettings.showMemoryStory` setting and adds a per-Chapter share toggle.

---

## 8. DATA MODEL AND ENGINEERING PLAN

### 8.1 Storage (no migration needed; uses `user.metadata` JSONB)

```ts
metadata.usership = {
  startedAt: ISODate,                 // set when Usership tag is first added
  chapters: Array<{
    n: 1..12, year: 1,
    openedAt: ISODate, sealedAt: ISODate | null,
    grade: 'quiet' | 'steady' | 'full' | 'radiant',
    stats: { journal, thoughts, checkins, selfcare },
    weekLines: string[],              // L1
    paragraph: string,                // L2
    affirmation: string,
    carriedWord: string | null,
    badgeId: string,
    turnSeenAt: ISODate | null,
  }>,
  seals: Array<{ q: 1..4, text: string, trait: string, sealedAt }>,   // L3
  chronicle: { story: string, index: string[], sealedAt } | null,      // L4
}
```

### 8.2 Background job `J-CHAPTER-SEAL`

- Runs daily and picks Usership users whose `startedAt + n×30d` passed today.
- Counts the four signals from `logs` in the window (index
  `idx_logs_userid_createdat` already exists), computes the grade, runs the L2 prompt,
  and writes the Chapter.
- On n ∈ {3, 6, 9, 12} it also runs L3, and on n = 12 it also runs L4 (updating
  `memoryStory` and adding the `Legacy` tag).
- Weekly sub-job writes the L1 week lines.

### 8.3 Demo account

The `machiavelli` response at `public-api.ts:747` gets a hard-coded `usership.chapters`
(12 RADIANT Chapters in his voice) so `/u/machiavelli` shows the finished Shelf.

### 8.4 Phased rollout

| Phase | Scope | Size |
|---|---|---|
| P1 | `usership.startedAt` + fix the month count + `UsershipChapterWidget` (static thresholds) | S |
| P2 | Signal counts + grades + ASCII Chapter badges added to the Badge Codex as a new `Usership Chapter` category (12 + 4 seals + 4 year variants = **20 badges**) | M |
| P3 | `J-CHAPTER-SEAL` L1/L2 compression + `MonthTurn` 3-tap ceremony | M |
| P4 | Memory Shelf view + public `Chapters:` block + demo data | M |
| P5 | Quarter Seals, Half-Year Letter, Echo, Year Chronicle (L3/L4) | L |
| P6 | Ask your Memory (Ch.10) over sealed Chapters only | L |

---

## 9. BADGE ADDITIONS (proposed: Usership Chapter category)

```
ID                      GLYPH                          TRIGGER
usership_ch01           [ ■□□□□□□□□□□□ ] FIRST LIGHT   Chapter 1 opened
usership_ch02 … ch12    [ ■■…           ] <NAME>       Chapter n sealed
usership_seal_1..4      ╔═ SEAL I–IV ═╗                Quarter sealed
usership_half           ◐ HALF                         Chapter 6 sealed
usership_year_quiet     ▐ YEAR I · QUIET ▌             Year sealed, avg grade quiet
usership_year_steady    ▐ YEAR I · STEADY ▌            …
usership_year_full      ▐ YEAR I · FULL ▌              …
usership_year_radiant   ▐ YEAR I · RADIANT ▌           avg grade radiant (MYTHIC)
usership_unbroken       ═══ UNBROKEN ═══               12/12 Chapters ≥ STEADY (secret)
```

---

## 10. OPEN QUESTIONS FOR S-2

1. Chapter length: **30 days from start** (proposed, so each user has their own
   anniversary) or **calendar months**?
2. Should a paused or cancelled Usership **freeze** the Shelf (proposed) or let
   Chapters keep counting?
3. Is the Memory Story on `/u/<user>` public by default at Month 5, or opt-in?
   (Proposed: opt-in, using the existing `showMemoryStory` setting.)
4. Year II: should it repeat the 12-Chapter structure with new names, or switch to a
   lighter quarterly-only rhythm?

---

## 11. SESSION LEDGER

```
FILES ADDED     docs/LOT-SR-20261211-USERSHIP-12M.md
CODE CHANGED    none (design / spec session)
BUILD           not required (docs only)
BADGE COUNT     843 (unchanged; +20 proposed in §9)
NEXT SESSION    P1: usership.startedAt + UsershipChapterWidget
```
