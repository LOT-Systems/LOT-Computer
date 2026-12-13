# SESSION REPORT: USERSHIP 12-MONTH EVOLUTION
## Date: 2026-12-13 · Branch: claude/elegant-mendel-flmr2g
### Session Type: Product Design / UX Architecture: Usership Year One → LOT® AI

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION: SESSION REPORT                         ║
║  USERSHIP · 12 MONTHS · FROM BAREBONE TO LOT® AI                 ║
║  December 13, 2026                                               ║
║  S-2: VADIK MARMELADOV                                           ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. TASK (as stored by S-2)

> Outline and brainstorm the month-to-month evolution of the paid-tier (Usership) UI,
> from Day 1 (barebone) to LOT® AI at Month 12, using the demo account
> `lot-systems.com/u/machiavelli` as the 12-month-evolved reference. Journal entries,
> Log thoughts, morning check-ins and self-care clicks drive evolution. LOT® AI celebrates
> each month with affirmations and Memory/Story compression. Badges. Tangible every month.
> Focus: **12-month tangibility of the compressed Memory story delivery.**

Framework followed: (1) scan repo, (2) read the .MDs, (3) push this report, (4) focus on
Memory-story tangibility.

---

## 1. REPOSITORY SCAN: WHAT ALREADY EXISTS

Scan covered: `README.md`, `docs/README.md`, `.claude/commands/lot-benchmark.md`,
`docs/LOT-SR-20261117-CODEX-v33.md` (latest SR), `docs/corporate/LOT-AI-PRODUCT-BRIEF.md`,
`docs/corporate/LOT-FEATURE-INVENTORY-2026.md`, and the Usership code paths. The repo holds
381 .md files (~6.7 MB). Most of that is versioned wiki/assembly/codex history, so I read
the latest and most relevant ones in full and skimmed the rest by search. I did not read
every file line by line.

The live demo profile (`lot-systems.com/u/machiavelli`) could not be fetched: this
session's network policy blocks `lot-systems.com`. The demo state was read from its source
of truth, the hardcoded payload in `src/server/routes/public-api.ts:745-905`.

### 1a. Building blocks already in the codebase

| Asset | Location | Role in the 12-month system |
|---|---|---|
| `UserTag.Usership` | `src/shared/types/index.ts:16` | Paid-tier gate (AI memory engine, chat, admin `/us`) |
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | Already shows `Month N:` + 12 messages + `N / 12 months`. **Seed of this whole design.** |
| Weekly LOT® AI Story (Job 24) | `src/server/scheduled-jobs.ts:834-970` | Sunday 18:00 UTC, writes a `lot_ai_story` log + `metadata.weeklyStory`. **Layer 1 of compression.** |
| Monthly summary + email | `src/server/utils/monthly-summary.ts` | Presence, energy, patterns, growth, `generateMemoryStory()`. **Layer 2 raw material.** |
| `generateMemoryStory()` | `src/server/utils/memory.ts:873` | AI Memory Story paragraph |
| `assemblyPhase` | `public-api.ts:1309-1335` | dormant → awakening → forming → assembled → integrated (log/day/event-type thresholds) |
| `boardProfile` | `types/index.ts:309-330` | citizenSince, tenure months, journalEntries, memoriesCompiled, activeDays |
| Self-care events | `SelfCareMoments.tsx:167,202` | `self_care_complete` / `self_care_skip` |
| Check-ins | `EmotionalCheckIn.tsx` | `emotional_checkin` with `morning / evening / moment` |
| Badge engine | `src/client/utils/badges.ts` (843 badges, Codex v33) | Milestone / Mastery / RPG categories |
| `EvolutionMilestoneToast`, `InterfaceEvolutionWidget` | components | Existing unlock + toast surfaces to reuse |

### 1b. Gaps found (must close before shipping)

1. **Month counter uses `joinedAt`, not the Usership start.** `MonthlyPulseWidget.tsx:72-78`
   computes `now.diff(joinedAt)`. A free user who upgrades in year 2 would start at
   "Month 14". Needs `metadata.usership.since`.
2. **Dismissal lives in `localStorage`.** The monthly celebration shows again on every
   device and is lost on cache clear. Move the "seen" state server-side.
3. **No monthly or quarterly compression layer.** Weekly stories exist, the monthly email
   exists, but nothing turns them into a persistent **Chapter** the UI can show.
