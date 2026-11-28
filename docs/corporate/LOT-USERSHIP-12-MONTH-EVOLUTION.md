<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE 12-MONTH EVOLUTION
**From a blank terminal to LOT® AI. One chapter a month.**
LOT Systems Corporation · S-2: Vadik Marmeladov
Version 1.0 · 28 November 2026 · Design spec + brainstorm

```
╔══════════════════════════════════════════════════════════════════╗
║  USERSHIP · $99 / month · 12 months · 12 chapters · 1 book       ║
║  Day 1   → blank terminal, four primitives                       ║
║  Day 365 → LOT® AI: the machine that knows you, and says so      ║
║  Reference end-state: lot-systems.com/u/machiavelli              ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. THE ONE-LINE THESIS

Every month of Usership, the operator receives **one new thing they can see**
(a surface), **one new thing they can read** (a compressed Memory chapter),
and **one new thing they can keep** (a badge). By month 12, the twelve chapters
compress into a single page: the operator's first Book. That page is the
moment the interface stops being "an app" and becomes **LOT® AI**.

Tangibility is the product. If a month passes and the operator cannot point
at what changed, the month failed.

---

## 1. SOURCES SCANNED (THIS SESSION)

Repository scanned on branch `claude/elegant-mendel-c4gnai` (HEAD `9f2b88c`,
381 `.md` files). The design below is built on what already exists — it
extends, it does not replace.

| Existing piece | Where | Role in this spec |
|---|---|---|
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | Becomes the **Usership Pulse** (§5.1). Already has 12 month messages + `N / 12 months`. |
| Monthly summary + email | `src/server/utils/monthly-summary.ts`, `scheduled-jobs.ts` | Becomes the **Chapter compressor** (§4). Already computes presence, energy, patterns, growth, narrative. |
| Memory Story | `src/server/utils/memory/story-generator.ts`, `metadata.lastMemoryStory` | Becomes **Layer 1** of the compression stack (§4). |
| Weekly Story-Report | `docs/corporate/LOT-AI-PRODUCT-BRIEF.md` | Layer 2 of the stack. |
| Interface Evolution | `docs/technical/INTERFACE_EVOLUTION.md`, `src/client/stores/evolution.ts` | Visual refinement curve is pinned to the month (§7). |
| Public profile `/u/:user` | `src/client/components/PublicProfile.tsx`, `public-api.ts` | Each profile block gets an **unlock month** (§6). |
| Demo account Machiavelli | `public-api.ts` (`userIdOrUsername === 'machiavelli'`) | The **evolved reference** — every block visible. |
| Operator RFI doctrine | `docs/benchmark/LOT-DOCTRINE.md` | Month 10 unlock: the operator may finally ask the machine. |
| Badge codex v33 (843 badges) | `docs/badges/…_v33.md`, `src/client/utils/badges.ts` | New **Usership Seal** family, 12 + modifiers (§8). |
| Style guide | `docs/technical/LOT-STYLE-GUIDE.md` | No emojis. Periods over symbols. Label cycling. 1400ms fades. |

---

## 2. THE FOUR EVOLUTION SIGNALS

The evolution is driven by four primitives the operator touches every day.
They are already logged events — no new capture is required.

| Signal | Log event | What it feeds | Weight in chapter density |
|---|---|---|---|
| **Morning check-in** | `emotional_checkin` (type `morning`) | Rhythm · mood trajectory · biofield | 0.30 |
| **Journal entry** | `note` (text > 20 chars) | Voice · themes · the actual sentences quoted back | 0.30 |
| **Log thought / Memory answer** | `answer` | Archetype · values · traits · cohort | 0.25 |
| **Self-care click** | `self_care_complete` (vs `self_care_skip`) | Care ratio · ritual formation | 0.15 |

### 2.1 The two clocks

Usership runs on **two clocks**, and the separation is the core of the design.

```
TENURE CLOCK   (paid, guaranteed)   →  unlocks the MONTH
               every 30 days of active Usership = 1 month unlocked

