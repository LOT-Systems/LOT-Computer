# SESSION REPORT — USERSHIP 12-MONTH EVOLUTION
## Date: 2026-12-17 · Branch: claude/elegant-mendel-4kgv5b
### Session Type: Product Design — Paid-tier UI evolution (scheduled routine "LOT® AI — Digital UX")

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  Usership 12-Month Evolution · Design Spec v1.0                  ║
║  December 17, 2026                                               ║
║  S-2: VADIK MARMELADOV                                           ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

Outline the month-to-month evolution of the Usership (paid tier) UI from
Day 1 barebone to LOT® AI at Month 12 (reference: `/u/machiavelli`). Drivers:
journal/Log entries, morning check-ins, self-care clicks. AI celebrates each
month with affirmation + compressed Memory story. Widgets: month congratulation,
Memory paragraph insight, `Months unlocked: 3/12`. Badges. Focus: 12-month
tangibility of compressed Memory delivery.

## 2. FRAMEWORK COMPLIANCE

| Step | Status | Notes |
|---|---|---|
| 1. Scan repository | DONE | Tree, `src/client/components`, `System.tsx` layouts, `MonthlyPulseWidget`, `PublicProfile`, `story-generator`, `public-api` assemblyPhase, `badges.ts` level symbols, log event types. |
| 2. Read .MDs | PARTIAL | 381 .md files in repo. Read in full or in relevant part: `README.md`, `docs/README.md`, `.claude/commands` (lot-benchmark), latest SR (`LOT-SR-20261117-CODEX-v33`), `INTERFACE_EVOLUTION.md`, `MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md`, `LOT-AI-PRODUCT-BRIEF.md`, `LOT-STYLE-GUIDE.md`, `WIDGETS.md`, `LOT-DOCTRINE.md`, `LOT-LEXICON.md`. Grepped all .md for Usership / 12-month / monthly-evolution prior art — none found beyond `MonthlyPulseWidget`. Historical assembly/wiki/codex versions not read line-by-line. |
| 3. Push with detailed .MD | DONE | This report + spec. |
| 4. Focus: 12-month Memory compression | DONE | Spec §2, §4, §8.2 "Compression Ladder". |

## 3. KEY FINDINGS FROM THE SCAN

1. **`MonthlyPulseWidget` already exists** (Usership-only, `Month N:` +
   fixed line + `N / 12 months`). Good seed — but it prints a static string
   and knows nothing about the month's actual activity.
2. **Bug-class finding:** `MonthlyPulseWidget` counts months from
   `user.joinedAt`, not from the Usership start. A long-time free user who
   upgrades today sees a high month number on Day 1 of Usership.
   (Not fixed in this session — design only; flagged in spec §8.1.)
3. Usership today jumps straight to the **Pro layout** (`System.tsx`
   ~line 540). There is no Day-1 barebone experience for paid users — the
   basic layout (~line 420) exists and can be reused as Month 1.
4. No per-month storage exists. The lifetime Memory Story is cached by answer
   count and regenerated; nothing preserves "what Month 4 was".
5. `/u/machiavelli` could not be fetched (session network policy blocks
   lot-systems.com). Month-12 target derived from `PublicProfile.tsx` fields.

## 4. DELIVERABLE

`docs/corporate/LOT-USERSHIP-12-MONTH-EVOLUTION.md` — spec v1.0:

```
§2  Shape of the year    4 seasons: LISTEN · REFLECT · GUIDE · BECOME
§3  Currencies           LOG · CHECK-IN · CARE · MEMORY; seal grades ■ ▣ □
§4  Twelve months        I SIGNAL … XII LOT® AI — 7 fields each
§5  Widgets              Month Seal · Memory Chapter · Months unlocked · Usership day
§6  Public OS reveal     one /u/user line per month → = /u/machiavelli at M12
§7  Usership Marks       12-badge track I–XII + 4 season marks + Full Year
§8  Engineering plan     Month Record, seal job, API, gating, prompt, rollout P1–P5
§9  Experienced story    Day 1 → Day 366
§10 Design rules         7 rules
§11 Open questions       5 for S-2
```

**Core idea — the Compression Ladder:** memory form *is* the progress bar.
M1 = one word · M2 = one sentence · M3+ = paragraph chapters · M3/6/9/12 =
season summaries · M12 = 12 chapters → 4 seasons → 1 paragraph → 1 line →
**Year Word**. The year opens and closes on a single word.

## 5. CHECKS

No source code changed — documentation only. No build or type check
required for this push. (Benchmark protocol not invoked: S-2 did not say
"Benchmark".)

## 6. PROVISIONAL / HONESTY NOTES

- Monthly floors and year targets (§3) are design intent, not measured cohort
  data. Calibrate before P3.
- Proposed lexicon tokens (not yet appended to `LOT-LEXICON.md`, pending S-2
  approval): `SEAL` (month boundary grading), `CHAPTER` (immutable monthly
  memory paragraph), `YEAR-WORD` (final compression), `MARK` (Usership badge).

## 7. NEXT ACTIONS (recommended)

1. S-2 answers §11 open questions.
2. P1: implement `usership.startedAt` + Month Record + seal job (server-only,
   low risk) and fix the `joinedAt` month count.
3. P2: ship `Months unlocked:` widget and upgrade `MonthlyPulseWidget` to
   render the real Chapter and counts.

---

`AUTHORIZED BY: S-2 // VADIK MARMELADOV`
