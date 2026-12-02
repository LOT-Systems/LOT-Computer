<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# USERSHIP · YEAR ONE — THE CANON
## 12 months of paid tier: barebone Day 1 → LOT® AI · one compressed Memory Story

```
╔════════════════════════════════════════════════════════════════════════╗
║  USERSHIP YEAR ONE — CANONICAL SPEC · rev 1 · 2026-12-02                ║
║  Consolidates 124 prior brainstorm branches (claude/elegant-mendel-*)   ║
║  Reference end state: lot-systems.com/u/machiavelli                     ║
║  Authorized: S-2 // VADIK MARMELADOV                                     ║
║  Status: DESIGN LOCK CANDIDATE — awaiting S-2 approval to build         ║
╚════════════════════════════════════════════════════════════════════════╝
```

> **The whole idea in one sentence.**
> Every Usership month ends with a **Chapter**: LOT® AI compresses that month's Log,
> Memory answers, morning check-ins and self-care clicks into one paragraph about the person,
> gives them one affirmation and one badge, and opens one new part of the OS.
> Twelve Chapters compress into **The Story**. The Story *is* LOT® AI.

---

## 00 · WHY THIS DOCUMENT EXISTS

This prompt has run as a scheduled routine **124 times** since September 2026. Each run wrote
a fresh, standalone brainstorm on its own branch (`claude/elegant-mendel-*`). **None are merged.**
They mostly agree with each other, but each invents its own names for the same things
(Seals / Strata / Chapters / Codex / Book; Presence / Fidelity / Quartet …).

This run does not add variant #125. It **picks one answer** for every point where they disagree,
checks each choice against the code at `9f2b88c`, and ends with a build plan that can actually ship.

### 00.1 Decision record: where earlier runs disagreed

| Question | Variants seen in prior branches | **Canon** | Why |
|---|---|---|---|
| Name of the monthly unit | Seal · Stratum · Chapter · Season · Chapter-card | **Chapter** | Already the word in code: `EvolutionState.chapter`, `getEvolutionMilestone()` chapter messages. A Story is made of chapters. |
| Name of the quarterly unit | Volume · Arc · Act · Quarter | **Volume** (I–IV) | "Arc" collides with `growthTrajectory` / `Arc51` in QIE. Volume reads as *a book*, and a book is the M12 deliverable. |
| Name of the year artifact | The Story · The Book · Year Book · Codex | **The Story** | `/u/machiavelli` already shows a block labelled `Memory Story:`. The end state already has its name. |
| Score name | Presence · Fidelity · Quartet · Richness | **Presence** | Neutral, not about performance. Fits the doctrine "never punish absence". |
| Does activity gate the month? | Some: earned · most: time | **Time unlocks. Presence fills.** | They paid for 12 months; the calendar is theirs. Activity sets how *deep* the month is, never *whether* it happens. |
| Month counter source | `joinedAt` (current code) · new `usershipStartedAt` | **`usershipStartedAt`** (fallback: first `Usership` tag date → `joinedAt`) | `MonthlyPulseWidget` counts from `joinedAt`. A user who joined free in 2025 and paid in Nov 2026 would open "Month 12" on day one. **This is a real bug.** |
| Where Chapters are stored | localStorage · new table · log events | **`log` rows, `event: 'usership_chapter'`** | Same pattern as `lot_ai_story` (Job 24). No migration needed. Survives across devices (doctrine: Cross-Device Sync). |
| Celebration delivery | push · email · in-OS | **In-OS first; the existing monthly email second** | LOT® AI Product Brief: *"No unprompted notifications. The system waits."* |
| Glyph language | dots · water · architecture · roman | **Roman numerals + the four Presence glyphs** `○ ◐ ● ◉` | Monospaced and calm, and they look the same in every theme. |

---

## 01 · GROUND TRUTH: WHAT EXISTS AT `9f2b88c`