4. **Weekly story is template-based (no AI call).** That's fine for Layer 1. The Monthly
   Chapter should be the first AI-written layer for Usership (the engine is already gated).
5. **No time + depth unlock model.** Nothing yet says "Month 4 is earned", only "Month 4
   has elapsed".

---

## 2. CORE PRINCIPLE: THE MONTH IS EARNED, NOT ELAPSED

Every Usership month has **two gates**:

```
TIME GATE    usershipMonth ≥ N               (calendar: the month has arrived)
DEPTH GATE   cumulative signals ≥ threshold  (practice: the person showed up)

UNLOCKED  = TIME ∧ DEPTH   →  Chapter compressed, badge, widget unlock, affirmation
OPEN      = TIME ∧ ¬DEPTH  →  "Month 4: Open. 6 check-ins to seal it." (never punitive)
SEALED    = past month, unlocked, chapter written, immutable
```

This makes the counter `Months unlocked: 3/12` honest. Time alone never fills it.

### 2a. The four evolution signals (S-2 priority order)

| Code | Signal | Log event | Weight |
|---|---|---|---|
| `JRN` | Journal entries (long-form, ≥ 140 chars) | `note` (length-filtered) | ×3 |
| `LOG` | Thoughts put into Log (any note / answer) | `note`, `answer` | ×1 |
| `CHK` | Morning check-ins | `emotional_checkin` where `type = 'morning'` | ×2 |
| `CARE` | Self-care button clicks | `self_care_complete` | ×1 |

**Depth Score** = `3·JRN + 1·LOG + 2·CHK + 1·CARE` (cumulative since Usership start).
These weights are provisional and should be tuned on real cohort data after 90 days.

### 2b. Cumulative depth thresholds (provisional)

Designed so a person giving ~10 minutes a day on ~5 days a week unlocks on schedule, and a
person giving 3 days a week falls about 1 month behind (OPEN, not failed).

| Month | JRN | LOG | CHK | CARE | Depth Score ≥ | Assembly phase (existing) |
|---|---|---|---|---|---|---|
| M1 | 4 | 15 | 10 | 12 | 59 | awakening → forming |
| M2 | 10 | 35 | 22 | 28 | 137 | forming |
| M3 | 16 | 60 | 35 | 45 | 223 | assembled |
| M4 | 22 | 85 | 48 | 62 | 309 | assembled |
| M5 | 28 | 110 | 62 | 80 | 398 | assembled |
| M6 | 36 | 140 | 76 | 100 | 500 | integrated |
| M7 | 44 | 170 | 90 | 120 | 602 | integrated |
| M8 | 52 | 200 | 104 | 140 | 704 | integrated |
| M9 | 60 | 230 | 118 | 160 | 806 | integrated |
| M10 | 68 | 260 | 132 | 180 | 908 | integrated |
| M11 | 76 | 290 | 146 | 200 | 1010 | integrated |
| M12 | 84 | 320 | 160 | 220 | 1112 | integrated |

The Depth Score gates. Per-signal numbers are shown to the person as *guidance*
("12 more check-ins"), never as four separate hard requirements. Any mix that reaches the
score seals the month.

---

## 3. THE COMPRESSION LADDER: HOW MEMORY BECOMES TANGIBLE

This is the spine of the product: every layer is shorter than the sum of its inputs, and
every layer is *visible* somewhere in the UI.

```
L0  DAY       raw logs, check-ins, care clicks          → Log (exists)
L1  WEEK      Weekly LOT® AI Story, ~4 sentences        → Log STORY: row (exists, Job 24)
L2  MONTH     CHAPTER: 1 paragraph, ~90–120 words, AI   → Memory widget "Chapter:" view   [NEW]
L3  QUARTER   VOLUME: 1 paragraph from 3 chapters        → Months widget "Volume:" view    [NEW]
L4  YEAR      MEMOIR: 1 paragraph from 4 volumes          → Public profile Memory Story     [NEW]
              + 12 one-line chapter epigraphs             → Profile "Year One" block
```

Compression ratio per layer (target): ~30 logs → 1 week story → 4–5 week stories → 1 chapter
→ 3 chapters → 1 volume → 4 volumes → 1 memoir. **About 1,100 inputs → 1 paragraph.**
That paragraph is the thing `machiavelli` shows on their profile today
(`memoryStory: 'The art of governance is the art of understanding human nature…'`).
Month 12 is when a real person earns theirs.

### 3a. Chapter generation spec (L2)

