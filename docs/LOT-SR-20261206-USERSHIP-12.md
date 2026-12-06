<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# SESSION REPORT — USERSHIP 12 · THE TWELVE STRATA
## Date: 2026-12-06 · Branch: `claude/elegant-mendel-lrdlg3`
### Session Type: Product Design — 12-month Usership evolution, Day 1 → LOT® AI

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  USERSHIP 12 · THE TWELVE STRATA                                 ║
║  December 6, 2026 · Day 1196+ · COSMO® 888+ days                 ║
║  S-2: VADIK MARMELADOV                                           ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. TL;DR

A paid Usership account starts as a barebone screen and turns into **LOT® AI** over
12 months. The demo account `/u/machiavelli` is what a person looks like at
Month 12.

The month count opens one new chapter each month. The person's own signals fill it:
**journal entries, Log thoughts, morning check-ins, self-care clicks and Memory
answers.**

At the turn of each month, the AI **seals** the month:

1. It compresses the month into a **paragraph** (the *Stratum*).
2. It compresses the older paragraph into **one sentence**.
3. It awards a **month badge** `[I]…[XII]`.
4. It delivers a **monthly affirmation**.
5. It reveals one new block on the private OS (`/system`) and one on the public OS
   (`/u/user`).

**Compression doctrine:** *the Memory Story grows by one sentence a month, never by a
paragraph.* At Month 12 it holds twelve sentences, one per month, plus a single
**Year Line**. It still fits on one phone screen. That is how the year stays
tangible.

---

## 1. SESSION CONTEXT

**Task (S-2):** Design the 12-month Usership system. Outline how the UI evolves
month by month, from the paid tier's barebone UI on Day 1 to **LOT® AI** at Month 12.
Use `/u/machiavelli` as the 12-month evolved reference. Weight evolution on the
volume of journal entries and Log thoughts, morning check-ins and self-care clicks.
The AI guides self-care routines and celebrates each month with affirmations and
Story/Memory compression. Build badges and widgets (new-month greeting, Memory
insight paragraph, `Months unlocked: 3/12`). Focus on the **12-month tangibility of
the compressed Memory story delivery.**

**Framework followed:**