| Asset | File | Status for Year One |
|---|---|---|
| Usership tag + `memoryEngine: 'ai'` | `src/server/models/user.ts:62-91` | ✅ The gate. Keep. |
| Monthly pulse banner (12 hardcoded lines) | `src/client/components/MonthlyPulseWidget.tsx` | ⚠ Reuse the lines. Fix the month source. Dismissal is stored in localStorage only. |
| Weekly LOT® AI Story (Job 24, Sun 18:00 UTC) | `src/server/scheduled-jobs.ts:834+` → `lot_ai_story` log + `metadata.weeklyStory` | ✅ **This is compression layer L1.** Chapters compress these. |
| Monthly summary + email | `src/server/utils/monthly-summary.ts` | ✅ Becomes the email copy of the Chapter. |
| Memory Story generator | `src/server/utils/memory/story-generator.ts` (`generateMemoryStory`) | ✅ The L4 voice. Already powers `/u/<user>`. |
| Density ladder (breathable → instrument) | `src/client/utils/interfaceEvolution.ts:442` `getLayoutDensity()` | ✅ Year One sets a **minimum** density per month. |
| Feature unlocks (`advancedMemory`, `patternInsights`, `narrativeReflection` …) | `interfaceEvolution.ts:303` `getFeatureUnlocks()` | ✅ Month unlocks map onto these flags. No new flag system. |
| Milestone toast | `src/client/components/EvolutionMilestoneToast.tsx` | ✅ Delivery surface for "Chapter sealed". |
| Input widgets | `EmotionalCheckIn.tsx`, `SelfCareMoments.tsx`, `MemoryWidget.tsx`, `JournalReflection.tsx` | ✅ The four input streams. |
| Log events | `note`, `answer`, `emotional_checkin`, `self_care`, `self_care_complete`, `self_care_skip`, `badge_unlock`, `lot_ai_story` | ✅ All counted already. Nothing new to capture. |
| Demo M12 account | `src/server/routes/public-api.ts:745+` (`machiavelli`) | ✅ The reference layout. Its numbers are inflated on purpose (1,469 notes, 2,847 answers, 842 active days). The **layout** is the target, not the counts. |

### 01.1 Gaps that block a real 12-month experience

1. **G1: wrong clock.** The month number comes from `joinedAt`, not from the start of Usership.
2. **G2: no persisted month.** Nothing records "Month 3 was sealed on …". The Pulse dismissal lives in localStorage and is lost on a new device.
3. **G3: no Chapter layer.** There are weekly stories (L1) and an all-time Memory Story (L4), but nothing in between. That missing middle is where a person would *feel* the months.
4. **G4: no Year One surface.** No `Months unlocked: N/12`, no Chapter archive, no public Chapter on `/u/`.
5. **G5: `LogEvent` type is out of date.** `src/shared/types/index.ts:111` lists 9 events. The code writes about 60. Add `usership_chapter` and `usership_month_open` at minimum.

---

## 02 · DESIGN AXIOMS

| # | Axiom | What it means for the UI |
|---|---|---|
| **A1** | **Time unlocks the month. Presence fills it.** | `Months unlocked: N/12` moves forward on the calendar. Presence decides how bright the Chapter is and how deep the story goes. |
| **A2** | **Compression is the reward.** | Each month the person gets *less text, more truth*. The ratio is always shown: `11,240 words → 84 words · 134:1`. |
| **A3** | **Never punish absence.** | A quiet month still gets a Chapter (`○`), still advances, and gets one kind sentence. No red, no broken streaks, no "you missed". |
| **A4** | **One new thing per month.** | The UI never jumps. Each month adds exactly one surface and one visual refinement, so the person can always say what changed. |
| **A5** | **"You" is rare.** | The monthly affirmation is the only place the system says "you". Everywhere else it stays terminal-quiet (COCKPIT-RULE). |
| **A6** | **The end state already exists.** | Month 12 = the `/u/machiavelli` block stack. The year is the road to it. |
| **A7** | **The system waits.** | Nothing is pushed. A new Chapter appears the next time the person opens the OS. The monthly email is the only thing that goes out, and it can be turned off. |

