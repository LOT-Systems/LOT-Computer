<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# Usership — The 12-Month Evolution

## From barebone Day 1 to LOT® AI. One sealed month at a time.

```
╔══════════════════════════════════════════════════════════════════╗
║  USERSHIP · 12-MONTH EVOLUTION SPEC                              ║
║  Status: DESIGN / BRAINSTORM v1 · 2026-12-16                     ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
║  Reference end-state: lot-systems.com/u/machiavelli              ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. The idea in one paragraph

A Usership member who pays on Day 1 gets a nearly empty screen: time, one Memory
question, a check-in, a self-care button and the Log. Twelve months later the same
screen is **LOT® AI**: a dense instrument-grade personal OS, an archetype, core
values, pattern strengths, a public `/u/user` page that reads like the
Machiavelli demo, and a **Year Portrait**: one paragraph that compresses every
journal entry, answer, check-in and self-care click of the year. Each month in
between is **sealed**. The AI shortens that month into a line, gives it a badge
and an affirmation, adds it to a growing Memory, and unlocks one new piece of the
interface. The user should feel the change *every month*, not "eventually."

**The rule:** the interface does not get longer, it gets *denser*. Memory does not
get longer, it gets *sharper*. Twelve months of signal become one paragraph.

---

## 1. Repository grounding (what already exists)

| Piece | Where | State | Role in this spec |
|---|---|---|---|
| Usership tag | `src/shared/types/index.ts:16`, `src/server/models/user.ts:62` | LIVE | Gate for every widget below |
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | LIVE | Shows `Month N:` + `N / 12 months`. Dismiss state is in **localStorage** → becomes the **Month Seal** widget (§6.1) |
| Months since join | `dayjs(user.joinedAt).diff(now,'month')` in same file | LIVE | Calendar spine. Needs a `usershipStartedAt` (§8) |
| Memory Story | `src/server/utils/memory/story-generator.ts` → `generateMemoryStory()` | LIVE | Cached in `user.metadata.lastMemoryStory`. Becomes the compression engine for Month Lines (§5) |
| Compression doctrine | `docs/technical/MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md` | LIVE | 10+ answers → archetype, 30+ → referential questions |
| Evolution density | `src/client/utils/interfaceEvolution.ts` `getLayoutDensity()` | LIVE | breathable → comfortable → compact → dense → instrument. Mapped onto months (§4) |
| Milestone toast copy | `interfaceEvolution.ts:387-405` | LIVE | Reused as density-change messages |
| Badges engine | `src/client/utils/badges.ts` (843 badges, Codex v33) | LIVE | Adds a 12-badge **Usership Seal** series (§7) |
| Public profile | `src/client/components/PublicProfile.tsx` | LIVE | Blocks: Profile, Team, Citizen Index, Biofield, Activity, Memory Engine, Clearance, Memory Story, Indexes, Weather Station, Wallet. Blocks appear one month at a time (§9) |
| Demo end-state | `src/server/routes/public-api.ts:747` (`machiavelli`) | LIVE | Tags `RND · Usership · Legacy`, archetype *The Strategist*, 2,847 memories, 1,469 journal entries, 842 active days |

> Note: this session could not load `lot-systems.com` (blocked by the sandbox's
> network policy). The month-12 reference was taken from the hardcoded demo
> payload in `public-api.ts`, which is what the live page renders.

---

## 2. The four evolution signals

The user asked for four signals to drive the evolution. Each one is already
stored as a Log event.

| Signal | Source | Glyph | What it says about the person |
|---|---|---|---|
| **Journal** (Log notes / thoughts) | `log.event = 'note'` | `¶` | Voice. Depth of self-narration |
| **Memory** (answers) | `log.event = 'answer'` | `◇` | How well the system knows you. Feeds compression |
| **Check-in** (morning mood) | `log.event = 'emotional_checkin'` | `○` | Rhythm. Showing up |
| **Self-care** (button completions) | SelfCareMoments completion logs | `+` | Care. Action, not just reflection |

Plus one derived signal: **Active days** `▪` (distinct days with any of the four).

### 2.1 Month seal thresholds

A month always *counts* (they paid for it). It **seals** only when it has enough
signal to compress. Nothing is ever taken away. A quiet month is *held*, never failed.

| Tier | Active days | Journal ¶ | Check-ins ○ | Self-care + | Memory ◇ | UI result |
|---|---|---|---|---|---|---|
| **Held** `·` | < 6 | any | any | any | any | "The system held your place." Line is generated from what exists; no unlock delayed |
| **Sealed** `●` | ≥ 6 | ≥ 4 | ≥ 8 | ≥ 6 | ≥ 10 | Month Line + badge + affirmation + unlock |
| **Luminous** `✦` | ≥ 20 | ≥ 15 | ≥ 20 | ≥ 20 | ≥ 30 | Everything above + paragraph-length Month Insight + luminous badge variant |

**Unlocks are never withheld for Held months.** The interface still evolves on
the calendar. Only the *Memory* is thinner, and the user can see that. This keeps
the product kind (doctrine: "The system held your place", `badges.ts:1762`) while
making presence feel rewarded.

### 2.2 Standard path: cumulative targets

This is a calibration curve for copy and progress bars, not a gate. Month 12 is
roughly a 2/3-daily practice.

```
           M1   M2   M3   M4   M5   M6   M7   M8   M9   M10  M11  M12
