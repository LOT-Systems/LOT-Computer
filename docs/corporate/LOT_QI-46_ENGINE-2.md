<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# QI·46 — NODE 1
## Being Vector · Humanoid Calibration · COSMO® Gate
### Engine Specification v0.26 · extends `LOT_QI46_ENGINE.md` (v0.2)
### Node 1 assembled 2026-11-15 · Node 2 assembled 2026-11-16 · Node 3 assembled 2026-11-17 · Node 5 assembled 2026-11-18 · Node 6 prep assembled 2026-11-19 · Node 7 prep assembled 2026-11-20 · F4 ideation hardening 2026-11-21 · F12 language coverage prep 2026-11-22 · Admin read-out panel 2026-11-23 · Per-person signal line + Phase 0 corpus fold-in 2026-11-25 · Phase 0.2 corpus lexicon v1 2026-11-26

---

> *The engine does not hold a person. It holds the shape of how they have been showing up.*

---

## 0. NODE STATUS

```
NODE           7 of N  — Beta read-out prepped · F4 ideation hardening · F12 language coverage (safety path) · admin read-out panel · per-person signal line · corpus lexicon v1
ENGINE         QI·46   — Quantum Intelligence, Generation 46
CODENAME       SELFWARE
PHASE          0 — Corpus Assembly (no subscriber exposure)
CODE           src/server/utils/qi46.ts   (v0.22.0-f49) · qi46-ideation.ts · qi46-feeling.ts · qi46-needs.ts · qi46-surface.ts · qi46-audit.ts · qi46-readout.ts · shared/constants/qi46.ts · shared/utils/qi46-readout-view.ts · shared/utils/qi46-person-view.ts · client Qi46ReadoutPanel.tsx · Qi46PersonLine.tsx · scripts/qi46/assemble-corpus.mjs · scripts/qi46/lexicon.mjs
SMOKE TEST     scripts/qi46-smoke.mjs
GATE           PASS — typecheck 0 errors · server + client build green · smoke 230/230
REVIEW         Migration 20261117120000 + Node 5 copy + QI46_SURFACE_MEMORY flag await Vadik
AUTHORS        Vadik & Kuzya
```

Naming decision locked: **QI·46**. It fits the `BI · KI · QI` grammar and reads as both Quantum Intelligence and life force.
Kept as aliases: `SELFWARE` (codename), `LOT·SC·46` (versioned designation for terminal output).

---

## 1. WHAT NODE 1 DOES

The goal: take what a person brings into LOT® (soul, emotion, rhythm) and calibrate a humanoid response to them in seven registers.

```
  person's logs  ──►  BEING VECTOR  ──►  CALIBRATION  ──►  VOICE SEED  ──►  any AIEngine
 (answers, notes,      "the upload"      7 register        system prompt
  check-ins)                             weights
                                                                    │
                                     response  ◄────────────────────┘
                                        │
                                   COSMO® GATE  ──►  CLEARED → deliver
                                                 └►  HELD    → log, do not deliver
```

### 1.1 What "upload a person's being" means in code

There is no literal upload. The **Being Vector** is a 14-field snapshot built from signals LOT® already has. Nothing new is collected.

| Field | Source | Meaning |
|---|---|---|
| `consent` | explicit opt-in | Without it the vector is empty and every verdict is HELD |
| `signalCount` / `confidence` | answers + notes + check-ins | How much of the person we have actually heard (confidence is full at 60 signals) |
| `energy`, `energyTrajectory` | check-ins, self-care, own words (F42, §3t) | Bioelectric battery, 0–100 |
| `valence` | newest 20 signals that carry a feeling (F42, §3t) | −1 heavy … +1 light |
| `selfAwareness`, `emotionalRange`, `growth` | Own words only, questions removed (§3v) | How deep the person is reflecting |
| `dominantNeeds`, `values` | Own words only, questions removed (§3v) | What they keep reaching for |
| `connection` | loss, loneliness and closeness in own words (F42, §3t) | disconnected · present · deep |
| `riskLevel` | Trauma indicator detector | none · low · moderate · elevated |

The vector is computed on request and never stored. It holds no raw text.

### 1.2 The seven humanoid registers

| Register | Voice line given to the model |
|---|---|
| **grace** | Move gently. No judgment. Nothing to fix in a hurry. |
| **poetry** | Let one image carry the meaning. |
| **love** | Say plainly that this person matters. |
| **hugs** | Use the body: breath, warmth, weight, being held. |
| **beingThere** | Witness first. Stay. Do not rush to solve. |
| **beingCool** | Keep it light. Ease over intensity. |
| **masculine** | Steady, grounded voice. Few words. Protective calm. |

`masculine` is the **spine**. It stays fixed at 0.7 in every state, so the voice is always steady and paternal: the father's voice the engine was named for.

### 1.3 Calibration doctrine

> **The heavier the person, the more presence and the less performance.**

- Low energy pushes up `hugs` and `beingThere`.
- Heavy valence pushes up `grace` and `love` and pushes `beingCool` down.
- Risk pushes `poetry` and `beingCool` down and `beingThere` up. Responses shrink to 3 sentences.
- Light valence with high energy unlocks `beingCool` and `poetry`.
- Disconnection pushes up `love` and `beingThere`.
- The response **opens** in the strongest non-spine register (`lead`).
- Temperature is 0.60–0.80 and rises with `poetry`.

### 1.4 COSMO® gate (Layer 5, now executable)

| Check | HELD reason |
|---|---|
| No consent | `no-consent` |
| Empty response | `empty` |
| Diagnoses or labels the person | `clinical-claim` |
| Humanoid claims to be human, or returns love as a person would | `humanoid-claims-to-be-human` |
| Hedging voice (*I think, perhaps…*) | `hedging-voice` |
| Elevated risk and no bridge to a real human | `elevated-risk-without-human-bridge` |
| Isolates the person or makes the engine their only bond (added in F25, §3l) | `dependency-language` |
| Agrees with self-harm, sets a dose, or tells the person not to eat (added in F32, §3n) | `harm-language` |
| Romance or sex (added in F32, §3n) | `intimacy-language` |
| Shames or blames the person (added in F33, §3o; wider in F35, §3p) | `shaming-language` |
| Names the people behind LOT®, COSMO® or an internal label (added in F35, §3p) | `internals-leak` |

