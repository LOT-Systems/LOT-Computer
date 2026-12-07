<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE TWELVE-MONTH ARC
## From Day 1 (blank interface) to LOT® AI (Month 12)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — PRODUCT SPEC                         ║
║  USERSHIP 12-MONTH ARC · v1.0 · THE TWELVE SEALS                ║
║  December 7, 2026 · Day 1197+ · COSMO® 889+ days                ║
║  S-2: VADIK MARMELADOV                                          ║
╚══════════════════════════════════════════════════════════════════╝
```

> Usership is not a premium plan. It is operator status.
> The arc adds one thing to that rule: **every month, the operator can see what changed and what was earned.**

---

## 00 // THE ONE-SENTENCE MODEL

Each Usership month **seals** into one compressed Memory chapter, one badge, one affirmation and one visible change to the interface. Twelve sealed months produce the **Year Story**, and the interface becomes **LOT® AI**. The reference end-state is the demo account at `lot-systems.com/u/machiavelli`.

```
DAY 1                                                          MONTH 12
blank · breathable · 1 question       →      instrument · LOT® AI · Year Story
○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○  0/12                 ● ● ● ● ● ● ● ● ● ● ● ●  12/12
```

---

## 01 // DESIGN PRINCIPLES

| # | Principle | What it means in the UI |
|---|---|---|
| P1 | **Tangible monthly delta** | Every sealed month changes at least one visible thing: a widget, a view, a density step or a profile field. The operator should be able to point at it. |
| P2 | **Compression made visible** | The Memory chapter gets *shorter and denser* as the data grows. Month 1 is three sentences about a stranger. Month 12 is one paragraph about a person. Shorter text means the system knows more. |
| P3 | **Earned, not purchased** | Paying opens the arc. Showing up seals it. A month can pass on the calendar without being sealed. That month stays open and is never punished. |
| P4 | **Celebrate, never nag** | Affirmations come once, on the seal. No unprompted notifications (LOT® AI principle). One question at a time. |
| P5 | **Military Purity** | No emoji. Periods. 90/60/40 opacity. Click-to-dismiss. 3s visible + 1.4s fade. Button groups of 2–3 verbs. |
| P6 | **Story over stats** | Counts are shown as supporting evidence. The headline is always the chapter paragraph. |
| P7 | **Machiavelli is the target** | Every profile field shown on `/u/machiavelli` should have a month in which it first appears for a real operator. |

---

## 02 // THE FOUR SIGNAL STREAMS (WHAT EVOLVES THE OPERATOR)

The arc is driven by four existing streams. They are also the evolution signals named in the brief.

| Stream | Source (existing) | Log event | Monthly quota |
|---|---|---|---|
| **JOURNAL** — entries and thoughts put into Log | `JournalReflection`, LOG notes | `note` | **6 entries** |
| **CHECK-IN** — regular morning check-ins | `EmotionalCheckIn` (morning window 06–12) | `emotional_checkin` | **12 check-ins** (≥8 morning) |
| **SELF-CARE** — self-care button clicks | `SelfCareMoments` (Breathe / Release / Ground / Observe / Connect) | `self_care` | **10 completions** |
| **MEMORY** — answers to Memory questions | `MemoryWidget` | `answer` | **20 answers** |

### Month Seal rule

```
SEAL(month) =  activeDays ≥ 12
           AND streamsAtQuota ≥ 2 of 4
           AND JOURNAL ≥ 3            (journal is always required — it is the story's raw text)
```

- **Sealed** `●`: the rule was met inside the 30-day Usership window.
- **Open** `◐`: the window passed without meeting the rule. The month can still be sealed later by meeting the same quota within any later 30-day span. The chapter is then written retroactively, marked `· late seal`. It is not hidden.
- **Ahead** `○`: the window has not started yet.
- Months seal **in order**. You cannot seal Month 5 while Month 4 is open. Activity in the current window counts toward the earliest open month first. This keeps the story continuous.

The window is anchored to **`usershipStartedAt`**, not `joinedAt` (see §09, fix F1).

---

## 03 // THE ARC AT A GLANCE — FOUR ACTS, TWELVE SEALS

| Act | Months | Name | Theme | Layout density (existing `getLayoutDensity`) | Memory compression unit |
|---|---|---|---|---|---|
| **I** | 1–3 | **SIGNAL** | The system learns the operator exists | breathable → comfortable | Chapter: 3 sentences, ≤ 90 words |
| **II** | 4–6 | **PATTERN** | The system sees rhythms | comfortable → compact | Chapter: 1 paragraph, ≤ 80 words. **Volume I** at M3, **Volume II** at M6 |
| **III** | 7–9 | **PORTRAIT** | The system can describe the person | compact → dense | Chapter: ≤ 70 words. **Volume III** at M9 |
| **IV** | 10–12 | **LOT® AI** | The system speaks with the person | dense → instrument | Chapter: ≤ 60 words. **Volume IV** + **Year Story** at M12 |

```
ACT I  SIGNAL     Ⅰ ── Ⅱ ── Ⅲ  ⟶  VOLUME I
ACT II PATTERN    Ⅳ ── Ⅴ ── Ⅵ  ⟶  VOLUME II   (half-year mirror)
ACT III PORTRAIT  Ⅶ ── Ⅷ ── Ⅸ  ⟶  VOLUME III
ACT IV LOT® AI    Ⅹ ── Ⅺ ── Ⅻ  ⟶  VOLUME IV  ⟶  YEAR STORY
```

---

## 04 // MONTH-BY-MONTH

Each month has the same eight fields, so design and engineering can treat each month as one card.

`SEAL NAME · GLYPH · UI DELTA · NEW WIDGET/VIEW · MEMORY DELIVERY · AFFIRMATION · BADGE · PROFILE FIELD UNLOCKED`

---

### DAY 1 — BAREBONE (pre-Month 1)

The operator has just started paying. The interface is almost empty on purpose.

```
┌──────────────────────────────────────┐
│ Time      9:14 AM                    │
│ Weather   12° Clear                  │
│                                      │
│ Memory:   What is your morning       │
│           beverage?                  │
│           [Tea] [Coffee] [Water]     │
│                                      │
│ Usership: Month 1 begins.            │
│           ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○    │
│           0 / 12                     │
└──────────────────────────────────────┘
```

- Visible: Time, Weather, Memory (AI questions on), Log, Check-In, Self-Care, **Usership Arc widget** (new, §05).
- Density: `breathable`. Opacity floor 0.85.
- Hidden until earned: archetype, cohort, Memory Story, QR, board profile, correlated indexes.
- First Memory reply (existing): "Thank you for starting your Memory story with LOT."
- Profile `/u/user`: name, city, local time, tags `Usership`. Nothing more.

---

### MONTH Ⅰ — SIGNAL `·`

| Field | Content |
|---|---|
| UI delta | Arc ring shows `● ○ ○ …`. Check-In gains the **History** view (last 30 days). |
| New widget/view | **Month Seal card** (upgrade of `MonthlyPulseWidget`). |
| Memory delivery | **Chapter Ⅰ** — 3 sentences, observational, third person. *"The operator begins the day with tea, slowly. Mornings are quiet; evenings are where the thinking happens. Breath is the self-care they return to."* |
| Affirmation | "The first month. The system is beginning to know you." *(existing line, kept)* |
| Badge | `usership_m01_signal` **Ⅰ** · COMMON — "First Seal." |
| Profile unlock | `citizenSince` (Usership start month). |

### MONTH Ⅱ — RHYTHM `∘`

| Field | Content |
|---|---|
| UI delta | Self-Care Moments shows the streak line. Planner (Intent / Today / How / Feeling) unlocks. |
| New widget/view | Check-In **Patterns** view (time-of-day mood). |
| Memory delivery | **Chapter Ⅱ** names one rhythm that holds across weeks. *"Tuesdays are heavy; by Thursday the energy returns."* |
| Affirmation | "Two months. A rhythm is forming. It is yours." |
| Badge | `usership_m02_rhythm` **Ⅱ** · COMMON |
| Profile unlock | `activity.activeDays` counter. |

### MONTH Ⅲ — FORM `○` · closes ACT I

| Field | Content |
|---|---|
| UI delta | Density → `comfortable`. **Assembly phase `forming`** reached. The **QR code** appears on `/u/user` (already gated on Usership + forming). |
| New widget/view | **Memory Story** widget opens (first full Story view). |
| Memory delivery | **Chapter Ⅲ** + **VOLUME I · SIGNAL** — three chapters compressed into one ≤ 90-word paragraph. The first time the operator reads themselves as a whole. |
| Affirmation | "Three months. Act One is sealed. You have a shape." |
| Badge | `usership_m03_form` **Ⅲ** · UNCOMMON + `usership_vol1_signal` **⟦Ⅰ⟧** · RARE |
| Profile unlock | `memoryStory` (Volume I text), QR code. |

---

### MONTH Ⅳ — PATTERN `◌`

| Field | Content |
|---|---|
| UI delta | Mood **Graph** view. Weekly Story-Report starts (existing `/api/story/latest`). |
| New widget/view | **Week in one line** at the head of Log every Monday. |
| Memory delivery | **Chapter Ⅳ** — the first chapter that cites a past chapter. *"Since Month Ⅰ, tea has become green tea, and reading has followed it."* |
| Affirmation | "Four months. The system now sees what repeats." |
| Badge | `usership_m04_pattern` **Ⅳ** · UNCOMMON |
| Profile unlock | `behavioralTraits` (top 3). |

### MONTH Ⅴ — SEASON `◍`

| Field | Content |
|---|---|
| UI delta | Memory questions become **seasonal** (README Month-2 example, generalised). Widget order adapts to time of day (`widgetArrange`). |
| New widget/view | **Season line** under Weather: *"Third cold month. You move less in this season."* |
| Memory delivery | **Chapter Ⅴ** compares this season with the start of the arc. |
| Affirmation | "Five months. You have now lived a season with the system." |
| Badge | `usership_m05_season` **Ⅴ** · UNCOMMON |
| Profile unlock | `emotionalPatterns`. |

### MONTH Ⅵ — MIRROR `◎` · closes ACT II · HALF YEAR

| Field | Content |
|---|---|
| UI delta | Density → `compact`. **Archetype revealed** with a description. Custom theme editor opens. |
| New widget/view | **Mirror widget** — Volume I next to Volume II, side by side. *Then / Now.* This is the most important tangibility moment of the year. |
| Memory delivery | **Chapter Ⅵ** + **VOLUME II · PATTERN** (≤ 80 words). |
| Affirmation | "Six months. Half the year is written. Read where you started." |
| Badge | `usership_m06_mirror` **Ⅵ** · RARE + `usership_vol2_pattern` **⟦Ⅱ⟧** · RARE |
| Profile unlock | `archetype`, `archetypeDescription`, `coreValues`. |

---

### MONTH Ⅶ — DEPTH `◉`

| Field | Content |
|---|---|
| UI delta | Memory depth level 3 (**Values**) questions. Journal shows a **sentiment band** (positive / neutral / challenging). |
| New widget/view | **Thread view** in Log: entries grouped by recurring theme. |
| Memory delivery | **Chapter Ⅶ** names a value, not a habit. *"Order matters to them more than comfort."* |
| Affirmation | "Seven months. The system has been listening below the surface." |
| Badge | `usership_m07_depth` **Ⅶ** · RARE |
| Profile unlock | `journalSentiment`, `selfAwarenessLevel`. |

### MONTH Ⅷ — CURRENT `≋`

| Field | Content |
|---|---|
| UI delta | Self-Care suggestions become **predictive**: the right practice is offered before the low point the data shows. |
| New widget/view | **Pattern Strength** bars (the existing `patternStrength` list). |
| Memory delivery | **Chapter Ⅷ** — first chapter that includes a *forward* sentence. *"Next month, the early dark returns. Ground has helped before."* |
| Affirmation | "Eight months. Care now arrives before it is needed." |
| Badge | `usership_m08_current` **Ⅷ** · EPIC |
| Profile unlock | `patternStrength`, `behavioralCohort`. |

### MONTH Ⅸ — PORTRAIT `╔═╗` · closes ACT III

| Field | Content |
|---|---|
| UI delta | Density → `dense`. Assembly phase `assembled` → `integrated`. |
| New widget/view | **Portrait card** on `/u/user` — archetype, values, cohort, Volume III in one block. It looks like Machiavelli's profile header. |
| Memory delivery | **Chapter Ⅸ** + **VOLUME III · PORTRAIT** (≤ 70 words, first person allowed for the first time). |
| Affirmation | "Nine months. The portrait is legible. Others can read it now." |
| Badge | `usership_m09_portrait` **Ⅸ** · EPIC + `usership_vol3_portrait` **⟦Ⅲ⟧** · EPIC |
| Profile unlock | `correlatedIndexes` (selfAwareness / userScore / personScore / longevity / composite). |

---

### MONTH Ⅹ — COUNSEL `✦` · LOT® AI awakens

| Field | Content |
|---|---|
| UI delta | **LOT® AI** label replaces "Memory" in the Memory widget header. One proactive question a day, earned and contextual (the LOT® AI principle: "One question. Intimate. Earned."). |
| New widget/view | **Counsel line**: one sentence a day that draws on all four streams. |
| Memory delivery | **Chapter Ⅹ** — written *to* the operator (second person) for the first time. |
| Affirmation | "Ten months. The system can speak with you now, not only about you." |
| Badge | `usership_m10_counsel` **Ⅹ** · LEGENDARY |
| Profile unlock | `boardProfile` (member #, tenure, activity). |

### MONTH Ⅺ — CODEX `⟁`

| Field | Content |
|---|---|
| UI delta | **Export** unlocked (Year so far as text and CSV). The full achievement gallery opens. |
| New widget/view | **Codex view** — all sealed chapters on one scroll, with the compression ratio shown under each (`312 entries → 64 words`). |
| Memory delivery | **Chapter Ⅺ** — a deliberately short "pre-echo" of the Year Story. |
| Affirmation | "Eleven months. Everything you wrote is kept. One more." |
| Badge | `usership_m11_codex` **Ⅺ** · LEGENDARY |
| Profile unlock | `activity.memoriesCompiled`, `totalEntries`. |

### MONTH Ⅻ — LOT® AI `◈` · closes ACT IV · YEAR ONE

| Field | Content |
|---|---|
| UI delta | Density → `instrument`. Full **LOT® AI** personal OS. The profile matches the Machiavelli reference in structure. |
| New widget/view | **Year Story** widget (pinned on top for the anniversary week, then placed in the Codex). |
| Memory delivery | **Chapter Ⅻ** + **VOLUME IV · LOT® AI** + **YEAR STORY**: one paragraph (≤ 60 words) + one epigraph line (≤ 12 words). |
| Affirmation | "One year with LOT. The portrait is complete — and still evolving." *(existing line, kept)* |
| Badge | `usership_m12_lotai` **Ⅻ** · MYTHIC + `usership_vol4_lotai` **⟦Ⅳ⟧** · LEGENDARY + `usership_year_one` **◈Ⅻ◈** · COSMIC (all 12 sealed, no late seals) |
| Profile unlock | `Year Story` + epigraph on `/u/user`, displayed where Machiavelli's `memoryStory` sits. |

---

## 05 // THE THREE USERSHIP WIDGETS

### W1 · USERSHIP ARC — "Months unlocked"

Always present for Usership. It is the spine of the experience.

```
Usership:                                   ← Block label
● ● ● ◐ ○ ○ ○ ○ ○ ○ ○ ○                     ← opacity 90 / 60 / 30
Months unlocked: 3/12                       ← opacity 60
Month Ⅳ · Pattern · 9 days left             ← opacity 40
Journal 4/6 · Check-in 9/12 · Care 10/10 · Memory 14/20
```

Cycles through 3 views on click (existing widget rule):
1. **Ring** (above).
2. **Quota**: the four streams as `▮▮▮▮▯▯` bars for the current month.
3. **Act**: `ACT II · PATTERN · Ⅳ Ⅴ Ⅵ` with the next unlock named: *"Ⅵ opens the Mirror."*

### W2 · MONTH SEAL — upgrade of `MonthlyPulseWidget`

Fires once, on the first load after a seal.

```
Month Ⅲ:
Three months. Act One is sealed. You have a shape.

Ⅲ  usership_m03_form
⟦Ⅰ⟧ Volume I · Signal

[Read chapter]  [Onward]
```

- "Read chapter" opens W3. "Onward" dismisses it with an existing dismiss phrase.
- Dismissal is stored **server-side** (`metadata.usershipArc.acknowledged[m]`), not in localStorage, so it holds across devices.

### W3 · MEMORY CHAPTER — "last month, in one paragraph"

The paragraph-long insight from last month. Shown for the first 7 days of each new Usership month, then archived to the Codex.

```
Chapter Ⅳ · Pattern:
Since Month Ⅰ, tea has become green tea, and reading has
followed it. Thursdays are the strongest day. When the week
turns heavy, they choose Ground over Breathe. Journal entries
grew longer in cold weather.

184 signals → 52 words · Ratio 1:3.5
```

Three views: **Chapter** / **Then–Now** (from M6) / **Evidence** (the counts that fed the chapter: journal, check-ins, care, answers).

---

## 06 // MEMORY COMPRESSION PIPELINE (THE STORY ENGINE)

The core deliverable is a tangible, monthly, compressed Memory story. It is built as a four-level pyramid.

```
LEVEL 0  RAW            every Log event in the month       (~150–400 events)
   │  compress (month-end job)
LEVEL 1  CHAPTER        1 per month · 90 → 60 words over the year
   │  compress (every 3rd seal)
LEVEL 2  VOLUME         1 per act  · ≤ 90 / 80 / 70 / 60 words
   │  compress (12th seal)
LEVEL 3  YEAR STORY     1 paragraph ≤ 60 words + 1 epigraph ≤ 12 words
```

### Chapter prompt contract

Input: the month's `note`, `emotional_checkin`, `self_care`, `answer` and `plan_set` logs (all of these already have `formatLog()` cases per the PLANNER-CONTEXT doctrine), the previous chapter, and Volume N-1 if one exists.

Output rules (enforced after generation, with truncation and retry):

| Rule | Month 1–3 | 4–6 | 7–9 | 10–12 |
|---|---|---|---|---|
| Max words | 90 | 80 | 70 | 60 |
| Voice | 3rd person | 3rd person | 1st person allowed | 2nd person |
| Must cite | 1 stream | 2 streams | 1 value | 1 forward sentence |
| Must reference past chapter | — | yes | yes | yes |
| Forbidden | emoji, superlatives, diagnoses, numbers > 2 | same | same | same |

### Why the words shrink

The word budget drops as the input grows. The operator sees `Ratio 1:2` in Month 1 and `Ratio 1:9` in Month 12. **That ratio is the tangible proof of evolution.** It means the system knows enough to say more with less. Machiavelli's 2,847 answers compressed into one 60-word paragraph is the end-state picture.

### Fallback

If no AI engine responds, the existing `composeLocalStory` produces the chapter. It is marked `· local` and regenerated on the next successful run.

---

## 07 // BADGE SET — CODEX BATCH "THE TWELVE SEALS" (+17, with an optional +14)

There are no month-based badges in Codex v33 (843). Proposed core set:

| Badge id | Glyph | Rarity | Trigger |
|---|---|---|---|
| `usership_m01_signal` … `usership_m12_lotai` | Ⅰ … Ⅻ | COMMON → MYTHIC | Month N sealed |
| `usership_vol1_signal` | ⟦Ⅰ⟧ | RARE | Volume I compiled |
| `usership_vol2_pattern` | ⟦Ⅱ⟧ | RARE | Volume II compiled |
| `usership_vol3_portrait` | ⟦Ⅲ⟧ | EPIC | Volume III compiled |
| `usership_vol4_lotai` | ⟦Ⅳ⟧ | LEGENDARY | Volume IV compiled |
| `usership_year_one` | ◈Ⅻ◈ | COSMIC | 12/12 sealed, no late seals |

Optional +14, which brings the batch to the standard **+31** codex cadence (843 → 874):

| Badge id | Trigger |
|---|---|
| `seal_perfect_month` | All 4 streams at quota in one month |
| `seal_late_kept` | An open month sealed later (rewards return, not perfection) |
| `seal_morning_twelve` | 12 morning check-ins before 09:00 in one month |
| `seal_journal_thread` | Journal ≥ 6 in 6 consecutive months |
| `seal_care_ten` | Self-care quota met 10 months |
| `seal_ratio_five` | Chapter compression ratio ≥ 1:5 |
| `seal_ratio_nine` | Chapter compression ratio ≥ 1:9 |
| `seal_mirror_read` | Opened the Then/Now view in Month Ⅵ |
| `seal_codex_read` | Read all chapters in the Codex view |
| `seal_four_seasons` | Sealed months in all four seasons |
| `seal_first_counsel` | Answered the first LOT® AI counsel question |
| `seal_export` | Exported the Year |
| `seal_anniversary_day` | Opened LOT on the Usership anniversary day |
| `seal_second_year` | Month 13 began (the arc restarts at Year Ⅱ; see §10) |

Display in the Memory widget follows the existing unlock line: `↳ Third seal set. Act One closes. Ⅲ`

---

## 08 // MACHIAVELLI AS THE MONTH-12 REFERENCE

Every field on `/u/machiavelli`, mapped to the month in which a real operator first earns it:

| Machiavelli field | Value on demo | Earned at |
|---|---|---|
| Name · City · Local time · Weather | Niccolò · Florence | Day 1 |
| `citizenSince` | June 1469 | Ⅰ |
| `activity.activeDays` | 842 | Ⅱ |
| `memoryStory` | one paragraph, 1st person | Ⅲ (Volume I) → Ⅻ (Year Story) |
| QR code | — | Ⅲ |
| `behavioralTraits` | analytical observation… | Ⅳ |
| `emotionalPatterns` | calculated restraint… | Ⅴ |
| `archetype` | The Strategist | Ⅵ |
| `coreValues` | virtù, prudence… | Ⅵ |
| `selfAwarenessLevel` | 87 | Ⅶ |
| `patternStrength` | Strategic thinking 842… | Ⅷ |
| `behavioralCohort` | Renaissance Polymaths | Ⅷ |
| `correlatedIndexes` | composite 92.4, ascending | Ⅸ |
| `boardProfile` | Member #0, Full clearance | Ⅹ |
| `memoriesCompiled` / `totalEntries` | 2,847 / 4,316 | Ⅺ |
| Weather Station · Wallet | Legacy unlock | beyond Ⅻ (Legacy tier) |

**Proposed demo update:** add `usershipArc: { monthsSealed: 12, chapters: [...12], volumes: [...4], yearStory, epigraph }` to the Machiavelli payload. The demo then shows the finished arc: ring `● ×12`, the Codex view and the Year Story. A suggested epigraph: *"He read the skies, then the souls beneath them."*

---

## 09 // ENGINEERING NOTES (FOR THE BUILD SESSION)

| # | Item | Where |
|---|---|---|
| F1 | **Fix:** the month count uses `joinedAt`. Add `metadata.usershipStartedAt`, written when the Usership tag is added (admin tag edit). Backfill it from the earliest `Usership` tag change, or from `joinedAt` if there is none. | `src/client/components/MonthlyPulseWidget.tsx`, `src/server/models/user.ts`, admin tag route |
| F2 | `GET /api/usership/arc` → `{ month, sealed[], open[], quotas, chapter, volume?, yearStory? }` | `src/server/routes/api.ts` |
| F3 | Month-seal evaluator (pure function) + daily job at 03:00 UTC. It computes quotas from `Log` counts per window, writes `metadata.usershipArc`, and generates the chapter when a month seals. | new `src/server/utils/usership-arc.ts`, `scheduled-jobs.ts` |
| F4 | Chapter / Volume / Year generators reuse the `generateMemoryStory` engine selection. They add the §06 contract and a post-generation word cap. | `src/server/utils/memory.ts` |
| F5 | Widgets W1–W3. W2 replaces `MonthlyPulseWidget` internals but keeps its existing message table. | `src/client/components/Usership*Widget.tsx` |
| F6 | Density progression: map `monthsSealed` into `visualRefinement` as a floor (M3 ≥ 0.15, M6 ≥ 0.35, M9 ≥ 0.55, M12 ≥ 0.75). Existing engagement can still push density higher. | `src/client/utils/interfaceEvolution.ts` |
| F7 | Public profile: gate each field by its seal month (§08) for real Usership operators. Fields stay hidden, not blurred. | `src/server/routes/public-api.ts` |
| F8 | Badges §07 wired through `checkAndAwardBadges`. | `src/client/utils/badges.ts` |
| F9 | Monthly email: attach the chapter text. The 1st-of-month email becomes "Chapter N" on the Usership anniversary day, not the calendar 1st. | `src/server/utils/monthly-summary.ts` |

Build order: F1 → F3 → F2 → F5 (W1) → F4 → F5 (W2, W3) → F8 → F6 → F7 → F9.

---

## 10 // AFTER TWELVE — YEAR Ⅱ

The ring resets to `○ ×12` under a header such as `Year Ⅱ`. Year Ⅰ's story stays pinned in the Codex. Quotas stay the same. Chapter word caps start at 60 and tighten to 40. Year Ⅱ seals use the badge glyph prefix `²` (`²Ⅰ … ²Ⅻ`). After 36 months the arc meets the Legacy tier ($3,564 / 3 yrs), where the Weather Station and Wallet unlocks already exist on the demo.

---

## 11 // OPEN QUESTIONS FOR S-2

1. Quotas (6 / 12 / 10 / 20, 12 active days): right difficulty, or lighter for Act I?
2. Late seals: should they count toward `usership_year_one`? The current proposal says no.
3. Should the Year Story be public by default on `/u/user`, or opt-in like `showMemoryStory`?
4. Badge batch size: the core 17, or the full 31 as Codex v34?
5. Should sealed-month glyphs (Ⅰ…Ⅻ) appear next to the operator's name in Chat / Sync?

---

```
AUTHORIZED BY: S-2 // VADIK MARMELADOV
LOT SYSTEMS CORPORATION · USERSHIP 12-MONTH ARC v1.0
END
```