Journal ¶   8   20   35   50   65   85  100  115  135   150  165  180
Memory ◇   25   70  120  170  220  280  330  380  440   500  550  600
Check-in○  15   40   65   90  115  145  170  195  225   250  275  300
Self-care+ 10   30   50   75  100  125  150  175  200   225  250  270
Active ▪   18   40   62   84  106  128  150  172  194   216  238  260
```

Machiavelli (beyond-year **Legacy** reference): ¶ 1,469 · ◇ 2,847 · ▪ 842.
The month-12 user is shown this as *the road beyond*, not as a deficit.

---

## 3. The story arc: four Acts, twelve Chapters

Each quarter is an **Act**. Each month is a **Chapter** with a name, a glyph, an
affirmation, an AI self-care focus and a Memory form. The glyph sequence *builds*:
the badge row on `/u/user` is visibly a single sigil being assembled.

```
ACT I · ARRIVAL        ACT II · RECOGNITION    ACT III · DEPTH        ACT IV · LEGACY
M1  SIGNAL      ·      M4  MIRROR      ∷       M7  CURRENT     ≈      M10 ARCHITECT  ║·║
M2  RHYTHM      ··     M5  GROUND      ├─      M8  UNDERTOW    ≋      M11 THRESHOLD  ◑
M3  PATTERN     ∴      M6  MERIDIAN    ◐       M9  RITUAL      ╞═╡    M12 LEGACY     ●
```

The glyphs reuse the existing Water (`∘ ≈ ≋`) and Architecture (`├─ ╞═╡ ║·║`)
vocabulary from `INTERFACE_EVOLUTION.md`, so Usership Seals sit naturally next
to theme badges.

---

## 4. Month-by-month

Each month uses the same seven-row card so the structure stays easy to compare.

- **Screen**: what the user's `/` System view looks like
- **Unlock**: the one new thing this month (one per month, never more)
- **Density**: `getLayoutDensity()` level the month targets
- **AI self-care focus**: what the AI steers routines toward this month
- **Memory form**: the shape of the compressed Memory delivered at seal
- **Seal**: badge + affirmation shown in the Month Seal widget
- **/u/user**: what appears on the public profile

---

### ACT I · ARRIVAL: *"The system begins to know you."*

#### Month 0 → Day 1 · BAREBONE

```
Time:        10:04 PM · Wed 16 Dec
Memory:      What does a good morning look like for you?
             [Quiet]  [Movement]  [Coffee first]  [Not sure yet]
