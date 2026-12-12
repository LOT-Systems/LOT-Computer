================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R22
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R22
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-12
VERSION:  0.22 — THE WALK FLOOR AND THE ONE CLOCK
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R21.md (2026-11-10 … 2026-12-11)
================================================================================

R22 is the twenty-second development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R22 follows R21 §12's "if not" list.
R21 put the stride into the state machine and left two things that the
WALK driver needs before it can be written: a turn floor (D114) and one
flight clock (D113). R22 closes both, in firmware, without changing
anything the v.0 or v.1 cube does today. Writing the floor turned up a
third gap that neither R20 nor R21 saw (F185). There are seven results.

  1. A 40 mm WALK STRIDE COULD NOT BE SHORTENED (F185). In R21 a stride
     of 40 mm is "the LEAP itself" (stride 0), and F179 only shortens
     strides > 0. So the one stride length R20 F170 recommends for walks
     at σ ≤ 2° was the one length the FSM would not shorten. On a failed
     re-check it became a HOP in place, which is the stall R21 fixed for
     every other length. Scenario w1: 40 mm, 100 mm free → R21 HOP, R22
     a 15 mm stride.
  2. THE WALK START (F186). New: cubiq_fsm_start_walk(f, plan, inputs,
     stride, floor). A walk stride flies exactly as before (w2: a clear
     40 mm walk stride is the LEAP, trace for trace). It stays
     shortenable at 40 mm, and it carries a floor. cubiq_fsm_start() and
     cubiq_fsm_start_stride() are v0.6 exactly: the R21 driver's 1,000,000-
     run hash, its fuzz, scenarios and levels, and every earlier driver
     (R12-R21, 27 commands), give identical output on the R21 and R22
     trees.
  3. THE TURN FLOOR (F187, D114 b). cubiq_stride_floor_um(cfg, turn) is
     the shortest stride whose flight still carries the turn. F179 never
     shortens a walk stride below it; below the floor the stride becomes
     a HOP (the pivot), whose flight R17 F148 already budgets. Verified
     against a linear scan at 4,572 turns × 3 configs: 0 mismatches.
     A 9° turn needs ≥ 18.32 mm; 6° needs 12.21 mm; ≤ 3.93° fits 8 mm.
  4. ONE CLOCK (F188, D113). cubiq_stride_swing_fsm(): the 20 mm swing
     whose every flight is cubiq_fsm_stride_flight_us(). 0 mismatches at
     every length 1 µm-20 mm, in flight and in turn limit. A first
     version that only rescaled the nominal (83,257 µs) still differed
     by 1 µs at 2,078 lengths and in the turn limit at 281: that is two
     clocks that agree at one point, not one clock. Now there is a flag.
  5. WHAT ONE CLOCK COSTS AND BUYS (F189). The R20 grid re-run three
     ways, 20,000 traverses per cell: the published R20 numbers are
     reproduced to the digit. On the real flight, the R20 config asks
     for turns the wheel cannot make (see §05). One clock removes those
     clipped turns entirely, at the price of slightly more pivots, as
     R21 predicted.
  6. CORRECTION TO R21 F181 (F190). R21 attributed the short stride's
     smaller turn to the 466 mJ energy budget ("costs 5.04 × as much").
     The binding limit is the wheel torque cap Y3 (6 mN·m), at every
     stride flight 8-40 mm and on the HOP. The energy budget's own
     torque is 6.23-9.32 mN·m on those flights, above the cap. So the
     turn limit is linear in stride (∝ flight²), not ∝ flight^1.5, and
     the floor is linear in the turn: 2.035 mm per degree. R21's numbers
     (3.93° at 8 mm, 11.56° on the HOP) stand. Its explanation does not.
  7. Use Case 22 — THE BOOKSHOP COUNTER: a long, narrow shop counter
     with a till in the middle. The first use case where the walk has to
     turn near an edge, so the floor decides between a short stride that
     misses the turn and a pivot that makes it.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. Firmware changes: cubiq_fsm.[ch] (v0.7) and
