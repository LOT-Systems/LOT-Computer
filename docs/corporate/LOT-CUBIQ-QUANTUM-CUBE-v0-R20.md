================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R20
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R20
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-10
VERSION:  0.20 — THE STRIDE AND THE FINISH
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R19.md (2026-11-10 … 2026-12-09)
================================================================================

R20 is the twentieth development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R20 follows R19 §12's "if not" list.
That list left two questions about the walk itself:

  (a) "The FSM has no 20 mm swing-hop gesture yet (LEAP is 40 mm). Either
      add one or show a LEAP-length traverse meets the gate."
  (b) "R19 stops within half a hop of the goal. Measure arrival scatter
      and decide whether the last hop should be shortened."

R20 answers both with one new pure C function, cubiq_stride_plan(). It
wraps the R19 planner and leaves the planner unchanged. Then R20 runs 24
configurations × 20,000 closed-loop traverses through it. There are seven
results.

  1. A SWING-HOP IS A LEAP AT A LOWER CAM LEVEL (F169). R12 F96 made spring
     energy a cam position, not a state name. A 20 mm stride and a 40 mm
     stride are the same mechanism armed to different heights (8.7 mm
     against 17.3 mm apex at the same 60° launch). The v.2 "new gesture"
     is a LEAP that takes a stride length. It needs no new part and no new
     FSM state, only an arm level. Flight time and the turn limit follow
     from the length: t ∝ √length.
  2. LEAP-LENGTH STRIDES MEET THE v.2 GATE AT FIX σ ≤ 2°, BUT NOT AT 3°
     (F170). At σ 1-2°, with or without a mid-walk shove: 20,000 / 20,000
     arrive, p98 path 8.7-10.2 mm (B60 asks < 15), and 0-5 runs in 20,000
     pass 15 mm. They need 5 flights instead of 11 and 13 % of the wheel
     energy (118 mJ against 916). Arm time is about the same (5.5 s
     against 6.1 s). At σ 3° with a shove, 111 runs pass 15 mm (0.56 %).
     The 20 mm stride has 0 at every σ. A 40 mm stride turns a heading
     error into twice the drift per landing, and a LEAP may turn only 9.9°
     (R16 F139, tumble axis).
  3. R19 ARRIVES ±13 mm AT p98, AND ±21 mm ON LEAP STRIDES (F171). Its rule
     stops when the goal is less than half a stride away. Add 10 % stride
     scatter and a 5 mm position look, and the p98 along-track error is
     12.8-13.2 mm (20 mm strides) or 20.5-20.9 mm (40 mm). The p98
     overshoot past the goal is 11.8-12.3 mm and 17.9-18.3 mm. The error
     depends on the goal distance: on a 150 mm walk it is 14.5 mm.
  4. THE FINISH: RE-SPACE THE LAST TWO STRIDES (F171, F172). When less
     than two strides remain, split the rest into one or two equal strides
     no longer than nominal and no shorter than 8 mm (EST). Arrive when
     less than 4 mm remains. p98 along-track drops to 7.1-7.2 mm
     (20 mm) and 11.1-11.6 mm (40 mm). Overshoot halves. On 20 mm
     strides the mean stays within 0.1 mm of the goal for every distance
     from 140 to 500 mm. The
     cost is 1 flight at p50.
  5. RE-SPACING EVERY STRIDE IS WORSE (F172). The first draft re-divided
     the whole remaining distance at every look. A noisy look almost
     always rounds up one stride, so nearly every stride came out short:
     11.2 short strides per walk, 2.0 pivots instead of 1.1, and 25 % more
     wheel energy, for the same arrival. Short strides have short flights,
     and short flights can turn less: 8 mm turns 4.0°, against 10.0° for
     20 mm. The finish zone is the last two strides only (mutant M14).
  6. THE SHORT LAST STRIDE STEERS LESS (F173). Even inside the zone, the
     finish adds about 0.5 pivots per walk. The final 9 mm stride can turn
     4.5°, so the planner's existing pivot rule fires more often near the
     goal. This is the price of the finish, and it is paid in flights, not
     path: the p98 path is unchanged or better in every row.
  7. Use Case 20 — THE HALLWAY CONSOLE: a cube that walks to the door end
     of a narrow entry console before a pre-dawn shift and stops beside
     the key bowl, not in it. It is the first use case where where the
     cube stops matters as much as how straight it walks, and where
     fewer landings mean a quieter flat.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server, app, contract, loop, FSM or planner
