<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT® USERSHIP — 12-MONTH EVOLUTION
## From barebone OS to LOT® AI · a one-year Memory story you can see
### Session 2026-12-05 · Authorized: S-2 · Status: DESIGN SPEC v1 (brainstorm + structure)

---

## 0. HOW THIS SESSION FOLLOWED THE FRAMEWORK

| # | Step | What was done |
|---|------|---------------|
| 1 | Scan the repo | Branch `claude/elegant-mendel-n2u5qr` · HEAD `9f2b88c` (Badge Codex v33, 843 badges). Checked `src/client/components/*`, `src/server/models/user.ts`, `src/server/routes/public-api.ts` (Machiavelli demo), `src/server/utils/monthly-summary.ts`, `src/server/utils/memory.ts`, `src/client/utils/badges.ts`. |
| 2 | Read the .MDs | 381 .md files (~6.8 MB). Read in full: `README.md`, `docs/README.md`, `docs/wiki/LOT-WIKI-v87.md` §1–2, §9, §17–21, §27 (Usership entry), `docs/assembly/2026-06-30_LOT-assembly_widget-memory-engine-compression-loop.md`. Searched the rest for `usership`, `machiavelli`, `month`, `memory story`. The older assembly and SR files are versioned snapshots of the same wiki, so they were scanned, not read line by line. |
| 3 | Push with a detailed .MD | This file: `docs/usership/LOT-USERSHIP-12M-EVOLUTION.md`. |
| 4 | Focus | Making the compressed Memory story something the user can see and feel each month for 12 months (§4, §6, §7). |

**Live demo check:** `lot-systems.com/u/machiavelli` could not be reached from this session (the egress proxy returned 403). The Month 12 reference below comes from the hardcoded demo payload in `src/server/routes/public-api.ts:745–906`, which is the data that page shows.

---

## 1. WHAT EXISTS TODAY (SCAN FINDINGS)

| Asset | Location | Relevance to the 12-month arc |
|---|---|---|
| `UserTag.Usership` | `src/shared/types/index.ts:16` | The paid tier ($99/month per WIKI §27). It switches on `memoryEngine: 'ai'` (`user.ts:76`) and gives access to `/us` (`user.ts:87`). |
| `MonthlyPulseWidget` | `src/client/components/MonthlyPulseWidget.tsx` | A starting point already exists: 12 one-line month messages and a "N / 12 months" footer. |
| `generateMonthlySummary` | `src/server/utils/monthly-summary.ts` | Already computes presence, energy, patterns, growth, `narrative` and `forwardLook` per month, for email. **This is the compression engine the monthly Chapter should come from.** |
| `generateMemoryStory` | `src/server/utils/memory.ts` | Builds the running Memory Story used on `/u/:user`. |
| Milestone badges (water / architecture) | `src/client/utils/badges.ts:807–946` | Streak ladder: ∘ 7d · ∘∘ 14d · ∘≈ 21d · ≈ 30d · ≈∘ 50d · ≈≈ 60d · ≋∘ 90d · ≋ 100d · ≋≋ 180d · ≋≋≋ 365d. |
| `InterfaceEvolutionWidget` + `$featureUnlocks` | `src/client/components/InterfaceEvolutionWidget.tsx`, `stores/evolution` | Feature-unlock flags already exist (advancedMemory, moodPatterns, intentionHistory, customThemes, badgeSelection, widgetArrange, exportData…). Usership months can drive them. |
| `EvolutionMilestoneToast` | `src/client/components/EvolutionMilestoneToast.tsx` | Existing toast for moments like "month unlocked". |
| `PublicProfile` | `src/client/components/PublicProfile.tsx` | The finished surface: Memory Story · Psychological Profile OS v.N · Indexes · Citizen Index · Weather Station · Wallet. |
| Machiavelli demo | `public-api.ts:745` | Tags `RND · Usership · Legacy`. Psych OS v.531 · archetype The Strategist · self-awareness 8.7% · 2,847 answers · 1,469 notes · 842 active days · 4,316 total entries · composite index 92.4 · Weather Station + Wallet unlocked. |

