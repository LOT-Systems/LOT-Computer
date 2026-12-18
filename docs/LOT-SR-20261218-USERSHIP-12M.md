<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# SESSION REPORT — USERSHIP 12-MONTH EVOLUTION SYSTEM
## Date: 2026-12-18 · Branch: claude/elegant-mendel-uua67i
### Session Type: Product Design — Usership Year One · Memory Compression Story

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  USERSHIP · YEAR ONE · 12 LAYERS                                 ║
║  December 18, 2026 · Day 1208+                                   ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

> *Same paragraph. Deeper sediment.*
> The Memory paragraph stays the same length every month. What it holds gets denser.
> That is the evolution you can actually feel.

---

## 0. TABLE OF CONTENTS

```
 1. SESSION FRAMEWORK & REPOSITORY SCAN
 2. WHAT ALREADY EXISTS (BUILDING BLOCKS)
 3. GAPS FOUND IN SCAN
 4. DOCTRINE RECONCILIATION — CEREMONY, NOT CELEBRATION
 5. THE CORE MECHANIC — THE MONTHLY SEAL
 6. THE COMPRESSION LADDER — MEMORY STORY DELIVERY
 7. THE 12 LAYERS — MONTH-BY-MONTH
 8. SIGNAL TRAJECTORY — EXPECTED VOLUMES
 9. NEW USERSHIP WIDGETS — SPECIFICATIONS
10. PUBLIC PERSONAL OS (/u/user) — 12-MONTH SURFACE
11. MACHIAVELLI — THE MONTH-12 REFERENCE
12. DATA MODEL & ENGINE
13. COMPRESSION PROMPT CONTRACT
14. COSMO GATE CHECKLIST
15. IMPLEMENTATION PHASES & ACCEPTANCE
16. LEXICON ADDITIONS
17. OPEN QUESTIONS FOR S-2
```

---

## 1. SESSION FRAMEWORK & REPOSITORY SCAN

| Step | Directive | Status |
|------|-----------|--------|
| 1 | Scan the repository before the session | ✅ Branch `claude/elegant-mendel-uua67i`, tree clean, HEAD `9f2b88c` (Badge Codex v33) |
| 2 | Read the .MDs | ✅ Scanned 381 `.md` files. Read in depth: `README.md`, `docs/README.md`, `docs/wiki/LOT-WIKI-v87.md` (Doctrine Rev K, Opacity, Cockpit Rule, Density Tiers, Usership vocab), `docs/LOT-SR-20261117-CODEX-v33.md`, `docs/badges/BADGE_PROGRESSION_PREVIEW.md`. Grepped every Usership reference across docs and `src/`. |
| 3 | Push the session with a detailed .MD | ✅ This file |
| 4 | Focus: 12-month tangibility of compressed Memory story delivery | ✅ §5, §6, §7, §9 |

**Live demo note:** `https://lot-systems.com/u/machiavelli` couldn't be fetched from this session because the network policy blocks it (HTTP 403 from the proxy). The Machiavelli reference in §11 comes from the source of truth instead, the hardcoded demo payload in `src/server/routes/public-api.ts:747`. That payload is exactly what the live page renders.

---

## 2. WHAT ALREADY EXISTS (BUILDING BLOCKS)

The 12-month system doesn't need a new architecture. Most of the parts are already in the repo, and this plan connects them into one story.

