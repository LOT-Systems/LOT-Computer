<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — 12-MONTH EVOLUTION
## From Day-1 barebones to LOT® AI · The Twelve Chapters

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — PRODUCT SPEC                          ║
║  Usership 12-Month Evolution · "THE TWELVE CHAPTERS"             ║
║  Spec v1 · December 15, 2026                                     ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
║  Reference account (Month 12+): lot-systems.com/u/machiavelli    ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. THE PREMISE IN ONE PARAGRAPH

A Usership member opens LOT on Day 1 to a nearly empty screen: the time, one Log
field, one morning check-in, one self-care button, one Memory question. Twelve
months later the same screen is LOT® AI — a dense personal instrument that knows
their rituals, names their archetype, and holds their year as a single
compressed story. The person must be able to **feel** that change every month,
not just at the end. Every month therefore delivers four tangible things:

```
  1 CHAPTER     a paragraph-long compressed Memory of last month (their words, distilled)
  1 AFFIRMATION a single line that celebrates who they were this month
  1 BADGE       a Usership Codex glyph — the spine of their "book"
  1+ UNLOCK     a new surface in the UI (widget, view, density, or profile field)
```

The story spine is a **book**. Month by month the person writes it (Log, check-ins,
self-care) and LOT binds it (compression). Month 12 is **Volume I**.

---

## 1. WHAT EXISTS TODAY (repo scan, 2026-12-15)

| Surface | File | State | Gap for the 12-month arc |
|---|---|---|---|
| Usership tag | `src/shared/types/index.ts:16`, `src/server/models/user.ts:62` | Tag gates AI Memory engine + `/us` | No `usershipSince` — tenure is unknown |
| Monthly Pulse | `src/client/components/MonthlyPulseWidget.tsx` | 12 static month lines, `N / 12 months` footer | Counts from `joinedAt` (account age, not paid tenure); static copy, no data; dismissal in `localStorage` only |
| Memory Story | `src/server/utils/memory.ts:873` `generateMemoryStory` | One narrative from the **first 30** answer logs | Never re-compresses; ignores Log notes, check-ins, self-care; no monthly chapters |
| Assembly phase | `src/server/routes/public-api.ts:1324` | `dormant → awakening → forming → assembled → integrated` | Signal-based only; not tied to tenure |
| Feature unlocks | `src/client/utils/interfaceEvolution.ts:303` | Level/dimension gated widgets | Not mapped to months; invisible to the person as a "story" |
| Layout density | `src/client/utils/interfaceEvolution.ts:442` | `breathable → comfortable → compact → dense → instrument` | Perfect vehicle for monthly tangibility — reuse |
| Evolution stage | `src/client/components/EvolutionWidget.tsx:88` | `· Initializing … ◉ Transparent` | Level-based; reuse glyph grammar |
| Badges | `src/client/utils/badges.ts` (Codex v33, 843) | `milestone_7 ∘ Droplet`, `milestone_30 ≈ Wave` … | No Usership-tenure family |
| Free vs paid layout | `src/client/components/System.tsx` (~l.404 `isPaidAccount`) | Free = barebones; paid = full pro layout on day 1 | Usership Day 1 is **not** barebones today — Month 0 needs a paid-but-sparse layout |
| Weekly LOT® AI Story | Job 24, `lot_ai_story` log (`docs/benchmark/LOT-MANIFEST.md` §06) | Weekly compression already runs | Becomes the WEEK rung of the ladder (§3) |
| Citizen Index | `docs/wiki/LOT-WIKI-v87.md` §8 | Observer → … → Elite (365d), never regresses | Same "never regress" doctrine adopted here |
| Demo account | `src/server/routes/public-api.ts:747` (`machiavelli`) | Hardcoded fully-evolved profile | Use as **Month 12+ reference render** |

Signal events already logged (used as the four evolution streams):

```
note                 → Log / journal entries
answer               → Memory question answers
emotional_checkin    → Check-ins (morning = before 12:00 local)
self_care_complete   → Self-care button clicks
```

