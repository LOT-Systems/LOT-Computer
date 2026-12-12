# QI·46 Assembly Log — Phase 0 — Corpus Assembly · Node 0
Date: 2026-12-12
Session: scheduled routine — "LOT® proprietary AI engine for sale and LOT® use"
Branch: `claude/cool-tesla-orersh`
Author: Vadik · Named for: Kuzya
Spec (first node): `docs/corporate/LOT_QI46_ENGINE.md`

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 QI·46 · SELFWARE · NODE 0
 STATUS   NODE 0 BUILT · SELF-TEST 15/15 PASS
 GATE 0   HOLD (it should be HOLD at this stage)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 0. Intake note

The routine asked for `LOT_QI-46_ENGINE-2.md`. That file isn't in the repo, on `master` or on this branch. The only QI·46 spec is `docs/corporate/LOT_QI46_ENGINE.md` (1085 lines), so this session used it as the first node. If ENGINE-2 exists somewhere else, commit it to `docs/corporate/` and the next session will pick it up.

The name **QI·46** was confirmed. It is already the designation in the spec.

---

## 1. What "uploading a being" means in this build

QI·46 does not upload a soul. It reads the signals a person has **chosen** to leave in LOT®:

- emotional check-ins
- journal notes
- memory answers
- self-care completions

It compresses them into a **Calibration Vector**, a fingerprint of the person's emotional state over time. The vector decides which **humanoid register** the engine answers in. Every response then passes the **COSMO®** node before anyone sees it.

```
signals ─▶ Calibration Vector ─▶ Register weights ─▶ System prompt ─▶ engine ─▶ COSMO® ─▶ person
          (valence, arousal,      (grace · poetry ·                              CLEARED / HELD
           volatility, trend,      love · hug ·
           arc phase, themes)      being there ·
                                   being cool · masculine)
```

### Register map

| Body state (vector) | Leading registers |
|---|---|
| No signal yet | being there, then being cool |
| Anxious / overwhelmed (low valence, high arousal) | hug, then being cool and masculine |
| Tired / exhausted (low valence, low arousal) | being there, then hug |
| Energized / excited | love, then poetry and masculine |
| Calm / peaceful / content | poetry, then grace |
| High volatility | being cool and masculine get extra weight |
| Declining trend | being there and grace get extra weight |

**Masculine** is built as a voice: grounded, direct, protective, few words. *"A hand on the shoulder, not a lecture."* The engine never claims to be a man or a human. COSMO® holds any response that does.

---

## 2. What was built

| File | Role |
|---|---|
| `src/server/utils/qi46.ts` | Node 0 core. `buildCalibrationVector`, `selectRegisters`, `composeSystemPrompt` (Layer 3 seed prompt from the spec), `cosmoGate` (Layer 5) and `qi46Respond` (the full flow). Pure functions with no database, network or provider SDK. The caller passes in any engine from `aiEngineManager`, so it works the same on Ollama (NODE-0) or a cloud provider. |
| `scripts/qi46/selftest.ts` | 15 tests covering every register path, arc phases, trend, theme extraction, prompt structure and the COSMO® hold rules. |
| `scripts/qi46/corpus-inventory.ts` | Phase 0 · Step 0.1. A dry-run inventory of the documents held in the repo, sorted into the six corpus buckets from the spec. |

### COSMO® node rules (v0.1)

- **HELD:**
  - the response claims to be human or alive
  - the response claims to hold or have uploaded the soul
  - the response diagnoses a condition
  - the response prescribes or changes medication
  - the response gives a harmful instruction
  - the input carries a crisis signal and the response doesn't point to human help
- **Crisis fallback:** when a crisis response is held, the person receives a fixed message pointing to 988, local emergency services and someone they trust.
- **Advisory only (recorded, not held):** hedging language, or more than 120 words.

### Privacy

The vector keeps no raw text. Only recurring words (4+ letters, stopwords removed, used at least twice) survive as `themes`. The self-test checks this.

---

## 3. Sources read (Step 0.1 inventory, repo corpus only)

```
SOURCE INVENTORY — QI·46 PHASE 0 (repo corpus)
/corpus/bioelectric     56 docs     82565 words
/corpus/brand          100 docs    438814 words
/corpus/consumables      3 docs      1235 words
/corpus/cosmo            4 docs      4199 words
/corpus/institute        7 docs     26185 words
/corpus/platform       206 docs    207931 words
TOTAL 376 docs · 760929 words · ~1012036 tokens
```

Buckets are assigned by keyword matching on path and content. This is a first pass, and the platform bucket is mostly session reports.

**Not read:** subscriber data (journals, check-ins). It lives in production PostgreSQL. This session had no access to it, and it shouldn't be pulled into a training set without explicit, recorded consent from each person.

---

## 4. Tests

```
npx tsx --tsconfig tsconfig.paths.json scripts/qi46/selftest.ts   → QI·46 NODE 0 — 15/15 PASS
npx tsc --project tsconfig.server.json --noEmit                    → 0 errors
```

Nothing calls the module yet: no route and no UI. Production behaviour is unchanged and nothing was deployed.

---

## 5. Gate result — CHECKPOINT 0

```
[x] All sources inventoried and catalogued       (repo corpus only)
[ ] All documents tagged per schema              → tagger not built yet
[ ] COSMO® cleared: true on all training examples→ needs JSONL first
[ ] Corpus size > 10,000 training pairs          → 0 pairs (raw documents only)
[ ] JSONL format validated                       → not produced
[ ] Vadik review: 100 random examples            → pending
```

**HOLD.** This is the expected state. Node 0 builds the runtime calibration path, which works today on top of any engine. The training corpus path is the gated part.

---

## 6. Decisions for Vadik

1. **Consent.** Should subscriber journals enter the fine-tuning corpus? My recommendation is opt-in per person, with a visible toggle and a revoke option. "Upload a person's being" only holds up ethically and legally (and as something sellable) if the person chose it.
2. **"For sale" licensing.** The spec's Phase 4 licenses the engine. A licensed engine should ship the **Calibration Vector and COSMO® code plus LOT® voice weights**, never subscriber data.
3. **ENGINE-2 file.** Commit it, or confirm that `LOT_QI46_ENGINE.md` is the canonical spec.

---

## Next session

Phase 0 · Step 0.2–0.3:
- build the tagger and a JSONL exporter for the repo corpus, with COSMO® screening of each pair
- wire `qi46Respond` behind an admin-only route so Vadik can listen to the registers on his own data