| Asset | Location | Role in the 12-month system |
|-------|----------|------------------------------|
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | Already shows `Month N:` + one static line + `N / 12 months` to Usership users. **Becomes the Seal ceremony (§9.2).** |
| Layout density (5 levels) | `src/client/utils/interfaceEvolution.ts:57` · `$layoutDensity` | `breathable → comfortable → compact → dense → instrument`. Earned through engagement. **Becomes the visual spine of the year.** |
| Evolution state (7 dims) | `src/client/stores/evolution.ts` | Exploration · Consistency · Depth · Connection · Intimacy · Care · Courage. **Feeds seal grade + chapter context.** |
| Feature unlocks | `InterfaceEvolutionWidget.tsx` | advancedMemory, moodPatterns, intentionHistory, customThemes, badgeSelection, widgetArrange, exportData, narrativeReflection, patternInsights, privateSpaces… **Re-sequenced onto the 12 months (§7).** |
| `EvolutionMilestoneToast` | `src/client/components/` | Existing quiet milestone channel. **Used for unlock notices.** |
| Memory Engine (AI for Usership) | `src/server/utils/memory.ts:122` | Usership + AI engine → `'ai'` mode. **Writes Chapters, Volumes, the Year.** |
| `MemoryWidget`, `NarrativeWidget`, `JournalReflection` | components | Daily question + narrative layer. **Host the Chapter widget.** |
| Public profile `/u/:id` | `PublicProfile.tsx`, `public-api.ts` | memoryStory, psychologicalProfile, correlatedIndexes, boardProfile. **Gains the Seal row and Chapter shelf (§10).** |
| Badge Codex v33 | 843 badges, 8 rarity tiers | ASCII glyph language (`⋆·`, `◊·◊`, `✦·`). **Seals use the same glyph grammar.** |

---

## 3. GAPS FOUND IN SCAN

| # | Finding | Impact | Fix |
|---|---------|--------|-----|
| G1 | `MonthlyPulseWidget` counts months from `user.joinedAt`, not from the date Usership started. | A user who was free for 8 months and then subscribed lands on "Month 8" on day one of paid. | Add `usershipStartedAt`, falling back to `joinedAt`. |
| G2 | Pulse dismissal is stored in `localStorage` (`lot_pulse_{userId}`). | Breaks **Doctrine Clause 4** (cross-device state lives in the DB). Dismiss on the phone, and the laptop shows it again. | Store `acknowledgedAt` per chapter row (§12). |
| G3 | Pulse messages are 12 static strings, the same for every person. | Nothing in them is personal, so the month doesn't feel like *yours*. | Replace with an AI affirmation built from that month's signal (§13). |
| G4 | Month 3 line says "You have reached Active User status," but no such status exists elsewhere. | Inconsistent vocabulary. | Rename the arc to Layer III · PATTERN (§7). |
| G5 | Feature unlocks are driven only by evolution scores and have no time anchor. | There's no calendar promise like "next month, X opens," so anticipation is weak. | Gate unlocks on **tenure × signal** (§5). |
| G6 | `memoryStory` on the public profile is a single, user-written field. | There's no compressed AI history and no layers. | Add the Chapter → Volume → Year ladder (§6). |

---

## 4. DOCTRINE RECONCILIATION — CEREMONY, NOT CELEBRATION

The brief asks for monthly celebrations, affirmations and badges. Doctrine Rev K says:
- **Clause 6 (Ambient AI™):** "No congratulatory pop-ups. No progress celebrations."
- **Clause 9 (Long-term signal):** "Months and years, not days and weeks. No gamification. No streaks. No leaderboards."

These don't conflict. Clause 9 actually *asks for* a month-scale rhythm. The resolution is a design rule:

```
RULE U-1  CEREMONY, NOT CELEBRATION
          Once per month, one quiet rite. No confetti, no modal, no sound.
          A Block with a label, a paragraph and a glyph. Click to seal.
          The widget earns its departure (Clause 7: 3s + 1.4s fade).

RULE U-2  NO LOSS STATE
          Months never "fail" and nothing resets. A month with low signal
          stays OPEN (◌) until the minimum is met. The calendar can wait.
          No streaks. Missed days are never counted or shown.

RULE U-3  PRIVATE BY DEFAULT
          Seals and Chapters are the operator's own. Public display on
          /u/user is opt-in per item. No rankings, no comparison.

RULE U-4  THE AI SPEAKS ONCE A MONTH
          The Chapter is the only AI prose the operator gets unasked.
          Everywhere else the Cockpit Rule holds: gauges, not narration.
```

---

## 5. THE CORE MECHANIC — THE MONTHLY SEAL

A month of Usership becomes a **Seal** when two conditions are both true:

