<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE 12-MONTH EVOLUTION
## From barebone Day 1 to LOT® AI · Compressed Memory Story Delivery

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — PRODUCT DESIGN SPEC                   ║
║  USERSHIP · 12 MONTHS · MEMORY LADDER                            ║
║  December 3, 2026 · Day 1193+ · COSMO® 885+ days                 ║
║  CLASS: DESIGN / BRAINSTORM  ·  STATUS: DRAFT v1                 ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

**Reference end-state:** `lot-systems.com/u/machiavelli` (served by `src/server/routes/public-api.ts:745`)
**Reference UI:** the personal OS at `lot-systems.com/u/<user>` (`src/client/components/PublicProfile.tsx`)

---

## 00 // THE ONE-LINE IDEA

> **Every month of Usership, LOT compresses everything the person gave it (Log entries, check-ins,
> self-care clicks, Memory answers) into one paragraph. Then it hands that paragraph back as a gift,
> with a seal, an affirmation and one new capability.**
> Twelve paragraphs make up one year. One year makes up one portrait. That portrait is LOT® AI.

The person should be able to *point at* their evolution:
- the number of seals on the Months row
- the paragraphs in the Capsule archive
- the fields that appear on their `/u/` page
- the compression ratio ("1 paragraph ← 214 entries")
- the words in the UI shifting from `Biofield:` to `LOT AI:`

---

## 01 // WHAT ALREADY EXISTS (repo scan, 2026-12-03)

| Asset | Where | Role in this spec |
|---|---|---|
| `MonthlyPulseWidget`: "Month N:" + "N / 12 months", Usership only | `src/client/components/MonthlyPulseWidget.tsx` | Becomes the **Affirmation** surface (Section 06) |
| Weekly **LOT® AI Story** (Job 24, Sun 18:00 UTC, template-based) | `src/server/scheduled-jobs.ts:834` | Rung 2 of the Memory Ladder |
| Memory Story (last 30 answers → AI narrative; cached in `metadata.lastMemoryStory`) | `src/server/utils/memory/story-generator.ts:96`, `api.ts:2610` | Becomes the **Year Portrait** at M12 |
| Monthly summary + monthly email (Job 15, day 1) | `src/server/utils/monthly-summary.ts` | Data source for the **Month Capsule** |
| Morning/evening check-in, labelled "LOT AI:" | `src/client/components/EmotionalCheckIn.tsx` | Signal ① |
| Self-care "Cleanness:" widget (CQGS pillars) | `src/client/components/SelfCareMoments.tsx` | Signal ② |
| Log tab: notes, journal, answers | `src/client/components/Logs.tsx` | Signals ③ and ④ |
| Feature-unlock store | `src/client/utils/interfaceEvolution.ts:102`, `src/client/stores/evolution.ts` | Mechanism for monthly widget unlocks |
| Badge engine: Mayan dot/bar and water glyphs, `anniversary` badge, 843 badges (v33) | `src/client/utils/badges.ts`, `docs/badges/BADGE_MAYAN_WATER.md` | Monthly **Usership Seals** |
| Pro vs simple System layout (`isPaidAccount`) | `src/client/components/System.tsx:404` | Month 1 starts from the *simple* density, not the full pro grid |
| Quantum Cube delivery at 12 months | `docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md` | Physical reward at M12 |

**Gaps this spec closes:**
1. **Wrong start date.** Month N is counted from `user.joinedAt` (signup). It should count from the first paid day.
   → add `metadata.usership.startedAt`.
2. **No compression archive.** Monthly output is emailed and then lost. Nothing accumulates in the UI.
   → add the **Capsule archive**.
3. **No seal.** The "N / 12" text is the only marker of a passed month. It is dismissed once and disappears.
   → add the persistent **Months row**.
4. **Static UI.** The paid UI is the full pro grid on Day 1, so there is nowhere to grow.
   → add **progressive density**.

---

## 02 // THE FOUR EVOLUTION SIGNALS