### Gaps found (to fix before this ships)

1. **The month count starts at the wrong date.** `MonthlyPulseWidget` counts from `user.joinedAt`. A free user who upgrades on day 400 is shown "Month 12" on their first paid day. We need a `usershipStartedAt` field, stored in `user.metadata.usership.startedAt` and set when the tag is first applied.
2. **The dismissed state is kept in `localStorage`.** That breaks **Order 6** ("Database for cooldowns. Never localStorage for cross-device state."). Move it to `user.metadata.usership.months[n].acknowledgedAt`.
3. **There is no saved monthly Chapter.** `monthly-summary.ts` writes an email and keeps nothing. The 12-month story needs each Chapter stored so it can be shown again later (§6).
4. The Machiavelli demo has no `usership` block. Add one so the demo shows the finished 12/12 state (§9).

---

## 2. CORE IDEA

> **Every month of Usership ends with one paragraph that could only have been written about this person.**

The UI does not "level up" for its own sake. It grows because the Memory story grew. Four things drive it, in priority order:

```
SIGNAL                   EVENT (logs table)                  WEIGHT
──────────────────────────────────────────────────────────────────────
Journal entries / Log    note                                 ×3   depth
Morning check-ins        emotional_checkin (before 12:00 local) ×2 rhythm
Self-care completions    self_care_complete                    ×1   practice
Memory answers           answer                                ×1   portrait
```

**Monthly evidence score (MES)** = 3·notes + 2·morning check-ins + self-care + answers, counted within that Usership month.

### Ethics (COSMO Gate)
- **Time opens each month. Evidence only decides how deep it goes.** A paying user is never locked out of a month. A quiet month still opens and still gets a Chapter, written honestly ("A quieter month. Two entries. Both about rest.").
- No punishment, no lost streaks shown in red, no superlatives (**Order 8**), no emoji (**Order 1**). Affirmations are calm and specific, never cheerleading.
- The user can export or delete every Chapter at any time (WIKI §9).

---

## 3. THE ARC: FOUR SEASONS × THREE MONTHS

Twelve months make four quarters. Each quarter is a **Volume** with a name, a UI layer and a compression level.

```
 Q1  FOUNDATION    M1  Signal       M2  Rhythm        M3  Pattern        → Volume I   "Who shows up"
 Q2  PRACTICE      M4  Ritual       M5  Depth         M6  Mirror         → Volume II  "What sustains"
 Q3  INTEGRATION   M7  Seasons      M8  Resonance     M9  Archetype      → Volume III "What changes"
 Q4  LOT® AI       M10 Counsel      M11 Legacy        M12 LOT® AI        → Volume IV  "Who you are"
                                                                            ↓
                                                                     YEAR STORY (public Memory Story)
```

### Compression ladder (what makes it tangible)

| Level | Input | Output | Length | Where it shows |
|---|---|---|---|---|
| L0 Raw | every log | Log stream | — | Logs |
| L1 Day | one day of logs | gauge line (Cockpit Rule) | 1 line | Log footer |
| L2 Week | 7 days | 3-word signature, e.g. "tea · rest · clarity" | 3 words | Memory widget, 2nd view |
| **L3 Chapter** | one Usership month | **one paragraph** | **60–120 words** | **Memory Chapter widget** |
| L4 Volume | 3 Chapters | one paragraph and a title | 80–140 words | Quarter seal screen |
| L5 Year Story | 4 Volumes | the Memory Story | 120–200 words | `/u/:user` Memory Story |

The UI always shows the **compression ratio**:
`Month 3 · 412 entries → 1 paragraph.`
Watching hundreds of entries become one true paragraph is the tangible part.

---

## 4. MONTH SHEETS

Each sheet uses the same template:
**Theme · UI state · New this month · Memory deliverable · Badge · Evidence bands · Affirmation (LOT voice)**

Evidence bands per month: **Open** (MES < 40) · **Full** (40–119) · **Deep** (120+). The band changes how detailed the Chapter is and adds small extras. It never hides the month's main unlock.

---

