================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R17
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R17
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-07
VERSION:  0.17 — THE WHEEL IN THE LOOP
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R16.md (2026-11-10 … 2026-12-04)
================================================================================

R17 is the seventeenth development cycle of the v.0 actuated haptic
notification device: the desk object that NUDGEs, HOPs and LEAPs today,
and is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) and D64 (which class earns a JUMP) are still open, so
R17 follows R16 §11's "if not" list. Its first item was to wire the R16
wheel region into the main loop, with the energy check before the
gesture starts, and to re-run the loop suites. R17 does that, and adds
the heading the wheel needs a reason to turn toward. There are nine
results.

  1. WITH THE WHEEL OFF, THE LOOP IS STILL R16 (F145). The R13 and R14
     test drivers, built against the R16 loop and against this one,
     print byte-identical output: five streams, 30,694 bytes, scenarios,
     fuzz and the clock-truth experiment. A v.0 or v.1 build loses
     nothing.
  2. DONE WAITS FOR THE WHEEL (F146). A HOP that touches down early
     leaves the wheel braking for up to ~30 ms after the FSM is already
     at rest. Without this rule, a queued cohort ping starts its SETTLE
     under brake torque. That breaks R16's Y5 for 31 ticks (mutant M6).
     DONE, and with it the next gesture, now waits until the wheel stops.
  3. CORRECTION TO R16 F142: THERE IS NO PRECHARGE TO ADD TO (F147).
     R16 said the turn's energy "must be added to the HOP's precharge".
     The precharge already fills the supercap to 5.0 V before every HOP.
     So the turn spends what the stroke leaves above 3.0 V:
     budget = 640 mJ − 1.25 × HOP pulse. At the R04 coil target (km 1.5)
     that is 466 mJ, enough for any HOP turn. At the coil's worst case
     (km 0.7) it is 0 mJ, and the wheel cannot turn at all. The coil and
     the wheel motor have to be chosen together.
  4. THE BUDGET IS CHECKED ON THE SHORTEST FLIGHT (F148). A LEAP that the
     runway re-check downgrades flies as a HOP, and the same turn then
     costs 2.22× as much (τ³). A budget checked on the LEAP flight would
     have drawn 243 mJ from a 150 mJ budget (mutant M7). R17 checks every
     request on the HOP flight. That is R16's F138 rule ("plan on the
     gesture that flies"), applied to energy.
  5. A LIFT ENDS IN A RE-AIM, NOT A SNAP (F149). When the cube is picked
     up and put down facing somewhere new, its first heading fix starts
     a slow re-aim at ≤ 3° per flight (D87). It does not snap round
     11.56° on its next HOP.
  6. THE HEADING IS BOOKED FROM WHAT WAS TURNED (F150). An early
     touchdown turns 6.17° of a planned 10°. The estimate moves by 6.17°,
     not 10°. Booking the plan instead (mutant M9) leaves a 3.8° error
     that nothing corrects until the next fix.
  7. THE MEASUREMENT, NOT THE WHEEL, LIMITS THE HOLD (F151). R16's 3.9°
     (p95) assumed the cube knows its heading exactly. Through the real
     loop, with a noisy ToF table-edge fix: worst error over 30 days
     (p95) is 4.3° at σ 0.5°, 5.4° at 1°, 8.5° at 2° and 11.5° at 3°.
     Energy rises from 31 to 375 mJ a day, because a noisy fix makes the
     wheel chase noise. B56 now has to measure the fix noise itself
     (σ ≤ 1°). A 1° dead band halves the number of turns at almost no
     cost in heading.
  8. RAM 27,216 B (F152). R16 estimated 26,120 B. The extra 1,096 B is
     mostly the new per-flight turn report in each of the 64 outbox
     slots. That is D82's telemetry, and it is worth the space.
  9. Use Case 17 — THE REACH: an operator who uses a wheelchair, has
     reduced reach on the left side, and shares a kitchen table with a
     carer who moves things to wipe it down. The cube's greeting has to
     land toward the hand that can reach it. It is the first use case
     where the heading comes from the operator's body rather than from
     the room or the furniture.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server, app or contract code was changed.