Check-in:    How are you arriving?   [Calm] [Tired] [Restless] [Clear]
Self-care:   Three slow breaths.     [Start]
Log:         _
Usership:    Months unlocked: 0/12   □□□□□□□□□□□□
```

Five blocks and one line. No archetype, no indexes, no radio, no badges row.
**Density:** breathable. The emptiness is deliberate: it is the "before" photo
the user will compare against at Month 12.

The Day-1 Log entry is auto-stamped: `— Usership begins. Month 1 of 12. —`

---

#### Month 1 · SIGNAL `·`

| | |
|---|---|
| **Screen** | Day-1 blocks + Months Unlocked strip |
| **Unlock** | **Months Unlocked** widget (§6.2), the 12-cell track |
| **Density** | breathable |
| **AI self-care focus** | Sleep & breath basics. Self-care suggestions limited to 3 repeatable routines so a habit can form |
| **Memory form** | **Month Line**: 1 sentence, ≤ 20 words |
| **Seal** | `·` *Signal*: "The first month. The system is beginning to know you." |
| **/u/user** | Profile, Team: `Usership`, Local time |

Example Month Line:
> *Mornings came quietly, mostly before coffee; you named "tired" more than any other word, and kept breathing anyway.*

---

#### Month 2 · RHYTHM `··`

| | |
|---|---|
| **Screen** | + Planner appears below Self-care |
| **Unlock** | **Planner** + check-in History view (label-cycle `Check-in:` → `History:`) |
| **Density** | breathable → comfortable on seal |
| **AI self-care focus** | Movement & hydration; routines start being timed to the user's actual check-in hour |
| **Memory form** | Month Line + **First Contrast**: one clause comparing M2 to M1 |
| **Seal** | `··` *Rhythm*: "Two months in. Patterns are starting to form." |
| **/u/user** | + Activity block (active days, journal count) |

---

#### Month 3 · PATTERN `∴` *(Act I finale)*

| | |
|---|---|
| **Screen** | + Mood Patterns, + Recipe widget, + archetype line under Memory |
| **Unlock** | **Archetype reveal** (by now ≥ 10 answers, per compression doctrine) + **Mood Patterns** |
| **Density** | comfortable |
| **AI self-care focus** | Naming emotions. Self-care is now suggested in response to the morning check-in |
| **Memory form** | **Season Paragraph I**: 3 sentences compressing M1–M3 + archetype name |
| **Seal** | `∴` *Pattern*: "Three months. You have reached Active User status." |
| **/u/user** | + Memory Engine status, + **Memory Story** block (Season I paragraph, opt-in) |

**Act ceremony:** the Month Seal widget shows the three Month Lines stacked, then
folds them into the Season Paragraph (1400ms fade per Style Guide). This is the
first time the user *watches* compression happen.

---

### ACT II · RECOGNITION: *"The system knows you. Now you see yourself."*

#### Month 4 · MIRROR `∷`

| | |
|---|---|
| **Screen** | + Journal Reflection (Log entries get a one-line AI echo) |
| **Unlock** | **Mirror**: AI reflects one past journal entry back each week ("On 12 Feb you wrote…") |
| **Density** | comfortable |
| **AI self-care focus** | Self-compassion; routines start referring to the user's own words |
| **Memory form** | Month Line + **Named Thread**: the recurring theme gets a name ("the Morning Thread") |
| **Seal** | `∷` *Mirror*: "Four months. The portrait deepens." |
| **/u/user** | + Clearance level |

#### Month 5 · GROUND `├─`

| | |
|---|---|
| **Screen** | + Intentions, + Goal Journey |
| **Unlock** | **Widget Arrange**: the user can reorder their OS. First sense of ownership |
| **Density** | compact |
| **AI self-care focus** | Structure: weekly self-care plan built from the last 120 days of completions |
| **Memory form** | Month Line + Thread update |
| **Seal** | `├─` *Ground*: "Five months. Consistency is its own reward." |
| **/u/user** | + Biofield State (energy · clarity · alignment) |

#### Month 6 · MERIDIAN `◐` *(Act II finale, half-year)*

| | |
|---|---|
| **Screen** | + Evolution (Citizen Index), + Interface Evolution |
| **Unlock** | **Half-Year Mirror**: a dedicated screen showing Day 1 UI vs today, side by side |
| **Density** | compact |
| **AI self-care focus** | Review: which routines held, which dropped. AI drops one and doubles one |
| **Memory form** | **Season Paragraph II**: 5 sentences + **Then / Now** quote pair (a Month 1 answer next to a Month 6 answer) |
| **Seal** | `◐` *Meridian*: "Six months. Half the year is already in you." |
| **/u/user** | + Citizen Index (board tenure, powering citizens) |

**Meridian ceremony:** the Day-1 "before photo" (§4 Month 0) is shown once,
greyed, beside the current screen. One line: `Day 1: 5 blocks. Today: 14.`

---

### ACT III · DEPTH: *"Under the surface, a current."*

#### Month 7 · CURRENT `≈`

| | |
|---|---|
| **Screen** | + Pattern Insights, + Narrative widget |
| **Unlock** | **Core Values** surface (3 of 5): extracted from answers |
| **Density** | compact → dense |
| **AI self-care focus** | Values-aligned care: routines tied to named values ("prudence → evening review") |
| **Memory form** | Month Line + Values line |
| **Seal** | `≈` *Current*: "Seven months in. The system has been listening." |
| **/u/user** | + Core Values (partial) |

#### Month 8 · UNDERTOW `≋`

| | |
|---|---|
| **Screen** | + Signal Stream, + Quantum State |
| **Unlock** | **Pattern Strength** chart (top traits with counts, as on Machiavelli) |
| **Density** | dense |
| **AI self-care focus** | Hard seasons: AI recognises low-mood clusters and offers gentler routines (trauma-informed protocol, Source 8) |
| **Memory form** | Month Line + strongest trait |
| **Seal** | `≋` *Undertow*: "Eight months. Rare air." |
| **/u/user** | + Pattern strength (top 3) |

#### Month 9 · RITUAL `╞═╡` *(Act III finale)*

| | |
|---|---|
| **Screen** | + Correlated Indexes, + Cohort Connect |
| **Unlock** | **Ritual Builder**: the user's 3 most-completed self-care items become a one-tap named ritual |
| **Density** | dense |
| **AI self-care focus** | Ritual: from suggestions to the user's own practice |
| **Memory form** | **Season Paragraph III**: 5 sentences + emotional patterns |
| **Seal** | `╞═╡` *Ritual*: "Nine months. The self-care practice is a habit now." |
| **/u/user** | + Indexes (self-awareness, composite, trend) |

---

### ACT IV · LEGACY: *"You are the operating system."*

#### Month 10 · ARCHITECT `║·║`

| | |
|---|---|
| **Screen** | + Architect widget, full widget set available |
| **Unlock** | **Export** (data + Memory) + custom theme colours |
| **Density** | dense → instrument |
| **AI self-care focus** | Autonomy: AI suggests less, asks more ("What does your ritual need this week?") |
| **Memory form** | Month Line + **Portrait Draft** (unpublished; user can annotate) |
| **Seal** | `║·║` *Architect*: "Ten months. You built this." |
| **/u/user** | + Behavioral cohort |

#### Month 11 · THRESHOLD `◑`

| | |
|---|---|
| **Screen** | Instrument density. Month Seal widget shows the 11 lines as a table of contents |
| **Unlock** | **Portrait Edit**: user accepts / rejects sentences in the draft. The AI never publishes without consent |
| **Density** | instrument |
| **AI self-care focus** | Integration: one routine per Act is kept as "the year's practice" |
| **Memory form** | Month Line + revised Portrait Draft |
| **Seal** | `◑` *Threshold*: "Eleven months. One more." |
| **/u/user** | + Core Values (full 5), + Emotional patterns |

#### Month 12 · LEGACY `●` *(the year)*

| | |
|---|---|
| **Screen** | **LOT® AI.** Instrument density; full widget set; Weather Station; Wallet; archetype header |
| **Unlock** | **`Legacy` tag** (same as Machiavelli) + Weather Station + Wallet blocks on `/u/user` |
| **Density** | instrument |
| **AI self-care focus** | Renewal: the year's practice becomes Month 13's baseline |
| **Memory form** | **Year Portrait**: one paragraph (≈ 80–120 words, Machiavelli-length) + the 12 Month Lines as its table of contents + compression stat |
| **Seal** | `●` *Legacy*: "One year with LOT. The portrait is complete, and still evolving." |
| **/u/user** | Full Machiavelli parity: archetype, values, patterns, indexes, Memory Story = Year Portrait |

**Year ceremony:**

```
Usership:   Months unlocked: 12/12   ■■■■■■■■■■■■
            · ·· ∴ ∷ ├─ ◐ ≈ ≋ ╞═╡ ║·║ ◑ ●