### Q1 · FOUNDATION — "Who shows up"

#### M1 · SIGNAL — first day, barebone
- **UI state:** Bare minimum. Time, Memory, Morning check-in, Self-care, Log. No indexes, no profile, no archetype. Mostly empty screen on purpose.
- **New:** `Usership:` widget in its first state: `Day 1. The system is listening.` Morning check-in is pinned to the top before noon.
- **Memory deliverable:** at the end of month 1, the **first Chapter**, about 60 words, mostly facts: when they show up, what they write about, one quoted phrase of their own.
- **Badge:** `I` Signal · plus ∘ Droplet (7d) and ∘∘ Twin Drop (14d) from the existing ladder.
- **Affirmation:** `The first month. You came back 19 times. The system has begun.`

#### M2 · RHYTHM
- **UI state:** Morning check-in gets its second view, an `Rhythm:` 30-day dot row (· ○ ●). The Log shows weekly 3-word signatures.
- **New:** Self-care suggestions now use the time of day the user actually tends to do self-care.
- **Memory deliverable:** Chapter 2, which notes one change since Chapter 1 ("Mornings moved earlier. 08:40 → 07:55.").
- **Badge:** `II` Rhythm · ≈ Wave (30d).
- **Affirmation:** `Two months. Your mornings have a shape now.`

#### M3 · PATTERN — first quarter seal
- **UI state:** `PatternInsightsWidget` and `MoodAnalytics` appear. The first Index appears: **Self-awareness %**.
- **New:** **The first quarter seal.** A full-screen moment that shows Chapters 1–3 side by side, then folds them into **Volume I** with a title chosen by the AI from the user's own words.
- **Memory deliverable:** Volume I (L4) is saved and becomes the first draft of the public Memory Story (if the user makes it public).
- **Badge:** `III` Pattern + **Volume I seal** (⊡). `$featureUnlocks.moodPatterns = true`.
- **Affirmation:** `Three months. Ninety days, one paragraph. This is you, so far.`

---

### Q2 · PRACTICE — "What sustains"

#### M4 · RITUAL
- **UI state:** Self-care turns into **Rituals**: repeated completions are grouped and named ("Evening tea · 22 times").
- **New:** `PlannerWidget` templates unlock. The Memory Engine starts asking follow-ups about seasons (WIKI §9, "MONTH 2+" behavior).
- **Memory deliverable:** Chapter 4 names the user's top ritual.
- **Badge:** `IV` Ritual · ≈∘ Mid-Current (50d) / ≈≈ Dual Wave (60d).
- **Affirmation:** `Four months. Evening tea, 22 times. A ritual is a decision you stopped re-making.`

#### M5 · DEPTH
- **UI state:** Journal gets a `Depth:` view showing average entry length and themes that keep returning.
- **New:** **Memory Echo.** Once a week the Memory widget shows a line the user wrote exactly 30, 60 or 90 days ago.
- **Memory deliverable:** Chapter 5 quotes the earliest note that still matters.
- **Badge:** `V` Depth · ≋∘ Deep Reach (90d).
- **Affirmation:** `Five months. You wrote longer this month. The system noticed what you kept returning to.`

#### M6 · MIRROR — half year, second seal
- **UI state:** **Psychological Profile OS v.1** appears on the user's own `/u/` page: soul archetype (provisional), core values, emotional patterns.
- **New:** The Volume II seal, plus **Half-Year Mirror**: Chapter 1 and Chapter 6 shown side by side with the differences highlighted.
- **Memory deliverable:** Volume II. The Memory Story moves to v2.
- **Badge:** `VI` Mirror + **Volume II seal** (⊡⊡) · ≋ Current (100d).
- **Affirmation:** `Six months. Read month one again. That person would recognize you, but not entirely.`

---

### Q3 · INTEGRATION — "What changes"

#### M7 · SEASONS
- **UI state:** Weather and season context get mixed into the Memory story ("Rain months: more writing, fewer check-ins").
- **New:** **Correlated Indexes** (User / Person / Longevity score) unlock, the same surface Machiavelli has.
- **Memory deliverable:** Chapter 7 compares this season with the user's first season.
- **Badge:** `VII` Seasons.
- **Affirmation:** `Seven months. You have now met this season twice in the system. You meet it differently.`