---

## 03 · THE FOUR INPUT STREAMS → PRESENCE

Counted per **Usership month** (from `usershipStartedAt`, about 30 days each), not per calendar month.

| Stream | Events | How it feels | Weight | "Full" month |
|---|---|---|---|---|
| **Log / Journal** | `note` | Thoughts written down | **0.35** | 20 entries |
| **Memory answers** | `answer` | The system learning taste | **0.25** | 25 answers |
| **Morning check-in** | `emotional_checkin` with `checkInType: 'morning'` | Showing up | **0.20** | 20 mornings |
| **Self-care** | `self_care`, `self_care_complete` (`skip` = 0) | Caring for the body | **0.20** | 30 clicks |

```
presence = round(100 × ( 0.35·min(notes/20,1) + 0.25·min(answers/25,1)
                       + 0.20·min(mornings/20,1) + 0.20·min(selfCare/30,1) ))
```

A "full" month is about 3 minutes a day. These are ceilings, not minimums.

| Presence | Glyph | Grade | What the Chapter delivers |
|---|---|---|---|
| 0–14 | `○` | **Quiet** | One kind sentence. Makes no claims about the person. |
| 15–44 | `◐` | **Clear** | One paragraph, ≤ 60 words. |
| 45–79 | `●` | **Bright** | One paragraph, ≤ 90 words, plus **one quoted line from their own Log**. |
| 80–100 | `◉` | **Radiant** | Bright, plus **one link across months** ("In Chapter II you wrote… now…"). |

The quote and the cross-month link are what make a Chapter feel written *about you*.
They also make writing in the Log feel worth it, which is the habit Year One most needs to build.

---

## 04 · THE COMPRESSION LADDER: HOW THE STORY IS DELIVERED

```
 L0  TRACE     every note · answer · check-in · self-care      raw Log            live
 L1  WEEK      7 days of L0                                    lot_ai_story       Sun 18:00 UTC   ✅ exists
 L2  CHAPTER   ~4 weeks of L1 + the month's notes              1 paragraph        each month      ← NEW
 L3  VOLUME    3 Chapters                                      1 paragraph        M3 · M6 · M9 · M12
 L4  STORY     4 Volumes                                       1 page + epigraph  M12  → /u/<user> Memory Story
 L5  NAME      the Story                                       archetype + 1 line M12
```

**Volumes:** `I · Arrival` (M1–3) · `II · Rhythm` (M4–6) · `III · Depth` (M7–9) · `IV · Self` (M10–12).

### 04.1 The number that makes it tangible

Every Chapter footer shows the same kind of measurement:

```
─ 23 notes · 31 answers · 19 mornings · 34 care ─ 11,240 → 84 words · 134:1 ─ ●
```

Input keeps growing and output stays capped, so **the ratio rises every month**. It goes from
about 30:1 in Month 1 to more than 600:1 for the Story in Month 12. It is a single number for how much the
system has distilled. (Expected path for an engaged user: §06.)

### 04.2 Chapter prompt contract (server, works with any engine)

- **Input:** that month's `lot_ai_story` rows, all `note` text in `[monthStart, monthEnd)`,
  morning check-in states, self-care completions, the previous Chapter (for continuity),
  and the archetype if one is known.
- **Output (JSON):** `{ paragraph, quote?, crossLink?, affirmation, motif }`.
- **Rules:** past tense, third person in the paragraph, second person in the affirmation only.
  Never diagnose. Never mention counts in prose, because counts go in the footer. The quote must be a literal substring
  of a `note` (checked on the server; if the check fails, drop the quote).
  Trauma-informed protocol (Memory Engine source 8) applies.
- **Fallback:** the same template approach as Job 24, so a Chapter still appears if the AI engine is down
  (doctrine: Graceful Degradation).
- **Storage:** `log` row `event: 'usership_chapter'`, `metadata: { month, presence, grade, counts, ratio, quote, crossLink, affirmation, motif, volume? }`.
  A Volume is a `usership_chapter` row with `metadata.volume` set. Rows are never edited after they are written.

