================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R19
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R19
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-09
VERSION:  0.19 — THE WALK THAT LOOKS AHEAD
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R18.md (2026-11-10 … 2026-12-08)
================================================================================

R19 is the nineteenth development cycle of the v.0 actuated haptic
notification device: the desk object that NUDGEs, HOPs and LEAPs today,
and is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) and D64 (which class earns a JUMP) are still open, so
R19 follows R18 §11's "if not" list. Its first two items were the v.2
traverse planner in C, and the fix-noise → gain and gate table, so that
D94 and D96 become one setting. R19 does both, and runs R10's 200 mm
traverse through them with the heading estimator on, with and without a
shove partway along. There are eight results.

  1. THE TURN AIMS THE NEXT HOP, NOT THIS ONE (F162, CORRECTION to R10).
     The wheel turns the cube only in flight. A hop launches on the
     heading it had at lift-off, so the turn made during hop k aims hop
     k+1. R04-R10 modelled the aim as acting on the same hop. With the lag
     modelled, R10's traverse goes from p98 8.93 mm to 10.98 mm, and 5 of
     20,000 runs pass 15 mm. Predicting where this hop lands, and aiming
     the next one from there, brings it back to 9.51 mm and 0 runs.
  2. A CORRIDOR CHECK ON ONE LOOK STOPS 1 TRAVERSE IN 10 (F163). With a
     ToF position σ of 5 mm (R10, EST), a planner that stops at
     |y| > 15 mm on a single look stops 1,961 of 20,000 traverses that
     never actually left the corridor. The planner's stop line moves to
     25 mm. The 15 mm gate stays, judged on the measured path (B60). The
     edge ladder (R01 §03) stays the hard safety gate.
  3. THE AIM LAW WAS CHASING POSITION NOISE (F167). 0.8 × 5 mm over a
     20 mm hop asks for about 11°, more than one flight can turn. The
     wheel ran near its limit on most flights: about 1.9 J per 200 mm
     traverse. Blending each look into a dead-reckoned position (gain
     0.3) halves that to 0.94-1.05 J, and improves the p98 path from
     10.0-10.7 mm to 8.5-9.4 mm. It is R18's lesson again, now for
     position: average the look, don't obey it.
  4. AN UNSEEN SHOVE MID-TRAVERSE BREAKS THE GATE 6 TIMES IN 10, AND
     R18's PATIENT RE-AIM MAKES IT WORSE (F164). A 15-40° slide before
     flight 2-7: 61 % of traverses pass 15 mm with any estimator. With
     D87's 3°-per-flight re-aim it is 93 %. Patience is right for a cube
     at rest. It is wrong for a cube walking toward an edge.
  5. THE PIVOT (F164). If the turn needed is more than one flight can
     make, or this hop is predicted to leave the corridor, HOP in place
     and turn first. With the pivot, blend, shove gate and no D87 steps
     during a traverse: 20,000 of 20,000 arrive, p98 path 7.6-8.4 mm,
     0-1 runs ≥ 15 mm, at the cost of 3 more flights (13 against 10).
  6. THE TUNE IN C (F165). cubiq_heading_tune(σ) returns the R18 gain and
     gate from one number. It matches R18's Kalman column (0.633, 0.403,
     0.293) and gate rule (6.6°, 10.35°, 14.27°). Through a traverse, the
     tuned 14.3° gate at σ 3° misses some 15° shoves (12 runs ≥ 15 mm);
     capped at 12° it misses none. In a traverse the gate is
     min(tuned, 12°).
  7. NOTHING THAT RUNS TODAY CHANGED (F166). cubiq_loop, the FSM, the
     wheel region, G12, the contract and all app code are byte-identical
     to R18. The planner is a new file. The R18 → R13 regression chain
     passes.
  8. Use Case 19 — THE LONG SILL: a houseplant keeper whose cube lives on
     a deep windowsill between pots, and walks along it toward the end
     where they are sitting. It is the first use case where the cube's
     path is narrow, and where the thing that shoves it is the
     operator's own morning routine.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server, app or contract code was changed.