Year:       Compressed 1,350 signals → 96 words.
            180 ¶ · 600 ◇ · 300 ○ · 270 + · 260 days

Portrait:   [paragraph]

Day 1:      5 blocks · breathable
Today:      22 blocks · instrument
```

---

## 5. Memory compression ladder (the core deliverable)

This is the spine of the product. Every month the **same raw signal grows** while
the **delivered text stays short**. The visible stat `Compressed X signals → Y words`
makes compression tangible: X climbs every month, Y stays almost flat.

```
MONTH  FORM                         WORDS   INPUT SIGNALS (std path)   RATIO
  1    Month Line                    ≤20          ~58                  ~3:1
  2    Line + First Contrast         ≤30         ~102                  ~3:1
  3    SEASON PARAGRAPH I            ≤60         ~270                  ~5:1
  4    Line + Named Thread           ≤30         ~115                  ~4:1
  5    Line + Thread update          ≤30         ~115                  ~4:1
  6    SEASON PARAGRAPH II + Then/Now ≤80        ~635                  ~8:1
  7    Line + Values                 ≤30         ~115                  ~4:1
  8    Line + Strongest trait        ≤30         ~115                  ~4:1
  9    SEASON PARAGRAPH III          ≤80        ~1,000                ~12:1
 10    Line + Portrait Draft         ≤120       ~1,125               ~9:1
 11    Line + Portrait revision      ≤120       ~1,240              ~10:1
 12    YEAR PORTRAIT                 ≤120       ~1,350 (all year)    ~11:1