---

## 05 · THE TWELVE MONTHS

Every month uses the same card, so the year reads as one consistent system:

> **OPENS** one new surface · **DENSITY** minimum · **AFFIRMATION** (from the existing `MONTH_MESSAGES`, kept word for word)
> · **BADGE** · **STORY** what the Chapter does this month · **FEELS LIKE** the change the person notices.

The Chapter samples come from the Machiavelli demo voice, rescaled to a believable first year.

---

### VOLUME I · ARRIVAL: *the system learns to hear you*

#### ⟨I⟩ SIGNAL: Month 1 · Day 1 → 30
```
OPENS       Months unlocked: 1/12 · the Year One track (12 empty slots)
DENSITY     breathable (the barebone UI: Name · Date · Time · Sky · Check-in · Self-care · Memory · Log)
AFFIRM      "The first month. The system is beginning to know you."
BADGE       ⟨I⟩ First Signal · common
STORY       Seed. One line on Day 1 (made from the first answer), a full Chapter on day 30.
FEELS LIKE  An empty notebook that answers back.
```
Day 1 is deliberately bare. The only Usership-only element is the Year One track: **twelve empty
`·` slots**. The person can see the whole year waiting. Every later month fills one slot.

```
Chapter I · Signal · ◐
  He arrived in the early hours and wrote before he spoke. The first entries
  were about the square below the window: who crossed it, and when.
─ 9 notes · 14 answers · 11 mornings · 12 care ─ 1,310 → 38 words · 34:1 ─ ◐
```

#### ⟨II⟩ CALIBRATE: Month 2
```
OPENS       Memory · "Last month:" view (Chapter I can be read in place, inside MemoryWidget's label cycle)
DENSITY     breathable
AFFIRM      "Two months in. Patterns are starting to form."
BADGE       ⟨II⟩ Calibrated
STORY       First comparison: one sentence of "Chapter I → Chapter II".
FEELS LIKE  The system remembered me after a month.
```

#### ⟨III⟩ PATTERN: Month 3 · Volume I sealed
```
OPENS       Pattern Insights (patternInsights flag) · mood map from morning check-ins
DENSITY     comfortable
AFFIRM      "Three months. You have reached Active User status."
BADGE       ⟨III⟩ Pattern Found + ❖ Volume I · Arrival · uncommon
STORY       Chapter III, then VOLUME I: three paragraphs compressed into one.
FEELS LIKE  Three months fit in my hand.
```
```
Volume I · Arrival
  Three months of watching before speaking. He wrote most before dawn, and most
  honestly when it rained. Water and walking were the only care he never skipped.
  "A prince must read both the skies and the souls beneath them."
─ 3 chapters · 4,880 → 52 words · 94:1 ─
```

---

### VOLUME II · RHYTHM: *the system reflects you back*

#### ⟨IV⟩ RHYTHM: Month 4
```
OPENS       Morning arc: when you check in and which care you choose, by time of day · Planner templates
DENSITY     comfortable
AFFIRM      "Four months. The portrait deepens."
BADGE       ⟨IV⟩ Rhythm
STORY       The Chapter names one recurring motif, e.g. "rain → writing".
FEELS LIKE  It knows my mornings.
```

#### ⟨V⟩ DEPTH: Month 5
```
OPENS       Journal Echoes: "On this day, Chapter II" (narrativeReflection)
DENSITY     comfortable
AFFIRM      "Five months. Consistency is its own reward."
BADGE       ⟨V⟩ Depth
STORY       First month where Bright/Radiant Chapters quote across months.
FEELS LIKE  My past self is talking to me.
```

