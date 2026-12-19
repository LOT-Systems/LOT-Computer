<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® AI — USERSHIP 12-MONTH EVOLUTION

**The Twelve Chapters: from barebone Day 1 to LOT® AI**

LOT Systems Corporation · S-2: Vadik Marmeladov
Version 1.0 · 19 December 2026 · Routine: *LOT® AI — Digital UX*
Status: DESIGN SPEC (brainstorm → build-ready outline)
Reference end-state: `lot-systems.com/u/machiavelli` (demo account, `src/server/routes/public-api.ts:745`)

---

## 0. One-line doctrine

> **Time opens the door. Deposits furnish the room. Memory writes the chapter.**

- **Time** (paid tenure) unlocks one month at a time, so nobody is punished for a bad month.
- **Deposits** (journal entries, Log thoughts, morning check-ins, self-care clicks) decide how rich, sharp and personal that month's unlocks are.
- **Memory** compresses each month into a chapter, then compresses the chapters, until Month 12 hands the person their year in one paragraph, one sentence and one word.

The person should be able to say, every month: *"My OS looks different, it knows me better, and it told me something true about myself."*

---

## 1. What exists today (repo scan, 19 Dec 2026)

| Asset | Location | Status | Gap for 12-month story |
|---|---|---|---|
| Usership tag gate | `UserTag.Usership`, `System.tsx:403` `isPaidAccount` | LIVE | Paid user gets the **full pro layout on Day 1**. No barebone start, so nothing is left to unlock. |
| Monthly Pulse widget | `src/client/components/MonthlyPulseWidget.tsx` | LIVE | Counts months from `joinedAt` (account creation), **not the paid start date**. Static copy. Dismissal stored in localStorage. No memory content. Shows "N / 12 months". |
| Monthly summary (email) | `src/server/utils/monthly-summary.ts`, `scheduled-jobs.ts:80` | LIVE | Built on **calendar** month days 1–3, sent only by email. Contains `memoryStory` and `narrative`, but **never shown in the UI**. |
| Memory Story | `generateMemoryStory()` `src/server/utils/memory.ts:873` | LIVE | Saved as one `metadata.lastMemoryStory` that is **overwritten**. No per-month archive, so there are no chapters to compress. |
| Interface evolution | `stores/evolution.ts`, `docs/technical/INTERFACE_EVOLUTION.md` | LIVE | Unlocks come from achievements and levels, not tenure. Density (`$layoutDensity`) changes slowly and the person can't see it change. |
| Evolution milestone toast | `EvolutionMilestoneToast.tsx` | LIVE | Can be reused for the monthly unlock reveal. |
| Badges | Codex v33, 843 badges, `badge_unlock` log event | LIVE | No tenure badges for Usership. |
| Public profile | `PublicProfile.tsx`, `/api/public/profile/:id` | LIVE | Memory story, archetype and psych profile all appear at once for Usership. Nothing is staged. |
| Deposit events | `note`, `answer`, `emotional_checkin`, `self_care` log events | LIVE | Not yet counted per tenure month. |

**Conclusion:** the engine parts are already built. What's missing is the **spine**: a `usershipSince` date, a month-indexed chapter archive, and one surface that shows the arc.

---

## 2. The four deposits (the evolutionary currency)

Every evolutionary state comes from four counts, measured **per tenure month** (anniversary to anniversary, not calendar month):

| Code | Deposit | Source event | What it feeds |
|---|---|---|---|
| **J** | Journal entries | `note` (text > 20 chars) | Voice, themes, the words of the chapter |
| **L** | Log thoughts / Memory answers | `answer` | Profile compression, archetype, values |
| **C** | Morning check-ins | `emotional_checkin` before 12:00 local | Mood arc, circadian rhythm, affirmation tone |
| **S** | Self-care clicks | `self_care_complete` · `self_care_completed` · `self_care` | Body layer, routines, care dimension |

### 2.1 Monthly reference targets (ramp)

Targets rise gently. Month 1 asks for a little; Month 12 assumes a habit.