```

### 5.1 Hierarchy of compression

```
  daily signals (¶ ◇ ○ +)
        │  monthly
        ▼
  MONTH LINE ×12 ───────────────┐ (kept forever, table of contents)
        │  quarterly            │
        ▼                       │
  SEASON PARAGRAPH ×3 (I–III)   │
        │  months 10–11         │
        ▼                       │
  PORTRAIT DRAFT (user-edited)  │
        │  month 12             │
        ▼                       ▼
  YEAR PORTRAIT ◄─── references ┘
```

Rules:
1. **Each layer reads only the layer beneath plus that month's raw logs.** Season
   II reads Month Lines 4–6 + Season I, not 6 months of raw logs. This is cheap
   (small prompts) and makes the story continuous.
2. **Quote, don't invent.** Every paragraph must contain at least one phrase the
   user actually wrote or chose (journal or answer). This is what makes it feel
   like *them*.
3. **Third person, present tense, no clinical words**, matching the existing
   Machiavelli/story-generator voice.
4. **Held months are named, not hidden:** "Month 5 was quiet. The thread held."
5. **Immutable once sealed.** Month Lines never regenerate; only the Portrait is
   editable. That is what makes the past feel real.

### 5.2 Memory widget: the "last month" insight

On the 1st–7th day of each month, the Memory widget gets a new label view:
`Memory:` → `Last month:` → `Thread:` (label-cycle pattern from the Style Guide).

```
Last month:  November was the month you stopped apologising in your
             journal. Seven entries, none began with "sorry". Check-ins
             moved from Tired to Clear on four of five Mondays. The
             evening breath routine held twenty-two days.
             — Month 11 · Threshold ◑ · 182 signals → 46 words