```
SEAL(month n) = TENURE(n) ∧ PRESENCE(n)

TENURE(n)    usershipStartedAt + n calendar months has elapsed
PRESENCE(n)  in that month's window, any 2 of the 4 signal minimums:
               ▸ Morning check-ins   ≥ 8
               ▸ Log entries         ≥ 6   (journal + thoughts)
               ▸ Self-care clicks    ≥ 10
               ▸ Memory answers      ≥ 8
```

The bar is deliberately low. A seal proves presence, not performance. If TENURE passes but PRESENCE doesn't, the month shows as **open** `◌` and seals the moment the minimum is reached. It never expires.

### Seal grade (private texture, not a score)

The grade is computed from that month's signal and only changes the glyph:

| Grade | Glyph | Condition | Meaning |
|-------|-------|-----------|---------|
| Open | `◌` | TENURE met, PRESENCE not yet | The month is waiting for you |
| Presence | `◇` | PRESENCE met | You were here |
| Steady | `◈` | 3 of 4 minimums met, plus check-ins on ≥ 14 distinct days | A rhythm formed |
| Dense | `◆` | All 4 minimums met, plus log entries ≥ 20 | The month was fully lived |

The seal row reads like an instrument, not a trophy case:

```
USERSHIP  ◆ ◈ ◆ ◇ ◈ ◆ ◆ ◌ · · · ·     8/12
          I II III IV V VI VII VIII
```

---

## 6. THE COMPRESSION LADDER — MEMORY STORY DELIVERY

This is the heart of the year. **Every delivery is one paragraph (90–110 words).** The paragraph never gets longer. What gets bigger is how much life it compresses.

```
LEVEL      CADENCE        INPUT                          OUTPUT
─────────  ─────────────  ─────────────────────────────  ─────────────────────
CHAPTER    every month    that month's raw signal        1 paragraph + 1 line
                          (log, check-ins, care, memory)   affirmation
VOLUME     M3, M6, M9     3 Chapters + quarter signals   1 paragraph
THE YEAR   M12            4 Volumes + 12 Chapters        1 paragraph
THE LINE   M12            The Year                       1 sentence (≤ 16 words)
```

**Compression ratio (CR)** is the visible gauge of depth. It's the number of signals folded into one paragraph:

```
M1   CHAPTER I        CR   ~95 signals → 1 ¶
M3   VOLUME I         CR  ~355 signals → 1 ¶
M6   VOLUME II        CR  ~850 signals → 1 ¶
M9   VOLUME III       CR ~1435 signals → 1 ¶
M12  THE YEAR         CR ~2085 signals → 1 ¶  → THE LINE
```

The operator sees it as a gauge, never as prose:
`MEM: CHAPTER VI · CR 168→1 · VOL II READY · 6/12`

### The shelf

Old deliveries are never overwritten. They pile up as a **shelf**: a vertical stack of Roman numerals you can open one at a time. The shelf is the tangible artifact of the year. It works like a book you didn't have to write, but did.

```
SHELF:  I · II · III ▣ · IV · V · VI ▣ · VII · VIII · IX ▣ · X · XI · XII ▣ ★
        ▣ = Volume bound at that point      ★ = The Year
```

---

## 7. THE 12 LAYERS — MONTH-BY-MONTH

The year has **four acts**, one per quarter. Each act ends by binding a Volume. Each month has a name, a UI state, a new unlock, a Memory delivery and a seal.

```
ACT I    ARRIVAL       M1–M3    The system learns your shape
ACT II   PRACTICE      M4–M6    Routines become yours
ACT III  DEPTH         M7–M9    Patterns become portrait
ACT IV   SIGNATURE     M10–M12  The portrait becomes the person
```

### Overview grid

