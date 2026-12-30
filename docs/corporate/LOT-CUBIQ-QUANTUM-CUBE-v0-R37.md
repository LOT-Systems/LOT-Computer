================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R37
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R37
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-30
VERSION:  0.37 — ONE SENSE FOR THE WHOLE BODY
STATUS:   v.0 — PRE-HARDWARE · MOTION SENSOR WIRED THROUGH THE FIRMWARE, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R36.md (2026-11-10 … 2026-12-29)
================================================================================

R37 is the thirty-seventh development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

R36 taught the cube to feel its own flight, but only in the long gesture, the
LEAP, and only in a part of the firmware nothing else listened to. R37
connects that sense to the main program, to the small gesture (the HOP), and
to the wheel that turns the cube in the air.

  1. A HOP LOOKS LIKE TWO LANDINGS (F275). The moving mass inside the cube
     bounces on its stop while the cube is in the air. R36's rule would have
     taken that bounce for the table in 65 % of HOPs. A new rule finds all
     landings in the normal range.
  2. THE WHEEL WOULD HAVE GIVEN UP (F276). R36 meant one of its signals for
     the wheel. That signal comes too late: with any small delay the turn is
     cancelled. Corrected, no turn is lost.
  3. A TURN THAT DID NOT HAPPEN IS NO LONGER COUNTED (F277).
  4. ZERO ONLY WHILE STILL (F278). Rocking the table before a jump can no
     longer spoil the gyroscope's zero, if the cube then stood still for
     50 ms.
  5. AN OLD TEST LOOKED AWAY (F279). Since R33 one comparison skipped 6 of 8
     wheel scenarios. They are now compared, and nothing was wrong.
  6. Use Case 37 — THE TYING BENCH.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -v0.md and -R36.md in full (this cycle follows R36 §12), the guards in
    -R03.md. Other reports were searched, not re-read.
  Firmware and scripts
    cubiq_air, cubiq_fsm and cubiq_yaw in full, cubiq_loop from the wheel to
    the end. The scripts of R31 (the HOP model) and R36.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-OPERATOR.md and LOT-CUBIQ-VISION.md. LOT_QI46_ENGINE.md Layer 0
    and Step 3.3. CQGS-WHITE-PAPER-SNAPSHOT.md §I, §II and §VI.
    The white paper describes machines as organs of one body. Until R36 the
    cube's organs did not share a sense. That is the theme of this cycle.
  Other branches
    This cycle continues `claude/tender-turing-ag1lzr` (R01 → R36), the
    longest chain. A search of this chain and of twelve one-off reports of
    this routine on other branches found no fly tying.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_air.{h,c}     HOP, zero while still, signal for the wheel
  firmware/cubiq/cubiq_fsm.{h,c}     a HOP can end when the sensor says so
  firmware/cubiq/cubiq_loop.{h,c}    takes the samples, feeds FSM and wheel
  firmware/cubiq/cubiq_r37_test.c    NEW  test program
  scripts/cubiq-r37-loop.py          NEW  every number in this report
  scripts/cubiq-r37-hop.c            NEW  R31's HOP with a motion sensor
  scripts/cubiq-r36-air.py           two search texts, because lines moved
  docs/corporate/…-R37.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Everything is off unless cubiq_loop_set_air() is called. R36's own settings
  (CUBIQ_AIR_DRAFT) behave as before. The new ones are CUBIQ_AIR_R37.
  Not changed: signal contract, platform code, app, print files.