cubiq_stride.[ch]. The loop, yaw region, G12, planner, contract,
decide() and all server and app code are unchanged. Inputs marked EST are
placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R21.md   read in full. §03 F179
    (shorten, then downgrade), §05 F181 (turn floor, options a/b) and
    F182 (three clocks), §11 D112-D117, §12 the R22 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md   §02 stride table,
    F170 (LEAP-length strides at σ ≤ 2°), §04 the traverse grid re-run
    here.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md   F147/F148 turn budget
    on the HOP flight.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md   Y3 torque cap below
    table friction.
  firmware/cubiq/cubiq_fsm.[ch] (v0.6 start/recheck), cubiq_stride.[ch],
    cubiq_loop.c (cubiq_turn_energy_limit_mdeg: the budget torque is
    clipped to YAW_T_MAX_UNM, line 384, which is where F190 comes from),
    cubiq_yaw.c (cubiq_yaw_limit_mdeg), cubiq_r20_test.c (trav),
    cubiq_r21_test.c (diff/fuzz/scen/levels).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-21.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-dez50w` (R01 → R21, last
  commit 2026-12-11). This run started from `master` (R01 only) and
  fast-forwarded onto it, so this branch holds R01 → R22 in order. Use
  case titles were collected again from every CUBIQ document on every
  remote branch (about 110 distinct titles). None is set in a shop or
  at a shop counter; the "shared counter" and "kitchen counter" cases
  are domestic, and none of them walks around an obstacle near an edge.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R22: the walk can
                                          bend near an edge without
                                          pretending it can turn further
                                          than it can.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          The floor is HOW's honesty
                                          clause: a step that cannot
                                          carry its turn is not taken.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". A floored stride ends
                                          as G1_recheck (a pivot), which
                                          the traverse report counts.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". The same
                                          clock for the step that is
                                          planned and the step that flies.

PROCESS NOTE — CONTINUITY, S-2 (twentieth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. The benchmark ledger has no R21 line; R22
  adds its own and notes the gap. Scheduled runs have no live input, so
  nothing is spent, no server code is changed, and no product decision
  is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R22
--------------------------------------------------------------------------------

  F185 A 40 mm stride (= LEAP) was not shortenable by F179: a walk stalls.  §02
  F186 FSM v0.7: cubiq_fsm_start_walk(); start / start_stride unchanged.  §02
  F187 Turn floor: cubiq_stride_floor_um(); F179 stops at the floor.      §03
  F188 One clock: cubiq_stride_swing_fsm() (fsm_clock flag), 0 mismatch.  §04
  F189 R20 grid on one clock: clipped turns → 0, slightly more pivots.    §05
  F190 CORRECTION R21 F181: the torque cap binds, not the energy budget.  §03
  F191 Use Case 22 — THE BOOKSHOP COUNTER.                                §10

  FILES  CHANGED firmware/cubiq/cubiq_fsm.h, cubiq_fsm.c (v0.7: one new
         start function, two new FSM fields; 4,276 B text at -Os x86-64,
         +221 B; sizeof cubiq_fsm 1,768 → 1,776 B, cubiq_loop 27,240 →
         27,248 B). cubiq_stride.h, cubiq_stride.c (one constructor, the
         floor, one cfg flag in existing padding: sizeof cubiq_stride_cfg
         unchanged at 48 B; 1,370 B text, +390 B). NEW
         firmware/cubiq/cubiq_r22_test.c, scripts/cubiq-r22-walk-floor.py.
         Unchanged since R21 (checked by git diff): every other firmware
         file, src/.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r22-walk-floor.py
  (gcc, clang, Python 3.11+, git; deterministic. It runs the R21 script
  unmodified in a temporary worktree at R21, which in turn runs R20 →
  R13.)

--------------------------------------------------------------------------------
02 // THE 40 mm STRIDE AND THE WALK START (F185, F186)
--------------------------------------------------------------------------------

  F185 — WHAT R21 MISSED
    R21 §02: "stride ≥ 40 mm → 0: the LEAP itself". The FSM keeps one
    representation for "fixed LEAP level", and F179's guard is
    `stride_um > 0`. A 40 mm stride is therefore never shortened. R21's
    fuzz invariant K6 ("a stride is 0 or within [8, 40) mm") encoded the
    same choice, so nothing flagged it. R21's B62 plan even lists a
    "partial decock from 40 mm to 8 mm", which the R21 FSM cannot do.

    It matters because R20 F170 chose LEAP-length strides for walks at
    σ ≤ 2° (5 flights instead of 11, 13 % of the wheel energy), and
    Use Case 20 uses them. On such a walk, any stride that meets a short
    re-check stops and HOPs in place, the exact "stall in front of the
    operator" R21 Use Case 21 was written to remove.

  F186 — THE FIX, WITHOUT TOUCHING ANYONE ELSE
    int cubiq_fsm_start_walk(f, plan, inputs, stride_um, floor_um)
      · as cubiq_fsm_start_stride(), plus:
      · sets f->walk = 1, so a 40 mm stride (still stride 0, so the same
        cam level, flight, runway and trace as the LEAP) is shortenable;
      · sets f->floor_um = clamp(floor, 8 mm, the stride) (§03).
    cubiq_fsm_start_stride() now calls a shared static body with walk =
    0 and floor = 0, which is the v0.6 path exactly. Why a third entry
    point rather than a change to start_stride: R21 proved start_stride
    against R20 on 1,000,000 runs and eight drivers. Changing its
    meaning at 40 mm would have thrown that proof away. A new function
    keeps it, and §07 part 4 proves it again.

      scenario (v.0, off pad)          R21 start_stride     R22 start_walk
      w1  40 mm, 100 mm free           HOP (G1_recheck)     15 mm stride, 72.1 ms
      w2  40 mm, 500 mm free           LEAP 117,743 µs      LEAP 117,743 µs (same trace)
      w7  30 mm, 100 mm free, floor 0  15 mm                15 mm (identical)

--------------------------------------------------------------------------------
03 // THE TURN FLOOR (F187, F190)
--------------------------------------------------------------------------------

  F187 — THE RULE
    The WALK driver knows the turn it wants this flight to make. It asks
    cubiq_stride_floor_um(cfg, turn) for the shortest stride that can
    still carry it, and passes that to cubiq_fsm_start_walk(). At the
    ARMED re-check, if the stride does not fit:
      fit = free ahead − HOP runway (whole mm)
      fit ≥ max(8 mm, floor)   shorten to fit (F179), re-lock, re-check
      otherwise                HOP or NUDGE (R08), reason G1_recheck
    A HOP in place is the R19 pivot, and R17 F148 already budgets a
    turn on the HOP flight (11.56°). So every stride the FSM actually
    flies can make the turn it was planned for, or the turn moves to a
    pivot that can. This is R21 D114 option (b).

      requested turn   floor (20 mm swing, one clock)   flight
      ≤ 3.930°          8.000 mm (the cam minimum)       52.66 ms
      4°                8.142 mm                         53.12 ms
      6°               12.212 mm                         65.06 ms
      8°               16.283 mm                         75.12 ms
      9°               18.318 mm                         79.68 ms
      9.826°           19.999 mm                         83.26 ms
      > 9.826°         none: the 20 mm swing cannot; pivot first
    (The LEAP config gives the same floors up to 9.826°, then 20.150 mm
    for its 9.9° cap; above 9.9° it returns none.)

    Scenario w3 (20 mm stride, 9° turn, 97 mm free): R21 shortens to
    12 mm, whose flight carries 5.895°, so the cube lands 3.1° off its
    planned heading and the next look must fix it. R22 refuses (12 <
    18.318) and pivots: the HOP turns the full 9°, then the walk goes on.
    w4 (same, 4° turn): floor 8.142 mm, so R22 shortens to 12 mm, as
    R21 did. The floor only acts when the turn needs it.

  HOW THE FLOOR IS FOUND
    Binary search over [8 mm, nominal]: the turn limit is non-decreasing
    in length, because the flight is non-decreasing in length and the
    limit is non-decreasing in flight. Part 2 of the script checks both
    by brute force (every 1 µm length in all three configs: 0 decreases)
    and checks the search against a linear scan at 4,572 turns from
    −16° to +16° per config: 0 mismatches. Cost: ≤ 14 limit evaluations.

  F190 — CORRECTION TO R21 F181
    R21 §05 said the turn on an 8 mm stride is small because "the
    wheel's energy goes as ψ²/τ³, so the same turn costs 5.04 × as
    much". The cost statement is true. But it is not what limits the
    turn. cubiq_turn_energy_limit_mdeg() takes the torque the budget
    allows, then clips it to YAW_T_MAX_UNM (6 mN·m, R16 Y3: below table
    friction, so a brake cannot twist a standing cube). On every flight
    in question the budget's torque is above the cap:
      flight     8 mm 52.7 ms   20 mm 83.3 ms   HOP 90.3 ms   LEAP 117.7 ms
      budget T   9.32 mN·m      7.41 mN·m       7.11 mN·m     6.23 mN·m
    So the cap binds, and the turn limit is T_max·τ²/(4·I_body): ∝ flight²
    ∝ stride. Consequences:
      · the floor is linear in the turn, 20 mm × ψ / 9.826° (2.035 mm per
        degree). The script's float model of exactly this matches the C
        floor to within 1 µm on every interior row (§07 part 6);
      · a short stride at its own limit uses LESS energy than a long one
        (E ∝ T²τ at fixed T): 41 % of the budget at 8 mm, 93 % on the
        LEAP. The supercap is not what makes short strides poor turners;
        the motor's torque is. B55 should measure torque first.
      · R21's numbers (3.93°, 11.56°, option (a) "3.93° per stride")
        are correct. Only the cause given was wrong.

--------------------------------------------------------------------------------
04 // ONE CLOCK (F188, D113)
--------------------------------------------------------------------------------

  R21 F182 found three clocks for one flight. For the v.2 swing the one
  that matters is the planner's: cubiq_stride_swing() says a 20 mm stride
  flies 84,000 µs (R10), while the FSM that fires it uses 83,257 µs. The
  planner then expects 10.002° of turn where the wheel can give 9.826°.

  FIRST ATTEMPT (rejected by the script). Set flight_us to the FSM's
  83,257 µs at 20 mm and keep the R20 scaling (flight × √(length/20 mm)).
  Part 1 found 2,078 lengths where it differs from the FSM by 1 µs, and
  281 where that changes the turn limit by 1 mdeg. That would make the
  floor up to one length step too short at those points: a planned turn
  1 mdeg beyond what flies. Two rounded square roots, two clocks.

  THE FIX. cubiq_stride_cfg gains `fsm_clock` (it fits in existing
  padding: the struct stays 48 B, and every caller already builds the
  struct through a constructor, which R22 checked; F180's lesson). When
  set, cubiq_stride_flight_us() returns cubiq_fsm_stride_flight_us(length):
  the very function the FSM uses. cubiq_stride_swing_fsm() sets it. Part
  1: 0 mismatches in flight and in turn limit, every length 1 µm-20 mm.
  cubiq_stride_swing() and cubiq_stride_leap() are unchanged (fsm_clock
  0). The LEAP config already matched the FSM (R21 part 1).

  T_FLIGHT_LEAP_US (117,743 µs, 0.93 % short of physics) stays, as R21
  D113 proposed: short is the safe side for fall detection and the wheel
  window, until B32 measures a real flight.

--------------------------------------------------------------------------------
05 // THE R20 GRID ON ONE CLOCK (F189)
--------------------------------------------------------------------------------

  The R20 closed-loop traverse (200 mm goal, 20 mm swing, ToF σ 5 mm,
  slip 1.044°, ±10 % stride, position blend 0.3, prediction, pivot, tuned
  heading gain, gate ≤ 12°), 20,000 traverses per cell, three modes:
    0  R20 as published: the world turns what the planner expected.
    1  the R20 config on the flight the FSM really flies: the yaw region
       clips each turn to that flight's limit (R21 F182) and books the
       turn it made (R17 F150).
    2  one clock (cubiq_stride_swing_fsm), world as in mode 1.

    σ   finish shove | mode 0 (R20)        | mode 1 (real flight)          | mode 2 (one clock)
                     | p98 path pivots mJ  | p98 path pivots clipped mJ    | p98 path ≥15 pivots mJ
    1°  0      0     | 7.54  1.087  913.5  | 7.54  1.088  0.093   933.7    | 7.45  0  1.170   921.9
    1°  0      1     | 7.33  3.448 1650.4  | 7.33  3.451  0.100  1672.8    | 7.25  0  3.537  1661.2
    1°  1      0     | 7.54  1.577 1002.8  | 7.54  1.573  0.105  1023.4    | 7.48  0  1.638  1007.9
    1°  1      1     | 7.34  3.932 1742.2  | 7.31  3.927  0.113  1762.6    | 7.34  0  4.022  1748.7
    2°  0      0     | 7.86  1.087  916.3  | 7.86  1.087  0.091   936.5    | 7.88  0  1.177   925.7
    2°  0      1     | 7.83  3.456 1651.4  | 7.83  3.456  0.100  1671.1    | 7.71  0  3.546  1660.6
    2°  1      0     | 7.83  1.549 1002.0  | 7.81  1.547  0.105  1022.4    | 7.85  0  1.637  1013.7
    2°  1      1     | 7.70  3.902 1736.4  | 7.69  3.912  0.111  1759.8    | 7.68  0  4.016  1748.4
    3°  0      0     | 8.51  1.090  920.1  | 8.50  1.093  0.093   939.5    | 8.34  0  1.176   929.7
    3°  0      1     | 8.54  3.464 1660.0  | 8.53  3.456  0.101  1679.5    | 8.59  4  3.547  1666.1
    3°  1      0     | 8.44  1.556 1008.8  | 8.44  1.554  0.104  1028.8    | 8.35  0  1.632  1011.7
    3°  1      1     | 8.47  3.916 1741.3  | 8.50  3.904  0.112  1759.4    | 8.42  2  3.985  1747.2
    (p98 path = worst cross-track, mm; pivots, clipped turns and wheel
    energy per traverse. All 720,000 traverses arrive. Mode 0 has 0 paths
    ≥ 15 mm in every cell, mode 1 likewise.)

  · Mode 0 equals the R20 driver to the last printed digit in all 12
    cells, so the copied loop is the R20 loop.
  · Mode 1 is what the R20 config would really do on the R21 FSM: about
    one stride in ten per traverse (0.09-0.11) asks for a turn the
    flight cannot make and loses 8-9 mdeg of it. Path and arrival barely
    move, because the next look corrects it, but each traverse spends
    18-23 mJ more wheel energy than R20 reported (the same turns on a
    shorter flight).
  · Mode 2 (one clock) clips nothing. It pivots 3.4 % more (2.504 →
    2.590 per traverse, mean over the grid), as R21 predicted, and uses
    9-17 mJ less energy than mode 1. Paths are within ±0.17 mm.
  · The cost: at σ 3° with a shove, 4 and 2 of 20,000 traverses pass
    15 mm in mode 2, against 0 in modes 0 and 1. R18 F159 / D95 already
    restrict v.2 walking to σ ≤ 2°, where mode 2 has 0 in every cell, so
    this does not change the gate. It is recorded, not hidden: the R20
    config's slightly larger planned turn was doing a little real work
    at σ 3°, even though the wheel could not deliver all of it.

--------------------------------------------------------------------------------
06 // THE FUZZ (W1-W9)
--------------------------------------------------------------------------------

  1,000,000 random gestures, all started through cubiq_fsm_start_walk:
  70 % LEAPs, the rest SETTLE to JUMP; stride 0-46 mm; floor 0-46 mm
  (20 % zero); v.0 and v.1, on and off the pad. Inputs change at random
  times (fall, lift, pad loss, stillness, runway 0-320 mm, airborne,
  tilt, sleeve, true flight time), then a benign tail of at least 5 s.
  Checked on every state entry:
    W1 FIRE only at the cam level of the stride being fired
    W2 FIRE only with that stride's runway free
    W3 FLIGHT's nominal = the stride's clock
    W4 cam within [0, full], LOCK/ARMED exactly at the stride's level
    W5 a walk stride never grows (40 mm counted as 40, not 0)
    W6 a walk stride is never below its floor
    W7 no illegal edge, no ARM or LOCK after a fall
    W8 at rest with cam 0 after the tail
    W9 the floor is set once, at start, to clamp(floor, 8 mm, stride),
       and never changes
    gcc and clang: 1,000,000 runs, 131,150 fired, 760,416 walks (415,301
    with a floor above 8 mm), 1,721 shortened; 0 violations; identical
    counts. Mutant M21 (floor ignored) gives 3,678 W6 violations in
    200,000 runs.

  A NOTE ON THE FIRST FUZZ RUN
    The first gcc and clang runs disagreed on the counts (130,688 vs
    131,150 fired), with 0 violations on both. The harness had written
    plan_of(g, rint(0,1), rint(0,1)): C leaves the order of argument
    evaluation unspecified, and gcc and clang draw the two random numbers
    in opposite orders. A test bug, not a firmware bug; the draws are now
    sequenced and the two compilers agree to the count.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r22-walk-floor.py
  0. BUILD + SCENARIOS  gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                        -Werror. w1-w10 identical across compilers and as
                        specified (w1 40 → 15 mm; w2 walk 40 = LEAP; w3
                        floor 9° → HOP; w4 4° → 12 mm; w5 fit = floor →
                        19 mm; w6 floor > stride → HOP; w7 floor 0 = R21;
                        w8 LEAP-cap floor 20.15 mm → HOP; w9 JUMP and
                        w10 HOP ignore the walk). PASS.
  1. CLOCK              swing on the FSM clock vs FSM: 0 flight and 0 limit
                        mismatches, 1 µm-20 mm. R21 F182 numbers
                        (10,002 / 9,826 mdeg) reproduced. PASS.
  2. FLOOR              0 limit decreases over 12,001 / 12,001 / 32,001
                        lengths; binary = linear at 4,572 turns × 3. PASS.
  3. FUZZ               1,000,000 × gcc and clang, W1-W9 all 0, same
                        counts. PASS.
  4. DIFFERENTIAL       R12, R13, R14, R16, R17, R18, R19, R20 and R21
                        drivers, 27 commands (including the R21 diff hash and
                        fuzz over 1,000,000 runs each), built on the R21
                        and the R22 trees: identical output. PASS.
  5. D113 GRID          36 cells × 20,000, all arrive; mode 0 = R20 driver
                        in all 12 cells; mode 2 clips 0. PASS.
  6. INDEPENDENT MODEL  budget torque 9.32 / 7.41 / 7.11 / 6.23 mN·m > cap
                        6.00 on every flight; floor = 20 mm × ψ / 9.826°
                        within 1.0 µm of C. PASS.
  7. MUTATIONS          M20 (40 mm walk stride fixed), M21 (floor ignored),
                        M22 (old clock): 3 of 3 caught.
  8. SANITIZERS         gcc ASan + UBSan on scenarios, clock, floor,
                        100,000 fuzz and 500 traverses: identical, clean.
  9. REGRESSION         R21 script, unmodified, in a worktree at 080bf8c,
                        and through it R20 → R13: PASS. Every firmware
                        file but cubiq_fsm.[ch] and cubiq_stride.[ch], and
                        src/, unchanged since R21: yes.
  RESULT: PASS.

  A NOTE ON THE FIRST FULL RUN
    It failed one check: M22 (the old clock) was MISSED. The clock mode
    only failed on a difference above 1 µs, and the old clock is wrong
    by exactly 1 µs. That is the error §04 is about, so the check was
    too loose for its own finding. Any mismatch now fails; M22 is
    caught. Parts 0-6 printed identical output before and after.

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R21 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r22-walk-floor.py`. It
                runs the R21 chain in a worktree, so old scripts stay
                untouched.
  B55  REVISED  Wheel bench: measure the stall torque and torque
                constant FIRST, before the supercap budget (F190: the
                6 mN·m cap, not the 466 mJ budget, sets every turn limit
                in v.2). PASS unchanged.
  B62  REVISED  Stride by cam level: the "partial decock from 40 mm"
                throws are now reachable in firmware (F185), through
                cubiq_fsm_start_walk. Add 50 throws 40 → 15 mm.
  B64  NEW      Counter walk (Use Case 22). On MULE-2, a 450 mm deep
                laminate counter with a 160 × 160 mm obstacle block
                (the till) 60 mm from the front edge. 100 walks from the
                pad round the block to a goal 280 mm away, in both
                directions, at σ 1° and 2°. PASS: 0 contacts with the
                block, 0 strides fired below their floor (telemetry),
                every arrival inside the R20 finish (±11 mm p98).
  B64 shares MULE-2 with B55 and B58-B63. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R22 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so (§07 part 4): the R21 driver
                  hashes the same over 1,000,000 runs on both trees, and
                  every earlier driver prints the same. +221 B FSM text,
                  +8 B RAM.
  v.1 LONG JUMP   Neutral. A JUMP ignores the walk (w9). F98 untouched.
                  F190 helps later: a long JUMP flight has a lot of
                  torque-limited turn and little energy-limited turn,
                  so B55's torque number is also the v.1 number.
  v.2 SWINGS      Directly. Every prerequisite R21 listed for the WALK
                  driver is now in firmware: stride in the FSM (R21),
                  walk start + floor (F186/F187), one clock (F188), and a
                  40 mm stride that does not stall (F185). R23 can write
                  the driver itself.
  v.3 LEVITATION  Neutral. The principle carries: a step that cannot
                  carry its correction is not taken. A hovering cube will
                  have its own torque limit, and the same floor logic.
  PLATFORM        No contract change. No server or app change.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 22 — THE BOOKSHOP COUNTER
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 58. Owns and runs a small
  second-hand bookshop on a market-town high street, alone most
  weekdays. Joined LOT® after a winter of reading notifications on a
  phone behind the counter while customers waited: the evening
  reflection and the Memory question are the two LOT® moments in the
  day. A v.2 cube's home pad sits at the back-left of the counter, by
  the wall socket. The counter is 1,200 mm long and 450 mm deep, oak,
  with the till and card reader in the middle, 60 mm in from the
  customer side. The operator stands at the right-hand end, where the
  stock ledger and the pricing pencil live.
  A design hypothesis, not a product claim: for someone who must look
  up at every customer, a signal that crosses the counter to their hand
  in a quiet moment is better than a phone face-up beside the till.

  THE COUNTER HAS A CORNER IN IT
    The walk from the pad to the ledger is 280 mm, and it cannot be
    straight: the till blocks the direct line. The platform plans two
    legs (D99 corridor): along the back of the counter, then a bend of
    about 9° toward the ledger just past the till, where the front edge
    is close. Two moments decide whether the walk looks deliberate.
    · THE BEND (F187). The stride that should carry the 9° bend lands
      where only 97 mm of counter is ahead (in this frame, the free
      distance is measured along the heading, toward the customer side).
      Under R21, F179 shortens it to 12 mm, which carries 5.9°. The cube
      lands 3.1° short of the bend, and on the next stride it is heading
      toward the till's corner. Whether the R19 corridor rule then stops
      it (D103 stop line 25 mm), beside the till and in front of a
      customer, depends on the geometry; R22 has not simulated this
      counter (EST; R23 scripts it, §12). Under R22 the floor for 9° is 18.3 mm,
      so the FSM does not shorten: it pivots. The HOP turns the full 9°
      in place, and the next stride goes straight to the ledger.
    · THE STRAIGHT (F185). Along the back of the counter the cube walks
      on 40 mm strides (σ about 1.5° on oak, R20 F170 / D107). One look
      after a customer slides a book across, the ToF sees the book's
      spine 100 mm ahead. Under R21 a 40 mm stride cannot be shortened, so
      it HOPs in place: a thump on hollow oak, in front of the customer,
      and no progress. Under R22 it becomes a 15 mm stride, lands short
      of the book, and the next look plans round it, or waits.
    Both are cases where doing less is right. R22's point is that the
    cube must know WHICH less: a shorter step when the step is about
    distance, a pivot when the step is about direction.

  AN AFTERNOON
    · 15:10. The Memory question is ready. The shop has a customer
      browsing poetry, two metres away. The cube waits (D86: the
      platform sees the card reader idle and the operator's ledger
      session open, so it knows the operator is at the right-hand end).
    · 15:14. The customer leaves. The cube walks: four 40 mm strides
      along the back, a pivot by the till, then two 20 mm strides and a
      re-spaced finish to the ledger. It NUDGEs once by the pencil.
      Eight landings on oak, each soft (R11 landing), each about a
      second apart (arming).
    · If a customer is at the counter when the walk would start, the
      cube NUDGEs on its pad instead, which the operator feels through
      the counter, not the customer. The walk can wait; the question
      will still be there.
    · 17:30. The evening reflection. The shop is closed. The cube walks
      to the same spot and stays there overnight; the platform plans
      the return walk for the morning, before opening.

  What Use Case 22 proves that 01-21 did not:
    · A walk that turns near an edge needs a floor. Shortening alone
      turns a direction problem into a corridor stop.
    · The stride length the walk prefers (40 mm on a good surface)
      must be as shortenable as any other. A walk is not a LEAP, even
      when it is 40 mm long.
    · In a shop, where the cube stops is public. A stall next to the
      till is a malfunction seen by a stranger. A pivot is a decision.

  Consumer market: owner-operators of small shops, studios and
  workshops (bookshops, galleries, repair counters, florists, bakeries,
  barbers' front desks) who work alone behind a counter and cannot look
  at a phone while serving. The counters are long, narrow, cluttered and
  hollow, and have fixed obstacles (till, card reader, scales) that the
  walk must bend round. The design duties this segment adds:
    · obstacle-aware two-leg plans (D99's corridor with a bend), which
      the platform owns, not the cube;
    · a "customer present" input (card reader activity, door chime) as a
      reason to NUDGE in place rather than walk (D120);
    · the shop's own hours as quiet hours, which the platform already
      supports.
  No layout change in R22.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R22) to master, or
       point the routine at a single long-lived branch. (Twentieth time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B64 share MULE-2.
  D118 (firmware) Adopt FSM v0.7: cubiq_fsm_start_walk() with a 40 mm
       stride that stays shortenable (F185) and a turn floor (F187).
       cubiq_fsm_start() and cubiq_fsm_start_stride() unchanged (F186).
       Closes R21 D114 with option (b).
  D119 (firmware, v.2) Adopt one clock: cubiq_stride_swing_fsm() (F188)
       as the v.2 swing config. Keep cubiq_stride_swing() only for the
       R20 record. Closes R21 D113.
  D120 (platform, v.2) "Customer present" (or more generally "someone
       else at the surface") as a presence input that turns a walk into
       an in-place NUDGE. Sources: card-reader activity, door chime,
       operator setting. Not built; recorded for the WALK driver's
       inputs.
  D121 (bench order) B55 measures stall torque and torque constant first
       (F190).
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R23) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board. B55 (torque first) and B58-B64 when a MULE-2 top cap
    exists.
  · If not:
      – The WALK driver in cubiq_loop, now with nothing missing beneath
        it: per look, cubiq_stride_plan on the one clock; heading target;
        D101; floor from the planned turn; cubiq_fsm_start_walk; read
        back the shortened length (and a floored pivot) into the
        position estimate. Re-run the R20 grid through the full C loop
        with the R17 fuzz invariants, R21 K1-K8 and R22 W1-W9.
      – Use Case 22 as a scripted scenario: a two-leg walk with a
        runway profile (the till), R21 vs R22 FSM.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 23, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R22
================================================================================
