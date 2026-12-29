================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R36
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R36
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-29
VERSION:  0.36 — THE CUBE FEELS ITSELF FLY
STATUS:   v.0 — PRE-HARDWARE · FLIGHT DETECTION IN FIRMWARE, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R35.md (2026-11-10 … 2026-12-28)
================================================================================

R36 is the thirty-sixth development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

The self-check and the self-correction both need to know how long the cube
flew and how fast it turned. Until now a test program told them. R36 writes
the missing part: the cube works it out from its own motion sensor.

  1. THE FIRMWARE COULD NOT TIME A SHORT FLIGHT (F270). On a real cube,
     every LEAP shorter than planned would have been recorded as exactly
     as long as planned. R35 did not see this.
  2. NOW IT CAN (F271). In simulation the new detector times LEAPs and
     JUMPs to within 1.4 ms and spin to within 0.4 °/s.
  3. THE CIRCUIT BOARD MUST SIT FIRMLY (F272). If it can shake at less
     than about 500 Hz, the ringing hides the lift-off. Requirement: 600 Hz.
  4. A FINGER IS NOT A TABLE (F273). The cube tells a touch in the air
     from a landing, except in the last few milliseconds.
  5. THE GYROSCOPE MUST BE ZEROED BEFORE EVERY JUMP (F274). Otherwise about
     1 cube in 26 is allowed to jump farther than it should.
  6. Use Case 36 — THE PROOF PRINT.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -v0.md, -R34.md and -R35.md in full (this cycle follows R35 §11). -R08.md
    §04 (where the sensor sits). Other reports were searched, not re-read.
  Firmware
    cubiq_fsm and cubiq_g12 in full, cubiq_yaw.h.
  LOT® Institute and corporate corpus
    LOT_QI46_ENGINE.md, Layer 0-1 and Step 3.3 (the cube reports back to the
    Calibration Loop). CQGS-WHITE-PAPER-SNAPSHOT.md §I-§II. Openings of
    LOT-CUBIQ-VISION.md and LOT-CUBIQ-OPERATOR.md.
    The white paper asks for objects that feel the material they work with.
    For this cube, that begins with feeling the table.
  Other branches
    This cycle continues `claude/tender-turing-c7d6fz` (R01 → R35), the
    longest chain. No CUBIQ document on any branch of this routine mentions
    printmaking or linocut.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_air.{h,c}     NEW  lift-off, landing, spin, touch
  firmware/cubiq/cubiq_fsm.{h,c}     uses it, only if switched on
  firmware/cubiq/cubiq_r36_test.c    NEW  its test program
  scripts/cubiq-r36-air.py           NEW  every number in this report
  scripts/cubiq-r36-imu.h            NEW  the simulated sensor
  docs/corporate/…-R36.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Not changed: signal contract, platform code, app, print files.

--------------------------------------------------------------------------------
02 // WHAT THE FIRMWARE WOULD HAVE RECORDED (F270)
--------------------------------------------------------------------------------

  The state machine started its clock at the PLANNED lift-off and looked for
  a landing only after the PLANNED flight of 117.7 ms. The tests hid this:
  they gave it the true flight time before the cube had even left the table.
  With only what a real sensor can know at each moment:

    true flight          105      112      117      125      130 ms
    recorded             117.7    117.7    117.7    125      130 ms
    recorded, release
      5 ms late          117.7    117.7    122      130      135 ms

  · CORRECTION TO R34 §05 AND R35 §02. Both say the cube times its own
    flights. The firmware could not do that. R35 §07 did name the missing
    detection as a limit, but not that short flights were lost.
  · Most cubes fly longer than 117.7 ms, so with a perfectly timed release
    the harm is small. A release a few milliseconds off is the larger
    problem, because the whole delay counts as flight (§07).
  · The spin and "was it touched?" had no source at all.

--------------------------------------------------------------------------------
03 // HOW THE DETECTOR WORKS (F271)
--------------------------------------------------------------------------------

  A motion sensor reads 1 g at rest, several g during the push, and nothing
  in free fall. The cube reads it 1,600 times a second and averages the last
  16 readings, 10 ms in all.

    REST   While armed and still, it learns what the gyroscope reads at zero.
    PUSH   After release it waits for more than 2 g.
    FLY    Then for less than 0.4 g, lasting 8 ms. Lift-off is dated back to
           the start of that stretch.
    HIT    Something ends the free fall. 8 g or more within 5 ms is the
           table. Anything softer is a touch: the flight goes on, marked.
    DONE   Flight time, mean spin, and whether it was touched.

  Every reading carries its own time, so it does not matter if the main loop
  looks 12 ms late.

  Detected against true, 1,000 simulated cubes per row:

    flight         true      error, usual    error, worst    spin, worst
     10 mm       55.8 ms       +1.3 ms          2.8 ms        0.1 °/s
     20 mm       84.7 ms       +0.7 ms          1.7 ms        0.1 °/s
     LEAP       125.2 ms       +0.3 ms          1.0 ms        0.2 °/s
     JUMP 150   251.5 ms       −0.4 ms          1.1 ms        0.3 °/s
     JUMP 200   292.2 ms       −0.6 ms          1.3 ms        0.3 °/s

  · R35 §06 found that 6 ms would still be good enough.
  · At 8 mm, the shortest stride, 3 of 1,000 were off by more than 5 ms, the
    worst by 46 ms. Nothing is learned from strides, so this does no harm
    today.
  · A cube that never leaves the table, or is caught, records nothing. A
    cube that goes over the edge is a fall, even if it was touched first.
    In 1,500 simulated edges none was called a landing.

