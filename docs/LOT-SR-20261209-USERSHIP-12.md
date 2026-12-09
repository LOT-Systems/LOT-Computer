# SESSION REPORT — LOT-SR-20261209 · USERSHIP 12
## Date: 2026-12-09 · Branch: claude/elegant-mendel-wika4t
### Session Type: Product Architecture · The Twelve Months of Usership → LOT® AI

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  USERSHIP 12 · From Barebone Day 1 to LOT® AI                   ║
║  December 9, 2026 · Scheduled session                           ║
║  Authorized: S-2 // VADIK MARMELADOV                            ║
╚══════════════════════════════════════════════════════════════════╝
```

> **One line:** Every Usership month the system *seals* what the person lived into one
> compressed paragraph of Memory. Twelve seals become one story. The story becomes the OS.
> The OS becomes **LOT® AI**.

---

## 0. SESSION FRAMEWORK (S-2 protocol)

| # | Step | Status |
|---|------|--------|
| 1 | Scan the repository before the session | ✓ `src/` scanned: Usership gating, MonthlyPulseWidget, monthly-summary, memory engine, assembly phase, badges, demo profile |
| 2 | Read all .MDs | ✓ 381 .md files swept (docs/, wiki, benchmark, assembly, badges, corporate). Digest in §10 |
| 3 | Push the session with a detailed .MD | ✓ This file |
| 4 | Focus: 12-month tangibility of compressed Memory story delivery | ✓ §3 (Compression Ladder) drives every other section |

---

## 1. WHAT EXISTS TODAY (repo scan, ground truth)

| System | Where | What it does | Gap for a 12-month story |
|---|---|---|---|
| Usership tag | `src/shared/types/index.ts` (`UserTag.Usership`), `src/server/models/user.ts:62` | Tag gates the AI memory engine (`memoryEngine: 'ai'`) and the `/us` section | No **Usership start date**. Nothing records *when* paid tier began |
| Monthly Pulse | `src/client/components/MonthlyPulseWidget.tsx` | One message per month 1–12, `N / 12 months` footer, dismissed per month in localStorage | Counts from `joinedAt` (account creation), not Usership start. A free user who upgrades in month 9 sees "Nine months" on paid day 1. Day 1 (month 0) shows nothing |
| Monthly summary + Memory Story | `src/server/utils/monthly-summary.ts`, `generateMemoryStory()` in `src/server/utils/memory.ts:873` | Calendar-month review email (days 1–3), OS version `0.1.0 → 3.0.0`, OS state | Memory Story only reads `answer` logs (first 30). Journal notes, check-ins and self-care clicks are **not** compressed. Nothing is saved month by month, so there's no archive to build a story from |
| Assembly phase | `src/server/routes/public-api.ts:1309` | `dormant → awakening → forming → assembled → integrated` from log counts and active days | Reaches `integrated` at 150 logs / 30 days, which is month 2 for an active user. Too fast to cover 12 months |
| OS version | `calculateOSVersionFromMetrics()` in `monthly-summary.ts:564` | `0.1 Initializing … 3.0 Integrated` (200 answers / 120 days) | Tops out around month 4 |
| Badges | `src/client/utils/badges.ts` (Codex v33, 843 badges) | Water/architecture metaphor, `milestone_7 … milestone_365`, rarity up to `cosmic` | No badge marks a paid month. Milestones count streak days, not Usership tenure |
| Evolution | `InterfaceEvolutionWidget.tsx`, `stores/evolution`, `utils/themeEvolution.ts` | 7 Bioethics dimensions, feature unlocks, visual effects | Unlocks run on engagement only. Nothing in them is tied to the calendar |
| Demo `machiavelli` | `src/server/routes/public-api.ts:747` | Hard-coded fully evolved account: archetype, core values, pattern strength, correlated indexes, board profile, weather station, wallet | This is the **month-12 target state**. See §6 |

**Conclusion:** the pieces already exist. What's missing is one clock (Usership tenure), one
archive (sealed monthly Memory) and one visible ladder (Months Unlocked). This spec adds those
three things and builds the 12-month story on top.

---

## 2. THE STORY ARC: TWELVE SEALS

Twelve months in four acts, three months each. Each act ends with a **Chapter**, which compresses
that act's three monthly capsules. Month 12 compresses everything into the **Codex** and LOT® AI
switches on.

```
ACT I · BOOT            ACT II · PORTRAIT        ACT III · RHYTHM         ACT IV · VOICE
the system listens      the system reflects      the system guides        the system speaks
─────────────────────   ─────────────────────    ─────────────────────    ─────────────────────
Ⅰ  IMPRINT              Ⅳ  ARCHETYPE             Ⅶ  ROUTINE               Ⅹ  LEXICON
Ⅱ  SIGNAL               Ⅴ  CADENCE               Ⅷ  DEPTH                 Ⅺ  THRESHOLD
Ⅲ  PATTERN  ▸ Ch. I     Ⅵ  MIRROR   ▸ Ch. II     Ⅸ  PRACTICE ▸ Ch. III    Ⅻ  CODEX ▸ LOT® AI
```

The person's experience over the year:

| Act | The person feels | The AI's job |
|---|---|---|
| I · Boot | "It's quiet. It's listening." | Collect the signal. Ask very little. Reflect one sentence back |
| II · Portrait | "It sees me." | Name the archetype, values and emotional patterns. Show then vs. now |
| III · Rhythm | "It keeps me steady." | Turn the person's own patterns into self-care routines, then let them author their own |
| IV · Voice | "It speaks like me." | Answer in the person's own words, write the year's story, become LOT® AI |

---

## 3. THE MEMORY COMPRESSION LADDER (core of the spec)

The Memory story is the deliverable that makes progress visible. Each month the system
compresses **everything the person put in** (Log notes, thoughts, morning check-ins, self-care
clicks, Memory answers, intentions) into one capsule, and shows how many entries went into it.

```
RAW LOG  ──►  CAPSULE (monthly)  ──►  CHAPTER (quarterly)  ──►  CODEX (month 12)  ──►  EPIGRAPH
~100–400        1 paragraph            1 page                    1 story               1 line
entries         90–140 words           180–240 words             400–600 words         ≤ 12 words
```

### 3.1 Compression ratio: the number that proves it

Each capsule shows its ratio:

```
MEMORY · Ⅲ PATTERN                                          312 : 1
─────────────────────────────────────────────────────────────────────
You spent March circling one question: how to hold ambition without
losing sleep. You checked in 27 mornings out of 31, mostly "Calm" or
"Focused", and dipped twice, both on Sundays. Your notes got shorter
and surer. Breathing became your most-pressed self-care button
(19×), and it showed up first on the days after a hard check-in. The
system notices that you write most clearly between 7 and 8 am.
─────────────────────────────────────────────────────────────────────
↳ Affirmation: You are building something that does not need to shout.
  41 notes · 27 check-ins · 63 self-care · 12 answers · 3 intentions