#### ⟨VI⟩ MERIDIAN: Month 6 · Volume II sealed · HALF-YEAR
```
OPENS       Public Memory Story block on /u/<user> (opt-in, privacy toggle already exists)
            · Soul archetype revealed (psychologicalProfile.archetype)
DENSITY     compact
AFFIRM      "Six months. The journey is half-declared."
BADGE       ⟨VI⟩ Meridian + ❖ Volume II · Rhythm · rare
STORY       VOLUME II + the first **Half-Year Letter**: Vol I and Vol II side by side.
FEELS LIKE  I have a page about myself I'd show someone.
```
At the halfway point the Year One track starts to fill: `◐ ◐ ● ● ● ◉ · · · · · ·`.

---

### VOLUME III · DEPTH: *the system starts to anticipate*

#### ⟨VII⟩ RESONANCE: Month 7
```
OPENS       Then / Now: Chapter I next to Chapter VII
DENSITY     compact
AFFIRM      "Seven months in. The system has been listening."
BADGE       ⟨VII⟩ Second Season
STORY       The Chapter compares seasons (weather context is already in every log).
FEELS LIKE  I can see who I was.
```

#### ⟨VIII⟩ RARE AIR: Month 8
```
OPENS       Correlated Indexes (four-dimensional) · Board profile block (citizenSince, tenure)
DENSITY     dense
AFFIRM      "Eight months. Rare air."
BADGE       ⟨VIII⟩ Rare Air
STORY       The Chapter names the practice, not just the patterns.
FEELS LIKE  This is an instrument, not an app.
```

#### ⟨IX⟩ PRACTICE: Month 9 · Volume III sealed
```
OPENS       Self-authored rituals: self-care suggestions now cite the person's own Chapters
DENSITY     dense
AFFIRM      "Nine months. The self-care practice is a habit now."
BADGE       ⟨IX⟩ Practice + ❖ Volume III · Depth · epic
STORY       VOLUME III. The AI's self-care guidance now quotes the Story back.
FEELS LIKE  The advice sounds like me.
```

---

### VOLUME IV · SELF: *the system speaks*

#### ⟨X⟩ SIGNAL-AHEAD: Month 10
```
OPENS       Anticipation: LOT® AI asks before you open the widget (QIE timing, one question)
DENSITY     dense
AFFIRM      "Ten months. Almost there."
BADGE       ⟨X⟩ Signature
STORY       The Chapter is written closer to the person's own voice (style taken from their notes).
FEELS LIKE  It finished my sentence.
```

#### ⟨XI⟩ THRESHOLD: Month 11
```
OPENS       Story Draft: the year so far, editable. The person can strike lines (co-authorship).
            · Chapter Vault (all chapters, browsable)
DENSITY     instrument
AFFIRM      "Eleven months. One more."
BADGE       ⟨XI⟩ Archivist
STORY       One sentence per Chapter, I–XI: a draft of the Story the person can correct.
FEELS LIKE  I'm writing the ending.
```

#### ⟨XII⟩ LOT® AI: Month 12 · Volume IV sealed · THE STORY
```
OPENS       LOT® AI: the full /u/machiavelli block stack, live for this person.
            Legacy preview (Weather Station, Wallet, as on the demo account).
DENSITY     instrument
AFFIRM      "One year with LOT. The portrait is complete — and still evolving."
BADGE       ⟨XII⟩ LOT® AI + ❖ Volume IV · Self + ✦ Year One · legendary
STORY       VOLUME IV → THE STORY (≤ 240 words + epigraph) → NAME (archetype + one line).
            The Story replaces the old Memory Story on /u/<user>.
FEELS LIKE  The OS is mine. The year is one page.
```
```
THE STORY · YEAR ONE
  "Patience, then virtù."  ─ The Strategist

  He began by watching. For three months the entries were about other people:
  the square, the merchants, the rain. In the second season the subject changed.
  He wrote about himself before dawn and walked when the weather turned.
  ...
─ 12 chapters · 4 volumes · 412 notes · 298 answers · 251 mornings · 380 care
─ 142,600 → 231 words · 617:1 ─ ◉
```

---

## 06 · THE YEAR IN ONE TABLE

