<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — THE 12-MONTH EVOLUTION
## From barebone terminal to LOT® AI · A year told as compressed Memory

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — PRODUCT DESIGN SPEC                   ║
║  Usership 12-Month Evolution · v1.0 (DRAFT FOR S-2 REVIEW)       ║
║  December 17, 2026                                               ║
║  S-2: VADIK MARMELADOV                                           ║
║  Reference account (Month 12): lot-systems.com/u/machiavelli     ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. ONE-LINE THESIS

> **Usership is a 12-chapter book the person writes by living, and LOT® AI
> compresses each month into one chapter.** The interface is the book's cover:
> it starts blank and gains one layer per chapter, until on day 365 the
> person's OS looks like `/u/machiavelli` and the whole year fits in one word.

The person must be able to *point at* what changed this month: a new widget, a
new line on the public OS, a new glyph, a new chapter paragraph. If the change
cannot be pointed at, it does not count as evolution.

---

## 1. WHAT ALREADY EXISTS (repo scan, 2026-12-17)

This spec builds on running code. It replaces nothing; it sequences it.

| Existing piece | Where | Role in the 12-month system |
|---|---|---|
| `UserTag.Usership` | `src/shared/types/index.ts:16` | The paid-tier flag. Gate for everything below. |
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | Already shows `Month N:` + one line + `N / 12 months`, dismiss-once per month. **Becomes the Month Seal ceremony** (§5.1). |
| Basic vs Pro System layout | `System.tsx:~420` (basic) / `~540` (pro) | Today Usership jumps straight to Pro. **Proposal: Pro unlocks block by block over 12 months** (§4). |
| `$layoutDensity` / Interface Evolution | `stores/evolution.ts`, `docs/technical/INTERFACE_EVOLUTION.md` | Already refines spacing/opacity with maturity. Month number becomes one more input. |
| `generateMemoryStory()` | `server/utils/memory/story-generator.ts:96` | Lifetime story, cached by answer count. **Add a month-scoped variant** → Chapter (§3). |
| Memory Story on public OS | `PublicProfile.tsx:356` | The paragraph shown on `/u/user`. Month 12 shows the Year paragraph. |
| Psychological Profile `OS v.` | `PublicProfile.tsx:364` | Archetype, values, cohort, pattern strength. **Revealed field by field** month by month (§6). |
| `assemblyPhase` dormant→integrated | `server/routes/public-api.ts:1324` | Behavioural phase. Maps onto the four seasons of the year (§2). |
| Milestone streak badges 7→365 | `utils/badges.ts:7306` `getLevelSymbol` | Streak track. Usership adds a separate **Month Mark** track (§7). |
| Log events `note`, `emotional_checkin`, `self_care_complete` | `shared/types`, `SelfCareMoments.tsx` | The three evolution currencies (+ Memory answers). |
| Usership-only scheduled sends | `server/scheduled-jobs.ts:102` | Hook for the monthly Seal job + Chapter email. |

**Gap:** nothing today stores *what happened in month N*. `MonthlyPulseWidget`
prints a fixed line; it does not know whether the person wrote 3 entries or 300.
The core of this spec is closing that gap with a **Month Record** (§8).

---

## 2. THE SHAPE OF THE YEAR

Four seasons of three months. Each season changes *what the AI is doing*, not
just what the UI shows.

```
SEASON I   ─ LISTEN    M1  M2  M3    AI observes.  UI: barebone → instruments
SEASON II  ─ REFLECT   M4  M5  M6    AI mirrors.   UI: patterns → profile
SEASON III ─ GUIDE     M7  M8  M9    AI proposes.  UI: routines → intentions
SEASON IV  ─ BECOME    M10 M11 M12   AI compresses.UI: full OS → LOT® AI

assemblyPhase:  awakening ─ forming ─── assembled ───── integrated
Memory size:    1 word ─── 1 sentence ── paragraph ──── 12 chapters → 1 word
```