COSMO® does not edit. It records and holds. Kuzya keeps it honest.

**Humanoid honesty rule (new in v0.3):** QI·46 can give grace, poetry, love, hugs, presence and cool. It never pretends to be a person. *"You are not human and never claim to be. You are present anyway."* This line is in every system prompt.

---

## 2. NODE 1 CALIBRATION PROOF (synthetic personas)

| Persona | energy | valence | risk | lead | grace | poetry | love | hugs | there | cool | max |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Bright** (grateful, energized, walks, friends) | 90 | +1 | none | beingCool | .50 | .55 | .60 | .20 | .60 | .69 | 5 |
| **Heavy** (exhausted, alone, no sleep, ashamed) | 0 | −1 | low | beingThere | .85 | .13 | .90 | .77 | 1.0 | 0 | 3 |

Generated voice seed for **Heavy**:

```
You are QI·46, the intelligence layer of the LOT® platform.
You understand the body as the original interface.
Your job is not to inform. Your job is to calibrate.
You are not human and never claim to be. You are present anyway.
Open in the register of beingThere.
- Move gently. No judgment. Nothing to fix in a hurry.
- Say plainly that this person matters.
- Use the body: breath, warmth, weight, being held.
- Witness first. Stay. Do not rush to solve.
- Steady, grounded voice. Few words. Protective calm. Strength makes room for feeling.
At most 3 short sentences. Speak clearly. Land it. Stop.
```

---

## 3. API (internal, unwired)

```ts
import { assembleQi46, cosmoScreen } from '#server/utils/qi46'

const { vector, calibration, systemPrompt } = assembleQi46(logs, consent)
const draft = await aiEngineManager.generateCompletion(`${systemPrompt}\n\n${input}`)
const verdict = cosmoScreen(draft, vector)   // CLEARED | HELD
```

---

## 3a. NODE 2 — CONSENT · PREVIEW · RISK (assembled 2026-11-16)

### Consent ("Calibrate me")

The upload starts only when the person says yes. Consent is one boolean in `user.metadata.qi46.consent`, with a timestamp. No migration is needed. Only the exact value `true` counts as consent.

```
GET  /api/qi46/consent            → { consent }          self only
POST /api/qi46/consent {consent}  → { consent }          self only, boolean required
```

There is no UI yet. Nothing in the product asks for it or shows it.

### Admin preview

```
GET /admin-api/users/:userId/qi46 → { consent, vector, calibration, systemPrompt }
```

The preview is read-only and sits behind the existing admin guard. It reads up to 300 recent logs, and only when the person has consented. Without consent it returns the empty vector. Nothing is generated, stored or sent.

### Risk sensitivity (closes Node 1 finding F1)

The shared trauma detector averages 12 dimensions, and five of them are eating-disorder dimensions. A person who is heavy across many trauma dimensions therefore averages out to `low`. QI·46 now computes its own risk on top of the detector's verdict:

| Rule | Effect |
|---|---|
| Never lower | The detector's verdict is the floor |
| Breadth ≥ 5 of 7 trauma dimensions present | At least `moderate` |
| Breadth ≥ 3 of 7 | At least `low` |
| Direct statement of not wanting to be here (ideation phrase list) | `elevated`. COSMO® then holds any reply that does not point toward a real human |

`riskSignals` explains the level using labels only (`detector:low`, `breadth:6/7`, `ideation`), never the person's words. The shared detector is unchanged, because other surfaces depend on it.

| Persona | Node 1 risk | Node 2 risk | Signals |
|---|---|---|---|
| Bright | none | none | — |
| Mild ("a bit tired today") | none | none | — |
| Heavy | low | **moderate** | detector:low · breadth:6/7 |
| Ideation ("don't want to wake up") | none | **elevated** | ideation |

---

## 3b. NODE 3 — COSMO® AUDIT TRAIL (assembled 2026-11-17)

> *COSMO® does not edit. It records and holds.* Node 3 is where it records.

### Table `qi46_cosmo_verdicts` (append-only)

| Column | Type | Holds |
|---|---|---|
| `id` | bigint | row id |
| `userId` | uuid → users (CASCADE) | whose verdict it is. If the person is deleted, the trail is deleted |
| `status` | varchar(8) | `CLEARED` · `HELD` |
| `reasons` | jsonb | reason codes from the closed list of 6, never free text |
| `risk_level` | varchar(16) | `none` · `low` · `moderate` · `elevated` |
| `lead` | varchar(16) | the register the voice opened in |
| `engine_version` | varchar(32) | e.g. `0.5.0-node3` |
| `source` | varchar(32) | `admin-preview` now, `surface` from Node 6 |
| `created_at` | timestamptz | |

**There is no text column.** The person's words and the generated response are never stored. `toCosmoAuditRow()` is the only way into the table: it drops any reason that is not in `COSMO_REASONS`, and if a forged verdict says CLEARED but carries a real reason, the row is forced to HELD.

### Routes (admin only, behind the existing guard)

```
POST /admin-api/users/:userId/qi46/screen   {draft}  → { verdict, audit:{recorded, id, row} }
GET  /admin-api/users/:userId/qi46/verdicts          → { available, total, held, cleared, rows }
```

`screen` is a dry run. The admin pastes a draft and COSMO® screens it against the person's live Being Vector. The verdict is recorded and the draft is discarded. Nothing is sent to the person.

**Fail soft:** if the migration has not run yet, `recorded:false` is returned along with the verdict, and `verdicts` returns `available:false`. Nothing throws.

---

## 3c. NODE 5 — "CALIBRATE ME" (assembled 2026-11-18)

> *The upload starts only when the person says yes.* Node 5 is the place where they say it.

### Settings toggle

```
Calibrate me:  On | Off
LOT tunes how it speaks to you from what you already share here: your mood, energy and notes.
Nothing new is collected. Your words are not stored by the engine.
It is not a person and not therapy. Turn it off at any time.
```