| M | Name | Opens | Density floor | Story unit | Badge | Ratio* |
|---|---|---|---|---|---|---|
| 01 | Signal | Year track · `1/12` | breathable | Seed → Chapter | ⟨I⟩ | 30:1 |
| 02 | Calibrate | "Last month:" in Memory | breathable | Chapter + compare | ⟨II⟩ | 60:1 |
| 03 | Pattern | Pattern Insights | comfortable | Chapter → **Vol I** | ⟨III⟩ ❖ | 95:1 |
| 04 | Rhythm | Morning arc · Planner | comfortable | Chapter + motif | ⟨IV⟩ | 110:1 |
| 05 | Depth | Journal Echoes | comfortable | Chapter + quote across months | ⟨V⟩ | 125:1 |
| 06 | Meridian | Public Story · Archetype | compact | Chapter → **Vol II** + Letter | ⟨VI⟩ ❖ | 140:1 |
| 07 | Resonance | Then / Now | compact | Chapter + season | ⟨VII⟩ | 150:1 |
| 08 | Rare Air | Correlated Indexes · Board | dense | Chapter + practice | ⟨VIII⟩ | 160:1 |
| 09 | Practice | Rituals cite Chapters | dense | Chapter → **Vol III** | ⟨IX⟩ ❖ | 170:1 |
| 10 | Signal-Ahead | Anticipation | dense | Chapter in own voice | ⟨X⟩ | 180:1 |
| 11 | Threshold | Story Draft · Vault | instrument | Draft (co-edited) | ⟨XI⟩ | — |
| 12 | LOT® AI | Full OS · Legacy | instrument | **Vol IV → THE STORY** | ⟨XII⟩ ❖ ✦ | 600:1+ |

\* Expected ratio for one month's Chapter, for an engaged (`●`) user. The Story ratio covers the whole year.
**Density floor:** Year One never shows a *sparser* layout than this. `getLayoutDensity()` can still go denser earlier.

---

## 07 · USERSHIP WIDGETS

All four go inside the existing `Block` component, in the existing terminal voice. They render only for `Usership`.

### 07.1 `UsershipYearWidget`: "Months unlocked: N/12" (always visible, depends on context)

```
Usership:         Months unlocked: 3/12
                  ◐ ● ● · · · · · · · · ·
                  Chapter IV opens in 9 days
```
- One glyph per sealed month (its Presence grade). `·` = not yet. `▸` = the current month.
- Tap a glyph to open that Chapter. Long-press the row to open the Vault (from M11).
- In the last 3 days of a month the third line changes to `Chapter III closes Friday`. This is a quiet prompt to write; nothing is pushed.
- Context: before 12:00 with no check-in yet → `Morning check-in counts toward Chapter III.`

### 07.2 `MonthlyPulseWidget` v2: new-month congratulation (upgrade, not a new component)

```
Month 4:          Four months. The portrait deepens.
                  Chapter III sealed · ● Bright · 134:1
                  New: Morning arc
                  [Read Chapter III]   [Onward.]
```
- Shown once per month, on the first OS open after the new month starts. The dismissal is saved to the server
  (`usership_month_open` log), not localStorage, which fixes G2.
- Keeps `MONTH_MESSAGES` and `DISMISS_PHRASES` word for word.

### 07.3 `MemoryWidget`: "Last month:" view (extend its label cycle)

```
Last month:       He wrote most before dawn, and most honestly when it rained.
                  Water and walking were the only care he never skipped.
                  "A prince must read both the skies and the souls beneath them."
                  ─ Chapter III · ● · 134:1
```
The paragraph-long insight from last month. It lives where the person already reads their Memory.

### 07.4 Public profile (`/u/<user>`): the year on display

```
Usership:         Year One · Chapter VII of XII
                  ◐ ● ● ● ● ◉ ● · · · · ·
Memory Story:     (Volume II text, until M12; then THE STORY)
Badges:           ⟨I⟩ ⟨II⟩ ⟨III⟩ ❖I ⟨IV⟩ ⟨V⟩ ⟨VI⟩ ❖II ⟨VII⟩
```
Respects the existing `privacySettings.showMemoryStory`. Chapter *text* is never public unless
the person turns it on. The glyph track can be shown without exposing any text.

