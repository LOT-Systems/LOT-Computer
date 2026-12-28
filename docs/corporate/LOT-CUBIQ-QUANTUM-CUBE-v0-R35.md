================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R35
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R35
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-28
VERSION:  0.35 — LEARN ONLY FROM A CLEAN JUMP
STATUS:   v.0 — PRE-HARDWARE · SELF-CORRECTION IN FIRMWARE, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R34.md (2026-11-10 … 2026-12-27)
================================================================================

R35 is the thirty-fifth development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

R34 found that a cube can correct a spring that is too strong or too weak
by timing its own flights. R35 builds that into the firmware, switched off,
and looks for ways to fool it.

  1. IT IS BUILT (F265). The cube times its first five LEAPs, then arms a
     little more or less. Switched off, the firmware behaves as before.
  2. IT CAN BE FOOLED (F266). A slipping tip also shortens the flight. The
     cube would take that for a weak spring and arm up to the limit of 20 %
     harder. R34 missed this. The firmware now learns only from flights
     with a sound spin.
  3. THE CUBE THAT ROLLED IS FIXED, BUT NOT BY THIS ALONE (F267). It rolled
     in 59 % of long jumps, in 9 % with the correction, and in none of
     2,000 with the correction and 7 % less energy. So D155 is a safety
     measure, not only a matter of table length.
  4. NO SECOND ROUND OF TEST LEAPS (F268). The self-check does not have to
     be repeated after the correction.
  5. ROUGH TIMING IS GOOD ENOUGH (F269).
  6. Use Case 35 — THE BINDERY.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R34.md in full (this cycle follows R34 §12). Sections only: -v0.md §07
    (use cases), -R32.md §09-§10, -R31.md §08. Other reports were searched,
    not re-read.
  Firmware
    cubiq_fsm and cubiq_g12 in full, cubiq_loop where it calls them.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md in full. LOT-CUBIQ-OPERATOR.md §01-§02.
  Other branches
    This cycle continues `claude/tender-turing-l78mh9` (R01 → R34), the
    longest chain. No CUBIQ document on any branch of this routine mentions
    bookbinding.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_fsm.{h,c}     the correction, off unless switched on
  firmware/cubiq/cubiq_r35_test.c    NEW  its test program
  scripts/cubiq-r35-trim.py          NEW  every number in this report
  docs/corporate/…-R35.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Not changed: signal contract, platform code, app, print files.

--------------------------------------------------------------------------------
02 // HOW IT WORKS (F265)
--------------------------------------------------------------------------------

  The longer the flight, the stronger the spring. For each LEAP:

      strength    =  (own flight / 125.2 ms)²  /  correction used
      correction  =  1 / (middle value of the last five strengths)

  · Dividing by the correction already in use keeps it from creeping. After
    50 more LEAPs the test cube still armed to the same level.
  · The first five LEAPs are thrown as built.
  · The correction applies to LEAP, both JUMPs and every walking stride.
    HOP has its own drive and is not affected.
  · It is limited to 20 % either way, and to the travel the cam has. JUMP
    200 also gets the 7 % less of D155.
  · It is fixed when a gesture starts, so letting the spring down again
    ends at the right level.
  · A spring that weakens by 10 % is followed after three LEAPs.
  · A fall clears it. A fall can bend a spring, and the self-check starts
    again then as well.

  A LEAP counts only if nothing touched the cube, the gyroscope was not
  overloaded, the flight took 99 to 143 ms, and the spin was 7 to 49 °/s,
  the LEAP window of R34 §03. The last condition is the subject of §03.

--------------------------------------------------------------------------------
03 // A SLIPPING TIP LOOKS LIKE A WEAK SPRING (F266)
--------------------------------------------------------------------------------

  Oil, dust or damp wood can make the tip slip during the push. 400
  simulated cubes made five LEAPs at each grip:

    grip of the tip    flight     spin       learned without      learned with
                                             the spin check       the spin check
    0.60 to 1.00      125.0 ms     32 °/s         0 %                  0 %
    0.40 to 0.45      123.2 ms     47 °/s        +3 %                  0 %
    0.35 to 0.40      116.0 ms    166 °/s       +17 %                nothing
    0.30 to 0.35      110.7 ms    284 °/s       +20 % (limit)        nothing
    0.20 to 0.30      107.7 ms    453 °/s       +20 % (limit)        nothing

    (Middle cube of each row. At grip 0.40 to 0.45 single cubes still learn
    up to 13 % with the check; on a good tip a truly weak cube may learn
    the full 20 %.)

  What happens when someone then wipes the tip clean, for the 400 cubes
  that learned at grip 0.30 to 0.35:

                          LEAP, middle     JUMP 150, farthest     past 201 mm
                                                                  or rolled
    without the check         49 mm              228 mm            19 of 400
    with the check            41 mm              196 mm             0 of 400

  · CORRECTION TO R34 §05. It said the correction "does not see the feet".
    It also does not see the tip, and that is the worse error: it makes the
    cube push harder just when the surface is bad.
  · The spin tells the two apart. A weak spring flies short but turns as
    usual. A slipping tip flies short and spins fast.
  · The test stride of D149 would stop most of these LEAPs before they
    happen. The spin check protects the cube even without it.