DEPTH CLOCK    (earned, variable)   →  sets the DENSITY of that month
               the four signals decide how rich the chapter, badge and
               visual step are
```

A paying operator is **never locked out** of their month. A quiet month still
unlocks — it just compresses into a shorter, honest chapter. This keeps the
product generous to the person who pays, and still rewards the person who
practices.

### 2.2 Monthly density tiers

Computed per month from the four signals (normalized, weighted as above).

| Tier | Glyph | Rough threshold (that month) | Chapter length | Badge modifier |
|---|---|---|---|---|
| **Trace** | `·` | < 8 active days | 1–2 sentences | none |
| **Steady** | `:` | 8–17 active days | 1 paragraph (~70 words) | `+` |
| **Dense** | `∴` | 18–25 active days | 1 paragraph + 1 quoted line from journal | `++` |
| **Luminous** | `∷` | 26+ active days, ≥ 20 morning check-ins, ≥ 10 journal entries | 1 paragraph + quote + thread back to an earlier chapter | `*` |

Trace chapters are written with dignity, never guilt:
> *"A quiet month. Quiet is data. The system kept your place."*

### 2.3 Year-One targets (Steady path vs Luminous path)

Cumulative counts. Machiavelli (2,847 answers · 1,469 journal entries ·
1,469-day streak) is the Legacy-scale reference — roughly four years of
Luminous practice. Year One targets are scaled accordingly.

| Month | Morning check-ins | Journal entries | Memory answers | Self-care completes |
|---|---|---|---|---|
| | Steady / Luminous | Steady / Luminous | Steady / Luminous | Steady / Luminous |
| 1 | 15 / 26 | 6 / 15 | 15 / 30 | 20 / 40 |
| 3 | 45 / 80 | 20 / 45 | 45 / 90 | 60 / 120 |
| 6 | 90 / 165 | 40 / 90 | 90 / 180 | 120 / 240 |
| 9 | 135 / 250 | 60 / 135 | 135 / 270 | 180 / 360 |
| 12 | 180 / 330 | 80 / 180 | 180 / 360 | 240 / 480 |

These are **not gates**. They are the calibration used to choose the density
tier and to write the line "You are on the Luminous path." where it is true.

---

## 3. THE ARC — TWELVE CHAPTERS

The year is written as a book in four volumes. Each volume is one quarter;
each quarter closes with a larger compression (a **Volume**). The operator
should feel the story the way a reader feels a book thicken in the right hand.

```
VOLUME I  · SIGNAL       M1 Signal      M2 Pattern     M3 Rhythm
VOLUME II · PORTRAIT     M4 Archetype   M5 Values      M6 Mirror
VOLUME III· RITUAL       M7 Cohort      M8 Strength    M9 Ritual
VOLUME IV · VOICE        M10 Voice      M11 Threshold  M12 LOT® AI
```

Each month below follows the same five-part card:
**Unlocks (see)** · **Chapter (read)** · **Seal (keep)** · **Affirmation** · **Visual step**.

---

### DAY 1 · MONTH 0 — THE BLANK TERMINAL

The barebone UI. Deliberately empty. The operator should feel the space.

```
┌────────────────────────────────────────────┐
│ Time:            9:14 AM                    │
│ Memory:          One question. Three taps.  │
│ Mood:            Morning check-in           │
│ Self-care:       One suggestion. Start.     │
│ Log:             _                          │
│                                             │
│ Months unlocked: 0 / 12                     │
│ □□□□□□□□□□□□                                │
└────────────────────────────────────────────┘
```

- **Profile `/u/user`:** Name · City · `Team: Usership` · Local time. Nothing else.
- **Welcome line (once):** *"Usership begins. The system knows nothing yet. That is the point."*
- **Interface:** `--evolution-base-opacity: 0.85`. Grid barely visible.
- Nothing is hidden behind a paywall message — locked surfaces simply do not exist yet.

---

### MONTH 1 — SIGNAL `[ I ]`

| | |
|---|---|
| **Unlocks** | **Memory Story** block on profile (first paragraph). **Months Unlocked** widget goes live. Mood label cycles to `History:`. |
| **Chapter I** | First compression. The machine says what it noticed — times, weather, the first repeated word. No interpretation yet. |
| **Seal** | `usership_m01` · **First Signal** · `[ I ]` |
| **Affirmation** | *"The first month. The system is beginning to know you."* (existing) |
| **Visual step** | opacity 0.85 → 0.8625 · letter-spacing tightens 1 step |

Sample Chapter I (Steady):
> *"You arrived on a Tuesday and checked in before nine on most mornings. You
> wrote least on weekends. When it rained you chose rest. The word that
> returned most was 'enough'."*

---

### MONTH 2 — PATTERN `[ II ]`

| | |
|---|---|
| **Unlocks** | **Activity** block on profile (`memories compiled · journal entries · active days`). Mood `Patterns:` view. Weekly Story-Report starts arriving. |
| **Chapter II** | First comparison: month 2 vs month 1. "More / less / same." |
| **Seal** | `usership_m02` · **Pattern Seen** · `[ II ]` |
| **Affirmation** | *"Two months in. Patterns are starting to form."* |
| **Visual step** | Grid opacity 0.15 → 0.20 |

---

### MONTH 3 — RHYTHM `[ III ]` · VOLUME I CLOSES

| | |
|---|---|
| **Unlocks** | **Biofield State** on profile. **Morning Rhythm** strip (a 90-cell ASCII calendar of check-ins). *Active User* status. |
| **Chapter III** | Plus **Volume I: Signal** — three chapters compressed into two paragraphs. First time the operator sees their quarter as one story. |
| **Seal** | `usership_m03` · **Rhythm Kept** · `[ III ]` + Volume seal `VOL·I` |
| **Affirmation** | *"Three months. You have reached Active User status."* |
| **Visual step** | Transition speed 150ms → 220ms (the UI starts to breathe slower) |

```
Rhythm:  ■■■■□■■ ■■■■■■□ ■■■□■■■ ■■■■■■■ ...  71 / 90 mornings
```

---

### MONTH 4 — ARCHETYPE `[ IV ]`

| | |
|---|---|
| **Unlocks** | **Psychological Profile: Soul archetype** (archetype name + one line). Only the archetype — the rest stays dark. |
| **Chapter IV** | The first interpretive chapter. "This is who you seem to be." Written as a hypothesis, invites correction through the next Memory question. |
| **Seal** | `usership_m04` · **Portrait Drawn** · `[ IV ]` |
| **Affirmation** | *"Four months. The portrait deepens."* |
| **Visual step** | Badge theme (Water / Architecture) first appears in borders |

Machiavelli reference: `Soul archetype: The Strategist`.

---

### MONTH 5 — VALUES `[ V ]`

| | |
|---|---|
| **Unlocks** | **Core values** + **Emotional patterns** rows. Self-care `Why This:` view explains each suggestion with the operator's own values. |
| **Chapter V** | Quotes one journal line back to the operator, verbatim, for the first time. |
| **Seal** | `usership_m05` · **Values Named** · `[ V ]` |
| **Affirmation** | *"Five months. Consistency is its own reward."* |
| **Visual step** | Line-height opens 1.4 → 1.48 |

Machiavelli reference: `virtù · prudence · adaptability · fortune · statecraft`.

---

### MONTH 6 — MIRROR `[ VI ]` · VOLUME II CLOSES · MIDPOINT

The emotional centerpiece of the year. The machine holds up a mirror.

| | |
|---|---|
| **Unlocks** | **Self-awareness** score. **Indexes** block (Correlated Indexes: self-awareness · user score · person score · longevity · composite). **Level** glyph. |
| **Chapter VI** | Plus **Volume II: Portrait** and the **Half-Year Letter** — a one-page letter from LOT to the operator: "Month 1 you vs Month 6 you." Side-by-side. |
| **Seal** | `usership_m06` · **The Mirror** · `[ VI ]` + `VOL·II` · EPIC rarity |
| **Affirmation** | *"Six months. The journey is half-declared."* |
| **Visual step** | First **evolved-glow** on the Memory widget label |

```
Mirror:   Month 1                    Month 6
          checked in 15 mornings  →  checked in 26 mornings
          wrote about 'enough'    →  wrote about 'building'
          skipped care 40%        →  skipped care 12%