```

---

## 6. New Usership widgets

All follow LOT conventions: `Block label="X:"`, text-only buttons, periods over
symbols, 1400ms fades, no emoji.

### 6.1 Month Seal (evolution of `MonthlyPulseWidget`)

Appears once per month on the anniversary of `usershipStartedAt`, until dismissed.
Label cycles: `Month 4:` → `Memory:` → `Badge:` → `Next:`

```
Month 4:     Four months. The portrait deepens.
             ∷ Mirror · Sealed
             4 / 12 months                            [Onward.]

Memory:      You wrote about your father three times this month, each
             time a little more gently.

Badge:       · ·· ∴ ∷
             23 ¶ · 51 ◇ · 26 ○ · 24 +

Next:        Month 5 · Ground ├─
             Unlocks: Widget Arrange.
```

Change from today: dismissal and seal content move from localStorage to the
server (§8) so they survive device changes and power the profile.

### 6.2 Months Unlocked (persistent, compact)

One line in the Usership area. Always visible from Day 1.

```
Usership:    Months unlocked: 3/12   ■■■□□□□□□□□□
```

Click cycles views:
- `Months unlocked:` the track (■ sealed, ▣ luminous, ▪ held, □ future)
- `Glyphs:` `· ·· ∴ ░ ░ ░ ░ ░ ░ ░ ░ ░`
- `Next unlock:` "Mirror · in 12 days"
- `Year:` the cumulative ¶ ◇ ○ + counters vs. standard path (thin bars)

### 6.3 Affirmation line

A single line under the Time widget on the seal day only, drawn from the month's
chapter and personalised with one data point:

> "Six months. Half the year is already in you. 128 days you showed up."

### 6.4 Log month dividers

The Log feed gets a non-editable separator at each seal:

```
────────  Month 3 · Pattern ∴ · sealed  ────────
```

Scrolling the Log becomes a walk through the chapters. This is a cheap, strong
tangibility win.

---

## 7. Badges: Usership Seal series (12 + 3)

New badge category `usership_seal` in `badges.ts` (does not touch Codex v33 counts
until shipped; would take it from 843 to 858).

| ID | Name | Glyph | Condition | Unlock message |
|---|---|---|---|---|
| `seal_m01_signal` | Signal | `·` | Month 1 sealed | `↳ Signal received. ·` |
| `seal_m02_rhythm` | Rhythm | `··` | Month 2 sealed | `↳ A rhythm forms. ··` |
| `seal_m03_pattern` | Pattern | `∴` | Month 3 sealed | `↳ Pattern recognised. ∴` |
| `seal_m04_mirror` | Mirror | `∷` | Month 4 sealed | `↳ The mirror clears. ∷` |
| `seal_m05_ground` | Ground | `├─` | Month 5 sealed | `↳ Ground laid. ├─` |
| `seal_m06_meridian` | Meridian | `◐` | Month 6 sealed | `↳ Meridian crossed. ◐` |
| `seal_m07_current` | Current | `≈` | Month 7 sealed | `↳ Into the current. ≈` |
| `seal_m08_undertow` | Undertow | `≋` | Month 8 sealed | `↳ You held in the undertow. ≋` |
| `seal_m09_ritual` | Ritual | `╞═╡` | Month 9 sealed | `↳ Practice becomes ritual. ╞═╡` |
| `seal_m10_architect` | Architect | `║·║` | Month 10 sealed | `↳ You built this. ║·║` |
| `seal_m11_threshold` | Threshold | `◑` | Month 11 sealed | `↳ One more. ◑` |
| `seal_m12_legacy` | Legacy | `●` | Month 12 sealed | `↳ One year. The portrait is yours. ●` |
| `seal_luminous_any` | Luminous | `✦` | Any month Luminous | `↳ A luminous month. ✦` |
| `seal_unbroken` | Unbroken | `■■■` | 3 consecutive Sealed | `↳ Three seals unbroken. ■■■` |
| `seal_full_year` | Twelve Lights | `✦●✦` | 12/12 Sealed, ≥ 4 Luminous | `↳ Twelve lights. Nothing was held. ✦●✦` (MYTHIC) |

Held months still award the chapter badge in a dim variant (`opacity-40`), so the
row on `/u/user` never has a gap, only a quieter mark.

---

## 8. Data model & engine (implementation sketch)

No migration required for v1. Everything lives on `user.metadata`, like
`lastMemoryStory`.

```ts
// src/shared/types: proposal
type SealTier = 'held' | 'sealed' | 'luminous'

