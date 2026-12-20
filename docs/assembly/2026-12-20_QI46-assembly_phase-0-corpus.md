# QI·46 Assembly Log — Phase 0 — Corpus Assembly
Date: 2026-12-20
Session: scheduled routine "LOT® proprietary AI engine for sale and LOT® use" · session_01B5eNPNXJktspgZYYRibUUC
Author: Vadik (checkpoints) · machine (phases)
Node: 2 — `docs/corporate/LOT_QI-46_ENGINE-2.md` (created this session)

```
SESSION CARD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Engine:      QI·46 · SELFWARE
Phase:       0 — Corpus Assembly
Gate:        HOLD
Code change: none (docs only)
Build:       not required — no source files touched
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Intake
- Brief: lock engine name; treat `LOT_QI-46_ENGINE-2.md` as the first node; begin self-assembly; goal = extract engine from soul + emotion signal and calibrate the human against a humanoid output register (grace, poetry, love, hugs, being there, being cool, male).
- Finding: `LOT_QI-46_ENGINE-2.md` **did not exist** in the repo. The existing spec is `docs/corporate/LOT_QI46_ENGINE.md` (v0.2, May 27 2026). Node 2 was created as an extension of v0.2, not a replacement.

## Decisions
1. **Name locked: QI·46**, codename SELFWARE. Already used in v0.2 and in live `qi_rfi` log events. Trademark clearance added as a licensing pre-requisite (registrability not verified).
2. **"Upload a being" defined honestly** as a consented, revocable **Soul Vector** (longitudinal emotion/intention/care model) — not consciousness transfer.
3. **Seven outputs → six registers + one voice axis.** "Male" modelled as a masculine voice axis applied on top of any register, set only by explicit user preference — never inferred.
4. COSMO® gate extended: no impersonating a human, no dependency language, crisis bypass, consent check.

## Sources read
| Source | Docs | Words | Role in corpus |
|---|---|---|---|
| `docs/corporate/` | 25 | 42,031 | institute / philosophy / voice |
| `docs/wiki/` | 33 | 267,866 | brand + technical |
| `docs/technical/` | 29 | 51,483 | technical |
| `docs/benchmark/` | 79 | 56,179 | engineering doctrine |
| `docs/assembly/` | 98 | 101,645 | build history |
| `docs/badges/` | 33 | 86,114 | voice / poetic copy |
| **Total in-repo** | **297** | **~605K** | ≈ 800K tokens of brand/philosophy text |

Live soul + emotion signal located in code (schema only — no user data is in the repo):
- `emotional_checkin` logs: `emotionalState` (14 states, `src/shared/types/index.ts:124`), `intensity`, `checkInType`, `note`
- `note`, `answer`, `intention`, `plan_set`, `self_care` log events
- `memory/trait-extraction.ts` → `extractUserTraits()`, `detectTraumaIndicators()`
- `memory/cohort-determination.ts`, `memory/pacing.ts`
- Inference: `src/server/utils/ai-engines.ts` — `OllamaEngine` (self-hosted) is already first in fallback order → natural Phase 1 base for "LOT® self-hosted" weights.

## Tagging summary
- Schema extended with `emotion_in`, `register`, `voice_axis`, `consent_training` (see Node 2 §5).
- Documents tagged: **0**. Tagging begins once the export pipeline exists.
- COSMO® cleared: 0 · flagged: 0.

## Corpus statistics
- Training pairs: **0 / 10,000 required.**
- In-repo text is prose, not prompt→completion pairs. It is usable for voice/style, not for register calibration.
- Register seed target: 600 hand-written pairs (100 × 6 registers) in Vadik's voice — the fastest route to a real calibration set.

## Vadik review notes
- None yet — awaiting review of Node 2 (name lock, Soul Vector definition, register table, voice-axis decision).

## Gate result — HOLD
```
[✔] Sources inventoried and catalogued (in-repo)
[ ] All documents tagged per schema            — export pipeline not built
[ ] COSMO® cleared on all training examples    — no examples yet
[ ] Corpus > 10,000 training pairs              — 0
[ ] JSONL validated                             — no JSONL yet
[ ] Vadik review: 100 random examples           — human gate
```
Blockers that need a human, not the machine:
1. **Consent model** for using subscribers' emotional data (Soul Vector + separate training opt-in). Platform users' check-ins and notes are sensitive personal data — they cannot enter a training corpus without explicit opt-in.
2. **Production DB access** for the Log → JSONL export. That data isn't in the repo, and it shouldn't be.
3. **Register seed pairs**: Vadik writes (or approves) 600 examples.

## Next session
Phase 0 continues with P0.5: draft 100 register seed pairs for each of the six registers (R1–R6) as JSONL for Vadik to review. No user data needed for this step.

---
*QI·46 · Phase 0 · 2026-12-20 · Vadik & Kuzya*