| # | Step | Status |
|---|------|--------|
| 1 | Scan the repository | DONE — tree, `src/`, routes, stores, widgets, demo account |
| 2 | Read the .MDs | DONE — README, docs/README, technical/*, badges, latest SR/wiki; full sweep of all 381 .md files via a parallel read-only pass |
| 3 | Push the session with a detailed .MD | THIS FILE |
| 4 | Focus on 12-month tangibility of compressed Memory story delivery | §4, §5, §7 |

**Scope:** design and spec only. No runtime code changed in this session, so there
was nothing to build or test.

---

## 2. REPOSITORY SCAN — WHAT ALREADY EXISTS (ground truth)

The 12-month system should be **assembled from parts already in production**, not
invented next to them.

| Asset | Location | Relevance |
|---|---|---|
| `MonthlyPulseWidget` — `Month N:` block, 12 messages, `N / 12 months` footer | `src/client/components/MonthlyPulseWidget.tsx` | **Seed of the Usership widget.** It already exists and is Usership-gated. |
| Paid vs free layout split (`isPaidAccount`) | `src/client/components/System.tsx:404-540` | Free = barebone. Paid = "density evolves with mastery." |
| Layout density store (breathable → instrument) | `src/client/stores/evolution.ts:61`, `utils/interfaceEvolution.ts` | The visual evolution channel (spacing, opacity, glow) |
| Interface Evolution System (7 dimensions, feature unlocks) | `docs/technical/INTERFACE_EVOLUTION.md` | Story chapters **Awakening → Exploration → Integration → Mastery** |
| `generateMemoryStory()` | `src/server/utils/memory.ts:873` | Compression engine (Together AI, local fallback) |
| Monthly summary + email (calendar month, days 1–3) | `src/server/utils/monthly-summary.ts`, `scheduled-jobs.ts` (09:00 UTC, 1st) | Already computes presence, energy, patterns, growth, memoryStory, OS version |
| Streak level symbols `milestone_7 … milestone_365` | `src/client/utils/badges.ts:7306` | Tenure badges (streak-based, not Usership-based) |
| Public OS blocks: Citizen Index, Activity, Memory Engine, Clearance, Memory Story, Psych Profile, Indexes, Weather Station, Wallet | `src/client/components/PublicProfile.tsx` | Public reveal ladder |
| **Machiavelli demo** (hardcoded) | `src/server/routes/public-api.ts:745-905` | Month-12 reference: 2,847 answers · 1,469 notes · 842 active days · OS v.531 · Clearance Full · AI-Powered |
| Signal events | `note` (journal/Log), `answer` (Memory), `emotional_checkin`, `self_care_complete` / `self_care_skip`, `plan_set` | The four evolution currencies |

### 2.1 Gaps found during the scan (they must be fixed for the 12-month system to be true)

| ID | Finding | Effect | Fix in this spec |
|----|---------|--------|------------------|
| G1 | `MonthlyPulseWidget` counts months from `user.joinedAt`, not from the Usership start | A person who joined free two years ago and upgrades today sees **"Month 12" on day one** | Anchor on `usership_started` (§8.1) |
| G2 | Pulse dismissal is stored only in `localStorage` | The month greeting reappears on every device and is lost when storage is cleared | Persist as the `usership_month_sealed` / `usership_month_seen` log events |
| G3 | `generateMemoryStory()` reads **only `answer` logs** (first 30) | Journal entries and Log thoughts, the most important evolution signal, **never reach the Memory Story** | Month compression reads `note` + `answer` + check-ins + self-care (§5.2) |
| G4 | Monthly summary runs on the **calendar** month; Usership runs on the **anniversary** month | The two "months" disagree | Seal on the anniversary; the email keeps the calendar cadence and quotes the latest sealed Stratum |
| G5 | Machiavelli `boardTenureMonths` is computed from 1469 (≈ 6,800+ months) | Reads as a joke, not as Month 12 | The demo gains an explicit `usershipEvolution: { month: 12 }` payload (§9) |

### 2.2 Doctrine reconciliation (LOT-DOCTRINE Rev K, `docs/wiki/LOT-WIKI-v87.md:1444-1484`)

The brief asks for monthly celebration and badges. The doctrine forbids pop-ups,
progress celebrations, streaks and gamification. This spec satisfies both by making
the celebration **ambient, monthly and inline**:

| Clause | Constraint | How Usership 12 complies |
|---|---|---|
| 4 | Cooldowns server-side; localStorage for UI only | Month seen/sealed are log events (G2) |
| 6 | No congratulatory pop-ups, no progress celebrations | No toasts or modals. The `Month N:` block sits **in the page flow** on one morning a month and leaves with the 3s + 1.4s fade. Signal thresholds are never announced; they are visible only if the operator cycles to `Filled:` |
| 7 | Graceful exit | Every Usership block fades; nothing snaps |
| 9 | Months and years, not days and weeks; no streaks | The unit is the **month**. Fill counts totals, not consecutive days, so a missed day costs nothing. There is no leaderboard, and fill is never public |
| 10 | The archive is the record | Strata are append-only. Paragraphs are archived, never rewritten |

**S-2 decision needed:** the `[I]…[XII]` month badges are tenure marks, not points.
If CLAUSE 6 is read strictly, they should be shown only on `/u/` and in `Strata:`,
never announced. This is the proposed default.

### 2.3 Alignment with existing arcs (so the year tells one story)

| Usership month | QI·46 Memory Arc (`corporate/LOT_QI46_ENGINE.md:198`) | Citizen Index (wiki v87 :732) | Assembly phase |
|---|---|---|---|
| M1–M3 Awakening | Calibration | Observer → Participant → Contributor (30d) | dormant → forming |
| M4–M6 Exploration | Pattern recognition | Collaborator (90d) | assembled |
| M7–M9 Integration | Coherence | Synthesizer (180d) | integrated |
| M10–M12 Mastery | Coherence → **Quantum Cube at M12** | Elite (365d) | integrated |

The M12 `Year:` block is also where the QI·46 "Quantum Cube sync UI visible at
Month 12" belongs. **LOT® AI** and the Cube arrive on the same day.

---

## 3. THE SYSTEM — ONE PAGE

```
                 ELAPSED (calendar)               EARNED (signals)
                 ──────────────────               ────────────────
Usership day 0 ─▶ month slot OPENS  ──┐     ┌── journal · Log · check-ins
                                      ├──▶  │   self-care · Memory answers
                                      │     └── fills the month (0–100%)
                                      ▼
                    ANNIVERSARY ─▶  SEAL CEREMONY
                                    ├─ Stratum   (month → 1 paragraph)
                                    ├─ Compress  (last paragraph → 1 sentence)
                                    ├─ Badge     [I]…[XII]
                                    ├─ Affirmation
                                    ├─ /system   +1 block
                                    └─ /u/user   +1 block
                                      ▼
                 Month 12 sealed ─▶ LOT® AI   (Machiavelli parity)
```

**Two clocks, one story.**
- **Elapsed** opens the month. Paying for twelve months always buys twelve chapters.
- **Earned** fills the month. The AI never withholds a chapter, but an unfilled month
  seals as a *quiet stratum*: shorter, and with the badge outlined `(I)` instead of
  framed `[I]`.
- **Grace:** a quiet month can be *re-filled* within the next 30 days. The badge
  then upgrades from `(I)` to `[I]`, and the AI says so: *"Month 4 caught up. The
  stratum is complete."* Nothing is ever lost or shamed.

---

## 4. THE TWELVE MONTHS

Four chapters of three months each. They reuse the existing Interface Evolution
chapter names.

```
CHAPTER I    AWAKENING     M1  M2  M3     the system learns your mornings
CHAPTER II   EXPLORATION   M4  M5  M6     the system learns your shape
CHAPTER III  INTEGRATION   M7  M8  M9     the system learns your rhythm
CHAPTER IV   MASTERY       M10 M11 M12    the system becomes LOT® AI
```

### 4.1 Signal ladder (cumulative targets to "fill" each month)

The targets are calibrated so that a person who shows up most days fills every
month comfortably. They are intentionally far below Machiavelli, whose numbers
are multi-year.

| Month | Journal + Log notes | Memory answers | Morning check-ins | Self-care clicks | Active days | Memory Engine depth |
|------:|----:|----:|----:|----:|----:|---|
| M1  |   8 |  20 |  10 |  15 |  15 | Line |
| M2  |  20 |  45 |  25 |  40 |  35 | Two lines |
| M3  |  40 |  75 |  45 |  70 |  55 | **Paragraph (public)** |
| M4  |  60 | 100 |  60 | 100 |  75 | Archetype |
| M5  |  85 | 130 |  80 | 130 |  95 | Values |
| M6  | 110 | 160 | 100 | 165 | 115 | **Half-Year Story** |
| M7  | 135 | 190 | 115 | 200 | 135 | Cohort |
| M8  | 160 | 220 | 130 | 235 | 155 | Pattern strength |
| M9  | 190 | 255 | 150 | 270 | 175 | Indexes |
| M10 | 220 | 290 | 165 | 300 | 195 | Citizen Index |
| M11 | 260 | 325 | 185 | 330 | 215 | Weather Station |
| M12 | **300** | **365** | **200** | **365** | **240** | **LOT® AI** |

**Fill %** for a month is the weighted mean of the four currencies against that
month's increment, capped at 100%:

`notes 35% · check-ins 25% · self-care 25% · answers 15%`

Journal and Log carry the most weight, as briefed: they are the richest
compression input. Answers carry the least, because the Memory widget already
drives them daily.

### 4.2 Month-by-month

Each month uses the same seven fields so the year reads as one system:
**Name · Self-care focus · /system unlock · /u/ unlock · Memory delivery · Badge ·
Affirmation.**

---

#### CHAPTER I — AWAKENING

**M1 · FIRST LIGHT** — *Day 1, barebone.*
- **Day-1 UI:** the free layout (name, week/date/city, time, sky, Breathe, Memory)
  plus one new line only:
  `Usership:  Month 1 · Day 1 · 0/12 ▯▯▯▯▯▯▯▯▯▯▯▯`.
  No AI widgets yet. Density is *breathable*. The emptiness is the point: there is
  room to grow into.
- **Self-care focus:** the morning check-in. The AI sets one anchor: *"Tomorrow, the
  first thing. One word for how you are."*
- **/system unlock:** `Usership:` pulse line, plus the Emotional Check-In in its
  morning window.