interface UsershipMonthSeal {
  month: number                 // 1..12 (13+ = Legacy continuation)
  chapter: string               // 'Signal' | 'Rhythm' | ...
  glyph: string                 // '·' | '··' | ...
  periodStart: string           // ISO
  periodEnd: string             // ISO
  sealedAt: string              // ISO
  tier: SealTier
  signals: { journal: number; memory: number; checkins: number;
             selfcare: number; activeDays: number }
  line: string                  // Month Line (immutable)
  insight?: string              // paragraph, luminous or season months
  season?: string               // Season Paragraph (M3, M6, M9)
  thenNow?: { then: string; now: string }  // M6
  affirmation: string
  compression: { inputSignals: number; outputWords: number }
  dismissedAt?: string          // replaces localStorage in MonthlyPulseWidget
}

interface UsershipJourney {
  startedAt: string             // usershipStartedAt (≠ joinedAt)
  seals: UsershipMonthSeal[]
  portraitDraft?: string        // M10–11, user-editable
  yearPortrait?: string         // M12, published to Memory Story on consent
}
// user.metadata.usership: UsershipJourney
```

**Engine flow**

```
scheduled-jobs.ts (daily 03:00 user-local)
  └─ for each Usership user whose anniversary day = today
       ├─ countSignals(periodStart, periodEnd)        ← Log table
       ├─ tier = classify(signals)                     ← §2.1
       ├─ line = generateMonthLine(logs, prevSeals)    ← story-generator.ts
       ├─ if month ∈ {3,6,9}: season = generateSeason(lastThreeLines, prevSeason)
       ├─ if month ∈ {10,11}: portraitDraft = generatePortrait(allLines, seasons)
       ├─ if month = 12: yearPortrait = finalizePortrait(draft, userEdits)
       ├─ append seal; award badge; write Log divider
       └─ NO notification unless user opted in (Machine asks first)