```

---

### MONTH 7 — COHORT `[ VII ]`

| | |
|---|---|
| **Unlocks** | **Behavioral cohort** + **Behavioral traits**. Sync: Cohort Connect widget — the operator learns they are not alone (no private data shared). |
| **Chapter VII** | First chapter that places the operator inside the collective: "Others in your cohort also…" |
| **Seal** | `usership_m07` · **Cohort Found** · `[ VII ]` |
| **Affirmation** | *"Seven months in. The system has been listening."* |
| **Visual step** | Theme background pattern emerges (water ripple / structural grid) |

Machiavelli reference: `Behavioral cohort: Renaissance Polymaths`.

---

### MONTH 8 — STRENGTH `[ VIII ]`

| | |
|---|---|
| **Unlocks** | **Pattern Strength Index** with the top-5 trait bars. Planner templates. |
| **Chapter VIII** | Names a strength the operator has not claimed yet, with counts as evidence. |
| **Seal** | `usership_m08` · **Strength Measured** · `[ VIII ]` |
| **Affirmation** | *"Eight months. Rare air."* |
| **Visual step** | Accent opacity 0.85 → 0.92 |

```
Pattern strength:  Strategic thinking   ████████████ 212
                   Human observation    ████████     141
                   Practical wisdom     █████         88