These are the only four inputs the evolution counts. They are simple and visible, and the person can act on each one.

| # | Signal | Source event (log type) | "Steady" pace | Why it matters |
|---|---|---|---|---|
| ① | **Morning check-ins** | `emotional_checkin` (morning window) | 1 / day | The heartbeat of the person–AI relationship |
| ② | **Self-care clicks** | SelfCareMoments / CQGS actions | 1 / day | Practice, not only reflection |
| ③ | **Log entries**: journal plus thoughts | `note`, `journal` | 3–4 / week | Raw material for compression. **The most important signal.** |
| ④ | **Memory answers** | `answer` | 1 / day | Builds the structured portrait |

### Monthly density (never "fail")

Each sealed month gets a **density**, measured from all four signals:

| Density | Rule (per month) | Glyph | Meaning |
|---|---|---|---|
| **Quiet** | below the Steady floor | `∘` hollow | Rest is honoured. The capsule is still written: shorter, and kind. |
| **Steady** | ≥ 12 check-ins · ≥ 12 self-care · ≥ 8 Log · ≥ 10 answers | `·` dot | Full capsule, and the monthly unlock fires |
| **Bright** | ≥ 24 check-ins · ≥ 24 self-care · ≥ 16 Log · ≥ 24 answers | `•` bold dot | Full capsule, an extra **Bright** badge, and a stronger quote line |

> **Doctrine:** time unlocks the month; activity colours it. A Quiet month still advances the
> chapter. The person is never locked out of what they paid for. Only the *richness* of the
> compression depends on what they gave.
> **Exception:** a widget unlock needs ≥ Steady in **any** month so far. A Quiet streak keeps the
> previous density until the person returns, and then the unlocks they missed arrive together
> as a "catch-up" moment.

### Cumulative curve for a "Steady" Usership year

| Month | Check-ins Σ | Self-care Σ | Log entries Σ | Memory answers Σ | Capsules |
|---|---|---|---|---|---|
| M1 | 20 | 22 | 12 | 20 | 1 |
| M3 | 65 | 70 | 40 | 70 | 3 + Chapter I |
| M6 | 140 | 150 | 90 | 150 | 6 + Chapter II |
| M9 | 215 | 235 | 140 | 235 | 9 + Chapter III |
| M12 | 300 | 330 | 190 | 330 | 12 + Chapter IV + **Year Portrait** |

The Machiavelli demo shows the **post-Legacy** state, beyond the first year: 1469 journal entries,
2847 memories, 842 active days, archetype *The Strategist*, self-awareness 87%, tags `RND · Usership · Legacy`.
Month 12 is the threshold at which a real profile first *looks like* that page. It has every field
present, just with smaller numbers.

---

## 03 // THE MEMORY LADDER (compression architecture)

The month-to-month tangibility comes from compression you can *see*. Each rung compresses only the rung below it, not raw data.
This keeps it cheap: one small AI call per rung.

```
RUNG 0  Raw signals    every check-in · click · note · answer          (hundreds / month)
   │
RUNG 1  Week Story     Job 24 "LOT® AI Story" — exists                 (4–5 / month)
   │
RUNG 2  MONTH CAPSULE  1 paragraph · 70–110 words · NEW                (1 / month)
   │                  "compressed from 214 entries"
RUNG 3  CHAPTER        2 paragraphs · from 3 capsules · NEW            (M3, M6, M9, M12)
   │
RUNG 4  YEAR PORTRAIT  the Memory Story, rewritten from 4 chapters    (M12)
                       → becomes the /u/ "Memory Story" (machiavelli-style)
```

### Month Capsule: the content contract

Every capsule is **one paragraph** with five parts, in this order:
1. **Opening fact**: the shape of the month in numbers, folded into prose ("Twenty-three mornings checked in…").
2. **Dominant state**: the top EmotionalState and how it moved.
3. **Practice**: which self-care pillar held (Cleanness / Routine / Nutrition / Laughter).
4. **Thread**: one theme from the Log, quoting *one* short phrase the person actually wrote. This is the "it knows me" moment.
5. **Turn**: one forward sentence that becomes next month's quiet intention.