code was changed. Inputs marked EST are placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md   read in full. §02
    (planner rules 1-7, flight limits 10.002° / 11.560°), §03 (the lag,
    the 25 mm stop line, position blend 0.3), §04 (pivot, shove), §05
    (tune; walking gate min(tuned, 12°)), §11 D99-D105, §12 the R20 scope
    this report answers.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md   F139 tumble axis and
    the LEAP turn cap of 9.9° (physics alone allows 19.653° in a 117.7 ms
    LEAP flight); LEAP flight 117.743 ms.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R12.md   F96: spring energy is
    a cam position in µs of motor time; F98 partial decock to the LEAP
    level. This is what makes a variable stride a setting, not a part.
  firmware/cubiq/cubiq_fsm.h   T_FLIGHT_LEAP_US 117,743 (17 mm rise);
    T_ARM_LEAP_V0_US 1.1 s (43 mJ); T_FLIGHT_HOP_US 90,305.
  firmware/cubiq/cubiq_nav.*, cubiq_r19_test.c   the R19 planner and its
    closed loop, which R20's loop copies with the R19 configuration fixed.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-19. scripts/cubiq-r19-traverse.py was run before any change: PASS.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-hs9p4g` (R01 → R19). This run
  started from `master` (R01 only) and was reset onto that chain, so this
  branch holds R01 → R20 in order. Use-case titles were collected from
  every CUBIQ document on every remote branch (about 90 distinct titles).
  None is set in an entryway or on a hall console. The nearest are the
  bedside and nightstand cases, where the cube stays on its pad and does
  not walk.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R19 made the space a
                                          path. R20 makes the end of the
                                          path a place.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §01 PRESENCE, §04 "AI decides
                                          WHAT/WHEN/HOW". WHERE the cube
                                          stops is part of HOW.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync: "haptic
                                          preference — pressure, duration,
                                          cadence". The traverse report
                                          (D105) gains the arrival error
                                          (D110).
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R20's version:
                                          know how far you have left, and
                                          take the last steps to fit.

