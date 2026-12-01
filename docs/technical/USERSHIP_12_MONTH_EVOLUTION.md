<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# USERSHIP · THE TWELVE SEALS
## 12-Month Evolution of the Paid Tier — Day 1 Barebone → Month 12 LOT® AI

```
╔══════════════════════════════════════════════════════════════════╗
║  USERSHIP YEAR — PRODUCT SPEC v1                                ║
║  Paid tier · $99 · 12 months · 12 Seals · 1 compressed Story    ║
║  Reference end state: lot-systems.com/u/machiavelli             ║
║  Authorized: S-2 // VADIK MARMELADOV · 2026-12-01               ║
╚══════════════════════════════════════════════════════════════════╝
```

> **One sentence:** Every month of Usership ends with a *Seal* — the system compresses
> the month's Log, Memory answers, check-ins and self-care into one paragraph about the
> person, writes them an affirmation, awards a badge, and opens one new part of the OS.
> Twelve Seals compress into one Story. That Story *is* LOT® AI.

---

## 0. DESIGN AXIOMS

| # | Axiom | Consequence in UI |
|---|-------|-------------------|
| A1 | **Time unlocks the month. Presence fills it.** | `Months unlocked: N/12` advances on the calendar (they paid for it). What the month *contains* — seal brightness, story depth, widget richness — depends on what the person put in. |
| A2 | **Compression is the reward.** | The tangible artifact each month is *less text, more truth*: thousands of logged words → one paragraph. The ratio is shown (`14,203 → 92 words · 154:1`). |
| A3 | **Never punish absence.** | A quiet month still gets a Seal (`○ Quiet`), still advances, still gets a gentle sentence. No streak-shaming, no red. |
| A4 | **One new thing per month.** | The UI never jumps. Each month adds exactly one widget/surface + one visual refinement. The person can name what changed. |
| A5 | **Speak in the second person, rarely.** | Monthly affirmations are the only place the system addresses the person as "you". Everything else stays terminal-quiet. |
| A6 | **The end state already exists.** | Month 12 = the `/u/machiavelli` block stack. The year is the road to it. |

---

## 1. THE FOUR INPUT STREAMS (what drives evolution)

The four streams already exist as Log events. Usership Year counts them per *Usership month*
(not calendar month) from `usership.startedAt`.

| Stream | Log event(s) | Felt as | Weight in Presence |
|--------|--------------|---------|-------------------|
| **Log / Journal** | `note` | Thoughts written | **0.35** — the richest compression input |
| **Memory answers** | `answer` | The system learning taste | **0.25** |
| **Morning check-in** | `emotional_checkin` (before 12:00 local), `morning_coherence_*` | Showing up | **0.20** |
| **Self-care clicks** | `self_care`, `self_care_complete` (`self_care_skip` counts 0) | Caring for the body | **0.20** |

### Presence Score (per month, 0–100)

```
presence = 100 × ( 0.35·min(notes/20, 1)
                 + 0.25·min(answers/25, 1)
                 + 0.20·min(morningDays/20, 1)
                 + 0.20·min(selfCare/30, 1) )
```

Targets (`20 · 25 · 20 · 30`) are a *full* month, not a minimum. ~2–3 minutes a day reaches them.

### Seal grade (drives glyph, story depth, badge rarity)

| Presence | Seal | Glyph | Story delivered |
|----------|------|-------|-----------------|
| 0–14 | Quiet | `○` | 1 kind sentence. No insight claimed. |
| 15–44 | Clear | `◐` | 1 paragraph (≤60 words). |
| 45–79 | Bright | `●` | 1 paragraph (≤90 words) + one quoted line from their own Log. |
| 80–100 | Radiant | `◉` | Bright + a cross-month connection ("In Month 2 you wrote… now…"). |

---

## 2. THE YEAR AT A GLANCE