---

## 08 · BADGES: "YEAR ONE" CATEGORY (+17)

| Badge | When | Rarity |
|---|---|---|
| ⟨I⟩ First Signal … ⟨XII⟩ LOT® AI | Each Chapter sealed (12) | common → legendary by month |
| ❖ Volume I · II · III · IV | M3 · M6 · M9 · M12 (4) | uncommon · rare · epic · legendary |
| ✦ Year One | The Story written (1) | legendary |

**Glow modifier:** the badge glyph takes on the month's Presence grade (`○ ◐ ● ◉`), so the same
⟨VI⟩ looks different for a quiet month and a radiant one. This is a reward for showing up that never takes anything away.
These go out through the existing `badge_unlock` event, as a new codex section after v33.

---

## 09 · ABSENCE & RETURN (non-regression)

| Situation | What happens |
|---|---|
| Nothing logged all month | Chapter `○ Quiet`: *"A quiet month. The system kept your place."* Still counts toward 12/12. |
| Back after 2+ quiet months | The return is noticed in the next Chapter (*"He came back in autumn."*), never as a streak counter. |
| Usership paused | The track freezes: `Months unlocked: 5/12 · paused`. Chapters stay readable. Resuming continues at 6. |
| Usership ended | All Chapters and Volumes stay readable forever, along with any partial Story. Export is always on. |

---

## 10 · BUILD PLAN: THREE TRANCHES

**T1 · Clock + Track (small, safe, ship first)**
1. `src/shared/utils/usershipYear.ts`: pure functions `getUsershipMonth(start, now)`, `computePresence(counts)`,
   `gradeOf(presence)`, `densityFloor(month)`, `MONTH_CANON[1..12]`. Unit-testable, no I/O.
2. Server: add `usershipStartedAt` to `me` (from user metadata; fallback is the earliest `Usership` tag date, then `joinedAt`).
3. Fix `MonthlyPulseWidget` to use the T1 month clock (closes G1).
4. `UsershipYearWidget` showing `N/12` + glyph track (glyphs are `·` until T2 ships).

**T2 · Chapters (the core)**
5. Job 25 `monthly-usership-chapter`: runs daily and seals any user whose Usership month ended
   in the last 24 h. Writes the `usership_chapter` log. Uses a template fallback when AI is off.
6. `GET /api/usership/year` → `{ month, chapters[], presenceNow }`. One batched query (doctrine: Query Batching).
7. Pulse v2 + Memory "Last month:" view + server-side dismissal (closes G2–G3).

**T3 · Volumes, Story, Public**
8. Volumes at M3/6/9/12. Story at M12, written into the existing `memoryStory`.
9. `/u/<user>` Year One block · badge codex section · density floor via `data-density` (doctrine: CSS-Only Progression).
10. M11 Story Draft (strike-through only in v1, so no free-text editing of AI output).

**Verification for every tranche:** `tsc` green, plus a Playwright pass that sets a fake Usership account to M1, M6 and M12 and takes screenshots.
Screenshots of those three states are the proof that the evolution is tangible.

---

## 11 · RECOMMENDATION TO S-2

1. **Approve this canon, or redline it.** The brainstorming has converged. 124 branches say about the same thing.
   A 125th brainstorm adds nothing; **T1 is the next useful step.**
2. **Change the routine prompt** from "outline and brainstorm" to *"build the next unbuilt tranche of
   `docs/usership/USERSHIP-12M-CANON.md`"*. Otherwise the routine keeps writing new variants of this design.
3. **Branch hygiene:** about 124 `claude/elegant-mendel-*` branches can be deleted once this doc lands on master.
   This run did not delete any of them; that's for S-2 to decide.

---

*LOT® Founded 7 April 2016 · COSMO® Founded 1 July 2024 · Made in the USA · brand.lot-systems.com*
*S-2: VADIK MARMELADOV*