--------------------------------------------------------------------------------
04 // THE BOARD MUST SIT FIRMLY (F272)
--------------------------------------------------------------------------------

  When the plunger reaches its stop, the circuit board rings like a small
  bell, and the sensor rings with it. How badly depends on how firmly the
  board is mounted. Flights off by more than 3 ms, of 1,000:

    board rings at     100    150    200    250    300    400    500    600+ Hz
    LEAP               245   1000      0      0      0      0      0      0
    JUMP 200          1000   1000    987   1000    609     21      0      0

  At 250 Hz the LEAPs are timed well, but nearly all are called touched. At
  400 Hz, 10 of the JUMPs are.

  · REQUIREMENT (D157): the board's lowest resonance at 600 Hz or more.
    Screwed or glued at the corners, not laid on foam.
  · The average is essential. From single readings, LEAPs on a 600 Hz board
    come out 12 ms short, and a third are called touched.
  · 800 readings a second would still do for a LEAP (worst error 1.9 ms).

--------------------------------------------------------------------------------
05 // A FINGER IS NOT A TABLE (F273)
--------------------------------------------------------------------------------

  A 6 ms push in the air, 1,000 LEAPs each, from the side and from above.
  Share marked as touched / share the cube would still learn from:

    push                  at 20 % and 50 %      at 80 %         at 93 %
                          of the flight
    brush, 1-3 mN·s          100 / 0 %         100 / 0 %       0 / 96 %
    finger, 10 mN·s          100 / 0 %         100 / 0 %      88-100 / 0-11 %
    slap from the side       78-85 / 0 %        90 / 8 %       92 / 8 %
    slap from above            0 / 0 %           0 / 76 %       0 / 96 %

  · A light touch in the last 9 ms is missed, but it changes the learned
    strength by only about 1 %.
  · A slap from above is as hard as a table. Late in the flight it reads as a
    spring up to 34 % too weak. One such flight does no harm: the correction
    takes the middle of five. Three of five would.
  · The first version told finger from table by how long the cube flies on
    afterwards. That failed: after a JUMP the cube bounces for up to 100 ms.
    How hard it hits is the better sign.
  · On a thick cloth a landing may stay under 8 g. The cube would then call
    every landing a touch, and learn nothing. That is the safe side.

  A SLIPPING TIP IS STILL SEEN (R35 §03). At grips from 0.2 up, all 5,000
  LEAPs were timed within 2 ms with the right spin, and none was called
  touched. Below 0.2, 12 % are. No slipping start was taken for a good one.

--------------------------------------------------------------------------------
06 // ZERO THE GYROSCOPE (F274)
--------------------------------------------------------------------------------

  A gyroscope at rest rarely reads exactly zero. The self-check G12 works
  with windows 27 to 42 °/s wide, so a few degrees matter. 3,000 cubes with
  sensors 2 to 8 °/s off:

                                 allowed to jump      held back
                                 too far              needlessly
    as read                          114                 104
    zero learned while armed           1                  13

  No extra waiting: the cube stands still while armed anyway.

--------------------------------------------------------------------------------
07 // THE CORRECTION OF R35, WITH A REAL SENSOR
--------------------------------------------------------------------------------

  1,000 cubes make five LEAPs, correct themselves, and jump 200 mm with 7 %
  less energy (D155). 251 mm of table are free.

    flight time from               correction off by       stops: middle,
                                   usual      worst        farthest
    the true value                   0          0          190,  229 mm
    the new detector               −0.4 %     1.9 %        189,  229 mm
    R35's clock, release on time     0        6.9 %        190,  229 mm
    R35's clock, 5 ms late         −7.5 %    18.5 %        176,  222 mm
    R35's clock, 5 ms early        +7.9 %     9.0 %        202,  243 mm

  · With the detector the correction works as R35 described it.
  · No row passes the free table and no cube rolled. The old clock would have
    cost range and accuracy, not safety, in these cases.
  · The release delay is not known. 5 ms is an example, not a measurement.

