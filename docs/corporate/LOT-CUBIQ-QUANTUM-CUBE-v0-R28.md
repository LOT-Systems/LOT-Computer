================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R28
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R28
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-21
VERSION:  0.28 — THE LINE UNDER THE SIDE GAP
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R27.md (2026-11-10 … 2026-12-19)
================================================================================

R28 is the twenty-eighth development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R28 takes two items from R27 §13's "if
not" list. R27 showed that the side gap a walk needs depends on how well
the cube knows where it is (the ToF position-fix σ), and measured it at two
points: 2.5 mm → 17 mm, 5 mm → 21 mm. Anything above 5 mm was refused
because nothing was known there. R28 measures the line at five points,
records where every failed walk stops, and gives the platform a geometric
rule for ending walks short of fragile neighbours. 240 cells × 100,000 =
24 million walks. Five results.

  1. THE LINE (F227). Minimum fixed-aim side gap by ToF σ, under the R24
     rule (≤ 2 stuck per 100,000 and 0 contacts in every cell, at that
     gap and every wider one):
         ToF σ   2.5    3.5    5.0    6.0    7.0 mm
         gap     17     21     21     25     25  mm
     The 17 mm row holds only up to 2.5 mm: 3.5 mm already fails at 17
     (4 stuck at 10 mm strides, σ 2°). Above 5 mm the rule needs 25 mm
     (R24's per-hop number). At 29 mm every σ is 0 in 1.2 M.
  2. THE TAIL GROWS FASTER THAN THE NOISE (F227). Pooled stuck walks at
     17 mm: 4 / 12 / 95 / 325 / 973 per 1.2 M from 2.5 to 7 mm. Each
     extra millimetre of fix noise roughly triples the tail. At 21 mm:
     0 / 0 / 7 / 14 / 38. Contacts appear only at 7 mm and 17 mm (2 in
     2.4 M walks at 30 mm strides).
  3. TWO WAYS A WALK STOPS BESIDE A NEIGHBOUR (F228). R27 described one:
     free ahead < 85 mm → NUDGE, no turn, stop. The sweep also shows the
     other: 85 ≤ free < 85 + stride → the stride becomes an in-place HOP
     that does turn, but two in a row stop the walk (R23 F196 rule). In
     both, the decision was made facing the neighbour closer than runway
     + stride, the cube up to ~15° off the leg.
  4. A NEW FAILURE ABOVE 5 mm: THE WALK THAT NEVER STARTS (F229). At
     6-7 mm a fixed share of walks, the same at every gap, stop before
     the first flight with stop_corridor: 29 / 434 per 1.2 M. That is a
     single raw ToF fix landing more than 25 mm (the R19 corridor) off the
     leg: 2Φ(−25/σ) predicts 37 / 426. Harmless (nothing moves) but it is
     a refusal the person sees as "the cube did not come". Fix proposed
     (D137): average the fixes taken at rest before the first flight.
  5. THE FRAGILE-CONE END (F230, D136). walk-apron.ts gains
     fragileEndMm(): how far along a leg a walk may go before a neighbour
     marked fragile can enter the ±13.5° cone at runway + stride. On the
     R24-R27 counter it ends the walk 67-89 mm past the bend; every one
     of the 1,470 blocked stops in the sweep happened later along the
     leg (earliest 91 mm; smallest margin 5.3 mm).
  6. Use Case 28 — THE GLAZE BENCH: a ceramicist weighing glaze on a
     0.01 g scale on a black epoxy bench, where the surface is the likely
     reason for a noisy fix and the scale is the fragile neighbour.

Everything here is analysis or reference code. No hardware exists and no
part has been bought. firmware/cubiq is unchanged since R27 (part 0 checks
it with git diff). The instrumented harness is R27's scratch copy, built
by the script; the repository harness is untouched. Inputs marked EST are
placeholders until measured. Every ToF σ in this report is a simulation
input: the real σ on any surface is still unknown (B73).

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R27.md   in full: §02 the tail
    walk by walk, §05 ToF σ, §06 D134, §09 B73-B75, §12-§13.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   §07, Use Cases 01-27.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R26.md, -R25.md, -R24.md
    (stride table, aim law, the cone line g = (runway + half)·sin Δ).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md, -R19.md   F196 blocked
    rule, the 25 mm walk corridor (D103).
  firmware/cubiq/cubiq_walk.c   the blocked rule (a downgrade with no
    turn, or two downgrades in a row); cubiq_nav.c (corridor test before
    any flight); cubiq_r23_test.c (one ToF fix per flight, SIG_TOF_MM).
  scripts/cubiq-r27-tail.py   imported: build(), instrument(), run(),
    reader_env(). R28's geometry and harness are R27's to the byte.
  src/shared/cubiq/walk-apron.ts   R23-R27 platform check.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-5d7scj` (R01 → R27, last
  commit 2026-12-19). This run's branch started at `master` (R01 only)
  with no commits of its own, so it was fast-forwarded onto that chain:
  it now holds R01 → R28 in order.
  One CUBIQ run happened between R27 and R28: `claude/tender-turing-k7fgf0`
  (2026-12-20) wrote a "LOT-CUBIQ-QUANTUM-CUBE-v0-R02" cycle-02 report.
  It started from `master` and did not see R03-R27. It is the fifth
  document on the separate, shorter "cycle 02" line (with -o3ef6q,
  -5au9mp, -3p70le, -hc8hpk). It is not continued here and its file name
  collides with this chain's R02; see D0.
  Use-case titles were collected again from every CUBIQ document on every
  remote branch (about 150 distinct strings). None is set at a pottery
  studio, a glaze bench or a precision scale.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". R28 turns a
                                          guessed limit into a measured
                                          line.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §02 the 5-11 minute CUBIQ™ arc,
                                          §04 "AI decides WHAT/WHEN/HOW".
                                          D136 adds WHERE TO STOP.
  docs/corporate/LOT_QI46_ENGINE.md       haptic preference. A walk that
                                          never starts is a signal that
                                          never lands; F229 counts them.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". A ceramicist's
                                          scale is a field the cube must not
                                          disturb (Use Case 28).

PROCESS NOTE — CONTINUITY, S-2 (twenty-sixth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix; the 2026-12-20 cycle-02 run shows the cost: a
  whole cycle spent on a line nobody continues. Scheduled runs have no
  live input, so nothing is spent, no server or app code is changed, no
  default is flipped, and no product decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R28
--------------------------------------------------------------------------------

  F227 The ToF line: 2.5 → 17, 3.5 → 21, 5 → 21, 6 → 25, 7 → 25 mm.  §02
  F228 Two stop modes beside a neighbour: NUDGE (< 85 mm) and two
       in-place HOPs (85 to 85 + stride).                             §03
  F229 Above 5 mm, walks that never start (corridor, single fix).     §04
  F230 fragileEndMm(): end the walk before the fragile cone.          §05
  F231 Platform: CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM gains the 7 mm row.   §06
  F232 Use Case 28 — THE GLAZE BENCH.                                 §11

  FILES  CHANGED src/shared/cubiq/walk-apron.ts (+ 7 mm row,
         + fragileEndMm(), + 8 self-test checks; header line).
         NEW scripts/cubiq-r28-tof-line.py.
         NEW docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R28.md (this).
         docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (§07 Use Case 28).
         docs/benchmark/LOT-LEDGER.md (one line).
         firmware/cubiq: nothing.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r28-tof-line.py
  (gcc, clang, Python 3.11+, Node 22, git; deterministic; ~40 min on 4
  cores. `--quick` runs every part at 10 % of N in ~4 min.)

--------------------------------------------------------------------------------
02 // THE LINE (F227)
--------------------------------------------------------------------------------

  Part 1. Fixed aim (R25, ref 40 mm), apron 185, the R24-R27 counter with
  the card reader `gap` mm beside leg 2. Each (ToF σ, gap) is 12 cells:
  strides 10/15/20/30 mm × heading σ 1/1.5/2°, 100,000 walks each.

  Pooled stuck walks (blocked + timeout) per 1.2 M:

    ToF σ \ gap     17      21      25      29     minimum gap
    2.5 mm           4       0       0       0     17
    3.5 mm          12       0       0       0     21
    5.0 mm          95       7       0       0     21
    6.0 mm         325      14       1       0     25
    7.0 mm         973      38       1       0     25

  The cells that set each line (stuck per 100,000 at σ 1 / 1.5 / 2°):

    3.5 mm, 17 mm   10 mm: 0 0 4   15: 0 0 2   20: 1 0 2   30: 0 0 3
    5.0 mm, 21 mm   10 mm: 1 0 1   15: 0 0 2   20: 0 0 2   30: 1 0 0
    6.0 mm, 21 mm   10 mm: 0 0 2   15: 2 4 2   20: 1 1 1   30: 0 0 1
    7.0 mm, 21 mm   10 mm: 0 1 0   15: 4 2 4   20: 3 8 10  30: 2 0 4
    7.0 mm, 25 mm   all 0 except 20 mm σ 2°: 1

  Cost of the noise even where walks arrive (σ 1.5° column, 20 mm strides):

    ToF σ           2.5     3.5     5.0     6.0     7.0 mm
    p98 est err     4.84    5.59    6.91    7.93    8.98 mm
    p98 arrival     6.57    7.06    8.00    8.69    9.56 mm
    pivots/walk     0.94    0.96    1.07    1.18    1.33
    (10 mm strides: pivots 1.13 / 1.44 / 2.43 / 3.36 / 4.39 per walk)

  · The 2.5 and 5.0 rows at 17 and 21 mm reproduce R27 §05 cell for cell
    (2 3 20 / 4 6 20 / 1 8 16 / 2 5 8 and 0 0 1 / 0 0 1 / 0 0 1 / 0 1 0;
    pooled 21 mm 7 and 0). The script asserts it.
  · The line is a step, not a slope: 17 between 2.5 and 3.5 mm, 21 to
    5 mm, 25 to 7 mm. Each 4 mm of side gap buys about 2 mm of fix noise.
    Read against the R25 cone: 4 mm of gap is (85 + 22.5)·sin Δ for
    Δ ≈ 2.1°, the extra heading swing an extra ~2 mm of cross-track
    error produces through a 40 mm aim (atan(2/40) ≈ 2.9°). Order of
    magnitude, not a law: R28 did not fit it.
  · 3.5 mm at 17 mm fails only in the σ 2° column (4 at 10 mm strides).
    It is a 100,000-walk cell resolving 2 vs 4 events (R26 §02). Read
    "17 mm needs ≤ 2.5 mm" as measured, "3.5 mm might pass at 18-19" as
    not measured (R28 did not sweep between 17 and 21).
  · 10 mm strides suffer most from noise in taps: 4.4 pivots a walk at
    7 mm. A noisy surface makes the gentle walk the tappy one, the
    opposite of what a fragile desk wants (Use Cases 26-28).

--------------------------------------------------------------------------------
03 // WHERE THE WALKS STOP (F228)
--------------------------------------------------------------------------------

  Part 2 keeps every stuck walk of part 1: 3,313 in 24 M. 1,470 are
  blocked stops (the pooled numbers above), 1,843 are corridor stops
  (§04), 0 touched anything.

    blocked stops            1,470, all on leg 2 (the leg beside the reader)
    where along leg 2        s = 91 … 175 mm past the bend (leg 304 mm)
    free ahead at decision   ≤ 94 mm in every one (< runway + stride)
      < 85 mm (NUDGE mode)   1,421
      85 … 85 + stride (HOP) 49
    heading off the leg      +2.2 … +14.7° at the decision, all toward
                             the reader; p99 13.4°; 15 of 1,470 > 13.5°
                             (3 at 5 mm, 2 at 6 mm, 10 at 7 mm)

  Two ways a stride is refused beside the reader (cubiq_walk.c, unchanged
  since R23):
    · free ahead < 85 mm (HOP runway): the FSM can only NUDGE; no turn is
      made; the walk stops at once (R27 F220, walk "54555").
    · 85 mm ≤ free ahead < 85 + stride: the stride becomes a HOP in place
      that makes its turn. If the next stride is refused too, the walk
      stops (F196: two downgrades in a row). Example (6 mm, 17 mm gap,
      10 mm strides, σ 2°, walk 48243): free 101 → 91 → 91 mm, two HOPs
      turning −2.4° and −4.5°, stop at s ≈ 94 mm, 0 contacts. The turns
      were the right way; there was not room for them to finish.
  The R27 description ("a NUDGE cannot turn the cube") is right for the
  first mode only. Both end the same way for the person: the cube stops
  short and taps where it stands (NUDGE or HOP). Both happen in one band
  of the leg, as the cube passes the neighbour's near corner.

  CORRECTION TO THIS RUN'S FIRST PASS. The first full run checked "free
  ahead at the stop", read from the pose after the last flight. 38 of
  1,470 blocked walks showed 400 mm (nothing ahead) and a heading turned
  away from the reader, and the check failed. The last flight was a
  turning HOP: the pose after it no longer faces the reader. The
  decision is made on the free distance before the flight (`free` in the
  flight record) at the heading the previous flight left. The script
  now checks that, and passes. The cube's behaviour was right; the
  script read the wrong pose.

--------------------------------------------------------------------------------
04 // THE WALK THAT NEVER STARTS (F229)
--------------------------------------------------------------------------------

  Corridor stops per 1.2 M (fixed aim, apron 185):

    ToF σ \ gap     17      21      25      29     2Φ(−25/σ)·1.2 M
    ≤ 5.0 mm         0       0       0       0     0.7 (at 5 mm)
    6.0 mm          32      29      29      29     37
    7.0 mm         423     433     434     434     426

  · Every one stops at the start pose, before the first flight. The
    walk's first ToF fix sets the estimate; if it lands more than 25 mm
    off the leg (the R19 D103 corridor), the traverse planner stops
    before any flight. It does not depend on the gap. It depends on one
    fix.
  · It is not counted as "stuck" by the R24 rule (blocked + timeout), so
    it does not move the line in §02. But for a person it is the same
    thing as a stuck walk: the cube does not come. At 7 mm it is 1 walk
    in 2,800.
  · The fix is cheap and has not been made: the cube is at rest before a
    walk and can take several fixes. The mean of 4 fixes has half the σ;
    at 7 mm that predicts 0.0 per 1.2 M. Proposed as D137 (firmware,
    open): average N ≥ 4 fixes at rest before the first flight of a walk.
    Not implemented here: no firmware change in a scheduled run without
    a review, and the same averaging may also shrink the §02 tail (an
    estimate error early in the walk is the R27 trigger). R29 should
    measure both together.

--------------------------------------------------------------------------------
05 // THE FRAGILE-CONE END (F230, D136)
--------------------------------------------------------------------------------

  Use Case 27 asked the platform to end walks "outside the cone" of a
  neighbour that must not be shaken. R28 makes that a function.

    fragileEndMm(a, b, fragile, strideMm,
                 { weaveDeg = 13.5, latMm = 10, runwayMm = 85, stepMm = 1 })

  Walks along the leg a → b in 1 mm steps. At each point, and 10 mm to
  either side of the leg (the estimate drift, ~p98 at 5-7 mm), it turns
  the cube through ±13.5° (R24's per-hop swing, larger than any fixed-aim
  swing R25-R28 measured) and asks apronAhead() for the free distance to
  the fragile box over the cube's 45 mm band. The walk must end at the
  last point where every one of those is ≥ runway + stride. Exact for
  boxes, platform-side, no contract change.

  On the counter (reader 185 mm past the bend), ends in mm past the bend,
  against the earliest blocked stop in the 24 M-walk sweep at that cell:

    gap \ stride    10 mm          15 mm          20 mm          30 mm
    17              88 | 93.3      82 | 94.1      77 | 91.8      67 | 91.3
    21              88 | 103.4     83 | 101.4     78 | 101.0     67 | 100.8
    25              89 | -         83 | -         78 | 111.3     68 | -
    29              89 | -         84 | -         79 | -         68 | -

  · Every blocked stop of the sweep lies beyond the fragile end for its
    cell; the smallest margin is 5.3 mm (17 mm gap, 10 mm strides). A
    walk ended at fragileEndMm() never reaches a pose where any of these
    1,470 stops happened.
  · Longer strides end earlier (they need more runway): 30 mm strides
    end ~20 mm before 10 mm strides. The gentle stride also gets closer.
  · The cost is distance: on this counter the walk ends ~215-235 mm
    short of the goal. That is the point: the cube stops where a stop is
    harmless and the person reaches for it, or it is placed on another
    route (checkWalk() already gives the platform both tools).
  · Weakness, stated: 13.5° and 10 mm are chosen, not fitted. 15 of the
    1,470 decisions were taken at 13.5-14.7° off the leg (§03), at 5, 6
    and 7 mm. The fragile end still came before every one of them, because
    the ±10 mm lateral offset adds margin; the smallest margin (5.3 mm)
    is the number to watch. A cube on a surface noisier than 7 mm is
    refused anyway (D134).

--------------------------------------------------------------------------------
06 // THE PLATFORM (F231)
--------------------------------------------------------------------------------

  src/shared/cubiq/walk-apron.ts:
    CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM
        [{2.5, 17}, {5, 21}, {7, 25}]     (R28 adds the last row)
    fixedAimSideForTof(σ)
        unreported → 21 (unchanged); ≤ 2.5 → 17; ≤ 5 → 21; ≤ 7 → 25;
        > 7, NaN, negative → null (refuse).
    fragileEndMm(a, b, fragile, strideMm, opts?)      NEW (D136)
  Self-test additions (PASS): 6 and 7 mm → 25; 7.5 → refused; 3.5 → 21;
  fragile ends shrink with stride; a far neighbour leaves the whole leg;
  a neighbour already in the cone gives 0; at the returned end the cone
  is clear. checkWalk() and sideGapForStride() unchanged. Nothing in
  src/client or src/server imports the module.

  With a measured σ of 6-7 mm (a dark surface, if B73 finds that), R27's
  87 mm calligraphy lane becomes 95 mm (45 + 2·25) instead of refused.

--------------------------------------------------------------------------------
07 // WHAT DID NOT CHANGE
--------------------------------------------------------------------------------

  · firmware/cubiq. Not a byte (part 0: git diff vs R27 aec277d empty).
  · The harness in the repository. The script builds R27's instrumented
    copy in a temp directory and checks it gives the same counters as the
    original (gcc and clang, ToF 5.0 explicit).
  · Defaults: ref_um 0, clip 9,900, apron 185, side 25 / 21, ToF EST 5 mm,
    corridor 25 mm. No test, gate or threshold moved.
  · The contract and the server. No field, no endpoint.
  · cubiq_loop wiring of cubiq_walk (R23 §12): deferred a fifth time.
    R28 found two things the wiring should carry: the stop mode (NUDGE or
    HOP pair) and the corridor stop at start, both worth reporting in the
    outbox as different messages ("blocked beside X" vs "could not locate").

--------------------------------------------------------------------------------
08 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r28-tof-line.py
  0. BUILD+SAME  firmware/cubiq unchanged since R27; original and
                 instrumented harness, gcc and clang -std=c99 -Wall
                 -Wextra -Wpedantic -Werror; instrumented = original.
  1. TOF LINE    5 σ × 4 gaps × 12 cells × 100,000; invariants and falls
                 0 everywhere; R27 rows reproduced; pooled 17 mm tail
                 monotone in σ.
  2. STOP MAP    every blocked stop decided on < runway + stride; no
                 stuck walk touched anything; corridor stops only above
                 5 mm.
  3. PLATFORM    walk-apron.ts self-test (R24-R28); fragileEndMm() before
                 every blocked stop at every gap × stride.
  RESULT: PASS (run 2, full, 2026-12-21; --quick also PASS).

  NOTES ON THE RUNS
    · Run 1 (full): parts 0, 1 and 3 passed; part 2 failed 2 checks
      (§03 correction). The tables in §02, §04, §05 are from run 1 and
      are deterministic; run 2 re-ran everything after the fix and
      printed every part-1 row identical to run 1 (diffed).
    · The D134 table edit (7 mm row) was made between the runs; run 2's
      part 3 tests it.
    · --quick shows the line at 10 % of N and passes, but resolves the
      3.5 mm row as 17 (3 pooled stuck): only the full run separates 2.5
      from 3.5.

--------------------------------------------------------------------------------
09 // VALIDATION PLAN — DELTAS TO R27 §09
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r28-tof-line.py --quick`
                and `node src/shared/cubiq/walk-apron.ts`.
  B73  REVISED  ToF σ on hardware: add the R28 line as the reading key.
                Report each surface's lateral σ against 2.5 / 5 / 7 mm.
                Add a fifth surface: black epoxy resin (Use Case 28).
  B76  NEW      Start-of-walk fix averaging (D137): on the noisiest B73
                surface, 200 walk starts with 1 fix and with 4 fixes;
                count corridor refusals and log the start estimate error.
                PASS if 4 fixes cut refusals ≥ 10× (simulation: ~400×).
  B77  NEW      Glaze bench (Use Case 28): 0.01 g scale on black epoxy,
                cube walks ending at fragileEndMm() from the scale; log the
                scale's displayed reading at 10 Hz. PASS if no walk moves
                the reading by ≥ 0.01 g, and a deliberately stopped walk
                (D136 off) is shown to move it (proves the test sees it).
  All on MULE-2 with B55 and B58-B75. No new custom part.

--------------------------------------------------------------------------------
10 // ROADMAP CHECK — DOES R28 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral: no firmware change.
  v.1 LONG JUMP   Helpful. A JUMP lands on its estimate; F229 says a
                  single noisy fix is not enough to start from. The same
                  at-rest averaging (D137) belongs before any JUMP.
  v.2 SWINGS      Directly. Every lane's width now has a measured line
                  to 7 mm, and walks near fragile objects have an end
                  rule.
  v.3 LEVITATION  Supports. A floating cube is all estimate: R28's
                  "each extra millimetre triples the tail" is the first
                  sensitivity number for that.
  PLATFORM        D134 extended (7 mm row), D136 new (fragile end).

--------------------------------------------------------------------------------
11 // CONSUMER USE CASE 28 — THE GLAZE BENCH
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 44. A studio potter who sells
  functional ware and teaches two evening classes a week. Mixes glazes
  from raw materials in the back of the studio at a black epoxy-resin lab
  bench: a 0.01 g digital scale under a draft shield at the right end,
  sieves, buckets, a notebook of recipes. Hands are wet or powdered most
  of the session, so the phone lives in a drawer and is never touched.
  Weighing is the careful part: a 1,000 g batch with 0.5 % colourant
  means a few grams weighed to the hundredth, and a knock on the bench
  makes the last digit wander, which means starting the weighing again.
  Joined LOT® for the self-care rhythm (water, breaks, a stop time) and
  answers Memory questions about the work ("which glaze surprised you
  this week?"). A v.2 cube lives on a pad at the left end of the bench.
  A design hypothesis, not a product claim: a person whose craft is
  measuring small things wants signals that do not disturb the measuring.

  WHY THIS BENCH IS DIFFERENT
    · The surface. Black epoxy is dark and glossy: the multizone ToF's
      position fix is expected to be noisier here than on oak (EST; B73
      adds this surface). R28 gives the platform the line to use when it
      is measured: if it comes back 6-7 mm, lanes need 25 mm a side, not
      21; above 7 mm the cube does not walk on this bench at all and
      signals from its pad.
    · The neighbour. The scale is fragile in a new sense: it is not
      broken by a tap, but a tap spoils a reading. The person has marked
      it "fragile" in setup, so every walk toward the right end ends at
      fragileEndMm() from the scale (D136): on a 20 mm stride, about
      80 mm before the point where a refused stride could leave the cube
      tapping beside the draft shield.
    · The start. On a noisy surface 1 walk in 2,800 (at 7 mm) would not
      start at all (F229). Until D137 is in firmware, the platform does
      not send a walk for anything time-critical on this bench; it
      NUDGEs on the pad.

  A SESSION
    · 18:00. The person starts the "mixing" focus mode. The cube is on
      its pad. The bench is "no thump" while the scale is on (they told
      the app so once; the mode remembers).
    · 18:25. Water reminder, 25 minutes in (the person's own rule). The
      cube walks the back edge on 20 mm strides, fixed aim, and stops at
      its fragile end, 80 mm short of the scale's cone. One NUDGE. The
      person, mid-sieve, sees it, drinks, nods it home with a tap.
    · 18:41. A message from the kiln technician (marked important). The
      scale reads 3.47 g and the person is adding colourant a pinch at a
      time. The cube does not walk while the scale has been active in the
      last 60 s (the app knows from the focus mode's "weighing" sub-step
      the person taps on their tablet); it NUDGEs once on the pad, low.
    · 18:44. Weighing done. The cube walks to its fragile end and offers
      the message by the person's left hand.
    · 19:30. Stop time. The cube walks to the near edge (nothing fragile
      on that route) and holds: the evening close.

  What Use Case 28 proves that 01-27 did not:
    · "Fragile" includes "measuring": an object can need protecting from
      vibration not because it breaks but because it reads.
    · A surface can move the cube's rule from "walk at 21 mm" to "walk at
      25 mm" to "do not walk", and the platform now has a measured line
      for each.
    · A walk can fail before it moves (F229); the cube should take its
      time at rest to know where it is before it goes.

  Consumer market: makers who measure — potters and glaze chemists,
  home coffee roasters and baristas with gram scales, jewellers,
  reloaders, soap and cosmetics makers, bakers working by baker's
  percentage, home lab and electronics hobbyists. The design duties this
  segment adds:
    · "fragile" in setup includes instruments (scales, levels, a camera
      on a tripod), not only objects that break;
    · a "weighing" sub-step in focus modes during which nothing walks;
    · per-surface ToF calibration at setup, with dark and glossy
      surfaces flagged for B73 first.
  No layout change in R28.

--------------------------------------------------------------------------------
12 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R28) to master,
       or point the routine at a single long-lived branch. (Twenty-sixth
       time.) The 2026-12-20 run's cycle-02 "R02" is the cost of not.
  D41  FIRST SPEND: still open from R08. B55 and B58-B77 share MULE-2.
       B73 remains first: R28 gives it a reading key.
  D134 EXTENDED (platform, v.2) Side gap by measured ToF σ: ≤ 2.5 → 17,
       ≤ 5 → 21, ≤ 7 → 25 mm, refuse above 7; unreported keeps 21.
       Recommend: adopt (it changes nothing until a cube reports σ).
  D136 NEW (platform, v.2) Fragile-cone end: walks toward a neighbour
       marked fragile end at fragileEndMm() (±13.5°, ±10 mm, runway +
       stride). Recommend: adopt with a "fragile" flag in surface setup.
  D137 NEW (firmware, open) Average N ≥ 4 ToF fixes at rest before the
       first flight of a walk (F229). Recommend: implement in R29 with a
       sweep of N against both the corridor refusals and the §02 tail.
  D135 (R27, open) aim clip 5°: unchanged; still a B67 arm.
  D123 (apron 185), D130, D131, D133: unchanged.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121;
  R23 D122, D124, D125; R24 D126-D128; R25 D130, D131; R26 D133;
  R27 D134, D135.

--------------------------------------------------------------------------------
13 // NEXT CYCLE (R29) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10; B73 (ToF σ on
    five surfaces) first on MULE-2, then B76, B67.
  · If not:
      – D137 in the harness first, then in firmware behind a config flag
        (default off = R28 byte-identical): N ∈ {1, 2, 4, 8} fixes at
        rest; measure corridor refusals and the §02 tail at 5-7 mm.
      – Wire cubiq_walk into cubiq_loop (deferred five times), with the
        stop mode and the corridor refusal as distinct outbox messages.
      – Fill the line between 17 and 21 mm at 3.5 mm (one gap row).
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 29, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R28
================================================================================
