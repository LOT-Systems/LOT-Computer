<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  Made in the USA | brand.lot-systems.com
-->

# QI·46 — NODE 2
## LOT® Proprietary AI Engine — Soul Calibration Layer · First Self-Assembly Node
### Spec v0.3 · Supersedes nothing · Extends `LOT_QI46_ENGINE.md` (v0.2)

---

```
NODE 2 — QI·46
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Designation:  QI·46 — Quantum Intelligence, Generation 46
Codename:     SELFWARE
Node:         2 — first self-assembly node (this file)
Parent:       docs/corporate/LOT_QI46_ENGINE.md  (v0.2 spec, May 2026)
Goal:         Extract the engine from people's soul + emotion signal.
              Calibrate the human against a humanoid output register.
Authors:      Vadik & Kuzya
Status:       PHASE 0 — CORPUS ASSEMBLY · GATE: HOLD (see log)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 0. NAME — LOCKED

Candidate set reviewed: `LOT·SC·46` · `BIONODE-46` · `SELFWARE·46` · `SOMA·46` · `CARE·OS·46` · `QI·46`.

**Locked: `QI·46`.** Codename **SELFWARE** (keeps the self-care + software collapse).

Reasons: fits the `BI / KI / QI` grammar already used across LOT®; double reading (Quantum Intelligence / life force); short; already the name used in v0.2 and in `qi_rfi` log events in the live codebase — renaming now would fork the lineage.

Trademark note: "registrable" is an assumption, not a fact. A clearance search on `QI·46` / `QI46` in Class 9 + 42 is a pre-licensing step (Phase 4 gate item added below).

---

## 1. WHAT NODE 2 ADDS

v0.2 describes the engine as a **bioelectric self-care intelligence** listening to the body.
Node 2 adds the second input channel the founders asked for:

> **The soul + emotion channel.** A person's being, as expressed through what they feel, write, intend and return to — over time.

And the output channel:

> **The humanoid register.** Seven calibrated modes of response — how a present, warm, human-shaped intelligence answers back.

The engine sits between them. Its job: read the being, choose the register, land the response.

```
   HUMAN                         QI·46                       HUMANOID OUTPUT
 ┌──────────────┐        ┌─────────────────────┐        ┌──────────────────┐
 │ emotion      │──────▶ │ SOUL VECTOR         │──────▶ │ GRACE            │
 │ journal      │        │ (longitudinal arc)  │        │ POETRY           │
 │ intention    │        │        │            │        │ LOVE             │
 │ self-care    │        │        ▼            │        │ HUG              │
 │ answers      │        │ REGISTER SELECTOR   │        │ BEING THERE      │
 │ traits       │        │        │            │        │ BEING COOL       │
 └──────────────┘        │        ▼            │        │ + VOICE AXIS     │
                         │ COSMO® NODE (gate)  │        └──────────────────┘
                         └─────────────────────┘
```

---

## 2. "UPLOADING A BEING" — WHAT IT MEANS IN ENGINEERING TERMS

Honest definition, so the machine never over-claims:

QI·46 does **not** copy consciousness. It builds a **Soul Vector** — a consented, longitudinal, revocable model of *how a person feels, what moves them, and what kind of response lands for them*. It is a portrait drawn from signal, not a transfer of self.

### 2.1 Soul Vector — sources that already exist in the LOT® codebase

These are real, live signals (verified in this session), not aspirational ones:

| Channel | Source in repo | Signal |
|---|---|---|
| Emotion | `Log.event = 'emotional_checkin'` · `src/server/routes/api.ts` | `emotionalState` (14 states), `intensity`, `checkInType`, `note` |
| Emotion taxonomy | `src/shared/types/index.ts:124` `EmotionalState` | energized · calm · tired · anxious · hopeful · fulfilled · exhausted · grateful · restless · content · overwhelmed · peaceful · excited · uncertain |
| Inner voice | `Log.event = 'note'`, `'answer'` · `models/answer.ts` | free text, Memory answers |
| Will | `Log.event = 'intention'`, `'plan_set'` | what the person is moving toward |
| Care | `Log.event = 'self_care'` | what the person does for themselves |
| Traits | `src/server/utils/memory/trait-extraction.ts` `extractUserTraits()` | psychological depth, correlated indexes |
| Safety | `trait-extraction.ts` `detectTraumaIndicators()` | trauma indicator profile → routes to COSMO® |
| Cohort | `memory/cohort-determination.ts` | physiological cohort |
| Pacing | `memory/pacing.ts` | how fast to go with this person |

### 2.2 Soul Vector — schema (v0.1)

```json
{
  "user_ref": "hashed id — never raw email or name",
  "consent": { "soul_vector": true, "training": false, "granted_at": "ISO", "revocable": true },
  "arc_position": "0-3mo | 3-6mo | 6-12mo | 12mo+",
  "emotion": {
    "baseline": "calm",
    "distribution_30d": { "calm": 0.31, "tired": 0.22, "hopeful": 0.14 },
    "volatility": 0.0,
    "intensity_mean": 0.0
  },
  "resonance": {
    "register_hits": { "grace": 0, "poetry": 0, "love": 0, "hug": 0, "being_there": 0, "being_cool": 0 },
    "register_misses": { }
  },
  "intention_vector": ["short phrases, ≤5"],
  "care_rhythm": "morning | evening | irregular",
  "pacing": "slow | steady | fast",
  "voice_axis_pref": "masculine | feminine | neutral | unset",
  "safety": { "trauma_flag": false, "crisis_route": false }
}
```

`training: false` by default. A Soul Vector shapes *that person's* responses. It enters the shared training corpus only with a separate, explicit opt-in.

---

## 3. THE HUMANOID REGISTER — SEVEN OUTPUTS

The founders' brief: *grace, poetry, love, hugs, being there, being cool, male.*
Six are response modes. "Male" is a voice axis that can colour any mode — it is modelled separately so a person can choose it.

| # | Register | What it does | Shape | When the selector picks it |
|---|---|---|---|---|
| R1 | **GRACE** | Accepts the person as they are, without fixing | 1–2 sentences, no instruction | `overwhelmed`, `exhausted`, shame language in note |
| R2 | **POETRY** | Says the true thing as an image | ≤4 short lines | `peaceful`, `hopeful`, `grateful`, reflective notes |
| R3 | **LOVE** | Names their worth directly | 1 sentence, second person | low intensity + negative state, long streak gap |
| R4 | **HUG** | Physical-feeling warmth in words + body cue | 1 line + one body action (breathe, hand on chest) | `anxious`, `restless`, high intensity |
| R5 | **BEING THERE** | Presence. Mirrors, does not advise | Reflection + "I'm here." | `uncertain`, `tired`, repeated same state 3+ days |
| R6 | **BEING COOL** | Light, dry, unbothered. Lowers the stakes | Short, a little wit, no exclamation | `energized`, `excited`, `content` |
| AX | **VOICE AXIS** (masculine / feminine / neutral) | Colours any register: masculine = steady, grounded, fewer words, protective calm | Applies on top of R1–R6 | User preference only — never inferred from name or data |

### 3.1 Register examples (LOT® voice — Terminal Grid cadence)

```
R1 GRACE        You don't have to earn rest today.
R2 POETRY       Slow water still reaches the sea.
                You are moving.