| Month | J journal | L thoughts | C check-ins | S self-care |
|---|---|---|---|---|
| 1 | 4 | 10 | 8 | 10 |
| 2 | 6 | 14 | 10 | 14 |
| 3 | 8 | 18 | 12 | 18 |
| 4 | 10 | 22 | 14 | 20 |
| 5 | 12 | 26 | 16 | 22 |
| 6 | 12 | 30 | 18 | 24 |
| 7 | 14 | 34 | 20 | 26 |
| 8 | 14 | 38 | 20 | 28 |
| 9 | 16 | 42 | 22 | 30 |
| 10 | 16 | 46 | 22 | 30 |
| 11 | 18 | 50 | 24 | 32 |
| 12 | 20 | 50 | 24 | 32 |
| **Year** | **150** | **380** | **210** | **286** |

### 2.2 Chapter Seal (how full each month was)

Each closed month gets a **Seal** based on how many targets were met (weights J 30%, L 30%, C 20%, S 20%):

| Seal | Fill | Glyph | Meaning |
|---|---|---|---|
| Trace | < 40% | `·` | The month happened; the system kept a thread. |
| Steady | 40–79% | `○` | A real chapter. |
| Full | 80–119% | `●` | A complete chapter with full insight depth. |
| Radiant | ≥ 120% **and** ≥ 20 active days | `◉` | Bonus: an extra insight paragraph and a Radiant badge variant. |

A month is **never** "failed". Trace months still unlock and still get a (short) chapter. LOT is self-care, so the system celebrates and does not grade.

---

## 3. The arc at a glance

```
MONTH   01      02      03      04      05      06      07      08      09      10      11      12
NAME    SIGNAL  RHYTHM  PATTERN VOICE   BODY    MIRROR  COHORT  DEPTH   ARCHETYPE RESONANCE LEGACY LOT® AI
ACT     ── I. ARRIVAL ──────── ── II. SELF-KNOWLEDGE ─────── ── III. INTEGRATION ─────── ── IV. AUTHORSHIP ──
MEMORY  1 line  2 lines ¶ para  ¶ +quote ¶ +body ½-YEAR  ¶ +we    ¶ +index ARCHETYPE ¶ +advice YEARBOOK  1¶·1s·1w
DENSITY breathe breathe breathe calm    calm    calm    compact compact compact instrument instrument instrument
GLYPHS  ●○○○○○○○○○○○ → ●●●●●●○○○○○○ → ●●●●●●●●●●●●
```

**Four acts, three months each:**

1. **Arrival (M1–M3):** the system starts listening. The UI is quiet and the AI mostly asks.
2. **Self-knowledge (M4–M6):** the system reflects back. The UI gains mirrors and the person gets a half-year portrait.
3. **Integration (M7–M9):** the person in context: community, indexes, archetype.
4. **Authorship (M10–M12):** the AI acts proactively and the person becomes the author. LOT® AI is complete.

---

## 4. Memory compression ladder (the spine)

This is the main deliverable: **memory gets tangibly richer every month, then compresses at the end**.

```
           EXPANSION (the story grows)                      COMPRESSION (the story distils)
M1  ─  one sentence                                         M12 ─ 12 chapters → 1 paragraph
M2  ─  two sentences                                              1 paragraph → 1 sentence
M3  ─  first full paragraph                                       1 sentence  → 1 word
M4  ─  paragraph + your own words quoted back
M5  ─  paragraph + body/self-care layer
M6  ─  HALF-YEAR PORTRAIT (6 chapters → 1 paragraph)  ◀── first taste of compression
M7  ─  paragraph + "we" (cohort context)
M8  ─  paragraph + indexes (numbers that mean something)
M9  ─  ARCHETYPE NAMED (the story gets a title)
M10 ─  paragraph + forward advice (the AI starts guiding)
M11 ─  YEARBOOK DRAFT (11 chapters shown as a contents page)
M12 ─  THE YEAR STORY (one paragraph) · THE LINE (one sentence) · THE WORD (one word)
```

### 4.1 Compression chain (engine rule)

Each new chapter is generated from:
`month-scoped logs (J+L+C+S)` + `all prior chapter insights` + `previous month's affirmation`.

The previous chapters go in **as compressed text, not raw logs**, so the chain stays cheap and each chapter builds on the last. This applies the README Memory Engine promise ("each question builds on the last") to monthly stories.

### 4.2 Chapter object