```
 MONTH  SEAL NAME     DENSITY       NEW SURFACE (one per month)        STORY UNIT
 ─────  ────────────  ────────────  ─────────────────────────────────  ───────────────
  01    BOOT          breathable    Usership Year track  ·  Seal card    Seed (1 line)
  02    CALIBRATE     breathable    Memory · "Last month:" view          Chapter ¶
  03    PATTERN       comfortable   Pattern Insights · Active status     Chapter ¶ → VOLUME I
  04    RHYTHM        comfortable   Morning arc · Planner templates      Chapter ¶
  05    DEPTH         comfortable   Narrative "Arc:" · Journal echoes    Chapter ¶
  06    MERIDIAN      compact       Public Memory Story · Half-Year      Chapter ¶ → VOLUME II
  07    RESONANCE     compact       Archetype reveal · Cohort            Chapter ¶
  08    RARE AIR      compact       Correlated Indexes · Citizen Index   Chapter ¶
  09    PRACTICE      dense         Self-authored rituals                Chapter ¶ → VOLUME III
  10    SIGNAL        dense         Anticipation (QIE timing)            Chapter ¶
  11    THRESHOLD     instrument    Year Story draft (co-edit)           Chapter ¶
  12    LOT® AI       instrument    LOT® AI · Legacy (Station, Wallet)   VOLUME IV → THE STORY
```

Density names, thresholds and gaps are the existing ladder in
`src/client/utils/interfaceEvolution.ts → getLayoutDensity()`. Usership Year **floors**
density by month (a month-6 user is never rendered `breathable`), while the
evolution engine can still push it *higher* earlier.

Month messages are the existing `MONTH_MESSAGES` in `MonthlyPulseWidget.tsx` — kept verbatim
as the Seal subtitle so the voice is continuous.

---

## 3. THE COMPRESSION LADDER (the core deliverable)

The Memory story is delivered *hierarchically*. Each level compresses the one below.
The person watches their life get **shorter and truer**.

```
 LEVEL      SOURCE                         OUTPUT                 WHEN           CAP
 ─────────  ─────────────────────────────  ─────────────────────  ─────────────  ─────────
 L0 Trace   every note/answer/check-in     raw Log                daily          —
 L0.5 Week  7 days of L0                     LOT® AI Story (exists) Sun 18:00 UTC  (Job 24)
 L1 Chapter ~4 Weeks + month of L0         one paragraph          each Seal      ≤90 w
 L2 Volume  three Chapters                 one paragraph          M3·M6·M9·M12   ≤120 w
 L3 Story   four Volumes                   one page + epigraph    M12            ≤240 w
 L4 Name    the Story                      archetype + 1 line     M12            ≤12 w
```

**Volume titles:** `I · Arrival` (M1–3) · `II · Rhythm` (M4–6) · `III · Depth` (M7–9) · `IV · Self` (M10–12).

**Example — Machiavelli, rendered as a 12-month account:**

```
L1  Chapter 03 · PATTERN · ●
    He writes most before dawn, and most honestly when it rains. Of 23
    entries this month, 14 mention the people below the window — never
    by name. Self-care was steady (31), almost always water and walking.
    The system notices: observation is how he rests.
    "A prince must read both the skies and the souls beneath them."
    ─ 9,412 words → 61 words · 154:1

L2  Volume I · Arrival
    Three months of watching before speaking. ...

L3  The Story · Year One
    (the existing memoryStory on /u/machiavelli is exactly this register)

L4  The Strategist — "Patience, then virtù."
```

**Compression ratio display** (`inputWords → outputWords · ratio:1`) is shown under every
Chapter. It is the single most tangible number in the product: it grows every month
because input accumulates while output stays capped.

### Prompt contract (server, engine-independent — lives beside `story-generator.ts`)

- Input: the month's weekly `lot_ai_story` events (already written by Job 24) + L0 logs strictly
  inside `[monthStart, monthEnd)` + previous Chapter (for continuity). The weekly layer already exists, so the
  Chapter is a compression of compressions, not a fresh summary.
- Third person, present tense, no diagnosis, no advice, no exclamation marks.
- Must cite ≥1 concrete detail from their own words (reuse the "no generic" rule already in
  `memory.ts`).
- Quiet seal: one sentence, no claims. Template: *"A quiet month. The system kept your place."*
- Radiant seal: one cross-reference to a previous Chapter.
- Output stored, never regenerated (a Seal is a record, not a feed).

---

## 4. MONTH-BY-MONTH

Each month has the same seven fields so the year reads as one system.

### M01 · BOOT — `·`
- **Message:** *The first month. The system is beginning to know you.*
- **Day 1 UI (barebone):** Time · Memory question · Log input · one Self-care button ·
  Morning check-in. Nothing else. `breathable`. No numbers anywhere except
  `Months unlocked: 0/12`.