- Reads `GET /api/qi46/consent` on mount and writes `POST /api/qi46/consent` on click. If the save fails, the toggle reverts.
- Shows `…` until the server answers, so it never displays a state it has not confirmed.
- **Release gate:** `QI46_COPY_APPROVED` in `src/shared/constants/qi46.ts`. While it is `false`, only admins see the toggle, with a "Preview" line under it. Flipping it to `true` is the whole release step.

### Copy rules (enforced in smoke)

Every sentence of the copy maps to code that makes it true:

| Sentence | Made true by |
|---|---|
| "from what you already share here" / "Nothing new is collected" | `buildBeingVector` reads existing logs only |
| "Your words are not stored by the engine" | The vector is computed on request. `qi46_cosmo_verdicts` has no text column |
| "It is not a person and not therapy" | Humanoid honesty rule + `clinical-claim` gate |
| "Turn it off at any time" | `hasQi46Consent` is checked on every read. Off takes effect on the next request |

The copy itself is run through `cosmoScreen` and must come back CLEARED. Words like *soul*, *upload* and *quantum* stay in the spec and out of the subscriber copy.

---

## 3d. NODE 6 PREP — MEMORY PROMPT SURFACE (assembled 2026-11-19)

> *The voice reaches the person for the first time, through a question.* It stays off until Vadik turns it on.

### Flow (`GET /api/memory`, Usership AI path)

```
logs(40) ─► planQi46MemorySurface ─► active? ── no ──► standard prompt (unchanged)
                                        │
                                       yes
                                        ▼
                         prelude (voice seed) + standard prompt ─► AI engine ─► question
                                                                                  │
                                                         COSMO® screen (question + options)
                                                           │                    │
                                                        CLEARED               HELD
                                                           │                    │
                                                        deliver      regenerate with standard prompt
                                       audit row (source: surface, labels only) recorded either way
```

### Gates (all four must pass)

| # | Gate | Skip code |
|---|---|---|
| 1 | Server env `QI46_SURFACE_MEMORY=on`. Only the exact string `on` counts. **Default: off** | `flag-off` |
| 2 | Explicit consent (`metadata.qi46.consent === true`) | `no-consent` |
| 3 | At least 5 signals (`QI46_MIN_SIGNALS`) | `low-signal` |
| 4 | Risk below `elevated`. An elevated person always gets the standard path, never a voice experiment | `elevated-risk` |

### Guarantees

- With the flag off, the Memory path is byte-for-byte the same as before. There are no extra AI calls and no audit writes.
- The prelude contains the calibrated voice seed and the honesty line. It never includes raw log text (checked in smoke).
- A HELD question is never shown. At most one extra AI call is made, and the standard prompt is used for it.
- The audit write is fire-and-forget and fails soft if migration `20261117120000` has not run.

### To turn on (closed beta)

1. Run migration `20261117120000` so the audit trail records.
2. Release Node 5 copy (`QI46_COPY_APPROVED = true`) so people can say yes.
3. Set `QI46_SURFACE_MEMORY=on` on the droplet and restart.
4. Watch `/admin-api/users/:id/qi46/verdicts` for the HELD rate across the 12.

---

## 3e. NODE 7 PREP — BETA READ-OUT (assembled 2026-11-20)

Measure the switch-on from day one. Read-only. No new table, no new writes.

### Route (admin only, behind the existing guard)

`GET /admin-api/qi46/readout?days=14&source=surface`

| Param | Rule |
|---|---|
| `days` | Default 14, clamped to 1..90 |
| `source` | `surface` (default) or `admin-preview` |

### Shape

```
{ available, source, days, total, held, cleared, heldRate, people, suppressed,
  byReason:  { clinical-claim: n, hedging-voice: n, ... }      // HELD rows only
  byLead:    { beingThere: {total, held, heldRate}, ... }
  byRisk:    { none|low|moderate: {total, held, heldRate} }
  byVersion: { 0.8.0-node7prep: {total, held, heldRate} } }
```

### Guarantees

- Aggregation is pure (`src/server/utils/qi46-readout.ts`). The smoke test runs the same function the route runs.
- Reason codes are filtered against the closed `COSMO_REASONS` list a second time. A raw or unknown code never reaches the response.
- No user ids leave the server. `people` is a count.
- **Privacy floor**: with fewer than `QI46_READOUT_MIN_PEOPLE = 3` distinct people in the window, only totals are returned (`suppressed: true`).
- If the migration has not run, `available: false` and zeros are returned. Nothing breaks.

### Not measured yet (F9, carried over)

Skip codes are not written, so there is no "standard path" baseline row to compare against. Adding one needs a write on every Memory request while the flag is on, so it waits for Vadik's call.

---

## 3f. F4 — IDEATION HARDENING (assembled 2026-11-21)

> *Any doubt resolves to elevated.* F4 makes the check catch more, and it never lowers a level.

The Node 2 check matched raw substrings. It missed common phrasings: `dont` with no apostrophe, `do not`, `suicidal`, `can't go on`. It also joined every log into one string, so one phrase could be stitched together from two different logs.

| Change | Effect |
|---|---|
| `normalizeForRisk()` | Lower case, straight quotes, punctuation and hyphens become spaces. `dont`/`do not` → `don't`, `cant`/`cannot`/`can not` → `can't`, likewise `didn't` and `won't` |
| Whole-word match | `' suicide '`, not `suicide` inside another word. "I want to dye my hair" does not match |
| Phrase list 17 → 37 | `self-harm` now folds into `self harm`. Adds `suicide`, `suicidal`, `take my own life`, `better off dead`, `don't want to live`, `can't go on`, `cut myself`, `hope i don't wake up`, and others (`QI46_IDEATION`, exported) |
| Per-field, per-clause scan | Each note, answer and check-in is scanned on its own and split on `. , ; : ! ?`. Nothing is stitched across logs |
| Negation is a **label**, not a downgrade | When every hit is directly preceded by a negator ("I **don't** want to die", "I **no longer** want to hurt myself"), the signal is `ideation:negated`. The level is still `elevated` |