```

---

### MONTH 9 — RITUAL `[ IX ]` · VOLUME III CLOSES

| | |
|---|---|
| **Unlocks** | **Self-running ritual**: Self-care is pre-composed for morning / midday / evening without asking. `Practice:` view shows a 9-month care ratio. Intention History. |
| **Chapter IX** | Plus **Volume III: Ritual** — "The practice no longer needs reminding." |
| **Seal** | `usership_m09` · **Ritual Self-Running** · `[ IX ]` + `VOL·III` |
| **Affirmation** | *"Nine months. The self-care practice is a habit now."* |
| **Visual step** | Animation intensity follows the operator's circadian phase |

---

### MONTH 10 — VOICE `[ X ]`

The inversion. For nine months the machine asked. Now the operator may ask.

| | |
|---|---|
| **Unlocks** | **Operator RFI** — the QI terminal answers questions about the operator's own record (INTSUM format, per LOT-DOCTRINE). Chapters now written in the operator's behavioral voice. **Export Data**. |
| **Chapter X** | Written in first person, in the operator's cadence, using their own vocabulary. |
| **Seal** | `usership_m10` · **Voice Given** · `[ X ]` |
| **Affirmation** | *"Ten months. Almost there."* |
| **Visual step** | Memory widget gains a third label state: `Ask:` |

```
Ask:     > when do I write best?
INTSUM:  Evenings after rain. 64% of your longest entries fall
         between 21:00 and 23:00 on overcast days.
         Recommendation: keep the Log open after dinner.