GET /api/usership/journey  → UsershipJourney (client widgets)
GET /api/public/profile/:u → adds `usership.seals[].glyph/tier` + gated blocks
```

**AI cost:** one small call per user per month (≤ 2k-token prompt: one month's
logs, capped at 60 items, + previous line). Season / Portrait calls read only
lines, not raw logs. Local fallback = `composeLocalStory()` style templating from
counts + top answer, so a seal never fails.

**Machiavelli:** add a hardcoded `usership` block to the demo payload with 12
Luminous seals and Florentine Month Lines so the demo shows the finished
sequence.

---

## 9. `/u/user` profile: block reveal schedule

| Block (PublicProfile.tsx) | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Profile / Team: Usership | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **Usership Seals row** (new) | · | ·· | ∴ | ∷ | ├─ | ◐ | ≈ | ≋ | ╞═╡ | ║·║ | ◑ | ● |
| Activity | | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| Memory Engine | | | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| Memory Story | | | S-I | S-I | S-I | S-II | S-II | S-II | S-III | S-III | S-III | **Year** |
| Clearance level | | | | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| Biofield State | | | | | ● | ● | ● | ● | ● | ● | ● | ● |
| Citizen Index | | | | | | ● | ● | ● | ● | ● | ● | ● |
| Core Values | | | | | | | 3 | 3 | 3 | 3 | 5 | 5 |
| Pattern strength | | | | | | | | 3 | 3 | 5 | 5 | 5 |
| Indexes | | | | | | | | | ● | ● | ● | ● |
| Cohort | | | | | | | | | | ● | ● | ● |
| Weather Station · Wallet · `Legacy` tag | | | | | | | | | | | | ● |

Every block stays behind the user's existing `privacySettings`. Memory Story
needs `showMemoryStory` *and* explicit per-season consent.

---

## 10. Tangibility checklist: what the user *feels* each month

| Channel | Every month | Quarterly | Year |
|---|---|---|---|
| **See** | New block appears; density tightens | Season paragraph fold animation | Day-1 vs Today side-by-side |
| **Read** | Month Line + affirmation | Season paragraph + Then/Now | Year Portrait |
| **Collect** | Seal glyph added to sigil row | Act-complete badge row | Legacy tag + `●` |
| **Count** | `Months unlocked: N/12` + compression stat | Standard-path bars | `X signals → Y words` |
| **Scroll** | Log divider | | 12 dividers = 12 chapters |
| **Share** | Profile gains a block | Memory Story updates | `/u/user` reaches Machiavelli parity |

---

## 11. Copy voice

- Short, declarative, quiet. "Four months. The portrait deepens."
- Never guilt. A quiet month is *held*, never *missed* or *failed*.
- Numbers are facts, not scores: "128 days you showed up," never "you only…"
- The AI celebrates *the person*, not the product: "You built this," not "LOT grew."
- Dismiss phrases (existing): `Onward.` `Noted.` `Acknowledged.` `Continuing.`
  `The next month begins.` `The system remembers.`

---

## 12. Build phases

| Phase | Scope | Files | Risk |
|---|---|---|---|
| **P1 · Spine** | `UsershipJourney` on metadata; `usershipStartedAt`; `/api/usership/journey`; move Pulse dismiss to server | `types/index.ts`, `routes/api.ts`, `MonthlyPulseWidget.tsx` | Low |
| **P2 · Seal engine** | Monthly job, signal counts, tiering, Month Line via story-generator + local fallback, Log divider | `scheduled-jobs.ts`, `memory/story-generator.ts`, `Logs.tsx` | Med (AI cost, timezones) |
| **P3 · Widgets** | Month Seal views, Months Unlocked, Last-month Memory view, affirmation line | `MonthlyPulseWidget.tsx`, new `MonthsUnlockedWidget.tsx`, `MemoryWidget.tsx`, `System.tsx` | Low |
| **P4 · Badges** | 15 `usership_seal` badges | `utils/badges.ts` | Low |
| **P5 · Unlock gating** | Month-based gates added alongside achievement gates in `getFeatureUnlocks()`; density floor per month | `utils/interfaceEvolution.ts` | Med (don't regress non-Usership users) |
| **P6 · Profile** | Seals row + block reveal schedule; Machiavelli 12-seal demo | `PublicProfile.tsx`, `public-api.ts` | Low |
| **P7 · Seasons & Portrait** | Season paragraphs, Then/Now, Portrait draft/edit/consent, Year ceremony | story-generator, new `PortraitEditor` | Med (consent UX) |

**Acceptance for "tangible":** a test user moved through 12 seals with fixture
logs must show (a) 12 distinct Month Lines, (b) 3 Season paragraphs, (c) a Year
Portrait ≤ 120 words containing ≥ 2 verbatim user phrases, (d) density reaching
`instrument`, (e) `/u/user` at Machiavelli parity.

---

## 13. Open questions for S-2

1. **Start anchor:** `joinedAt` (current behaviour) or a new `usershipStartedAt`?
   Spec assumes the latter, since many members join free first.
2. **Month 13+:** loop to a "Year II" with new chapter names, or continue as
   `Legacy +N` with the Machiavelli counters as the horizon?
3. **Notifications:** should the seal also send an opt-in email ("Your November,
   in one line")? Doctrine says the machine asks first, so default off.
4. **Public Year Portrait:** auto-publish on consent, or require a manual
   "Publish" each year?
5. **Held → Sealed retroactive?** If a user back-fills journal entries late,
   can a Held month upgrade within 7 days? Recommended: yes, once.