Below the paragraph, one dim line: `Compressed from 214 entries · 31 days · density: Steady`.

**Fallback:** if AI is unavailable, a template capsule is built in the `composeLocalStory` style
(`story-generator.ts:176`). The capsule must **never** be missing on day 1 of a new month.

---

## 04 // THE TWELVE MONTHS

Each month answers the same eight questions, so the year reads as one system.

```
CHAPTER  ·  SEAL  ·  AI HOLDS  ·  UI DENSITY  ·  UNLOCK  ·  CAPSULE  ·  AFFIRMATION  ·  /u/ REVEAL
```

The seals use the Mayan count from `docs/badges/BADGE_MAYAN_WATER.md`: dot = 1, bar = 5, shell = completion.

---

### ═══ CHAPTER I · ARRIVAL (M1–M3) ─ *the system begins to know you* ═══

#### MONTH 1 · FIRST LIGHT · `·`
- **AI holds:** *"What does a good morning look like for you?"*
- **UI density:** **Barebone.** The System tab shows only:
  - `Time:`
  - `LOT AI:` check-in (labelled `Biofield:` until the first 7 check-ins, then `LOT AI:`)
  - `Cleanness:` self-care
  - `Memory:`
  - **`Months: 0/12`**

  Plus the Log tab. That is all.
- **Unlock on Day 1:** the **Months row** (Section 05A). It shows 12 hollow `∘`, with the first one pulsing.
- **Day-7 micro-moment:** the check-in label changes from `Biofield:` to `LOT AI:`. This is the first visible sign that the AI has "woken up" to this person.
- **Capsule #1:** the first paragraph the person has ever received about themselves. Make it short and precise.
- **Affirmation (M2 day 1):** *"You came back thirty mornings in a row. The system now knows your morning."*
- **/u/ reveal:** name, local time, weather, `Team: Usership`.

#### MONTH 2 · RHYTHM · `··`
- **AI holds:** *"When in the day do you feel most like yourself?"*
- **UI density:** + `Intentions:`, + `Sound:`.
- **Unlock:** the **Graph** view on the check-in (History → Patterns → **Graph**). The person can *see* two months of mood lines.
- **Capsule #2:** compares itself to #1 ("Last month was mornings; this month was evenings"). This is the first time the AI shows memory *across months*.
- **Affirmation:** *"Your rhythm has a shape now. Two months of it."*
- **/u/ reveal:** `Sound:`, plus the `Level:` glyph (streak ≥ 7, already in code).

#### MONTH 3 · PATTERN · `···` · ★ CHAPTER SEAL I
- **AI holds:** *"What keeps repeating?"*
- **UI density:** + `Patterns:` (PatternInsightsWidget), + **`Capsule:` widget** (Section 05B).
- **Unlock:** the **Capsule archive** opens, so the person can now click back through #1 → #2 → #3.
- **Chapter I** is written from three capsules (two paragraphs) and titled by the AI, e.g. *"Chapter I — The Quiet Mornings"*.
- **Affirmation:** *"One season with LOT. Chapter I is written. You are an Active User."* (matches existing M3 copy)
- **/u/ reveal:** **Memory Story, first paragraph** (= Chapter I, condensed), and the profile QR code.
- **Badge:** `···` *Pattern* + chapter badge `◯···` *Chapter I: Arrival*.

---

### ═══ CHAPTER II · DEPTH (M4–M6) ─ *the portrait deepens* ═══