---

## 2. THE TWO CLOCKS

Evolution is driven by **two clocks**. A month unlocks only when both agree.

```
  TENURE CLOCK   months since usershipSince          (time served — cannot be rushed)
  SIGNAL CLOCK   journal + memory + check-ins + care (life lived — cannot be faked)
```

### 2.1 Month Gate rule

```
monthUnlocked(n) = tenureMonths >= n  AND  activeDaysInMonth(n) >= 8
```

* **8 active days** is the floor ("a light month still counts"). A day is active if
  it contains any of the four signal events.
* If tenure is reached but the floor is not, the month is **HELD**, never lost.
  It opens the moment the 8th active day lands — even mid-next-month.
* Copy for a held month is never shaming:

```
  Usership:
  Month 4 · held
  The chapter is waiting for you. 5 of 8 days written.
```

### 2.2 The four signal streams (weights for the Evolution score)

| Stream | Event | Weight | Why |
|---|---|---|---|
| **Log** (journal / thoughts) | `note` | ×3 | The richest input to compression — primary evolution driver |
| **Memory** answers | `answer` | ×2 | Structured self-knowledge |
| **Morning check-in** | `emotional_checkin` (<12:00) | ×2 | The daily ritual; other check-ins ×1 |
| **Self-care** clicks | `self_care_complete` | ×1 | The behaviour LOT exists to support |

`monthlySignal = 3·notes + 2·answers + 2·morningCheckins + 1·otherCheckins + 1·selfCare`

The score is shown to the person only as a **filled glyph row**, never as a raw number
(no gamified pressure; the number stays in the system).

### 2.3 Cumulative signal curve (target "healthy Usership", not a requirement)

| Month | Log entries | Memory answers | Morning check-ins | Self-care clicks | Layout density |
|---|---|---|---|---|---|
| 0 (Day 1) | 0 | 0 | 0 | 0 | breathable |
| 1 | 12 | 25 | 18 | 20 | breathable |
| 2 | 28 | 55 | 38 | 45 | breathable |
| 3 | 45 | 85 | 58 | 75 | comfortable |
| 4 | 62 | 115 | 78 | 105 | comfortable |
| 5 | 80 | 145 | 98 | 135 | comfortable |
| 6 | 100 | 180 | 120 | 170 | compact |
| 7 | 120 | 210 | 140 | 200 | compact |
| 8 | 140 | 240 | 160 | 230 | compact |
| 9 | 160 | 270 | 182 | 265 | dense |
| 10 | 182 | 300 | 204 | 300 | dense |
| 11 | 205 | 330 | 226 | 335 | dense |
| 12 | 230 | 365 | 250 | 370 | instrument |
| **machiavelli (12+ reference)** | **1,469** | **2,847** | streak 1,469 | — | instrument |

Machiavelli is deliberately beyond the curve: the demo shows what "Legacy" looks
like after a year — the horizon, not the bar.

---

## 3. THE COMPRESSION LADDER — how the Memory story becomes tangible

The core of this spec. Today the Memory Story is one paragraph regenerated from the
first 30 answers. Instead, LOT compresses **upward**, so every level is visible,
dated and kept:

```
  DAY      raw Log / answers / check-ins / care        (the person writes)
    │
  WEEK     LOT® AI Story  (EXISTS — Job 24, Sun 18:00 UTC, `lot_ai_story` log)
    │
  MONTH    CHAPTER   ~90 words + title + affirmation   (1st of every month)
    │
  QUARTER  SEASON    ~150 words from 3 chapters         (after M3, M6, M9, M12)
    │
  YEAR     VOLUME I  ~250 words + archetype + 12 glyphs (after M12)
```

Each level reads **only the level below** plus that period's top-signal raw entries
(max 40). A Chapter therefore reads the 4–5 weekly `lot_ai_story` logs of the month
— the weekly job already exists, so the month layer reuses it instead of re-reading
every raw log. This keeps cost flat, preserves every month, and fixes the
"first 30 answers forever" problem in `generateMemoryStory`.