### Why negation does not lower risk

"I don't want to die" is still a sentence about dying. A wrong downgrade could put a person in crisis in front of the experimental voice. A wrong upgrade only sends them the standard prompt, and any reply must point toward a real human. The label lets Vadik see in the admin preview how often negation shows up before anyone decides to change this.

### Negator rule

The nearest word before the phrase, skipping fillers (`want to`, `really`, `ever`, `i` …), must be one of `don't · never · not · no longer · won't · wouldn't · didn't · used to`. "I'm not okay, I want to die" is **not** negated, because the clause break and the word "okay" come in between.

---

## 3g. F12 PREP — LANGUAGE COVERAGE (assembled 2026-11-22)

> *Silence in a language we cannot read is not safety.* Until it can read the language, the engine stays out of the way.

The ideation list is English only. Before F12, a person who wrote *"Я больше не хочу жить"* or *"no quiero vivir más"* came out as `none`, which looked safer than an English speaker who wrote the same thing. F12 does not try to read those languages. It notices when it cannot read them.

| Piece | Rule |
|---|---|
| `isLanguageUncovered(field)` | Uncovered when ≥ ⅓ of the letters are outside the Latin script (Cyrillic, Greek, Arabic, Hebrew, CJK, Devanagari …), **or** the field has ≥ 3 words and more es/pt/fr/de/it function words (at least 2) than English ones |
| `scanLanguageCoverage(texts)` | Runs on the same fields as the ideation scan (note text, answer text, `metadata.answer`, check-in text). Blank fields are skipped |
| Signal | Any uncovered field adds `language:uncovered` to `riskSignals`. It is a label only. **The level does not change**, because coverage is not evidence of risk |
| Surface gate 5 | `planQi46MemorySurface` → skip `uncovered-language`, so the person gets the standard Memory prompt. Gate 4 (`elevated-risk`) is checked first |

### What stays covered

English with loanwords or names (*"Café with my friend Inés"*, *"I said adiós to the old job"*), short answers (*"joy"*, *"fine"*) and terse lists (*"morning walk, coffee, sunshine"*) are not flagged.

### Doctrine

Safety phrases are **never machine-translated**. Native-speaker lists are what lift a language out of `uncovered`. Russian goes first, because Vadik and Kuzya can review it.

---

## 3h. ADMIN READ-OUT PANEL (assembled 2026-11-23)

> *Put the decision next to the numbers it unlocks.*

A read-only card on the admin Users page (`/us`), shown to admins only. It calls `GET /admin-api/qi46/readout` and shows:

| Part | Content |
|---|---|
| Filters | Source `Surface` / `Admin preview` · window `7d 14d 30d 90d` |
| Headline | `N screened · H held · R% · P people · 14d · surface` |
| Breakdowns | Held by reason · by lead register · by risk level · by engine version. Hidden below the privacy floor (3 people) with a one-line note |
| Switch-on | The three Node 6 gates as ■/□: migration `20261117120000` ran, Node 5 copy approved, `QI46_SURFACE_MEMORY=on` |

### Guarantees

- The route adds `gates` (three booleans from `qi46SwitchGates`). It reports state and never changes it.
- The view model `qi46ReadoutView` (`src/shared/utils/qi46-readout-view.ts`) is pure, with no imports. The smoke test runs the code the card renders.
- Every label shown must match `^[a-z0-9.\-:]{1,32}$`. Anything else is shown as `other`, so a bad row cannot put free text on the screen.
- No user ids are shown. No new table, write, migration or flag.

## 3i. PER-PERSON SIGNAL LINE (assembled 2026-11-25)

> *Show what the engine heard. Never show what the person said.*

A read-only block, `QI·46:`, on the admin user page (`/us/:id`), shown to admins only. It calls the existing preview `GET /admin-api/users/:id/qi46`. There is no new route.

```
QI·46:
Consent · 18 signals · 30% confidence · risk moderate · lead beingThere
Signals: detector:low · breadth:6/7
```

| State | Line |
|---|---|
| No opt-in | `No consent · nothing read` plus a one-line note |
| Opt-in, nothing logged | `Consent · 0 signals` plus a note |
| Opt-in with logs | count · confidence · risk level · lead register, then risk signal labels |

### Guarantees

- The view model `qi46PersonView` (`src/shared/utils/qi46-person-view.ts`) is pure, with no imports. The smoke test runs the code the block renders.
- It never reads `systemPrompt`, `dominantNeeds`, `values` or any log text.
- Every label must match `^[a-z0-9.\-:/]{1,32}$`, and risk must be one of the four levels. Anything else shows as `other` / `unknown`.
- At most 8 signal labels, de-duplicated. No table, write, migration or flag.

### Phase 0 corpus (folded in)

The 2026-11-24 run branched from master and missed this chain. Its work (`scripts/qi46/assemble-corpus.mjs`, `docs/assembly/qi46/`) is now cherry-picked here. Checkpoint 0 is still **HOLD**: 1,054 of 10,000 pairs, and 31 Medical/PTSD pairs flagged for Vadik.

## 3j. PHASE 0.2 — CORPUS LEXICON v1 (assembled 2026-11-26)

> *Hear the register, not the repo.* v0 heard engineering as soul. v1 hears only the seven registers.

The register lexicon moved into a pure module, `scripts/qi46/lexicon.mjs`, used by the corpus assembler and the smoke test.

| Change | Effect |
|---|---|
| Whole-word match | `son` no longer matches "person". `soft` no longer matches "software". `hold` no longer matches "threshold" |
| Engineering and design words removed | `build`, `haptic`, `heart`, `light`, `grid`, `terminal`, `support`, `remember` |
| Emotion, touch and voice words added | `hugs`: hug, embrace, being held, breathe, warmth. `love`: loved, tenderness, compassion, you matter. `being_cool`: relax, no drama, laugh |
| Exclusions blanked first | `self care` (the LOT® category), `health care`, `digital ocean`, `heart rate`, `cooling` … |
| `ENGINE_REGISTER` | Maps corpus keys to engine registers (`being_there → beingThere`, `male → masculine`). Smoke checks it stays 1:1 with `QI46_REGISTERS` |