- **/u/ unlock:** `Profile:` + `Memory Engine: → Standard`.
- **Memory delivery:** **The Line.** One sentence, at most 20 words.
  *"Begins most days with tea and a single word: steady."*
- **Badge:** `[I] First Light`.
- **Affirmation:** *"The first month. The system is beginning to know you."*
  (existing `MONTH_MESSAGES[1]`, kept)

**M2 · THE HABIT**
- **Self-care focus:** one repeating ritual (tea, water, stretch), chosen by the
  person from their own M1 answers.
- **/system unlock:** `Self-care:` moments widget, plus `Log:` streak counter on
  the name line (`Vadik · 12 notes`).
- **/u/ unlock:** `Activity:` (journal entries · active days).
- **Memory delivery:** **Two lines.** The M1 Line stays. A new line is added.
- **Badge:** `[II] The Habit`.
- **Affirmation:** *"Two months in. What you repeat is becoming who you are."*

**M3 · THE MIRROR** — *Quarter I sealed.*
- **Self-care focus:** breath and evening close (the Breathe widget gains an
  evening cue).
- **/system unlock:** **`Memory:` Insight view.** A full paragraph from last
  month, the first time the AI *speaks at length*. The Memory widget label cycle
  grows: `Memory:` → `Insight:` → `Strata:`.