```

`312 : 1` means 312 entries became one paragraph. Over the year these ratios stack up into a
cumulative compression figure that the person can see growing (§6.3).

### 3.2 Inputs per capsule (fixes the current `answer`-only gap)

| Source (Log `event`) | Weight | What the AI extracts |
|---|---|---|
| `note` (journal entries / thoughts) | **highest** | Themes, recurring words, tone, questions the person kept asking |
| `emotional_checkin` (morning) | high | Mood distribution, dips, recoveries, best time of day |
| `self_care` (button clicks) | high | Which care they reach for, and when (e.g. after a low check-in) |
| `answer` (Memory prompts) | medium | Values, preferences, self-description |
| `intention`, `plan_set` | medium | What they're aiming at vs. what they did |
| `badge_unlock` | low | Wins worth naming |

### 3.3 Capsule contract (prompt rules)

1. **90–140 words.** One paragraph, second person ("You…"), present-perfect warmth, no clinical language.
2. **Three beats in order:** *what you carried* (theme) → *what you did* (behaviour with one real number) → *what the system noticed* (one insight the person couldn't see themselves).
3. **One affirmation line**, ≤ 14 words, specific to the month and never generic.
4. **Grounding rule:** every claim must trace to at least one log entry. Never invent events.
5. **Continuity rule:** from month 2 onward the prompt also gets the previous capsule, so the story carries forward ("Last month you… this month you…").
6. **Privacy rule:** the capsule is private by default. The public profile shows only the latest *Chapter* or the *Epigraph*, and only when `privacySettings.showMemoryStory` is on.

### 3.4 Chapter and Codex contracts

| Artifact | Input | Output | Shown |
|---|---|---|---|
| **Chapter** (end of months 3, 6, 9) | 3 capsules + the act's top badges | 180–240 words, titled ("Chapter II · The Portrait"), one turning point named | Chapter widget, monthly email, optionally `/u/user` |
| **Codex** (month 12) | 12 capsules + 3 chapters + profile (archetype, values, pattern strength) | 400–600 word story of the year, plus a 3-line *Then / Now / Next* and an **Epigraph** (≤ 12 words) | Full-screen Codex view; Epigraph becomes `/u/user` memoryStory header |

### 3.5 Density grade (engagement shapes the capsule, it never blocks it)

Paid months **always unlock**. Nobody gets locked out of something they paid for. What the
person put in decides how rich the capsule is:

| Grade | Month inputs (any mix) | Capsule |
|---|---|---|
| **Ⅰ · Trace** | < 15 entries | 2–3 sentences, gentle invitation, no ratio shown |
| **Ⅱ · Sketch** | 15–59 | Full paragraph, ratio shown |
| **Ⅲ · Portrait** | 60–179 | Full paragraph + one cross-month insight |
| **Ⅳ · Codex-grade** | ≥ 180 entries **and** ≥ 20 morning check-ins | Full paragraph + insight + a quoted line from the person's own journal |

The grade is printed as a small Roman numeral next to the seal (`Ⅲ PATTERN · ◆◆◆◇`), so the
person sees how deep the month went without being scolded.

---

## 4. MONTH-BY-MONTH EVOLUTION

Each month card lists:
**Theme · UI unlock · AI behaviour · Memory delivery · Seal badge · Healthy-pace targets (cumulative)**.
The targets are a pace guide shown in the *Next* view. They are not gates.

---

### DAY 1 · BAREBONE (Month 0 → Ⅰ begins)

The first paid day. The screen is almost empty on purpose.

```
┌──────────────────────────────────────────────┐
│ LOT                                 09:14 am │
├──────────────────────────────────────────────┤
│ Good morning. How are you arriving?          │
│ [ Calm ] [ Tired ] [ Restless ] [ Bright ]   │  ← morning check-in
├──────────────────────────────────────────────┤
│ Log:  _                                      │  ← one line, blinking cursor
├──────────────────────────────────────────────┤
│ Self-care:  [ Breathe ]                      │  ← exactly one button
├──────────────────────────────────────────────┤
│ Months unlocked: 0/12   □□□□□□□□□□□□         │
│ "The system is listening. Nothing to show    │
│  yet — that is the point."                   │
└──────────────────────────────────────────────┘
```

- **Welcome Pulse** (new month-0 state for `MonthlyPulseWidget`): *"Day one of Usership. Everything you write from here is kept and compressed. In thirty days you'll read your first Memory."*
- Rule: **3 surfaces only** (check-in, Log, one self-care button). Every other widget is hidden until it has data to show.

---

### Ⅰ · IMPRINT — "The system is beginning to know you."
| | |
|---|---|
| **Theme** | First imprint. Showing up |
| **UI unlock** | Self-care grows to 3 buttons (Breathe, Ground, Release; existing `SelfCareMoments` vocabulary). Log gains a "thought" toggle (short vs. journal). Check-in history appears as a 7-dot strip |
| **AI behaviour** | Silent observer. One reflective sentence a week after a check-in. No advice yet |
| **Memory delivery** | **First Capsule** at day 30. The first time the person reads themselves in paragraph form; treat it as a ceremony (full-width, typed in character by character, 1400 ms fade, which matches the existing Pulse timing) |
| **Seal badge** | `Ⅰ` **Imprint** · symbol `·` · common |
| **Pace** | 20 check-ins · 15 Log entries · 30 self-care · OS v0.5 Emerging |

### Ⅱ · SIGNAL — "Patterns are starting to form."
| | |
|---|---|
| **Theme** | Signal emerges from noise |
| **UI unlock** | Mood line (30-day sparkline of check-ins). Self-care shows "your most-used" first. Log search |
| **AI behaviour** | First pattern call-outs ("You check in calmer on days you walked"). Suggests 1 self-care at the right moment (after a low check-in) |
| **Memory delivery** | Capsule Ⅱ references Capsule Ⅰ (continuity rule). **Memory widget** shows last month's capsule all month |
| **Seal badge** | `Ⅱ` **Signal** · `:` · common |
| **Pace** | 45 · 35 · 70 · OS v1.0 Active |

### Ⅲ · PATTERN — "You have reached Active User status." ▸ CHAPTER I
| | |
|---|---|
| **Theme** | The loop closes: check-in → care → note |
| **UI unlock** | **Pattern Insights** widget. Weekly rhythm heatmap (7 × 24 ASCII grid). Self-care palette completes the existing 5 (+ Observe, Connect) |
| **AI behaviour** | Weekly digest of 3 bullets. First gentle routine suggestion (a "morning stack" of 2 care actions) |
| **Memory delivery** | Capsule Ⅲ, then **Chapter I · The Boot** (3 capsules → 1 page). First Chapter widget. Email subject: *"Chapter I is written."* |
| **Seal badge** | `Ⅲ` **Pattern** · `∴` · uncommon. Act badge: **Act I Complete** `[▣□□□]` |
| **Pace** | 75 · 60 · 120 · OS v1.5 Engaged |

---

### Ⅳ · ARCHETYPE — "The portrait deepens."
| | |
|---|---|
| **Theme** | Being named |
| **UI unlock** | **Archetype reveal** (`psychologicalProfile.archetype`, plus description). Core values (3 of 5 shown, the rest "forming…") |
| **AI behaviour** | Talks in the frame of the archetype. Self-care suggestions fit the archetype (a Strategist gets "a walk without a phone, observe only") |
| **Memory delivery** | Capsule Ⅳ opens with the archetype sentence. `/u/user` now shows archetype + capsule teaser (if public) |
| **Seal badge** | `Ⅳ` **Archetype** · `∷` · uncommon |
| **Pace** | 105 · 90 · 165 |

### Ⅴ · CADENCE — "Consistency is its own reward."
| | |
|---|---|
| **Theme** | Rhythm over intensity |
| **UI unlock** | **Routine builder**: save the AI-suggested morning stack as a one-tap routine. Streak becomes a quiet bar instead of a number |
| **AI behaviour** | Tracks whether routines are followed and adapts them (swaps what's skipped). Mid-month nudge only if 4+ days are silent |
| **Memory delivery** | Capsule Ⅴ includes a **Cadence line**: "Your mornings had a shape this month: check-in → Breathe → note, 19 times." |
| **Seal badge** | `Ⅴ` **Cadence** · `⁘` · rare |
| **Pace** | 135 · 115 · 215 · OS v2.0 Optimized |

### Ⅵ · MIRROR — "The journey is half-declared." ▸ CHAPTER II
| | |
|---|---|
| **Theme** | Then vs. now |
| **UI unlock** | **Mirror widget**: month Ⅰ capsule beside month Ⅵ capsule, with a one-line difference. Emotional range and reflection quality (0–10) shown |
| **AI behaviour** | First **letter from the system**: a short half-year letter |
| **Memory delivery** | **Chapter II · The Portrait.** The halfway ceremony: the Months Unlocked grid turns over to show 6 filled seals |
| **Seal badge** | `Ⅵ` **Mirror** · `⁙` · rare. Act badge `[▣▣□□]` |
| **Pace** | 165 · 140 · 260 |

---

### Ⅶ · ROUTINE — "The system has been listening."
| | |
|---|---|
| **Theme** | Self-care becomes structure |
| **UI unlock** | Evening check-in (optional). Routines get names the person writes. **Contextual prompts** use weather, time and recent mood |
| **AI behaviour** | Proactive: offers the right routine at the right moment, using the person's own routine names |
| **Memory delivery** | Capsule Ⅶ adds **"What helped"**, the 2 care actions most linked to better next-morning check-ins |
| **Seal badge** | `Ⅶ` **Routine** · `⌘` · epic |
| **Pace** | 195 · 165 · 310 |

### Ⅷ · DEPTH — "Rare air."
| | |
|---|---|
| **Theme** | Going under the surface |
| **UI unlock** | **Correlated Indexes** (self-awareness, user score, person score, longevity score, composite). Pattern-strength bars (top 5 traits with counts, as on Machiavelli) |
| **AI behaviour** | Asks deeper Memory questions drawn from unresolved threads in the journal |
| **Memory delivery** | Capsule Ⅷ includes a **quoted line** from the person's own journal (grade Ⅳ behaviour unlocked for everyone from this month) |
| **Seal badge** | `Ⅷ` **Depth** · `≋` · epic |
| **Pace** | 225 · 190 · 355 · OS v3.0 Integrated |

### Ⅸ · PRACTICE — "The self-care practice is a habit now." ▸ CHAPTER III
| | |
|---|---|
| **Theme** | The habit holds without being watched |
| **UI unlock** | **Self-authored self-care**: the person adds their own buttons. Behavioural cohort revealed |
| **AI behaviour** | Steps back. Fewer suggestions, more mirroring, because the person no longer needs prompting |
| **Memory delivery** | **Chapter III · The Rhythm.** Names the single habit that changed the year most |
| **Seal badge** | `Ⅸ` **Practice** · `✦` · legendary. Act badge `[▣▣▣□]` |
| **Pace** | 255 · 215 · 400 |

---

### Ⅹ · LEXICON — "Almost there."
| | |
|---|---|
| **Theme** | The person's own language |
| **UI unlock** | **Personal Lexicon**: the 12 words the person uses most, excluding stop-words, shown as an ASCII word grid. LOT® AI preview: a chat line answered *in the person's vocabulary* |
| **AI behaviour** | Affirmations are now built from the person's own phrases |
| **Memory delivery** | Capsule Ⅹ is written using the person's lexicon. The system writes "like you" for the first time |
| **Seal badge** | `Ⅹ` **Lexicon** · `❖` · legendary |
| **Pace** | 285 · 240 · 445 |

### Ⅺ · THRESHOLD — "One more."
| | |
|---|---|
| **Theme** | Standing at the door |
| **UI unlock** | **Letter to future self**: the person writes it, and it gets sealed into the Codex. Preview of the Months Unlocked grid with 11 seals and one breathing empty cell |
| **AI behaviour** | Prepares the Codex. Asks 3 closing Memory questions ("What do you want to keep? What did you put down? What's next?") |
| **Memory delivery** | Capsule Ⅺ ends with a cliff-hanger line pointing at the Codex |
| **Seal badge** | `Ⅺ` **Threshold** · `◈` · mythic |
| **Pace** | 315 · 265 · 490 |

### Ⅻ · CODEX — "One year with LOT. The portrait is complete — and still evolving." ▸ LOT® AI
| | |
|---|---|
| **Theme** | Integration |
| **UI unlock** | **LOT® AI online.** Full personal OS, the Machiavelli state (§6): archetype, all core values, emotional patterns, pattern strength, correlated indexes, board profile, Legacy unlocks (weather station, wallet). Theme evolution fully expressed |
| **AI behaviour** | Conversational LOT® AI with the whole year as context. Answers "What would I do?" from the person's own history |
| **Memory delivery** | **THE CODEX**: 12 capsules + 3 chapters + the letter → one story + Then/Now/Next + **Epigraph**. Printable / PDF. Epigraph goes to the top of `/u/user` |
| **Seal badge** | `Ⅻ` **Codex** · `⟁` · cosmic. Act badge `[▣▣▣▣]`. Meta-badge **LOT® AI** `◉` · cosmic |
| **Pace** | 345 · 290 · 540 · assemblyPhase `integrated`, OS v3.x |

**Month 13+:** Year Ⅱ begins with a new grid of 12 that keeps Year Ⅰ's seals as a filled row
above it. The Codex becomes "Volume Ⅰ".

---

## 5. WIDGET SPECIFICATIONS (Usership-exclusive)

All widgets follow the house pattern of `<Block label="X:" blockView>` with a click that cycles
views, ASCII glyphs and 1400 ms fades.

### 5.1 `MonthsUnlockedWidget`: "Months unlocked: 3/12"

Views cycle on click: **Seals → Next → Capsule**.

```
Months unlocked: 3/12
Ⅰ  Ⅱ  Ⅲ  Ⅳ  Ⅴ  Ⅵ  Ⅶ  Ⅷ  Ⅸ  Ⅹ  Ⅺ  Ⅻ
■  ■  ■  ▣  □  □  □  □  □  □  □  □
·  :  ∴                                   ← sealed glyphs
◆◆◇◇ ◆◆◆◇ ◆◆◆◆                            ← density grades
Act I complete · Chapter I written
```
- `■` sealed · `▣` current (pulsing at 0.3 → 1.0 opacity) · `□` ahead.
- **Next** view: `Ⅳ ARCHETYPE in 11 days · pace: 82/105 check-ins`.
- **Capsule** view: the first 2 lines of the latest capsule, then `→ read`.

### 5.2 `MonthlyPulseWidget` (existing, upgraded)
- Count from `usershipStartedAt`, not `joinedAt`.
- Add the **month 0 welcome** state.
- Show **during the first 3 days of each Usership month**: the month message (existing `MONTH_MESSAGES`), then the **affirmation** from the new capsule, then a link to the capsule.
- Dismiss phrases stay the same ("Onward." / "The system remembers.").

### 5.3 `MemoryCapsuleWidget`: last month in one paragraph
- Shows the latest sealed capsule all month, with ratio top-right (`312 : 1`).
- Click cycles: **Capsule → Numbers** (notes / check-ins / self-care / answers) **→ Affirmation**.
- On chapter months a 4th view appears: **Chapter**.

### 5.4 `ChapterWidget` (months 3, 6, 9)
- Appears for 30 days after a chapter is written, then folds into the Codex archive.

### 5.5 `CodexWidget` (month 12)
- Full-screen reading mode. Typewriter reveal of the Epigraph, then the story.
- Export: PDF (the house PDF pipeline already exists for session reports).

### 5.6 `MirrorWidget` (from month 6)
- `THEN (Ⅰ)` capsule line ↔ `NOW (Ⅵ+)` capsule line, plus one AI line naming the change.

### 5.7 Layout density follows the month

`INTERFACE_EVOLUTION.md` already defines layout density tiers driven by `visualRefinement`
(0.15 / 0.35 / 0.55 / 0.75). Tie a minimum tier to the Usership month so that the UI visibly
condenses over the year, even for a lighter user:

| Months | Minimum density tier | Feel |
|---|---|---|
| 0–Ⅱ | breathable | Few surfaces, a lot of air (Day 1 sketch) |
| Ⅲ–Ⅴ | comfortable | Insights arrive |
| Ⅵ–Ⅷ | compact | Mirror and indexes; the board starts to look like a cockpit |
| Ⅸ–Ⅺ | dense | Self-authored routines and lexicon |
| Ⅻ | instrument | The full LOT® AI personal OS (the Machiavelli layout) |

Engagement can push the tier *ahead* of the month, but the month never pulls it back.

---

## 6. THE MONTH-12 TARGET: `/u/machiavelli` AS THE EVOLVED STATE

The demo account (`src/server/routes/public-api.ts:747`) already shows what a fully evolved
account looks like. Each of its fields maps to the month it unlocks:

| Demo field | Unlocks at | Notes |
|---|---|---|
| `memoryStory` (paragraph) | Ⅰ (private) · Ⅲ Chapter (public) | Demo's paragraph = what a Codex Epigraph + opening reads like |
| `soundDescription`, weather, local time | Day 1 | Ambient, not earned |
| `psychologicalProfile.archetype` + description | Ⅳ | "The Strategist" |
| `coreValues` (5) | Ⅳ shows 3 · Ⅵ shows 5 | |
| `emotionalPatterns` | Ⅵ Mirror | |
| `selfAwarenessLevel` | Ⅷ | demo: 87 |
| `behavioralCohort`, `behavioralTraits` | Ⅸ | demo: "Renaissance Polymaths" |
| `patternStrength[]` (top 5 with counts) | Ⅷ | demo: Strategic thinking 842 … |
| `correlatedIndexes` (composite, trend) | Ⅷ | demo composite 92.4, ascending |
| `boardProfile` (member #, citizenSince, activity) | Ⅰ (member #) → Ⅻ (full) | `activity.memoriesCompiled / journalEntries / activeDays` = the year's totals |
| `weatherStation`, `wallet` (Legacy tag) | Ⅻ | Legacy unlocks are the month-12 reward |
| `tags: ['Usership', 'Legacy']` | `Legacy` added at Ⅻ | |

### 6.1 Calibration

Machiavelli's numbers (2,847 answers, 1,469 notes, 842 active days) are a multi-year legend,
not a one-year target. A healthy **Year Ⅰ** ends near **≈ 345 check-ins · ≈ 290 Log entries
· ≈ 540 self-care clicks · ≈ 300 active days**. The demo shows the person where the road
leads after Year Ⅰ.

### 6.2 `/u/user` public profile evolution (opt-in fields only)

```
Day 1   Name · city · time · weather · sound · "Usership · Month 0"
Ⅲ      + Chapter I teaser · seals strip ■■■□□□□□□□□□
Ⅳ      + Archetype
Ⅵ      + Core values · emotional patterns
Ⅷ      + Pattern strength · correlated indexes
Ⅻ      + Epigraph header · full board profile · Legacy widgets · "LOT® AI" mark
```

### 6.3 Cumulative compression counter (the year in one number)

```
COMPRESSED · 3,418 entries → 12 capsules → 3 chapters → 1 codex → 1 line
```
Shown under the Months Unlocked grid at month 12 and on the Codex cover.

---

## 7. BADGE SERIES: THE TWELVE SEALS (Codex v34 proposal)

New category `usership_seal`, earned **only** by Usership tenure (time) and decorated by density
(engagement). It extends the v33 total of 843 badges by **+12 seals + 4 act badges + 1 meta = 17**,
for **860**.

| ID | Seal | Name | Symbol | Rarity | Unlock message |
|---|---|---|---|---|---|
| `usership_m01` | Ⅰ | Imprint | `·` | common | ↳ First imprint sealed · |
| `usership_m02` | Ⅱ | Signal | `:` | common | ↳ Signal found in the noise : |
| `usership_m03` | Ⅲ | Pattern | `∴` | uncommon | ↳ The pattern holds ∴ |
| `usership_m04` | Ⅳ | Archetype | `∷` | uncommon | ↳ You have been named ∷ |
| `usership_m05` | Ⅴ | Cadence | `⁘` | rare | ↳ Rhythm over intensity ⁘ |
| `usership_m06` | Ⅵ | Mirror | `⁙` | rare | ↳ Half the year looks back ⁙ |
| `usership_m07` | Ⅶ | Routine | `⌘` | epic | ↳ Care becomes structure ⌘ |
| `usership_m08` | Ⅷ | Depth | `≋` | epic | ↳ Rare air ≋ |
| `usership_m09` | Ⅸ | Practice | `✦` | legendary | ↳ The habit holds ✦ |
| `usership_m10` | Ⅹ | Lexicon | `❖` | legendary | ↳ The system speaks your words ❖ |
| `usership_m11` | Ⅺ | Threshold | `◈` | mythic | ↳ One door left ◈ |
| `usership_m12` | Ⅻ | Codex | `⟁` | cosmic | ↳ The Codex is written ⟁ |
| `usership_act_1…4` | — | Act I–IV Complete | `[▣□□□]`→`[▣▣▣▣]` | uncommon → mythic | ↳ Chapter N is written |
| `lot_ai_online` | — | LOT® AI | `◉` | cosmic | ↳ LOT® AI online ◉ |

Water/architecture variants follow the existing `waterSymbol` / `architectureSymbol` pattern
(e.g. Ⅰ water `∘` / architecture `├─` … Ⅻ water `≋≋≋` / architecture `╬═╬`).

---

## 8. IMPLEMENTATION MAP (for the build session)

| # | Change | File(s) | Size |
|---|---|---|---|
| 1 | Record `usershipStartedAt` when the Usership tag is added; backfill from first paid event / tag date | `models/user.ts`, admin tag edit route, migration | S |
| 2 | `getUsershipMonth(user)`: anniversary-based month index, frozen while lapsed | `src/shared/utils` | S |
| 3 | `sealUsershipMonth()` job: on each anniversary, compress logs → capsule, write `Log{event:'usership_month_sealed', metadata:{n, grade, ratio, capsule, affirmation, counts}}` | `scheduled-jobs.ts`, new `server/utils/usership-memory.ts` | M |
| 4 | Widen compression inputs past `answer` (notes, check-ins, self-care, intentions) | reuse `generateMemoryStory` prompt scaffolding in `memory.ts` | M |
| 5 | Chapter and Codex compressors (months 3/6/9/12) | `usership-memory.ts` | M |
| 6 | `GET /api/usership/timeline` → months[], chapters[], codex | `routes/api.ts` | S |
| 7 | `MonthsUnlockedWidget`, `MemoryCapsuleWidget`, `ChapterWidget`, `CodexWidget`, `MirrorWidget` | `src/client/components/` | M |
| 8 | Fix `MonthlyPulseWidget` (usership clock, month-0 welcome, affirmation) | `MonthlyPulseWidget.tsx` | S |
| 9 | Seal badges (Codex v34) | `utils/badges.ts` | S |
| 10 | Per-month feature gating (`$featureUnlocks` reads usership month in addition to engagement) | `stores/evolution`, `utils/interfaceEvolution.ts` | M |
| 11 | Public profile fields by month (§6.2) | `routes/public-api.ts` | S |
| 12 | Monthly email: Usership capsule replaces the generic narrative for paid users | `monthly-summary.ts` | S |

**Design principles to hold during the build**
1. **Paid months never lock.** Engagement shapes depth (density grade), never access.
2. **Nothing decays.** Lapsed months freeze; returning users pick up where they left. *"The system remembers."*
3. **Store sealed capsules, don't regenerate them.** A sealed capsule is a record and must not change.
4. **Every number shown is real.** Ratios and counts come from Log rows, never estimates.
5. **Quiet first, rich later.** Day 1 has three surfaces; month 12 has the full OS. Each month adds 1–3 visible things, never more.

---

## 9. OPEN QUESTIONS FOR S-2

1. **Clock source:** use the Usership tag date, the Stripe/payment start, or a manual admin field? (Recommendation: the tag date, with an admin override.)
2. **Existing Usership members** already past month 1: backfill capsules from historic logs (one-time job), or start them at month Ⅰ with a "prologue" capsule?
3. **Public Chapters:** on by default for public profiles, or opt-in? (Recommendation: opt-in. The Epigraph is the only public-by-default item, and only if `showMemoryStory` is on.)
4. **Codex PDF:** free deliverable at month 12, or a printed physical edition as an upsell?
5. **Price of record:** the docs list $50, $99 and $4.99 for Usership. Which is canonical for the 12-month term? The capsule copy and the Codex cover will name the term.
6. **AI engine for compression:** current multi-engine fallback (Together / Gemini / Mistral / Claude / OpenAI) or one fixed engine so the voice stays the same across all 12 capsules? (Recommendation: fixed engine for capsules, so tone stays the same all year.)

---

## 10. DOCS SWEEP DIGEST

| Area | Source docs | Takeaway applied in this spec |
|---|---|---|
| Tiers & gating | `About.tsx` Field Manual "Usership Tiers"; `Settings.tsx` L617; `SubscribeWidget.tsx`; `LOT-FEATURE-INVENTORY-2026.md` | Usership is tag-based. Settings already states a **12-month term**, so the 12-seal arc fits the product as sold |
| Compression doctrine | `docs/technical/MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md` (Virtuous Compression Cycle, §8 Story Generation); `docs/corporate/LOT-AI-PRODUCT-BRIEF.md` (LOG → OBSERVE → COMPRESS → ASK → COMPRESS AGAIN); `story-generator.ts` caches `user.metadata.lastMemoryStory` | The Compression Ladder (§3) is this doctrine on a monthly clock. Sealed capsules extend the single cached story into a 12-entry archive |
| Weekly / monthly reviews | `weekly-summary.ts`, `monthly-summary.ts`, `scheduled-jobs.ts` | The seal job reuses this pipeline; capsule replaces the generic narrative for paid users |
| Check-in & self-care | `EmotionalCheckIn.tsx` (8 moods, morning/evening/moment, "LOT AI leads in morning + evening"); `SelfCareMoments.tsx` (Breathe/Release/Ground/Observe/Connect) | Day-1 and month-by-month self-care palette uses the existing five; evening check-in enters at Ⅶ |
| Badges | `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v33.md` (843), `BADGE_PROGRESSION_PREVIEW.md`, `badges.ts` milestone ladder | No month/tenure badge exists below 3 years, so the Twelve Seals fill a real gap. ASCII sigils, `↳` copy and rarities follow house rules |
| Progression systems | `INTERFACE_EVOLUTION.md` (density tiers), OS version, assembly phases, RPG L1–100, Goal Journey | §5.7 binds density to the month. OS version and assembly phase are reused as pace markers, not replaced |
| Month-12 milestone | `docs/corporate/LOT_QI46_ENGINE.md` (Month 12 Quantum Cube delivery) | The Codex and LOT® AI unlock land on the same month 12 milestone |
| Style | `docs/technical/LOT-STYLE-GUIDE.md`; `docs/benchmark/LOT-LEXICON.md`, `LOT-DOCTRINE.md` | Monospace, opacity hierarchy, label-cycling widgets, "Done."-style copy, no emoji. All widget specs in §5 follow this |
| Demo account | `public-api.ts` L745–905; `LOT-FEATURE-INVENTORY-2026.md` L429 | Used as the month-12 target state (§6) |

**Inconsistencies found during the sweep (flagged, not changed):**
- Usership price differs between docs: $50/mo (`About.tsx`, `LOT_SYSTEMS_BRIEF.md`), $99/mo × 12 (`Settings.tsx`, `SubscribeWidget.tsx`, demo wallet) and $4.99 (an older white paper).
- `MonthlyPulseWidget` counts from `joinedAt`, not from the Usership start date (§1).
- The month counter is client-side only. No server-side Usership month exists.

---

## 11. SESSION DELTA

```
Files added   : docs/LOT-SR-20261209-USERSHIP-12.md
Code changed  : none (architecture / product session)
Build         : n/a (docs only, no source touched)
Next session  : Build items 1–3 + 8 (clock, month index, seal job, Pulse fix) → first visible seal
```

---
_LOT SYSTEMS CORPORATION · Session LOT-SR-20261209 · S-2_