--------------------------------------------------------------------------------
08 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r36-air.py                               PASS
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PASS
  python3 -I scripts/cubiq-r33-two-sided.py                         PASS
  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r35-trim.py                              PASS
  python3 -I scripts/cubiq-r29-rest-fixes.py --quick            1 FAILED
  python3 -I scripts/cubiq-r30-pad-reference.py --quick         1 FAILED
  The R36 script takes about four minutes on 4 cores in one go. Its nine
  parts can run side by side, most of them in under half a minute.

    · THE TWO FAILURES ARE THE KNOWN ONES (R35 §07). Both scripts insist
      that only the walk files have changed. Run on R35's code, both print
      the same results about walks as here.
    · Switched off means unchanged: 36 runs of 15 earlier test programs
      print the same on R35's code and on this code.
    · The detector agrees with a second version written in Python on 1.2
      million random readings, built with gcc, clang and memory checks.
      18 of 18 state machine scenarios pass. Fifteen faults planted on
      purpose were all found.
    · Two of the fifteen were missed at first. One showed a real gap: a cube
      touched in the air and then falling off the table was not treated as
      a fall. Fixed. The other showed a weak test for HOP, now stricter.
    · The thresholds were chosen on launches of the same model that then
      tested them, with other random numbers.
    · Not run: R35's larger sample (--full), and the scripts of R16 to R28,
      R31 and R32, for the reasons given in R35 §07.

  LIMITS
    · Launches are R33's model: motion in one plane, estimated spread. The
      sensor's noise, its offset and the ringing board are estimates too.
      One resonance is modelled; a real board has several.
    · Landing hardness comes from R33's feet on a hard table. Cloth, cork
      and paper are not modelled, so 8 g must be checked on them.
    · HOP is not covered. It leaves the table by a different drive, and that
      push has not been simulated for a sensor. HOP works as before.
    · The gyroscope's zero is averaged over the whole armed time, even if
      someone shakes the table during it. That was not simulated.
    · The main loop does not feed the detector yet, and the wheel still gets
      "airborne" from its old input.
    · The 25° windows still wait for D148, as in R35.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  LEAP         The cube can time its own flight, in simulation.
  v.1  LONG JUMP    The self-check now has a source for its numbers.
  v.2  SWINGS       Strides of 10 mm and more are timed to 3 ms.
  v.3  LEVITATION   Still research. Worth noting for later: a hovering cube is
                    held up, so its sensor reads 1 g as on a table. This
                    detector will not see hovering.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 36 — THE PROOF PRINT
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 44. A school cook who makes linocut
  prints on Saturday mornings at a table in the hallway: one block, three
  colours, twelve sheets. No press, only a wooden spoon and pressure.
  A design hypothesis, not a product claim.

  WHY A CUBE
    · Ink is on both hands for two hours. A phone would be black by ten.
    · Each colour must dry before the next, and the ink on the slab stiffens
      while the sheets are being hung. There are two clocks at once.
    · The forearm rests on the table while rubbing, so a tap in the wood
      is felt.

  A SATURDAY
    · 09:00. The cube stands on its pad at the back edge. The operator sets
      two reminders before inking up: slab and drying line.
    · 09:25. A NUDGE under the forearm: the slab is getting stiff.
    · 10:10. One HOP: the first colour is dry enough for the second.
    · 10:15. The Memory question is ready. The block is inked and lies face
      up, so it waits.
    · 11:30. The twelfth sheet is up. The Index of Systems marks a rare
      moment: a LEAP. The operator is already reaching for the rag, and a
      sleeve brushes the cube in the air.
    · 11:31. The cube lands, a little short. THE SETTLE closes the morning.

  WHY R36 MATTERS HERE
    · This is the table where hands cross the cube's path. A brushed LEAP
      must not teach the cube that its spring is weak (§05).
    · Rubbing with the spoon rocks the table. The cube waits until everything
      is still before it jumps.
    · Damp paper and blotters are soft ground. Landings there may not count
      (§05), so the cube learns on the bare wood near its pad.

  RULES THIS ADDS
    · Two reminders running side by side, started by the user. Like R35's
      list of waits, this needs the signal proposed in R30 (D144).
    · No LEAP while a hand is over the table, if the distance sensors can
      see it. Not studied.
    · Ink on the feet or tip prints on the next sheet. Both must wipe clean.

  Consumer market: printmakers, screen printers, stamp and card makers,
  sign painters, and teachers of these crafts.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82.
  D0   PROCESS. Merge this branch (R01 → R36) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D156 NEW. Flight detection in firmware. Built, switched off. Recommend:
       adopt as the only source for G12 and the correction, and switch
       neither on without it.
  D157 NEW. The circuit board's lowest resonance at 600 Hz or more.
       Recommend: adopt as a layout requirement now. It costs a few glue
       points today and a new board later.
  D148 (plunger at 25°), D154, D155 and earlier open decisions are
       unchanged.

  NEW BENCH TESTS
    B84  Tap the mounted board and read its sensor. PASS: nothing below
         600 Hz.
    B85  Twenty LEAPs filmed at 240 pictures a second beside the sensor
         record. PASS: flight times agree within one picture, 4.2 ms. Then
         ten landings each on wood, cloth and cork for the 8 g limit.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R37) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, starting with grip and flight time.
  · If not: feed the detector from the main loop, give the wheel its
    "airborne" from it, zero the gyroscope only while still, and simulate
    the HOP's push so that HOP is covered.
  · Use Case 37, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R36
================================================================================
