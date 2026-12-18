================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R26
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R26
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-18
VERSION:  0.26 — ONE SIDE GAP PER PROFILE, AND A FLOOR ON THE STRIDE
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R25.md (2026-11-10 … 2026-12-17)
================================================================================

R26 is the twenty-sixth development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R26 follows R25 §12's "if not" list,
first item: D132. R25 measured the side gap a walk needs only on 20 mm
strides (per hop 25 mm, per 40 mm 21 mm). Its cone line predicted that
shorter and longer strides under the fixed aim would need less: 16-19 mm.
If true, the platform could open narrower lanes per stride. R26 measured
every stride the platform would use: 4 strides × 11 gaps × 3 surfaces ×
2 aim laws × 100,000 walks (26.4 million walks). Four results.

  1. ONE NUMBER PER PROFILE IS ENOUGH (F215). Under the fixed aim the
     measured minimum side gap is 19 mm at 10 mm strides, 20 at 15, 21 at
     20, 20 at 30. The cone line was optimistic by 1-3 mm at every
     stride. The best a per-stride table could gain over R25's single
     21 mm is 2 mm, at 10 mm strides only, and the numbers do not fall
     smoothly with stride. Recommend: keep 21 mm for every fixed-aim
     stride (D132 closed: no per-stride side gap).
  2. PER HOP HAS NO SAFE SHORT STRIDE (F216). Under the R05-R24 aim law
     (the current default), no side gap up to 25 mm meets the R24 rule at
     10 or 15 mm strides. At 15 mm, 25 mm still leaves 3 blocked stops
     per 100,000 at σ 2°. At 10 mm, 13-15 % of walks never arrive at
     ANY gap, even with nothing beside the leg. R24's 25 mm rule was
     only ever measured at 20 mm; it does not carry down.
  3. THE 10 mm FAILURE IS FLIGHTS, NOT OBSTACLES (F217). Every one of
     those 10 mm walks is a harness timeout (60 flights), not a blocked
     stop. Given 120 flights all finish. Per hop, a 10 mm walk takes
     53.6 flights, 17.9 of them pivots (in-place HOPs); per 40 mm, 38.2
     flights and 2.4 pivots. The cost of the per-hop law on short
     strides is 15 extra flights a walk, all of them taps on the table
     that move the cube nowhere.
  4. THE PLATFORM GAINS A STRIDE FLOOR (F218). walk-apron.ts gains the
     measured table and sideGapForStride(): per hop refuses 10 and
     15 mm strides (D133); anything not measured is refused.
  5. Use Case 26 — THE CALLIGRAPHY DESK: a desk where the only gentle
     strides (10 mm, beside wet sheets) are refused under the default
     aim law and allowed under the fixed aim, at the same 21 mm gap.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. firmware/cubiq is unchanged since R25 (part 0
checks it with git diff). The only code change is the platform module
(a table, one function, self-test lines). Nothing in src/client or
src/server imports it. Inputs marked EST are placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R25.md   read in full. §02 the
    weave per stride, §03 the side sweep and the minimum-gap rule, §05
    coneSideGapMm, §11 D130-D132, §12 R26 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   §01-§08, Use Cases
    01-25 in §07.
  docs/corporate/LOT-CUBIQ-VISION.md, LOT-CUBIQ-OPERATOR.md   re-read.
  scripts/cubiq-r25-weave.py, scripts/cubiq-r24-side-clearance.py
    reader_env() is imported, so the R26 geometry is R24/R25's to the
    digit.
  firmware/cubiq/cubiq_r23_test.c   the R25_LEG2_UM / R25_REF_UM knobs
    (used unchanged) and MAX_FLIGHTS 60, the harness timeout (§04).
  src/shared/cubiq/walk-apron.ts   R25 profiles.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-kwbjgv` (R01 → R25, last
  commit 2026-12-17). This run's branch was at `master` (R01 only) with
  no commits of its own, so it was reset onto that chain: this branch
  holds R01 → R26 in order. Use-case titles were collected again from
  every CUBIQ document on every remote branch (about 130 distinct). None
  is set at a calligraphy, ink or lettering desk.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". R26: a
                                          rule the platform cannot
                                          explain per stride is one it
                                          should not have; one number
                                          per profile.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          D133 limits HOW: which strides
                                          the platform may ask for.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, haptic
                                          preference. A pivot is a sound
                                          the person did not ask for:
                                          17.9 a walk is a haptic
                                          preference violated by design.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R26: and
                                          not take a hundred small steps
                                          to cross it.

PROCESS NOTE — CONTINUITY, S-2 (twenty-fourth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so
  nothing is spent, no server or app code is changed, no default is
  flipped, and no product decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R26
--------------------------------------------------------------------------------

  F215 Fixed aim, side gap per stride: 19 / 20 / 21 / 20 mm. Keep 21.  §02
  F216 Per hop at 10 and 15 mm strides: no gap ≤ 25 mm passes.        §03
  F217 The 10 mm per-hop failure is the flight count (53.6, 17.9 pivots). §04
  F218 Platform: CUBIQ_SIDE_GAP_BY_STRIDE_MM, sideGapForStride().     §05
  F219 Use Case 26 — THE CALLIGRAPHY DESK.                            §10

  FILES  CHANGED src/shared/cubiq/walk-apron.ts (+ table, + function,
         + 3 self-test checks; header line).
         NEW scripts/cubiq-r26-stride-side.py.
         NEW docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R26.md (this).
         docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (§07 Use Case 26).
         docs/benchmark/LOT-LEDGER.md (one line).
         firmware/cubiq: nothing.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r26-stride-side.py
  (gcc, clang, Python 3.11+, Node 22, git; deterministic; ~45 min on 4
  cores. `--quick` runs every part at 10 % of N in ~4 min.)

--------------------------------------------------------------------------------
02 // ONE SIDE GAP PER PROFILE (F215)
--------------------------------------------------------------------------------

  THE SWEEP (part 1: apron 185, R23 variant 3, leg-2 stride via
  R25_LEG2_UM, 100,000 walks per cell; stuck = blocked stop or timeout).
  Fixed aim (ref 40 mm), stuck per 100,000 at σ 1.0 / 1.5 / 2.0°:

    gap mm |   10 mm stride   |   15 mm stride   |   20 mm stride   |   30 mm stride
     8.00  | 6755 8169 9639   | 4799 5930 7173   | 3453 4476 5624   | 1994 2946 4027
    11.08  |  822 1196 1633   |  609  938 1355   |  407  674  967   |  218  412  713
    12.00  |  349  573  868   |  340  478  758   |  208  323  588   |  121  231  408
    14.00  |   60  136  186   |   61  106  194   |   45   77  155   |   14   43   97
    16.00  |    8   11   46   |   11   21   54   |    3   16   32   |    2    6   13
    17.00  |    2    3   20   |    4    6   20   |    1    8   16   |    2    5    8
    18.00  |    1    1    7   |    1    3   10   |    0    2    6   |    2    1    3
    19.00  |    1    0    2   |    0    0    5   |    0    2    4   |    2    0    3
    20.00  |    1    0    1   |    0    0    2   |    0    1    4   |    2    0    2
    21.00  |    1    0    1   |    0    0    2   |    0    0    2   |    1    0    0
    25.00  |    0    0    0   |    0    0    0   |    0    0    0   |    0    0    0

  Contacts: 0 at every gap ≥ 17 mm, every stride, both laws. Below that,
  as R25 F212: e.g. 8 mm under the fixed aim 429 / 723 / 1,178 / 2,438
  (max over σ) from 10 to 30 mm; at 16 mm only 30 mm strides touch (1-2).
  Invariants V1-V4 0 and falls 0 in all 264 cells.

  THE MINIMUM (part 2; R24 rule: ≤ 2 stuck per 100,000 and 0 contacts at
  that gap and every wider one, every σ)

    stride   fixed aim   cone line (R25 F213, σ 1.5 p99.9)   optimism
    10 mm      19 mm       16.4 mm                            2.6 mm
    15 mm      20 mm       18.9 mm                            1.1 mm
    20 mm      21 mm       18.5 mm                            2.5 mm  (= R25 D130)
    30 mm      20 mm       17.2 mm                            2.8 mm

  Reading it:
    · The cone line is a lower bound, not a rule. It was 1-3 mm short at
      every stride, as R25 already saw at 20 mm. It is the walk-max tail
      beyond p99.9 and the σ 2° surface that set the measured gap.
    · The measured minima do not fall smoothly with stride: 19, 20, 21,
      20. A per-stride table would give the platform a 2 mm gain at one
      stride and a rule that is hard to explain to the person setting up
      a surface.
    · 30 mm at σ 1° has a flat floor of 1-2 stuck walks from 17 to 21 mm
      (all blocked stops, 0 thumps): a tail independent of the gap. Its
      20 mm minimum rests on exactly 2 at σ 1°. It is the reason not to
      trust a single 100,000-walk cell to the millimetre.
    · 21 mm covers every measured stride with margin 0-2 mm. That is the
      R25 profile number unchanged.

  D132 CLOSED: no per-stride side gap. CUBIQ_WALK_LIMITS_FIXED_AIM
  (side 21) stands for every fixed-aim stride from 10 to 30 mm.

--------------------------------------------------------------------------------
03 // PER HOP HAS NO SAFE SHORT STRIDE (F216)
--------------------------------------------------------------------------------

  Per hop (ref 0, R05-R24, the current default), stuck per 100,000:

    gap mm |    10 mm stride     |   15 mm stride    |  20 mm stride   |  30 mm stride
    17.00  | 15359 14395 13741   |  488  652  897    | 273 359 474     | 15 19 24
    19.00  | 15335 14423 13601   |   90  171  238    |  65 125 153     |  1  8  5
    21.00  | 15317 14437 13476   |    9   34   58    |  10  33  36     |  1  3  3
    25.00  | 15318 14434 13458   |    0    0    3    |   0   1   2     |  0  0  1

    minimum side gap, per hop:  10 mm none · 15 mm none · 20 mm 25 · 30 mm 25

  · 20 mm reproduces R24 D126 and R25 to the walk (part 2 asserts it).
  · 30 mm passes at 25 mm (and would at 21 mm except for 3 stops at
    σ 1.5-2°).
  · 15 mm fails by one walk: 3 blocked stops at 25 mm, σ 2°, against
    the limit of 2. Under the R24 rule, no gap the platform allows makes
    a 15 mm per-hop walk safe.
  · 10 mm fails at every gap, by two orders of magnitude, and the stuck
    count does not change between 19 and 25 mm. That is not a side-gap
    failure. §04.

  So R24's D126 (side 25 mm) is a 20-30 mm stride rule. The platform has
  been allowed to send any stride under it. R26 closes that (D133).

--------------------------------------------------------------------------------
04 // THE 10 mm FAILURE IS FLIGHTS, NOT OBSTACLES (F217)
--------------------------------------------------------------------------------

  Split of the 10 mm per-hop stuck walks (part 3):
    gap 21 mm  blocked 0 / 0 / 10   timeout 15,317 / 14,437 / 13,466
    gap 25 mm  blocked 0 / 0 / 0    timeout 15,318 / 14,434 / 13,458
    gap 8 mm   blocked 40,938-42,099 and timeout 7,044-8,179 (σ 1 / 2)
  With the reader moved out of reach entirely (scratch run, 20,000
  walks, σ 1.5): the same 2,836 timeouts. Nothing is in the way.

  The harness ends a walk at 60 flights (MAX_FLIGHTS, R23). Part 3
  copies the harness to a scratch directory, sets 120, and reruns 10 mm
  at a 25 mm gap, σ 1.5 (20,000 walks):

                 done      blocked  timeout   flights/walk  pivots/walk
    per hop      20,000    0        0         53.60         17.85
    per 40 mm    20,000    0        0         38.16          2.42

  So every per-hop 10 mm walk would arrive, given time. What it costs is
  the flights: 15.4 more per walk than the fixed aim, of which 15.4 are
  pivots. A pivot is a HOP in place (R23 F198): a tap and a sound that
  moves the cube nowhere. On a surface set to "no thump" (R23 D125) a
  pivot is refused and the walk ends where it is (R23 F196): there, the
  per-hop law at 10 mm would end most walks short.

  The R25 weave explained why (F209): per hop, the heading command per
  mm of cross-track error doubles when the stride halves, and at 10 mm
  the commanded turn often exceeds what a 10 mm flight can turn, so the
  cube pivots. The fixed aim removes the doubling.

  Pivots and flights per walk at 25 mm, σ 1.5 (full sweep):
    stride   per hop          per 40 mm        p98 arrival (hop / 40)
    10 mm    17.74 · 53.22     2.43 · 38.16     7.59 / 7.70 mm
    15 mm     7.88 · 33.74     1.29 · 27.13     6.93 / 7.18 mm
    20 mm     2.73 · 23.52     1.07 · 21.85     7.72 / 8.00 mm
    30 mm     0.99 · 16.74     0.64 · 16.40     9.75 / 9.83 mm
  (10 mm per-hop figures here are truncated by the 60-flight budget.)

  The harness budget stays 60: it is a test limit, not firmware, and
  changing it would break byte-identity with R23-R25 outputs. A walk
  that needs more than 60 flights for a ~480 mm route is already a
  failure as a product (about 30 s of tapping, EST at 0.5 s/flight).

--------------------------------------------------------------------------------
05 // THE PLATFORM (F218)
--------------------------------------------------------------------------------

  src/shared/cubiq/walk-apron.ts gains:
    CUBIQ_SIDE_GAP_BY_STRIDE_MM
        { 10: perHop null, fixedAim 19 · 15: null, 20 · 20: 25, 21 ·
          30: 25, 20 }, the §02-§03 minima.
    sideGapForStride(strideMm, fixedAim): number | null
        the measured gap, or null = do not send that stride under that
        law. Unmeasured strides return null.
  checkWalk() is unchanged: it keeps one side gap per profile (25 / 21).
  sideGapForStride() is the precondition on the stride itself.
  Self-test additions (PASS): every measured stride is covered by its
  profile number; per hop refuses 10 and 15 mm; an unmeasured stride
  (25 mm) is refused.

  What this means for the platform today (D133): until D130 is adopted
  and the cube reports it (D131), the platform must assume per hop and
  may only send 20 mm and 30 mm strides (and the 40 mm LEAP stride on
  leg 1, as R20-R25). The 10-15 mm strides v.2 wanted beside fragile
  things are available only under the fixed aim.

--------------------------------------------------------------------------------
06 // WHAT DID NOT CHANGE
--------------------------------------------------------------------------------

  · firmware/cubiq. Not a byte (part 0: git diff vs R25 3566bd4 empty;
    gcc = clang on a 10 mm cell).
  · Default behaviour. ref_um = 0. No test, gate or threshold moved.
  · The contract and the server. No field, no endpoint.
  · checkWalk() profiles: 25 mm (per hop), 21 mm (fixed aim).
  · cubiq_loop: R23 §12's wiring is deferred a third time; its walk
    precondition is now fully known (checkWalk + sideGapForStride), so
    it is the first "if not" item for R27.
  · D123 (apron 185 mm): not re-measured; the bend-waypoint knob is R27.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r26-stride-side.py
  0. BUILD+SAME  gcc and clang -std=c99 -Wall -Wextra -Wpedantic -Werror;
                 firmware/cubiq unchanged since R25; gcc = clang. PASS.
  1. SWEEP       4 strides × 11 gaps × 3 σ × 2 laws × 100,000 = 264
                 cells, 26.4 M walks. Invariants and falls 0. PASS.
  2. MINIMUM     20 mm reproduces R24 (25) and R25 (21); per 40 mm never
                 wider than per hop; every fixed-aim minimum ≤ 21. PASS.
  3. BUDGET      10 mm per hop stuck = timeouts; with 120 flights every
                 walk finishes, > 50 flights and > 15 pivots. PASS.
  4. PLATFORM    walk-apron.ts self-test (R24, R25 and R26 checks). PASS.
  RESULT: PASS (full run, 2026-12-18; --quick also PASS).

  NOTES ON THE FIRST RUNS
    · The first run had no part 3. The 10 mm per-hop row (13-15 % stuck
      at every gap, flat from 17 to 25 mm) looked like a bug in the
      sweep. The split showed timeouts only; the 120-flight scratch
      build confirmed it. Part 3 was added so that the cause is checked,
      not only the symptom.
    · --quick (10,000 walks, limit 1 stuck) gives lower minima (18 / 17
      / 18 / 16 mm fixed aim, and 25 at 15 mm per hop): the rule is
      tail-sensitive, so only the full run sets numbers. The script
      asserts the R24/R25 reproductions only in the full run.
    · The R25 cone predictions (16-19 mm) were written down before the
      sweep and are kept in §02 for comparison, not revised.

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R25 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r26-stride-side.py
                --quick` and `node src/shared/cubiq/walk-apron.ts`.
  B67  REVISED  Weave on hardware (MULE-2): add 15 mm strides; under per
                hop, log flights and pivots per walk at 10 and
                15 mm. PASS (confirms D133) if per-hop 10 mm needs
                ≥ 1.25× the flights of per 40 mm (simulated 1.40×).
  B71  NEW      Side gap at 10 mm under the fixed aim on hardware:
                50 walks at 21 mm and 50 at 19 mm, oak; 0 contacts at
                both; record stops. Decides nothing by itself (D132 keeps
                21); it tests the 2 mm margin.
  B72  NEW      Calligraphy desk (Use Case 26): 10 mm strides between two
                paper rectangles on felt, lane 87 mm, 50 walks, fixed aim:
                0 contacts, ≤ 1 stop; per hop not run (refused by D133).
  All on MULE-2 with B55 and B58-B70. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R26 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral: no firmware change.
  v.1 LONG JUMP   Neutral to helpful. The approach to a JUMP's 251 mm
                  runway ends in short strides; D133 keeps them off the
                  per-hop law, where they would pivot on the approach.
  v.2 SWINGS      Directly. D133 is a cost of the current default: no
                  10-15 mm strides under per hop. It strengthens the case
                  for D130 (fixed aim), which is now the only way v.2
                  gets its gentle strides.
  v.3 LEVITATION  Supports. Same lesson as R25, sharper: a controller
                  whose correction is scaled per step needs more steps
                  the smaller they get, until it runs out of time.
  PLATFORM        D132 closed (one number), D133 new (stride floor).

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 26 — THE CALLIGRAPHY DESK
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 38. A lettering artist who makes
  wedding and certificate commissions by hand: ink, gouache, a dip pen,
  sheets of cotton paper. Works at a 1.4 m desk covered in grey felt.
  Left: the ink stone, water jars and nibs. Right: finished sheets laid
  flat to dry, in a row along the back edge, each one an afternoon of
  work. In the middle, the sheet being lettered. The phone is face down
  in a drawer while lettering, because a buzz mid-stroke ends the sheet.
  Joined LOT® for the morning check-in and the breathing practice before
  long passages; uses Memory questions as a reflection log ("what did
  your hand do today that your eye did not plan?"). A v.2 cube lives on
  a pad at the far right corner, behind the drying row.
  A design hypothesis, not a product claim: someone doing work that a
  single tremor can ruin wants a signal that arrives gently, near the
  hand, and never across the table in a hurry.

  WHY THIS DESK IS DIFFERENT
    The way from the pad to the near edge of the desk is the 87 mm gap
    between two drying sheets (each sheet is a rectangle on the felt;
    nothing may touch it, and nothing may shake the desk while ink is
    wet on the sheet being lettered).
    · R25 opened 87 mm lanes under the fixed aim (45 + 2 · 21). R26
      says what strides the cube may take there. v.2 uses short strides
      beside fragile things (R25 §09): smaller flights, smaller landings
      (EST: landing impulse scales with flight height; not measured).
    · Under the default aim law (per hop), D133 refuses 10 and 15 mm
      strides at any gap. The platform could send 20 mm strides, but
      only with a 25 mm side gap: the lane would need 95 mm. Refused.
      The cube can only NUDGE on its pad, behind the drying row.
    · Under the fixed aim, a 10 mm stride needs 19 mm (measured); the
      platform uses 21 (D132), so 87 mm passes. The walk is ~38
      flights for the ~480 mm counter route, 2.4 of them pivots (§04, EST: the counter
      route, not this desk).
    · Per hop at 10 mm would be ~54 flights, ~18 pivots (§04): eighteen
      taps in place on a desk with wet ink. That is the walk D133
      exists to never send.
    · The desk is set to "no thump" while a sheet is wet (R23 D125):
      walks and NUDGE only; a walk that needs a pivot stops where it is
      and NUDGEs (R23 F196). 2.4 pivots per walk means some walks end
      short; the platform accepts that rather than allow a HOP.

  A DAY
    · 08:00. The morning check-in is ready. The artist is making coffee.
      The cube NUDGEs on its pad.
    · 09:30. A long passage begins: an eight-line verse. The artist
      opens "lettering" in the app: hold everything non-urgent; the
      desk is "no thump".
    · 11:10. Pen down, ink loaded for the next line, a natural pause the
      app infers from the session timer the artist set. A Memory
      question is waiting. The cube walks the 87 mm lane on 10 mm
      strides, steering per 40 mm, and NUDGEs 40 mm from the felt's
      near edge, to the right of the sheet, outside the ink's reach.
    · 11:12. The artist answers on the laptop, picks the pen up. The
      cube stays where it is (no walk home during a session: one less
      movement beside wet ink).
    · 14:00. Session closed; sheets moved to a rack. The desk is
      ordinary again. The cube walks home on 20 mm strides (faster, no
      fragile neighbours now) and NUDGEs once at the pad.
    · 21:00. Evening reflection, by the pad.

  What Use Case 26 proves that 01-25 did not:
    · A side gap is not the only precondition on a walk: the stride is
      one too. The gentlest stride is exactly the one the default
      steering cannot do.
    · "Smaller steps near fragile things" only works if the controller
      scales its corrections by distance, or it takes many more steps,
      most of them in place.
    · The platform's rule should be one number a person can understand
      ("this lane needs 87 mm"), and the refusal of a stride should come
      from the cube's steering profile, not from the surface.

  Consumer market: people whose work is ruined by a tremor at the wrong
  moment — calligraphers and lettering artists, watercolour and ink
  painters, miniature painters, gilders and sign painters, archivists
  and paper conservators at home, model makers during glue-up. The
  design duties this segment adds:
    · a "wet work" mode: no thump, walks only between passages, no walk
      home during a session;
    · stride choice by neighbour: short strides only beside things the
      person marked fragile, longer strides elsewhere (D133 decides
      which strides are allowed at all);
    · the fixed-aim profile as a requirement for any v.2 firmware sold
      to this segment (D130, once B67 confirms it).
  No layout change in R26.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R26) to master,
       or point the routine at a single long-lived branch. (Twenty-fourth
       time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B72 share MULE-2.
  D132 CLOSED by F215. No per-stride side gap: 21 mm for every fixed-aim
       stride 10-30 mm (measured 19-21).
  D133 NEW (platform, v.2) Stride floor under the per-hop aim law: do not
       send 10 or 15 mm strides to a cube that steers per hop (F216,
       F217); send only measured strides (sideGapForStride()). Recommend:
       adopt now. It costs nothing today (no v.2 walk ships) and it
       stops the platform asking the default firmware for a walk it does
       in ~54 flights and ~18 pivots.
  D130 (R25) STRENGTHENED. With D133, the fixed aim is the only way v.2
       gets 10-15 mm strides. Still: adopt after B67 on hardware.
  D131 (R25) unchanged: the cube reports its aim profile in status.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121;
  R23 D122-D125; R24 D126-D128; R25 D130, D131.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R27) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board; B67 (weave, both laws, now with 15 mm strides) first
    on MULE-2.
  · If not:
      – Wire cubiq_walk into cubiq_loop (R23 §12, deferred three times),
        with checkWalk() and sideGapForStride() as the precondition.
      – Decouple the apron (R24 F206): a ≥ 30° bend waypoint knob, then
        re-measure D123 under both laws.
      – The 30 mm σ 1° tail (§02): 1-2 blocked stops flat from 17 to
        21 mm. Trace them; find whether it is the R20 finish.
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 27, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R26
================================================================================