PROCESS NOTE — CONTINUITY, S-2 (eighteenth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so nothing
  is spent, no server code is changed, and no product decision is
  assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R20
--------------------------------------------------------------------------------

  F169 Stride = cam level. One gesture (LEAP) with a length parameter;   §02
       flight time ∝ √length; turn limit from R16/R17 + gesture cap.
  F170 LEAP-length traverse vs the v.2 gate, σ 1-3°, with/without shove. §04
  F171 Arrival scatter of R19's rule; the re-spaced finish.              §03
  F172 CORRECTION (own draft): re-space only the last two strides.       §03
  F173 The short last stride steers less: +0.5 pivots per walk.          §03
  F174 cubiq_stride_plan wraps cubiq_trav_plan; R19 files unchanged.     §05
  F175 Use Case 20 — THE HALLWAY CONSOLE.                                §09

  FILES  NEW firmware/cubiq/cubiq_stride.h, cubiq_stride.c (stride and
         finish; 980 B text x86-64 -Os; no state). NEW
         firmware/cubiq/cubiq_r20_test.c (scenarios, unit, closed loop).
         NEW scripts/cubiq-r20-stride.py. Unchanged: cubiq_nav (R19),
         cubiq_loop, cubiq_fsm, cubiq_yaw, cubiq_g12, the contract,
         decide(), and all server and app code.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r20-stride.py
  (gcc, clang, Python 3.11+; about 13 s for R20, plus the R19 → R13
  regression chain, about 3.5 min; deterministic.)

--------------------------------------------------------------------------------
02 // THE STRIDE (F169)
--------------------------------------------------------------------------------

  WHY THE "MISSING GESTURE" IS NOT MISSING
    R19 asked for a 20 mm swing-hop gesture because the FSM's LEAP is
    40 mm. But the FSM does not store a LEAP as a fixed shape. Since R12
    F96, spring energy is a cam position, kept in µs of motor time, and
    R12 F98 already decocks part-way to "the LEAP level". At a fixed 60°
    launch, range ∝ v², apex rise = range × tan 60° / 4, flight ∝ √range:

      stride    apex rise   flight      turn limit       arm (EST)
      8 mm      3.5 mm      53.1 ms     4.000°           0.22 s
      9 mm      3.9 mm      56.3 ms     4.501°           0.25 s
      19 mm     8.2 mm      81.1 ms     9.335°           0.52 s
      20 mm     8.7 mm      84.0 ms     10.002°          0.55 s
      25 mm     10.8 mm     93.1 ms     9.900° (cap)     0.69 s
      40 mm     17.3 mm     117.7 ms    9.900° (cap)     1.10 s
    (Turn limit = min(R16 yaw physics, R17 466 mJ budget, gesture cap).
    The cap is the LEAP's 9.9° (R16 F139). The 20 mm swing-hop row
    reproduces R19's 10.002° and 84 ms exactly. Arm time scales the v.0
    snail cam's 1.1 s for a LEAP by the apex rise. EST until B62.)

    So the 40 mm LEAP and the 20 mm swing-hop share one release, one cam
    and one landing. The v.2 change is an arm level per stride, set by the
    planner (D106). The FSM's ARM → LOCK → RELEASE path is unchanged. It
    would take a target cam position instead of a fixed one. R20 does not
    wire this into cubiq_fsm. It only specifies it.

  cubiq_stride_plan(c, s, x, y, h)
    1  choose this stride's length (nominal, or the finish, §03)
    2  flight = s.flight × √(length / s.stride)       (integer, Q40/Q20 sqrt,
                                                        ≤ 0.61 µs error)
    3  limit = min(yaw physics, energy budget, gesture cap)
    4  call cubiq_trav_plan() (R19) with hop = length, turn = limit,
       clip = min(clip, limit)
    Every R19 rule (corridor first, no travel without a heading,
    prediction, pivot) is R19's own code. With finish off and a 20 mm
    stride, it is R19 exactly (S9).

--------------------------------------------------------------------------------
03 // THE FINISH (F171, F172, F173)
--------------------------------------------------------------------------------

  R19's RULE
    Arrive when goal − x < stride / 2. With no noise, the cube stops up to
    half a stride short or long, depending on how the goal distance
    divides. A 150 mm walk on 40 mm strides ends 10 mm past the goal. A
    200 mm walk ends exactly. With noise, the error adds up from the
    scatter of all ten strides and is only corrected by that one rule.

  THE FINISH (s.finish = 1)
    r = goal − x (position estimate)
    r < min / 2 (4 mm)          ARRIVED (also when past the goal: never walk
                                backwards)
    r < 2 × stride              n = ⌈r / stride⌉ (1 or 2); length = r / n,
                                clamped to [min, stride]
    otherwise                   the nominal stride
    Noise-free (part 4, independent Python): every goal from 140 to
    500 mm ends within 4 mm on both strides. 150 mm on LEAP strides walks
    40, 40, 35, 35 and ends at 0.0, where R19 ended at +10.0.

  F172 — CORRECTION TO THIS CYCLE'S OWN DRAFT
    The first draft re-spaced every stride: n = ⌈r / stride⌉ at each look.
    It looked equivalent on paper. It is not. At the start, r ≈ 200 mm ±
    the look's noise, and half the time that rounds up to 11 strides of
    18.2 mm. After that, every stride is short. Measured at σ 2°, no
    shove: 11.16 short strides per walk, 2.00 pivots (R19: 1.09), 1,142 mJ
    (R19: 916), and the same arrival as the two-stride zone. Re-spacing
    only inside the last two strides gives 2.04 short strides, 1.55
    pivots, 1,002 mJ. Mutant M14 restores the draft and is caught by
    unit invariant S8 (outside the zone the stride is nominal).

  RESULT (σ 2°, 200 mm; full grid in §04)
                         p50 along  p98 along  p98 over   flights   pivots   mJ
      20 mm, R19         4.33       12.80      11.77      11/14     1.09     916
      20 mm, finish      2.07        7.14       6.41      12/16     1.55    1002
      40 mm, R19         6.07       20.61      18.18       5/7      0.19     118
      40 mm, finish      3.21       11.59      11.02       6/8      0.26     178

  WHAT LIMITS THE FINISH
    · The look. With the position blend (0.3, R19 D102) and a 5 mm ToF
      look, the estimate of x is the floor. At 5 % stride scatter the
      finish reaches 5.8 mm p98. At 15 % it reaches 9.2 mm (R19: 8.5 and
      15.4). B61 (the look's σ) and B62 (stride scatter by cam level) set
      the real number.
    · The shortest stride. 6 mm and 8 mm give the same result (7.2 /
      7.1 mm). 12 mm is worse (8.1 mm), because more of the remainder
      falls below it. 8 mm stays the EST floor until B62 shows the cam can
      throw it repeatably.
    · F173: the 8-9 mm last stride can turn only 4.0-4.5°. If its aim
      needs more, the R19 pivot rule fires. That is +0.46 pivots per walk
      at σ 1-3°, and is why the finish costs one flight at p50.

--------------------------------------------------------------------------------
04 // THE FULL GRID (F170, F171)
--------------------------------------------------------------------------------

  R19 configuration throughout: prediction, pivot, position blend 0.3,
  stop line 25 mm, no D87 steps, gain and gate from cubiq_heading_tune(σ)
  with the walking gate min(tuned, 12°). 20,000 traverses per row of
  200 mm. Shove: 15-40°, either sign, before a random flight in the first
  half. All 24 rows: 20,000 / 20,000 arrive, 0 stopped, 0 timeouts.

    σ   stride finish shove  p98 path ≥15mm  p50 along p98 along p98 over flights pivots   mJ   arm s
    1°   20    R19    no      7.54     0      4.29     13.18    12.17   11/14   1.09    914   6.14
    1°   20    R19    yes     7.33     0      4.39     13.24    12.25   13/17   3.45   1650   7.41
    1°   20    on     no      7.54     0      2.08      7.22     6.55   12/16   1.58   1003   6.29
    1°   20    on     yes     7.34     0      2.04      7.12     6.48   14/19   3.93   1742   7.95
    1°   40    R19    no      9.33     2      6.10     20.94    18.23    5/7    0.20    117   5.50
    1°   40    R19    yes     8.66     0      6.11     20.48    17.94    8/10   2.58    849   7.41
    1°   40    on     no      9.24     0      3.25     11.61    11.01    6/8    0.26    176   5.55
    1°   40    on     yes     8.69     1      3.07     11.10    10.43    8/11   2.64    907   7.21
    2°   20    R19    no      7.86     0      4.33     12.80    11.77   11/14   1.09    916   6.14
    2°   20    R19    yes     7.83     0      4.29     13.20    12.03   13/17   3.46   1651   7.41
    2°   20    on     no      7.83     0      2.07      7.14     6.41   12/16   1.55   1002   6.29
    2°   20    on     yes     7.70     0      2.05      7.17     6.56   14/19   3.90   1736   7.94
    2°   40    R19    no     10.16     4      6.07     20.61    18.18    5/7    0.19    118   5.50
    2°   40    R19    yes     9.56     4      6.05     20.94    18.29    8/10   2.58    851   7.41
    2°   40    on     no     10.14     5      3.21     11.59    11.02    6/8    0.26    178   5.55
    2°   40    on     yes     9.55     2      3.08     11.14    10.49    8/11   2.63    905   7.21
    3°   20    R19    no      8.51     0      4.32     13.05    11.95   11/14   1.09    920   6.14
    3°   20    R19    yes     8.54     0      4.32     13.17    12.15   13/17   3.46   1660   7.41
    3°   20    on     no      8.44     0      2.07      7.17     6.45   12/16   1.56   1009   6.29
    3°   20    on     yes     8.47     0      2.04      7.14     6.41   14/19   3.92   1741   7.95
    3°   40    R19    no     11.09    16      6.12     20.80    18.25    5/7    0.20    119   5.50
    3°   40    R19    yes    11.63   111      6.08     20.72    18.23    8/10   2.58    854   7.41
    3°   40    on     no     10.93    15      3.25     11.45    11.00    6/8    0.26    180   5.55
    3°   40    on     yes    11.38    88      3.08     11.18    10.57    8/11   2.63    911   7.21
    (the 20 mm / R19 rows are R19's configuration. Their p98 path,
    7.5-8.5 mm, is R19 §04's 7.6-8.4 mm, rerun with fresh random numbers
    and the shove moved into the first half of the walk.)

  WHAT THE GRID SAYS
    · The 20 mm stride is the safe default. 0 runs ≥ 15 mm in all 12 rows,
      at every σ, with and without a shove.
    · The 40 mm stride is a valid choice at σ ≤ 2°. p98 path ≤ 10.2 mm,
      ≤ 5 runs ≥ 15 mm in 20,000 (0.025 %), against B60's 50-run bench.
      It uses 5-6 flights instead of 11-12, 13-18 % of the wheel energy,
      and arm time no longer than the 20 mm stride. Under a shove the
      energy gap closes (849-911 mJ against 1,650-1,742), because pivots
      dominate. A LEAP-length walk pivots about 2.6 times and recovers.
    · At σ 3° the 40 mm stride is not acceptable: 15-111 runs ≥ 15 mm.
      Twice the lateral drift per landing for the same heading error,
      and a 9.9° cap where the 20 mm flight has 10.0°. So the stride
      choice depends on the measured σ (D107), like the gain and gate
      (R19 D99).
    · The finish halves the along-track error and the overshoot in every
      row and never costs path.

--------------------------------------------------------------------------------
05 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r20-stride.py
  0. BUILD + SCENARIOS  gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                        -Werror. s1-s12 identical across compilers and as
                        expected: s4 a 9 mm finish from 191 mm, s6 19 mm
                        from 181 on LEAP strides, s7 2 × 25 mm from 150,
                        s9 past the goal → arrived, s10 corridor before
                        arrival, s11 a 15° shove on a LEAP stride → pivot.
                        LEAP limit 9.900° (cap) over 19.653° (physics);
                        20 mm 10.002°, HOP 11.560° (R19). PASS.
  1. UNIT               1,000,000 cases: S1 corridor first, S2 no travel
                        without a heading, S3 stride within [min, nominal],
                        S4 the finish never throws past the goal by more
                        than the shortest stride, S5 gesture cap, S6 with
                        pivot on a stride never needs more than its own
                        flight's turn, S7 arrival line, S8 nominal outside
                        the finish zone, S9 finish off = R19 stride. Flight
                        time within 0.61 µs of √. 0 failures. PASS.
  2. GRID               24 rows × 20,000 (§04). All arrive; finish cuts
                        p98 along and overshoot by > 35 % in every row at
                        ≤ +1 flight; 20 mm + finish: 0 ≥ 15 mm, p98 path
                        < 9 mm; 40 mm ≤ 5 ≥ 15 mm at σ ≤ 2°; 40 mm energy
                        < 20 % of 20 mm. PASS.
  3. SENSITIVITY        shortest stride 6/8/12 mm; stride scatter 5/10/15 %;
                        goal 140/150/190/210/500 mm. Finish better at every
                        scatter, p98 along < 8 mm and |mean| < 1 mm at
                        every goal. PASS.
  4. INDEPENDENT MODEL  The finish arithmetic written from §03, not from the
                        C, noise-free, 9 goals × 2 strides × 2 rules: R19
                        within half a stride, finish within 4 mm; first
                        finish stride equals the C scenarios. PASS.
  5. MUTATIONS          M14 finish zone removed (the F172 draft): caught.
                        M15 LEAP cap ignored: caught. 2 of 2.
  6. SANITIZERS         gcc ASan + UBSan on scenarios, unit 100k and two
                        traverse rows; identical to the plain build.
                        gcc = clang on a 20,000-run row. PASS.
  7. REGRESSION         cubiq_nav, cubiq_loop, FSM, yaw, G12, contract and
                        src/: git diff against R19 (342e0fb) empty.
                        cubiq-r19-traverse.py (and through it R18 → R17 →
                        R16 → R14 → R13 and the TypeScript checks): PASS.
  RESULT: PASS.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R19 §07
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `python3 -I scripts/cubiq-r20-stride.py` (which runs
                the R19 script, and through it every earlier one).
  B60  REVISED  The traverse bench records the arrival point as well as the
                path: along-track error and overshoot per run, camera
                0.5 mm/px. Run it twice: 20 mm strides, and 40 mm strides
                if B56 measures σ ≤ 2°. PASS for the finish: p98 along
                < 10 mm (20 mm) and < 14 mm (40 mm).
  B62  NEW      Stride by cam level. On MULE-2, arm the cam to 6 levels
                (8, 12, 20, 25, 30, 40 mm nominal), 50 swing-hops each, on
                the three B60 surfaces. Record range, lateral slip and
                landing yaw slip. PASS: range σ ≤ 10 % at every level
                ≥ 8 mm; arm time within 20 % of the apex-rise scaling in
                §02. Sets the shortest stride (D108) and replaces the EST
                scatter.
  B62 shares MULE-2 with B55 and B58-B61. No new custom part.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R20 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so. Nothing linked into a v.0 build
                  changed. cubiq_stride is not called by cubiq_loop.
  v.1 LONG JUMP   Helped. F169 says range is a cam level, and the long jump
                  is the top of the same scale (J150 and J200 already have
                  arm times in cubiq_fsm.h). A JUMP that has to land at a
                  point, not just far, needs exactly the finish's question:
                  how far is left, and what length fits it. The JUMP turn
                  cap stays 0 (F139), and D64 still keeps JUMP out of
                  decide().
  v.2 SWINGS      Directly. Both R19 §12 questions are closed. The swing
                  needs no new gesture, only an arm level. The walk now
                  ends where it was sent, to 7 mm at p98. B60 can be run
                  as written.
  v.3 LEVITATION  Neutral to helpful. A hovering cube has no stride, but it
                  has the same last-centimetre problem. Slow down, re-plan
                  the remainder, stop inside a tolerance. The finish rule
                  is the discrete form of that.
  PLATFORM        No contract change. The traverse report (D105) gains the
                  arrival error (D110). It stays operator-private.

--------------------------------------------------------------------------------
08 // MASS BUDGET AND FIRMWARE RAM
--------------------------------------------------------------------------------

    Mass unchanged: v.0 108.7 g (margin 11.3 g). v.2 116.2 g (margin
    3.8 g). A variable cam level uses the existing cam motor and encoder.
    RAM: sizeof(cubiq_loop) unchanged at 27,232 B (x86-64 host basis).
    The traverse driver will add one cubiq_stride_cfg (40 B) beside R19's
    cubiq_trav_cfg (28 B) and cubiq_trav_est (16 B). cubiq_stride.c is
    980 B of text at -Os on x86-64. Per look: one integer square root
    (32 iterations) on top of R19's CORDIC.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 20 — THE HALLWAY CONSOLE
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 36. A hospital pharmacist on an early
  rotation, out of the door at 05:40 three or four days a week, sharing a
  small flat with a partner who works late and sleeps until nine. The
  entry hall has a narrow console table, 900 mm long and 25 cm deep,
  against the wall by the front door: a lamp at the far end, a ceramic
  key bowl beside it, a tray for post. The phone charges in the kitchen
  overnight, deliberately. Joined LOT® for the daily Memory question and
  the weekly reflection. A v.2 cube lives on its home pad at the near end
  of the console, by the hall light switch.
  A design hypothesis, not a product claim: for someone whose day begins
  in the dark and in a hurry, a notification that is waiting at the one
  spot they always touch on the way out is better than one that rings.

  THE PATH AND THE PLACE
    The console is clear in a 60 mm strip along its front edge. The goal
    is the spot just in front of the key bowl, 200 mm from the pad. The
    bowl's rim is 15 mm beyond the goal. Under R19's arrival rule, a
    LEAP-stride walk overshoots by up to 18 mm at p98. On roughly one
    morning in fifty the cube would end up against the bowl, or knock a
    key ring onto the floor at 05:35.

  AS R19 WOULD HAVE SHIPPED IT
    · On 20 mm strides: 11 landings, each a small tap on a hollow-core
      console that carries sound into the bedroom wall. ±13 mm at the end.
    · On LEAP strides: 5 landings, but ±21 mm at the end. Too close to the
      bowl to be trusted.

  AS R20 PROPOSES (LEAP strides at the measured σ 1.5°, with the finish)
    · At 05:20 the Memory question is ready. The cube does nothing. The
      operator is asleep, and a cube that moves when no one is there to
      see it is a cube that moves for its own sake.
    · At 05:31 the hall light goes on, and the platform marks the operator
      as up (D86). The cube walks to the bowl: four 40 mm strides, then the
      last 40 mm re-spaced to fit what is left. Five or six landings
      instead of eleven, and the walk is over in about six seconds. It
      stops within 11 mm of the spot at p98, 4 mm clear of the bowl in the
      worst case of fifty.
    · The operator picks up their keys and their hand finds the cube. One
      NUDGE: the question is waiting. They read it on the bus. On days off
      the cube stays on its pad, because the hall light comes on at nine
      and the platform knows the rota (no new signal: the day's first
      light-on time is already the D86 presence input).
    · In the evening the cube walks back to the pad on 20 mm strides. The
      partner is home and awake, the walk has no hurry, and the more
      precise stride costs nothing.

  What Use Case 20 proves that 01-19 did not:
    · Where the cube stops is a design input, not a by-product. Every
      earlier walk ended "near" the operator. Here the end point is a
      specific spot beside a specific object, and an overshoot has a cost.
    · The number of landings is a design choice. The same walk can be 5
      landings or 11. In a home with a sleeper behind a thin wall, that is
      the difference between a cube that is heard and one that is not.
    · The stride depends on the hour. The cube walks long and quiet in the
      morning and short and precise in the evening, using one mechanism at
      two cam levels.
    · Doing nothing is part of the walk. The cube waits until someone is
      there to meet it.

  Consumer market: early-shift and rota workers, such as hospital,
  transport, logistics and hospitality staff, who leave home before the
  rest of the household wakes. Many keep their phone out of the bedroom
  or away from the bed on purpose and want their first contact with the
  day to be calm, not a lit screen in a dark hall. The hall console or
  key shelf is already where they set their routine: keys, wallet, badge.
  The design duty this segment adds: sound transmission through
  furniture. Hall consoles are often thin and hollow and stand against a
  bedroom wall. The v.2 acoustic review (R07 budget) must state landing
  noise per stride length measured on a hollow panel, not only on solid
  wood (D109). No layout change in R20.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R20) to master, or
       point the routine at a single long-lived branch. (Eighteenth time.)
  D41  FIRST SPEND: still open from R08. B55, B58-B62 share MULE-2.
  D106 (FSM, spec) v.2 swing = LEAP with a target cam level. No new
       gesture. The FSM's ARM takes a cam position from the planner. The
       LEAP's fixed level stays the default for v.0/v.1 notification use.
  D107 (firmware) Stride by measured σ: 40 mm strides allowed at fix
       σ ≤ 2° (B56), otherwise 20 mm. Platform or operator may force 20 mm
       (precision) or ask for the fewest landings (quiet). Default: 20 mm.
  D108 (firmware) Adopt the finish: re-space only the last two strides;
       shortest stride 8 mm (EST until B62); arrive inside 4 mm.
       CORRECTION (own draft): re-spacing every stride is rejected (F172).
  D109 (acoustic, for the v.2 review) Landing noise per stride length on
       a hollow panel as well as solid wood (Use Case 20).
  D110 (uplink) The traverse report (D105) adds stride length used,
       along-track arrival error and overshoot. Operator-private.
  D111 (spec) Goal stand-off: a goal next to an object is placed at least
       the p98 overshoot of the chosen stride away from it (7 mm for
       20 mm, 11 mm for 40 mm, with the finish). This is a planning rule,
       not a safety gate. The R01 §03 edge ladder is unchanged.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R21) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board. B55 and B58-B62 when a MULE-2 top cap exists.
  · If not:
      – The traverse driver in the loop (carried from R19 §12): a WALK
        mode in cubiq_loop that calls cubiq_stride_plan per look, sets the
        heading target, applies D101, arms the cam to the planned level
        (D106) and chooses stride or pivot. Re-run §04 through the full C
        loop with the R17 fuzz invariants.
      – The FSM half of D106: a target cam level on ARM, with I7 (spring
        energy is a cam position) re-checked for every level.
      – R15 §11's app-side clock path end to end (ServerClock → BLE write
        → loop), still open.
  · Use Case 21, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R20
================================================================================