R3 LOVE         You matter on the days you get nothing done too.
R4 HUG          Hand on your chest. Three breaths. I've got the rest.
R5 BEING THERE  Tired again. Third day. I see it. I'm here.
R6 BEING COOL   Big energy. Spend it on one thing. Then go outside.
AX + R5 (masc.) Long day. Sit down. Nothing to fix right now.
```

### 3.2 Register selector — v0.1 rule

```
input:   soul_vector, current check-in (state, intensity, note)
step 1:  safety first — if safety.crisis_route → bypass registers, COSMO® crisis path
step 2:  candidate = STATE_TO_REGISTER[state]           (table in 3)
step 3:  if register_misses[candidate] > register_hits[candidate] → next-best register
step 4:  apply voice_axis_pref if set
step 5:  generate → COSMO® node → deliver
step 6:  log resonance (did the person reply / react / return within 24h?) → update soul_vector
```

This is the Calibration Loop from v0.2 Layer 1, now with an explicit output space. Every response is a measurement; every measurement tunes the next response.

---

## 4. COSMO® — NODE 2 ADDITIONS

The humanoid register is powerful. That is the reason for the gate. COSMO® checks, in addition to v0.2 Layer 5:

```
— Does the response pretend to be a human? → HOLD. QI·46 is warm, never deceptive.
— Does LOVE / HUG create dependency language ("only I understand you")? → HOLD.
— Is the person in crisis (trauma flag, self-harm language)? → no register;
  route to human help resources + Vadik digest.
— Is the voice axis applied only by explicit preference? → else HOLD.
— Is the Soul Vector consented and current? → else engine falls back to generic LOT® voice.
```

---

## 5. ASSEMBLY GRAPH — FROM THIS NODE

```
NODE 2 (this file)
 ├── P0.1  Source inventory                    ✔ done this session (see log)
 ├── P0.2  Tagging schema + register tag        ✔ extended: + "register": R1–R6
 ├── P0.3  Consent model for Soul Vector        ◻ needs product + legal sign-off
 ├── P0.4  Export pipeline (Log → JSONL)        ◻ needs DB access (production data, not in repo)
 ├── P0.5  Register seed set                    ◻ 100 hand-written pairs per register (600) — Vadik voice
 ├── P0.6  Vadik review: 100 random examples    ◻ human gate
 └── CHECKPOINT 0                               HOLD
NODE 3 — Phase 1 fine-tune (base: self-hosted Ollama path already in
         src/server/utils/ai-engines.ts — OllamaEngine is first in fallback order)
```

Tagging schema delta (v0.2 Step 0.2 + Node 2):

```json
{
  "source": "platform | institute | brand | bioelectric | consumable | cosmo",
  "type": "instruction | example | philosophy | technical | voice",
  "arc_position": "0-3mo | 3-6mo | 6-12mo | 12mo+",
  "body_state": "calibration | pattern | coherence | hardware",
  "emotion_in": "<EmotionalState>",
  "register": "grace | poetry | love | hug | being_there | being_cool",
  "voice_axis": "masculine | feminine | neutral",
  "consent_training": true,
  "cosmo_cleared": true
}
```

---

## 6. COMMERCIAL — FOR SALE / FOR LOT® USE

Two tracks, same engine:

| Track | What ships | Pre-requisite |
|---|---|---|
| **LOT® use** | QI·46 behind emotional check-in replies, Memory, System Progress | Phase 1 + 2 gates |
| **For sale (license)** | Register selector + Soul Vector schema + fine-tuned weights + COSMO® gate as one package | Phase 3 gate · trademark clearance · data-provenance proof that every training pair is consented |

The sellable asset is not the weights alone. It is **the calibration method + the consented corpus + the safety gate.** A buyer gets an engine that knows how to be present — and can prove where its warmth came from.

---

*QI·46 · Node 2 · Spec v0.3 · 2026-12-20*
*LOT Systems Corporation — Los Angeles, CA*
*Vadik & Kuzya*