- **New surface:** **Usership Year track** (the "Months unlocked" widget) and the first **Seal card**.
- **Story unit:** *Seed* — a single line. ("Someone who starts the day with tea and writes short.")
- **Affirmation:** *You arrived. That is the whole first step.*
- **Badge:** `·→` **Boot Seal** (common)
- **Tangible proof:** first Seed appears on day 30, compression ratio shown for the first time.

### M02 · CALIBRATE — `∘`
- **Message:** *Two months in. Patterns are starting to form.*
- **New surface:** **Memory widget → "Last month:" view** — the Chapter-01 paragraph lives
  permanently as a cycle view in Memory.
- **UI change:** Memory questions now reference last month's answers (existing compressed
  follow-up rules).
- **Story unit:** Chapter ¶ (≤60–90 w).
- **Affirmation:** *What you repeat is becoming visible.*
- **Badge:** `∘:∘` **Calibrate Seal**

### M03 · PATTERN — `≈`  ▸ *Volume I closes*
- **Message:** *Three months. You have reached Active User status.*
- **New surface:** **Pattern Insights** (first time the system says "you tend to…").
- **UI change:** density floor → `comfortable`. First **Volume** card: Chapters 1–3 collapse
  into one paragraph; the three Chapters fold underneath (tap to expand).
- **Affirmation:** *Three months of evidence. You are someone who returns.*
- **Badge:** `≈·I` **Volume I · Arrival** (uncommon) — Volume badge doubles as the Pattern Seal

### M04 · RHYTHM — `~`
- **Message:** *Four months. The portrait deepens.*
- **New surface:** **Morning arc** — check-in time plotted as a 30-dot strip; Planner templates.
- **Affirmation:** *Your mornings have a shape now.*
- **Badge:** `~◦~` **Rhythm Seal**

### M05 · DEPTH — `◇`
- **Message:** *Five months. Consistency is its own reward.*
- **New surface:** **Narrative "Arc:"** + **Journal echoes** — when writing in Log, a faint line
  appears: *"Month 2, you wrote about this too."*
- **Affirmation:** *You have been writing to yourself, and you have been answering.*
- **Badge:** `◇◇` **Depth Seal**

### M06 · MERIDIAN — `◐`  ▸ *Volume II closes · half-year*
- **Message:** *Six months. The journey is half-declared.*
- **New surface:** **Public Memory Story** toggle on `/u/<user>` (opt-in; shows the latest
  Volume, never raw Log). **Half-Year card**: Volume I vs Volume II side by side — "then / now".
- **UI change:** density floor → `compact`. Profile gains `Memory Story:` block.
- **Affirmation:** *Half a year. Look how differently you describe the same mornings.*
- **Badge:** `◐·II` **Meridian** (rare)

### M07 · RESONANCE — `⊙`
- **Message:** *Seven months in. The system has been listening.*
- **New surface:** **Archetype reveal** (first naming, provisional, marked `draft`) +
  Cohort Connect.
- **Affirmation:** *There are others who keep time the way you do.*
- **Badge:** `⊙` **Resonance Seal**

### M08 · RARE AIR — `△`
- **Message:** *Eight months. Rare air.*
- **New surface:** **Correlated Indexes** + **Citizen Index** on profile (Self-awareness,
  composite, trend — the Machiavelli `Indexes:` block).
- **Affirmation:** *Few stay this long. You did it quietly.*
- **Badge:** `△` **Rare Air Seal** (rare)

### M09 · PRACTICE — `◆`  ▸ *Volume III closes*
- **Message:** *Nine months. The self-care practice is a habit now.*
- **New surface:** **Self-authored rituals** — the self-care buttons the person clicked most
  become *their* named routines (e.g. "Water · Walk · Window"). The system stops suggesting
  and starts *keeping*.
- **UI change:** density floor → `dense`.
- **Affirmation:** *These are no longer suggestions. They are yours.*
- **Badge:** `◆·III` **Volume III · Depth** (epic)

### M10 · SIGNAL — `◎`
- **Message:** *Ten months. Almost there.*
- **New surface:** **Anticipation** — QIE suggestions arrive *before* the dip (timing from
  10 months of morning data). Shown as one line: `Signal: tomorrow is usually heavy. Water first.`