--------------------------------------------------------------------------------
04 // THE CUBE THAT ROLLED (F267)
--------------------------------------------------------------------------------

  R34 found one approved cube in 8,715 that rolled over: aim 0.79 mm ahead,
  spring 6.5 % too strong. Here is that same cube, 2,000 jumps of 200 mm
  each way, with new friction, bounce and scatter every time:

                                       rolls             spin
    as built                       1,180 of 2,000      −19.5 °/s
    corrected                        188 of 2,000      −17.7 °/s
    corrected, 7 % less energy         0 of 2,000      −15.7 °/s

  · R34 saw one bad jump. In fact this cube fails more often than not. A
    rare cube, but a bad one for whoever owns it.
  · Its correction came out between 0.92 and 0.96. It cannot do more: this
    cube is also hard to turn (17 % more inertia than usual), and flight
    time does not show that.
  · D155 was proposed in R34 to save table. It turns out to be what makes
    this cube safe.

--------------------------------------------------------------------------------
05 // DOES THE SELF-CHECK HAVE TO RUN AGAIN? (F268)
--------------------------------------------------------------------------------

  The self-check G12 approves a cube on five LEAPs. The correction then
  changes how it jumps. Is the approval still valid, or should the cube
  make five more LEAPs first? Cubes that rolled at least once:

                                          cubes built like      ordinary cubes
                                          the one of §04        near a limit
    not corrected, full energy              1 of 1,389            0 of 2,645
    approved before the correction
      full energy                           0 of 1,389            0 of 2,645
      7 % less                              0 of 1,389            0 of 2,645
    approved again after it
      full energy                           1 of 1,397            1 of 2,638
      7 % less                              0 of 1,397            0 of 2,638

  · Checking again brings nothing measurable, and costs five LEAPs. The
    firmware keeps the first approval.
  · These counts are too small to rank the rows. A smaller run with other
    random numbers had one rolling cube in 921 in the second row, approved
    before the correction, full energy. What the runs do show: with
    correction and 7 % less energy, no approved cube rolled in any of them. The
    left column is one jump per cube, the right column three.

--------------------------------------------------------------------------------
06 // HOW WELL MUST THE CUBE TIME ITSELF? (F269)
--------------------------------------------------------------------------------

  Where 1,000 well-aimed cubes stop after a JUMP 200. The table ahead is
  free for 251 mm. All corrected rows use 7 % less energy.

    timing of each flight           spread    middle    farthest    past 251
    not corrected, full energy     14.8 mm    206 mm     265 mm        6
    wrong by 1 ms at random         8.2 mm    190 mm     228 mm        0
    wrong by 4 ms at random         9.9 mm    190 mm     237 mm        0
    always 3 ms too short           9.3 mm    197 mm     240 mm        0
    always 6 ms too short          11.1 mm    203 mm     245 mm        0
    always 6 ms too long            8.3 mm    174 mm     243 mm        0

  · Even 6 ms of steady error keeps every cube on the free table. It only
    shifts the range.
  · The same holds for the 125.2 ms in the formula. That number comes from
    the model. If real cubes usually fly 6 ms longer or shorter, every
    correction will be wrong by about 10 %. It must be measured before the
    correction is switched on (B83, new).