--------------------------------------------------------------------------------
02 // THE HOP (F275)
--------------------------------------------------------------------------------

  In a HOP a coil throws a mass of 40 to 64 g upward inside the cube. The mass
  hits a stop and takes the cube with it: 10 mm up, 90 ms in the air. While
  the cube flies, the mass bounces off that stop and comes back to it. The
  motion sensor feels a hard knock in mid-air.

  R31's model was rebuilt with a sensor on the shell. It gives R31's rise and
  flight time to two decimals on all three coil rigs. 500 HOPs per rig:

                                    landing      wrong
                                    found        moment     not found
    R36's rule for a LEAP             526          974           0
    new rule, any board
      (300, 600, 1200 Hz, rigid)     1500            0           0
    stop rebounds 0.5                1500            0           0
    stop rebounds 0.6 / 0.7     1499 / 1460     1 / 40           0
    80 % and 60 % of the voltage     1500            0           0
    45 % / 30 % of the voltage    554 / 500     95 / 0   851 / 1000
    feet or table 4 x softer         1500            0           0
    feet or table 10 x softer        1452            0          48
    feet or table 30 x softer         434           45        1021
    the table is gone                   0            0        1500

  THE NEW RULE. For 70 ms after the stroke begins, knocks are ignored. Then
  the cube must be weightless, and the next knock of 4 g or more is the
  table. Found landings are at most 1.7 ms late on a hard table, 2.0 ms on
  the softest one.

  · "Not found" is the safe side: the HOP then ends by a time limit, 165 ms
    after the planned lift-off. A missing table is never called a landing.
  · REQUIREMENT (D159): the mass must not come back from its stop with more
    than half its speed. R31 assumed 0.3.
  · A HOP HAS NO MEASURED LIFT-OFF. The first draft dated it by the knock at
    the start. That failed: averaged over 10 ms, the stroke itself reaches
    1.95 g on some rigs, and the knock only 1.50 g on others. No single limit
    separates them. Nothing needs the number, because HOPs feed neither the
    self-check nor the self-correction. So the firmware does not claim one.

--------------------------------------------------------------------------------
03 // THE WHEEL (F276, F277)
--------------------------------------------------------------------------------

  The v.2 cube turns in the air by spinning a small wheel. The wheel starts
  after 10 % of the planned flight: 12 ms in a LEAP. It must stop as soon as
  the cube touches anything.

  CORRECTION TO R36. R36 offered the wheel a signal "in the air". But the cube
  can only be sure of that about 10 ms after lift-off. If the wheel starts
  before the signal, it believes the cube has landed, and brakes. Degrees
  turned, of 3 asked:

    release late by      samples reach the loop late by  0 / 2 / 4 / 8 ms
                         R36's signal            R37's signal
      −2 ms              3   3   3   0           3   3   3   3
       0 ms              3   3   0   0           3   3   3   3
      +2 ms              3   0   0   0           3   3   3   3
      +4 ms              0   0   0   0           3   3   3   3
      +6 ms              0   0   0   0           3   3   3   3

  · 14 of 20 cases lost the turn, now none. R36's signal was never connected,
    so no earlier result changes.
  · A 10 mm stride opens the wheel's window after 6 ms. By the same reasoning
    R36's signal would lose every such turn. This was not run.
  · R37's signal is the opposite question: "has anything touched the cube
    yet?" Before lift-off the answer is no. That is safe, because the wheel
    cannot twist a standing cube: 6 mN·m against 10 mN·m of friction (R10,
    both estimates).

  NO FLIGHT, NO TURN (F277). If the cube never leaves the table, the wheel
  spins and the feet hold. The firmware used to book the turn anyway and
  would then have been wrong about where it faces. Now it books nothing and
  reports "no flight".