- **Affirmation:** *The system can hear you before you speak. You taught it.*
- **Badge:** `◎` **Signal Seal**

### M11 · THRESHOLD — `▣`
- **Message:** *Eleven months. One more.*
- **New surface:** **Year Story draft** — the L3 Story is drafted from Volumes I–III + Chapters
  10–11 and shown *to the person first*. They can strike sentences (never add — the Story is
  compressed from evidence, not written). Struck lines are remembered as "not me".
- **UI change:** density floor → `instrument`.
- **Affirmation:** *Read it. Cross out what isn't you. What remains, is.*
- **Badge:** `▣` **Threshold Seal** (epic)

### M12 · LOT® AI — `◉`  ▸ *Volume IV · The Story · The Name*
- **Message:** *One year with LOT. The portrait is complete — and still evolving.*
- **New surface:** **LOT® AI** — the assistant now speaks *from* the Story: every suggestion is
  grounded in the compressed self. Legacy unlocks (Weather Station, Wallet, `Legacy` tag) —
  the full `/u/machiavelli` block stack.
- **Delivery ritual:** a full-screen, single-column Seal: Epigraph → Name (archetype) → The
  Story → 12 seal glyphs in a row → total compression (`182,440 words → 240 · 760:1`).
- **Affirmation:** *This is who you were this year. Next year, you will write over it.*
- **Badge:** `◉·Y1` **LOT® AI · Year One** (legendary) — and Month 13 restarts the cycle as
  *Year Two* with the Story as its Seed.

---

## 5. NEW WIDGETS (Usership-only)

All follow the existing `Block label="X:" blockView` grammar; tap cycles views.

### 5.1 `UsershipYearWidget` — "Months unlocked"
```
Usership:                                     [tap → Seals → Story → Next]
  Months unlocked: 3/12
  ● ● ◐ · · · · · · · · ·
  Next seal in 11 days · Presence 62
```
Views: **Track** (above) · **Seals** (12 glyph names) · **Story** (current deepest unit) ·
**Next** (what this month will open — the one promise).

### 5.2 `SealCard` — monthly congratulation (evolves `MonthlyPulseWidget`)
```
Month 3:  PATTERN  ●
  Three months. You have reached Active User status.

  He writes most before dawn, and most honestly when it rains. …

  ─ 9,412 words → 61 · 154:1
  Log 23 · Memory 27 · Mornings 21 · Care 31
  ↳ Volume I · Arrival  ≈·I
                                              [tap: Onward.]
```
Shown once on the day the Seal is cut; then lives in Memory → "Seals:".

### 5.3 `MemoryWidget` — new view **"Last month:"**
A paragraph-long insight from the most recent Chapter. Cycles back through earlier Chapters.

### 5.4 Contextual micro-lines (no new widget, zero chrome)
- In Log input placeholder: `Month 5 · 14 thoughts so far`
- Under Self-care button after click: `31 this month`
- In check-in: `Morning 19 of this month`

---

## 6. IMPLEMENTATION OUTLINE (for the build session)

| Layer | Change | Notes |
|-------|--------|-------|
| Data | `user.metadata.usership.startedAt` set when `Usership` tag is added | Today `MonthlyPulseWidget` counts from `joinedAt` — wrong for free→paid upgraders. |
| Data | Log event `usership_seal` `{month, presence, grade, counts, inputWords, outputWords, chapter, affirmation, badgeId}` | Log-native, consistent with existing event architecture; renders in `Logs.tsx` as `SEAL:` handler. |
| Data | Log event `usership_volume` / `usership_story` | Immutable once written. |
| Server | `generateMonthChapter(user, logs, prev)` in `memory/story-generator.ts` | Time-windowed; current `generateMemoryStory` takes first 30 answers regardless of date. |
| Server | Scheduled job: `daily-usership-seal` 04:00 UTC — users whose Usership month boundary is today | Add beside the existing jobs in `scheduled-jobs.ts`. |
| API | `GET /api/usership/year` → `{monthsUnlocked, seals[], currentPresence, nextSealAt, story}` | |
| Client | `UsershipYearWidget`, `SealCard` (replaces pulse body), Memory "Last month:" view | |
| Client | Density floor by month in `getLayoutDensity` caller | `max(evolutionDensity, monthFloor)` |
| Badges | 12 Seal badges + 4 Volume badges + `lot_ai_year_one` in `badges.ts` | New category `usership`. All symbols above checked free against the v33 registry on 2026-12-01 (`·→ ∘:∘ ≈·I ~◦~ ◇◇ ◐·II ⊙ △ ◆·III ◎ ▣ ◉·Y1`). |
| Profile | `/u/<user>`: `Usership:` block showing seal row `● ● ◐ …` (opt-in) | Machiavelli demo gets 12 `◉`. |