| M | Layer | Density | Unlock (new on this month's seal) | Memory delivery | Glyph line |
|---|-------|---------|----------------------------------|-----------------|------------|
| 1 | **SIGNAL** | breathable | Barebone: name · date · Check-in · Self-care · Log · Memory question · `Months: 0/12` | Chapter I | `◇ · · · · · · · · · · ·` |
| 2 | **RHYTHM** | breathable | Mood Patterns · morning check-in time anchor | Chapter II | `◇ ◇ · · · · · · · · · ·` |
| 3 | **PATTERN** | comfortable | Pattern Insights · Intention History | Chapter III + **Volume I** | `◇ ◇ ◇ ▣` |
| 4 | **PORTRAIT** | comfortable | Archetype *draft* (shown at opacity-40) · core values with first badge marks `⋆·` | Chapter IV | |
| 5 | **PRACTICE** | compact | Personal self-care routines (AI-sequenced) · Planner templates | Chapter V | |
| 6 | **MERIDIAN** | compact | Narrative Reflection · Memory Story on `/u/` (opt-in) · Chapter shelf | Chapter VI + **Volume II** | `▣` |
| 7 | **DEPTH** | compact | Pattern Strength bars · behavioral cohort assigned | Chapter VII | |
| 8 | **CONVERGENCE** | dense | Correlated Indexes (self-awareness · user · person · longevity) | Chapter VIII | |
| 9 | **COHERENCE** | dense | Custom Themes · Widget Arrange · Badge Selection | Chapter IX + **Volume III** | `▣` |
| 10 | **SIGNATURE** | dense | Archetype *locked* (opacity-90) · emotional patterns · Export Data (the Archive) | Chapter X | |
| 11 | **THRESHOLD** | dense | The Year *draft*, private and annotatable · Private Spaces | Chapter XI | |
| 12 | **LAYER** | instrument | Full Personal OS surface (Machiavelli-class) · Year Seal ★ · Legacy gate preview | Chapter XII + **The Year** + **The Line** | `★` |

### Month detail

Every month follows the same five-part card so the logic stays readable.

---

#### ACT I · ARRIVAL

**M1 · SIGNAL — "The system begins to know you."**
- **UI:** The barebone paid UI. Header, date, Memory question, Check-in, Self-care, Log, and a single `Months: 0/12` line at opacity-40. Nothing else, and the space is intentional.
- **Guidance:** The AI asks only foundation questions (morning beverage, wake time, what calms you). Self-care suggestions are generic and few (3).
- **Unlock on seal:** `Months:` widget becomes clickable (label cycles to `Chapter:`).
- **Delivery:** *Chapter I*. The first paragraph the system has ever written about you, with two concrete details from your own answers.
- **Seal ceremony line (example):** "Thirty days. Tea before light, and a walk you rarely skip. The system has begun to listen."

**M2 · RHYTHM — "Patterns are starting to form."**
- **UI:** Check-in gains a time anchor ("You usually check in at 07:40"). Mood Patterns opens as a quiet sparkline.
- **Guidance:** Self-care suggestions now reference your Month-1 answers ("Since tea grounds you…").
- **Delivery:** *Chapter II*. It compares this month with Month 1, the first time the AI says *more* or *less*.
- **Badge texture:** The first `⋆·` marks appear next to core values that came up repeatedly.

**M3 · PATTERN — "The first volume is bound."**
- **UI:** Density moves to **comfortable**. Pattern Insights and Intention History open.
- **Guidance:** The first *named* pattern ("Low-energy Tuesdays respond to movement, not rest").
- **Delivery:** *Chapter III* plus **Volume I** (Arrival). This is the first moment the operator sees compression: three months, one paragraph. Shelf shows `I · II · III ▣`.
- **Seal:** Quarter seal glyph `▣` added after III.

#### ACT II · PRACTICE

**M4 · PORTRAIT — "The portrait deepens."**
- **UI:** The psychological profile appears as a *draft*. The archetype candidate shows at opacity-40 with the label `Draft:`. Core values with badge marks.
- **Guidance:** Routines start being *proposed*, not just suggested ("Morning: tea → 4 breaths → one line in Log").
- **Delivery:** *Chapter IV* names one strength and one tension, gently.

**M5 · PRACTICE — "Consistency is its own reward."**
- **UI:** Density moves to **compact**. AI-sequenced personal self-care routines (morning / midday / evening). Planner templates.
- **Guidance:** The AI shows which routine you actually kept versus the ones it proposed, and adapts without judging.
- **Delivery:** *Chapter V* is the first that describes a *routine you built*, not just a preference.

**M6 · MERIDIAN — "Half the year. The book has a spine."**
- **UI:** Narrative Reflection opens. The **Chapter shelf** becomes visible. The public `/u/user` can now display the Memory Story (opt-in, Volume-level only).
- **Guidance:** Mid-year reflection prompt: "What do you want the second half to hold?" The answer seeds Act III.
- **Delivery:** *Chapter VI* plus **Volume II** (Practice). The affirmation references something from Chapter I. This is the first long-arc callback.

#### ACT III · DEPTH

**M7 · DEPTH — "The system has been listening."**
- **UI:** Pattern Strength bars (the trait/count list, as on Machiavelli's profile). A behavioral cohort is assigned.
- **Guidance:** Questions get deeper and more seasonal ("Has your tea changed with the cold?").
- **Delivery:** *Chapter VII* is the first to cite counts in-line ("three hundred lines in your Log").

**M8 · CONVERGENCE — "Signals start agreeing with each other."**
- **UI:** Density moves to **dense**. Correlated Indexes open (self-awareness, user score, person score, longevity, composite, trend).
- **Guidance:** The AI connects domains: sleep ↔ mood ↔ self-care.
- **Delivery:** *Chapter VIII* names one correlation in plain words.

**M9 · COHERENCE — "The practice is a habit now."**
- **UI:** Custom Themes, Widget Arrange and Badge Selection. The operator now *shapes* the cockpit.
- **Delivery:** *Chapter IX* plus **Volume III** (Depth).

#### ACT IV · SIGNATURE

**M10 · SIGNATURE — "The portrait stops being a draft."**
- **UI:** Archetype locks (opacity-90, `Draft:` label removed). Emotional patterns. **Export Data** opens: the Archive belongs to you (Clause 10).
- **Delivery:** *Chapter X* opens with the archetype name for the first time.

**M11 · THRESHOLD — "One more."**
- **UI:** Private Spaces. **The Year draft** appears privately, and the operator can mark lines `keep` or `soften` before final compression. This is the only month the operator co-writes.
- **Delivery:** *Chapter XI* plus the Year draft.

**M12 · LAYER — "One year. The portrait is complete, and still evolving."**
- **UI:** Density moves to **instrument**. The full Personal OS surface, Machiavelli-class (§11).
- **Delivery:** *Chapter XII*, then **The Year** (one paragraph from 2,000+ signals), then **The Line** (one sentence). The Year can become the public `memoryStory`, opt-in.
- **Seal:** `★` Year Seal. The Legacy gate preview appears at opacity-40 (weather station, wallet, board tenure). It's a promise of Year Two, not a lock.

---

## 8. SIGNAL TRAJECTORY — EXPECTED VOLUMES

Median *engaged* Usership operator, cumulative. These figures are for calibration, not targets shown to the user.

| M | Log entries | Morning check-ins | Self-care clicks | Memory answers | Total signals | Density |
|---|-------------|-------------------|------------------|----------------|---------------|---------|
| 1 | 20 | 22 | 30 | 25 | 97 | breathable |
| 2 | 45 | 48 | 70 | 55 | 218 | breathable |
| 3 | 75 | 75 | 115 | 90 | 355 | comfortable |
| 4 | 105 | 105 | 165 | 130 | 505 | comfortable |
| 5 | 140 | 135 | 220 | 175 | 670 | compact |
| 6 | 180 | 165 | 280 | 225 | 850 | compact |
| 7 | 220 | 195 | 345 | 280 | 1040 | compact |
| 8 | 260 | 225 | 410 | 340 | 1235 | dense |
| 9 | 300 | 255 | 480 | 400 | 1435 | dense |
| 10 | 340 | 285 | 550 | 465 | 1640 | dense |
| 11 | 385 | 315 | 625 | 535 | 1860 | dense |
| 12 | 430 | 345 | 700 | 610 | 2085 | instrument |

**Log is the heaviest weight.** Journal entries and thoughts carry the most text, so they feed the Chapters most richly. The Chapter prompt weights Log ×3, Memory answers ×2, and check-ins and self-care ×1 (§13).

---

## 9. NEW USERSHIP WIDGETS — SPECIFICATIONS

All widgets follow existing patterns: a `Block` with a clickable label that cycles views, wrapped in `WidgetErrorBoundary`, the Opacity Hierarchy, and the Clause 7 fade.

### 9.1 `UsershipMonthsWidget` — "Months unlocked"

Always present for Usership users. Three views, cycled by clicking the label:

```
Months:   ■ ■ ■ □ □ □ □ □ □ □ □ □   3/12
          Layer III · PATTERN                       (opacity-60)
          Next: PORTRAIT in 11 days                 (opacity-40)

Seals:    ◆ ◈ ◇ ◌ · · · · · · · ·
          IV open · 2 of 4 minimums to seal          (opacity-40)

Next:     PORTRAIT — archetype draft, core value marks
          opens on IV seal                           (opacity-40)
```

- Shows countdown in **days**, never in streaks.
- The `Next:` view names the upcoming unlock to build anticipation (fixes G5).
- **Cockpit log line on render:** none. Only the seal event logs.

### 9.2 `MonthlyPulseWidget` v2 — the Seal ceremony

An upgrade of the existing widget. It appears once, when a month seals.

```
Month 3:
  Ninety days. Your mornings found a shape — tea, four breaths, one
  line before the day takes you. Tuesdays are heavier; you've learned
  to walk them off. The system has bound your first volume.
                                                          (opacity-90)
  ◇ ◇ ◇ ▣   3/12 · Volume I bound                         (opacity-30)
```

- Click → dismiss phrase (existing list: "Onward." / "Noted." / "The system remembers.") → 2s → fade 1.4s.
- Acknowledgement stored in the DB (`acknowledgedAt`) (fixes G2).
- Text = the AI affirmation for *this* operator (fixes G3). Fallback = the existing static line for that month.
- **Log entry (Cockpit Rule):**
  `SYS: SEAL III · PATTERN · ◆ · LOG 30 · CHK 27 · CARE 45 · MEM 35 · CR 137→1`

### 9.3 `MemoryChapterWidget` — "Chapter / Volume / Ratio"

Lives next to `MemoryWidget`. It shows last month's insight paragraph all month long, which is the persistent reminder that the system remembers.

```
Chapter V:    [90–110 word paragraph from last month]
Volume II:    [quarter paragraph, if bound]           (label cycle)
Ratio:        CR 165→1 · Shelf I–V · next Chapter in 9 days
```

- Click the paragraph → opens the Shelf (all prior Chapters, Roman numerals, newest first).
- Before M1 seals: `Chapter I: being written · 12 days` at opacity-40.

### 9.4 Unlock notice (reuses `EvolutionMilestoneToast`)

One line, no modal: `Unlocked · Pattern Insights · Layer III`. It fires once per unlock and is logged as `SYS: UNLOCK PATTERN-INSIGHTS · L3`.

### 9.5 Placement in `System.tsx` (Usership layout)

```
Header (name · week · date · city)
MonthlyPulseWidget v2        ← only on seal day
UsershipMonthsWidget         ← always (new)
RecipeWidget
… existing feed …
MemoryWidget
MemoryChapterWidget          ← from M1 seal (new)
```

---

## 10. PUBLIC PERSONAL OS (/u/user) — 12-MONTH SURFACE

The public profile grows with the year. Every section is opt-in through the existing `privacySettings`.

| From | Public section added |
|------|----------------------|
| M1 | Name · city · local time · weather · sound (existing) |
| M3 | Seal row `◇ ◇ ◇ ▣  3/12` (opt-in `showSeals`) |
| M4 | Core values with badge marks |
| M6 | Memory Story = latest **Volume** (opt-in `showMemoryStory`) |
| M7 | Archetype (draft label until M10) · behavioral cohort |
| M8 | Pattern Strength · Correlated Indexes |
| M10 | Locked archetype + description · emotional patterns |
| M12 | **The Line** as the profile epigraph · The Year as Memory Story · `★ Usership Year I` · board profile |

**Chapters are never public.** Only Volumes and the Year can be shared. Monthly detail stays private (RULE U-3).

---

## 11. MACHIAVELLI — THE MONTH-12 REFERENCE

Source: `src/server/routes/public-api.ts:747`. This is the target *surface*: the shape a profile has after 12 sealed months.

| Machiavelli field | Year-One equivalent | Unlocked at |
|-------------------|---------------------|-------------|
| `memoryStory` ("The art of governance is the art of understanding human nature…") | **The Year** paragraph | M12 |
| `archetype: 'The Strategist'` + description | Locked archetype | M10 |
| `coreValues: virtù, prudence, adaptability…` | Core values + badge marks | M4 |
| `emotionalPatterns` | Emotional patterns | M10 |
| `behavioralCohort: 'Renaissance Polymaths'` | Cohort assigned | M7 |
| `patternStrength` (5 traits with counts) | Pattern Strength bars | M7 |
| `correlatedIndexes` (composite 92.4, ascending) | Correlated Indexes | M8 |
| `boardProfile.activity` (memories · journal · active days) | Year Seal stats block | M12 |
| `weatherStation`, `wallet` | **Legacy** (Year Two+) | preview at M12 |

**On the numbers:** Machiavelli's counts (1469 journal entries, 2847 answers, streak 1469) are symbolic. 1469 is his birth year. They represent a Legacy-class account well past Year One. **Keep them as they are.** The demo shows the *ceiling*, and §8 gives the *realistic* Year-One volumes. The one demo change recommended is in §15 P4: add a `usership` block to the payload so the demo also shows the seal row and the shelf:

```ts
usership: {
  monthsSealed: 12,
  seals: ['◆','◆','◈','◆','◆','◆','◈','◆','◆','◆','◆','◆'],
  yearSeal: true,
  line: 'A prince who reads the weather and the soul alike is never surprised by either.',
  volumes: [/* 4 short paragraphs, Florentine voice */],
}
```

---

## 12. DATA MODEL & ENGINE

### User metadata
```
usershipStartedAt   timestamptz   set when the Usership tag is first applied
                                  (backfill: earliest tag date; fallback joinedAt)
```

### New table `usership_chapters`
```
id                uuid pk
userId            uuid fk → users
level             enum('chapter','volume','year','line')
index             int          -- 1..12 for chapter, 1..4 for volume, 1 for year
periodStart       timestamptz
periodEnd         timestamptz
signalCounts      jsonb        -- {log, checkin, selfcare, memory, activeDays}
sealGrade         enum('open','presence','steady','dense') null
text              text         -- the paragraph (or the line)
affirmation       text         -- 1 line, chapters only
compressionRatio  int          -- signals folded
userAnnotations   jsonb null   -- M11 keep/soften marks
compressedAt      timestamptz
acknowledgedAt    timestamptz null  -- replaces localStorage (G2)
UNIQUE(userId, level, index)
```

### Engine job (existing background scheduler)
```
JOB usership-seal-check   daily · 04:00 operator-local
  for each Usership operator:
    n = months since usershipStartedAt
    for each month k ≤ n without a sealed chapter:
      counts = signals in window k
      if PRESENCE(counts): compress CHAPTER k → write row → grade
    if k ∈ {3,6,9} and chapters k-2..k exist: compress VOLUME
    if k = 12: compress YEAR → LINE
  idempotent · server-side cooldown · bulkCreate (Doctrine 2)
```

### API
```
GET  /api/usership/state        → {month, seals[], next, unlocks[]}
GET  /api/usership/shelf        → chapters/volumes/year (own only)
POST /api/usership/ack/:id      → sets acknowledgedAt
POST /api/usership/annotate     → M11 Year-draft marks
```

---

## 13. COMPRESSION PROMPT CONTRACT

Used by the Memory Engine in `'ai'` mode. It defaults to the latest Claude model per repo convention.

```
ROLE      You are the LOT Memory Engine. You compress, you don't diagnose.
INPUT     Weighted signals for the window (Log ×3, Memory ×2,
          Check-in ×1, Self-care ×1) + previous level's paragraph(s).
OUTPUT    One paragraph, 90–110 words, second person, present tense.
          + one affirmation line, ≤ 18 words (chapters only).
MUST      ▸ Cite ≥ 2 concrete details in the operator's own words.
          ▸ Name one thing that grew compared with the previous period.
          ▸ End with a forward line, not a command.
          ▸ Volumes/Year: reference at least one detail from the oldest
            input so the long arc is visible.
NEVER     ▸ Medical or psychological diagnosis.
          ▸ Shame, deficit language, missed-day counts, streaks.
          ▸ Comparison with other operators.
          ▸ Exclamation marks or emoji.
VOICE     Calm, exact, a little literary. The LOT register:
          "The system has been listening."
```

---

## 14. COSMO GATE CHECKLIST

| Check | Status in design |
|-------|------------------|
| No loss state, no streaks, no reset | ✅ RULE U-2 · open months never expire |
| No comparison or leaderboard | ✅ RULE U-3 |
| AI never diagnoses | ✅ §13 NEVER list |
| The operator owns the archive | ✅ Export at M10 · never auto-deleted (Clause 10) |
| Public surfaces are opt-in per item | ✅ §10 |
| Quiet ceremony, no modal or sound | ✅ RULE U-1 · Clause 6/7 |
| Would Kuzya approve? | ✅ It's a book written about you, kindly, once a month |

---

## 15. IMPLEMENTATION PHASES & ACCEPTANCE

| Phase | Scope | Acceptance |
|-------|-------|------------|
| **P1 · Foundation** | `usershipStartedAt` + backfill · fix G1 in `MonthlyPulseWidget` · `usership_chapters` migration · `/api/usership/state` | A user who goes paid after 8 free months sees `Month 0/12` on day 1 |
| **P2 · Seal & Months** | Seal job (PRESENCE + grade, no AI yet) · `UsershipMonthsWidget` · DB acknowledgement (G2) | Dismiss on phone → doesn't reappear on desktop. Low-signal month shows `◌`, then seals when the minimum is met. |
| **P3 · Compression** | Chapter / Volume / Year / Line via Memory Engine · `MemoryChapterWidget` · Pulse v2 affirmation (G3) | Chapter is 90–110 words and cites ≥ 2 operator phrases. Volume cites the oldest chapter. |
| **P4 · Surface** | Re-sequence feature unlocks onto the 12 months (§7) · `/u/` seal row + Volume/Year · Machiavelli `usership` block · M11 annotate | The Machiavelli page shows `★ 12/12` and the shelf. Unlock order matches §7. |

Green Gate (Clause 3): `tsc` + build before every push of P1–P4 code.

---

## 16. LEXICON ADDITIONS

```
SEAL            A sealed Usership month. Tenure ∧ Presence. Glyphs ◌ ◇ ◈ ◆.
LAYER           One of the 12 named months of Usership Year One.
CHAPTER         Monthly compressed Memory paragraph (90–110 words).
VOLUME          Quarterly compression of 3 Chapters. Bound at M3/M6/M9.
THE YEAR        Final compression of Year One. Becomes Memory Story.
THE LINE        One-sentence distillation of The Year. Profile epigraph.
SHELF           The stack of all Chapters and Volumes. Never overwritten.
CR              Compression Ratio — signals folded into one paragraph.
PRESENCE        Minimum monthly signal to seal (any 2 of 4 minimums).
OPEN MONTH      Tenure met, Presence not yet. No penalty. ◌.
YEAR SEAL       ★ — 12 sealed months.
```

---

## 17. OPEN QUESTIONS FOR S-2

1. **Seal threshold.** Are "any 2 of 4" minimums (8 check-ins / 6 log entries / 10 self-care / 8 memory answers) the right floor, or should the floor be Log-only (≥ 6)?
2. **Year Two.** Should Year Two restart the same 12 layers with new names (Legacy Act), or move to quarterly-only Volumes?
3. **Public Line.** Should The Line become the default `/u/` epigraph at M12, or stay opt-in like the rest?
4. **Pre-Usership history.** For operators who were free before going paid, should their free-period signal seed Chapter I, or does the book start on paid day 1?
5. **Machiavelli payload.** Do you approve adding the `usership` block (§11) to the demo?

---

```
END OF REPORT · LOT-SR-20261218-USERSHIP-12M
Design only · no runtime code changed this session · Green Gate N/A
S-2 // VADIK MARMELADOV
```