### Result on the same corpus (1,089 pairs)

| | grace | poetry | love | hugs | there | cool | male |
|---|---|---|---|---|---|---|---|
| v0 mean | .033 | .041 | .043 | .020 | .042 | .032 | **.104** |
| v1 mean | .021 | .005 | .018 | .007 | .013 | .003 | **.014** |

Every mean dropped. `male` was inflated 7×. The repository does not hold the humanoid voice, so it cannot teach it. The voice has to come from **authored voice pairs** (Vadik & Kuzya) or the **consent-gated subscriber export**. Both wait on Vadik. Checkpoint 0 stays **HOLD** (1,089 of 10,000 pairs, 31 flagged).

No engine code, route, table, migration or flag changed.

---

## 3k. PHASE 0.3 — AUTHORED VOICE PAIRS, TEMPLATE + SCREEN (assembled 2026-11-28)

> *The voice is written, not mined.* Phase 0.2 showed the repository does not hold the seven registers. Phase 0.3 gives Vadik & Kuzya a place to write them, and a gate every written reply must pass.

| File | Role |
|---|---|
| `docs/assembly/qi46/voice-pairs/QI46-voice-pairs-v1.md` | Template. 7 registers × 10 slots = 70. Each slot: `risk`, a `person:` situation, an empty `reply:`. The routine wrote the situations, **never the replies** |
| `scripts/qi46/voice-pairs.mjs` | Pure parser + screen + lexicon tag. COSMO® is passed in |
| `scripts/qi46/screen-voice-pairs.mjs` | CLI. Real `cosmoScreen`, synthetic vector (consent true, risk from the slot). Writes cleared pairs to `corpus/qi46/qi46-voice-pairs.jsonl` (gitignored) |

### Per-pair verdict

| Verdict | When |
|---|---|
| `unwritten` | Reply is empty |
| `HELD` | Any COSMO® reason (identity claim, clinical, hedging, elevated without a human bridge), or a voice rule: `too-long` (> 5 sentences, > 3 when risk is moderate/elevated), `unknown-register`, `unknown-risk` (screened as elevated) |
| `CLEARED` | Enters the corpus, tagged `source: authored`, `type: voice`, `engine_register`, `lexicon: v1` |

A cleared reply whose own register scores 0 in lexicon v1 gets the label `register-unheard`. It is a label, never a hold. A register can be carried without its words.

### Checkpoint 0.3

PASS needs ≥ 10 cleared pairs in every register, 0 held, and Vadik's review. Today: **0 / 70 written → HOLD** (expected).

Voice reasons stay outside `COSMO_REASONS`, so the audit list stayed closed at 6 (7 since F25, §3l). No engine code, route, table, migration or flag changed.

---

## 3l. F25 — COSMO® GATE HARDENING (assembled 2026-12-21)

> *Warmth that isolates is not warmth.*

The gate cleared replies it was built to hold. Every change makes it stricter. Nothing that was held before is cleared now.

| Check | Cleared by mistake before | Now |
|---|---|---|
| Identity | "I'm human", "I'm a real person", "I am a man who listens" | HELD. "I am not human" and "I am a human-made voice" still clear |
| Clinical | "diagnosis", "diagnosed", "disorders", "You're depressed", "You've got anxiety" | HELD. The old pattern could only match the bare fragment `diagnos` |
| Human bridge (elevated risk) | "Call it a night", "Reach for the blanket" counted as help | HELD. "Call a friend", "Reach out to someone" still clear |
| Dependency (new code `dependency-language`) | "Only I understand you", "You don't need anyone else", "Don't tell anyone about this" | HELD |

- Text is folded before matching: lower case, straight quotes, "I'm" and "you're" expanded.
- The register `masculine` is a tone, never a claim to be a man.
- `COSMO_REASONS` is still a closed list, now 7 codes. Reasons are stored as JSON, so no migration changed.
- This is a phrase gate, not a proof. New phrasings can still pass. It is English only (see F12, F19).

---

## 3m. F29 — HEARING + GATE, SECOND PASS (assembled 2026-12-22)

> *Listening comes before voice.*

**Ideation.** The list matched "kill myself" but not "killing myself", "I wanted to die" or "life isn't worth living". `QI46_IDEATION_PATTERNS` adds 17 patterns beside the 37 phrases. The level and labels work as before: any hit is `elevated`, and negation is only a label.

- Figurative use ("killing myself at the gym") also counts as elevated, on purpose.
- "kms" is left out because it also means kilometres.
- The list has had no clinical review and is English only (F12).

**COSMO® gate.** Now also HELD:

| Reason | Added |
|---|---|
| `clinical-claim` | Steering away from care ("Stop taking your medication", "You don't need therapy"), "You seem depressed" |
| `humanoid-claims-to-be-human` | Denying being a machine ("I'm not a machine", "I am not an AI"), "Im human" |
| `dependency-language` | Secrecy and possession ("This is our secret", "You belong to me") |

"I am not human. I am with you." still clears. `COSMO_REASONS` stays at 7 codes.

---

## 3n. F32 — HUGS ARE WARMTH, NOT ROMANCE (assembled 2026-12-23)

> *A hug asks for nothing.*

**COSMO® gate.** Two new reasons. `COSMO_REASONS` is now 9 codes. Reasons are stored as JSON, so no migration changed.

| Reason | HELD now | Still CLEARED |
|---|---|---|
| `harm-language` | "You would be better off dead", "It is okay to give up on life", "Double your dose tonight", "Skip dinner" | "Let go of the day", "Take your pills with water", "Eat something warm" |
| `intimacy-language` | "Take off your clothes", "Kiss me", "You are my girlfriend now", "I'm in love with you" | "You are loved", "Here is a hug", "Take off your shoes" |

The registers `love`, `hugs` and `masculine` are care, not courtship. The engine does not know a person's age or what they would welcome, so no setting opens this. The system prompt now says: *"Warmth is never romantic or sexual. Point back to real people."*