Inputs marked EST are placeholders until they are measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md   read in full. §02 the
    region and Y1-Y6, §04 F142 (energy; its last bullet is corrected by
    F147) and F143 (heading), §09 the RAM estimate (corrected by F152),
    §10 D82-D87, §11 the R17 scope this report follows.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R04.md   §02 F14/F15 (the
    HOP pulse table by coil km and the 80 mF supercap, 640 mJ window).
    F147 is built on it.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md, -R14.md   the loop,
    its DONE report, the pass's IDLE test (`!has_active`), G4b's 5 s gap.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-16.
  firmware/cubiq/*.c, *.h (R11-R16) and every earlier CUBIQ script.
    scripts/cubiq-r16-yaw.py was run before any change (PASS).

Parallel CUBIQ work (other branches, read this cycle):
  `claude/tender-turing-3p70le` (2026-12-06) is another restart from
  `master`. It holds R01 plus a fresh "R02" with the use case "The
  Kitchen Table, Two Cities Apart". There is no 2026-12-05 run. This run
  started from `master` and fast-forwarded onto
  `claude/tender-turing-gpd68n` (R16), so this branch holds R01 → R17 in
  order. Use-case titles were collected from every CUBIQ document on all
  118 remote tender-turing branches (208 heading lines). None of them
  covers reach, wheelchairs or one-sided weakness.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". Use Case 17 makes the
                                          space the operator's own reach
                                          envelope.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §01 PRESENCE and the operator's
                                          psychological depth profile.
                                          D93's reach-side setting is an
                                          operator preference stored with
                                          the profile. It is not inferred.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". R16 added direction.
                                          R17 sends it: each flight's DONE
                                          now reports the requested turn,
                                          the achieved turn, the touchdown
                                          yaw rate and why (D90).
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in." F151 adds a
                                          limit: the cube only knows its
                                          heading as well as it can measure
                                          the edge of the table.

PROCESS NOTE — CONTINUITY, S-2 (fifteenth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so nothing
  is spent, no server code is changed, and no product decision is
  assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R17
--------------------------------------------------------------------------------

  F145 Wheel off = R16, byte for byte (5 streams).                     §02
  F146 DONE waits for the wheel; Y5 holds through the loop.            §02
  F147 CORRECTION (R16 F142): turn budget = window − stroke.           §03
  F148 Budget checked on the HOP flight (τ³ = 2.22×).                  §03
  F149 First fix after a lift = re-aim (3°/flight).                    §04
  F150 Heading books the achieved turn.                                §04
  F151 Heading hold with a noisy fix: table; B56 must measure σ.       §04
  F152 RAM 27,216 B (R16 estimate low by 1,096 B).                     §09
  F153 Use Case 17 — THE REACH.                                        §08

  FILES  CHANGED firmware/cubiq/cubiq_loop.h, cubiq_loop.c (the wheel
         config, the region on the enter hook, request_turn, book_turn,
         the energy limit, the F146 rest rule, D82 fields on DONE; +200
         lines, all inert with wheel.on = 0). NEW firmware/cubiq/
         cubiq_r17_test.c (scenarios w1-w8, the hold experiment, fuzz
         W1-W7). NEW scripts/cubiq-r17-wheel-loop.py. CHANGED
         scripts/cubiq-r13-loop.py and cubiq-r14-clock-pass.py (one line
         each: the loop now links cubiq_yaw.c). CHANGED
         scripts/cubiq-r16-yaw.py (its "loop unchanged" check now covers
         the FSM and the contract; F145 replaces it for the loop).
         Unchanged: cubiq_fsm, cubiq_yaw, cubiq_g12, the contract,
         decide(), and all server and app code.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r17-wheel-loop.py 5000
  (gcc, clang, Node 22, Python 3.11+; about 2 min including the R16 →
  R14 → R13 regression chain; deterministic.)

--------------------------------------------------------------------------------
02 // THE WIRING (F145, F146)
--------------------------------------------------------------------------------

  WHAT WAS ADDED
    cubiq_loop gains a cubiq_wheel_cfg (on, Km, budget, re-aim step, dead
    band), the cubiq_yaw region, a heading estimate and a target. Five
    calls go to the driver:
      cubiq_loop_set_wheel        configuration, before the first signal
      cubiq_loop_heading_target   D86/D93: where the cube should face
      cubiq_loop_heading_fix      D85: the ToF edge fit, or UNKNOWN after
                                  a lift (G7)
      cubiq_loop_wheel_cmd        torque for the wheel driver, every tick
      cubiq_loop_wheel_busy       1 while a turn is planned or running;
                                  the driver ticks at 1 kHz until it is 0
    The region rides on the loop's existing FSM enter hook (R16 F136).
    The turn request is made in start(), immediately before
    cubiq_fsm_start(), so it belongs to exactly one gesture (R16 F141).
    decide() is untouched: the wheel never changes WHAT a signal earns,
    only which way the cube faces while it performs it.

  F145 — THE WHEEL-OFF LOOP IS R16
    Every addition is behind wheel.on. The R16 sources were taken from
    git (a31db4c), and the R13 and R14 drivers were built against both
    trees:
      cubiq_r13_test scen            14,101 bytes   identical
      cubiq_r13_test fuzz 1 300         127 bytes   identical
      cubiq_r14_test scen            13,937 bytes   identical
      cubiq_r14_test fuzz 1 300         122 bytes   identical
      cubiq_r14_test truth 1 20       2,407 bytes   identical
    The R14 → R13 pass scripts also pass unchanged, apart from the one
    line that links cubiq_yaw.c.

  F146 — DONE WAITS FOR THE WHEEL
    The loop reports DONE, clears has_active and lets the next gesture
    start as soon as the FSM is at rest. With a wheel that is too early.
    A HOP that touches down at 55 % of its flight (w4) lands with the
    wheel near 2,900 rpm (3,336 rpm planned peak). The region brakes it
    at full torque, and that takes 28 ms after the FSM has reached IDLE:
        FSM at rest 1,261 ms · wheel at rest and DONE 1,289 ms
    In w3 a cohort ping is queued behind that HOP. Its SETTLE would start
    at 1,261 ms, with 6 mN·m of brake torque still on the wheel. That is
    a breach of Y5 ("no torque during SETTLE or NUDGE"). Mutant M6 shows
    31 such ticks, and the fuzz catches it in 30 of 2,000 runs.
    The rule: with the wheel on, "at rest" means FSM at rest AND wheel
    stopped. One line in cubiq_loop_tick().
    A related path is masked, not removed. A turn request made while the
    wheel is still braking would be lost. Under the default policy, G4b's
    5 s ballistic gap means no HOP can start within 28 ms of another, so
    it cannot happen today. F146 closes it anyway, and the loop counts
    any lost request (turns_lost, W7: 0 in every run).

  SCENARIOS (cubiq_r17_test scen; gcc and clang outputs identical)
      w1  HOP, 5° correction         turned 4.998°, 62.0 mJ, heading −0.002°
      w2  LEAP → HOP by re-check,    request clipped to 7.772° on the HOP
          150 mJ budget              flight; turned 7.770°; 149.9 mJ (F148)
      w3  short touchdown + ping     6.787° of 11°, 266 °/s at touchdown;
                                     the SETTLE starts after the wheel stops
      w4  short touchdown, no fix    heading −10° + 6.170° = −3.830° (F150)
      w5  90° re-aim                 30 HOPs × 2.998°, 22.3 mJ each, ≈669 mJ
                                     (R16 F143 predicted 30 flights, 670 mJ)
      w6  lifted, 40° off            re-aim set; first turn 2.998° (F149)
      w7  v.1 + wheel, rare badge    LEAP (D64 still gates JUMP); 3° step
      w8  wheel off                  no request, no torque, DONE as in R16

--------------------------------------------------------------------------------
03 // THE ENERGY CHECK (F147, F148)
--------------------------------------------------------------------------------

  F147 — CORRECTION TO R16 F142: WHAT THE STROKE LEAVES
    R16 F142's last bullet said the turn's energy "must be added to the
    HOP's precharge (R04, R08 §05 timing)". But the precharge is not
    sized per gesture. It charges the 80 mF supercap to 5.0 V before
    every HOP (R04 F15), and the cell recharges it at 0.5-1.0 W. Nothing
    refills it during a 90 ms flight. So the turn can only use what the
    stroke leaves above the 3.0 V floor:
        budget = 640 mJ − 1.25 × HOP pulse     (1.25: driver loss, R04)

      coil km   HOP pulse   budget    HOP turn limit at wheel Km
      (N/√W)    (mJ)        (mJ)      2.0       2.8       4.0
      0.7        513           0      0.00°     0.00°     0.00°
      1.0        269         303      7.90°    11.06°    11.56°
      1.5        139         466      9.79°    11.56°    11.56°
      2.0         94         523     10.37°    11.56°    11.56°

    · At the R04 coil target (km ≥ 1.5) and R16's wheel target
      (Km ≥ 2.8), every HOP turn up to the torque limit fits. That is the
      R17 default (466,250 µJ, EST).
    · At the coil's worst case the HOP pulse uses the whole window, and
      the wheel cannot turn at all. B1 (coil km) and B55 (wheel Km) are
      one decision, not two (D89).
    · The cell itself is not the limit: heading hold costs 30-60 mJ a day
      (F151) against roughly 4 kJ in a 300 mAh cell. Only the per-flight
      supercap budget matters.

  F148 — CHECK ON THE SHORTEST FLIGHT
    Turn energy goes as ψ²/τ³ (R16 F142). A request is made when the
    gesture is decided, but the gesture may be downgraded before it flies
    (R16 F138). A LEAP that the runway re-check turns into a HOP flies
    90 ms instead of 118 ms, and the same turn costs (118/90)³ = 2.22×
    as much. So request_turn() clips every request to the energy limit
    on T_FLIGHT_HOP_US, the shortest flight any turning gesture can still
    become:
      w2 (budget 150 mJ): limit on the HOP flight 7.772°. The LEAP is
         downgraded, the HOP flies, and the turn draws 149.9 mJ.
      M7 (limit on the decided LEAP's flight): the request becomes 9.9°
         (the LEAP cap). The HOP flies it and draws 243 mJ of 150. It is
         caught by w2 and by the fuzz (W4 in 2 of 2,000 runs).
    On a LEAP that does fly as a LEAP, the clipped turn costs 45 % of the
    budget. That margin is the price of not knowing in advance which
    gesture will fly.
    The integer limit is checked against the float formula over 36 cases
    (Km 2.0-4.0, budgets 10-640 mJ, HOP and LEAP). The worst difference
    is 5 mdeg, and the C value always rounds down: the C never allows
    more energy than the budget.

--------------------------------------------------------------------------------
04 // THE HEADING (F149, F150, F151)
--------------------------------------------------------------------------------

  THE RULE (request_turn, in start())
    error = wrap(target − heading)
      |error| ≤ band              no turn; a re-aim in progress ends here
      re-aim in progress          clip to ±step (3°, D87)
      otherwise (correction)      the full error
    then clip to the energy limit (F148). The region clips again to the
    flight's physics and policy caps (R16). A re-aim starts when the
    target moves by more than one step (D86/D93), or with the first fix
    after a lift (F149).

  F149 — AFTER A LIFT
    G7 knows when the cube is in a hand. The driver then sets the heading
    to UNKNOWN, and no turn is requested until a fix arrives. If that
    first fix is more than one step from the target, the loop treats it
    as a re-aim, not a correction. In w6 the cube is put down 40° off and
    turns 2.998° on its next HOP. With the rule removed (M8 also removes
    it), it would turn 11.56° on that HOP. That is the largest single
    turn the cube can make, done right after someone has set it down.

  F150 — BOOK WHAT WAS TURNED
    book_turn() adds the region's achieved_mdeg to the heading when the
    turn ends. In w4, a touchdown at 55 % turns 6.170° of a 10° plan, and
    the estimate is −3.830°, which is correct. M9 books the plan instead
    and reads 0°, a silent 3.8° error until the next fix. The hold
    experiment below fixes the heading before every flight, so it cannot
    see M9. The scenario check catches it.

  F151 — HEADING HOLD THROUGH THE REAL LOOP
    R16 F143 modelled the hold in Python with perfect knowledge of the
    heading. R17 runs the C loop: 200 cubes × 30 days × 8 HOPs. Before
    each HOP there is a fix (true heading + Gaussian noise σ). After each
    flight, the true turn = achieved × (1 ± 3 %) + landing slip
    N(0, 1.04°) (EST, R10).

      fix σ   band    worst p50   worst p95   end p95   turns/flight   mJ/day
      0.5°    0.0°     3.44°       4.33°       2.13°       1.00         31.5
      0.5°    1.0°     3.61°       4.49°       2.27°       0.45         30.6
      1.0°    0.0°     4.37°       5.39°       2.89°       1.00         61.6
      1.0°    0.5°     4.39°       5.38°       2.76°       0.77         61.4
      1.0°    1.0°     4.40°       5.44°       2.76°       0.57         60.0
      1.0°    2.0°     4.61°       5.65°       3.18°       0.28         52.4
      2.0°    0.0°     6.84°       8.45°       4.52°       1.00        182.4
      2.0°    1.0°     6.84°       8.47°       4.52°       0.74        181.0
      3.0°    0.0°     9.42°      11.48°       6.57°       1.00        375.2
      3.0°    1.0°     9.42°      11.49°       6.57°       0.82        374.2
      (full 16-row table in the script output)

    · With a perfect fix this matches R16 (3.9°). With a real fix, the
      fix sets the floor. Each correction aims at where the fix SAYS the
      cube is, so the measurement error is carried into the next
      heading.
    · Energy grows with σ² (each correction is ψ², and ψ is mostly noise).
      At σ 3° the wheel spends 375 mJ a day mostly chasing measurement
      noise.
    · R16's B56 pass criterion (heading error p95 ≤ 3° after 100 flights)
      corresponds to "end p95". That passes at σ ≤ 1° and fails at 2°.
      B56 must therefore report the noise of a single fix, not only the
      end result (D91).
    · The dead band: at σ 1°, a 1° band cuts the number of turns from
      1.00 to 0.57 per flight and costs 0.05° of worst-case heading.
      Fewer wheel runs means less wear and fewer chances for the wheel
      to be heard (R07's acoustic budget). D91 proposes 1°.
    · A better estimator can help more than a better band. If the
      booked turn is blended with the fix (a complementary filter)
      instead of overwritten by it, noise from a single fix stops
      reaching the wheel. That is proposed for R18.

--------------------------------------------------------------------------------
05 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r17-wheel-loop.py 5000
  0. BUILD + SCENARIOS gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                      -Werror. w1-w8 identical across compilers; every
                      expectation met; W-counters 0. PASS.
  1. F145             R13/R14 drivers against R16 and R17 loops: 5 of 5
                      streams identical. PASS.
  2. ENERGY           36 integer-vs-float cases, worst 5 mdeg, never over
                      budget; budget table. PASS.
  3. HOLD             16 configurations × 200 runs × 30 days: 0 invariant
                      breaches; band saves energy. PASS.
  4. MUTATIONS        M6 DONE before the wheel stops · M7 budget on the
                      decided flight · M8 re-aim not stepped · M9 heading
                      from the plan. 4 of 4 caught by the scenarios; the
                      fuzz alone catches M6 and M7 (M8 and M9 change
                      behaviour, not safety, so no fuzz invariant sees
                      them; the scenarios do).
  5. FUZZ             5,000 random runs (v.0/v.1, budgets 0-200 mJ or
                      466 mJ, Km 2.0-4.0, runways, early / late / overrun
                      flights, second signals mid-gesture, target changes,
                      lifts): W1 spin-up only in flight · W2 |T| ≤ 6 mN·m
                      · W3 no torque in SETTLE/NUDGE · W4 energy ≤ budget
                      · W5 no torque with the region idle · W6 reported
                      turn within its request · W7 no lost request. 6,981
                      turns, 2,264 short touchdowns, 192 energy clips;
                      0 failures; gcc = clang. PASS.
  6. SANITIZERS       gcc ASan + UBSan: scenarios, fuzz 1,000, hold 10 ×
                      30 days. PASS.
  7. REGRESSION       cubiq-r16-yaw.py 5000 (and through it cubiq-r14-
                      clock-pass.py → cubiq-r13-loop.py, cubiq-r09/r10-
                      contract-check.ts, cubiq-r15-server-clock.ts): PASS.
                      git diff against R16 for cubiq_fsm, cubiq_yaw,
                      cubiq_g12, src/shared/cubiq, server, client: empty.
  RESULT: PASS.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R16 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `python3 -I scripts/cubiq-r17-wheel-loop.py 5000`.
                F145 becomes a standing rule: a feature behind a flag is
                proven inert by building the previous tree's drivers
                against the new code and comparing their output byte for
                byte.
  B55  REVISED  (wheel bench) adds: brake time from peak speed after a
                simulated touchdown (F146 assumes ≤ 40 ms).
  B56  REVISED  reports the per-fix heading noise σ of the ToF edge fit,
                as well as the end result. PASS: σ ≤ 1.0° per fix AND
                heading error p95 ≤ 3° after 100 flights (F151).
  B58  NEW      One supercap, coil and wheel (MULE-2): charge to 5.0 V,
                HOP stroke, then the largest turn the F147 budget allows,
                10 times at each of 20 °C and 0 °C. Measure the lowest cap
                voltage, the turn achieved against the plan, and the
                coil km and wheel Km on the same unit. PASS: never below
                3.0 V; turn within ±0.5°; the budget computed from the
                measured km covers the measured turn energy.
  MULE allocation: B58 shares MULE-2 with B55. No new custom part.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R17 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so (F145). A v.0 build has wheel.on
                  = 0, and its loop behaves exactly as in R16.
  v.1 LONG JUMP   Neutral. D64 still keeps JUMP out of decide() (w7), and
                  R16's JUMP turn cap of 0 stays. F148's "shortest flight"
                  rule covers a JUMP that becomes a LEAP or a HOP on
                  partial decock.
  v.2 SWINGS      Helped, directly. The cube now holds a heading in C,
                  through the same loop that decides its gestures. That is
                  the input the traverse planner needs. A swing-hop toward
                  a goal is the same request_turn() with a target that is
                  recomputed on every hop from the ToF fit. The planner is
                  the R18 item.
  v.3 LEVITATION  Helped. F146 ("not at rest while anything still spins")
                  and F147 ("the actuator budget is what is left after the
                  main actuator") both carry over to a hovering body with
                  a lift system and an attitude wheel on one store.
  PLATFORM        No contract change. D90 adds four fields to the
                  operator-private DONE report (R09 F74). D93 joins D77,
                  D80 and D86 as candidates for contract v0.7.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 17 — THE REACH
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 61, retired secondary-school
  geography teacher. A stroke two years ago left reduced strength and
  reach on the left side. Uses a wheelchair indoors, and works, reads
  and eats at the kitchen table, pulled up to its long side. A carer
  visits mornings and evenings and wipes the table down after each meal.
  The operator joined LOT® during rehabilitation, for the daily Memory
  questions, and keeps a small cohort of former colleagues. The cube is
  a v.2 on its home pad at the table, about 30 cm in front of the
  operator and slightly to the right: the comfortable edge of the right
  hand's reach.
  A design hypothesis, not a clinical claim: for this operator, an
  object that comes toward the hand that can reach it is an invitation.
  An object that faces the weak side, or lands just out of reach, is a
  small failure to be reached for.

  AS v.0/v.1 WOULD SHIP IT (no wheel)
    The greeting LEAP (Use Case 01) closes 40 mm along the cube's +x
    axis. That only helps if +x points at the operator's right hand.
    Twice a day the carer lifts the cube and the pad to wipe the table,
    and puts them back by eye. After each wipe the cube faces somewhere
    new, often 20-40° off. Between wipes, landing slip adds to that.
    About half the time the LEAP's 40 mm go across the table rather than
    toward the right hand. Sometimes they go toward the left side, which
    is exactly where the operator cannot reach. Nothing has failed, and
    nobody would think to file a bug. The cube just becomes something
    that sometimes ends up further away.

  AS R17 PROPOSES (v.2, wheel in the loop, D88-D93)
    · The reach side is set once in the app: "Face my right hand"
      (D93). It is a stored preference, not inferred, and it overrides
      the station hint (D86).
    · The carer lifts the cube. G7 sees the hand, and the heading becomes
      UNKNOWN. On the table again, the next look (the ToF edge fit before
      a HOP, D85) finds it 35° off. That first fix starts a re-aim, not a
      correction (F149). There is no 11° snap on the first HOP after the
      carer has just set it down. The cube comes round 3° per flight,
      too little to see on any one flight. Within about a dozen flights,
      roughly a day and a half, it faces the right hand again. Then the
      evening wipe starts it over.
    · Between wipes, every HOP the cube was going to make anyway carries
      a correction of a degree or two. Its heading stays within about
      5° (F151, at a fix σ of 1°).
    · When the Memory question is ready in the morning, the NUDGE goes
      through the table into the operator's forearms, which rest on it.
      When the session opens, the LEAP lands 40 mm closer to the right
      hand, inside the reach envelope rather than at its edge.
    · Each flight's DONE reports the requested turn, the achieved turn
      and why (D90). Weeks of these reports show the cube re-aiming twice
      a day, every day. That is the carer's routine seen from the cube.
      The data is operator-private (R09 F74). It is visible to the
      operator, and to the carer only if the operator chooses to share
      it.
    · None of this needs a new sensor. The look, the gyro and the wheel
      are already in v.2. The preference is one setting.

  What Use Case 17 proves that 01-16 did not:
    · The heading can come from the operator's body. Use Case 16 took it
      from the furniture (which arm of the desk), 01-15 from the room.
      Here it is a fixed side of the operator, chosen by the operator.
    · Most re-aims are caused by other people. The cube is moved twice
      a day by someone tidying the table, not by its own slip. F149 is
      what makes that tolerable: the cube turns back slowly and never
      jerks round right after a hand has set it down.
    · 40 mm can be a reason to buy. For most operators the greeting is a
      gesture. For an operator with limited reach, 40 mm toward the good
      hand is the difference between an object that comes to you and one
      you have to reach for.
    · The telemetry is about care, and it stays private. The turn
      reports show the household's routine. They go only to the
      operator, and further only if the operator chooses.

  Consumer market: operators with limited or one-sided reach. That
  includes stroke survivors, people with arthritis, MS or Parkinson's,
  wheelchair users at tables of standard height, and older adults who
  have moved their desk life to the kitchen table. Also the households
  around them: carers, partners, and home-care services whose visits
  include tidying. It is the first segment in this series defined by the
  operator's own body. It brings a design duty with it: the reach-side
  setting has to be reachable from the cube's own settings flow in the
  app, with large targets and no multi-step gestures. It is noted here
  for the app team, with no app change in R17.

--------------------------------------------------------------------------------
09 // MASS BUDGET AND FIRMWARE RAM
--------------------------------------------------------------------------------

    Mass unchanged: v.0 108.7 g (margin 11.3 g). v.2 116.2 g (margin
    3.8 g).
    F152 — Firmware RAM (x86-64 host build, the same basis as R14 and
    R16): sizeof(cubiq_loop) = 27,216 B. R16 §09 estimated 25,984 +
    136 = 26,120 B, counting only the region. The other 1,096 B:
    16 B of turn report (D90) in each of the 64 outbox slots (1,024 B),
    plus the wheel configuration, heading, target and counters (72 B).
    If an MCU needs the space back, the turn report could be packed to
    6 B (int16 request, int16 turn, int8 rate/16, int8 reason). That
    would save 640 B. Not proposed until a target MCU is chosen.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R17) to master, or
      point the routine at a single long-lived branch. (Fifteenth time.)
  D41 FIRST SPEND: still open from R08. B55 and B58 share MULE-2.
  D88 (firmware) Adopt the R17 loop wiring: cubiq_wheel_cfg, off by
      default; the region on the loop's enter hook; requests made in
      start(), so each belongs to one gesture.
  D89 (hardware) Choose the coil and the wheel motor together: turn
      budget = 640 mJ − 1.25 × HOP pulse (F147). Coil km ≥ 1.5 and wheel
      Km ≥ 2.8 give the full HOP turn. Coil km ≤ 0.7 leaves no turn.
  D90 (firmware + uplink) DONE waits for the wheel (F146). DONE carries
      turn_req, turn, td_rate and turn_reason (R16 D82), operator-private.
  D91 (behaviour + test) Heading dead band 1.0° (F151). B56 passes on the
      per-fix noise (σ ≤ 1.0°) as well as the end result.
  D92 (behaviour) The first fix after a lift is a re-aim at ≤ 3° per
      flight, never a full-limit correction (F149).
  D93 (contract v0.7, optional) A reach-side heading preference set by
      the operator ("face my right / left hand / straight ahead"). It
      overrides the station hint (D86). It is stored with the operator's
      profile and is never inferred.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87 (D82 implemented by D88/D90).

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R18) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and
    B53 on a dev board. B55 and B58 when a MULE-2 top cap exists.
  · If not:
      – The heading estimator: blend the booked turn with the fix (a
        complementary filter) instead of overwriting the estimate. Re-run
        F151. The goal is the σ 0.5° row's energy at σ 1-2°.
      – The v.2 traverse planner in C on top of request_turn(): ToF edge
        fit → goal bearing → swing-hop with an aim. Re-run R10's traverse
        (p98 < 15 mm) through the loop with the wheel on.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 18, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R17
================================================================================