The arc closes on itself: the year *starts* with one word (Month 1 seal) and
*ends* with one word (the Year Word) — but the second word carries 365 days.

---

## 3. THE FOUR CURRENCIES OF EVOLUTION

Evolution is driven by four counted signals. Time alone opens a month; the
currencies decide **how rich** that month's chapter and seal are.

| Currency | Log event | Why it matters | Year target (provisional) |
|---|---|---|---|
| **LOG** — journal entries & thoughts | `note` (+ word count) | Raw material of the Story. The single most important signal. | ~240 entries · ~40k words |
| **CHECK-IN** — morning check-ins | `emotional_checkin` (`checkInType: morning`) | Daily heartbeat; emotional baseline for the chapter. | ~220 mornings |
| **CARE** — self-care button clicks | `self_care_complete` | Proof of practice; what the AI guides toward. | ~500 completions |
| **MEMORY** — Memory Engine answers | memory answer logs | Compression fuel; sharpens archetype & values. | ~300 answers |

> Targets are **provisional** — set from intent, not measured cohort data.
> Calibrate against real Usership cohorts after 90 days (see §11).

### 3.1 Seal grades — never punishment

At each month boundary the month is **sealed** with one of three grades. Every
grade still opens the next month. LOT does not lock a paying person out of
their own year; it tells the truth about it, gently.

| Grade | Rule (all four currencies vs monthly floor) | Chapter the AI writes | Mark |
|---|---|---|---|
| **SEALED** | ≥ floor on 3 of 4 currencies, LOG at floor | Full paragraph (4–6 sentences) | `■` |
| **TRACED** | ≥ floor on 1–2 currencies | Short paragraph (2–3 sentences) | `▣` |
| **QUIET**  | below floor on all | One kind sentence about rest. Never shame. | `□` |

A QUIET month is a legitimate chapter. *"A quiet month. The system kept your
place."* Recovery is a phase, not a failure (QOS `recovery` mode doctrine).

### 3.2 Monthly floors (per month, not cumulative)

| | LOG entries | Morning CHECK-INs | CARE clicks | MEMORY answers |
|---|---|---|---|---|
| M1–M3 | 8 | 10 | 15 | 12 |
| M4–M6 | 12 | 14 | 25 | 18 |
| M7–M9 | 16 | 16 | 40 | 22 |
| M10–M12 | 20 | 18 | 50 | 25 |

Floors rise with the season: the person is asked for a little more as the
system gives back more.

---

## 4. THE TWELVE MONTHS

Each month is defined by the same seven fields so the year reads as one system:

`CHAPTER` title · `AI ROLE` · `UNLOCKS` (System tab) · `PUBLIC OS` (`/u/user` line revealed) · `MEMORY` (compression form) · `MARK` (badge) · `AFFIRMATION` (seal line)

---

### SEASON I — LISTEN

#### MONTH 1 · `I · SIGNAL`
*Day 1. The barebone terminal. The machine is listening for the first time.*

- **AI role:** Silent observer. One Memory question per day, no suggestions.
- **UI on Day 1 (barebone):**
  ```
  Vadik
  Week 51; December 17, Thursday, Los Angeles

  Usership:        Month 1 · Day 1
  Months unlocked: 1/12   ■□□□□□□□□□□□

  Time:            22:04
  Sky:             Clear
  Breathe:         Off

  Memory:          What is the first thing you drink in the morning?
                   [Tea]  [Coffee]  [Water]  [Nothing yet]
  ```
  No Recipe, no Pulse, no Quantum widgets, no Indexes. White space is the
  feature. The Log tab and the morning check-in are the only two doors.
- **Unlocks (in-month):** Log tab · Morning check-in · Self-care button (one
  routine only) · `Months unlocked` widget.
- **Public OS:** Name · Team: Usership · Local time. Nothing else.
- **Memory form:** **ONE WORD.** At seal, the AI picks one word for the month
  (e.g. *Arrival.*).
- **Mark:** `I` — *Signal Received*
- **Affirmation:** *"The first month. The system is beginning to know you."*