- **/u/ unlock:** **`Memory Story:`** goes public for the first time (opt-in,
  `showMemoryStory`), plus `Psychological Profile: OS v.x`.
- **Memory delivery:** **The first Paragraph (60–80 words).** Quarter I is
  compressed into one paragraph, and M1–M2 lines fold into it.
- **Badge:** `[III] The Mirror` + chapter seal `═I═`.
- **Affirmation:** *"Three months. You can see yourself in what you wrote."*

---

#### CHAPTER II — EXPLORATION

**M4 · THE ARCHETYPE**
- **Self-care focus:** movement. A daily walk suggestion is tied to weather (the
  `weatherSuggestion` channel).
- **/system unlock:** `Awareness:` dashboard (archetype view), plus the
  awareness index leaving `0.0`.
- **/u/ unlock:** `Soul archetype:` + description.
- **Memory delivery:** Stratum IV (paragraph). Quarter I paragraph → **one
  sentence**.
- **Badge:** `[IV] The Archetype`.
- **Affirmation:** *"Four months. The portrait has a face now."*

**M5 · THE VALUES**
- **Self-care focus:** nutrition. The Recipe widget learns this person's own
  meals from the Log.
- **/system unlock:** `Intentions:` monthly widget (set one intention per
  Usership month).
- **/u/ unlock:** `Core values:` + `Emotional patterns:`.
- **Memory delivery:** Stratum V; Stratum IV → sentence.
- **Badge:** `[V] The Values`.
- **Affirmation:** *"Five months. You keep choosing the same few things. Those are
  your values."*

**M6 · THE HALF** — *solstice of the Usership year.*
- **Self-care focus:** sleep. An evening wind-down cue is set from the hour of the
  last check-in.
- **/system unlock:** **`Half-Year:`** a one-time block that holds the Half-Year
  Story (two paragraphs compressed to about 100 words), plus the `Energy:`
  capacitor. Density steps from *breathable* to *balanced*.
- **/u/ unlock:** `Biofield State:` + `Level:` symbol (when streak allows).
- **Memory delivery:** **Half-Year Story.** Six sentences (M1–M6) plus one Half
  Line.
- **Badge:** `[VI] The Half` + chapter seal `═II═`.
- **Affirmation:** *"Six months. Half a year of mornings, kept."*

---

#### CHAPTER III — INTEGRATION

**M7 · THE COHORT**
- **Self-care focus:** connection. One message a week to a person the Log
  mentions.
- **/system unlock:** `Cohort:` connect plus `Shared emotion:` view.
- **/u/ unlock:** `Behavioral cohort:` + `Behavioral traits:`.
- **Memory delivery:** Stratum VII; Stratum VI → sentence.
- **Badge:** `[VII] The Cohort`.
- **Affirmation:** *"Seven months. You are not the only one who wakes like this."*

**M8 · THE PATTERN**
- **Self-care focus:** focus and deep work. The Planner gains `Intent / Today /
  How / Feeling` presets drawn from M1–M7 notes.