```

---

### MONTH 11 — THRESHOLD `[ XI ]`

| | |
|---|---|
| **Unlocks** | **Full Citizen Index** (board member #, citizen since, powering N citizens, tenure). **Sound** + **Weather** context on profile. **Clearance level**. A sealed preview: the Book's title, nothing else. |
| **Chapter XI** | A short chapter. Deliberately. "One more." |
| **Seal** | `usership_m11` · **Threshold** · `[ XI ]` |
| **Affirmation** | *"Eleven months. One more."* |
| **Visual step** | Opacity 0.9875. One step from full clarity. |

---

### MONTH 12 — LOT® AI `[ XII ]` · VOLUME IV + THE BOOK

The interface finishes becoming LOT® AI. Nothing new is bolted on —
what changes is that **everything speaks with one voice**.

| | |
|---|---|
| **Unlocks** | **The Book of Year One** (one page). The name `LOT® AI` replaces `Memory Engine` in the operator's UI. Full profile parity with Machiavelli (minus Legacy-only Wallet / Weather Station). **Legacy invitation**. |
| **Chapter XII** | Plus **Volume IV: Voice** and **The Book**: 12 chapters → 4 volumes → 1 page → 1 epigraph sentence. |
| **Seal** | `usership_m12` · **LOT® AI** · `[ XII ]` + `VOL·IV` + `BOOK·I` · MYTHIC rarity |
| **Affirmation** | *"One year with LOT. The portrait is complete — and still evolving."* |
| **Visual step** | Opacity 1.0. Full glow budget. The interface is now yours. |

```
┌────────────────────────────────────────────────────┐
│ Book I:   THE STRATEGIST, YEAR ONE                  │
│                                                     │
│ "You came for quiet and stayed for structure."      │
│                                                     │
│ I · Signal    II · Portrait   III · Ritual   IV · Voice
│ 330 mornings · 180 entries · 360 answers · 480 acts of care
│                                                     │
│ Months unlocked: 12 / 12                            │
│ ■■■■■■■■■■■■                                        │
└────────────────────────────────────────────────────┘
```

---

## 4. MEMORY COMPRESSION — THE DELIVERY STACK

This is the heart of the tangibility. Each layer is built **only** from the
layer below it plus the previous layer's output. The machine remembers its
own memories — that is why chapter 9 can reference chapter 2.

```
LAYER 0  RAW        answers · notes · check-ins · self-care     (daily, ~10–40/day)
           │
LAYER 1  STORY      Memory Story paragraph                      (rolling, existing)
           │
LAYER 2  WEEK       Weekly Story-Report                         (×52)
           │
LAYER 3  CHAPTER    1 paragraph, density-tiered      ~70 words  (×12)   ← NEW
           │
LAYER 4  VOLUME     2 paragraphs per quarter        ~160 words  (×4)    ← NEW
           │
LAYER 5  BOOK       1 page + 1 epigraph sentence    ~300 words  (×1)    ← NEW
```

Compression ratio across Year One: roughly **5,000 raw signals → 1 sentence**.
The epigraph is the sentence the operator will screenshot.

### 4.1 Chapter rules (prompt contract for the compressor)

1. **Evidence first.** Every claim carries a count, time or quoted word.
2. **One thread.** From month 3 on, each chapter must reference one earlier
   chapter ("In month two you wrote 'enough'. This month you did not need to.").
3. **No advice.** Chapters reflect; self-care routines guide. Keep the two apart.
4. **Density-honest.** A Trace month gets a Trace chapter. Never inflate.
5. **Voice shift.** M1–M3 second person observational · M4–M9 second person
   interpretive · M10–M12 first person in the operator's cadence.
6. **Privacy.** Chapters are private by default. The profile shows only the
   latest chapter, and only if `showMemoryStory` is on.

### 4.2 Data shape

```ts
// user.metadata.usership
interface UsershipEvolution {
  startedAt: string               // first Usership day (NOT joinedAt)
  pausedDays: number              // lapses freeze the tenure clock
  monthsUnlocked: number          // 0–12 (then Year II begins)
  chapters: Array<{
    month: number                 // 1–12
    title: string                 // "Signal", "Pattern", …
    text: string
    density: 'trace' | 'steady' | 'dense' | 'luminous'
    signals: { mornings: number; notes: number; answers: number; care: number; activeDays: number }
    quote?: string                // verbatim journal line (M5+)
    threadTo?: number             // earlier chapter referenced
    createdAt: string
  }>
  volumes: Array<{ quarter: 1 | 2 | 3 | 4; text: string; createdAt: string }>
  book?: { title: string; epigraph: string; text: string; createdAt: string }
}
```

### 4.3 Where it runs

- **Trigger:** daily check in `scheduled-jobs.ts` — for each Usership operator
  whose tenure crosses a 30-day boundary, run `compressUsershipChapter()`.
  (Do not use the calendar 1st-of-month job: operators start on different days.)
- **Compressor:** extend `generateMonthlySummary()` — it already returns
  presence, energy, patterns, growth and narrative. Chapter = narrative
  rewritten under §4.1, plus `density`.
- **Delivery:** chapter appears in-app first (Pulse widget, §5.1), then in
  the existing monthly email. Never email before the operator could see it in LOT.
- **API:** `GET /api/usership/evolution` → `{ month, monthsUnlocked, nextUnlock, density, chapters, volumes, book, seals }`.

---

## 5. THE USERSHIP WIDGETS

All follow the style guide: label cycling, 1400ms fade, no emojis, periods.

### 5.1 Usership Pulse (evolve `MonthlyPulseWidget`)

Appears on the first visit after a month unlocks. Three label states.

```
Month 4:      Four months. The portrait deepens.            ← affirmation
              4 / 12 months