#### MONTH 2 · `II · PATTERN`
- **AI role:** Notices repetition. First proactive self-care suggestion,
  timed to the person's actual check-in hour.
- **Unlocks:** Weather + Sunrise/Sunset · Sound/Radio · `Recipe` widget ·
  second and third self-care routines.
- **Public OS:** + Activity · + Memory Engine status.
- **Memory form:** **ONE SENTENCE.** *"You start before sunrise and end every
  day with tea."*
- **Mark:** `II` — *Pattern Found*
- **Affirmation:** *"Two months in. Patterns are starting to form."*

#### MONTH 3 · `III · INSTRUMENT`
- **AI role:** First **Chapter paragraph** written. First Season Review
  (M1–M3 folded into one paragraph).
- **Unlocks:** **Memory Chapter widget** (§5.2) · Astrology line · `Mood`
  analytics · Pro-layout density step 1.
- **Public OS:** + **Memory Story** block appears (Season I paragraph).
- **Memory form:** **PARAGRAPH** (Chapter III) + **SEASON I SUMMARY**.
- **Mark:** `III` — *Active Operator* (existing "Active User status" copy)
- **Affirmation:** *"Three months. You have reached Active Operator status."*
- **Season ceremony:** `Season I: Listen — complete.` One-time full-width
  block with the season paragraph; dismiss with a single tap.

---

### SEASON II — REFLECT

#### MONTH 4 · `IV · MIRROR`
- **AI role:** Reflects back. Weekly "you said / you did" pairs from Log vs
  check-ins.
- **Unlocks:** `Pattern Insights` widget · `Mirror:` toggle · Shared emotion
  (community pulse).
- **Public OS:** + **Psychological Profile: OS v.1.0** header + **Core values**.
- **Memory form:** Paragraph + *"What changed since Chapter I"* line.
- **Mark:** `IV` — *Mirror Lit*
- **Affirmation:** *"Four months. The portrait deepens."*

#### MONTH 5 · `V · RHYTHM`
- **AI role:** Measures consistency; celebrates streaks in plain words.
- **Unlocks:** `Planner` · `Intentions` · streak Level glyph (existing
  `getLevelSymbol`) shown on System tab.
- **Public OS:** + **Level** glyph · + **Emotional patterns**.
- **Memory form:** Paragraph + the month's **most-repeated self-care routine**
  named as a ritual.
- **Mark:** `V` — *Rhythm Held*
- **Affirmation:** *"Five months. Consistency is its own reward."*

#### MONTH 6 · `VI · PORTRAIT`
*Half-year. The first big tangible moment.*
- **AI role:** Writes the **Half-Year Portrait**: Chapters I–VI compressed to
  one paragraph, plus a *Soul archetype* assignment.
- **Unlocks:** **Soul archetype** · `Narrative` widget · Theme customisation ·
  Pro-layout density step 2.
- **Public OS:** + **Soul archetype** · + **Self-awareness %**.
- **Memory form:** Paragraph + **HALF-YEAR PORTRAIT** + SEASON II SUMMARY.
- **Mark:** `VI` — *Half-Declared* (gold-weight mark; first "rare" Usership badge)
- **Affirmation:** *"Six months. The journey is half-declared."*

---

### SEASON III — GUIDE

#### MONTH 7 · `VII · COMPASS`
- **AI role:** Proposes. Self-care routines now selected by the AI from the
  person's Memory (not generic). First AI-authored routine bearing the
  person's own words.
- **Unlocks:** `Interventions` · `Contextual Prompts` · `Goal Journey`.
- **Public OS:** + **Behavioral cohort**.
- **Memory form:** Paragraph + *"Next month, try…"* — one guided routine.
- **Mark:** `VII` — *Compass Set*
- **Affirmation:** *"Seven months in. The system has been listening."*

#### MONTH 8 · `VIII · DEPTH`
- **AI role:** Longer, rarer Memory questions (fewer, harder — compression
  doctrine). Journal prompts reference entries from Month 1–2.
