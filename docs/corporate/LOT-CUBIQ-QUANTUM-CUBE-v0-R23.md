================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R23
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R23
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-14
VERSION:  0.23 — THE WALK DRIVER, AND WHERE A WALK CAN TURN
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R22.md (2026-11-10 … 2026-12-12)
================================================================================

R23 is the twenty-third development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R23 follows R22 §12's "if not" list.
R22 finished everything the v.2 WALK driver needed underneath it. R23
writes the driver (firmware/cubiq/cubiq_walk.*) and runs Use Case 22, the
bookshop counter, as a scripted scenario through the real FSM, which R22
had only described (and marked EST). The script changed the story. There
are seven results.

  1. THE WALK DRIVER (F192, F193). cubiq_walk_next() plans a walk of up
     to four straight legs with the unchanged R19/R20 planner, one leg at
     a time in that leg's own frame, and hands the FSM a stride, its turn
     floor (R22) and its turn. On a +x leg it is the R20 planner exactly:
     0 mismatches in 1,000,000 random states. On a rotated leg: same
     action and stride in every state not within 50 µm / 50 mdeg of a
     decision boundary, aim within 12 mdeg.
  2. READ-BACK (F194). The R20 loop booked the stride it PLANNED. Since
     R21 the FSM may fly a shorter stride, or a HOP or NUDGE instead.
     cubiq_walk_flew() books what flew. Position error right after a
     stride the FSM changed: 22-25 mm → 3.2-3.8 mm on a clear counter,
     74-75 mm → 2.7-4.3 mm with a book in the way.
  3. WHERE A WALK CANNOT TURN (F198). A HOP needs 85 mm of runway off the
     pad (decide() G1). The wheel only turns the cube in flight (R10
     F82). So a cube facing an obstacle closer than 85 mm cannot turn at
     all, by any gesture: it can only NUDGE. R19-R22 assumed a pivot is
     always possible. The first R23 harness made the same assumption and
     let a HOP fire with 54 mm free; with the contract gate in place,
     5-6 % of R21/R22 walks on the R22 counter got stuck at the bend.
  4. THE BEND APRON (F199). That is not an FSM problem. The stuck rate
     is set by the free space straight ahead of the bend, on the
     incoming heading: 97.5 mm (the R22 geometry) → 5.7 % (R21) to
     7.4 % (R23) stuck; 140 mm
     → 0.2-0.3 %; 170 mm → 1-2 in 20,000; ≥ 185 mm → 0 in 20,000, for
     R21 and R23 alike. The platform's leg planner must keep a 185 mm
     apron at every bend (D123).
  5. BLOCKED STOP (F196). A stride the FSM would not throw, which then
     turned nothing, or two such strides in a row, stop the walk with
     WALK_STOP_BLOCKED instead of thumping in place. Book slid across the
     counter: R21 and R22 thump 43-45 times per walk and never arrive
     (60-flight timeout, 20,000 of 20,000); R23 stops after 4.7 flights
     with 0.55 thumps. Clear counter: 0.07 thumps per walk against
     2.6-3.2. The price: at the R22 apron, R23 stops 1.7-1.9 % of walks
     that R21 would have finished by thumping until a random landing
     slip freed it. At a 185 mm apron the price is 0.
  6. CORRECTION TO R22 USE CASE 22 (F197 is the frame fix, below). R22
     said the turn floor "decides the bend" at the till. Scripted, the
     bend stride is shortened in 7.8 % of R21 walks and floored (pivot
     instead) in 8.2-8.9 % of R22/R23 walks; 0-4 walks in 20,000 per
     cell brushed the card reader, in every variant alike. The floor is
     right, and it acts, but the bend's real risk is the apron (result
     4), which R22 did not see.
  7. Use Case 23 — THE WATCHMAKER'S MAT: a home watch-repair bench, where
     a thump in place is not noise but damage, and stopping is the only
     acceptable answer to a blocked path.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. Firmware changes: NEW cubiq_walk.[ch] (the
driver) and cubiq_r23_test.c (the harness). Every file that existed at
R22 (firmware/cubiq/*, src/*) is byte-identical (checked by git diff in
the script). Inputs marked EST are placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R22.md   read in full. §02-§03
    (cubiq_fsm_start_walk, turn floor), §05 (one clock), §10 Use Case 22
    (the geometry this cycle scripts), §11 D118-D121, §12 R23 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R21.md   F179 shorten-then-
    downgrade, F178 stride runway = HOP runway + stride.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md   F170 40 mm strides at
    σ ≤ 2°, F171 finish.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md   planner frame, F162
    (a turn in flight aims the NEXT hop), F163 corridor 25 mm, F167 blend.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R08.md   G1 runway table (HOP
    85 / LEAP 125 mm off-pad), downgrade ladder.
  firmware/cubiq/cubiq_fsm.c (re-check at ARMED, lines 280-310: a HOP has
    no ARMED state and so no re-check of its own), cubiq_contract.c
    (decide() line 292: G1_edge_or_level caps a HOP to a NUDGE below
    85 mm — the gate F198 is about), cubiq_nav.c (sincos: sin 0 = 36 in
    Q30, not 0), cubiq_stride.c, cubiq_r22_test.c (trav, run_one).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-22.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-ttw9z8` (R01 → R22, last
  commit 2026-12-12). This run started from `master` (R01 only) and
  merged it, so this branch holds R01 → R23 in order. A separate
  "Cycle 02" lineage (`claude/tender-turing-5au9mp`, 2026-12-13, and
  six earlier Cycle 02 documents on other branches) restarted from R01;
  it was read for use-case titles and is not merged here. Use case
  titles were collected again from every CUBIQ document on every remote
  branch (about 120). None is set at a watch-repair or jeweller's bench,
  and none is about a surface where a gesture in place can damage what
  is on it.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R23: space has a
                                          shape the platform must plan
                                          for (the apron), not only a
                                          distance.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          The blocked stop gives HOW back
                                          to the platform when the cube
                                          has no honest move left.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". A thump the operator
                                          did not ask for is a haptic
                                          event too; R23 counts them.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". The cube
                                          books where it actually is, not
                                          where it meant to be (F194).

PROCESS NOTE — CONTINUITY, S-2 (twenty-first time)
  Each scheduled run still starts from `master`, which holds only R01,
  and the 2026-12-13 run started a separate Cycle 02 chain again. D0
  (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so
  nothing is spent, no server code is changed, and no product decision
  is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R23
--------------------------------------------------------------------------------

  F192 cubiq_walk_next(): the WALK driver over the R19/R20 planner.        §02
  F193 Legs: up to 4, each planned in its own frame; arrival moves on.     §02
  F194 Read-back: cubiq_walk_flew() books what the FSM flew.               §03
  F195 Floor per stride from the turn it carries (R22 F187, now wired).    §02
  F196 Blocked stop: a useless or repeated downgrade ends the walk.        §05
  F197 Frame rounding: >> 30 floors negatives; rounded multiply instead.   §02
  F198 A pivot needs the HOP runway: below 85 mm the cube cannot turn.     §04
  F199 The bend apron: 185 mm ahead of every bend → 0 stuck walks.         §04
  F200 CORRECTION R22 UC22: the floor acts, but the apron is the risk.     §06
  F201 Use Case 23 — THE WATCHMAKER'S MAT.                                 §10

  FILES  NEW firmware/cubiq/cubiq_walk.h, cubiq_walk.c (2,231 B text at
         -Os x86-64, 56 B data; state cubiq_walk 40 B RAM; config 280 B,
         const), firmware/cubiq/cubiq_r23_test.c, scripts/cubiq-r23-walk-
         driver.py. Unchanged since R22 (checked by git diff in part 6):
         every other firmware file, and src/. cubiq_loop is not yet
         changed: the driver is a pure layer the loop will call (§09).

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r23-walk-driver.py
  (gcc, clang, Python 3.11+, git; deterministic. Part 7 runs the R22
  script, which runs R21 → R13 in worktrees.)

--------------------------------------------------------------------------------
02 // THE WALK DRIVER (F192, F193, F195, F197)
--------------------------------------------------------------------------------

  THE LAYER
    per look    cubiq_walk_fix(w, cfg, x, y)      R19 F167 blend (0.3)
                cubiq_walk_next(w, cfg, heading)  → cmd
    per flight  cubiq_fsm_start_walk(stride, floor) or a HOP for a pivot,
                then, at rest:
                cubiq_walk_flew(w, cfg, cmd, flew, stride, launch heading)
                → the turn the yaw region can make on what flew

  cubiq_walk_next(), for the current leg:
    1. leg frame: origin at the leg's start, x along the leg (nav_atan2);
       position and heading rotated into it;
    2. cubiq_stride_plan() — R19 planner + R20 stride and finish,
       unchanged — with that leg's stride config (one clock, R22 D119);
    3. ARRIVED on a leg that is not the last: next leg, same look (F193);
    4. SWING → WALK_STRIDE: turn banded (±0.5°), clipped to the planned
       stride's limit, floor = cubiq_stride_floor_um(turn) (F195);
       PIVOT → WALK_PIVOT: turn clipped to the HOP flight's limit;
       corridor / heading stops pass through.
    Target headings are returned in the world frame for
    cubiq_loop_heading_target().

  EQUIVALENCE (part 1, 1,000,000 random states, gcc = clang)
    single +x leg vs cubiq_stride_plan directly     0 mismatches (act,
                                                    stride, target)
    same geometry rotated by a random θ and         0 act, 0 stride
    translated (996,861 states off a boundary)      mismatches; aim within
                                                    12 mdeg (CORDIC)

  F197 — A FRAME BUG IN THE FIRST DRAFT
    The draft rotated with (a × cos_q30) >> 30. On a negative product
    that rounds toward −∞ (and is implementation-defined in C99), and
    the CORDIC gives sin 0 = 36 (3.4 × 10⁻⁸), not 0. Together they moved
    the position by 1 µm on an axis-aligned leg, and 17,676 of 200,000
    states planned differently from R20 (aims by a few mdeg; a few
    strides across a re-spacing boundary). Now: a rounded multiply that
    never shifts a negative number, and an axis leg (+x) takes the R19
    frame directly. 0 mismatches. Mutant M25 restores the draft and is
    caught (4,992 mismatches in 200,000).

--------------------------------------------------------------------------------
03 // READ-BACK (F194)
--------------------------------------------------------------------------------

  The R20 loop dead-reckons each swing by the stride it planned
  (cubiq_trav_est_hop(o.stride_um)). That was right in R20, where the
  stride always flew. Since R21 it often does not: F179 shortens it, the
  G1 re-check turns it into a HOP or NUDGE, and R22 adds the floored
  pivot. cubiq_walk_flew() takes what reached FLIGHT and books that:

    flew            booked travel       turn returned
    LEAP, stride s  s (0 = 40 mm)       cmd turn clipped to s's flight
    HOP             0                   cmd turn clipped to the HOP flight
    NUDGE / none    0                   0

  Position error right after a stride the FSM changed (mean, mm; counts
  in brackets), the counter scenario, 20,000 walks per cell:
    σ      clear counter                     book across leg 1
           R22 (plan)     R22 + read-back    R22 (plan)       R22 + read-back
    1.0°   23.46 (8,305)  3.20 (19,265)      74.35 (836,642)  2.74 (1,023,086)
    1.5°   23.94 (9,217)  3.18 (20,379)      73.65 (822,388)  2.75 (1,005,702)
    2.0°   24.84 (10,275) 3.20 (22,003)      73.35 (807,199)  2.75 (991,045)
  Without read-back, each thump in front of the book books a phantom
  stride; the 0.3 blend pulls only part of it back per look, so the
  estimate runs 74 mm ahead of the cube.

  A RESULT THAT LOOKS WRONG AND IS NOT
    Read-back alone (no blocked stop) gets stuck MORE often on the clear
    counter than R22 without it: 7.0 % against 5.7 % at σ 1.5°. In the
    trace, a cube stuck at the bend with a wrong (phantom) estimate
    sometimes "escapes": the planner believes it is somewhere else, asks
    for a large turn, and the HOP it gets happens to free it. That is
    escape by false belief. It is recorded, and it is not a reason to
    keep the error: the fix for the stuck walk is the apron (§04).

--------------------------------------------------------------------------------
04 // WHERE A WALK CAN TURN (F198, F199)
--------------------------------------------------------------------------------

  F198 — A PIVOT IS NOT ALWAYS AVAILABLE
    R19 F164 made the pivot (a HOP in place, turning in flight) the
    answer to every turn a stride cannot carry, and R22 F187 sends every
    floored stride there. But:
      · decide() caps a HOP to a NUDGE when free_ahead < 85 mm off the
        pad (cubiq_contract.c, G1_edge_or_level; R02 runway = range +
        scatter + slide + 20 mm margin);
      · the FSM's HOP path never passes ARMED, so it has no re-check of
        its own; the gate is decide()'s alone;
      · the wheel turns the cube only in flight (R10 F82); a NUDGE does
        not fly.
    So a cube that faces an obstacle closer than 85 mm (on the pad:
    20 mm) has no gesture that turns it. The first R23 harness let a
    planned pivot HOP with 54 mm free (seed 4 at the bend) because it
    called the FSM directly; with decide()'s gate modelled, those walks
    are stuck. R19-R22 never met this because their traverses had no
    obstacles, only a corridor.

  F199 — THE BEND APRON
    Where does a cube end up facing an obstacle that close? At a bend
    with something straight ahead. In the R22 counter the card reader is
    97.5 mm ahead of the bend. The cube arrives at the waypoint on its
    40 mm stride (finish ±11 mm, R20), and its first leg-2 stride still
    launches on the old heading, because a turn in flight aims the NEXT
    stride (R19 F162). Every millimetre of overshoot or of that first
    stride is taken out of the 97.5. Below 85 the cube cannot turn.

    Free space ahead of the bend, R22 counter otherwise unchanged,
    σ 1.5°, 20,000 walks each (part 3):
      apron mm   R21 stuck   R21 thumps/walk   R23 stuck   R23 thumps/walk
       97.5       1,147        3.001            1,481        0.073
      110.0         413        1.062              471        0.023
      125.0         143        0.363              155        0.008
      140.0          46        0.115               60        0.003
      155.0          14        0.035               12        0.001
      170.0           1        0.002                2        0.000
      185.0           0        0.000                0        0.000
      200.0           0        0.000                0        0.000
    (R21 "stuck" = 60-flight timeout, thumping; R23 "stuck" = blocked
    stop. Same walks, same random streams until they diverge.)

    The budget that matches it: HOP runway 85 + incoming stride 40 +
    finish p98 11 + one leg-2 stride on the old heading 20 + slip ≈
    156-160 mm; the tail of the arrival distribution needs the rest.
    D123: the platform's leg planner keeps ≥ 185 mm of free space ahead
    of every bend on the incoming heading (scaled with the stride: R23
    measured it for 40 mm in, 20 mm out). Where it cannot, it moves the
    bend back, or ends the walk before it.

--------------------------------------------------------------------------------
05 // THE BLOCKED STOP (F196)
--------------------------------------------------------------------------------

  THE RULE (cubiq_walk_flew)
    A downgrade is a WALK_STRIDE that did not fly as a LEAP, or a
    WALK_PIVOT that could not HOP.
      · a downgraded stride whose HOP turned the cube (the floored
        pivot, R22) is fine: the walk goes on;
      · a downgrade that turned nothing, a pivot that became a NUDGE, or
        a second downgrade in a row: the walk stops,
        WALK_STOP_BLOCKED, latched. The platform re-plans or waits.

  THE COUNTER, 20,000 walks per cell (part 2). Stuck = timeout (60
  flights) for R21/R22, blocked stop for R23.
    σ    book  variant   arrive  stuck   thumps  pivots floored  flights
    1.0  no    R21       18,994  1,006   2.632   2.650  0.025    25.40
               R22       18,989  1,011   2.642   2.622  0.084    25.41
               R22+rb    18,668  1,332   3.475   2.626  0.084    26.02
               R23       18,647  1,353   0.067   2.607  0.083    22.58
    1.0  yes   R21            0 20,000  43.523   0.815 12.780    60.00
               R22            0 20,000  44.272   0.822 12.003    60.00
               R22+rb         0 20,000  44.229   0.468 12.400    60.00
               R23            0 20,000   0.553   0.208  1.111     4.71
    1.5  no    R21       18,928  1,072   2.803   2.640  0.025    25.52
               R22       18,859  1,141   2.975   2.633  0.083    25.67
               R22+rb    18,591  1,409   3.673   2.613  0.082    26.16
               R23       18,555  1,445   0.071   2.595  0.085    22.51
    1.5  yes   R21            0 20,000  43.443   0.802 12.883    60.00
               R23            0 20,000*  0.552   0.205  1.107     4.71
    2.0  no    R21       18,772  1,228   3.207   2.611  0.025    25.78
               R23       18,413  1,587   0.078   2.586  0.084    22.41
    2.0  yes   R21            0 20,000  43.295   0.816 13.007    60.00
               R23            0 20,000*  0.560   0.198  1.096     4.70
    (* 19,999 blocked + 1 corridor stop. The R22 and R22+rb book rows at
    σ 1.5° and 2.0° match the 1.0° rows within 6 %: in the script output.
    Of the walks that arrived, all but 0-1 per cell did so within 15 mm
    of the ledger; p98 arrival 7.6-7.9 mm in every variant. Contacts:
    0-4 walks in 20,000 per clear-counter cell brushed the card reader
    (R21 0-3, R22 1-2, R22+rb 0-2, R23 2-4): leg 2 passes it at 11.5 mm
    and the cross-track p98 is about 8 mm, so D123's planner should hold
    a side clearance too (§11). 0 in every book cell. Falls: 0.)

  What it shows:
    · R21 and R22 meet a book with 43-45 thumps on hollow oak and never
      arrive. R23 stops after 0.55 thumps in 4.7 flights (18 s in the
      sample trace, seed 5).
    · On a clear counter R23 thumps 39-41 × less (0.067-0.078 vs
      2.6-3.2 per walk) and walks 3 fewer flights.
    · The cost: at the R22 apron (97.5 mm) R23 arrives 1.7-1.9 points
      less often than R21, because some walks R21 freed by thumping
      (landing slip ±1° per HOP, a random walk of the heading) R23 stops
      honestly. With D123's 185 mm apron, 0 walks of either kind are
      stuck and the cost is 0.
    · "Floored" = a stride the FSM turned into a HOP that made its turn
      (R22's pivot). 0.08 per walk on a clear counter in R22/R23 vs 0.025
      in R21: R22's floor does act at this bend.

  INVARIANTS (every flight, every cell, both compilers): V1 a floor is
  ≤ its stride and its flight carries the turn; V2 the turn returned is
  within the limit of what flew; V3 once blocked, always blocked; V4
  with read-back, the estimate moves by exactly what flew (±10 µm).
  All 0.

--------------------------------------------------------------------------------
06 // CORRECTION TO R22 USE CASE 22 (F200)
--------------------------------------------------------------------------------

  R22 §10 said: under R21 the bend stride is shortened to 12 mm, turns
  5.9° instead of 9°, and risks a corridor stop beside the till; under
  R22 it pivots. It marked the geometry EST and asked R23 to script it.

  Scripted (the same counter: pad (420, 330), bend (600, 330), ledger
  (900, 282.5), till 520-680 × 60-220, reader 97.5 mm ahead of the
  bend; 40 mm strides in, 20 mm out; σ 1-2°):
    · the bend stride is shortened in 7.7-7.9 % of R21 walks, 1.9-2.3 %
      of R22/R23 walks; floored to a pivot in 8.2-8.9 % of R22/R23 walks;
    · no walk in any variant touched the till, 0-4 in 20,000 brushed the
      reader (R21 as often as R23), and no walk stopped on the corridor
      (D103 25 mm) on a clear counter;
    · but 5-8 % of walks got stuck at the bend, in every variant,
      because the reader was inside the HOP runway (F198, F199).
  So R22's mechanism is real and R22's conclusion about the till was
  not: the floor did not decide this bend, the apron did. R22's
  narrative stands for the book on the straight (§05: R23 now stops
  instead of thumping; with R22 alone it still thumped).

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r23-walk-driver.py
  0. BUILD         gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                   -Werror. PASS.
  1. EQUIV         1,000,000 states: identity 0 mismatches; rotated 0 act /
                   0 stride mismatches, aim ≤ 12 mdeg; gcc = clang. PASS.
  2. COUNTER       24 cells × 20,000 walks, gcc = clang byte-for-byte,
                   V1-V4 all 0; R23 never times out; R23 thumps < R21 in
                   every cell; read-back cuts the post-change error in
                   every cell; with the book, R21 times out on all 20,000
                   and R23 stops on all 20,000 (blocked or corridor);
                   contacts ≤ 4 per cell. PASS.
  3. APRON         8 aprons × R21, R23 × 20,000: 0 stuck at ≥ 185 mm. PASS.
  4. MUTATIONS     M23 read-back ignored (V4: 115 in 2,000), M24 no blocked
                   stop (book walks time out), M25 draft frame (4,992
                   mismatches): 3 of 3 caught. PASS.
  5. SANITIZERS    gcc ASan + UBSan on equiv (100,000) and a book cell
                   (1,000): identical to -O2 and clean. PASS.
  6. UNCHANGED     git diff 1ffd554 (R22) -- firmware/cubiq src: only the
                   three new R23 files. PASS.
  7. REGRESSION    scripts/cubiq-r22-walk-floor.py on this tree, and
                   through it R21 → R13 in worktrees: RESULT: PASS
                   (9 min 17 s). Run standalone this cycle; the R23
                   script runs it as part 7.
  RESULT: PASS.

  NOTES ON THE FIRST FULL RUN
    Two checks failed, both written before the data: "R23 stops all
    20,000 book walks with a blocked stop" (one walk at σ 1.5° and one at
    2.0° stopped on the corridor rule first: also a stop, also correct)
    and "0 stuck at an apron ≥ 170 mm" (1 and 2 in 20,000 at 170 mm). The
    checks now say what the data say: blocked or corridor, and ≥ 185 mm.
    No firmware changed between the two runs; parts 0-6 printed the same
    numbers.

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R22 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r23-walk-driver.py`.
  B64  REVISED  Counter walk (Use Case 22): build the bend with a 185 mm
                apron, and add 50 walks at the R22 97.5 mm apron as the
                negative control (expect stuck walks; R23 must stop, never
                thump more than once). Telemetry adds: downgrades per
                walk, blocked stops, read-back error at the next look.
  B65  NEW      Pivot runway. On MULE-2, a cube facing a 60 mm-high block
                at 50, 70, 84, 86 and 100 mm: decide() must refuse the HOP
                below 85 mm (NUDGE), allow it at and above, and the
                walk driver must report WALK_STOP_BLOCKED below. Measures
                whether 85 mm is the true HOP scatter + slide on laminate
                and oak (R02 EST).
  B66  NEW      Watchmaker's mat (Use Case 23). Accelerometer taped to a
                parts tray 150 mm from the cube; HOP, NUDGE and LEAP
                landings on a rubber bench mat over beech. PASS: NUDGE
                peak at the tray below the B66 limit (to be set with the
                operator panel, D125); HOP and LEAP recorded.
  B65 and B66 share MULE-2 with B55 and B58-B64. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R23 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so (part 6): no existing file
                  changed. cubiq_walk is not linked into any v.0 build.
  v.1 LONG JUMP   Neutral. F198 generalises: a JUMP's runway (201 mm +
                  50 at 200 mm) is far larger than a HOP's, so the
                  "facing too close to turn" condition is a v.1 concern
                  too. The v.1 platform should plan a jump's take-off
                  point with the same apron logic.
  v.2 SWINGS      Directly. The WALK driver exists and is verified
                  against the planner. What remains for v.2 in firmware
                  is to call it from cubiq_loop (one walk at a time; the
                  loop owns the FSM, the driver owns the estimate). R24.
  v.3 LEVITATION  Supports. A hovering cube can turn without a runway; the
                  apron then becomes a clearance for the hover's own
                  scatter. The read-back principle (book what happened,
                  not what was planned) carries unchanged.
  PLATFORM        D123 (apron) and D124 (re-plan on blocked) are platform
                  duties. No contract change. No server or app change.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 23 — THE WATCHMAKER'S MAT
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 46. An independent watch repairer who
  services mechanical watches from a converted box room at home: the
  bench is beech, raised to chest height, with a green rubber mat
  (600 × 400 mm) in front, covered parts trays to the left, a
  demagnetiser and a timegrapher to the right. Works with a loupe in one
  eye and tweezers in both hands for hours, and keeps the phone in
  another room because a buzz on wood is enough to make a hand jump.
  Joined LOT® for the daily check-in and the evening reflection, which
  mark the start and end of bench time. A v.2 cube lives on its home pad
  at the back-right corner of the bench, off the mat.
  A design hypothesis, not a product claim: for someone whose hands must
  not jump, a signal that arrives at the edge of their vision, slowly,
  and stops before it gets close, is better than any sound.

  WHY THIS BENCH IS DIFFERENT
    Every earlier use case treated a thump in place (a HOP that does not
    move the cube) as noise: unwelcome, but harmless. Here it is not. A
    HOP lands with an impulse that a rubber mat damps but a beech bench
    carries; a balance wheel out of its cock, or a hairspring on the
    mat, can be shifted by it. On this bench:
    · A walk is allowed only on the 140 mm strip between the mat and
      the back edge. The platform plans it as two legs round the
      timegrapher (D99), with a 185 mm apron at the bend (D123), so the
      cube never arrives at the bend facing the timegrapher closer than
      its HOP runway.
    · The operator moves things. A parts tray slid back to make room is
      the book on the counter: the stride shortens once (R21/R22) and
      then, where R21 and R22 would thump 43-45 times, R23 stops
      (F196). A blocked walk is reported, not retried; the cube NUDGEs on
      the spot, the softest gesture it has, once.
    · The walk ends 150 mm from the mat's edge, never on it. The cube
      NUDGEs there; the operator sees it at the edge of the loupe's
      field, finishes the screw, and looks up.

  A DAY
    · 08:50. Bench time starts. The daily check-in is ready. The cube
      NUDGEs on its pad (no walk: the operator is not yet seated, D86).
    · 11:30. A Memory question. The operator is mid-assembly (the
      platform sees the timegrapher session open and treats it as
      "hands busy", D125). The question waits.
    · 11:52. The timegrapher session ends. The cube walks the back strip:
      three 40 mm strides, the bend 185 mm short of the timegrapher, two
      20 mm strides, and stops 150 mm from the mat. One NUDGE.
    · 15:10. The operator has moved a parts tray onto the strip. The
      next walk meets it: one shortened stride, one useless downgrade,
      WALK_STOP_BLOCKED. The cube NUDGEs where it stands. The platform
      records the stop and, for the rest of the day, uses the pad NUDGE
      only (D124).
    · 18:40. The evening reflection. Bench time ends. The cube walks back
      to its pad on the platform's re-plan (tray now clear).

  What Use Case 23 proves that 01-22 did not:
    · A gesture in place is not always harmless. Where it is not, the
      walk's answer to a blocked path must be to stop, not to retry, and
      the number of in-place gestures per walk is a product metric.
    · Where the cube may turn is a property of the room (the apron), and
      it has to be planned before the walk, by the platform.
    · The cube must book where it is. A walk that thinks it is 74 mm
      further on than it is (§03) would end on the mat.

  Consumer market: people whose work is fine, manual and long — watch
  and clock repairers, jewellers and stone setters, miniature painters,
  model engineers, electronics reworkers, restorers of paper and
  textiles. They work at benches with fixed instruments and loose small
  parts, cannot look at a phone without losing their place, and cannot
  afford a vibration they did not expect. The design duties this
  segment adds:
    · a per-surface "no thump" setting: on such a surface decide() never
      plans a HOP or JUMP in place, only NUDGE and walks (D125);
    · "hands busy" from an instrument session (timegrapher, soldering
      station, microscope light) as a presence input, like R22 D120;
    · in-place gestures per walk as a reported metric (§05).
  No layout change in R23.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R23) to master, or
       point the routine at a single long-lived branch. (Twenty-first
       time. The 2026-12-13 run started a separate Cycle 02 again.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B66 share MULE-2.
  D122 (firmware, v.2) Adopt cubiq_walk.[ch] as the v.2 WALK driver:
       legs, floor per stride, read-back (F194), blocked stop (F196).
       Closes R22 §12's driver item. Wiring into cubiq_loop is R24.
  D123 (platform, v.2) Bend apron: ≥ 185 mm free ahead of every bend on
       the incoming heading (40 mm in, 20 mm out; re-derive for other
       strides with part 3), and more than 11.5 mm side clearance to
       obstacles beside a leg (§05: 0-4 brushes in 20,000 at 11.5 mm;
       the right number is open, R24). Where it cannot be met, move the
       bend or end the walk before it.
  D124 (platform, v.2) On WALK_STOP_BLOCKED: do not retry the same plan;
       NUDGE in place once, report, and re-plan only after the surface
       changes (a new ToF look shows the path clear) or the operator
       moves the cube.
  D125 (platform, all) A per-surface "no thump" setting (no HOP or JUMP
       in place; walks and NUDGE only) and "hands busy" from instrument
       sessions as a presence input (Use Case 23).
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R24) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board. B55 (torque first), B58-B66 when a MULE-2 top cap
    exists; B65 (pivot runway) early, because F198 rests on R02's EST.
  · If not:
      – Wire cubiq_walk into cubiq_loop: a walk request from the platform
        (legs + stride configs), one FSM start per look, cubiq_walk_flew
        on the FSM's rest hook, WALK_STOP_* as uplink events. Prove the
        loop unchanged with the walk off (R13-R22 drivers on two trees),
        and re-run part 2 through the loop.
      – The apron as a platform check: a function that, given legs and
        a ToF map, returns the free distance ahead of each bend, so D123
        can be enforced before a walk is sent.
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 24, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R23
================================================================================