--------------------------------------------------------------------------------
07 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r35-trim.py                              PASS
  python3 -I scripts/cubiq-r35-trim.py --full rolls                 PASS
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PASS
  python3 -I scripts/cubiq-r33-two-sided.py                         PASS
  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r29-rest-fixes.py --quick            1 FAILED
  python3 -I scripts/cubiq-r30-pad-reference.py --quick         1 FAILED
  Each takes a few minutes on 4 cores. The parts of the R35 script can run
  side by side. §05, right column, quotes the --full sample.

    · THE TWO FAILURES ARE NOT NEW. Both scripts insist that only the walk
      files have changed since R28 and R29. R33 changed others, so they
      have failed since then. R33 and R34 did not report it. Run on R34's
      code they fail the same check, and every number they print about
      walks is the same as here.
    · Switched off means unchanged: 33 runs of 14 earlier test programs
      print the same on R34's code and on this code.
    · The correction agrees with a second version written in Python on
      200,000 random commands, built with gcc, clang and memory checks.
      18 of 18 state machine scenarios pass. Nine faults planted on
      purpose were all found.
    · One check failed on the first run: it expected more than 20 cubes in
      trouble in §03, and there were 19. The limit was my guess and is now
      10. The result did not change.
    · Not run: the scripts of R16 to R28, which pin the firmware files of
      their own cycle, and of R31 and R32, which use no firmware. The C test
      programs of R16 to R23 are among the 14 above.

  LIMITS
    · The launch model is R33's: motion in one plane, and estimated spread
      of springs, friction and mass.
    · The state machine does not yet get the flight time from the motion
      sensor. It is handed a number. Detecting lift-off and landing to
      within a few milliseconds is still to be written.
    · The two-sided self-check in the firmware still has the 30° windows of
      R33. The 25° windows wait for D148. The correction uses the 25° LEAP
      window. Both belong together before either is switched on.
    · Walking with the correction on was tested in the state machine only,
      not in the walk simulation of R34 §06.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  LEAP         Can be corrected, downward only: its cam has no more
                    travel for a weak spring.
  v.1  LONG JUMP    The known unsafe cube is safe in the model, with
                    correction and 7 % less energy.
  v.2  SWINGS       Strides use the same correction.
  v.3  LEVITATION   Still research, no change.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 35 — THE BINDERY
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 38. A translator who binds books at the
  kitchen table on Sundays: old paperbacks into hard covers, and once a year
  a printed LOT® log as a gift to themselves.
  A design hypothesis, not a product claim.

  WHY A CUBE
    · Paste is on both hands from the first minute. A phone would get paste
      on it, and so would the book.
    · The work is a chain of waits. Paste must be tacky before the cover
      goes on, and too long is as bad as too short.
    · The table carries a tap to both forearms.

  A SUNDAY
    · 10:00. The cube stands at the far end of the table, away from the
      paste. The operator picks the day's list of waits, then washes up.
    · 10:20. First spine pasted. When the wait is over: one HOP.
    · 11:05. The cover is on and the book is under weights. Pressing takes
      hours, so the cube goes quiet.
    · 11:10. The Memory question arrives as a NUDGE. Nothing is wet now, so
      this is a good moment.
    · 16:00. The weights come off. The book opens flat. The operator logs
      it, and the Index of Systems marks a rare moment: a LEAP.
    · 16:05. THE SETTLE closes the day.

  WHY R35 MATTERS HERE
    · Binders lay waxed paper between wet pages. A sheet left on the table
      is a very slippery floor. The test stride of D149 should refuse a
      LEAP there. If one happens anyway, it is short and spins fast.
    · Without the check of §03 the cube would learn from that sheet, and
      push too hard for its next LEAPs on bare wood, toward the paste.
    · With it, the cube learns nothing from the waxed paper.

  RULES THIS ADDS
    · A list of waits started by the user. It needs the signal proposed in
      R30 (D144); today's contract has none.
    · No LEAP while a wait is running: something on the table is wet.
    · Paste on the tip is not studied. It may grip, slip or glue the
      plunger in place. The tip must be easy to wipe.

  Consumer market: bookbinders, paper and card makers, picture framers,
  model builders, and others who wait for glue, varnish or paint to dry.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. It now also gives the one
       number the correction needs, the usual flight time (B83).
  D0   PROCESS. Merge this branch (R01 → R35) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D155 STRONGER. JUMP 200 with 7 % less energy. Recommend: adopt. §04 makes
       it a safety measure.
  D154 BUILT, switched off. Recommend: leave it off until B83.
  D148 Plunger at 25°. Recommend: adopt, so that R36 can put the matching
       self-check windows into the firmware.
  D149 to D153 and earlier open decisions are unchanged.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R36) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, starting with grip and flight time.
  · If not: lift-off and landing from the motion sensor, tested on
    simulated sensor data. The self-check, the correction and the test
    stride all depend on it, and it does not exist yet.
  · Use Case 36, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R35
================================================================================