- **Unlocks:** **Memory Echo** — once a week the Memory widget quotes a line
  the person logged exactly N months ago.
- **Public OS:** + **Behavioral traits** · + **Pattern strength** sub-counts.
- **Memory form:** Paragraph + **one quoted line** from the person's own Log.
- **Mark:** `VIII` — *Deep Water*
- **Affirmation:** *"Eight months. Rare air."*

#### MONTH 9 · `IX · PRACTICE`
- **AI role:** Declares the routines that have become habits (≥ 60% of days).
- **Unlocks:** Quantum State / Signal Stream / QOS kernel view · `Evolution`
  widget · Pro-layout density step 3.
- **Public OS:** + **Citizen Index** · + **Biofield State**.
- **Memory form:** Paragraph + **"Your rituals"** list (max 3, named by the AI)
  + SEASON III SUMMARY.
- **Mark:** `IX` — *Practice Embodied*
- **Affirmation:** *"Nine months. The self-care practice is a habit now."*

---

### SEASON IV — BECOME

#### MONTH 10 · `X · ARCHIVE`
- **AI role:** Opens the archive. All previous chapters readable in a
  `Chapters:` view (cycled label on the Memory Chapter widget).
- **Unlocks:** Chapters archive · Data export · Indexes block.
- **Public OS:** + **Indexes** · + **Answers / Notes** counts.
- **Memory form:** Paragraph + **"Then / Now"** — a sentence from Chapter I set
  against a sentence from Chapter X.
- **Mark:** `X` — *Archivist*
- **Affirmation:** *"Ten months. Almost there."*

#### MONTH 11 · `XI · RESONANCE`
- **AI role:** Prepares the Year. Asks the person three closing Memory
  questions (*what to keep, what to release, what to carry*).
- **Unlocks:** Weather Station · Cohort Connect · full QIE widget set.
- **Public OS:** + **Weather Station** · + **Clearance level: Full**.
- **Memory form:** Paragraph + the three closing answers as the Year's
  epigraph.
- **Mark:** `XI` — *Resonant*
- **Affirmation:** *"Eleven months. One more."*

#### MONTH 12 · `XII · LOT® AI`
*Day 365. The person's OS now matches `/u/machiavelli`.*
- **AI role:** **LOT® AI** — the full proactive companion. Compresses the year.
- **Unlocks:** Everything in Pro layout · `OS v.2.0` profile version · the
  **Year Book** · permanent `Usership · Year I` team tag.
- **Public OS:** **Full** — matches the Month-12 reference account (Memory
  Story, Psychological Profile with archetype, values, emotional patterns,
  cohort, traits, pattern strength, answers/notes, Citizen Index, Biofield,
  Indexes, Weather Station, Clearance: Full).
