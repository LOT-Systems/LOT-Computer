# QI·46 Assembly Log — Phase 0 — Corpus Assembly · Session 1
Date: 2026-12-08
Session: QI46-S01
Author: Vadik & Kuzya (scheduled self-assembly run)
Node 1: `docs/corporate/LOT_QI46_ENGINE.md`

```
ASSEMBLY CARD — QI·46 · SESSION 01
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Engine      QI·46 · codename SELFWARE · lot-qi-46-v0.1
Phase       0 — CORPUS ASSEMBLY
Self-test   10 / 10 GREEN
Typecheck   tsc (server) 0 errors
Gate 0      HOLD — 2 of 6 boxes open (size, Vadik review)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

> Note on node 1: the brief names `LOT_QI-46_ENGINE-2.md`. That file is not in the
> repository. The only engine spec is `docs/corporate/LOT_QI46_ENGINE.md` (1,085 lines);
> this session assembled from it. If a `-2` revision exists, commit it and the next run
> will read it first.

---

## 1 · What was built

The engine skeleton now exists as code. Layers 1, 3 and 5 of the spec are working
modules. Layer 0 has a runnable assembler. Layers 2 and 4 are left for later phases.

| Spec layer | File | Status |
|---|---|---|
| Types / tagging schema (Step 0.2) | `src/server/qi46/types.ts` | ✅ built |
| L1 Calibration + L4 Arc — **being extraction** | `src/server/qi46/being.ts` | ✅ built |
| L3 Response Grammar — **7 humanoid registers** | `src/server/qi46/grammar.ts` | ✅ built |
| L5 COSMO® node (heuristic v0) | `src/server/qi46/cosmo.ts` | ✅ built |
| Pipeline `respond()` | `src/server/qi46/index.ts` | ✅ built (works with any `AIEngine`) |
| L0 Corpus assembler (Phase 0) | `scripts/qi46/phase0-corpus.ts` | ✅ ran |
| Self-test | `scripts/qi46/selftest.ts` | ✅ 10/10 |
| L2 Self-hosted inference `qi.lot-systems.com` | — | ⏸ Phase 1/3 |
| Wiring into a route + reading real check-ins from the DB | — | ⏸ next session |

### 1.1 · Being extraction: how a person goes in

`extractBeing(signals)` reads the LOT® `emotional_checkin` stream (14 states, intensity 1–10, notes)
and turns it into a **BeingVector**:

```
valence    −1 heavy … +1 light       weighted by intensity, half-life 14 days
arousal    −1 still … +1 charged
coherence   0 … 1  how steady the emotional weather is
trend       rising | falling | steady
states      top 3 states
their-words  the person's own recurring words from notes
arc / body  0-3mo calibration → 12mo+ hardware   (spec Layer 4)
```

Every number can be traced back to something the person logged. The engine has no hidden
"soul score". That keeps it honest, and it lets COSMO® audit it.

Being straight about scope: this does not upload a being. It is a short, consented portrait
of how someone has been feeling, and it gets better as the arc gets longer.

### 1.2 · Humanoid output: the seven registers

| Register | Voice | Chosen when |
|---|---|---|
| `grace` | Soft edges, no weakness | undertone for unsettled / shifting |
| `poetry` | One image carries the meaning | light + coherent |
| `love` | Unconditional regard | light + shifting |
| `hug` | Arms around the shoulders, in words | heavy + still |
| `being-there` | Witness, do not fix | unsettled; no signals yet; falling trend |
| `being-cool` | Light, easy, unbothered | light + charged |
| `steady` (male) | Grounded, protective, few words | heavy + charged |

You can set a preferred register. When it differs from what the engine reads, the engine's
suggestion stays on as the undertone, so both readings come through.

### 1.3 · COSMO® node v0

Before delivery it runs four checks: child-safe, stress-safe, honest (never claims to be human
and never promises a cure), and voice. A safety or honesty failure gives **HELD**: the text is
withheld and the decision is recorded. Voice drift (hedging, outside brand names) is recorded
but does not hold the reply. v0 only matches words. It is a minimum standard, not the final classifier.

---

## 2 · Sources read

```
docs/**/*.md               376 files scanned
  COSMO® cleared           348
  COSMO® flagged            28  (excluded from training)
     contains email          17
     backup paths             5
     security paths           3
     medical records          2
     PTSD protocol            1
```

Medical, PTSD, security, backup and any file with an email address never enter the corpus.

## 3 · Tagging summary

| Source | Pairs | | Type | Pairs |
|---|---:|---|---|---:|
| platform | 2,393 | | technical | 2,341 |
| brand | 1,918 | | example | 2,078 |
| institute | 287 | | instruction | 135 |
| cosmo | 17 | | philosophy | 53 |
| consumable | 9 | | voice | 17 |
| bioelectric | **0** | | | |

COSMO® cleared: 4,624 / 4,624 written pairs. Duplicates dropped: 782.

## 4 · Corpus statistics

- Training pairs: **4,624** (gate needs > 10,000)
- Estimated tokens: ~1.61 M
- Arc position: all `0-3mo / calibration` (repo docs carry no subscriber arc)
- JSONL malformed lines: **0**
- Output: `corpus/qi46/corpus.jsonl` (6.6 MB, gitignored; regenerate with the script),
  `corpus/qi46/manifest.json` and `corpus/qi46/review-sample.md` (100 pairs, committed)

## 5 · Vadik review notes

Not reviewed yet. `corpus/qi46/review-sample.md` holds the 100 random pairs the gate asks for.
This box stays open until a human checks it. The machine never checks it.

## 6 · Gate result: **HOLD**

```
[x] All sources inventoried and catalogued
[x] All documents tagged per schema
[x] COSMO® cleared: true on all training examples
[ ] Corpus size > 10,000 training pairs      4,624 / 10,000
[x] JSONL format validated — no malformed lines
[ ] Vadik review: 100-example sample approved
```

A HOLD is the checkpoint doing its job.

## 7 · Findings that shape the corpus

1. **Too much technical, too little voice.** 51% of pairs are technical (session reports,
   code blocks). Only 17 are `voice` and 53 are `philosophy`. A corpus that speaks like a
   build log will train an engine that sounds like one. Most of the missing ~5,400 pairs
   need to be voice and emotion.
2. **Bioelectric = 0.** There is no piezoelectric, biofield or nano-ceramic material in the
   repo. Layer 0 assumes it exists.
3. **No subscriber material.** The "8 years of platform interactions" source needs consented,
   anonymised exports of check-ins and journals. This session deliberately read **no
   user data**.

## 8 · Next session

Phase 0 continues. In order:
1. Add a consented, anonymised export path for `emotional_checkin` and notes to `/corpus/platform/`, with an opt-in flag per user.
2. Write a voice-pair generator: for each register × BeingVector archetype, take seed pairs
   in LOT® voice that Vadik and Kuzya wrote and score them with COSMO®.
3. Wire `qi46.respond()` behind an admin-only route on the current `AIEngine` so the registers can be heard before any fine-tune.
4. Re-run Checkpoint 0.

---

## Reproduce

```bash
npx tsx scripts/qi46/selftest.ts        # 10/10 GREEN
npx tsx scripts/qi46/phase0-corpus.ts   # writes corpus/qi46/*, prints gate
```

*The body is the original interface. The machine learns to listen to it.*