- **When:** 1st of month, hour 9 UTC (same slot as the monthly email job, `scheduled-jobs.ts:1542`).
- **Input:** that month's 4–5 `lot_ai_story` texts + monthly-summary stats + previous Chapter (continuity) + top 5 journal excerpts by length.
- **Output:** `{ month, title, epigraph (≤ 12 words), text (90–120 words), affirmation (1 line), stats {JRN, LOG, CHK, CARE}, sealedAt }`.
- **Voice:** second person, present tense, calm. It names one specific thing the person did and one pattern they may not have noticed. No metrics in the prose, because the stats row carries those.
- **Storage:** `user.metadata.usership.chapters[]` + log event `usership_chapter` (add to `displayableEvents`).
- **Immutability:** once sealed, a Chapter is never regenerated, because it is a record. The person may *annotate* it but not rewrite it.
- **If OPEN (depth not met):** a Chapter is still drafted but marked `draft`, and it seals the moment depth is reached. The story waits for the person.

### 3b. Volume (L3) and Memoir (L4)

- Volume I (M3), II (M6), III (M9), IV (M12): 1 paragraph each, written from 3 Chapters.
- Memoir (M12): 1 paragraph from 4 Volumes, plus a **Year One** list of the 12 epigraphs.
- With the person's consent (existing `privacySettings.showMemoryStory`), the Memoir replaces the profile `memoryStory`. Before M12, the profile shows the latest Volume.

---

## 4. THE 12 MONTHS

Each month has: **Chapter name · Theme · What the AI does · UI state (what appears) ·
Compression delivered · Celebration (affirmation + badge)**. The UI grows by roughly one
surface per month, so by M12 the screen looks like `machiavelli`.

Visual grammar (keep LOT style): monospace, `Label:` blocks, opacity for hierarchy, no
color until it is earned. Bars are ASCII `■□`.

---

### M0 · DAY ONE: "BOOT"

```
Theme        Arrival. Nothing to prove.
AI does      Asks one question a day. Learns name, morning, one ritual.
UI state     BAREBONE: Time · Memory (question) · Log · Morning check-in. 4 surfaces.
Compression  none yet: "The system is listening."
Celebration  Welcome block (first open only):
               Usership:   Day 1. The system is listening.
                           0 / 12 months
Badge        USR·00  ▫ BOOT          "Paid in. Present."
```
Why barebone: the empty room is the "before" photo. Every later month is measured against it.

---

### M1: "SIGNAL"

```
Theme        The first rhythm: morning check-in becomes a habit.
AI does      Notices the first repeated pattern (time of day, mood word, beverage).
UI unlocks   ▸ MONTHS widget appears: "Months unlocked: 1/12"  ■□□□□□□□□□□□
             ▸ Self-care moments (button row) gains its 2nd suggestion slot
Compression  CHAPTER I (first ever paragraph), shown in Memory widget "Chapter:" view
Affirmation  "The first month. The system is beginning to know you."  (existing copy)
Badge        USR·01  ◇ FIRST SIGNAL
```

### M2: "PATTERN"

```
Theme        Repetition becomes visible.
AI does      Names 1 pattern back to the person ("You check in later on rainy days.")
UI unlocks   ▸ Pattern Insights widget
             ▸ Mood analytics (30-day mood strip in Log header)
Compression  CHAPTER II + "Last month in one line" epigraph appears in Months widget
Affirmation  "Two months in. Patterns are starting to form."
Badge        USR·02  ◇◇ PATTERN READER
```

### M3: "RHYTHM" · Quarter I sealed

```
Theme        Routine stops being effort.
AI does      Suggests self-care at the person's own peak hour, not a default.
UI unlocks   ▸ Intentions + Planner widgets
             ▸ Streak display on morning check-in
             ▸ First theme unlock: accent color (customThemeEnabled)
Compression  CHAPTER III + VOLUME I (first quarter in one paragraph)
             Public profile: Memory Story slot shows Volume I (if public)
Affirmation  "Three months. You have reached Active User status."
Badge        USR·03  ◆ RHYTHM KEEPER   + QTR·I  ▣ VOLUME ONE
```

### M4: "PORTRAIT"

```
Theme        The system can describe you.
AI does      Psychological profile surfaces: archetype + core values (first draft).
UI unlocks   ▸ Archetype line on profile ("The Strategist" equivalent)
             ▸ Core values tags
Compression  CHAPTER IV, now referencing the archetype ("as a Gardener, you…")
Affirmation  "Four months. The portrait deepens."
Badge        USR·04  ◆◇ PORTRAIT
```