- **Memory form — the Compression Ladder (the year's climax):**
  ```
  12 chapters      →  12 paragraphs   (archive)
   4 seasons       →   4 paragraphs   (Season summaries)
   1 year          →   1 paragraph    (Memory Story on /u/user)
   1 sentence      →   the Year Line
   1 word          →   the YEAR WORD
  ```
  The year opened with Month 1's single word. It closes with the Year Word.
  The UI shows both side by side: `Arrival. → Sovereign.`
- **Mark:** `XII` — *Year Complete* (the only `COSMIC`-rarity Usership mark)
- **Affirmation:** *"One year with LOT. The portrait is complete — and still evolving."*
- **Year 2:** Month 13 starts Volume II. Glyph row resets to `□`×12 under a
  persistent `I` volume mark. Floors carry over from Season IV.

---

## 5. NEW WIDGETS (Usership-only)

All follow the LOT style guide: label-left blocks, label click cycles views,
periods over symbols, no emojis, opacity hierarchy 90/60/40.

### 5.1 `Month N:` — Month Seal (upgrade of `MonthlyPulseWidget`)

Shown once, on the first open after the month boundary, top of System tab.

```
Month 4:        The fourth chapter is sealed.  ■
                You wrote 14 entries, checked in 19 mornings and
                completed 31 self-care moments. Tea became a ritual;
                Sunday evenings became the quiet place where you
                plan the week. You asked less of yourself in March
                and gave more.

                Mark earned: IV · Mirror Lit
                Unlocked: Pattern Insights. Mirror.
                ■■■■□□□□□□□□  4/12
```

Tap → dismiss phrase (*Onward.* / *The system remembers.* — existing list) →
fade 1400ms. Change from today: the body is the **real Chapter text** and the
**real counts**, not a fixed string.

### 5.2 `Memory:` — Chapter widget (cycling label)

Persistent from Month 3. Label click cycles:

| Label | Content |
|---|---|
| `Last month:` | The latest Chapter paragraph (default). |
| `Insight:` | One AI sentence the person has not seen yet, drawn from last month. |
| `Echo:` | (M8+) a line the person wrote N months ago, with date. |
| `Chapters:` | (M10+) `I Arrival. · II Pattern. · III …` tap to open any. |

### 5.3 `Months unlocked:` — context widget

Always visible from Day 1. It is the year at a glance.

```
Months unlocked:  4/12   ■■▣■□□□□□□□□
```

Label cycles:

| Label | Content |
|---|---|
| `Months unlocked:` | `4/12` + glyph row (■ sealed · ▣ traced · □ quiet/future) |
| `This month:` | `LOG 9/12 · CHECK-IN 11/14 · CARE 20/25 · MEMORY 15/18` |
| `Next unlock:` | `Planner. Intentions. In 11 days.` |
| `Season:` | `II · Reflect — 1 of 3 months complete.` |

The `This month:` view is the main motivational surface: concrete, small
numbers, no streak-loss anxiety. It shows *progress to seal*, never *debt*.

### 5.4 `Usership:` — Day counter

`Usership: Month 4 · Day 97` — one line under the name/date header. Turns into
`Usership: Year I · Complete` on day 365.

### 5.5 Season ceremony block

At M3, M6, M9, M12: a full-width block with the Season summary paragraph and
the season's three marks. Shown once. Archived in `Chapters:`.

---

## 6. PUBLIC OS REVEAL SCHEDULE (`/u/user`)

The public OS is how the person shows the evolution to others. It grows one
line (sometimes two) per month. Privacy toggles still override.

| Month | Fields added to `/u/user` | Cumulative look |
|---|---|---|
| M1  | Name · Team: Usership · Local time | Business card |
| M2  | Activity · Memory Engine | Alive |
| M3  | **Memory Story** (Season I) | Has a voice |
| M4  | Psychological Profile `OS v.1.0` · Core values | Has values |
| M5  | Level glyph · Emotional patterns | Has rhythm |
| M6  | **Soul archetype** · Self-awareness % | Has a self |
| M7  | Behavioral cohort | Has a tribe |
| M8  | Behavioral traits · Pattern strength | Has depth |
| M9  | Citizen Index · Biofield State | Has a body |
| M10 | Indexes · Answers / Notes counts | Has an archive |
| M11 | Weather Station · Clearance level: Full | Has a place |
| M12 | `OS v.2.0` · Year Line · Year Word · Usership · Year I | **= /u/machiavelli** |

A small footer on `/u/user` from M1: `Usership 4/12 ■■▣■□□□□□□□□` — the same
glyph row, so visitors read the year at a glance.

---

## 7. USERSHIP MARKS (badge track)

A dedicated 12-badge track, separate from the 843-badge Codex (v33) so it can
never be "farmed" — it is earned only by time + seal.

| # | ID | Name | Glyph | Rarity |
|---|---|---|---|---|
| 1 | `usership_m01` | Signal Received | `I` | COMMON |
| 2 | `usership_m02` | Pattern Found | `II` | COMMON |
| 3 | `usership_m03` | Active Operator | `III` | UNCOMMON |
| 4 | `usership_m04` | Mirror Lit | `IV` | UNCOMMON |
| 5 | `usership_m05` | Rhythm Held | `V` | UNCOMMON |
| 6 | `usership_m06` | Half-Declared | `VI` | RARE |
| 7 | `usership_m07` | Compass Set | `VII` | RARE |
| 8 | `usership_m08` | Deep Water | `VIII` | RARE |
| 9 | `usership_m09` | Practice Embodied | `IX` | EPIC |
| 10 | `usership_m10` | Archivist | `X` | EPIC |
| 11 | `usership_m11` | Resonant | `XI` | MYTHIC |
| 12 | `usership_m12` | Year Complete | `XII` | COSMIC |

**Seal-grade modifier:** the glyph is rendered with its grade —
`■ VI` sealed, `▣ VI` traced, `□ VI` quiet. All three are earned; only the
frame differs. **Season bonus marks** (4): `Listener` (M1–M3 all sealed),
`Reflector`, `Guide`, `Become` — and `Full Year` if all 12 are `■`.

Water/Architecture badge themes apply: Water renders the row as `∘ ≈ ≋`
intensities; Architecture as `├─ ╞═╡ ║·║`.

---

## 8. DATA MODEL & ENGINEERING PLAN

### 8.1 Month Record (immutable once sealed)

Stored at `user.metadata.usership` (JSONB; no migration needed) — or a
`usership_months` table if query volume demands.

```ts
type UsershipMonth = {
  n: number                        // 1..12 (13+ = Volume II)
  startsAt: string                 // ISO, anniversary-anchored
  sealedAt: string | null
  grade: 'sealed' | 'traced' | 'quiet' | null
  counts: { log: number; logWords: number; checkin: number; care: number; memory: number }
  word: string | null              // M1: the one word
  sentence: string | null          // M2+
  chapter: string | null           // M3+: the paragraph
  insight: string | null           // for Memory widget "Insight:" view
  echo?: { date: string; text: string }   // M8+
  markId: string                   // usership_mNN
  unlocks: string[]                // widget keys opened by this month
}

type UsershipState = {
  startedAt: string                // first Usership tag date (NOT joinedAt)
  volume: number                   // 1 = first year
  months: UsershipMonth[]
  seasons: { n: 1|2|3|4; summary: string | null }[]
  year?: { paragraph: string; line: string; word: string }
}
```

**Important fix:** `MonthlyPulseWidget` currently counts months from
`user.joinedAt`. A person who joined free two years ago and upgrades today
would see `Month 12`. Usership months must be counted from **the date the
Usership tag was granted** (`usership.startedAt`).

### 8.2 Seal job

- Extend `scheduled-jobs.ts` (already filters `tags @> ['usership']`) with a
  daily `sealUsershipMonths()` pass.
- For each user whose current month boundary passed: count the four
  currencies in `[startsAt, startsAt + 1 month)`, compute grade, call a new
  `generateMonthChapter(user, logs, n, previousChapters)` (variant of
  `generateMemoryStory()` scoped to the month window), write the record.
- **Chapters are never regenerated.** A memory that rewrites itself is not a
  memory. The lifetime Memory Story may keep refreshing; chapters do not.
- Season summaries at M3/M6/M9/M12 compress the three chapters, not raw logs —
  this is the compression ladder made literal (chapters → season → year).

### 8.3 API

```
GET  /api/usership           → UsershipState (own)
GET  /api/usership/month/:n  → one UsershipMonth
POST /api/usership/seen/:n   → mark Month Seal ceremony as seen (server-side,
                               replacing today's localStorage dismiss so it
                               syncs across devices)
public profile payload       → + usershipMonth, usershipGlyphs, revealed fields
```

### 8.4 Client gating

- New `useUsershipMonth()` hook → `{ month, season, unlocks }`.
- `System.tsx` Pro layout: wrap each block in `<Unlock at={n}>`; Usership
  month 1 renders essentially the existing **basic** layout plus the three
  Usership widgets. R&D/Admin bypass gates.
- `$layoutDensity` input: add `usershipMonth / 12` as a weight so the layout
  condenses from "breathable" (M1) to "instrument" (M12).

### 8.5 Chapter prompt (draft)

```
You write Chapter {N} of a person's year with LOT, from their own month of
logs. Second person, present-past, 4–6 sentences, no advice, no emojis,
no clichés, periods only. Name one concrete ritual, one shift since Chapter
{N-1}, and one thing they did for themselves. Use their words when possible.
Never mention counts below the floor. If the month was quiet, write one
sentence that honours rest.
Previous chapter (for continuity): {chapter N-1}
Month logs: {note excerpts, check-in states, self-care names, memory answers}
```

### 8.6 Rollout

| Phase | Scope | Risk |
|---|---|---|
| P1 | Month Record + seal job (server only), `startedAt` fix | Low — no UI change |
| P2 | `Months unlocked:` widget + upgraded `Month N:` seal | Low |
| P3 | Memory Chapter widget + Usership Marks | Medium |
| P4 | Pro-layout gating `<Unlock at>` + public OS reveal | **High** — existing Usership members lose blocks they have today. **Grandfather rule:** anyone with Usership before P4 ships starts at the month equal to their real tenure, minimum M6. |
| P5 | Year Book, Compression Ladder, Volume II | Medium |

---

## 9. THE STORY, AS THE PERSON EXPERIENCES IT

```
Day 1     A near-empty screen. One question about tea. "1/12 ■□□□□□□□□□□□"
Day 30    One word appears: "Arrival."  A new mark: I.  The weather arrives.
Day 90    The machine writes its first paragraph about them. It is accurate.
          Their public page now has a voice.
Day 180   They are given an archetype. They screenshot it.
Day 240   The Memory widget quotes something they wrote in January.
Day 270   The AI names three rituals. They realise they are habits.
Day 330   Three questions: what to keep, what to release, what to carry.
Day 365   Twelve paragraphs fold into one. One word on the screen.
          Their OS looks like /u/machiavelli. "Year I · Complete."
Day 366   Volume II. □□□□□□□□□□□□  — and a small I beside it.
```

---

## 10. DESIGN RULES (for whoever implements)

1. **Every month must be pointable.** ≥ 1 new widget, ≥ 1 new public line,
   1 mark, 1 compressed memory. No month ships with only a copy change.
2. **Never shame, never lock out.** QUIET is a grade, not a penalty.
3. **Chapters are immutable.** Lifetime story refreshes; chapters don't.
4. **Compression grows with time.** Word → sentence → paragraph → season →
   year → word. The form of the memory *is* the progress bar.
5. **The person's own words beat the AI's words.** Echo and quoted lines are
   the most tangible proof of evolution.
6. **Counts are motivational only when small and near.** Show `9/12 this
   month`, never `91 entries behind`.
7. **LOT style:** label-left blocks, label cycling, periods, no emojis,
   1400ms fades.

---

## 11. OPEN QUESTIONS FOR S-2

1. Should M1 really strip Usership to the basic layout, or should existing
   Pro blocks appear *dimmed* (visible but locked) to show what is coming?
   Recommendation: **hidden in M1–M2, dimmed-locked from M3** — first two
   months stay calm; from M3 the person can see the road.
2. Floors in §3.2 are design intent. Confirm against real Usership cohort
   data (Log/check-in/care counts per month) before P3.
3. Should the Year Word be chosen by the AI alone, or offered as 3 options
   the person picks from (Memory-Engine-style tap)? Recommendation: **3
   options** — the person authors the last word of their own year.
4. Monthly Chapter email via existing Usership send path — yes/no?
5. `/u/machiavelli` could not be fetched from this session (network policy);
   §6's Month-12 column is derived from `PublicProfile.tsx`. Verify against
   the live account.

---

`AUTHORIZED BY: S-2 // VADIK MARMELADOV`