```ts
interface UsershipChapter {
  month: number                 // 1..12
  period: { start: string; end: string }   // anniversary-bounded, ISO
  deposits: { j: number; l: number; c: number; s: number; activeDays: number }
  seal: 'trace' | 'steady' | 'full' | 'radiant'
  title: string                 // e.g. "Signal", or AI-titled from M9 on
  insight: string               // the compressed paragraph (length per ladder)
  quote?: string                // M4+: one line from the person's own journal
  affirmation: string           // one sentence, present tense, second person
  badgeId: string               // usership_m01_signal …
  generatedAt: string
}

interface UsershipEvolution {
  since: string                 // usershipSince (NEW — tag-added date)
  monthsUnlocked: number        // 0..12 (tenure)
  chapters: UsershipChapter[]
  halfYearPortrait?: string     // M6
  archetype?: { name: string; description: string; lockedAt: string }  // M9
  yearStory?: { paragraph: string; line: string; word: string }        // M12
}
```

Stored in `user.metadata.usership`. **Never overwrite** a chapter: chapters are append-only history.

---

## 5. Month-by-month specification

Each month lists: **unlocks** (UI), **memory delivery**, **affirmation**, **badge**, **Machiavelli field** (which part of the demo end-state appears) and a **mockup** in LOT Block style (`Label:` content, monospace, no emojis, periods over symbols).

The sample copy is written for a fictional person, "A.", to show tone.

---

### DAY 1 — BAREBONE (Month 0)

The person just paid. The OS should feel **clean, quiet and promising**, a room with good bones and almost no furniture.

**Visible:** Name · Week/date/city · Time · Sky/Temperature · Memory (question) · Mood check-in · Self-care · Log link · **Usership widget (new)**.
**Hidden until earned:** everything else currently in the pro layout.

```
A. Marlowe
Week 51; December 19, Saturday, Lisbon

Usership:          Day 1.
Months unlocked:   ○○○○○○○○○○○○  0/12
                   The system is beginning to listen.

Memory:            What does a good morning start with for you?
                   [ Water ]  [ Coffee ]  [ Silence ]  [ Movement ]

Mood:              How are you arriving today?
Self-care:         Drink a glass of water slowly.   [ Done ]  [ Skip ]
```

- **Memory delivery:** none yet. The system only asks.
- **Affirmation (on first check-in):** "You started. That is the whole of Day 1."
- **Badge:** `usership_d01_threshold` `◌` *Threshold*
- **Machiavelli field:** `tags: ['Usership']`

---

### MONTH 1 — SIGNAL `●○○○○○○○○○○○`

*The system has heard you.*