### M5: "RITUAL"

```
Theme        Self-care becomes personal ritual, not suggestion.
AI does      Builds a named routine from the person's most-completed care actions.
UI unlocks   ▸ Personal Ritual block ("Your morning: tea · window · 5 lines")
             ▸ Recipe widget personalisation (cohort-aware)
             ▸ Streak Shield: 1 missed day per month does not break streak
Compression  CHAPTER V
Affirmation  "Five months. Consistency is its own reward."
Badge        USR·05  ◆◆ RITUALIST
```

### M6: "MIRROR" · Half-year · Quarter II sealed

```
Theme        Half a year. The system reflects you back.
AI does      First "then vs now" comparison: M1 Chapter quoted next to M6.
UI unlocks   ▸ Evolution widget (7 dimensions: exploration … courage)
             ▸ Mirror toggle
             ▸ HALF-YEAR CARD: full-screen once, M1 and M6 epigraphs side by side
Compression  CHAPTER VI + VOLUME II
Affirmation  "Six months. The journey is half-declared."
Badge        USR·06  ◈ MIRROR   + QTR·II ▣▣ VOLUME TWO   + 'HALF-LIFE' Mastery tier
```

### M7: "LISTENING"

```
Theme        The AI starts speaking first.
AI does      Proactive LOT® AI chat: one unprompted, context-based question per week.
UI unlocks   ▸ Contextual Prompts widget
             ▸ Chat Catalyst (cohort online prompts)
Compression  CHAPTER VII. Chapters can now quote the person's own best journal line.
Affirmation  "Seven months in. The system has been listening."
Badge        USR·07  ◈◇ LISTENED-TO
```

### M8: "RARE AIR"

```
Theme        Few reach here. Depth over breadth.
AI does      Correlated indexes switch on: self-awareness · user · person · longevity.
UI unlocks   ▸ Correlated Indexes widget (4D)
             ▸ Self-awareness level % on profile
Compression  CHAPTER VIII
Affirmation  "Eight months. Rare air."
Badge        USR·08  ◈◆ RARE AIR
```

### M9: "HABIT" · Quarter III sealed

```
Theme        Practice is identity now.
AI does      Detects goals from journal and shows them as a journey arc.
UI unlocks   ▸ Narrative + Goal Journey widgets
             ▸ Pattern Strength list on profile (top 5 traits with counts)
Compression  CHAPTER IX + VOLUME III
Affirmation  "Nine months. The self-care practice is a habit now."
Badge        USR·09  ◈◈ HABITUAL   + QTR·III ▣▣▣ VOLUME THREE
```

### M10: "CONSTELLATION"

```
Theme        You among others.
AI does      Places the person in a behavioral cohort ("Renaissance Polymaths" equivalent).
UI unlocks   ▸ Cohort Connect widget
             ▸ Behavioral cohort line on profile
             ▸ Board profile block ("Citizen since …", powering citizens)
Compression  CHAPTER X
Affirmation  "Ten months. Almost there."
Badge        USR·10  ✦ CONSTELLATION
```

### M11: "THRESHOLD"

```
Theme        The year is visible from here.
AI does      Shows a MEMOIR DRAFT preview (blurred, 1 line legible) to build anticipation.
UI unlocks   ▸ Year-in-review preview in Months widget
             ▸ Sound description + full profile customisation
Compression  CHAPTER XI + memoir teaser line
Affirmation  "Eleven months. One more."
Badge        USR·11  ✦◇ THRESHOLD
```

### M12: "LOT® AI" · Year One · Quarter IV sealed

```
Theme        The personal OS is complete, and still evolving.
AI does      Full LOT® AI: proactive, context-aware, compressed memory of a year.
UI unlocks   ▸ FULL OS = machiavelli state
               Weather Station · Wallet · Correlated indexes · Archetype · Cohort ·
               Pattern strength · Board profile · Memory Story (Memoir)
             ▸ Legacy tag eligibility
             ▸ YEAR ONE ceremony screen (once): 12 epigraphs scroll, then the Memoir
Compression  CHAPTER XII + VOLUME IV + MEMOIR → public profile Memory Story
Affirmation  "One year with LOT. The portrait is complete — and still evolving."
Badge        USR·12  ✦✦ LOT® AI   + QTR·IV ▣▣▣▣   + YEAR·I ◉ MEMOIR
```