### 3.1 Chapter (monthly) — output contract

```
TITLE        2–4 words, no punctuation          e.g. "The Quiet Mornings"
PARAGRAPH    70–110 words, second person ("You…"), past tense, concrete:
             must cite ≥2 real details from the month (a ritual, a word they
             repeated, a self-care act), ≥1 change vs. previous chapter.
AFFIRMATION  ≤14 words, present tense, grounded in a cited detail.
THREAD       1 line linking to the prior chapter ("Since March, tea became reading.")
STATS        { notes, answers, morningCheckins, selfCare, activeDays }
```

Example (Month 2, person who prefers green tea):

```
Chapter 2 · "The Quiet Mornings"

You wrote eleven times this month, most of it before nine. The green tea
stayed, but the phone left the table — four entries mention reading instead.
You chose the walk over the gym on rainy days and named it "permission".
Your check-ins softened from "tired" to "steady" in the last two weeks.
Self-care landed on 19 days; skin care was never skipped.

Affirmation: You are someone who protects the first hour.
Thread: Since Chapter 1, tea became a reading ritual.
```

### 3.2 Season / Volume

* **Season** (M3, M6, M9, M12): reads 3 chapters → names the *arc*, not events.
  "Winter was about subtraction: fewer screens, earlier nights, one ritual kept."
* **Volume I** (M12): reads 4 seasons + 12 titles → produces the year page, the
  **archetype** (reuses `psychologicalProfile.archetype`) and becomes the new
  `memoryStory` shown on `/u/:user` (as on `/u/machiavelli`).

### 3.3 Storage (no new table required)

Logged as events on the existing `Log` model:

```
event: 'memory_chapter'  metadata: { month, title, paragraph, affirmation, thread, stats, model }
event: 'memory_season'   metadata: { quarter, title, paragraph, chapterIds[] }
event: 'memory_volume'   metadata: { volume: 1, title, paragraph, archetype, glyphs[] }
```

**Silent-erasure rule (Doctrine):** each new event needs a `formatLog()` case in
`src/server/utils/memory.ts`, or the Memory engine cannot see its own chapters.
With the case added, daily Memory questions can quote the chapter back
("Last month you called it 'permission' — still?").

Generated by a scheduled job (`src/server/scheduled-jobs.ts`) at 06:00 local on the
day the month gate opens. LOT owns the prompt; the AI engine only executes it
(same doctrine as `generateMemoryStory`). The existing Monthly Summary email (1st,
09:00 UTC) carries the Chapter title + affirmation as its first line. Local fallback composes the chapter from
stats + top-3 repeated words when no engine is available.

---

## 4. NEW USERSHIP WIDGETS

All follow the existing `Block label="X:"` grammar, click-to-cycle views, quiet copy.

### 4.1 `Usership:` — the month gate (always visible, from Day 1)

```
  Usership:
  Month 3 of 12 · Draft
  ¶ ¶· ¶¶ · · · · · · · · ·          ← earned glyphs fill left to right
  Next: Binding in 11 days · 6 of 8 days written
```
Cycles (click): `Months unlocked: 3/12` → `Signals:` glyph rows → `Next unlock:`.

### 4.2 `Months unlocked:` — context widget (compact variant)

The single-line version the brief asked for; appears on narrow layouts and on
`/u/:user` when public:

```
  Months unlocked: 3/12
  ▪▪▪▫▫▫▫▫▫▫▫▫
```

### 4.3 `Chapter:` — the Memory insight (the most important widget)

* Appears on the 1st day the new chapter is compiled and stays **pinned at top for
  3 days**, then moves into the `Memory:` widget's history view.
* Shows title + paragraph + affirmation. Click cycles to *Thread* and *Stats*.
* Dismiss phrase reuses MonthlyPulse vocabulary: "Noted." "The system remembers."