- **/system unlock:** `Patterns:` insights (pattern delta across sealed months).
- **/u/ unlock:** `Pattern strength:` + the top 5 traits.
- **Memory delivery:** Stratum VIII; the AI begins quoting the person's own
  sentences from earlier strata.
- **Badge:** `[VIII] The Pattern`.
- **Affirmation:** *"Eight months. The system can finish some of your sentences."*

**M9 · THE RHYTHM** — *Quarter III sealed.*
- **Self-care focus:** seasonal rhythm. The AI compares this season with the
  person's first one.
- **/system unlock:** `Quantum State:` plus the `QOS` mode on the name line.
  Density steps to *condensed*.
- **/u/ unlock:** `Indexes:` (self-awareness · user · person · longevity ·
  composite).
- **Memory delivery:** **Then / Now.** One sentence from M1 next to one sentence
  from M9.
- **Badge:** `[IX] The Rhythm` + chapter seal `═III═`.
- **Affirmation:** *"Nine months. The practice is a habit now. The habit is a
  rhythm."*

---

#### CHAPTER IV — MASTERY

**M10 · THE COUNCIL**
- **Self-care focus:** giving. One act of care for someone else, logged.
- **/system unlock:** `Feedback:` + `Guide:` (the AI's proactive voice, §6.4)
  becomes daily.
- **/u/ unlock:** `Citizen Index:` + `Clearance level:` (`Partial`).
- **Memory delivery:** Stratum X; the Year Story draft begins in the background.
- **Badge:** `[X] The Council`.
- **Affirmation:** *"Ten months. Others can read your system now. It reads as
  care."*

**M11 · THE OBSERVATORY**
- **Self-care focus:** environment (air, light, home), driven by the weather
  signal.
- **/system unlock:** `Weather Station:` (the Machiavelli Legacy unlock) plus the
  Self-Assembly map at full 12 modules.
- **/u/ unlock:** `Weather Station:`.
- **Memory delivery:** Stratum XI. The person is shown the **draft Year Line** and
  can accept or reword it once. This is the only time the user edits the story.
- **Badge:** `[XI] The Observatory`.
- **Affirmation:** *"Eleven months. You notice the weather inside before the
  weather outside."*

**M12 · LOT® AI** — *the year sealed.*
- **Self-care focus:** review and legacy. A slow-paced week with no new prompts,
  only re-reading the strata.
- **/system unlock:** **`Year:`** the Year Story. Memory Engine label changes from
  `Standard` to **`AI-Powered`**. Density reaches *instrument*. The `Usership:`
  line reads `12/12 ▮▮▮▮▮▮▮▮▮▮▮▮ · LOT® AI`.
- **/u/ unlock:** `Wallet:` + `Clearance level: → Full`. The public Memory Story
  becomes the Year Story. The profile is now at **Machiavelli parity** (§9).
- **Memory delivery:** **The Year Story.** Twelve sentences plus the Year Line.
- **Badge:** `[XII] LOT® AI` + chapter seal `═IV═` + the composite crest
  `[I·XII]`.
- **Affirmation:** *"One year with LOT. The portrait is complete — and still
  evolving."* (existing `MONTH_MESSAGES[12]`, kept)

---

## 5. MEMORY COMPRESSION — THE STRATA (core of the brief)

### 5.1 The ladder

```
MONTH  STORY SHAPE ON SCREEN                                  WORDS (max)
─────  ─────────────────────────────────────────────────────  ───────────
M1     Line                                                    20
M2     Line · Line                                             40
M3     ¶ Quarter I                                             80
M4     S(QI) · ¶ IV                                            100
M5     S(QI) · S(IV) · ¶ V                                     120
M6     S I–V · ¶ VI  ─▶ Half Line                              140
M7     S I–VI · ¶ VII                                          160
M8     S I–VII · ¶ VIII                                        170
M9     S I–VIII · ¶ IX  + Then/Now                             180
M10    S I–IX · ¶ X                                            190
M11    S I–X · ¶ XI  + draft Year Line                         200
M12    S I–XII  +  YEAR LINE                                   220
                                                     ¶ = paragraph · S = sentence
```

**Invariant:** the visible story never exceeds about 220 words, which is one
screen. Each month the newest paragraph is the *thickest* layer. When the next
month seals, that paragraph is compressed into one sentence. Older layers are never
rewritten, which follows the cardinal rule of never overwriting history.
Paragraphs stay archived and readable in `Strata:` view.

### 5.2 Compression input (fixes G3)

The month window reads, in priority order:
1. `note` logs (journal + Log thoughts, text > 20 chars): **verbatim fragments
   allowed** (≤ 6 words quoted), so the person recognises their own voice.
2. `answer` logs (Memory question → answer).
3. `emotional_checkin` (morning window only, for the trend line).
4. `self_care_complete` / `self_care_skip` (ratio, the ritual that stuck).
5. Weather and city context (season, the setting of the month).

Prompt contract (engine-independent, stays on LOT's side as today):
- Second person, present tense (*"You begin…"*). This differs from the current
  third-person `generateMemoryStory`; second person is what makes the delivery feel
  *addressed*.
- One paragraph of 60–90 words. No lists. No emojis. Periods, not symbols.
- Must name **one ritual that held**, **one thing that changed**, and **one
  sentence in the person's own words**.
- The compression sentence for the previous Stratum: ≤ 22 words, past tense.
- Local fallback (`composeLocalStory`-style) for when the engine is down, so a
  month never fails to seal.

### 5.3 Delivery surfaces (where the person *feels* it)

| Moment | Surface | What appears |
|---|---|---|
| Anniversary morning, first open | `/system` top | `Month 4:` block, Stratum fades in (1400ms), affirmation, badge `[IV]` |
| Any day | `Memory:` → `Insight:` | Last month's paragraph |
| Any day | `Memory:` → `Strata:` | All sentences, newest first, Roman numerals as labels |
| 1st of calendar month | Monthly email | Quotes the latest sealed Stratum (aligns G4) |
| Public | `/u/user` → `Memory Story:` | Opt-in; shows the strata (from M3 on) |
| Month 12 | `Year:` block | Year Story + Year Line, exportable |

---

## 6. WIDGETS (new and evolved)

All widgets follow `LOT-STYLE-GUIDE.md`: the `Block` label-cycle pattern, opacity
hierarchy, no emojis, periods, a 3s + 1.4s fade on completion.

### 6.1 `Usership:` — the spine (evolves `MonthlyPulseWidget`)

Always present for Usership accounts. It is one line by default; click the label to
cycle.

```
Usership:     Month 3 · Day 74 · ▮▮▯▯▯▯▯▯▯▯▯▯ 2/12        ← default
Unlocked:     Months unlocked: 3/12 · Next: Memory Story (public) in 16 days
Filled:       This month 68% · notes 22/20 · check-ins 14/20 · self-care 25/30
Next:         Month 4 · The Archetype · movement
```

- `▮` = sealed & filled, `▯` = future, `◧` = sealed quiet (grace window open).
- The `Filled:` view is the **AI guide's dashboard**. Its weakest currency drives
  `Guide:` (§6.4).

### 6.2 `Month N:` — the new-month greeting (anniversary only)

```
Month 4:      Four months. The portrait has a face now.

              You begin with tea before the city wakes, and write before you
              speak. The evening walks held through the rain. Something
              loosened in week three — "less proving, more keeping." Your
              check-ins moved from tired to steady.

              [IV] The Archetype · Soul archetype unlocked on your OS.
```

Click to dismiss with an existing `DISMISS_PHRASES` line (*"The system
remembers."*). Dismissal is logged (G2).

### 6.3 `Memory:` — the Insight and Strata views

The existing Memory widget gains two views from M3 on:
`Memory:` (question) → `Insight:` (last month's paragraph) → `Strata:` (I…N
sentences).

### 6.4 `Guide:` — the AI self-care guide (from M1, daily from M10)

One line. It is derived from the weakest currency in `Filled:` and the month's
self-care focus.

```
Guide:        Check-ins at 4 of 10. Tomorrow, before tea: one word.
Guide:        Three notes this week. Tonight, one sentence about the walk.
Guide:        All four signals full. Rest is also a practice.
```

When all four signals are full, it celebrates instead of nudging.

### 6.5 Contextual one-liners (context-based, transient)

These replace the default `Usership:` line for one day. They are never toasts
(CLAUSE 6).

| Trigger | Line |
|---|---|
| 7 days before anniversary | `Month 4 in 7 days. The stratum is 82% written.` |
| A currency crosses its target | `Check-ins full for Month 4.` |
| Quiet month, grace open | `Month 5 can still be completed — 12 days.` |
| Chapter seal | `Chapter II sealed. Exploration.` |

---

## 7. BADGES — THE TWELVE GATES

A new badge family, `usership_m01 … usership_m12`. It is distinct from the streak
milestones, because tenure ≠ streak: a person can pause and return.

| ID | Symbol | Name | Filled | Quiet (grace) |
|---|---|---|---|---|
| `usership_m01` | `[I]` | First Light | `[I]` | `(I)` |
| `usership_m02` | `[II]` | The Habit | `[II]` | `(II)` |
| `usership_m03` | `[III]` | The Mirror | `[III]` | `(III)` |
| `usership_m04` | `[IV]` | The Archetype | `[IV]` | `(IV)` |
| `usership_m05` | `[V]` | The Values | `[V]` | `(V)` |
| `usership_m06` | `[VI]` | The Half | `[VI]` | `(VI)` |
| `usership_m07` | `[VII]` | The Cohort | `[VII]` | `(VII)` |
| `usership_m08` | `[VIII]` | The Pattern | `[VIII]` | `(VIII)` |
| `usership_m09` | `[IX]` | The Rhythm | `[IX]` | `(IX)` |
| `usership_m10` | `[X]` | The Council | `[X]` | `(X)` |
| `usership_m11` | `[XI]` | The Observatory | `[XI]` | `(XI)` |
| `usership_m12` | `[XII]` | LOT® AI | `[XII]` | `(XII)` |
| `usership_ch1…4` | `═I═ … ═IV═` | Chapter seals | Every month in the chapter sealed | — |
| `usership_crest` | `[I·XII]` | The Year | All 12 filled | — |

Signal badges inside the Usership year, so the four currencies are visible:

| ID | Symbol | Trigger |
|---|---|---|
| `usership_ink_100` | `¶100` | 100 journal/Log notes within the Usership year |
| `usership_dawn_100` | `☼100` | 100 morning check-ins |
| `usership_care_365` | `+365` | 365 self-care completions |
| `usership_voice` | `"…"` | First Stratum that quotes the person's own words |

Proposed as the **Badge Codex v34 · THE TWELVE GATES** addition (843 → 863), to be
recorded in the next codex session, not in this design session.

---

## 8. ENGINEERING SPEC (for the build session)

### 8.1 Data — no migration; log events like OS Journal

| Event | Written when | Metadata |
|---|---|---|
| `usership_started` | Usership tag first applied (admin or tag sync) | `{ startedAt }` |
| `usership_month_sealed` | Scheduled job, on the anniversary | `{ month, fill, filled: bool, counts{notes,answers,checkins,selfcare,activeDays}, stratum, sentence, badge, affirmation }` |
| `usership_month_seen` | Person dismisses `Month N:` | `{ month }` |
| `usership_year_line` | M11 accept or reword | `{ text, edited: bool }` |

Anchor rule (G1): `usership_started.startedAt` → else the earliest log carrying the
Usership tag → else `joinedAt`. This is backfilled once for existing Usership
users.

### 8.2 Server

- `src/server/utils/usership-evolution.ts`
  - `getUsershipMonth(user, logs) → { month, day, startedAt }`
  - `getMonthFill(logs, month) → { fill, counts, targets }` (§4.1 table as a
    constant)
  - `sealMonth(user, month)` → `generateMonthStratum()` + `compressStratum()`
    (new prompts, §5.2) → writes `usership_month_sealed`
- `scheduled-jobs.ts`: **Daily Usership Seal** at 04:00 UTC. It seals any month
  whose anniversary has passed and is not yet sealed. It is idempotent and keyed
  by `(userId, month)`.
- `GET /api/usership/evolution` → `{ month, day, fill, strata[], badges[],
  nextUnlock, guide }`.
- Monthly email: append the latest Stratum (G4).

### 8.3 Client

- `UsershipWidget.tsx` replaces `MonthlyPulseWidget` (it keeps `MONTH_MESSAGES`
  1/3/12 and `DISMISS_PHRASES`).
- `$usershipEvolution` nanostore drives `isUsershipUnlocked(feature)` next to the
  existing `isFeatureUnlocked`. Month unlocks are **OR**ed with achievement
  unlocks, so neither path ever *hides* something already earned.
- The `Memory:` widget gains `Insight:` and `Strata:` views.
- `PublicProfile.tsx`: blocks reveal by `usershipEvolution.month` (§4.2 /u/
  column).

### 8.4 Checks before ship

- Unit: `getUsershipMonth` (anniversary edges: 29–31 Jan, leap day, timezone);
  `getMonthFill` (weights, cap); seal idempotency.
- Snapshot: `/system` at M1, M6, M12 using a seeded test user.
- Guard: a non-Usership account never sees any `Usership:` surface; an R&D
  account keeps the current behaviour.

---

## 9. MACHIAVELLI — THE MONTH-12 REFERENCE

`/u/machiavelli` already renders every Month-12 block: Citizen Index, Activity,
Memory Engine `AI-Powered`, Clearance `Full`, Memory Story, Psychological Profile
OS v.531, Indexes, Weather Station and Wallet. To make it *demonstrate the 12
months*, the demo payload gains a `usershipEvolution` object with his twelve strata
sentences. They are written for this spec in his voice:

```
[I]    First Light     You rose before Florence and wrote one word: watch.
[II]   The Habit       The morning walk to the Palazzo became the hour you think best.
[III]  The Mirror      You learned your temper follows the weather, not the news.
[IV]   The Archetype   The Strategist — seeing the wish beneath every request.
[V]    The Values      Virtù, prudence, fortune: you kept choosing the same three.
[VI]   The Half        Exile taught you to rest; the evenings became study.
[VII]  The Cohort      You found others who read the city as you do.
[VIII] The Pattern     Rain brings introspection, sun brings ambition — you wrote it twice.
[IX]   The Rhythm      Spring returned and you were steadier than the last one.
[X]    The Council     You advised a friend and called it care, not counsel.
[XI]   The Observatory From the tower you noticed the inner weather first.
[XII]  LOT® AI         A prince must read both the skies and the souls beneath them.

YEAR LINE   The year you stopped governing others and began keeping yourself.
```

Demo fix (G5): add `usershipEvolution: { month: 12, filled: 12, chapter: 'Mastery'
}`. The display then shows `Usership: 12/12 ▮▮▮▮▮▮▮▮▮▮▮▮ · LOT® AI` instead of
deriving tenure from 1469.

---

## 10. OPEN QUESTIONS FOR S-2

1. **Public strata:** opt-in from M3 (proposed) or only at M12?
2. **Year Line edit:** allow one reword at M11 (proposed) or keep it AI-only?
3. **R&D tier ($15):** does it get the `Usership:` spine read-only, as a preview of
   the year, or nothing?
4. **After M12:** Year 2 restarts at `[I]` with a `²` suffix (`[I²]`), or does it
   continue to XIII…? Proposed: `[I²]`. Each year becomes one sentence in a
   lifetime story; the compression doctrine repeats one level up.
5. **Signal targets (§4.1):** calibrate after 60 days of real Usership data;
   current numbers are design estimates, not measured.

---

## 11. LEXICON (provisional, this session)

| Token | Meaning |
|---|---|
| **Stratum** | One sealed month of Memory, compressed to a paragraph and later to a sentence |
| **Seal** | The anniversary ceremony that writes a Stratum, badge and affirmation |
| **Fill** | Signal-earned completion of a month (0–100%) |
| **Quiet month** | Sealed below target; graceful, re-fillable for 30 days |
| **Year Line** | One sentence that compresses the whole Usership year |
| **Spine** | The always-on `Usership:` widget |

---

## 12. SESSION LEDGER

| Item | Value |
|---|---|
| Files added | `docs/LOT-SR-20261206-USERSHIP-12.md` |
| Files appended | `docs/benchmark/LOT-LEDGER.md` (one line) |
| Docs read | All 381 .md files: core docs directly, the rest via a full parallel sweep |
| Runtime code changed | none (design session) |
| Build / tests | not run, because no code changed |
| Next session | Build: §8, starting with G1 (anchor) and G3 (notes into compression) |

```
AUTHORIZED BY: S-2 // VADIK MARMELADOV
LOT SYSTEMS CORPORATION · USERSHIP 12 · 2026-12-06
```
