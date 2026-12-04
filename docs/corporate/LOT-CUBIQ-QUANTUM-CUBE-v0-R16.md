================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R16
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R16
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-04
VERSION:  0.16 — THE TURN IN THE AIR
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R15.md (2026-11-10 … 2026-12-02)
================================================================================

R16 is the sixteenth development cycle of the v.0 actuated haptic
notification device: the desk object that NUDGEs, HOPs and LEAPs today,
and is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) and D64 (which class earns a JUMP) are still
unanswered, so R16 works from R15 §11's "if not" list. Its first item
was FSM v0.5: the v.2 reaction-wheel states and the turn-hop. That item
had been deferred four times (R12-R15). It was the oldest open item on
the road to horizontal surface swings. R16 does it. There are nine
results.

  1. THE WHEEL IS A SECOND REGION, NOT NEW FSM STATES (F136). R10-R15
     planned SPIN-UP and BRAKE as FSM states. That would split FLIGHT,
     and FLIGHT holds the overrun and fall logic (R12 F97). So the wheel
     runs as its own small state machine beside the FSM, driven by the
     FSM's state entries. It may only command torque while the FSM is in
     the air. cubiq_fsm.c is byte-for-byte unchanged.
  2. CORRECTION TO THIS CYCLE'S FIRST DRAFT: THE SIGN (F137). The first
     C draft applied wheel torque in the direction of the wanted turn.
     The body turns the OTHER way. Every C self-test passed, because the
     tests and the code shared the same mistaken convention. A separate
     float rigid-body model (part 2 of the script) caught it on the first
     run: −5.001° against +4.998°. This is now a rule for B23.
  3. THE TURN IS PLANNED ON THE GESTURE THAT FLIES (F138). A LEAP that
     the runway re-check downgrades to a HOP has a 90 ms flight, not a
     118 ms one. The turn is planned when FLIGHT starts, from the gesture
     the FSM actually fired (s5: 11.56° on the HOP, not the LEAP's 9.9°).
  4. A TURN IN THE AIR ROTATES THE TUMBLE AGAINST THE FACES (F139). The
     tumble that G12 measures stays fixed in space while the body turns
     under it. A float model shows the axis moves by exactly the turn
     (5.000° for 5°, 20.000° for 20°). G12's limits assume a tumble
     parallel to a face, which means an edge-first landing. So JUMP turns
     are 0 until a drop test (B57) measures corner-first landings. LEAP
     turns stay inside R10's ±9.9° (17 % of the tumble goes into roll).
  5. EARLY TOUCHDOWN IS HARMLESS (F140). A landing at −15 % of nominal
     flight keeps 99.2 % of the turn and scuffs the table by 0.025°. Even
     the worst case (touching down at peak wheel speed, which needs a
     flight half its nominal length) scuffs 1.6°. A touchdown is detected
     three independent ways. The 10-90 % window from R10 stays.
  6. A TURN REQUEST BELONGS TO ONE GESTURE (F141). If the gesture ends
     without flying (SETTLE, NUDGE, a G7 abort, SAFE_HOLD), the request
     is dropped. It never turns a later, unrelated HOP. The fuzz test
     found 0 stale turns in 20,000 gestures, and a mutant that keeps the
     request is caught.
  7. TURN ENERGY GOES AS ψ²/τ³ (F142). The largest HOP turn (11.56°)
     costs 332 mJ at a motor constant of 2.8 mN·m/√W (EST). That is half
     of the supercap's 640 mJ window. A 2° correction costs 10 mJ. The
     same turn costs 45 % as much on a LEAP. Small turns, spread over
     many flights, cost far less than a few large ones.
  8. HEADING HOLD (F143). Without a wheel, landing slip makes a v.0's
     heading drift: p95 31.7° after 30 days at 8 flights a day. With one
     correction per flight it stays within 3.9° (p95 of the worst over
     30 days). A 90° turn done at ≤ 3° per HOP takes 30 flights and
     670 mJ in total. That is about four days, one turn too small to see
     per flight.
  9. Use Case 16 — THE CORNER DESK: an illustrator at an L-shaped desk
     whose work moves between the screen arm and the drafting arm over
     weeks. The cube turns toward the arm that has been in use, slowly,
     like a plant turning toward a window. It is the first use case that
     needs the v.2 wheel, and the first defined by the shape of the
     furniture.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server, app or contract code was changed.
Inputs marked EST are placeholders until they are measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R15.md   read in full. §07
    (FSM v0.5 deferred for the fourth time), §10 D78-D81, §11 the R16
    scope this report follows.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R10.md   §04 F82 in full: the
    reaction wheel (D52), its inertia, the "torque, not inertia" rule,
    foot friction of 10 mN·m against 6 mN·m, the ±9.9° aim clip, the
    traverse re-run and risk B37. R16 is the firmware for that section.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md       R01 §00-§07 (the
    single-hop primitive, the four gestures, the roadmap, and Use Cases
    01-15). Use Case 01's LEAP "closes 40 mm of desk distance toward
    their keyboard". That only works if the cube faces the keyboard. F143
    is about that sentence.
  firmware/cubiq/cubiq_fsm.[ch] (v0.4.1), cubiq_g12.[ch], cubiq_loop.c,
  and every earlier CUBIQ script. Before and after writing,
  scripts/cubiq-r14-clock-pass.py 300 and the R09/R10/R15 TypeScript
  checks were run. All passed (§05).

Parallel CUBIQ work (other branches, read this cycle):
  `claude/tender-turing-mp8c0m` (2026-12-03) is another restart from
  `master`. It holds R01 plus LOT-CUBIQ-DEV-REPORT-02-20261203.md
  ("cycle 02", Use Case "The Distant Kitchen"). That is the eighth
  "cycle 02" written in parallel to this R-series. This run started from
  `master` and fast-forwarded onto `claude/tender-turing-6m3364` (R15),
  so this branch holds R01 → R16 in order. Use-case titles were collected
  from every CUBIQ document on all remote tender-turing branches
  (197 heading lines). "corner" appears in none of them.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "a tangible cubic shape in
                                          the mind … the experience is
                                          spatial, not flat." A cube that
                                          faces you is spatial in a way a
                                          screen icon can't be. F143 keeps
                                          the facing from wandering.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §01 PRESENCE (location context
                                          per session) and §02 the session.
                                          The app already knows which
                                          device a session runs on. D86
                                          turns that into a heading hint.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync: "haptic
                                          preference — pressure, duration,
                                          cadence". R16 adds direction.
                                          The achieved turn and the
                                          touchdown yaw rate are reported
                                          with every flight (D82).
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in." The furniture
                                          is part of that field: two arms
                                          of an L-shaped desk are two
                                          directions.

PROCESS NOTE — CONTINUITY, S-2 (fourteenth time)
  Every scheduled run starts from `master`, which still holds only R01.
  Some runs continue the R-series. Others restart it ("cycle 02"). D0
  (merge one CUBIQ branch to master, or point the routine at one
  long-lived branch) is still the fix. Scheduled runs have no live
  input, so nothing is spent, no server code is changed, and no product
  decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R16
--------------------------------------------------------------------------------

  F136 The wheel is an orthogonal region; FSM v0.4.1 unchanged.        §02
  F137 CORRECTION (R16 draft): wheel torque sign. Caught by physics.   §02
  F138 The turn is planned on the gesture actually flown (Y6).         §02
  F139 Turning in the air rotates the tumble under the faces.          §03
       JUMP cap 0 until B57; LEAP cap 9.9°.
  F140 Early touchdown: three detection paths; harmless at −15 %.      §03
  F141 A request lives for one gesture.                                §02
  F142 Energy ∝ ψ²/τ³; Km decides the motor; 2.31 V < 3.0 V floor.     §04
  F143 Heading: v.0 drift vs v.2 hold; the slow 90° re-aim.            §04
  F144 Use Case 16 — THE CORNER DESK.                                  §08

  FILES  NEW firmware/cubiq/cubiq_yaw.h, cubiq_yaw.c (the region; C99, no
         malloc, no float, 335 lines together). NEW firmware/cubiq/
         cubiq_r16_test.c (limits, scenarios s1-s11, invariant fuzz). NEW
         scripts/cubiq-r16-yaw.py (build, cross-checks, physics, trades,
         mutations, sanitizers, regression). No change to the FSM, the
         loop, G12, the contract, decide(), or any server or app code.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r16-yaw.py 20000
  (gcc, clang, Node 22, Python 3.11; about 7 s; deterministic.)

--------------------------------------------------------------------------------
02 // FSM v0.5 — THE WHEEL REGION (F136, F137, F138, F141)
--------------------------------------------------------------------------------

  F136 — WHY NOT NEW FSM STATES
    The obvious design puts SPIN_UP and BRAKE into the FSM table,
    between FIRE and LAND. But FLIGHT is the state that holds three
    things already: when the flight should end, the 1.5× overrun that
    turns a long flight into a fall (R12 F97), and the G12 record at
    touchdown. Splitting FLIGHT would copy that logic into two more
    states. That is where R13's F103 bug came from: per-gesture flags
    that one path set and another path forgot.
    So the wheel is an ORTHOGONAL REGION, as in a statechart. It is a
    second, five-state machine (OFF, PLANNED, SPIN, BRAKE, STOP) that
    reacts to the FSM's state entries through the existing enter hook.
    It is polled at the same rate. It has its own rule for when it may
    command torque. The FSM does not know the wheel exists, and its test
    suites (R12-R14) run unchanged.

  THE PROFILE
    Bang-bang at constant torque T, inside a window of the NOMINAL
    flight: spin up from liftoff + 10 % to the midpoint, then brake to
    rest by liftoff + 90 % (R10's "80 % of the flight").
        body turn ψ = T·τ² / (4·I_body)        (τ = 0.8 × flight)
        T for a requested ψ = 4·I_body·ψ / τ²  (≤ 6 mN·m, EST)
        peak wheel speed relative to the body = 2·ψ·ratio / τ
    The turn limit for a flight is the smaller of the torque limit and
    the wheel-speed limit (12,000 rpm, EST). On every flight on record
    the torque limit is the smaller one.

      flight (nominal)           C limit     float      R10 §04
      HOP 10 mm      90.305 ms   11.560°     11.561°    11.4°
      swing 20 mm @60°  84 ms    10.002°     10.003°     9.9°
      swing 40 mm @60° 119 ms    20.075°     20.075°    19.7°
      LEAP (FSM)    117.743 ms   19.653°     19.653°     —
      JUMP 150      230.148 ms   75.089°     75.089°     —
      JUMP 200      265.752 ms  100.119°    100.119°     —
    The C uses integer nanoradians and microseconds and agrees with the
    float formula to < 5 mdeg on every row. R10 printed slightly lower
    numbers because it rounded the windows (72 ms rather than 72.24 ms).
    The model is the same.

  F137 — CORRECTION: THE SIGN
    The first draft set the wheel torque to the sign of the wanted turn,
    and reported the body turn as +(wheel angle)/ratio. Both are wrong
    by the same sign. Angular momentum stays zero, so the body turns
    against the wheel. All of the C tests passed: s3 (−8°) "achieved"
    −7.998°, consistent with itself. Part 2 of the script integrates the
    rigid body and wheel in float (RK4, quaternion attitude), with no
    shared code. Its first run gave −5.001° for the +5° plan. Fixed in
    three lines: torque_unm = −T, and both readbacks are negated. The
    float model now agrees to 2 mdeg on s1-s4, and the wheel ends at rest
    (|Ω| < 4·10⁻¹⁴ rad/s).
    Rule for B23: a sign convention can't be checked against itself. Every
    model with a direction must also be checked against an independent
    physical model. On hardware, B55 adds a direction check: a commanded
    +10° turn must read +10° on the gyro.

  THE INVARIANTS (checked on every 1 ms tick in cubiq_r16_test.c)
    Y1  Spin-up torque only while the FSM is in FLIGHT, airborne, and
        inside [start, mid) of the window. Braking toward zero is always
        allowed.
    Y2  The wheel is at rest when the turn ends.
    Y3  |torque| ≤ 6 mN·m < 10 mN·m foot friction (a compile-time
        #error enforces this). Braking on the table cannot twist the
        cube.
    Y4  SAFE_HOLD while turning: brake at full torque. A pending request
        is dropped.
    Y5  No torque during SETTLE or NUDGE.
    Y6  The plan uses the flown gesture's flight time and cap (F138).

  F138 — PLAN ON THE GESTURE THAT FLIES
    The request is made before the gesture starts. The plan is made at
    FLIGHT entry, from f->gesture (after every downgrade), f->liftoff
    and f->flight_nom. Scenario s5: a LEAP with a 15° request, runway
    40 mm (enough for a HOP, not a LEAP). The re-check downgrades it.
    The HOP flies and turns 11.56°, the HOP limit. If the plan had used
    the LEAP's 118 ms flight, the torque needed would have been above
    the motor's limit for a 90 ms flight. Mutant M3 (plan from the
    decided gesture) is caught.

  F141 — A REQUEST LIVES FOR ONE GESTURE
    If a request outlived the gesture it was made for, it could turn the
    next unrelated HOP, hours later. The region drops a pending request
    when the FSM enters SETTLE, NUDGE, IDLE or SAFE_HOLD before any
    FLIGHT. Scenario s7: a SETTLE with a 7° request, then a plain HOP;
    the HOP does not turn. The fuzz runs a second, request-free HOP after
    every random gesture and counts any torque: 0 of 20,000. Mutants M1
    (F141 off) and M5 (SAFE_HOLD keeps the request) are caught.
    A consequence: a pad-lost re-decide (R12 DECOCK → IDLE → redirect)
    drops the turn as well. That is the conservative choice. The next
    signal can ask again.

  SCENARIOS (cubiq_r16_test scenarios; gcc and clang outputs identical)
      s1  HOP +5°                       done     4.998°   T −2.59 mN·m  1,667 rpm
      s2  HOP +30°                      clipped 11.559°   T −6.00       3,857 rpm
      s3  HOP −8°                       done    −7.998°   T +4.15       2,668 rpm
      s4  LEAP (v.0) +15°               clipped  9.898°   (LEAP cap 9.9°)
      s5  LEAP → HOP by G1 re-check     clipped 11.559°   (F138)
      s6  v.1 JUMP 150, clean G12       policy_zero 0°    no torque at all (F139)
      s7  SETTLE +7°, then a HOP        no_flight; the HOP does not turn (F141)
      s8  touchdown at 85 % of nominal  short    9.920°   34.6 °/s at touchdown
      s9  touchdown at 55 % of nominal  short    6.170°   242.2 °/s at touchdown
      s10 fall during ARM, +6°          abort; SAFE_HOLD; wheel never moved
      s11 flight overrun (2× nominal)   done 3.998°; then FSM SAFE_HOLD (the
                                        turn finished inside its window)

--------------------------------------------------------------------------------
03 // THE TURN AND THE LANDING (F139, F140)
--------------------------------------------------------------------------------

  F139 — THE TUMBLE STAYS, THE FACES TURN
    G12 exists because a thrust line that misses the CoM makes the cube
    tumble in flight (R11 F87). On the cube's isotropic body, a turn
    made with an internal wheel cannot change the total angular momentum.
    The tumble therefore keeps its axis in space while the body yaws
    underneath it. The float model (LEAP window, tumble at liftoff q0):

      q0 °/s   ψ     body yaw   |ω| before → after   tumble axis vs body y
      10       5°     5.001°     10.000 → 10.000      5.000°
      10       9.9°   9.901°     10.000 → 10.000      9.900°
      10      20°    20.002°     10.000 → 10.000     20.000°
      35       5°     5.008°     35.000 → 35.000      5.000°
      35       9.9°   9.916°     35.000 → 35.000      9.900°
      35      20°    20.031°     35.000 → 35.000     20.000°

    The tumble keeps its size, and its axis moves against the faces by
    exactly the turn. So the landing tilt is no longer about an axis
    parallel to a face. A sin ψ share of it is roll: 8.7 % at 5°, 17 % at
    9.9°, 34 % at 20°. The cube's first contact moves from an edge toward
    a corner. G12's limits (R12: 34,964 / 25,355 mdps) were derived for
    edge-first landings only.
      · HOP: vertical thrust, small tumble, not in G12. Turn up to the
        physics limit.
      · LEAP: capped at ±9.9° (R10's aim clip, unchanged). The roll share
        stays ≤ 17 % of a tumble that is already far below the LEAP
        topple onset.
      · JUMP: 0 (YAW_JUMP_CAP_MDEG). A JUMP lands with the most pitch of
        any gesture. It is the only one gated by G12 near its limit.
        B57 measures the topple onset for corner-first landings. Until
        then, a JUMP flies straight. Mutant M2 (JUMP turns like a LEAP)
        is caught.

  F140 — EARLY TOUCHDOWN
    The window is planned on the nominal flight. A flight that ends
    before the brake finishes puts the cube down while the body is still
    turning. The feet then scrub until friction (10 mN·m) and the
    full-torque brake reaction (6 mN·m) stop it.
    The script compares windows for a 10° HOP turn. The flight-time
    spread is EST: G12 accepts ±15 %; σ 3 % and 6 % are tried.

      window    HOP limit   P(early) σ3%   σ6%      kept @−15%   scuff @−15%   worst scuff
      5-95 %    14.63°      4.8e-2      2.0e-1     97.5 %       0.063°        1.28°
      10-90 %   11.56°      4.3e-4      4.8e-2     99.2 %       0.025°        1.62°
      10-80 %    8.85°      1.3e-11     4.3e-4    100.0 %       0.000°        1.66°
      5-75 %     8.85°      3.9e-17     1.6e-5    100.0 %       0.000°        1.66°
      15-85 %    8.85°      2.9e-7      6.2e-3    100.0 %       0.000°        1.66°

    "Worst scuff" is a touchdown at peak wheel speed. That needs a
    flight about half its nominal length, which is a contact or a fault,
    not a flight. Every realistic shortfall costs less than 1 % of the
    turn and under 0.1° of scuff. Moving to a 70 % window would cost
    23 % of the turn limit in exchange for removing a 0.025° scuff.
    The 10-90 % window stays.
    A touchdown is caught by three independent paths: the FSM's LAND
    entry, the airborne flag in the region's own poll, and "the FSM has
    left FLIGHT". Mutant M4 removes all three and is caught. Removing any
    one of them alone cannot be detected, because the other two still
    catch the touchdown. That is the intent.

--------------------------------------------------------------------------------
04 // WHAT A TURN COSTS, AND WHAT IT BUYS (F142, F143)
--------------------------------------------------------------------------------

  F142 — ENERGY
    With an H-bridge that brakes by reversing the drive, the wheel's
    kinetic energy returns to the supply. What a turn costs is copper
    loss:
        E = T²·τ / Km² = 16·I_body²·ψ² / (Km²·τ³)     (Km = Kt/√R)

      Km mN·m/√W   HOP 2°    HOP 5°    HOP 11.56°   LEAP 5°   LEAP 9.9°
      2.0 (EST)    19.5 mJ   122 mJ    650 mJ       55 mJ     215 mJ
      2.8 (EST)     9.9 mJ    62 mJ    332 mJ       28 mJ     110 mJ
      4.0 (EST)     4.9 mJ    30 mJ    163 mJ       14 mJ      54 mJ
    The supercap window (R04, 80 mF from 5 V to 3 V) is 640 mJ.
      · The τ³ term: the same turn costs 45 % as much on a LEAP as on a
        HOP. The ψ² term: n small turns of ψ/n cost 1/n as much as one
        large turn. Heading work should be done in small steps.
      · At Km 2.0, the largest HOP turn would use the whole supercap
        window. The motor is chosen by Km, not by torque alone (D84).
        Torque was R10's criterion.
      · Supply (Kt 2.0 mN·m/A, R 0.5 Ω, EST) for the largest HOP turn:
        3.0 A × 0.5 Ω + back-EMF 0.81 V = 2.31 V. That is inside the
        supercap's 3.0 V floor.
      · The turn's energy must be added to the HOP's precharge (R04, R08
        §05 timing). In firmware this is a budget check before ARM or
        PRECHARGE. It is not written yet (R17, with the measured Km).

  F143 — HEADING
    A v.0 has no way to turn. Each landing slips its heading a little
    (R10: 1.0° plus 0.3° trim, EST), so its heading drifts as a random
    walk. Its LEAP and its ToF runway look both point along +x.
      v.0, 8 flights a day, 30 days:         |heading| p50 10.7°, p95 31.7°
      v.2 heading hold, one correction per
        flight (clipped to the HOP limit):   worst over 30 days p50 3.1°,
                                             p95 3.9°
    A 90° re-aim, the case in Use Case 16:
      ≤ 11.56° per HOP    8 flights   2,513 mJ   1.0 day at 8 flights/day
      ≤ 6° per HOP       15 flights   1,340 mJ   1.9 days
      ≤ 3° per HOP       30 flights     670 mJ   3.8 days
    D87 proposes 3° per flight for any turn that is not a correction.
    That is about the smallest change a person notices on a cube across
    a desk. The cube turns slowly enough that no single turn shows, and
    each turn costs about 22 mJ.
    The heading has to be measured against something. The gyro
    integrates turns between flights. The absolute reference has to come
    from the room: the R05 multizone ToF can see the nearest table edge.
    B56 measures how well that holds a heading. The home pad's Qi coil
    is round and gives no heading.

--------------------------------------------------------------------------------
05 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r16-yaw.py 20000
  0. BUILD + C TESTS  gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                      -Werror. limits, s1-s11, fuzz 20,000 gestures (random
                      gesture, v.0/v.1, G12 record, runway, flight time
                      40-170 %, falls, lifts, requests −40°…+40°). Outputs
                      from both compilers are identical. 0 failures, 0 stale
                      turns. Fuzz outcomes: 2,023 done, 5,760 clipped, 415
                      short, 544 abort, 412 policy-zero, 6,924 no-flight
                      (the rest made no request). PASS.
  1. LIMITS           integer C against float formula, 7 flights, < 5 mdeg.
                      PASS.
  2. RIGID BODY       float RK4 gyrostat (no shared code): s1-s4 agree to
                      2 mdeg, wheel at rest; tumble magnitude kept, tumble
                      axis moves by the turn (F139). PASS (after F137).
  3-5. TRADES         window, energy, heading (§03, §04). Bounds checked.
                      PASS.
  6. MUTATIONS        M1 F141 off · M2 JUMP turns · M3 plan on the decided
                      gesture · M4 touchdown ignored · M5 SAFE_HOLD keeps
                      the request. 5 of 5 caught.
  7. SANITIZERS       gcc ASan + UBSan: limits, scenarios, fuzz 3,000. PASS.
  8. REGRESSION       cubiq-r14-clock-pass.py 300 (builds R11-R14 C under
                      gcc and clang, re-runs R13, scenarios, truth
                      experiment, fuzz, ASan/UBSan): PASS.
                      cubiq-r10-contract-check.ts, cubiq-r09-contract-
                      check.ts, cubiq-r15-server-clock.ts 100 30: PASS.
                      git diff against R15 for cubiq_fsm.[ch],
                      cubiq_loop.c and src/shared/cubiq: empty.
  RESULT: PASS.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R15 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `python3 -I scripts/cubiq-r16-yaw.py 20000`.
                Rule added (F137): every model with a sign convention
                must also be checked against an independent physical
                model, not only against tests written in the same
                convention.
  B37  REVISED  (wheel/stator coupling, R10) adds: cogging torque at the
                commanded torques of §02 (0.5-6 mN·m).
  B55  NEW      Wheel bench, MULE-2 top cap on a dev board, cube hung on
                an air bearing or a torsion fibre (a stand-in for flight):
                Kt, R, Km; torque linearity; direction (+10° commanded =
                +10° on the gyro, F137); the turn achieved against the
                plan at 2°, 5° and the limit; residual wheel speed at the
                window end; supply droop on the supercap.
                PASS: achieved within ±0.5° of the plan, correct sign,
                Km ≥ 2.8 mN·m/√W, and the supercap never below 3.0 V.
  B56  NEW      Heading reference on a table: ToF edge fit plus gyro, 100
                HOPs with random small turns, heading measured from above
                by camera. PASS: heading error p95 ≤ 3° after 100 flights.
  B57  NEW      Corner-first landing drop rig: the R11/R12 tumble at
                LEAP and JUMP energy, with the tumble axis set 0°, 5°,
                10°, 20° and 45° off the face. Measures the topple onset
                per angle. Until B57 passes, YAW_JUMP_CAP_MDEG stays 0.
  MULE allocation: B55 needs the v.2 top cap (MULE-2). B56 and B57 need
  printed shells and a drop rig. That adds three items that need a
  custom part to the four from R15 (B8, B17, B19, B26).

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R16 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral. A v.0 has no wheel, so the region never plans.
                  F143 puts a number on what v.0 lacks: 31.7° of heading
                  drift (p95) after a month.
  v.1 LONG JUMP   Constrained, deliberately. JUMPs fly straight until B57
                  (F139). v.1 has no wheel anyway. This rule stops v.2
                  from turning during a JUMP it inherits from v.1.
  v.2 SWINGS      Helped, directly. This is the oldest open item on the
                  road to horizontal surface swings, and it is now in C.
                  A swing-hop traverse (R04-R10) can re-aim on every
                  hop: the 20 mm @60° swing allows 10.0°, and the R10
                  traverse needed ±9.9°. The next step is the traverse
                  planner in C: a ToF edge fit gives the heading error,
                  that sets the request, and the hop runs (R17).
  v.3 LEVITATION  Helped. A levitated cube touches nothing, so it is "in
                  flight" all the time. The region's rule (torque only
                  while airborne, brake to rest at the end) carries over
                  unchanged. F139 matters more there: any hover wobble is
                  a tumble, and turning under it moves it against the
                  faces.
  PLATFORM        No contract change. D86 (a heading hint from the
                  platform) is proposed for contract v0.7 with R14 D77
                  and R15 D80.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 16 — THE CORNER DESK
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 38, freelance illustrator. Works from
  a home studio at an L-shaped corner desk. The left arm holds the
  monitor and keyboard: email, invoices, client calls, colour work. The
  right arm, at 90° to it, holds a large drafting board for pencils and
  inks. The cube, a v.2, sits on its home pad in the inside corner of
  the L, where it can be reached from either chair position. The cohort
  is a small circle of illustrators who send each other "deadline
  done" pings.
  The work does not alternate by the hour. It moves in seasons: a
  picture-book commission is two or three weeks at the drafting board,
  then a week of admin and colour at the screen. The app already knows
  which arm is in use, because the screen arm runs LOT® on the desktop
  and the drafting arm runs it on a tablet clipped to the board's lamp
  arm (OPERATOR §01, presence context per session).

  AS v.0/v.1 WOULD SHIP IT (no wheel)
    The cube was set down facing the keyboard. Its LEAP greeting, which
    closes 40 mm toward the operator when a session opens (Use Case 01),
    goes along +x toward the keyboard.
    It starts to drift. Each landing slips a degree or so, and after a
    month it is about 10° off typically, and more than 30° off one time
    in twenty (F143). The LEAP now goes toward the lamp base. The ToF
    re-check sees the lamp, and the LEAP becomes a HOP (G1). The
    greeting disappears. Nothing has failed, which is why nobody notices.
    During a commission the operator is at the drafting arm for three
    weeks. The cube still faces the screen arm, 90° away. Its LEAP, when
    there is room for one, moves it away from the operator's shoulder.
    The deadline-done ping from the cohort SETTLEs facing the empty
    chair.

  AS R16 PROPOSES (v.2, FSM v0.5, D82-D87)
    Heading hold: every HOP or LEAP the cube was going to make anyway
    carries a small correction toward its target heading. Its heading
    stays within 3.9° (p95) for the month, so the greeting LEAP still
    lands toward the keyboard.
    On the second day of the commission the app reports that the
    drafting-arm tablet has been the active device for most of the last
    48 hours. The target heading moves 90° (D86). Nothing turns
    immediately: a turn happens only in the air, during a HOP or LEAP
    some signal was going to cause anyway, and each turn is at most 3°
    (D87). There are about 8 flights a day. Each one comes down a few
    degrees further round, too little to notice. On the fourth or fifth
    morning, the operator sits down at the board and the cube is facing
    them. The first LEAP of the session lands 40 mm closer to their
    drafting hand. The 30 turns together cost 670 mJ of pad energy over
    four days.
    When the commission ends and the screen arm takes over again, the
    cube turns back the same way, over the same few days.
    The JUMP is not part of this story. A v.2 that is also a v.1 still
    flies its JUMPs straight (F139). Every re-aim happens on the short
    hops.

  What Use Case 16 proves that 01-15 did not:
    · Facing is part of the message. A greeting that lands away from the
      operator reads as indifference, even though it is the same motion.
      Without a wheel the cube loses its facing by itself, and gradually
      enough that nobody notices.
    · The cube should follow where the operator has been working, not
      where they are this minute. A cube that spun round each time a
      chair moved would be a spectacle. One that turns 3° per flight over
      four days behaves like a houseplant turning toward the window.
    · Turning is free only in the air. On the table the cube cannot
      twist (Y3), so it cannot scuff the desk. Every turn has to wait for
      a flight that was going to happen anyway.
    · Small turns are much cheaper than large ones (ψ²). Turning slowly
      is also the energy-efficient choice (F142).
    · The heading target comes from what the platform already knows (the
      device a session runs on), not from a new sensor.

  Consumer market: anyone whose work happens at more than one station
  around one desk: illustrators and comic artists, architects and
  drafters, music producers with a keyboard or a mixing desk on one arm
  and a computer on the other, watch and jewellery makers with a bench
  and an admin corner, and home offices where one arm is the job and the
  other is the hobby. More widely, corner desks in small flats, where
  the L is how two uses fit into one room. It is the first segment in
  this series defined by the shape of the furniture.

--------------------------------------------------------------------------------
09 // MASS BUDGET AND FIRMWARE RAM
--------------------------------------------------------------------------------

    Mass unchanged: v.0 108.7 g (margin 11.3 g). v.2 116.2 g (margin
    3.8 g); R10 already counted the wheel (2.8 g ring + 3.5 g stator and
    driver, EST).
    Firmware RAM: + sizeof(cubiq_yaw) = 136 B (x86-64 host build, the
    same basis as R14's figure). sizeof(cubiq_loop) 25,984 B + 136 B =
    26,120 B once the region is wired into the loop (R17).

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R16) to master, or
      point the routine at a single long-lived branch. (Fourteenth time.)
  D41 FIRST SPEND: still open from R08. B55 is the first item that needs
      the v.2 top cap.
  D82 (firmware) Adopt cubiq_yaw.[ch] as FSM v0.5 for v.2: an orthogonal
      region on the FSM's enter hook, invariants Y1-Y6, plan at FLIGHT
      entry on the flown gesture. Report the achieved turn and touchdown
      yaw rate with every flight. Wiring into cubiq_loop.c is R17.
  D83 (safety) JUMP turn cap 0 and LEAP cap 9.9° until B57 measures
      corner-first landings (F139).
  D84 (hardware) Choose the wheel motor by motor constant Km ≥ 2.8
      mN·m/√W, not by torque alone (F142). Torque ≥ 6 mN·m and the 3.0 V
      floor still apply.
  D85 (sensing) Heading reference = ToF table-edge fit + gyro between
      fits (B56). No magnetometer: it would sit 2 mm from the stator
      magnets.
  D86 (contract v0.7, optional) A heading hint from the platform: which
      station (device) has been most active over the last 48 h. The cube
      maps a station to a stored heading. It would ship with D77
      (sent_at) and D80 (sync age) if S-2 bundles them.
  D87 (behaviour) Turns that are not corrections are done in steps of
      ≤ 3° per flight: slow, energy-cheap, and too small to notice per
      flight. Corrections (heading hold) may use up to the flight's limit.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R17) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and
    B53 on a dev board. B55 when a MULE-2 top cap exists.
  · If not:
      – Wire the yaw region into cubiq_loop.c (chained enter hook, the
        energy check before PRECHARGE/ARM with Km as a parameter), and
        re-run the R13/R14 loop suites with turns enabled.
      – The v.2 traverse planner in C: ToF edge fit → heading error →
        turn request → swing-hop, closed loop. Re-run the R10 traverse
        (p98 < 15 mm) with the C planner and this region in the loop.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 17, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R16
================================================================================