```
  Chapter 2:
  The Quiet Mornings
  You wrote eleven times this month, most of it before nine. …
  — You are someone who protects the first hour.
```

### 4.4 `Month N:` — upgraded MonthlyPulse (celebration)

Keep the existing `MONTH_MESSAGES` as the headline; add the personal affirmation
from the chapter as line two, and the newly earned badge as line three:

```
  Month 3:
  Three months. You have reached Active User status.
  You return to your body before your inbox.
  ¶¶ Draft — badge unlocked
```

### 4.5 `Echo:` — Then / Now (unlocks Month 7)

Surfaces one Log entry from exactly N months ago next to a recent one on the same
theme. Makes accumulated journaling *felt*.

```
  Echo:
  May · "I can't sit still in the mornings."
  Dec · "Twenty quiet minutes. Tea. Enough."
```

### 4.6 `Volume:` — the bound year (Month 12)

The year page: 12 chapter titles as a table of contents, the season arcs, the
archetype, the 12 glyphs. Exportable (reuses `exportData` unlock).

---

## 5. THE USERSHIP CODEX — 12 tenure badges (`usership_m1`…`usership_m12`)

Book-binding vocabulary, ASCII glyphs consistent with Codex v33 grammar.
Category `milestone`, never hidden, rarity climbs with tenure.

| ID | Glyph | Name | Rarity | Unlock message |
|---|---|---|---|---|
| `usership_m1` | `¶` | Ink | common | `↳ The first page is written ¶` |
| `usership_m2` | `¶·` | Margin | common | `↳ Notes appear in the margins ¶·` |
| `usership_m3` | `¶¶` | Draft | uncommon | `↳ A draft takes shape ¶¶` |
| `usership_m4` | `§` | Binding | uncommon | `↳ The pages are bound § ` |
| `usership_m5` | `§·` | Index | rare | `↳ Your themes are indexed §·` |
| `usership_m6` | `§§` | Half-Volume | rare | `↳ Half the volume stands §§` |
| `usership_m7` | `‡` | Marginalia | epic | `↳ The past answers back ‡` |
| `usership_m8` | `‡·` | Palimpsest | epic | `↳ You wrote over who you were ‡·` |
| `usership_m9` | `‡‡` | Folio | legendary | `↳ Three seasons in folio ‡‡` |
| `usership_m10` | `◈` | Codex | legendary | `↳ The codex reads itself ◈` |
| `usership_m11` | `◈·` | Colophon | mythic | `↳ The colophon is signed ◈·` |
| `usership_m12` | `◉` | Volume I | cosmic | `↳ Volume I is complete ◉` |

Glyph progression reads as one line on the profile: `¶ ¶· ¶¶ § §· §§ ‡ ‡· ‡‡ ◈ ◈· ◉`

### 5.1 Signal badges (stream milestones, earned any month)

| ID | Glyph | Name | Condition |
|---|---|---|---|
| `log_10` / `log_50` / `log_100` / `log_230` | `✎` `✎✎` `✎✎✎` `✎◉` | Quill · Scribe · Chronicler · Author | Log entries |
| `dawn_7` / `dawn_30` / `dawn_100` | `◠` `◠◠` `◠◉` | First Light · Early Riser · Dawnkeeper | Morning check-ins (streak 7, total 30/100) |
| `care_30` / `care_100` / `care_300` | `+` `++` `+◉` | Tend · Steward · Sanctuary | Self-care clicks |
| `chapter_streak_3` | `¶→¶→¶` | Unbroken Draft | 3 consecutive months unlocked without hold |

Badge IDs must be checked against `BadgeType` in `src/client/utils/badges.ts` before
implementation — reserve the `usership_`, `log_`, `dawn_`, `care_` prefixes.

---

## 6. THE TWELVE MONTHS

Each month: **codename · what the person feels · UI state · chapter focus ·
affirmation seed · unlock**. Affirmation seeds are templates; the live line is
generated from the person's own chapter.

---

### MONTH 0 — BOOT · *Day 1, barebones*