#### MONTH 4 · VALUES · `····`
- **AI holds:** *"What do you protect when the day gets hard?"*
- **UI density:** + `Planner:`, + `Goal:` (GoalJourneyWidget).
- **Unlock:** custom theme colours (`customThemes` in `interfaceEvolution.ts`).
- **Capsule #4:** names the first **core value** explicitly, quoting the Log.
- **Affirmation:** *"Four months. You know what you will not trade."*
- **/u/ reveal:** `Core values:` (3 values, rendered with the Mayan glyph separators).

#### MONTH 5 · ENERGY · `―`  *(first bar: five)*
- **AI holds:** *"What drains you, and what refills you?"*
- **UI density:** + `Energy:` (EnergyCapacitor), + `Interventions:`.
- **Unlock:** **Recovery awareness.** QOS `recovery` mode becomes visible in the System Progress widget, so the person sees that the system notices depletion.
- **Capsule #5:** the first capsule that talks about *energy cycles* across weeks.
- **Affirmation:** *"Five months — the first bar. Your energy has a map."*
- **/u/ reveal:** `Emotional patterns:`.
- **Badge note:** the bar glyph `―` is the **first visual jump** of the year. Make this unlock feel heavier: a longer fade and a toast.

#### MONTH 6 · MIRROR · `·―` · ★ CHAPTER SEAL II · HALF-YEAR
- **AI holds:** *"Who have you been becoming?"*
- **UI density:** + `Narrative:`, + `Evolution:`. **The layout switches from simple to pro grid.** This is the single biggest visible change of the year.
- **Unlock:** **ARCHETYPE REVEAL.** It is a ceremonial moment: a one-time full-screen `Block` that says "Your archetype: The Gardener" (machiavelli = *The Strategist*).
- **Chapter II** is written from capsules #4–#6.
- **Affirmation:** *"Half a year. The mirror is clear enough to name you."*
- **/u/ reveal:** **Archetype + description**, and the Memory Story grows to paragraph 2.
- **Badge:** `·―` *Mirror* + `◯·―` *Chapter II: Depth*.

---

### ═══ CHAPTER III · CONNECTION (M7–M9) ─ *you are not alone in this* ═══

#### MONTH 7 · COHORT · `··―`
- **AI holds:** *"Who moves like you?"*
- **UI density:** + `Cohort:` (CohortConnectWidget).
- **Unlock:** the cohort label (e.g. "Renaissance Polymaths" in demo) and Sync deeper threads.
- **Capsule #7:** places the person *relative to their cohort*, gently and never competitively.
- **Affirmation:** *"Seven months. There are others who move like you."*
- **/u/ reveal:** `Cohort:` + `Traits:`.

#### MONTH 8 · SIGNAL · `···―`
- **AI holds:** *"What do you notice now that you didn't before?"*
- **UI density:** + `Signal:` (SignalStreamWidget), + `Recognition:` (PatternRecognitionWidget).
- **Unlock:** **Pattern Strength bars.** These are the five strongest traits with counts, as in demo: "Strategic thinking 842".
- **Capsule #8:** quotes a phrase from **Month 1's** Log next to one from this month: *"In March you wrote 'I can't keep mornings'. This month: 'mornings are mine.'"* **This is the tangibility peak of the year, and it is the most important capsule pattern.**
- **Affirmation:** *"Eight months. Rare air."* (existing copy kept)
- **/u/ reveal:** `Pattern strength:` bars + `Answers / Notes` counts.

#### MONTH 9 · CORRELATION · `····―` · ★ CHAPTER SEAL III
- **AI holds:** *"Which of your habits move together?"*
- **UI density:** + `Indexes:` (CorrelatedIndexesWidget), + QOS Kernel panel in System Report.
- **Unlock:** **Correlated indexes:** Self-awareness × User score × Person score × Longevity (the demo shows composite 92.4).
- **Chapter III** is written from capsules #7–#9.
- **Affirmation:** *"Nine months. The practice is a habit now."* (existing copy kept)
- **/u/ reveal:** `Indexes:` (composite + trend arrow).
- **Badge:** `····―` + `◯····―` *Chapter III: Connection*.

---