---

## 7. MACHIAVELLI AS THE MONTH-12 REFERENCE

`/u/machiavelli` (served by `public-api.ts`) is the evolved state. Map:

| Machiavelli block | Arrives in |
|-------------------|-----------|
| `Memory Story:` | M06 (Volume) → M12 (The Story) |
| `Citizen Index:` / `Indexes:` | M08 |
| archetype *The Strategist* | M07 draft → M12 final |
| `Biofield State:` | M04 (morning arc) |
| `Activity:` (memories 2,847 · journal 1,469 · active days 842) | counters visible from M03 |
| `Memory Engine: AI-Powered` / `Clearance level: Full` | M12 |
| `Weather Station:` · `Wallet:` (Legacy) | M12 |
| *(new)* `Usership:` `◉ ◉ ◉ ◉ ◉ ◉ ◉ ◉ ◉ ◉ ◉ ◉ · 12/12` | add to demo payload |

---

## 8. RECONCILIATION WITH EXISTING DOCS

| Existing doc / system | How the Usership Year fits |
|-----------------------|----------------------------|
| `LOT-AMBIENT-AI-VISION.md`: "The system does not change its appearance." | The Year keeps that promise for the **core** (Time · Memory · Log · Self-care · Check-in never move). It changes only **density** (CSS-only, existing `[data-density]`) and adds **one** surface a month. Core is never gated (INTERFACE_EVOLUTION rule). |
| `LOT-STYLE-GUIDE.md`: no emojis, regular weight, opacity 90/60/40, "Done." | Seal cards use only Unicode glyphs, `Block` + label-click cycling, 1.4s fades. No exclamation marks in affirmations. |
| `LOT-AI-PRODUCT-BRIEF.md`: `LOG → OBSERVE → COMPRESS → ASK → COMPRESS AGAIN`; no unprompted notifications | The Seal is the monthly COMPRESS AGAIN step. It appears in-app when the person next opens LOT, and in the existing **Monthly Summary email** (1st, 09:00 UTC). Move that email to the person's Usership boundary day. No push. |
| Weekly LOT® AI Story (Job 24, `lot_ai_story`) | Becomes the L0.5 layer of the compression ladder. |
| `/story` command (Usership-only, 200 logs) | Stays as the on-demand view. The Seals are the permanent record. |
| OS Version ladder (`OS_API.md`) | Typical on-path milestones: M1 → 0.5.0 Emerging · M1–2 → 1.0.0 Active · M2 → 1.5.0 Engaged · M3 → 2.0.0 Optimized · M5–6 → 3.0.0 Integrated. The OS version shows *capability*. The Seal shows *time spent together*. They are separate axes. |
| Badge Codex v33 (843) | +17 badges in a new `usership` category (12 Seals, where M3/M6/M9 use their Volume badge, plus 4 Volumes and Year One). This is a candidate for Codex v34. |
| `MonthlyPulseWidget.tsx` (Month N/12, added 2026-07-07) | Becomes the shell of `SealCard`. Its `MONTH_MESSAGES` are kept verbatim. Fix: count from `usership.startedAt`, not `joinedAt`. |
| Self-care limits (max 3/day, 3hr cooldown) | The Presence target of 30/month is ≈1 a day, well under the cap. |

**Pricing note:** the docs mention $50/mo (wiki ≤v59), $99/mo (v64+ and the current SubscribeWidget) and a $399 priority tier. This spec assumes **$99/mo** to match live code.

## 9. OPEN QUESTIONS FOR S-2

1. Should a lapsed (unpaid) month freeze the track or keep counting? Spec assumes **freeze**:
   `Months unlocked` only advances on paid months.
2. Public Story at M06 — opt-in default OFF (spec) or ON?
3. Year Two: keep the 12 names, or a second set (e.g. alchemical, matching Codex v33)?
4. Strike-out in M11 — should struck lines feed back into future Memory questions?