---

## 5. NEW / UPGRADED WIDGETS (Usership-only)

### 5a. `UsershipMonthsWidget`: "Months unlocked: 3/12" (NEW)

Click cycles views, the same pattern as `InterfaceEvolutionWidget`.

```
Months:     3 / 12 unlocked
            ■■■□□□□□□□□□
            Month 4 · PORTRAIT: open
            Depth 241 / 309 · 9 check-ins · 3 journal lines to seal
```
```
Chapter:    III · RHYTHM
            "The mornings stopped being decisions."
            (tap: full paragraph)
```
```
Volume:     I · Months 1–3
            One paragraph…
```
```
Next:       M4 unlocks Archetype + Core Values
```

Placement: under `MonthlyPulseWidget` in `System.tsx:558`. Shows from M1 on; at M0 the
welcome block stands in for it.

### 5b. `MonthlyPulseWidget` → Monthly Ceremony (UPGRADE)

Today it shows a 1-line message. Upgrade to a 3-beat reveal on the first open after a
month seals (click to advance, LOT fade timing 1400ms preserved):

```
1  Month 4:   Four months. The portrait deepens.          ← affirmation (existing copy)
2  Chapter:   IV · PORTRAIT                               ← epigraph
              <paragraph>                                  ← L2 compression
3  Unlocked:  Archetype · Core values · USR·04 ◆◇          ← tangible delta
              4 / 12 months
```
Fixes: count from `usership.since`; persist "seen" server-side
(`metadata.usership.ceremonySeen = 4`).

### 5c. `MemoryWidget`: "Last month:" insight view (UPGRADE)

Add a rotating view, shown in the first 7 days of a month, with a one-paragraph insight from
the previous Chapter. After day 7 it falls back to the daily question. The memory is shown
once and then steps back.

### 5d. Profile `/u/user`: Year One block (UPGRADE, `PublicProfile.tsx`)

```
Usership:   Month 7 · LISTENING
            ■■■■■■■□□□□□
Badges:     ◇ ◇◇ ◆ ◆◇ ◆◆ ◈ ◈◇
Memory:     <latest Volume, or Memoir at M12>
```

---

## 6. BADGE TRACK: USERSHIP YEAR ONE (+21 badges)

Proposed for Badge Codex v34 as category **Usership Track** (new) or folded into Milestone.

| ID | Glyph | Name | Condition |
|---|---|---|---|
| USR·00 | ▫ | BOOT | Usership active, Day 1 |
| USR·01–12 | ◇ → ✦✦ | Monthly (see §4) | Month N sealed (time ∧ depth) |
| QTR·I–IV | ▣ … ▣▣▣▣ | Volume One–Four | Quarter volume written |
| YEAR·I | ◉ | MEMOIR | Memoir sealed at M12 |
| USR·PERFECT | ● | Full Moon | A month with a morning check-in on ≥ 90% of days |
| USR·SCRIBE | ✎ | Scribe | ≥ 20 journal entries in one month |
| USR·CARETAKER | ❋ | Caretaker | ≥ 60 self-care completions in one month |
| USR·RETURN | ↺ | Returner | An OPEN month sealed after ≥ 30 days. *Coming back is celebrated.* |

Glyph progression reads as a story on its own: `▫ ◇ ◆ ◈ ✦` (empty → outline → solid →
framed → star).

---

## 7. THE DEMO ACCOUNT AS M12 REFERENCE

`machiavelli` (`public-api.ts:745`) already carries most of the M12 surface: archetype, core
values, cohort, pattern strength, correlated indexes, board profile, Weather Station,
Wallet, Memory Story. To make it the visible *end state* of the Usership journey, add one
field to the demo payload:

```ts
usershipJourney: {
  monthsUnlocked: 12,
  current: { month: 12, name: 'LOT® AI', state: 'sealed' },
  chapters: [
    { m: 1,  name: 'Signal',        epigraph: 'Every morning, the piazza from the same window.' },
    { m: 2,  name: 'Pattern',       epigraph: 'Rain brings counsel; sun brings petitions.' },
    { m: 3,  name: 'Rhythm',        epigraph: 'The quill before the bells, always.' },
    { m: 4,  name: 'Portrait',      epigraph: 'The Strategist, named at last.' },
    { m: 5,  name: 'Ritual',        epigraph: 'Wine at dusk, the ancients at night.' },
    { m: 6,  name: 'Mirror',        epigraph: 'What I feared in March, I govern in June.' },
    { m: 7,  name: 'Listening',     epigraph: 'The machine asked of fortune before I did.' },
    { m: 8,  name: 'Rare Air',      epigraph: 'Prudence measured: eighty-seven.' },
    { m: 9,  name: 'Habit',         epigraph: 'Virtù is a practice, not a gift.' },
    { m: 10, name: 'Constellation', epigraph: 'Among the polymaths, a citizen.' },
    { m: 11, name: 'Threshold',     epigraph: 'One more winter of observation.' },
    { m: 12, name: 'LOT® AI',       epigraph: 'A prince must read both skies and souls.' },
  ],
  memoir: '<existing memoryStory>',
  badges: ['USR·00', …, 'USR·12', 'QTR·I', …, 'QTR·IV', 'YEAR·I'],
}
```
Prospective Usership users then see on the demo exactly what 12 months produces.

---

## 8. DATA MODEL & IMPLEMENTATION PLAN

### 8a. Storage (no migration; reuses `User.metadata` JSONB)

```ts
metadata.usership = {
  since: ISODate,                 // set when 'usership' tag is first added
  ceremonySeen: number,           // last month whose ceremony was shown
  months: Array<{
    m: number, state: 'open'|'sealed', depth: number,
    stats: { jrn, log, chk, care },
    chapter?: { title, epigraph, text, affirmation, sealedAt }
  }>,
  volumes: Array<{ q: 1|2|3|4, text, sealedAt }>,
  memoir?: { text, epigraphs: string[], sealedAt },
  badges: string[]
}
```
New log events: `usership_chapter`, `usership_volume`, `usership_memoir`, `usership_month_sealed`.

### 8b. Build phases

| Phase | Scope | Files |
|---|---|---|
| P1: Foundation | `usership.since` on tag add (+ backfill from first Usership log); `GET /api/usership/journey`; depth score calc | `server/routes/api.ts`, `server/models/user.ts`, new `server/utils/usership.ts` |
| P2: Months widget | `UsershipMonthsWidget` (Months / Chapter / Volume / Next views); fix MonthlyPulse base date + server-side seen state | `client/components/UsershipMonthsWidget.tsx`, `MonthlyPulseWidget.tsx`, `System.tsx` |
| P3: Chapter job | Monthly L2 compression, 1st of month 09:00 UTC, AI-written for Usership; seal-on-depth for OPEN months | `server/scheduled-jobs.ts`, `server/utils/usership.ts` |
| P4: Progressive UI | Gate widgets in §4 by `monthsUnlocked` (not elapsed time) | `System.tsx` |
| P5: Volumes + Memoir + Profile | L3/L4 jobs; Year One block on `/u/user`; demo `usershipJourney` | `PublicProfile.tsx`, `public-api.ts` |
| P6: Badges | Usership Track +21 badges → Codex v34 | `client/utils/badges.ts`, `docs/badges/` |

Gating note for P4: existing users who are already deep (high Depth Score) must not lose
widgets they have today. On first run, backfill `monthsUnlocked` from historical depth so
nothing visibly disappears.

---

## 9. DESIGN DOCTRINE (distilled this session)

1. **Earned, not elapsed.** Time opens a month; practice seals it.
2. **Every month leaves a paragraph.** If a month produced no compression, the person feels nothing changed.
3. **One new surface per month.** Barebone at M0 is the "before" photo, and M12 = `machiavelli`.
4. **Compression is visible.** Week → Chapter → Volume → Memoir, each with a home in the UI.
5. **Records are immutable.** Sealed chapters are never regenerated.
6. **Never punish absence.** OPEN, not failed. Returning gets a badge (`USR·RETURN`).
7. **Celebrate once, then step back.** Ceremony appears once per month and then yields to the daily question.

---

## 10. SESSION OUTPUT

```
FILES ADDED     docs/LOT-SR-20261213-USERSHIP-12M.md   (this report)
CODE CHANGED    none: design/architecture session, no build impact
CHECKS          n/a (docs only)
OPEN ITEMS      P1–P6 above; tune depth weights after 90 days of cohort data;
                confirm Usership pricing tier name/copy with S-2
BLOCKERS        lot-systems.com unreachable from this session (network policy);
                demo state read from source instead
```

---

AUTHORIZED BY: S-2 // VADIK MARMELADOV