**Unlocks**
- `Months unlocked` widget fills its first glyph (reveal animation: 1400ms fade, the house standard).
- **Memory Insight** view: the Memory label cycles `Memory:` → `Chapter 1:`.
- Deposit counter (the first part of Machiavelli's `boardProfile.activity`): journal · thoughts · check-ins · self-care.
- Self-care streak line.

**Memory delivery: one sentence.**
```
Chapter 1:   Signal.
             You arrive most mornings before eight, and water comes before anything else.
             ── 6 journal · 14 thoughts · 11 check-ins · 17 self-care · Seal ●
```
- **Affirmation:** "You showed up for yourself 19 times this month. The system noticed every one."
- **Badge:** `usership_m01_signal` `·` *Signal*
- **Machiavelli field:** `activity.journalEntries`, `activity.memoriesCompiled`, `activity.activeDays`

---

### MONTH 2 — RHYTHM `●●○○○○○○○○○○`

*Patterns begin to repeat.*

**Unlocks**
- **Planner / Intentions** widget (`PlannerWidget`, `IntentionsWidget`).
- Mood label cycle adds `History:`.
- Circadian line: "Your mornings: early. Your evenings: reflective."

**Memory delivery: two sentences.**
```
Chapter 2:   Rhythm.
             Your week has a shape now: Mondays are heavy, Thursdays are light.
             You write most when it rains.
```
- **Affirmation:** "Rhythm is self-respect, repeated."
- **Badge:** `usership_m02_rhythm` `∘` *Rhythm*
- **Machiavelli field:** `streak` (visible), `emotionalPatterns[0]`

---

### MONTH 3 — PATTERN `●●●○○○○○○○○○` · *End of Act I*

*The system can see you. First full paragraph.*

**Unlocks**
- **Pattern Insights** widget (`PatternInsightsWidget`).
- **Self-awareness level** (the first index, out of 100).
- Archetype *provisional* (shown faint, `opacity-40`, labelled "forming").
- **Act I seal:** 3-chapter contents view.

**Memory delivery: first full paragraph.**
```
Chapter 3:   Pattern.
             Three months in, a portrait is forming. You protect your mornings,
             you move when you are anxious instead of sitting with it, and the
             entries you write after walking are the kindest ones. You skip
             self-care on travel days. You never skip water.

Archetype:   forming…  (The Cartographer?)
```
- **Affirmation:** "Three months. You are no longer trying a practice. You have one."
- **Badge:** `usership_m03_pattern` `○` *Pattern* + Act badge `usership_act1_arrival` `├─`
- **Machiavelli field:** `selfAwarenessLevel`, `archetype` (provisional)

---

### MONTH 4 — VOICE `●●●●○○○○○○○○`

*The system speaks in your words.*

**Unlocks**
- **Narrative** widget (`NarrativeWidget`).
- **Weekly Story-Report** (see `LOT-AI-PRODUCT-BRIEF.md` §Weekly Story-Report). Sundays, inside the Memory widget.
- Journal prompts that reference earlier entries ("In October you wrote about the sea. Is it still there?").

**Memory delivery: paragraph plus your own words quoted back.**
```
Chapter 4:   Voice.
             This month you wrote less about tasks and more about people.
             The word "enough" appeared nine times, and every time it meant
             relief, not resignation.
             ── "I don't need the whole day to be good. Just the first hour."
                (your journal, 11 March)
```
- **Affirmation:** "Your words are becoming your compass."
- **Badge:** `usership_m04_voice` `◌` *Voice*
- **Machiavelli field:** `emotionalPatterns` (full list)

---

### MONTH 5 — BODY `●●●●●○○○○○○○`

*Self-care becomes embodied.*

**Unlocks**
- **Energy Capacitor** (`EnergyCapacitor`), **Chakra Ergonomics** (`ChakraErgonomicsWidget`).
- **Recipe** personalization (`RecipeWidget`, fasting-aware).
- Self-care label cycle adds `Practice:`: an AI-authored routine built from what the person actually completes.

**Memory delivery: paragraph plus body layer.**
```
Chapter 5:   Body.
             Your energy peaks at 10 and again at 17. Sleep under seven hours
             costs you two days of lower mood, every time. The self-care you
             finish most is the slowest one: breathing, tea, stretching.
             Your body prefers ritual to intensity.
```
- **Affirmation:** "Caring for your body is caring for every future version of you."
- **Badge:** `usership_m05_body` `◐` *Body*
- **Machiavelli field:** `biofieldState` (energy · clarity · alignment)

---

### MONTH 6 — MIRROR `●●●●●●○○○○○○` · *End of Act II · HALF-YEAR*

*The first compression. The first public reflection.*

**Unlocks**
- **Half-Year Portrait**: 6 chapters compressed to 1 paragraph (first use of the compression ladder).
- **Public Memory Story** at `/u/<user>` (privacy toggle `showMemoryStory`, default off, prompted on).
- **Custom themes** and **Evolution (Citizen Index)** widget.
- Layout density moves from *breathe* to *calm*. The visual change is announced so the person notices it.

**Memory delivery: half-year portrait.**
```
Half-year:   Six chapters, compressed.
             You came in looking for calm and found rhythm instead, which turned
             out to be the same thing. Mornings became sacred, walking became
             your thinking, and writing became the place you are honest. You are
             gentler with yourself on Thursdays than on Mondays, and you are
             learning to bring Thursday into Monday.

             ·  ∘  ○  ◌  ◐  ●      6/12 · Seals: ● ● ○ ● ● ●
```
- **Affirmation:** "Half a year of choosing yourself. Look how far the quiet has carried you."
- **Badge:** `usership_m06_mirror` `●` *Mirror* + Act badge `usership_act2_selfknowledge` `╞═╡`
- **Machiavelli field:** `memoryStory` (public), `theme`

---

### MONTH 7 — COHORT `●●●●●●●○○○○○`

*You, in context.*

**Unlocks**
- **Cohort Connect** (`CohortConnectWidget`) with a behavioral cohort name.
- **Sync / community pulse**, **Chat Catalyst**.
- "Powering citizens" line (the free-tier users this Usership supports; Machiavelli `poweringCitizens`).

**Memory delivery: paragraph plus "we".**
```
Chapter 7:   Cohort.
             You belong to the Early Cartographers: people who map their days
             before living them. Like 212 others, you check in before seven.
             Unlike most of them, you journal at night, not in the morning.
             Your Usership powers 14 citizens on the free tier.
```
- **Affirmation:** "Your practice is private. Your presence is part of something larger."
- **Badge:** `usership_m07_cohort` `≈` *Cohort*
- **Machiavelli field:** `behavioralCohort`, `behavioralTraits`, `poweringCitizens`

---

### MONTH 8 — DEPTH `●●●●●●●●○○○○`

*Numbers that mean something.*

**Unlocks**
- **Correlated Indexes** (`CorrelatedIndexesWidget`): self-awareness · user score · person score · longevity · composite.
- **Quantum State**, **Signal Stream** widgets (QIE public face).
- Density: *compact*.

**Memory delivery: paragraph plus indexes.**
```
Chapter 8:   Depth.
             Self-awareness 71 (+18 since Chapter 3). Your longevity score rose
             in the same weeks your self-care completion did. The correlation
             is 0.74, and the system is fairly sure this is causal.

Indexes:     Self 71 · Person 68 · Longevity 77 · Composite 72 ▲
```
- **Affirmation:** "Depth isn't something you reach. It's something you keep choosing."
- **Badge:** `usership_m08_depth` `≋` *Depth*
- **Machiavelli field:** `correlatedIndexes` (all), `trend: 'ascending'`

---

### MONTH 9 — ARCHETYPE `●●●●●●●●●○○○` · *End of Act III*

*The story gets a title.*

**Unlocks**
- **Archetype locked and named** (no longer faint), with description, **core values (5)** and **pattern strength** bars.
- Psychological profile on the public profile (opt-in).
- **Archetype ceremony:** a full-width Block, once only, with a fade-in.

**Memory delivery: the archetype naming.**
```
Archetype:   The Cartographer.
             Maps the inner territory before crossing it. Combines patience
             with quiet courage. Trusts rhythm over inspiration.

Values:      clarity · ritual · tenderness · curiosity · restraint
Strength:    Morning ritual       ▮▮▮▮▮▮▮▮▮▯  212
             Reflective writing   ▮▮▮▮▮▮▮▯▯▯  148
             Embodied calm        ▮▮▮▮▮▮▯▯▯▯  131
```
- **Affirmation:** "You have a shape now. It was always yours. Nine months made it visible."
- **Badge:** `usership_m09_archetype` `◎` *Archetype* + Act badge `usership_act3_integration` `║·║`
- **Machiavelli field:** `archetype`, `archetypeDescription`, `coreValues`, `patternStrength`, `patternStrengthIndex`

---

### MONTH 10 — RESONANCE `●●●●●●●●●●○○`

*The AI begins to guide.*

**Unlocks**
- **Interventions** widget (`InterventionsWidget`): proactive, timed self-care (still "asks first", never pushes).
- **Self-care routine authored by LOT® AI** from 10 months of completions: a morning/evening protocol the person can accept with one tap.
- Density: *instrument*.

**Memory delivery: paragraph plus forward guidance.**
```
Chapter 10:  Resonance.
             The system now knows which care lands. When the barometer drops
             you write more and sleep less, so on those days it will offer tea
             and an early stop. You have accepted 82% of what it offered this
             month. It is learning to ask less and mean more.

Routine:     Morning — water · 4-7-8 breath · ten lines.   [ Adopt ]
```
- **Affirmation:** "You taught the system how to care for you. That is a skill most people never learn."
- **Badge:** `usership_m10_resonance` `◈` *Resonance*
- **Machiavelli field:** (inferred) high `correlationStrength`

---

### MONTH 11 — LEGACY `●●●●●●●●●●●○`

*The book is almost written.*

**Unlocks**
- **Yearbook draft**: a contents page of 11 chapter titles with seals. Each one opens its paragraph.
- **Legacy preview**: Weather Station and Wallet shown as locked silhouettes (`opacity-40`), as on Machiavelli.
- **Export** (Story API, `GET /api/story/:id`), so the person owns their record.

**Memory delivery: contents page.**
```
Yearbook:    Draft.
             I.   Signal ·      II.  Rhythm ●     III.  Pattern ●
             IV.  Voice ●       V.   Body ●       VI.   Mirror ◉
             VII. Cohort ○      VIII.Depth ●      IX.   Archetype ●
             X.   Resonance ●   XI.  Legacy …     XII.  —
             One chapter left. The system is already writing the ending.
```
- **Affirmation:** "Eleven chapters. Every one of them is proof you kept your word to yourself."
- **Badge:** `usership_m11_legacy` `✧` *Legacy*
- **Machiavelli field:** `weatherStation` and `wallet` (as preview), `boardProfile`

---

### MONTH 12 — LOT® AI `●●●●●●●●●●●●` · *End of Act IV · THE YEAR*

*Complete compression. The OS is fully evolved.*

**Unlocks**
- **The Year Story**: 12 chapters → **one paragraph** → **one sentence** → **one word**. The label cycles `Year:` → `Line:` → `Word:`.
- **Full LOT® AI layout**, equivalent to `/u/machiavelli`: archetype, indexes, pattern strength, cohort, memory story, board profile, Legacy invitation (Weather Station + Wallet, `tags: ['Usership', 'Legacy']`).
- **Year badge** shown permanently next to the name.
- Months widget becomes a **Year ring**: `Year 1 ●●●●●●●●●●●● · Year 2 begins.`

**Memory delivery: the year, compressed three times.**
```
Year:        One year, compressed.
             You arrived wanting calm and built a rhythm that holds you. You
             learned that your body keeps the score of your sleep, that walking
             is how you think, and that writing is how you forgive. You mapped
             yourself before you moved: a Cartographer, patient and quietly
             brave. The system began by asking what your morning starts with.
             It ends knowing the answer is you.

Line:        You learned to begin with yourself.

Word:        Ritual.
```
- **Affirmation:** "One year. Twelve chapters. One person, more themselves than when they started. Welcome to LOT® AI."
- **Badge:** `usership_y01_lot_ai` `◉` *LOT® AI*, plus `usership_y01_radiant` if ≥ 8 Full/Radiant seals.
- **Machiavelli field:** **all of it**, the evolved end-state.

---

## 6. New widgets (build list)

### 6.1 `UsershipWidget`: "Months unlocked: N/12"

Replaces/absorbs `MonthlyPulseWidget`. Always visible to Usership from Day 1.

Label cycle: `Usership:` → `Months:` → `Next:`

```
Usership:   Month 4 · Voice.
Months:     ●●●●○○○○○○○○  4/12   Seals: ● ● ○ ●
Next:       Body unlocks in 9 days. 3 journal entries will deepen it.
```

- `Next:` names the *next unlock* and **one gentle deposit nudge**, the most underfilled deposit, worded as an invitation and never as a debt.
- Glyph fill uses the seal glyphs (`·` `○` `●` `◉`), so the row is also a quality history.

### 6.2 `MonthlyMemoryWidget`: the chapter reveal

Appears on the **anniversary day** and stays until it is read (server flag, not localStorage, so it survives devices).

Sequence (house timings):
1. `Month 4:` label fades in, 1400ms.
2. Affirmation line, 1400ms.
3. Tap → chapter insight paragraph fades in.
4. Tap → badge glyph and seal.
5. Tap → dismiss phrase ("Onward." / "The system remembers.") and a 1400ms fade. The chapter then lives on in the Memory widget's `Chapter N:` view.

### 6.3 Memory widget: new label views

`Memory:` (question) → `Chapter N:` (latest insight) → `Story:` (all chapters, compact) → from M12, `Year:`.

### 6.4 Unlock toast

Reuse `EvolutionMilestoneToast` for each new widget:
`Unlocked: Planner. Month 2 · Rhythm.`

### 6.5 Public profile staging

`PublicProfile.tsx` shows Usership fields **only once their month is unlocked** (table in §5, "Machiavelli field"). Visitors to a Month 3 profile see a Month 3 person. Machiavelli is shown as the honorary Month 12+.

---

## 7. Badge set: "The Twelve" (Usership Codex)

16 new badges for Badge Codex v34 (843 → 859):

| ID | Glyph | Name | Trigger |
|---|---|---|---|
| `usership_d01_threshold` | `◌` | Threshold | Day 1 Usership |
| `usership_m01_signal` | `·` | Signal | Month 1 closed |
| `usership_m02_rhythm` | `∘` | Rhythm | Month 2 closed |
| `usership_m03_pattern` | `○` | Pattern | Month 3 closed |
| `usership_m04_voice` | `◌` | Voice | Month 4 closed |
| `usership_m05_body` | `◐` | Body | Month 5 closed |
| `usership_m06_mirror` | `●` | Mirror | Month 6 closed |
| `usership_m07_cohort` | `≈` | Cohort | Month 7 closed |
| `usership_m08_depth` | `≋` | Depth | Month 8 closed |
| `usership_m09_archetype` | `◎` | Archetype | Month 9 closed |
| `usership_m10_resonance` | `◈` | Resonance | Month 10 closed |
| `usership_m11_legacy` | `✧` | Legacy | Month 11 closed |
| `usership_y01_lot_ai` | `◉` | LOT® AI | Month 12 closed |
| `usership_act1_arrival` | `├─` | Arrival | Act I (M3) |
| `usership_act2_selfknowledge` | `╞═╡` | Self-Knowledge | Act II (M6) |
| `usership_act3_integration` | `║·║` | Integration | Act III (M9) |

Variants: a **Radiant** seal adds a `+` suffix (`●+`) to that month's badge. The Act glyphs reuse the Architecture lineage (`├─ → ╞═╡ → ║·║`) from `INTERFACE_EVOLUTION.md`, and the month glyphs move from the Water lineage (`∘ ≈ ≋`) to the full circle `◉`. The two badge lineages meet at Month 12.

Logged as `badge_unlock` events, as the codex does today.

---

## 8. Layout density by month (tangible visual change)

Today `$layoutDensity` changes with achievements. Proposal: **tenure sets the floor, achievements can push past it.**

| Months | Density | Feel | sectionGap / stackGap |
|---|---|---|---|
| 0–3 | breathe | Few widgets, lots of air, large type | gap-y-24 / gap-y-12 |
| 4–6 | calm | More widgets, same calm | gap-y-20 / gap-y-8 |
| 7–9 | compact | Instrument panel forming | gap-y-16 / gap-y-6 |
| 10–12 | instrument | Dense, precise, Machiavelli-like | gap-y-12 / gap-y-4 |

Each density shift is **announced** in the chapter reveal ("Your OS has condensed. You need less space to find yourself now.") so the change is noticed and felt, not just measured.

---

## 9. Engineering plan (build-ready)

| # | Task | Files | Notes |
|---|---|---|---|
| 1 | `usershipSince` | `user.metadata.usership.since`; set when Usership tag is added (admin + Stripe path) | Fallback to `joinedAt` for existing members. **Grandfather:** members whose Usership began > 12 months ago start at Month 12. Never remove widgets a current member already has. |
| 2 | Deposit counter | `src/server/utils/usership-evolution.ts` (new) | Count J/L/C/S + active days per anniversary window from `Log`. |
| 3 | Chapter generator | same file; reuse `generateMemoryStory()` with month-scoped logs + prior chapters | Length budget by month (ladder §4). Append-only. |
| 4 | Scheduled job | `scheduled-jobs.ts`: daily pass, fire on **anniversary** | Keep existing calendar email; add chapter link. |
| 5 | API | `GET /api/usership/evolution` · `POST /api/usership/chapter/:n/read` | Server-side read flag replaces localStorage. |
| 6 | Unlock map | `src/shared/constants/usership.ts` (new) | `MONTH_UNLOCKS: Record<number, WidgetKey[]>`. One source for `System.tsx` and `PublicProfile.tsx`. |
| 7 | Gate pro layout | `System.tsx` paid branch | Render by `monthsUnlocked`; Day 1 = barebone set. R&D keeps full layout (contributors). |
| 8 | Widgets | `UsershipWidget.tsx`, `MonthlyMemoryWidget.tsx`; extend `MemoryWidget` views | Retire `MonthlyPulseWidget` after migration. |
| 9 | Badges | Codex v34 "The Twelve" | +16. |
| 10 | Public staging | `public-api.ts` real-user branch | Filter psych/memory fields by month. |

**Guardrails**
- Self-care first: no streak-loss shaming, no red states, no "you missed" copy.
- Chapters are private by default (Product Brief: *context is private by default*).
- The AI never invents events: every chapter claim must trace to a log in its window. If a month has thin data, the chapter is short, and a short chapter is fine.
- Copy: no emojis, periods over symbols, sentence case, second person (Style Guide).

---

## 10. Acceptance: the "tangibility test"

Every month must pass all five:

1. **See:** at least one new widget or view appears.
2. **Read:** a new chapter insight, longer or sharper than last month's.
3. **Hear:** one affirmation addressed to the person.
4. **Own:** one new badge glyph in the Months row.
5. **Feel:** at least one visible change in the UI (density, theme, glyph ring, public profile field).

If a month fails one of these, it is not done.

---

*LOT® Founded 7 April 2016 · COSMO® Founded 1 July 2024*
*Made in the USA · brand.lot-systems.com*
*S-2: VADIK MARMELADOV*