Inputs marked EST are placeholders until they are measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R18.md   read in full. §02
    (F154 estimator), §03 (Kalman column), §04 (F156/F157 shove gate and
    the 4σ rule), §07 v.2 ("the traverse planner needs a heading that
    does not jump with every noisy fix"), §11 the R19 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R10.md   §04 F82: the reaction
    wheel, "turns only in flight", the 9.9° per 20 mm hop limit, and the
    traverse table this report corrects. scripts/cubiq-r10-mechanics.py
    traverse(): the R05 aim law atan2(−0.8·y, hop), ToF σ 5 mm, slip
    0.5 mm, range σ 10 %.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md   F147 per-flight
    budget (466 mJ used here), F150 book the achieved turn, D87 re-aim
    steps, "about 4 kJ in a 300 mAh cell".
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-18.
  firmware/cubiq/*.c, *.h (R11-R18). scripts/cubiq-r18-heading.py was
    run before any change: PASS, 3 min 17 s.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-xfg3ew` (R01 → R18). This
  run started from `master` (R01 only) and fast-forwarded onto it, so
  this branch holds R01 → R19 in order. Use-case headings were collected
  from every CUBIQ document on every remote branch. None is set on a
  windowsill among plants. Two mention a windowsill in passing (a cube
  left on a studio sill during a trip; a "LOT® Station" on a sill), and
  neither uses it as the cube's working surface.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R19 is the first
                                          cycle where the cube's space is
                                          a path, not a spot.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §01 PRESENCE. A presence that
                                          walks toward you should arrive,
                                          not wander and stop.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". A traverse report adds
                                          flights and pivots (D105).
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in." R19's version:
                                          know where you will be before
                                          you decide where to go.

PROCESS NOTE — CONTINUITY, S-2 (seventeenth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so nothing
  is spent, no server code is changed, and no product decision is
  assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R19
--------------------------------------------------------------------------------

  F161 Traverse planner in C (cubiq_trav_plan): pure, integer, CORDIC.   §02
  F162 The lag: a turn in flight aims the next hop. Prediction.         §03
       CORRECTION to R10 F82's traverse table (and R04/R05/R07).
  F163 Corridor stop on one look false-stops 9.8 %. Stop line 25 mm.     §03
  F164 Shove in a traverse: pivot rule; D87 steps off while walking.     §04
  F165 cubiq_heading_tune(σ) → gain + gate. Gate capped at 12° walking. §05
  F166 cubiq_loop and every R18 file unchanged; regression chain PASS.  §06
  F167 Position estimate: dead reckoning + blended look (gain 0.3).     §03
  F168 Use Case 19 — THE LONG SILL.                                     §09

  FILES  NEW firmware/cubiq/cubiq_nav.h, cubiq_nav.c (planner, position
         estimate, tune, integer sin/cos/atan2; 2,217 B text x86-64 -Os,
         no state of its own). NEW firmware/cubiq/cubiq_r19_test.c
         (scenarios, unit, closed-loop traverse). NEW
         scripts/cubiq-r19-traverse.py. Unchanged: cubiq_loop, cubiq_fsm,
         cubiq_yaw, cubiq_g12, the contract, decide(), and all server and
         app code.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r19-traverse.py
  (gcc, clang, Node 22, Python 3.11+; about 15 s for R19, plus about
  3 min 20 s for the R18 → R13 regression chain; deterministic.)

--------------------------------------------------------------------------------
02 // THE PLANNER (F161)
--------------------------------------------------------------------------------

  WHAT IT IS
    cubiq_trav_plan(cfg, x, y, heading) → {act, target, turn, predicted
    landing}. One call per look. It owns no state and commands nothing.
    The v.2 traverse driver (R20) turns its answer into
    cubiq_loop_heading_target() plus a swing-hop or an in-place HOP.
    Frame: the track runs from the start along +x to the goal; y is
    cross-track; headings are relative to the track.

  THE RULES, IN ORDER
      1  |y| > corridor (25 mm)              STOP_CORRIDOR (platform re-plans)
      2  heading UNKNOWN (lifted, G7)         STOP_HEADING (no travel blind)
      3  goal − x < hop / 2                   ARRIVED
      4  predict this hop's landing           (x, y) + hop·(cos h, sin h)  F162
      5  aim the next hop                     atan2(−0.8·y_pred, hop),
                                              clipped to ±9.9° (R05 law,
                                              R10 clip)
      6  turn needed > one swing-hop flight   PIVOT: HOP in place, turn
         (10.0°), or |y_pred| > corridor       toward the aim computed from
                                              where the cube IS     F164
      7  otherwise                            SWING: hop forward, turn in
                                              its flight toward the aim
    Flight limits come from the R16 wheel model, unchanged:
    swing-hop (84 ms) 10.002°, HOP in place (90.3 ms) 11.560°. At R17's
    466 mJ budget the energy limit is the same.

  INTEGER TRIGONOMETRY
    27-step CORDIC in microdegrees. Over 1,000,000 random cases: sin/cos
    error ≤ 1.1e-7, atan2 error ≤ 0.505 mdeg, across all four quadrants
    and magnitudes up to 2·10⁹.

  SCENARIOS (cubiq_r19_test scen; gcc and clang identical)
      t1  on track, facing goal        swing, target 0
      t2  5 mm left                    swing, target −9.900° (clipped)
      t3  heading +5°                  swing, predicted y +1.743 mm,
                                       target −3.987°, turn −8.987°
      t4  same, no prediction          swing, target 0, turn −5.000°
      t5  shoved to +30°               pivot, turn −34.574°
      t6  facing backwards (179°)      pivot
      t7  9 mm short of the goal       arrived
      t8  y −15.5 mm, corridor 15      stop_corridor
      t9  heading unknown              stop_heading
      t10 y 13 mm, heading +9°         pivot (the hop would leave the
                                       corridor)
      t11 hop length 0                 stop_config

  UNIT CHECK (1,000,000 random positions, headings, configs)
      P1 corridor checked first · P2 no travel without a heading ·
      P3 target within ±clip · P4 turn = wrap(target − heading) ·
      P5 no hop once arrived · P6 with pivot on, a swing never needs more
      than one flight's turn and never lands outside the corridor.
      0 failures.

--------------------------------------------------------------------------------
03 // THE LAG AND THE LOOK (F162, F163, F167)
--------------------------------------------------------------------------------

  THE MODEL
    R10's traverse, unchanged in everything R10 measured: 20 mm
    swing-hops to a goal 200 mm away, hop length σ 10 %, landing position
    slip 0.5 mm, ToF position σ 5 mm (all EST). Added from R16-R18:
    heading changes only by turns made in flight, × (1 ± 3 %), plus
    landing yaw slip 1.044° per flight; the heading estimate is the R18
    C function itself (cubiq_loop_heading_fix), with turns booked as in
    F150. 20,000 traverses per row, deterministic.
    "p98 path" is the 98th percentile of the largest |y| over each
    traverse; ≥ 15 mm counts traverses whose real path passed the gate.

    configuration                               arrived stopped  p98 end p98 path ≥15mm flights   J/trav
    R10 replica (aim acts on this hop), stop 15  18,039  1,961    7.47    8.95      0   10/11     —
    R10 replica, stop 25                         19,997      3    7.00    8.93      0   10/11     —
    lag, no prediction, heading exact            19,992      8    9.16   10.98      5   10/11   1.65
    lag, prediction (F162), heading exact        19,997      3    7.76    9.51      0   10/11   1.91
    σ 1°  R17 estimator, prediction              19,997      3    7.96    9.72      1   10/11   1.92
    σ 1°  R18 blend 0.4 + gate 12°               19,997      3    8.20    9.99      2   10/11   1.91
    σ 1°  + position blend 0.3 (F167)            20,000      0    5.77    8.50      0   10/11   0.94
    σ 1°  + pivot (R19 proposal)                 20,000      0    5.51    7.73      0   11/14   0.87
    σ 2°  R17 estimator, prediction              19,996      4    8.40   10.36      3   10/11   1.94
    σ 2°  R18 blend 0.4 + gate 12°               19,993      7    8.41   10.22      2   10/11   1.91
    σ 2°  + position blend 0.3 (F167)            20,000      0    6.22    8.83      0   10/11   0.99
    σ 2°  + pivot (R19 proposal)                 20,000      0    5.88    7.95      0   11/14   0.92
    σ 3°  R17 estimator, no prediction           19,977     23   10.30   12.48     64   10/11   1.70
    σ 3°  R17 estimator, prediction              19,987     13    9.23   11.38     21   10/11   1.98
    σ 3°  R18 blend 0.4 + gate 12°               19,989     11    8.85   10.66      8   10/11   1.91
    σ 3°  + position blend 0.3 (F167)            20,000      0    6.97    9.43      0   10/11   1.05
    σ 3°  + pivot (R19 proposal)                 20,000      0    6.42    8.36      0   11/14   0.98
    (flights: p50/p98. "stop 25" for every row after the first. Position
    blend 0.5 and 0.2 are in the script output: 0.5 saves a quarter of
    the energy, 0.2 two thirds but loosens the path again at σ ≥ 2°.)

  F162 — THE LAG (CORRECTION to R10 F82, R07 F44, R05 F23, R04 F20)
    · R10's model sets the hop's heading to the aim, plus noise, on the
      same hop the aim was computed for. The replica above reproduces
      R10's 8.9 mm, so the model was read correctly. The physics does not
      allow it: the wheel can only turn the cube in the air, after the
      launch direction is fixed.
    · With the lag, the same aim law reaches 10.98 mm and 5 runs in
      20,000 pass the gate, with a perfect heading estimate.
    · Prediction costs one sin/cos per look. It brings the path back to
      9.51 mm (0 runs). It helps at every σ tested.
    · R10's conclusion still holds: a reaction wheel can hold a 200 mm
      traverse inside 15 mm. Its number was optimistic by about 0.6 mm
      before R19's changes, and is beaten by 0.6-1.2 mm after them.

  F163 — THE STOP LINE
    · Even in R10's own model, a planner that stops at |y_look| > 15 mm
      stops 9.8 % of traverses. The cube was never out of the corridor.
      The look was off by 2-3σ once in about ten hops.
    · The planner's corridor is a re-plan boundary, not the safety gate.
      Set at 25 mm (15 mm + 2σ of the look), false stops fall to 3 in
      20,000 without a position blend and to 0 with one.
    · The 15 mm gate remains the v.2 acceptance criterion on the measured
      path (B60). Falling off the table is prevented by the R01 §03 edge
      ladder, which is independent of the planner and unchanged.

  F167 — THE POSITION BLEND
    · The R05 aim law converts 5 mm of look noise into 0.8 × 5/20 ≈ 11°
      of aim. The clip is 9.9°. So on most flights the wheel was asked
      for close to its limit by noise alone: about 1.9 J per traverse.
    · cubiq_trav_est keeps one position estimate (16 B). Each swing-hop
      adds the nominal hop along the heading estimate; each look pulls it
      part of the way, like the R18 heading blend.
    · At gain 0.3 the wheel energy halves (0.94-1.05 J), and the p98 path
      improves by 1.2-1.5 mm at every σ. 1 J is 0.025 % of R17's ~4 kJ
      cell. The mean turn, about 90 mJ per flight, is inside R17's 466 mJ
      per-flight window. The energy matters for the reasons R18 gave: wear
      and sound, not the cell.
    · The gain is EST until B61 measures the look's σ. With the look's σ
      and the hop's scatter measured, this is a two-state Kalman filter.
      R19 does not need one to meet the gate.

--------------------------------------------------------------------------------
04 // THE SHOVE IN A TRAVERSE (F164)
--------------------------------------------------------------------------------

  THE CASE
    R18 dealt with a cube slid round while it sat still. A walking cube
    can be slid too: a hand putting a cup down, a pot pushed along a sill.
    Here a 15-40° slide (either sign) happens before a random flight 2-7,
    with no lift, so G7 sees nothing.

    configuration (position blend 0.3, stop 25)       arrived stopped  p98 path ≥15mm flights   J/trav
    σ 1°  R17 estimator, no pivot                     14,614  5,386    32.17  12,254   10/11   1.61
    σ 1°  blend + gate, D87 3° steps, no pivot         5,160 14,840    36.97  18,580    9/11   0.62
    σ 1°  blend + gate, no steps, no pivot            14,716  5,284    32.12  12,235   10/11   1.55
    σ 1°  blend, no gate, pivot                       20,000      0    10.82       4   13/16   1.42
    σ 1°  R17 estimator, pivot                        20,000      0     7.36       0   14/18   1.76
    σ 1°  blend + gate, no steps, pivot (R19)         20,000      0     7.64       0   13/16   1.62
    σ 2°  R17 estimator, no pivot                     14,620  5,380    32.57  12,317   10/11   1.72
    σ 2°  blend + gate, D87 3° steps, no pivot         5,060 14,940    37.22  18,508    9/11   0.63
    σ 2°  blend, no gate, pivot                       20,000      0    11.18      13   13/17   1.46
    σ 2°  R17 estimator, pivot                        20,000      0     7.61       0   15/20   2.05
    σ 2°  blend + gate, no steps, pivot (R19)         20,000      0     7.93       0   13/17   1.66
    σ 3°  R17 estimator, no pivot                     14,529  5,471    32.98  12,048   10/11   1.83
    σ 3°  blend + gate, D87 3° steps, no pivot         5,155 14,845    37.17  18,343    9/11   0.66
    σ 3°  blend, no gate, pivot                       19,999      1    11.60      31   13/17   1.52
    σ 3°  R17 estimator, pivot                        20,000      0     8.18       0   16/23   2.45
    σ 3°  blend + gate, no steps, pivot (R19)         20,000      0     8.38       1   14/17   1.71

  WHAT THE TABLE SAYS
    · Without a pivot, no estimator helps. A 30° heading on 20 mm hops
      moves the cube 10 mm sideways per hop, and one flight can only turn
      10°. Six traverses in ten pass the gate; a quarter stop at the
      corridor line.
    · D87's 3°-per-flight re-aim (R17, R18) makes it worse: 93 % pass the
      gate. D87 was designed for a cube at rest, where the only cost of
      patience is time. Walking, every patient flight carries the cube
      further off its path. D87 must be off during a traverse (D101).
    · The pivot fixes it. A pivot is an in-place HOP, the most common v.0
      gesture, with an 11.56° turn. Two or three pivots turn the cube back
      onto its path before it travels again.
    · The gate still matters with the pivot. Without it, the blend takes
      0.4 of the shove, the estimate stays 60 % of the shove wrong while
      the cube walks on it, and 4-31 runs pass 15 mm.
    · The R17 estimator with a pivot is as accurate, but it pivots on
      fix noise as well as on shoves: 3.9-6.8 pivots per traverse, up to
      23 flights, up to 2.45 J. The R18 estimator pivots 3.3-3.7 times.
    · Without a shove, the R19 configuration pivots about once per
      traverse, from noise. That costs one flight at p50 (11 against 10),
      three at p98, and buys 0.8-1.1 mm of p98 path.

--------------------------------------------------------------------------------
05 // ONE SETTING (F165)
--------------------------------------------------------------------------------

  cubiq_heading_tune(σ, slip) → gain, gate. Integer only. The prior
  variance solves P² − qP − qr = 0 (q = slip², r = σ²), gain = P/(P + r),
  gate = 4·√(P + r). Slip 1.044° (R10, EST).

      fix σ    0      0.25°   0.5°    1°      1.5°    2°      3°      5°
      gain     1.000  0.948   0.839   0.633   0.495   0.403   0.293   0.188
      gate     4.18°  4.40°   4.98°   6.60°   8.44°   10.35°  14.27°  22.20°
    R18 §03 Kalman column: 0.84, 0.63, 0.40, 0.29. R18 §04 gates: 6.6°,
    10.3°, 14.3°. All match. Against the double formula over σ 0-30°:
    gain within 5.2e-7, gate within 4 mdeg.

  THROUGH THE TRAVERSE (pivot on, position blend 0.3)
      σ    tuned gain / gate    no shove: p98 path, ≥15   shove: p98 path, ≥15   shove, gate ≤ 12°
      1°   0.63 / 6.6°          7.62 mm, 0                 7.40 mm, 0              7.40 mm, 0
      2°   0.40 / 10.4°         7.97 mm, 0                 7.90 mm, 0              7.90 mm, 0
      3°   0.29 / 14.3°         8.42 mm, 0                 9.14 mm, 12             8.61 mm, 0
    · At rest, a missed small shove only costs heading. Walking, it costs
      path. At σ 3° the 4σ gate (14.3°) blends some 15° shoves, and 12
      runs pass the gate. Capping it at 12° while walking fixes this.
      False fires cost little (R18 F157): the fix is taken whole.
    · So D94 and D96 become one number, the measured σ (D99), plus one
      rule for walking: gate = min(tuned, 12°) (D101).

--------------------------------------------------------------------------------
06 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r19-traverse.py
  0. BUILD + SCENARIOS gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                      -Werror. t1-t11 identical across compilers; every
                      expectation met; tune table = double formula and
                      R18's column. PASS.
  1. UNIT             1,000,000 cases: P1-P6 0 failures; trig within
                      bounds. PASS.
  2. LAG AND LOOK     22 rows × 20,000 traverses. Replica within R10's
                      8.9 mm; prediction helps at every σ; position blend
                      0.3 at least 40 % less energy and no worse path; the
                      R19 configuration: 20,000 / 20,000 arrive, 0 ≥ 15 mm,
                      p98 < 10 mm at σ 1-3°. PASS.
  3. SHOVE            18 rows. Without a pivot > 50 % pass 15 mm; D87
                      steps worse; R19 configuration ≤ 2 ≥ 15 mm, p98
                      < 9 mm; the gate matters; the R17 estimator costs
                      flights. PASS.
  4. TUNE             9 rows; tuned without a shove 0 ≥ 15 mm; gate
                      ≤ 12° under shove ≤ 2. PASS.
  5. PYTHON MODEL     A closed loop written from §02-§04, not from the C,
                      with its own random numbers (5,000 runs). C against
                      Python at σ 2° (no shove), σ 2° (shove) and σ 3°
                      (shove): p98 path −1.0 %, +0.6 %, +0.7 %; energy
                      −0.6 %, +0.6 %, +0.3 %; flights p50 equal. PASS.
  6. MUTATIONS        M12 prediction sign flipped (t3 target +3.987°):
                      caught. M13 atan2 quadrant handling removed (unit
                      error 80°): caught. 2 of 2.
  7. SANITIZERS       gcc ASan + UBSan on scenarios, unit 100k and two
                      traverse grids. gcc = clang on a 20,000-run row.
                      PASS.
  8. REGRESSION       cubiq_loop, FSM, yaw, G12, contract, src/shared/
                      cubiq, server, client: git diff against R18
                      (60e123f) empty. cubiq-r18-heading.py 5000 (and
                      through it R17 → R16 → R14 → R13 and the TypeScript
                      checks): PASS.
  RESULT: PASS.

--------------------------------------------------------------------------------
07 // VALIDATION PLAN — DELTAS TO R18 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `python3 -I scripts/cubiq-r19-traverse.py`
                (which runs the R18 script, and through it every earlier
                one).
  B60  NEW      Traverse bench (MULE-2 with the wheel, reference table,
                overhead camera at 0.5 mm/px). 50 traverses of 200 mm on
                each of three surfaces (wood, glass, laminate), running
                cubiq_trav_plan on the MULE. Record the real path. PASS:
                p98 of the largest |y| < 15 mm, 50/50 arrive, 0 edge
                incidents. Repeat 20 times with a 20-30° slide by hand
                before hop 3. PASS: 20/20 arrive inside 15 mm.
                This is R01 §06's v.2 gate, now with a planner to run.
  B61  NEW      The look's position noise. 200 ToF table-edge fits per
                surface at 10 positions, the cube still. Record σ along
                and across the track. That σ sets the position blend
                (D102) and checks the 25 mm stop line (D103: 15 mm + 2σ).
  B60 and B61 share MULE-2 with B55, B58 and B59. No new custom part.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK — DOES R19 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so. Nothing linked into a v.0 build
                  changed (F166). cubiq_nav is not called by cubiq_loop.
  v.1 LONG JUMP   Helped, indirectly. A JUMP is one long hop whose
                  launch heading is fixed at lift-off, as F162 says of
                  every hop. Aiming a JUMP means turning on the flight
                  BEFORE it (a HOP or a pivot), then jumping. The planner's
                  pivot is that step. D64 still keeps JUMP out of
                  decide(); the JUMP turn cap stays 0.
  v.2 SWINGS      Directly. This is the planner the v.2 gate (R01 §06:
                  200 mm, < 15 mm cross-track, three surfaces) will run
                  on. R10's claim that the wheel can meet the gate holds,
                  with the lag modelled, under fix noise to σ 3°, and
                  through a mid-traverse shove.
  v.3 LEVITATION  Helped. A hovering cube's turns act at once (no lift-off
                  to wait for), so F162's lag goes away. Its position look
                  is just as noisy, and nothing holds it in place, so
                  F167's blend matters more. The planner's structure
                  (predict, aim, pivot when one step cannot fix it) does
                  not depend on hops.
  PLATFORM        No contract change. The traverse report (D105) is
                  operator-private, like D90's turn report.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 19 — THE LONG SILL
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 58. A translator who works from home
  in a top-floor flat. The living room has one deep stone windowsill,
  about 1.1 m long and 22 cm deep, crowded with houseplants: a row of
  herbs, two orchids, a trailing pothos. The desk is at the left end of
  the sill, the reading chair at the right. Mornings start with watering:
  pots are lifted, turned to the light, and pushed back. Joined LOT® for
  the daily Memory question and the evening close. Keeps the phone face
  down in a drawer until noon. A v.2 cube lives on its home pad in the
  middle of the sill, between the orchids.
  A design hypothesis, not a product claim: for someone whose morning
  ritual is tending things, a notification that comes to them, slowly,
  along the same path the light takes, fits better than one that rings.

  THE PATH
    The sill is a corridor. In front of the pots there is a strip of
    clear stone about 110 mm deep; the cube is 45 mm wide and keeps the
    R02 20 mm edge margin. Where the orchid leaves crowd in, it has as
    little as ±12 mm of lateral room. When the platform says the operator is at the desk (D86),
    the cube's goal is 200 mm to the left; at the chair, 200 mm to the
    right. It walks there in ten 20 mm swing-hops and waits.

  AS R18 WOULD HAVE SHIPPED IT (R10 traverse model, no planner in code)
    · The model said 8.9 mm at p98. The physics of a wheel that only
      turns in flight says 11 mm. On a sill with 12 mm of room by the
      orchid, that is the difference between passing and brushing a pot.
    · Its corridor check trusts each look. One walk in ten stops halfway
      for no reason, the cube sitting on the open stone between home and
      the operator.
    · During watering, a pot pushed back slides the cube 25° round. With
      no pivot, the next hops carry it sideways 8-10 mm each. The edge
      ladder stops it before the drop, as it must. But it stops: the walk
      ends against the pot or the edge, and the operator has to move it.
      With R18's patient re-aim it happens on 93 % of shoved walks.

  AS R19 PROPOSES (planner, prediction, position blend 0.3, pivot)
    · The Memory question becomes ready at 10:40 while the operator is at
      the desk. The cube NUDGEs on its pad, then walks left. Every hop is
      aimed from where the last one will land, not from where it took
      off. The path holds to 8 mm at p98.
    · At 08:15, during watering, the operator pushes the basil back and
      slides the cube 25° round without noticing. Later, when it starts
      to walk, the first look sees the heading 25° off. That is over the
      shove gate, so the fix is taken whole. The turn needed is more than
      one flight can make, so the cube HOPs in place twice, turning 11.5°
      each time, then walks. Three flights more than usual, about four
      seconds. Nothing touched.
    · It arrives within reach of the desk end, on the clear stone, and
      LEAPs 40 mm toward the keyboard when the session opens. The SETTLE
      at the evening close happens at the chair end, after a walk right.
    · The traverse report (D105) shows a pivot on watering days and none
      on others. That is the morning ritual, seen from the cube. It is
      operator-private.

  What Use Case 19 proves that 01-18 did not:
    · The cube's space can be a path, not a spot. Every earlier case
      moved the cube a few centimetres from home and back. Here it walks
      to one end or the other of a narrow surface, and the corridor is
      the real limit, not the edge.
    · Look ahead. A hop's direction is decided before it leaves the
      table. The walk only stays on its path if each aim accounts for
      where the current hop will land.
    · Patience depends on motion. Turning back slowly after a shove is
      right at rest (Use Case 18) and wrong while walking. The same cube
      needs both, and knows which one it is in.
    · The operator's own care moves the cube. The shove here is not a
      stranger, a pet or a bolt of fabric. It is the operator tending
      their plants. The cube recovers without asking them to notice.

  Consumer market: people whose homes are arranged around plants and
  light. Houseplant keeping is a large, fast-growing hobby, strongest in
  flats where the windowsill is the garden. These are often people who
  already structure their mornings around small care rituals and who
  are deliberate about when they first look at a phone. A cube that
  lives among the pots and walks the sill toward them fits that routine.
  The design duty this segment adds: water. Watering cans drip; saucers
  overflow; sills get wet. The base face must shed water and the
  charging pad must tolerate a splash. The v.2 layout review must state
  an ingress rating (D104). No layout change in R19.

--------------------------------------------------------------------------------
10 // MASS BUDGET AND FIRMWARE RAM
--------------------------------------------------------------------------------

    Mass unchanged: v.0 108.7 g (margin 11.3 g). v.2 116.2 g (margin
    3.8 g).
    RAM: sizeof(cubiq_loop) unchanged at 27,232 B (x86-64 host basis,
    as R14-R18). The traverse driver will add one cubiq_trav_cfg (28 B)
    and one cubiq_trav_est (16 B). cubiq_nav.c is 2,217 B of text at -Os
    on x86-64 (an MCU figure needs the R12 toolchain; EST similar). Per
    look: one sin/cos, one or two atan2, about 60 CORDIC steps.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R19) to master, or
       point the routine at a single long-lived branch. (Seventeenth
       time.)
  D41  FIRST SPEND: still open from R08. B55, B58-B61 share MULE-2.
  D99  (firmware) Replace D94 and D96 by one setting: the measured fix σ.
       cubiq_heading_tune(σ, 1.044°) gives the gain and the gate.
  D100 (firmware) Adopt cubiq_trav_plan for v.2: prediction on, pivot on,
       aim gain 0.8, clip min(swing-hop flight limit, 9.9°).
  D101 (firmware) While walking: D87 re-aim steps off, and the shove gate
       is min(tuned, 12°). At rest, R18 behaviour unchanged.
  D102 (firmware) Position blend 0.3 (EST) until B61 measures the look's σ.
  D103 (spec) The planner's 25 mm stop line is a re-plan boundary. The v.2
       gate stays 15 mm on the measured path (B60). The R01 §03 edge
       ladder stays the hard safety gate and is independent of the planner.
       CORRECTION: R10 F82's traverse figures (7.0 / 8.9 mm) are a no-lag
       model; R19's lagged figures replace them (7.7-8.4 mm p98 path).
  D104 (layout, for the v.2 review) Base face and pad: state a water
       ingress rating (Use Case 19). Joins D98 (lint and thread).
  D105 (uplink) A traverse report: goal side, flights, pivots, shove
       seen, arrived or stopped. Operator-private, like D90.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87 (D87 now applies at rest only,
  D101); R17 D88-D93; R18 D95, D97, D98 (D94 and D96 folded into D99).

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R20) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and
    B53 on a dev board. B55 and B58-B61 when a MULE-2 top cap exists.
  · If not:
      – The traverse driver in the loop: a WALK mode in cubiq_loop that
        calls cubiq_trav_plan per look, sets the heading target, applies
        D101, and chooses swing-hop or pivot. The FSM has no 20 mm
        swing-hop gesture yet (LEAP is 40 mm); either add one or show a
        LEAP-length traverse meets the gate. Re-run §03-§04 through the
        full C loop, with the R17 fuzz invariants.
      – The along-track arrival: R19 stops within half a hop of the goal.
        Measure arrival scatter and decide whether the last hop should
        be shortened.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 20, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R19
================================================================================