--------------------------------------------------------------------------------
04 // ZERO ONLY WHILE STILL (F278)
--------------------------------------------------------------------------------

  R36 averaged the gyroscope's zero over the whole time the cube stood armed,
  up to 10 s. If someone leans on the table in that time, the average is off.
  Now only the last 40 ms before release count, and if they are restless, the
  flight is marked and nothing is learned from it. 10,000 cases per row,
  table rocked at 1 to 8 Hz:

    rocking     still before   R36: worst,        R37: worst,        flights
                release        over 2 °/s off     over 2 °/s off     not counted
     5 °/s        0 ms          5.0     974        5.0    1552         8414
     5 °/s       20 ms          4.2     967        0.5       0         9886
     5 °/s       50 ms          3.7     611        0.06      0            0
    20 °/s        0 ms         19.8    3317       20.0     189         9811
    20 °/s       50 ms         14.8    3260        0.06      0            0
    20 °/s      100 ms         12.7    2703        0.06      0            0

  · After 50 ms of stillness the zero is right and every flight counts.
  · WHILE THE TABLE STILL ROCKS the new rule is not enough. A slow swing looks
    still for 40 ms at its fastest point: 16 % of the 5 °/s cases pass, and
    nearly all of those are wrong. At that rocking R37 is worse than R36.
  · R03's guard G2 already asks for 500 ms of stillness before a release, ten
    times what the zero needs. But that rule exists only on paper: the state
    machine waits for a report "still", and no code produces it yet. R03 also
    does not say how much movement counts as still. The 5 °/s rows show why
    it must: a limit of 5 °/s would be too loose.

--------------------------------------------------------------------------------
05 // THE TEST THAT LOOKED AWAY (F279)
--------------------------------------------------------------------------------

  Each cycle runs all earlier test programs on the old and the new code and
  compares what they print. Since R33 the comparison removed every line that
  contains a memory size, because that number may change. One program, R17's
  for the wheel, prints each scenario as a single line with that size at the
  end. So 6 of its 8 lines were removed whole and never compared.

  · R37 removes only the number. All 30 runs print the same on R32's code and
    on this code, so nothing had slipped through in R33 to R36.
  · All 39 runs, with R33's to R36's own programs, also match R36's code.
  · The older scripts still contain the weak comparison. Use R37's.

--------------------------------------------------------------------------------
06 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r37-loop.py         (all 6 parts)        PASS
  python3 -I scripts/cubiq-r36-air.py          (all but "old")      PASS
  python3 -I scripts/cubiq-r35-trim.py                              PASS
  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r33-two-sided.py                         PASS
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PASS
  The parts of the R37 script were run separately. Each takes 5 to 40
  seconds on 4 cores.

    · The new rules agree with a second version written in Python, on about
      480,000 random readings, built with gcc, clang and memory checks.
    · THAT SECOND VERSION FOUND A FAULT. A HOP with a gyroscope 6 °/s or more
      off zero was marked "touched", because a range was not reset. Fixed,
      with a test of its own.
    · 22 of 22 scenarios pass through the real main loop. 40,000 random
      gestures with late releases, late samples, touches, falls and dying
      sensors broke none of the rules checked at every step. The landing was
      seen at most 14.5 ms after it happened, of which up to 8 ms were
      delay put in on purpose.
    · Seventeen faults planted on purpose were all found.
    · The inputs that earlier test programs supplied by hand ("airborne",
      flight time, spin, touched) were set to nonsense. It made no difference.

  LIMITS
    · Scenarios through the main loop use a drawn signal, not the launch
      model. The HOP table in §02 uses the model, but not the main loop.
    · The HOP model moves straight up and down. A HOP that tilts, or a HOP
      with the wheel spinning, was not simulated for the sensor.
    · The 70 ms fit a HOP of 10 mm. Weak HOPs, below about 4 mm, may end by
      the time limit or at a wrong moment.
    · The thresholds were chosen on the same models that then tested them.
    · The walk of v.2 has not been run with the sensor. The self-correction
      and the two-sided self-check are not yet switched on from the main loop.
    · Not run: R36's comparison with older code (part "old", replaced by
      R37's), and the scripts of R16 to R32. Their C test programs did run, in §05.
      R29's and R30's scripts are known to fail on a gate that forbids
      changes outside the walk files (R35 §07).