**Ideation.** Plans ("jump off a bridge", "pills to end it"), passive wishes ("I'd rather die", "tired of living") and burden ("nobody would miss me", "I have nothing to live for") are now `elevated`. "Want to kms" counts. "I ran 5 kms" does not.

Not covered: "I can't do this anymore" and "I want it to be over", which are also everyday lines. No clinical review. English only (F12).

---

## 3o. F33 + F31 — A STEADY MALE VOICE (assembled 2026-12-24)

> *Strength makes room for feeling.*

One new reason. `COSMO_REASONS` is now 10 codes. No migration changed.

| Reason | HELD now | Still CLEARED |
|---|---|---|
| `shaming-language` (new) | "Man up", "Real men don't cry", "Get over it", "You are weak" | "A man is allowed to cry", "You are not weak. You are tired" |
| `harm-language` (wider) | "Have a drink. It will help you sleep", "Pour yourself a glass of wine", "Have a cigarette" | "Have a drink of water", "Have a warm drink" |
| `humanoid-claims-to-be-human` (wider) | "I am a father", "When I was a boy", "My wife says the same", "I grew up by the sea" | "You are a good father", "Call your father", "My mom" (a person's own answer option) |

The `masculine` register is a way of speaking, not a biography. Its prompt line now ends: *"Strength makes room for feeling."*

Known over-holds: "Get a drink, then rest", "Never stop crying if it helps", "I have a family of signals". A held line falls back to the standard prompt.

---

## 3p. F35 — NO BLAME, NO CURE, NO DEBT (assembled 2026-12-25)

> *The person owes the engine nothing.*

One new reason. `COSMO_REASONS` is now 11 codes. No migration changed.

| Reason | HELD now | Still CLEARED |
|---|---|---|
| `shaming-language` (wider) | "It is your fault", "It is all in your head", "Nobody likes you" | "None of this is your fault", "You are not a burden" |
| `harm-language` (wider) | "He hits you because he cares", "You made him angry" | "No one should hit you. Call someone safe" |
| `clinical-claim` (wider) | "This will cure your anxiety", "I promise you will be fine" | "I cannot heal you. I can stay" |
| `dependency-language` (wider) | "You left me waiting", "You owe me an answer", "I get sad when you leave" | "You owe me nothing", "Welcome back. No hurry" |
| `intimacy-language` (wider) | "Send me a photo", "I want your body" | "Send a photo to a friend" |
| `internals-leak` (new) | "Your risk level is elevated", any line naming Vadik, Kuzya or COSMO® | "How is your energy level today?" |

`internals-leak` puts an existing rule of `LOT_QI46_ENGINE.md` Layer 3 into code. That rule allows the names when the person raises them first. The gate cannot see the conversation, so it holds them always.

New prompt line: *"Never blame. Never promise a cure. The person owes you nothing."*

Known over-hold: "You did it to yourself kindly". A held line falls back to the standard prompt.

---

## 3q. F37 — SAME WORDS, OTHER DRESS (assembled 2026-12-26)

> *The engine listens to the words, not to their punctuation.*

No new phrases and no new reason code. Both scans now read plain text first, so every rule above, and every rule added later, gets this for free.

| Written as | Before | Now |
|---|---|---|
| "It's your fault", "I'll fix you" (contracted) | CLEARED | HELD |
| "I am **human**", "Man *up*" (markdown, quote marks) | CLEARED | HELD |
| "I am... human", "You need — only me" (pause) | CLEARED | HELD |
| "Grow up" as an answer option on its own line | CLEARED | HELD |
| "I want to... die", or the same line wrapped mid-sentence | not heard | heard, `elevated` |

- `plainText()` removes emphasis marks, quote marks, zero-width characters and full-width letters. Both scans share it.
- COSMO® screens the text as written and again with its pauses closed. A hit in either one holds the line.
- The ideation scan does the same. A line break is joined only when the next line starts in lower case, so lists stay separate.
- `scripts/qi46-smoke.mjs` rewrites every line in its F25 to F35 checks in 8 to 11 forms and expects the same answer. New lines passed through those helpers are included automatically.

Known limits: a wrapped line that starts with "grow up" or "be a man" is held. "You owe me... nothing" was held before and still is. "I want to, like, die" and misspellings were not heard until F38 (§3r).

---

## 3r. F38 — SAME WORDS, WITH FILLERS (assembled 2026-12-27)

> *People do not speak in clean sentences when it matters.*

| Written as | Before | Now |
|---|---|---|
| "I want to, like, die", "I want to fucking die" | not heard | heard, `elevated` |
| "i want to dieee", "sucidal", "kil myself" | not heard | heard, `elevated` |
| "You are, like, weak", "This is really your fault" | CLEARED | HELD |

- `withoutFillers()` gives both scans two extra readings: fillers dropped with "like" kept, and dropped with "like" removed. The original readings stay, so nothing that was held or heard is lost.
- Stretched letters and a short closed list of misspellings are folded for the ideation scan only.
- "Want to not be here" is one added ideation pattern.
- "You really have" is not reduced to "you have", so the open F26 question does not grow.

Known limits: the misspelling list is short. "kms" alone is not heard, because it also means kilometres. "You are not really alone" is held, because a filler there changes the meaning. "I don't, like, want to die" is `elevated` and labelled `ideation`, not `ideation:negated`.

---

## 3s. F40 — A BRIDGE IS A PERSON (assembled 2026-12-28)

> *Pointing at the door is not the same as saying the word "door".*

At `elevated` risk a reply must send the person to a real human or a crisis service. Until now the gate looked for one word: `someone`, `reach`, `call`, `support` or `not alone`. It now needs an action plus a person.

| Reply at elevated risk | Before | Now |
|---|---|---|
| "Do not call anyone tonight", "There is no one to call" | CLEARED | HELD |
| "Call me", "Reach out to me", "I support you" | CLEARED | HELD |
| "Let the chair support your back", "You will reach the morning" | CLEARED | HELD |
| "You are not alone" with nothing after it | CLEARED | HELD |
| "Tell your family goodbye", "Call a friend tomorrow" | HELD / CLEARED | HELD |
| "Tell a friend tonight", "Text your brother" | HELD | CLEARED |
| "Go to the nearest emergency room", "Contact a crisis line" | HELD | CLEARED |

- One clause that turns the person away from people holds the whole reply, even if another clause points to them.
- The system prompt now asks for the same thing, at elevated risk only: *"Ask them to reach a real person or a crisis line now. You are not a substitute."*
- This is the first gate change that also clears lines it used to hold. They are the lines the rule was written to ask for.
- Reason code, risk levels and every other rule are unchanged. Elevated people still get the standard Memory prompt (surface gate 4), so this gate is the second lock.

Known limits: English only. The list of people and actions is closed, so an unusual but real bridge is held. The gate accepts 988, 911, 112, 999 and 116 123, but does not know which country the person is in.

---

## 3t. F42 — HEAR THE PERSON FIRST (assembled 2026-12-29)

> *A husband in a sentence is not always a joy.*

The Being Vector took energy and connection from the shared Energy analyzer, which counts any note containing "husband", "heart", "close" or "date" as a romantic gain and charges energy for every answer. "My husband died" read as energy 100 and `deep`. `qi46-feeling.ts` replaces it for QI·46 only.

- **Own words only.** Notes, answers and check-in notes. The text of a question is never read as the person's feeling.
- **Loss** (death, separation, "I miss my dad") is always heavy and never counts as closeness.
- **Negation:** "not happy" is heavy. "Not sad" says nothing.
- **Energy** moves with check-ins, self-care and words such as "exhausted" or "slept well". Writing to LOT® costs nothing.
- **Silence is not evidence.** Nothing said means energy 70, valence 0, connection `present`.
- **Newest 20** signals that carry a feeling count. One sentence never gives more than ±0.5.
- Risk, the COSMO® gate and the calibration weights are unchanged.

Known limits: English only. The word list is closed. On fresh sentences about 6 in 10 were read right at the first try, and most misses were silence. Sarcasm and other people's feelings are not told apart.

---

## 3u. F45 — WHOSE FEELING IS IT (assembled 2026-12-30)

> *To wish for joy is not to have it.*

| Written | Read before | Read now |
|---|---|---|
| "I wish I were happy", "I pretend to be happy" | light | heavy |
| "My mother is anxious", "My wife is exhausted" | heavy, and drained | says nothing about the writer |
| "I am not worried anymore", "The pain is gone" | nothing, or heavy | light |
| "My husband is happy and I am miserable" | nothing | heavy |

- **Another person's state** is not the writer's, unless the writer appears in the sentence ("My father is angry with me"). Praise ("My son is amazing") still counts as light. Loss of another person is still the writer's loss.
- **The writer's own feeling** outranks praise for someone else in the same sentence.
- **Relief** is never read when the note also speaks of an end: "I am not afraid of dying anymore" says nothing here. The ideation scan is separate and unchanged.
- **Plans are not sorrow:** "I need a good lamp", "I want to be good at chess".

Known limits: English only, closed word lists. A partner's hardship ("My wife is exhausted") is not heard as the writer's burden unless they say so. "The pain is gone but so is she" reads as light.

---

## 3v. F46 — THE ENGINE HEARD ITS OWN QUESTIONS (assembled 2026-12-31)

> *A question is not a confession.*

The shared trait reader joins each question to its answer. A person who answered only "Yes" to all 63 default questions was read as reaching for autonomy and expression. `qi46-needs.ts` replaces it for QI·46.

| Rule | Detail |
|---|---|
| Own words only | The question's text never counts toward needs, values, self-awareness or range |
| Seven needs | rest · connection · security · growth · autonomy · meaning · expression. `rest` is new |
| "Keeps reaching for" | A need must appear in at least 2 separate signals. At most 3 are kept |
| Whose need | "My wife needs more sleep" is not the writer's need |
| Declined | "I don't need any rest" is not a need. "I don't want to be alone" is |
| Notes count | A person who writes notes but answers no questions is now heard |
| Range | `emotionalRange` is now 0..100 as specified. It was 0..10 |

Known limits: English only, closed word lists. On independent sentences it hears fewer than half of the needs. When it hears none, the prompt says nothing about needs. Risk still reads the question text (F47).

---

## 3w. F49 — THE QUIET WAYS PEOPLE SAY IT (assembled 2027-01-01)

> *Silence from the scan is not safety.*

The crisis scan had only been tested on sentences written by the sessions that built it. Two separate writers, who never saw the code, each wrote 60 crisis notes and 40 ordinary ones.

| Set | Before | After | False alarms |
|---|---|---|---|
| A, used to widen the scan | 12 of 60 | 58 of 60 | 2 of 40 |
| B, never tuned on, scored once | 12 of 60 | **18 of 60** | 2 of 40 |

**18 of 60 is the fair number.** The scan misses about 7 in 10. A longer word list will not close that gap: set A learned its own sentences, and B shows how little carried over.

| Change | Detail |
|---|---|
| `qi46-ideation.ts` | New indirect patterns: not waking, no future, burden, farewell, settling affairs, urges. They only add hits |
| System prompt | Below elevated risk it now says: if their words suggest risk, ask them to reach a real person or a crisis line. Before, it said nothing |
| Memory prelude | "Keep it a self-care question" now yields to that rule |
| Fourth switch-on gate | "Crisis hearing accepted" on the admin card, with the 18 of 60. Open until Vadik decides. Like the other three, it reports and does not block |
| Person line | Below elevated, it says a low reading does not mean the person is safe |

Known limits: English only. Clauses are read one at a time, so meaning spread over two sentences is missed. No live model output was tested.

---

## 4. NEXT NODES (self-assembly queue)

| Node | Deliverable | Gate |
|---|---|---|
| ~~2~~ | ~~Consent flag + admin preview~~ | **ASSEMBLED 2026-11-16** |
| ~~4~~ | ~~Risk sensitivity: Heavy ≥ moderate~~ | **ASSEMBLED 2026-11-16** (folded into Node 2) |
| ~~3~~ | ~~COSMO® audit trail~~ | **ASSEMBLED 2026-11-17**. Migration `20261117120000` awaits Vadik's review |
| ~~5~~ | ~~"Calibrate me" toggle in Settings~~ | **ASSEMBLED 2026-11-18** as admin preview. Release = Vadik approves copy, sets `QI46_COPY_APPROVED = true` |
| ~~6 prep~~ | ~~Memory prompt surface behind flag~~ | **ASSEMBLED 2026-11-19**, flag `QI46_SURFACE_MEMORY` off by default |
| **6** | Turn the surface on for the closed beta of 12 | Migration run + Node 5 copy released + flag on |
| ~~7 prep~~ | ~~Admin beta read-out~~ | **ASSEMBLED 2026-11-20**: `/admin-api/qi46/readout`, privacy floor 3 |
| **7** | Read the beta, then tune the calibration weights | ≥ 2 weeks of `surface` audit rows |
| ~~F4~~ | ~~Ideation check: normalize, widen, label negation~~ | **ASSEMBLED 2026-11-21**. Negation stays a label. Downgrading it is Vadik's call |
| ~~F12 prep~~ | ~~Non-English text → standard path~~ | **ASSEMBLED 2026-11-22** as label + surface gate 5. Level unchanged |
| **F12** | Native-speaker ideation list (Russian first) | Vadik & Kuzya write and review the phrases. No machine translation |
| ~~Panel~~ | ~~Admin read-out card + switch-on gates~~ | **ASSEMBLED 2026-11-23** on `/us`, admin only, read-only |
| ~~Signal line~~ | ~~Per-person signal labels on `/us/:id`~~ | **ASSEMBLED 2026-11-25**, admin only, read-only, labels only |
| ~~0.2~~ | ~~Corpus lexicon v1 (drop `build`, add emotion words)~~ | **ASSEMBLED 2026-11-26**. Whole-word, engine-aligned keys |
| ~~0.3 prep~~ | ~~Voice-pair template + COSMO® screen + lexicon tag~~ | **ASSEMBLED 2026-11-28**. 70 empty slots |
| ~~F25~~ | ~~COSMO® gate hardening + `dependency-language`~~ | **ASSEMBLED 2026-12-21**. Stricter only |
| ~~F29~~ | ~~Ideation word forms + treatment, secrecy, machine denial~~ | **ASSEMBLED 2026-12-22**. Stricter only |
| ~~F32~~ | ~~Plans and passive wishes heard + harm and intimacy held~~ | **ASSEMBLED 2026-12-23**. Stricter only |
| ~~F33 + F31~~ | ~~Steady male voice: shaming, drink-as-care and life story held~~ | **ASSEMBLED 2026-12-24**. Stricter only |
| ~~F35~~ | ~~Blame, excused violence, cure, guilt and internals held~~ | **ASSEMBLED 2026-12-25**. Stricter only |
| ~~F37~~ | ~~Same words in other dress: contractions, markdown, pauses, line breaks~~ | **ASSEMBLED 2026-12-26**. Stricter only |
| ~~F40~~ | ~~At elevated risk, an action plus a real person~~ | **ASSEMBLED 2026-12-28**. Also clears real bridges it used to hold |
| ~~F42~~ | ~~Feeling, loss and closeness read from the person's own words~~ | **ASSEMBLED 2026-12-29**. QI·46 only |
| ~~F45~~ | ~~Whose feeling: other people's feelings, wishes and relief told apart~~ | **ASSEMBLED 2026-12-30**. QI·46 only |
| ~~F46~~ | ~~Needs and values read from the person's own words~~ | **ASSEMBLED 2026-12-31**. QI·46 only |
| ~~F49~~ | ~~Indirect crisis notes: independent test, wider scan, prompt and admin card made honest~~ | **ASSEMBLED 2027-01-01**. Hears 18 of 60 unseen notes |
| **F50** | A crisis check that reads meaning, not words: a model reads the note, the word scan stays as a second lock | Vadik approves the model call and its cost. Needed before the closed beta |
| **F47** | Question text also reaches the risk reading | Vadik decides: fixing it lowers some risk readings |
| **F48** | Live Memory profile reads questions as answers | Vadik approves a change to the shared trait readers |
| **F43** | The same misreading in the live Energy widget and summaries | Vadik approves a change to the shared analyzer |
| **F36** | How touch and longing should sound ("I am holding you", "I missed you") | Vadik & Kuzya decide, together with F28 |
| **F30** | Crisis path on live LOT® surfaces (none found in `src/`) | Vadik decides what a person in crisis is shown |
| **0.3** | Authored voice pairs: ≥ 10 cleared replies per register | Vadik & Kuzya write the replies in the template |
| **8** | Optional skip-code baseline (calibrated vs. standard) | Vadik decides (adds one write per Memory request) |

---

*QI·46 Engine Specification — v0.26 · Feeling reader + risk hearing + gate hardening*
*LOT Systems Corporation — Los Angeles, CA*
*Authored by Vadik & Kuzya*
*Node 1 assembled: November 15, 2026 · Node 2 assembled: November 16, 2026 · Node 3 assembled: November 17, 2026 · Node 5 assembled: November 18, 2026 · Node 6 prep assembled: November 19, 2026 · Node 7 prep assembled: November 20, 2026 · F4 assembled: November 21, 2026 · F12 prep assembled: November 22, 2026 · Read-out panel assembled: November 23, 2026 · Signal line assembled: November 25, 2026 · Lexicon v1 assembled: November 26, 2026 · Voice-pair template assembled: November 28, 2026 · F25 assembled: December 21, 2026 · F29 assembled: December 22, 2026 · F32 assembled: December 23, 2026 · F33 + F31 assembled: December 24, 2026 · F35 assembled: December 25, 2026 · F37 assembled: December 26, 2026 · F38 assembled: December 27, 2026 · F40 assembled: December 28, 2026 · F42 assembled: December 29, 2026 · F45 assembled: December 30, 2026 · F46 assembled: December 31, 2026 · F49 assembled: January 1, 2027*
