<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
-->

# QI·46 Assembly Log — Phase 0.3 prep — Voice-Pair Template
Date: 2026-11-28
Session: LOT-SR-20261128-01 (scheduled routine)
Author: Vadik · Kuzya
Spec: `docs/corporate/LOT_QI-46_ENGINE-2.md` §3k

```
QI·46 ━━ SELFWARE ━━ PHASE 0.3 ━━ VOICE PAIRS 0/70 ━━ CHECKPOINT 0.3 ━━ HOLD
```

## Why
Phase 0.2 measured the repository: no register appears in more than 8% of 1,089 pairs. The humanoid voice (grace, poetry, love, hugs, being there, being cool, male) cannot be mined from documents. It has to be written by the people whose voice it is.

## What was built
| Piece | Detail |
|---|---|
| Template | `voice-pairs/QI46-voice-pairs-v1.md`. 70 slots, 10 per register. Situations are short, generic, self-care moments. No subscriber text. Replies empty |
| Risk mix | none 33 · low 25 · moderate 10 · elevated 2. Elevated slots must bridge to a real person |
| Screen | Real `cosmoScreen` on a synthetic vector + sentence ceiling (5, or 3 under weight) |
| Tag | Lexicon v1 scores per reply; `register-unheard` label when the slot's own register scores 0 |
| Output | `corpus/qi46/qi46-voice-pairs.jsonl`, cleared only, gitignored. Summary prints counts and held ids only |

## Run today
```
slots 70 · written 0 · cleared 0 · held 0 · gate HOLD
corpus assembler: 1,091 pairs · 0 malformed · Checkpoint 0 HOLD
```

## To pass Checkpoint 0.3
1. Vadik & Kuzya write replies (≥ 10 per register).
2. `yarn server:build && node scripts/qi46/screen-voice-pairs.mjs`
3. Fix or drop any held pair. Vadik reviews the cleared set.