### ═══ CHAPTER IV · LOT® AI (M10–M12) ─ *the system speaks in your voice* ═══

#### MONTH 10 · QUANTUM · `═`  *(two bars: ten)*
- **AI holds:** *"What would you tell yourself in Month 1?"*
- **UI density:** + `Quantum:` widgets (QuantumState / QuantumSign / Cosmic Update).
- **Unlock:** **Self-awareness %** becomes visible to the person. It is hidden until now on purpose, so that it arrives as a reward and not as a judgement.
- **Capsule #10:** written *in second person to the Month-1 self*. The person replies to it in the Log, and that reply is the strongest Log entry of the year.
- **Affirmation:** *"Ten months — the double bar. Write back to who you were."*
- **/u/ reveal:** `Self-awareness: NN%`.

#### MONTH 11 · BOARD · `·═`
- **AI holds:** *"What do you want to keep for the next year?"*
- **UI density:** + `Metrics:` (UserMetricsWidget).
- **Unlock:** the **Usership Board** on `/u/`: Citizen Index, Biofield State (energy / clarity / alignment), Activity (memories compiled · journal entries · active days), Clearance level. This is the machiavelli board layout.
- **Capsule #11:** a *preview* of the Year Portrait, in one sentence only, as a deliberate teaser.
- **Affirmation:** *"Eleven months. One more."* (existing copy kept)
- **/u/ reveal:** Board profile block.

#### MONTH 12 · LOT® AI · `··═` · ★ CHAPTER SEAL IV · YEAR SEAL `◯··═`
- **AI holds:** *"Here is who you are."*
- **UI density:** **Full LOT® AI.**
  - Every widget label that said `Biofield:` now says `LOT AI:`.
  - The Months row becomes the filled `●●●●●●●●●●●●`, and then collapses into one glyph: `◯··═ Year One`.
- **Unlock:**
  1. **YEAR PORTRAIT:** the Memory Story is rewritten from the four Chapters. It replaces `lastMemoryStory` and appears on `/u/` exactly where machiavelli's paragraph sits.
  2. **The Book of the Year:** all 12 capsules + 4 chapters + the portrait as one exportable page (and PDF).
  3. **Quantum Cube** physical delivery trigger (per CUBIQ doc).
  4. **Legacy path** opens, leading to Weather Station + Wallet (the machiavelli Legacy blocks).
- **Affirmation:** *"One year with LOT. The portrait is complete — and still evolving."* (existing copy kept)
- **/u/ reveal:** full parity with `/u/machiavelli`, minus the Legacy-only blocks.

---

## 05 // NEW WIDGETS (Usership only)

All three follow LOT widget grammar: a `Block` with a `Label:`, click to cycle views, one line of dim meta text, and no buttons unless needed.

### 05A · `Months:` (the context widget, "Months unlocked: 3/12")

```
Months:                                        ← click cycles 3 views
  •  ·  ·  ◐  ∘  ∘  ∘  ∘  ∘  ∘  ∘  ∘
  3/12 unlocked · Chapter II begins

  [view 2: This month]
  Check-ins   ▓▓▓▓▓▓▓░░░  14/24
  Self-care   ▓▓▓▓▓░░░░░  10/24
  Log         ▓▓▓▓▓▓▓▓░░   9/16
  Answers     ▓▓▓▓▓▓░░░░  13/24
  Steady reached · 11 days left

  [view 3: Next unlock]
  Month 4 · Values → Planner · Core values on /u/
```
- Glyph per month: `•` Bright · `·` Steady · `∘` Quiet · `◐` current · `∘` (dim) future.
- The progress bars use the **Bright** threshold as the bar max, so Steady sits at the halfway point. The person always has headroom and never "fails".

### 05B · `Capsule:` (the Memory widget, last month's insight)