```
  Feels: a quiet, almost empty room. Nothing to manage.
  Density: breathable · Phase: awakening · Stage: · Initializing
```
* **Visible:** `Time:` · `Log:` (one field) · `Check-in:` · `Self-care:` (one button) ·
  `Memory:` (one question) · `Usership: Month 0 · Day 1 · ▫▫▫▫▫▫▫▫▫▫▫▫`
* **Welcome copy:** "Your year starts with one line. Write it."
* **Chapter:** none — the system says "Your first chapter will be written on Jan 15."
* **Badge:** none (Day 1 should feel unearned-but-promising).

### MONTH 1 — INK `¶` · *the system begins to know you*

```
  Feels: "It noticed." · Density: breathable · Phase: forming
```
* **Chapter 1** delivered — the first time the person reads themselves in prose.
* **Unlock:** `Memory:` history view (see every answer), check-in mood line
  ("Mostly: steady").
* **Affirmation seed:** "You showed up {activeDays} days. That is a beginning."
* **UI change:** a single accent line appears under `Usership:` — the first glyph `¶`.

### MONTH 2 — MARGIN `¶·` · *patterns start to form*

```
  Feels: "It sees my rhythm." · Density: breathable
```
* **Chapter 2** cites one change vs. Chapter 1 (the *Thread* line appears for the first time).
* **Unlock:** personalized `Self-care:` suggestions (2 → 4 buttons, chosen from
  what they actually completed); morning check-in gets a one-word pattern
  ("Mondays: low").
* **Affirmation seed:** "You are someone who {top ritual}."

### MONTH 3 — DRAFT `¶¶` · *Active User · first Season*

```
  Feels: "This is mine now." · Density: comfortable · Phase: assembled
```
* **Season I** compressed from chapters 1–3 — first time the story *arcs*.
* **Unlock:** `Intentions:` + `Planner:`, custom themes, `Months unlocked: 3/12`
  shown on public `/u/:user`.
* **Affirmation seed:** "Three months of {stream}. The draft is yours."
* **UI change:** spacing tightens one step — the screen visibly "settles".

### MONTH 4 — BINDING `§` · *the portrait deepens*

```
  Feels: "My pages hold together." · Density: comfortable
```
* **Unlock:** `Narrative:` widget (chapters 1–4 as a scrollable spine),
  widget arrange (person reorders their OS).