#### M8 · RESONANCE
- **UI state:** Cohort and community surfaces (`CohortConnectWidget`) open, with an anonymous comparison to similar users.
- **New:** **Behavioral cohort** named on the profile.
- **Memory deliverable:** Chapter 8 places the user in context ("You belong to the Evening Integrators.").
- **Badge:** `VIII` Resonance.
- **Affirmation:** `Eight months. Others keep a rhythm close to yours. You are not alone in it.`

#### M9 · ARCHETYPE — third seal
- **UI state:** The archetype is confirmed and is no longer marked provisional. Pattern Strength appears with sub-traits and counts (like Machiavelli's "Strategic thinking · 842").
- **New:** Volume III seal. `$featureUnlocks.customThemes` and `badgeSelection` turn on.
- **Memory deliverable:** Volume III. Memory Story v3.
- **Badge:** `IX` Archetype + **Volume III seal** (⊡⊡⊡) · ≋≋ Voyager (180d).
- **Affirmation:** `Nine months. The archetype is no longer a guess. It is a record.`

---

### Q4 · LOT® AI — "Who you are"

#### M10 · COUNSEL
- **UI state:** The AI moves from asking questions to offering counsel. The Memory widget sometimes gives an **observation** in place of a question ("You plan better on days you journal the night before.").
- **New:** Proactive self-care suggestions based on 10 months of the user's own patterns.
- **Memory deliverable:** Chapter 10, including one prediction for next month, which Chapter 11 checks.
- **Badge:** `X` Counsel.
- **Affirmation:** `Ten months. The system can now say something useful before you ask.`

#### M11 · LEGACY
- **UI state:** **Weather Station** and **Wallet** unlock (the Legacy layer on Machiavelli's profile). The `Legacy` tag is applied.
- **New:** The **Year Story draft** is shown privately for the user to edit before it is sealed.
- **Memory deliverable:** Chapter 11 plus a draft of the Year Story (L5).
- **Badge:** `XI` Legacy.
- **Affirmation:** `Eleven months. One more Chapter. The draft is yours to read first.`

#### M12 · LOT® AI — full evolution
- **UI state:** The complete personal OS, matching `/u/machiavelli`: Memory Story · Psychological Profile OS v.N · Indexes · Citizen Index · Weather Station · Wallet · full badge row.
- **New:** **Year Seal ceremony.** All 12 Chapters appear in order, fold into 4 Volumes, then into the one Year Story. `$featureUnlocks.exportData` gives a printable "Year One" document.
- **Memory deliverable:** Volume IV + **Year Story** (L5), published as the public Memory Story if the user chooses.
- **Badge:** `XII` LOT® AI + **Year seal** (⊞) · ≋≋≋ The Long Count (365d).
- **Affirmation:** `One year with LOT. 12 Chapters, 4 Volumes, 1 story. It is still being written.`
- **Month 13+:** Year Two starts at Chapter 13, and the Year One story becomes a fixed reference that Year Two can be compared against.

---

## 5. BADGE ROW (USERSHIP CODEX)

There are 12 roman-numeral month badges and 5 seals. They are shown in one monospace row on the profile and in the Usership widget:

```
M1   M2   M3     M4   M5   M6      M7   M8   M9      M10  M11  M12
I    II   III ⊡  IV   V    VI ⊡⊡   VII  VIII IX ⊡⊡⊡  X    XI   XII ⊞

Depth marks per month (evidence band):   ·  open    ∶  full    ⁝  deep
Example after 5 months:  I⁝ II∶ III⁝⊡ IV∶ V·   ○ ○ ○ ○ ○ ○ ○
```

- The roman numeral is earned when the month **opens** (time-based, never withheld).
- The depth mark is earned at the **end** of the month (based on evidence).
- Seals are earned when a Volume is compressed. The ⊞ Year seal requires all 12 Chapters to exist; a quiet month still counts because it still has a Chapter.
- These sit next to the existing streak ladder (∘ → ≋≋≋) without replacing it. The streak measures continuity; the Usership row measures tenure and depth.

---

## 6. THE THREE NEW USERSHIP WIDGETS

All three follow **Order 7** (click to cycle through 2–3 views), **Order 4** (2–3 action verbs at most), **Order 5** (3s visible + 1.4s fade on completion) and the opacity hierarchy (90/60/40).

### 6.1 `Usership:` — month counter (evolves from MonthlyPulseWidget)

```
View 1  Usership:      Month 3 of 12. Pattern.
                       Day 74 · Volume I seals in 16 days.
                       I⁝ II∶ III○  ○ ○ ○ ○ ○ ○ ○ ○ ○            (opacity-40 for locked)

View 2  Unlocked:      3 / 12 months
                       Next: Ritual · self-care becomes rituals.

View 3  This month:    Notes 31 · Check-ins 22 · Self-care 48 · Answers 27
                       Evidence: Full ∶
```
On the first day of each month it switches to its **new-month state** for 24 hours:
```
Month 4:       Ritual.
               Chapter 3 is ready.            [Read]  [Later]
```

### 6.2 `Memory:` — Chapter view (Memory widget, new view)

```
View 1  Chapter 3:     "You start most days before eight, and the first thing
                        you write about is your sister. Rain makes you write
                        longer. You skipped self-care eleven times, always on
                        Thursdays. In March you wrote: 'I want less, but
                        better.' The system took you at your word."
                       412 entries → 1 paragraph                   (opacity-40)

View 2  Echo:          90 days ago you wrote: "I keep forgetting to eat lunch."
                       Since then: lunch logged 41 times.

View 3  Volumes:       I · Who shows up        sealed
                       II · What sustains      Month 5 of 6
```

### 6.3 `Months unlocked:` — context widget

It only appears when it is relevant: during the last 5 days of a month, on the first day of a new month, or when the user opens `/u/`.
```
Months unlocked:   3 / 12
                   ███░░░░░░░░░
                   Next unlock in 4 days: Ritual.
```

---

## 7. MAKING THE MEMORY STORY FEEL REAL EACH MONTH

Each month the user should **see, read and keep** one thing:

| Month | What they see | What they read | What they keep |
|---|---|---|---|
| 1 | first Chapter screen | 60-word factual Chapter | badge I |
| 2 | rhythm dot row | Chapter noting one change | badge II |
| 3 | quarter seal screen | Volume I | ⊡ + first Memory Story |
| 4 | named rituals | ritual Chapter | IV |
| 5 | Memory Echo | Chapter quoting an early note | V |
| 6 | Half-Year Mirror | M1 vs M6 diff | ⊡⊡ + Psych Profile v1 |
| 7 | Correlated Indexes | season comparison | VII |
| 8 | cohort name | Chapter placing them in context | VIII |
| 9 | confirmed archetype | Volume III | ⊡⊡⊡ + themes |
| 10 | first observation instead of a question | prediction | X |
| 11 | Weather Station + Wallet | Year Story draft | XI + Legacy tag |
| 12 | Year Seal ceremony | Year Story | ⊞ + Year One export |

### Prompt contract for Chapter generation (L3)

The prompt is fed to the existing `generateMonthlySummary` → AI engine:
```
INPUT   that month's logs (note, emotional_checkin, self_care_complete, answer, plan_set),
        previous Chapter, month theme, evidence band
RULES   60–120 words · second person · no superlatives · no emoji
        must include ≥1 number from the data · ≥1 direct quote of the user's own words
        must name ≥1 change versus the previous Chapter
        quiet month → shorter and honest, never apologetic, never guilt-inducing
OUTPUT  { chapter: string, signature: [w1,w2,w3], quote: string, delta: string }
```

---

## 8. DATA MODEL (MINIMAL)

```ts
// user.metadata.usership
{
  startedAt: ISODate,                // set the first time the Usership tag is applied
  months: Array<{
    n: 1..12,
    opensAt: ISODate,
    closesAt: ISODate,
    evidence: { notes, morningCheckins, selfCare, answers, mes, band: 'open'|'full'|'deep' },
    chapter?: { text, signature: string[], quote, delta, entryCount, generatedAt },
    acknowledgedAt?: ISODate         // replaces localStorage (Order 6)
  }>,
  volumes: Array<{ q: 1..4, title, text, sealedAt }>,
  yearStory?: { text, draftAt, sealedAt, isPublic }
}
```

**Scheduler job:** `J-USERSHIP daily-usership-month-check (00:15 UTC)`. It closes any month whose `closesAt` has passed, computes evidence, generates the Chapter, and seals a Volume on months 3, 6, 9 and 12. Log line (Cockpit Rule):
```
SYS: USERSHIP: M3 CLOSED · MES 164 · DEEP · CH3 412→1 · VOL I SEALED
```

---

## 9. MACHIAVELLI AS THE 12/12 REFERENCE

Map the demo's existing fields to the Month 12 state, and add a `usership` block to `public-api.ts` so the demo shows the finished row:

| Demo field (today) | Month it unlocks |
|---|---|
| `memoryStory` | M3 draft → M12 Year Story |
| `psychologicalProfile.archetype` | M6 provisional → M9 confirmed |
| `coreValues`, `emotionalPatterns` | M6 |
| `behavioralCohort` | M8 |
| `patternStrength[]` | M9 |
| `correlatedIndexes` | M7 |
| `weatherStation`, `wallet`, tag `Legacy` | M11 |
| `selfAwarenessLevel` | M3 |
| `boardProfile.activity` | M12 summary |

Proposed demo addition:
```ts
usership: {
  monthsUnlocked: 12,
  row: 'I⁝ II⁝ III⁝⊡ IV⁝ V⁝ VI⁝⊡⊡ VII⁝ VIII⁝ IX⁝⊡⊡⊡ X⁝ XI⁝ XII⁝⊞',
  yearStoryTitle: 'The Prince of Small Mornings',
  compression: '4,316 entries → 1 story',
}
```

**Realistic Month 12 for a real user** (the demo's numbers are deliberately larger than life): about 200 journal notes · 250 morning check-ins · 400 self-care completions · 365 answers, roughly **1,200 entries → 1 story**.

---

## 10. IMPLEMENTATION PLAN

| Phase | Scope | Files |
|---|---|---|
| P1 Foundation | `usershipStartedAt`; move the pulse dismissal into the DB; month math helper | `user.ts`, `MonthlyPulseWidget.tsx`, `shared/utils/usership.ts` (new) |
| P2 Chapters | Save the monthly summary as a Chapter; scheduler job; Chapter view in the Memory widget | `monthly-summary.ts`, `scheduled-jobs.ts`, `MemoryWidget.tsx` |
| P3 Widgets | `Usership:` 3 views + new-month state; `Months unlocked:` context widget | `UsershipWidget.tsx` (evolve from MonthlyPulse), `System.tsx` |
| P4 Seals | Volume compression; quarter seal screen; Half-Year Mirror | `memory.ts`, `UsershipSeal.tsx` (new) |
| P5 Unlocks | Map months to `$featureUnlocks`; public profile surfaces gated by month | `stores/evolution`, `PublicProfile.tsx` |
| P6 Year | Year Story draft/seal, export, Machiavelli `usership` block | `public-api.ts`, `Settings.tsx` |

Green Gate (**Order 11**): run the TypeScript check before every push for P1–P6. **This session only adds this design document. No code was changed.**

---

## 11. OPEN QUESTIONS FOR S-2

1. Should **evidence bands** appear on the public profile, or stay private (only the roman numerals public)?
2. Should the Year Story be published automatically at M12, or stay opt-in (recommended: opt-in, as drafted in M11)?
3. If a subscription pauses: freeze the month clock (recommended) or keep counting?
4. Should Year Two keep the same 12 themes, or get a new set ("Year of …")?

---

*LOT® · Layers of Time · Usership 12-Month Evolution · DESIGN SPEC v1 · 2026-12-05*