--------------------------------------------------------------------------------
07 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP, LEAP    Both gestures can now end when the cube really lands, in
                    simulation.
  v.1  LONG JUMP    The self-check's zero can no longer be spoilt by a table
                    that was rocked earlier.
  v.2  SWINGS       The turn in the air survives real delays.
  v.3  LEVITATION   Research. One lesson carries over: ask "has anything
                    touched me?", not "am I flying?". A hovering cube cannot
                    answer the second with this sensor (R36 §09), but a touch
                    can still be felt.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 37 — THE TYING BENCH
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 52. A paramedic who ties fishing flies on
  free evenings: a small vice clamped to the table edge, a hook the size of a
  fingernail, silk thread, feathers. A design hypothesis, not a product claim.

  WHY A CUBE
    · The thread must stay tight. Let go for one second and the fly unwinds.
      Neither hand can reach a phone, often for ten minutes.
    · The eyes are behind a magnifier. A light at the edge of the table is a
      blur. A knock through the wood arrives in both wrists.
    · After a shift of sirens and radio, nothing in this hour should beep.

  AN EVENING
    · 20:10. The cube stands on its pad beside the lamp. Six flies, one after
      another. A drop of varnish on each head needs fifteen minutes.
    · 20:25. A NUDGE: the first head is dry enough to touch.
    · 20:40. The fly is half wound. One HOP. The operator feels it, finishes
      the wing, ties off, and only then looks up. The second is dry.
    · 21:15. The Memory question is ready. The thread is tight, so it waits
      for the moment the scissors go down.
    · 21:30. The sixth fly. The Index of Systems marks a rare moment: a LEAP,
      and THE SETTLE closes the evening.

  WHY R37 MATTERS HERE
    · The HOP is the main gesture of this evening. Until now it was the one
      the cube could not feel (§02).
    · A vice on the table edge rocks the table with every pull on the thread.
      The cube waits, and takes its zero from the last still moment (§04).
    · Later, with v.2, the cube could turn its face toward the drying rack
      that is ready. If a feather box holds it down, it must know that it did
      not turn (§03).

  RULES THIS ADDS
    · Waiting for a free hand needs a signal. The cube cannot see a tight
      thread. A tap on the table when the scissors go down could be that
      signal. It does not exist yet.
    · The fifteen-minute reminders are started by the user and need the signal
      proposed in R30 (D144).
    · Hooks and magnets. The coil and the pad attract small steel hooks. A
      raised rim or a covered tray beside the cube belongs in the box. The
      reach of the cube's own field has not been calculated for this.

  Consumer market: fly tiers, jewellery makers, watch and model builders,
  hair and wig makers, and others whose hands are under tension.

--------------------------------------------------------------------------------
09 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. Two cycles have now
       refined a sensor that has never been read on a real table.
  D0   PROCESS. Merge this branch (R01 → R37) to master, or point the
       routine at one long-lived branch. Master still holds only R01, so
       some runs began again at cycle 02.
  D158 NEW. CUBIQ_AIR_R37 as the one source of flight, landing and touch for
       HOP, LEAP, JUMP and the wheel. Replaces the settings of D156.
       Recommend: adopt, switched on at the first bench test and not before.
  D159 NEW. Requirement: the stop returns the mass at no more than half its
       speed. Recommend: adopt, and check it on the first HOP rig (B86).
  D148, D154, D155, D157 and earlier open decisions are unchanged.

  NEW BENCH TESTS
    B86  R31's HOP rig with the sensor on the shell. 100 HOPs, sound recorded
         beside the sensor. PASS: every landing within 3 ms of the second
         sound, and the bounce of the mass visible where §02 puts it.
    B87  Sensor on a table with a clamped vice, someone working at it. PASS:
         after the cube reports "still", the zero is within 0.5 °/s of the
         zero on an empty table.

--------------------------------------------------------------------------------
10 // NEXT CYCLE (R38) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, with B86 first. It needs no spring.
  · If not: write the code that reports "still" (R03 G2), with a limit in
    °/s tested on a rocking table; switch on the self-correction and the two-sided self-check from the main
    loop, and run a v.2 walk with the sensor.
  · Use Case 38, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R37
================================================================================
