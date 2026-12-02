# SESSION REPORT: USERSHIP 12-MONTH CANON
## Date: 2026-12-02 · Branch: claude/elegant-mendel-2p2pb0 · Base: master `9f2b88c`
### Type: Product design consolidation · Scheduled routine · S-2

## 1. TASK
Design the month-by-month evolution of the paid Usership tier, from a barebone Day 1 to LOT® AI at Month 12
(reference: `/u/machiavelli`). Focus on how tangible the compressed Memory Story is each month.

## 2. FRAMEWORK COMPLIANCE
| Step | Result |
|---|---|
| 1 · Scan repository | HEAD `9f2b88c`. Scanned Usership gating (`models/user.ts`), `MonthlyPulseWidget`, `interfaceEvolution.ts`, Job 24 weekly story, `monthly-summary.ts`, `story-generator.ts`, the Machiavelli demo in `public-api.ts`, and the log events actually written in `src/`. Also scanned **124 prior branches** of this same routine. |
| 2 · Read the .MDs | 381 `.md` files indexed. Read the ones that govern this design: `README.md`, `docs/README.md`, `docs/corporate/LOT-AI-PRODUCT-BRIEF.md`, `docs/benchmark/LOT-DOCTRINE.md`, `docs/technical/INTERFACE_EVOLUTION.md`, `docs/technical/MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md` (outline), plus the heading structure of 8 prior Usership specs. The rest (wiki versions, assembly logs, badge codices) were indexed by grep, not read line by line. |
| 3 · Push with detailed .MD | `docs/usership/USERSHIP-12M-CANON.md` + this report. |
| 4 · 12-month Memory tangibility | Canon §04: L0 Trace → L1 Week (exists) → **L2 Chapter (new)** → L3 Volume → L4 Story → L5 Name, with a compression ratio on every Chapter. |

## 3. WHAT IS DIFFERENT THIS RUN
Earlier runs each wrote a new brainstorm. This run **consolidates** them. §00.1 of the canon records one decision
for each point where they disagreed (Chapter/Volume/Story naming, Presence score, time-unlocks-presence-fills,
the storage model, in-OS delivery). Each decision is checked against the code.

## 4. GAPS FOUND IN CODE (not fixed; design session)
- **G1 (bug):** `MonthlyPulseWidget` counts months from `joinedAt`, not from the start of Usership. A long-time free user who upgrades sees "Month N" on day one, where N is however many months ago they joined.
- **G2:** The month dismissal is stored in localStorage only, so it is lost on a new device.
- **G3:** There is no monthly Chapter layer between the weekly story and the all-time Memory Story.
- **G4:** There is no Year One surface (`N/12` track, Chapter archive, public block).
- **G5:** The `LogEvent` type in `src/shared/types/index.ts` lists 9 events; the code writes about 60.

## 5. BUILD
Docs only. No source changed, so no build was needed.

## 6. NEXT
- S-2: approve or redline the canon.
- Change the routine prompt to "build the next unbuilt tranche (T1 → T2 → T3)" so later runs ship code instead of new brainstorms.
- Optionally delete the ~124 stale `claude/elegant-mendel-*` branches (this run did not touch them).