* **Chapter 4 focus:** what has stayed constant for 4 months (the person's "spine").

### MONTH 5 — INDEX `§·` · *consistency is its own reward*

```
  Feels: "It knows my vocabulary." · Density: comfortable
```
* **Unlock:** `Patterns:` widget — an index of their top 5 recurring words/themes
  from Log ("tea · walk · mother · sleep · enough"), each clickable to its entries.
* **Chapter 5 focus:** one theme that grew, one that faded.

### MONTH 6 — HALF-VOLUME `§§` · *the journey is half-declared*

```
  Feels: "Look how far." · Density: compact · Stage: ∘ Integrated
```
* **Season II** + **Mid-Year Letter**: a 6-chapter compression written as a letter
  from LOT to the person.
* **Unlock:** `Mood Analytics`, `Correlated Indexes` (self-awareness score appears),
  public Memory Story opt-in on `/u/:user`.
* **Celebration:** the `Month 6:` block shows the 6 chapter titles as a list.

### MONTH 7 — MARGINALIA `‡` · *the system has been listening*

```
  Feels: "My past talks to me." · Density: compact
```
* **Unlock:** `Echo:` widget (Then / Now). AI begins annotating old entries in
  the `Memory:` history with one-line margin notes.
* **Chapter 7 focus:** a contrast with Chapter 1 (seven months apart).

### MONTH 8 — PALIMPSEST `‡·` · *rare air*

```
  Feels: "I'm not who I was in spring." · Density: compact
```
* **Unlock:** `Evolution:` dimensions view (Exploration · Consistency · Depth ·
  Connection · Intimacy · Care · Courage) with month-over-month arrows.
* **Chapter 8 focus:** a self-description they wrote early, rewritten by what they
  did since.

### MONTH 9 — FOLIO `‡‡` · *the practice is a habit now*

```
  Feels: "It names me." · Density: dense · Stage: ○ Compiled
```
* **Season III** compressed.
* **Unlock:** **Archetype** revealed (provisional) — e.g. "The Strategist" on
  machiavelli; core values list; public profile shows archetype if opted in.
* **Affirmation seed:** "You are becoming {archetype}."

### MONTH 10 — CODEX `◈` · *almost there*

```
  Feels: "An instrument, not an app." · Density: dense
```
* **Unlock:** QOS Kernel panel in `System Progress`, `Pattern Recognition`, full
  `Signals:` matrix. The screen now reads like an instrument panel.
* **Chapter 10 focus:** what the system predicts for them — and asks if it is right.

### MONTH 11 — COLOPHON `◈·` · *one more*

```
  Feels: "My year is being bound." · Density: dense
```
* **Ritual:** the person chooses **3 Log entries** to be quoted verbatim in Volume I
  ("Keep these pages"). First time they curate their own story.
* **Unlock:** `Volume:` preview (table of contents with 11 titles, the 12th blank).

### MONTH 12 — VOLUME I `◉` · *LOT® AI*

```
  Feels: "It knows me. And I know me." · Density: instrument
  Phase: integrated · Stage: ◉ Transparent
```
* **Season IV + Volume I**: the year page, the final archetype, the 12 glyphs,
  the 3 kept entries, becomes the new `memoryStory` on `/u/:user`.
* **Unlock:** full LOT® AI — every widget, board profile, export of Volume I,
  "Legacy" path (weather station / wallet as on machiavelli).
* **Celebration:** `Month 12:` block — "One year with LOT. The portrait is complete —
  and still evolving." + the glyph line `¶ ¶· ¶¶ § §· §§ ‡ ‡· ‡‡ ◈ ◈· ◉`.
* **Month 13+:** Volume II begins; the `Usership:` widget resets to `Vol II · Month 1`
  with Volume I glyph kept as a prefix (`◉ │ ¶`).

---

## 7. MONTH MAP AT A GLANCE

| M | Codename | Glyph | Density | Compression delivered | Signature unlock |
|---|---|---|---|---|---|
| 0 | Boot | — | breathable | — | 5 core widgets + `Usership:` |
| 1 | Ink | `¶` | breathable | Chapter 1 | Memory history |
| 2 | Margin | `¶·` | breathable | Chapter 2 + Thread | Personal self-care set |
| 3 | Draft | `¶¶` | comfortable | Chapter 3 · **Season I** | Intentions, Planner, themes |
| 4 | Binding | `§` | comfortable | Chapter 4 | Narrative, widget arrange |
| 5 | Index | `§·` | comfortable | Chapter 5 | Patterns index |
| 6 | Half-Volume | `§§` | compact | Chapter 6 · **Season II** · Letter | Mood, Correlated Indexes |
| 7 | Marginalia | `‡` | compact | Chapter 7 | Echo (Then/Now) |
| 8 | Palimpsest | `‡·` | compact | Chapter 8 | Evolution dimensions |
| 9 | Folio | `‡‡` | dense | Chapter 9 · **Season III** | Archetype (provisional) |
| 10 | Codex | `◈` | dense | Chapter 10 | QOS Kernel, Pattern Recognition |
| 11 | Colophon | `◈·` | dense | Chapter 11 | Keep-3 ritual, Volume preview |
| 12 | Volume I | `◉` | instrument | Chapter 12 · **Season IV** · **Volume I** | LOT® AI complete |

---

## 8. PUBLIC PROFILE `/u/:user` EVOLUTION

The public page is where tangibility becomes visible to others (opt-in only).

| Month | New public field |
|---|---|
| 1 | `Usership · Month 1` tag line |
| 3 | `Months unlocked: 3/12` + glyph row |
| 6 | Latest chapter title (paragraph stays private unless opted in) |
| 9 | Archetype |
| 12 | Volume I paragraph as `memoryStory` — the machiavelli layout |

Machiavelli already renders the Month-12 state; for the demo, add
`usership: { month: 12, glyphs: '¶ ¶· ¶¶ § §· §§ ‡ ‡· ‡‡ ◈ ◈· ◉', volume: 1 }`
so visitors see where the year leads.

---

## 9. IMPLEMENTATION PLAN (proposed, not yet built)

| Phase | Scope | Files |
|---|---|---|
| **U1 · Tenure** | Add `usershipSince` (set when tag added; backfill = first Usership log or `joinedAt`). Switch MonthlyPulse from `joinedAt`; move dismissal to DB. Month-0 sparse layout for new paid accounts (`System.tsx`), opening into the existing pro layout by month. | `migrations/`, `src/server/models/user.ts`, `MonthlyPulseWidget.tsx` |
| **U2 · Gate API** | `GET /api/usership/evolution` → `{ month, held, activeDaysThisMonth, signals, glyphs, nextUnlock, chapters[] }` | `src/server/routes/api.ts` |
| **U3 · Chapters** | `compressMonth()`, `compressSeason()`, `compressVolume()` + scheduled job; `memory_chapter/season/volume` events | `src/server/utils/memory.ts`, `scheduled-jobs.ts` |
| **U4 · Widgets** | `UsershipWidget` (gate + `Months unlocked`), `ChapterWidget`, upgrade `MonthlyPulseWidget`, `EchoWidget`, `VolumeWidget` | `src/client/components/` |
| **U5 · Codex** | 12 `usership_m*` + 11 signal badges | `src/client/utils/badges.ts` |
| **U6 · Month-mapped unlocks** | `getFeatureUnlocks` = `max(current rules, monthUnlocks[month])` — never re-locks what was earned | `interfaceEvolution.ts` |
| **U7 · Profile + Demo** | Public fields per §8; machiavelli `usership` block | `PublicProfile.tsx`, `public-api.ts` |

### Guardrails

* **Never re-lock.** Unlocks earned by signal before their month stay unlocked; the
  month gate only *adds*.
* **Held, not lost.** No streak-break shame copy anywhere in Usership surfaces.
* **Recovery mode respect.** If QOS mode is `recovery`, the Chapter still arrives but
  the affirmation is restorative ("Rest was the work this month.") and no "next unlock"
  pressure line is shown.
* **Privacy.** Chapters are private by default; nothing in §8 goes public without the
  existing `privacySettings` opt-in.
* **DB, not localStorage.** Chapter-seen and pulse-dismissed state lives in the DB
  (Military Purity Order: cooldowns in DB). The current `MonthlyPulseWidget` uses
  `localStorage lot_pulse_<userId>` — U1 migrates it.
* **Purity Orders hold.** No emoji, colon labels, regular weight, 3s + 1.4s fade,
  click-label-to-cycle, 2–3 text-only action-verb buttons ("Keep." "Read." "Later.").
* **Badges are sanctioned.** `docs/technical/LOT-STYLE-GUIDE.md` (2026-01) still says
  "No gamification: no badges". Codex v33 (843 badges) supersedes it in practice;
  this spec assumes the Codex governs and asks S-2 to retire that line.
* **Cost.** 12 chapters + 4 seasons + 1 volume = **17 compressions per member per year.**

---

## 10. SUCCESS SIGNALS

| Metric | Target |
|---|---|
| Chapter open rate (within 3 days) | ≥ 70 % |
| Months held (of unlocked tenure) | ≤ 20 % |
| Usership month-over-month retention M1→M3 | +10 pts vs. pre-spec baseline |
| Log entries per member per month | ≥ 15 by M6 |
| Volume I completion (M12 members reaching `◉`) | ≥ 60 % |

---

*LOT® — Self-care through proactive context-aware AI. Spec authored for S-2.*