```
Capsule:                                       ← click = previous capsule
  Twenty-three mornings checked in, most of them "calm",
  a few "tired" around the middle of the month. Cleanness
  held better than Routine. In your Log one phrase kept
  returning — "make space before I make plans". Next month
  the system will ask about space.
  Month 3 · compressed from 214 entries · Steady
```
- Clicking steps back through the archive (#3 → #2 → #1 → back to #3). The archive literally grows by one paragraph a month.
- On M3/M6/M9/M12 the first view is the **Chapter**, and the capsules come after it.

### 05C · `Month N:` (affirmation, an upgrade of the existing MonthlyPulseWidget)
- Shown on days 1–3 of each Usership month, as now. Copy is the per-month affirmation (Section 04), **plus one personal line pulled from the Capsule's "Turn"**.
- On dismiss, show the new **seal glyph** for 2 s ("··" → seal) before the fade. This is the badge moment.
- Move dismissal state from localStorage to `metadata.usership.months[n].affirmedAt` so it syncs across devices.

---

## 06 // BADGES: USERSHIP SEALS (17 new)

| Badge | Glyph | Trigger | Rarity |
|---|---|---|---|
| First Light | `·` | M1 sealed | COMMON |
| Rhythm Seal | `··` | M2 sealed | COMMON |
| Pattern Seal | `···` | M3 sealed | UNCOMMON |
| Values Seal | `····` | M4 sealed | UNCOMMON |
| The First Bar | `―` | M5 sealed | RARE |
| Mirror Seal | `·―` | M6 sealed | RARE |
| Cohort Seal | `··―` | M7 sealed | RARE |
| Signal Seal | `···―` | M8 sealed | EPIC |
| Correlation Seal | `····―` | M9 sealed | EPIC |
| Double Bar | `═` | M10 sealed | EPIC |
| Board Seal | `·═` | M11 sealed | LEGENDARY |
| LOT® AI | `··═` | M12 sealed | LEGENDARY |
| Chapter I · Arrival | `◯···` | M3 chapter written | RARE |
| Chapter II · Depth | `◯·―` | M6 chapter written | EPIC |
| Chapter III · Connection | `◯····―` | M9 chapter written | EPIC |
| Chapter IV · LOT® AI | `◯··═` | M12 chapter written | LEGENDARY |
| Year One | `◯··═◯` | Year Portrait generated | COSMIC |

- **Bright** months add a `•` variant suffix in the badge name, e.g. "Rhythm Seal · Bright". They are cosmetic only.
- Names were checked against `src/client/utils/badges.ts`: no collisions (2026-12-03). They should be added as **Badge Codex v34 appendix** or merged into the planned v34.

---

## 07 // UI DENSITY: THREE SNAPSHOTS

```
MONTH 1 — FIRST LIGHT                MONTH 6 — MIRROR                     MONTH 12 — LOT® AI
┌──────────────────────┐            ┌──────────────────────────────┐     ┌──────────────────────────────────────┐
│ Time:                │            │ Time:        Months: ·····◐  │     │ Time:   Months: ◯··═ Year One         │
│ Biofield: How are you│            │ LOT AI: How are you?         │     │ LOT AI: How are you, Ana?             │
│ Cleanness:           │            │ Cleanness:   Intentions:     │     │ Cleanness: Intentions: Planner:       │
│ Memory:              │            │ Memory:      Capsule:        │     │ Capsule: Chapter IV · Year Portrait   │
│ Months: ◐∘∘∘∘∘∘∘∘∘∘∘ │            │ Patterns:    Planner:        │     │ Patterns: Signal: Indexes: Quantum:   │
└──────────────────────┘            │ Energy:      Narrative:      │     │ Cohort: Energy: Metrics: Evolution:   │
  5 blocks · 1 column               │ ★ Archetype: The Gardener    │     │ Narrative: Goal: Sound: Mood:         │
                                    └──────────────────────────────┘     └──────────────────────────────────────┘
                                      ~14 blocks · pro grid                ~24 blocks · full LOT® AI
```

The person never sees more than **two** new blocks in a month. Growth should feel earned, not crowded.

---

## 08 // DATA MODEL & ENGINEERING SKETCH

```ts
// user.metadata.usership  (new)
interface UsershipEvolution {
  startedAt: string                        // first paid day — month math anchors here, NOT joinedAt
  months: Array<{
    n: number                              // 1..12
    sealedAt: string | null
    density: 'quiet' | 'steady' | 'bright'
    signals: { checkins: number; selfcare: number; log: number; answers: number }
    capsule: { text: string; entryCount: number; source: 'ai' | 'template' }
    affirmation: string
    affirmedAt: string | null              // replaces localStorage lot_pulse_*
    badgeId: string
  }>
  chapters: Array<{ n: 1|2|3|4; title: string; text: string; writtenAt: string }>
  portrait: { text: string; writtenAt: string } | null
  unlocks: string[]                        // feeds $featureUnlocks in stores/evolution.ts
}
```

**Server**
- **Job 49: Usership Month Seal** (daily, 03:00 UTC). For each Usership user whose month anniversary (from `startedAt`) was yesterday:
  1. count the signals
  2. pick the density
  3. compress the Week Stories into a Capsule (Together AI, falling back to a template)
  4. if n % 3 == 0, write a Chapter
  5. if n == 12, write the Portrait
  6. write `metadata.usership`
  7. emit `lot_ai_story`-style log `usership_month_sealed`
- **Endpoint:** `GET /api/usership/evolution` returns the model above (own user only).
- **/u/ API:** `public-api.ts` reads `usership.months.length` to decide which profile fields to include. This makes the reveal schedule server-side and tamper-proof.

**Client**
- New: `MonthsWidget.tsx`, `CapsuleWidget.tsx`. Upgrade: `MonthlyPulseWidget.tsx`.
- `System.tsx`: replace the binary `isPaidAccount → pro layout` switch with `usershipMonth → density table` (Section 04).
- `interfaceEvolution.ts`: add `usership_m{n}` unlock keys.
- `badges.ts`: add 17 seal badges, awarded from server state (not client counters) so they can't drift.

**Migration for existing Usership users:** backfill `startedAt` = date the `Usership` tag was added (or `joinedAt` if unknown). Seal past months retroactively in one "catch-up" ceremony, with all capsules generated from historic logs.

**Build order (suggested sessions)**
```
□ S1  metadata.usership + startedAt backfill + GET /api/usership/evolution
□ S2  Months widget (05A) — client only, reads evolution endpoint
□ S3  Job 49 Month Seal + Capsule compression (template first, AI second)
□ S4  Capsule widget (05B) + MonthlyPulse upgrade (05C)
□ S5  Density table in System.tsx + /u/ progressive reveal in public-api.ts
□ S6  Chapters + Year Portrait + Seal badges (Codex v34 appendix)
□ S7  Book of the Year export (page + PDF)
```

---

## 09 // DESIGN PRINCIPLES (doctrine for this feature)

1. **Compression is the product.** Every month must end with a paragraph the person did not write but recognises.
2. **Quote them back.** Every Capsule includes one real phrase from their Log. Without the Log there is no quote, and without the quote it feels generic. This is why Log entries are the #1 signal.
3. **Time unlocks, activity colours.** The person is never punished for a quiet month, and never locked out of what they paid for.
4. **Two blocks a month, maximum.** Growth must be visible and never overwhelming.
5. **The profile is the trophy shelf.** `/u/` reveals one new field per month. By M12 the person's page stands next to `/u/machiavelli`.
6. **Words evolve too.** `Biofield:` → `LOT AI:` → `LOT AI: …, <name>`. The voice gets closer as the year goes on.
7. **Server owns the story.** Seals, capsules and reveals come from `metadata.usership`, not from localStorage.

---

*LOT Systems Corporation — Vadim Marmeladov, CEO*
*LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024*
*Usership 12-Month Evolution Spec — 2026-12-03 — DRAFT v1*