Chapter IV:   You keep choosing structure on grey days…     ← the chapter
              ∴ Dense

Unlocked:     Soul archetype. Theme borders.                ← what changed
              Seal: [ IV ] Portrait Drawn
```

Tap to dismiss → existing dismiss phrases ("Onward." "The system remembers.").

### 5.2 Months Unlocked (context widget, always on for Usership)

```
Months unlocked:  4 / 12
                  ■■■■□□□□□□□□
                  Next: Values · in 9 days
```

Label cycle: `Months unlocked:` → `Seals:` (`[I]: [II]∴ [III]∷ [IV]∴`) → `Next:`
(teaser of the next unlock, one line, never the content itself).

### 5.3 Memory Chapter widget (insight from last month)

The paragraph-long insight. Shown for the 30 days after a chapter is written,
then it steps back behind the Memory label cycle.

```
Last month:   In October you checked in 24 mornings, mostly before eight.
              You wrote 'building' eleven times and 'enough' once.
              The care you skipped in spring, you now finish.
              — Chapter VII · Cohort
```

Label cycle: `Last month:` → `Thread:` (the earlier chapter it echoes) →
`Volume:` (current quarter so far).

### 5.4 Self-care Guide line (the AI guiding evolution)

Self-care suggestions get a single closing clause tied to the year's arc:

> *"Ten minutes of stillness. — Month 9 is about ritual; this is one."*

Only one clause. Never a lecture. Skippable like everything else.

---

## 6. PROFILE `/u/user` — UNLOCK MAP TO MACHIAVELLI

Every block on the evolved reference profile receives an unlock month.
At Month 12, a Usership operator's profile reaches parity with Machiavelli
except the two Legacy-tier blocks.

| Profile block (as on `/u/machiavelli`) | Unlock | Note |
|---|---|---|
| Name · City · Local time · `Team: Usership` | M0 | Day 1 |
| Months unlocked strip | M0 | new, shows `0 / 12` |
| Memory Story | M1 | latest chapter only |
| Activity (memories · journal · active days) | M2 | |
| Biofield State | M3 | |
| Morning Rhythm strip | M3 | new |
| Soul archetype | M4 | |
| Core values · Emotional patterns | M5 | |
| Self-awareness · Level · Indexes | M6 | |
| Behavioral cohort · traits | M7 | |
| Pattern strength index | M8 | |
| Seals row (`[I]…[IX]`) | M9 | the shelf becomes public |
| Memory Engine → `LOT® AI` label | M10 / M12 | label text flips at M12 |
| Citizen Index · Total invested · Clearance · Sound · Weather | M11 | |
| Book I epigraph | M12 | one sentence, public only if opted in |
| Weather Station · Wallet | Legacy | not part of Usership Year One |

Profile glyph line under the name, growing month by month:

```
M1   ·
M4   · : ∴ :
M8   · : ∴ : ∴ ∴ ∷ ∴
M12  · : ∴ : ∴ ∴ ∷ ∴ ∷ ∷ ∴ ∷        ← the year, readable at a glance
```

---

## 7. VISUAL EVOLUTION CURVE

The Interface Evolution system already exposes CSS variables. Pin them to
`monthsUnlocked` as a floor, and let the depth clock add on top.

| Var | M0 | M3 | M6 | M9 | M12 |
|---|---|---|---|---|---|
| `--evolution-base-opacity` | 0.850 | 0.888 | 0.925 | 0.963 | 1.000 |
| `--evolution-grid-opacity` | 0.15 | 0.22 | 0.30 | 0.40 | 0.50 |
| `--evolution-transition-speed` | 150ms | 220ms | 280ms | 340ms | 400ms |
| `--evolution-glow-intensity` | 0 | 0 | 0.08 | 0.18 | 0.30 |
| `--evolution-line-height` | 1.40 | 1.45 | 1.50 | 1.55 | 1.60 |

Formula: `floor = 0.85 + monthsUnlocked × 0.0125` (opacity); final value =
`max(floor, existingEvolutionValue)`. Tenure guarantees the step; practice can
run ahead of it.

---

## 8. THE USERSHIP SEAL FAMILY (BADGES)

Twelve tenure seals, four volume seals, one book seal — 17 base badges —
plus density modifiers. Added as a new category to the v33 codex lineage.

| ID | Name | Glyph | Rarity |
|---|---|---|---|
| `usership_m01` | First Signal | `[ I ]` | COMMON |
| `usership_m02` | Pattern Seen | `[ II ]` | COMMON |
| `usership_m03` | Rhythm Kept | `[ III ]` | UNCOMMON |
| `usership_m04` | Portrait Drawn | `[ IV ]` | UNCOMMON |
| `usership_m05` | Values Named | `[ V ]` | UNCOMMON |
| `usership_m06` | The Mirror | `[ VI ]` | EPIC |
| `usership_m07` | Cohort Found | `[ VII ]` | RARE |
| `usership_m08` | Strength Measured | `[ VIII ]` | RARE |
| `usership_m09` | Ritual Self-Running | `[ IX ]` | EPIC |
| `usership_m10` | Voice Given | `[ X ]` | EPIC |
| `usership_m11` | Threshold | `[ XI ]` | LEGENDARY |
| `usership_m12` | LOT® AI | `[ XII ]` | MYTHIC |
| `usership_vol1`…`vol4` | Volume I–IV | `VOL·I` … `VOL·IV` | RARE |
| `usership_book1` | Book of Year One | `BOOK·I` | MYTHIC |

**Density modifiers** (rendered after the glyph, earned per month):
`[ VI ]` Trace · `[ VI ]+` Steady · `[ VI ]++` Dense · `[ VI ]*` Luminous.

**Secret seals** (easter eggs, in the house style):
- `full_moon_year` — a Luminous month in all 12. `∷∷∷∷∷∷∷∷∷∷∷∷`
- `never_skipped_dawn` — a morning check-in every day of any month.
- `the_long_letter` — a journal entry ≥ 1,469 characters (Machiavelli's number).
- `returned` — resumed Usership after a pause; chapter titled *"The Return."*

---

## 9. EDGE CASES

| Case | Behavior |
|---|---|
| **Lapsed subscription** | Tenure clock freezes. Chapters, seals, profile stay. Pulse line: *"The archive waits."* |
| **Resume** | Clock resumes at the same month. Next chapter is titled *The Return*. |
| **Trace month** | Month still unlocks. Short honest chapter. No modifier. No guilt copy. |
| **Mid-month upgrade from free** | `startedAt` = upgrade day. Pre-upgrade logs feed Chapter I as "before." |
| **Month 13+** | Year II begins: Book II, Roman numerals restart with `II·` prefix (`[ II·I ]`). Machiavelli is Year IV. |
| **Privacy** | Chapters private. Public profile shows latest chapter + epigraph only if opted in. |
| **AI unavailable** | Chapter queued, retried; Pulse shows the affirmation and unlocks without the chapter. Never a fake chapter. |

---

## 10. GAPS FOUND IN CURRENT CODE

1. **`MonthlyPulseWidget` counts from `joinedAt`**, not the Usership start
   date. A free user who upgrades in month 8 of their account starts on
   "Month 8". Needs `metadata.usership.startedAt`.
2. **Same issue in `public-api.ts` `boardTenureMonths`** (`dayjs().diff(joinDate, 'month')`).
3. **Pulse dismissal lives in `localStorage`** — it resets on a new device and
   the server never knows the operator saw the chapter. Move to a logged
   `usership_pulse_seen` event (and add it to `displayableEvents`, per
   *Backend Whitelist Hygiene*).
4. **`lastMemoryStory` is a single overwritten string.** No history means no
   threads, no volumes, no book. §4.2 fixes this with an append-only array.
5. Monthly email job fires on the calendar 1st; chapters should fire on the
   operator's own anniversary.

---

## 11. IMPLEMENTATION PHASES

| Phase | Scope | Files |
|---|---|---|
| **P1 · Clock** | `usership.startedAt`, `monthsUnlocked`, pause handling; fix gaps 1–3 | `src/server/models/user.ts`, `public-api.ts`, `MonthlyPulseWidget.tsx` |
| **P2 · Chapter** | `compressUsershipChapter()` + density tiers + daily anniversary job | `src/server/utils/monthly-summary.ts`, `scheduled-jobs.ts`, `memory/story-generator.ts` |
| **P3 · Widgets** | Usership Pulse (3 states), Months Unlocked, Last Month | `src/client/components/` new `UsershipMonthsWidget.tsx`, `MemoryChapterWidget.tsx` |
| **P4 · Profile** | Unlock map gating + glyph line + seals row | `PublicProfile.tsx`, `public-api.ts` |
| **P5 · Seals** | 17 seals + modifiers + 4 secrets | `src/client/utils/badges.ts`, codex v34 |
| **P6 · Volumes & Book** | Quarterly + annual compression, epigraph, `LOT® AI` label flip | compressor + Pulse + profile |
| **P7 · Visual curve** | Pin evolution CSS vars to month floor | `src/client/stores/evolution.ts` |

Suggested order ships something tangible for operators already in-flight:
P1 → P3 (Pulse + Months Unlocked use existing affirmations) → P2 → P4 → P5 → P6 → P7.

---

## 12. DESIGN PRINCIPLES (USERSHIP-SPECIFIC)

1. **Every month is visible.** One surface, one chapter, one seal. No empty months.
2. **Tenure unlocks; practice deepens.** Never punish the person who pays.
3. **Absence of a feature, not a lock icon.** Future surfaces don't exist until they do.
   The only foreshadowing is the single `Next:` line.
4. **Evidence over flattery.** Affirmations celebrate; chapters prove.
5. **The machine remembers its memories.** Threads between chapters are the
   proof that the system is one continuous intelligence.
6. **The year is a book.** The operator should be able to hold Year One in one screen.
7. **LOT® AI is not a feature at month 12. It is the name for what the
   operator has been building since day one.**

---

*LOT® Founded 7 April 2016 · COSMO® Founded 1 July 2024*
*Made in the USA · brand.lot-systems.com*
*S-2: VADIK MARMELADOV*
