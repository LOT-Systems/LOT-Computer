================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R21
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R21
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-11
VERSION:  0.21 — THE STRIDE IN THE STATE MACHINE
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R20.md (2026-11-10 … 2026-12-10)
================================================================================

R21 is the twenty-first development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R21 follows R20 §11's "if not" list.
R20 showed on paper that a v.2 swing is a LEAP armed to a lower cam level
(D106), but it changed no FSM code. R21 does the FSM half of D106: the
state machine that runs the cube can now arm, check, fire and land a LEAP
of any stride from 8 mm to 40 mm. It does this without changing anything
the v.0 or v.1 cube does today. There are eight results.

  1. THE STRIDE IS IN THE FSM (F176, F180). cubiq_fsm_start_stride() arms
     the cam to the stride's level (1.1 s × length / 40 mm on a v.0,
     EST). The ARM → LOCK → ARMED → FIRE path is unchanged. A 40 mm stride
     is the LEAP, with the same trace and the same times to the
     microsecond. Stride 0 is cubiq_fsm_start(). 1,000,000 random
     gestures hash the same on the R20 FSM and the R21 FSM. Every earlier
     test driver (R12 to R20) gives byte-identical output on both.
  2. ONE FLIGHT CLOCK (F177). The FSM's nominal flight for a stride uses
     the same integer formula as R20's planner (LEAP config), with 0
     mismatches over every length from 1 µm to 40 mm. Fall detection (F97,
     1.5 × nominal) and the wheel's torque window (Y1, 10-90 % of nominal)
     follow it. A stride that kept the LEAP's nominal (mutant M16) would
     call a real fall at 177 ms after liftoff instead of 79 ms on an 8 mm
     stride. It would also still be commanding wheel torque 53 ms after
     the cube had landed.
  3. THE RUNWAY FOLLOWS THE STRIDE (F178). Runway = HOP runway + stride,
     capped at the LEAP runway. This is the R02 rule (range + scatter +
     slide + 20 mm margin) with the range term made variable. It equals
     the R02 and R08 tables at 0 and 40 mm, on and off the pad. A 20 mm
     stride needs 105 mm of table ahead, not 125. An 8 mm stride needs
     93 mm.
  4. A STRIDE THAT DOES NOT FIT GETS SHORTER, NOT CANCELLED (F179). When
     the re-check finds too little table, the FSM first decocks part-way
     to the longest stride that still fits (≥ 8 mm) and re-locks. This is
     R12 F98's JUMP → LEAP partial decock applied along the whole scale.
     Below the floor it becomes a HOP or a NUDGE, as before. 2,037 of
     1,000,000 fuzz runs took this path. All passed K1-K8.
  5. THE STRIDE IS AN ARGUMENT, NOT A PLAN FIELD (F180, correction to
     this cycle's own draft). The first draft added stride_um to
     cubiq_plan. The R12 driver initialises cubiq_plan by position, so
     under -Werror the new field broke its build. The R13 script, which
     every later script runs, builds R12. The stride now enters through a
     new start function. cubiq_plan and every caller are unchanged.
  6. A STRIDE CAN FLY SHORTER THAN A HOP. THE LOOP'S TURN BUDGET ASSUMES
     IT CANNOT (F181). R17 F148 checks a turn's energy on the HOP flight
     (90.3 ms), "the shortest flight this gesture can still become". An
     8 mm stride flies for 52.7 ms. The same turn costs 5.04 × as much in
     it. This is latent: the loop does not pass strides yet. The WALK
     driver (R22) has to close it before a stride carries a turn (D114).
  7. THREE CLOCKS FOR ONE FLIGHT (F182). The LEAP's flight is 117,743 µs
     in the FSM (a rounded 17 mm rise), 118,848 µs in G12 (40 mm at 60°:
     17.32 mm) and 84,000 µs for the R20 swing config at 20 mm, against
     83,257 µs from the FSM's own clock. The FSM values are the shorter
     ones, which errs safe for fall detection and the wheel window. But
     the R20 swing config promises a 10.002° turn on a 20 mm stride
     whose flight, by the clock that fires it, allows 9.826°. R21 keeps
     all three constants, because changing one would change v.0
     behaviour. It proposes a single clock for v.2 (D113).
  8. Use Case 21 — THE BALCONY TABLE: a cube on a 60 cm round bistro
     table, where nearly every walk ends near an edge. It is the first
     use case where the edge decides how long a stride can be, and the
     first set outdoors.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. The only firmware change is cubiq_fsm.[ch].
The loop, yaw region, G12, planner, stride module, contract, decide()
and all server and app code are unchanged. Inputs marked EST are
placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md   read in full. §02 the
    stride table and "ARM would take a target cam position" (D106). §03
    the finish and its 8 mm floor (D108). §10 D106-D111. §11 the R21
    scope this report answers (the FSM half of D106).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R12.md   F96 (spring energy is
    a cam position), F97 (fall masked while ballistic, overrun at
    1.5 × nominal), F98 (partial decock JUMP → LEAP and re-lock), I7.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R06.md   §04: runway = range +
    p98 scatter + slide + 20 mm margin. LEAP 125 mm, HOP 85 mm.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R08.md   §04 deck runway on a
    credited pad: LEAP 60 mm, HOP 20 mm.
  firmware/cubiq/cubiq_fsm.[ch], cubiq_yaw.c (Y1 window reads
    f->flight_nom), cubiq_loop.c request_turn() (F148 HOP floor),
    cubiq_g12.[ch] (±15 % flight window around 118,848 µs),
    cubiq_stride.c (R20 flight formula), cubiq_contract.c runway tables.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-20. scripts/cubiq-r20-stride.py was run before any change: PASS
    (3 min 30 s).

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-6stlwo` (R01 → R20). This
  run started from `master` (R01 only) and fast-forwarded onto that
  chain, so this branch holds R01 → R21 in order. Use-case titles were
  collected from every CUBIQ document on every remote branch (about 100
  distinct titles). None is set outdoors, on a balcony or on a round
  table. The coffee table, corner desk and long sill cases put the cube
  near an edge, but always beside the edge, never walking toward it.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R20 made the end of
                                          a walk a place. R21 makes the
                                          edge of the table a measured
                                          margin rather than a wall.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          The FSM is the last part of
                                          HOW: it can shorten a step it
                                          was asked to take, but it never
                                          lengthens one.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". A shortened stride is
                                          reported (reason
                                          G1_stride_shortened) so the
                                          traverse report (D105/D110) can
                                          count it.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R21's
                                          version: a step sized to the
                                          table that is actually there.

PROCESS NOTE — CONTINUITY, S-2 (nineteenth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so nothing
  is spent, no server code is changed, and no product decision is
  assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R21
--------------------------------------------------------------------------------

  F176 FSM v0.6: a LEAP may carry a stride; cam level ∝ stride (EST).     §02
  F177 One flight clock: FSM stride flight = planner's LEAP-config clock. §02
  F178 Stride runway = HOP runway + stride, capped at the LEAP runway.    §03
  F179 A stride that does not fit is shortened by partial decock.         §03
  F180 CORRECTION (own draft): the stride is an argument, not a field.    §02
  F181 Latent: an 8 mm stride flies 52.7 ms < HOP 90.3 ms (F148 floor).  §05
  F182 Three clocks for the LEAP flight; the swing config over-promises.  §05
  F183 G12 takes stride flights ≥ 29.5 mm as LEAP samples, by its window. §04
  F184 Use Case 21 — THE BALCONY TABLE.                                   §10

  FILES  CHANGED firmware/cubiq/cubiq_fsm.h, cubiq_fsm.c (v0.6: one new
         start function, two pure helpers, one new FSM field; 4,055 B
         text at -Os x86-64, +530 B). NEW firmware/cubiq/cubiq_r21_test.c
         (levels, scenarios t1-t12, fuzz K1-K8, differential mode). NEW
         scripts/cubiq-r21-fsm-stride.py. Unchanged since R20 (checked by
         git diff): cubiq_loop, cubiq_yaw, cubiq_g12, cubiq_nav,
         cubiq_stride, the contract, decide(), src/.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r21-fsm-stride.py
  (gcc, clang, Python 3.11+, git; about 6 min including the R20 → R13
  chain, which runs in a temporary worktree at R20; deterministic.)

--------------------------------------------------------------------------------
02 // THE STRIDE IN THE FSM (F176, F177, F180)
--------------------------------------------------------------------------------

  THE API
    int cubiq_fsm_start_stride(f, plan, inputs, stride_um)
      · stride_um = 0          → cubiq_fsm_start() exactly
      · plan.gesture ≠ LEAP    → stride ignored (a JUMP keeps its 150/200
                                 ranges; a JUMP that G12 or the device
                                 downgrades to LEAP gets the fixed LEAP)
      · stride < 8 mm          → 8 mm (CUBIQ_STRIDE_MIN_UM, R20 D108, EST)
      · stride ≥ 40 mm         → 0: the LEAP itself
    cubiq_fsm_start() is now a one-line call to it with stride 0.

  F180 — CORRECTION TO THIS CYCLE'S OWN DRAFT
    The first draft put stride_um in cubiq_plan, which looked like the
    natural place for it. The R12 driver builds its plan as
    `cubiq_plan p = {g, range, v1, pad, 85, 125, 201};`, and under
    -Wextra -Werror a missing initialiser is an error. The R13 script
    runs the R12 script, and every later script runs R13, so the whole
    chain would have stopped building. The differential step (§07 part
    3b) caught it on its first run. A field also grows every caller's
    struct. An argument grows nothing. sizeof(cubiq_loop) changes only by
    the FSM's own new field (27,232 → 27,240 B).

  WHAT FOLLOWS THE STRIDE (v.0 snail cam / v.1 rocker; all EST until B62)
      stride  cam level v0/v1   flight     fall called  wheel window ends
      8 mm    0.220 / 0.200 s   52.66 ms   79.0 ms      47.4 ms
      12 mm   0.330 / 0.300 s   64.49 ms   96.7 ms      58.0 ms
      15 mm   0.413 / 0.375 s   72.10 ms   108.2 ms     64.9 ms
      20 mm   0.550 / 0.500 s   83.26 ms   124.9 ms     74.9 ms
      25 mm   0.688 / 0.625 s   93.08 ms   139.6 ms     83.8 ms
      30 mm   0.825 / 0.750 s   101.97 ms  153.0 ms     91.8 ms
      40 mm   1.100 / 1.000 s   117.74 ms  176.6 ms     106.0 ms  (= LEAP)
    (All times after liftoff. Fall called = F97 overrun at 1.5 ×
    nominal. Wheel window = Y1, 90 % of nominal.)

    · Cam level ∝ stride. At a fixed 60° launch, range ∝ v² ∝ spring
      energy, and R20 §02 took the arm time to scale with the energy
      (EST). B62 measures the real curve. A non-linear cam changes
      cubiq_fsm_stride_level_us() and nothing else.
    · Flight ∝ √stride, computed by the same Q40/Q20 integer square root
      as cubiq_stride_flight_us() on the LEAP config. Part 1 checks all
      40,000 lengths: 0 mismatches.
    · The stroke time is unchanged (10.8 ms). For a linear spring the
      release takes a quarter period, π/2 · √(m/k), whatever the
      preload. B62 checks this assumption with the range.

  WHY THE FLIGHT MUST FOLLOW (mutant M16)
    The FSM's nominal flight is used for two safety jobs. F97 calls a
    real fall when a flight overruns 1.5 × nominal, and Y1 confines
    wheel torque to 10-90 % of nominal. With the LEAP's 117.7 ms kept
    for an 8 mm stride, a cube that left the table edge would be
    declared falling at 177 ms instead of 79 ms. The wheel window would
    also close at 106 ms, 53 ms after a normal touchdown, so the region
    would still be commanding torque while the cube is on the table.
    M16 is caught by scenarios t1, t3, t4, t6 and t12, and by fuzz
    invariant K3 (8,902 runs).

--------------------------------------------------------------------------------
03 // THE RUNWAY AND THE SHORTER STRIDE (F178, F179)
--------------------------------------------------------------------------------

  F178 — THE RUNWAY FOLLOWS THE STRIDE
    R06 §04: free table needed = range + p98 scatter + slide + 20 mm
    margin. The tables are LEAP 125 / HOP 85 mm off the pad and 60 / 20
    on a credited pad. In both, the LEAP needs exactly 40 mm (its range)
    more than the HOP. R21 makes the range term variable:

      runway(stride) = runway(HOP) + ⌈stride in mm⌉, ≤ runway(LEAP)

      stride   off pad   on pad
      8 mm     93 mm     28 mm
      20 mm    105 mm    40 mm
      40 mm    125 mm    60 mm    (= R02 / R08 tables)

    This rule is conservative. It keeps the LEAP's full scatter and slide
    for every shorter stride, although R20 F171 models scatter as a
    fraction of stride (10 % EST). B62 can tighten it. It cannot loosen
    the 20 mm margin, which is R01's and is not touched.

    Mutant M17 (every stride keeps the LEAP runway) is caught only by
    scenario t4, not by the fuzz. That is the right result: M17 is never
    unsafe, only unable to move. Its cost is real, though. With the R20
    FSM a v.2 walk could not take a single stride with less than 125 mm
    of table ahead, and Use Case 21 is where that matters.

  F179 — SHORTEN, THEN DOWNGRADE
    At the ARMED re-check (R08 G1), if a stride does not fit:
      fit = (free ahead − HOP runway), in whole mm
      fit ≥ 8 mm      UNLOCK → DECOCK to fit's level → LOCK → ARMED, re-check
                      (reason G1_stride_shortened)
      otherwise       UNLOCK → DECOCK → HOP or NUDGE, as R08
    · This is F98's partial decock (JUMP → LEAP) applied along the
      whole scale. It uses no new FSM edge, and the table is unchanged.
    · It ends. With the same free distance, the shortened stride's
      runway equals the free distance, so the second re-check passes. If
      the free distance keeps shrinking, each pass shortens the stride
      further, down to the floor. K5 checks across 1,000,000 runs that a
      stride never grows.
    · A fall during the partial decock turns it into a full decock and
      then SAFE_HOLD with cam 0 (t8). This is the R12 rule unchanged.
    · Example (t4): a 30 mm stride, 100 mm free off the pad. The stride
      becomes 15 mm, fires at the 15 mm level (0.4125 s of cam) and
      flies 72.1 ms. With 90 mm free (t5), 5 mm would fit, which is under
      the floor, so it becomes a HOP.
    · The FSM only shortens a stride. It never lengthens one, and never
      replaces one with a longer gesture. Where the cube goes is still
      the planner's decision. The FSM only refuses to go further than
      the table allows.

--------------------------------------------------------------------------------
04 // G12 AND STRIDE FLIGHTS (F183)
--------------------------------------------------------------------------------

  Every LEAP landing feeds G12 (R12 D61). A stride is a LEAP, so it does
  too. G12 refuses any flight outside ±15 % of its 118,848 µs LEAP
  nominal. Strides of about 29.5 mm and longer fall inside that window
  and are recorded as LEAP samples. Shorter ones are refused for flight
  time, so they leave no record and do not change the gate (t11: 20 and
  29 mm refused, 30 and 40 mm accepted).

  Is a 30 mm stride a fair LEAP sample? G12 normalises the pitch rate
  by flight time (q_eq = |rate| × T_LEAP / t). At a fixed 60° launch,
  v ∝ t, so the normalisation holds at any range. The lever (thrust line
  to CoM) is the same part. So yes, within the same EST that already
  covers the LEAP. No change is proposed. D115 asks S-2 to confirm the
  status quo or restrict G12 to full-length LEAPs.

--------------------------------------------------------------------------------
05 // WHAT THE LOOP MUST KNOW BEFORE IT WALKS (F181, F182)
--------------------------------------------------------------------------------

  F181 — THE SHORTEST FLIGHT IS NO LONGER A HOP
    R17 F148 checks a turn's energy on the HOP flight (90.3 ms), because
    a LEAP that the re-check downgrades flies as a HOP. With F179, a
    stride the re-check shortens can fly as short as 52.7 ms (8 mm). The
    wheel's energy goes as ψ²/τ³, so the same turn costs (90.3 / 52.7)³ =
    5.04 × as much:

      turn allowed by the R17 466 mJ budget on    HOP 90.3 ms   11.560°
                                                  8 mm 52.7 ms   3.930°
                                                  20 mm 83.3 ms  9.826°

    The loop does not pass strides today, because no WALK mode exists,
    so nothing can go wrong yet. But the WALK driver must not reuse
    F148 as it stands. There are two honest options (D114):
      (a) budget a stride's turn on the 8 mm flight. Simple, but it caps
          every stride's turn at 3.93°, and R20's planner assumes 9.9-
          10.0°, so the walk would pivot far more;
      (b) give the FSM a floor per gesture: the shortest stride whose
          flight still carries the requested turn within budget. Below
          that floor F179 does not shorten, and the stride becomes a HOP,
          whose flight F148 already budgets. This costs one argument and
          keeps R20's turn limits.
    R21 recommends (b) and leaves it to the WALK driver, which is where
    the requested turn is known.

  F182 — THREE CLOCKS FOR ONE FLIGHT
      source                            LEAP (40 mm)   20 mm stride
      physics, 60°, g = 9.81            118,848 µs     84,038 µs
      G12 (R06 F32)                     118,848 µs     —
      FSM T_FLIGHT_LEAP_US (17 mm rise) 117,743 µs     83,257 µs (R21 clock)
      R20 cubiq_stride_swing()          —              84,000 µs
    · The FSM is 0.93 % short of physics. For fall detection and the
      wheel window, short is the safe direction: the fall is called
      earlier and torque stops earlier. Keep it until B32 measures the
      flight.
    · The R20 swing config is 0.89 % longer than the clock that fires the
      stride. Its 20 mm turn limit is therefore 10.002° where the FSM's
      flight allows 9.826°. The yaw region clips to its own limit at
      FLIGHT entry, so the cube is not harmed. The planner just expects
      0.18° more turn than it gets, and the next look corrects it.
    · Proposed (D113): v.2 uses one clock. The planner's stride config
      takes its flight from cubiq_fsm_stride_flight_us(). The R20 grid is
      re-run with it in R22 (expected: slightly more pivots on 20 mm
      strides, no change on 40 mm, which are capped at 9.9°).

--------------------------------------------------------------------------------
06 // THE FUZZ (K1-K8)
--------------------------------------------------------------------------------

  1,000,000 random gestures (SETTLE to JUMP, v.0 and v.1, on and off the
  pad). 54 % are planned as strides, with lengths from 0 to 46 mm, so
  every clamp is exercised. Inputs change at random times: fall, lift,
  pad loss, stillness, runway (0-320 mm), airborne, tilt, sleeve and true
  flight time. Then a benign tail of at least 5 s. Invariants are checked
  on every state entry:
    K1 FIRE only at the cam level of the stride being fired
    K2 FIRE only with the stride's runway free (F178)
    K3 FLIGHT's nominal equals the stride's clock (F177)
    K4 cam within [0, the gesture's full level], and LOCK/ARMED exactly
       at the stride's level (I7 for every level)
    K5 a stride never grows within a gesture
    K6 a stride is 0 or within [8, 40) mm
    K7 no illegal edge, no ARM or LOCK after a fall
    K8 at rest with cam 0 after the tail
  gcc and clang: 105,287 fired, 2,037 shortened, 0 violations, the same
  counts on both. M19 (cam always to the LEAP level) gives 3,493 K1 and
  12,649 K4 violations, and M16 gives 8,902 K3 violations.

  A NOTE ON THE FIRST FUZZ RUN
    The first run reported 456 K8 failures. They were all in SAFE_HOLD
    with the spring part-cocked after a fall in ARM. The harness had
    stopped polling as soon as the FSM was "at rest", before the F96
    decock-on-still could start. That was a test bug, not an FSM bug.
    The same failure appeared in stride-0 runs, which §07 part 3a proves
    behave exactly as the R20 FSM. The tail now polls for at least 5 s,
    which is longer than any decock, and K8 is 0.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r21-fsm-stride.py
  0. BUILD + SCENARIOS  gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                        -Werror. t1-t12 identical across compilers and as
                        specified. t1 20 mm at 0.55 s / 83.26 ms. t2 40 mm =
                        LEAP to the µs. t3 fall at 79.2 ms. t4 30 → 15 mm.
                        t5 → HOP. t6 pad stride. t7/t8 falls. t9 JUMP
                        ignores the stride. t10 clamp. t11 G12. t12 Y1.
                        PASS.
  1. LEVELS             FSM clock = planner clock, 0 / 40,000. 40 mm row
                        = LEAP tables. F181 cost 5.04 ×. PASS.
  2. FUZZ               1,000,000 × gcc and clang, K1-K8 all 0. PASS.
  3. DIFFERENTIAL       (a) 1,000,000 runs, stride 0: R20 FSM hash
                        0a91aca19de39d5a = R21 FSM hash. (b) R12, R13,
                        R14, R16, R17, R18, R19 and R20 drivers, 22
                        commands in all, each built with the R20 and the
                        R21 FSM: identical output (sizeof_loop excepted,
                        +8 B). PASS.
  4. INDEPENDENT MODEL  Float formulas from §02/§03: flight within
                        0.50 µs, level exact, 0 runway mismatches, fall
                        time within 2 µs. PASS.
  5. MUTATIONS          M16 fixed flight, M17 fixed runway, M18 no
                        shortening, M19 fixed cam level: 4 of 4 caught.
  6. SANITIZERS         gcc ASan + UBSan, scenarios and 100,000 fuzz:
                        identical to the plain build, clean. PASS.
  7. REGRESSION         R20 script, unmodified, in a worktree at
                        ddf2cc7, and through it R19 → R13 (and R12
                        through R13): PASS. Every file except
                        cubiq_fsm.[ch] unchanged since R20: yes.
  RESULT: PASS.

  WHY THE R16-R20 "FSM UNCHANGED" GATE IS REPLACED, NOT EDITED
    R16-R20 each check by git diff that cubiq_fsm.[ch] has not changed
    since their own base commit. Run in this tree, those checks now fail,
    as they should: the FSM did change. R21 does not edit those scripts.
    It carries their guarantee forward in two steps. Step 7 shows the
    chain still passes on the code it was written for. Step 3b shows that
    every earlier driver behaves the same on the R21 FSM as on that code.
    Together they are the old gate, stated as behaviour instead of bytes.
    CI (B23) runs the R21 script from now on.

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R20 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r21-fsm-stride.py`. It
                runs the R20 chain in a worktree, so the old scripts stay
                untouched.
  B62  REVISED  Stride by cam level. Add to each of the 6 levels:
                (a) partial decock from 30 mm to 15 mm and from 40 mm to
                8 mm, 50 throws each, range σ within the PASS of the
                direct throw (F179 assumes a decocked level throws like
                an armed one); (b) stroke time per level, PASS: within
                ±10 % of 10.8 ms (§02, the linear-spring assumption).
  B63  NEW      Runway in sunlight (Use Case 21). On MULE-2, outdoors or
                under a 100 klx lamp, on the three B60 surfaces plus
                painted metal (bistro table): 200 approaches to a table
                edge per surface. PASS: the measured free distance never
                exceeds the true one (it may fall short; the cube then
                refuses or shortens, which is safe); report the fraction
                of approaches refused at each lux level.
  B63 shares MULE-2 with B55 and B58-B62. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R21 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so (§07 part 3): stride 0 is the
                  R20 FSM on 1,000,000 random gestures and every earlier
                  driver. +530 B text, +8 B RAM.
  v.1 LONG JUMP   Neutral. A JUMP ignores a stride. F179 does not touch
                  F98 (JUMP → fixed LEAP). D64 still keeps JUMP out of
                  decide(). F182 matters later: the JUMP flight constants
                  come from physics like G12's, not from a rounded rise.
  v.2 SWINGS      Directly. The FSM can now throw what R19/R20 plan.
                  A walk can approach an edge 20-32 mm closer, with the
                  R01 margin intact. Two things are left for the WALK
                  driver: the turn floor (F181/D114) and one clock
                  (F182/D113).
  v.3 LEVITATION  Neutral. The same rule carries over: the step the
                  surface allows, never the step that was hoped for. A
                  hovering cube near a table edge has a smaller safe
                  envelope, and it shrinks the same way.
  PLATFORM        No contract change. The FSM's reason strings gain
                  G1_stride_shortened, which goes into the traverse
                  report (D110) as a count. It stays operator-private.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 21 — THE BALCONY TABLE
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 44. A freelance translator in a
  fourth-floor city flat who, from May to September, works the first two
  hours of the day on the balcony: a 60 cm round bistro table, painted
  steel, two chairs, tiled floor below. Laptop in the middle, coffee by
  the right hand, the phone left inside on purpose. Joined LOT® for the
  weekly reflection and the Memory question. A v.2 cube's home pad sits
  at the wall side of the table, cabled to the balcony socket. On wet
  days it comes inside with the laptop.
  A design hypothesis, not a product claim: for someone who has made
  the balcony the one screen-light hour of the day, a signal that walks
  over and stops by the cup is better than a phone left buzzing indoors.

  THE TABLE IS ALL EDGE
    On a 60 cm round table, almost every useful spot is near the rim.
    The goal is the spot beside the cup, where 96 mm of table remains
    ahead of the cube. A walk from the pad to the cup heads straight
    for the edge on the operator's side.
    · With the R20 FSM, every stride needs the LEAP's 125 mm of table
      ahead. The finish splits the last 39 mm into two 19.5 mm strides.
      The first lands with 115.5 mm left, the second fails its re-check
      and becomes a HOP in place, and the walk stalls 19.5 mm short of
      the cup, hopping. On radial walks the cube
      can reach about 34 % of the tabletop (EST geometry: cube treated
      as a point, runway measured to the rim).
    · With R21, a 19.5 mm stride needs 105 mm (85 + ⌈19.5⌉) and fits in
      115.5. The
      cube arrives with the full R01 margin of 20 mm plus scatter and
      slide. The reachable share rises to about 42 % (20 mm strides) and
      48 % (down to the 8 mm floor).

  A MORNING
    · 07:20. The operator sits down, opens the laptop and pours coffee.
      The weekly reflection became ready overnight. The cube waits for
      the operator to settle (the D86 presence input: the laptop lid
      opening is already a platform signal).
    · 07:24. The cube walks 179 mm toward the cup on 20 mm strides,
      chosen for precision on a small table (D107): seven of 20 mm, then
      two of 19.5 mm. Nine landings, soft on painted steel. The cube
      stops beside the cup and NUDGEs once. Under R20 it would have
      stalled 19.5 mm short with a HOP in place, which looks like a
      fault rather than a greeting.
    · On the odd morning when a landing slides long and the planner's
      position is more than 11 mm behind the truth (rarer than R20's
      p98 of 7 mm, EST), the re-check finds less table than planned.
      The FSM then shortens the stride to what fits (F179), for example
      19.5 → 18 mm with a 12 mm error, instead of turning it into a HOP.
      The cube lands about 10 mm past the goal, still inside the R02
      scatter, slide and margin, and the next look ends the walk.
    · 09:10. The sun has moved onto the table. The ToF reads shorter in
      direct sun. When the reading falls short, the cube sees less table
      and either shortens its strides or refuses to walk. It never sees
      more table than is there (B63 PASS condition). A Memory question
      that arrives now gets a NUDGE from wherever the cube is. Nothing
      walks.
    · If the table is knocked while the cube is mid-stride and it goes
      over the rim, the FSM declares the fall 79 ms after liftoff on an
      8 mm stride instead of 177 ms (F177). That leaves about 300 ms of
      the 383 ms drop to a tiled floor for G8's SAFE_HOLD. R21 makes no
      survival claim. R06's drop analysis stands unchanged.

  What Use Case 21 proves that 01-20 did not:
    · The edge sets the step. Earlier walks treated the table edge as a
      wall 125 mm away. Here, how long a stride can be depends on how
      much table is left, and the FSM, not the planner, has the final
      say.
    · Shortening beats cancelling. A stride that becomes shorter still
      arrives. A stride that becomes a HOP stalls in front of the
      operator. On a small table, that is the difference between a
      signal and a malfunction.
    · Outdoors, a sensor that under-reads fails safe but fails visibly.
      The cube's response to sun is to do less, and the product has to
      say so (D116).

  Consumer market: city flat dwellers with a balcony, terrace or small
  garden table who work, read or eat outside in season. Remote workers
  and freelancers who keep the phone indoors so the outdoor hour stays
  theirs. The tables are small, round or square, metal or mosaic, and
  nearly all edge. The design duties this segment adds:
    · sunlight on ToF (B63);
    · surface heat (painted steel in direct sun can pass 50 °C, against
      the EST temperature range of the elastomer feet and the supercap,
      D117);
    · dew and rain. v.0 has no ingress rating, so "bring it in with the
      laptop" is a product instruction until an IP review is scoped.
  No layout change in R21.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R21) to master, or
       point the routine at a single long-lived branch. (Nineteenth time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B63 share MULE-2.
  D112 (firmware) Adopt FSM v0.6: cubiq_fsm_start_stride(); cam level,
       flight and runway follow the stride (F176-F178); a stride that
       does not fit is shortened by partial decock to ≥ 8 mm before it is
       downgraded (F179). cubiq_fsm_start() and cubiq_plan unchanged
       (F180). Closes the FSM half of D106.
  D113 (firmware, v.2) One flight clock. The planner's stride config takes
       its flight from cubiq_fsm_stride_flight_us(). Retire the 84,000 µs
       swing constant (F182). Keep T_FLIGHT_LEAP_US (117,743) for v.0/v.1
       until B32, since it errs safe.
  D114 (firmware, WALK driver) The turn floor (F181), option (b): the
       loop gives the FSM the shortest stride whose flight carries the
       requested turn within the R17 budget, and F179 does not shorten
       below it. Option (a), budgeting every stride's turn on the 8 mm
       flight, is recorded and rejected for cost: 3.93° per stride.
  D115 (G12) Confirm the status quo: strides ≥ ~29.5 mm feed G12 as
       LEAP samples through its existing ±15 % window (F183). The
       alternative is to record only full-length LEAPs.
  D116 (product copy) Outdoor use: the cube does less in direct sun and
       says so in the guide. No new signal.
  D117 (hardware review) Surface temperature range for the feet and the
       supercap, now that a use case puts the cube on sun-heated metal.
       Measured on MULE-2 with B63.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D106 (spec half closed here), D107-D111.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R22) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board. B55 and B58-B63 when a MULE-2 top cap exists.
  · If not:
      – The WALK driver in cubiq_loop (carried from R19 §12 and R20 §11):
        call cubiq_stride_plan per look, set the heading target, apply
        D101, start each stride with cubiq_fsm_start_stride(), pass the
        turn floor (D114 b), and read back the shortened length when F179
        fires. Re-run R20 §04 through the full C loop with the R17 fuzz
        invariants and the R21 K1-K8.
      – D113: re-run the R20 grid on the FSM clock and report the change
        in pivots and path.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 22, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R21
================================================================================
