================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R38
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R38
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-31
VERSION:  0.38 — THE STILL MOMENT
STATUS:   v.0 — PRE-HARDWARE · STILLNESS CHECK WRITTEN, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R37.md (2026-11-10 … 2026-12-30)
================================================================================

R38 is the thirty-eighth development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

Before a LEAP the cube must stand still. R03 wrote that rule in November
(guard G2), but no code ever checked it: every test simply told the cube "you
are still". R38 lets the cube find out for itself.

  1. THE CUBE NOW KNOWS WHEN IT IS STILL (F280). Two senses together: the
     gyroscope sees a quick swing, gravity betrays a slow one.
  2. ONE SENSE IS NOT ENOUGH (F281). On a standing table either one alone
     lets hundreds or thousands of bad moments through, both together almost
     none. A hanging shelf can still fool them.
  3. IT MUST FORGIVE ITS OWN MOTOR (F282). Otherwise every LEAP starts
     0.5 s later and misses the 1.5 s limit.
  4. NO MESSAGE IS LOST (F283). On a table that never rests, the old code
     gave up after 10 s without moving at all. Now it ends in a NUDGE.
  5. A SPRING CAN STAY WOUND (F284, open). After a fall onto something that
     keeps moving, such as a boat.
  6. Use Case 38 — THE LOOM.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -v0.md (use cases and brand) and -R37.md in full, guard G2 in -R03.md.
    Other reports were searched, not re-read.
  Firmware and scripts
    cubiq_air and cubiq_fsm in full, cubiq_loop's header and main loop, R37's
    script and test program.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md. Parts of LOT-CUBIQ-OPERATOR.md, of
    LOT_QI46_ENGINE.md (Layers 0 and 1) and of CQGS-WHITE-PAPER-SNAPSHOT.md.
    The white paper describes a factory that first listens to its material.
    This cycle does the same for the cube: listen to the table, then move.
  Other branches
    This cycle continues `claude/tender-turing-1w982l` (R01 → R37), the
    longest chain. No report in this chain mentions a loom, and no use case
    named in a commit title on this routine's other branches does.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_air.{h,c}     NEW PART  cubiq_still, the check
  firmware/cubiq/cubiq_loop.{h,c}    feeds it, and uses its answer for G2
  firmware/cubiq/cubiq_fsm.{h,c}     NUDGE after 10 s without a still moment
  firmware/cubiq/cubiq_r38_test.c    NEW  test program
  scripts/cubiq-r38-still.py         NEW  the tables in §03 to §05
  docs/corporate/…-R38.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Everything is off unless cubiq_loop_set_still() is called. It costs 648
  bytes of memory. Not changed: signal contract, platform code, app, print
  files.

--------------------------------------------------------------------------------
02 // THE RULE (F280)
--------------------------------------------------------------------------------

  The cube averages its sensor over 40 ms at a time and compares the last 14
  averages, a little over half a second. It is still if:

    · the gyroscope averages lie within 0.3 °/s of each other;
    · the sideways pull of gravity stays within 4 thousandths of a g, which
      is a tilt of about a quarter of a degree;
    · no single reading jumped by 0.1 g or more;
    · the sensor is alive: readings arrive, they vary, and they show about
      1 g. A falling cube is quiet too, but it is not still.

  Only changes count. A sensor with a constant error does not matter, and
  neither does a table that stands slightly crooked.

  WHY TWO SENSES. During a slow swing the gyroscope reads a steady value for
  half a second, which looks exactly like its own zero error. But a cube that
  keeps turning keeps tilting, and gravity shows that.

--------------------------------------------------------------------------------
03 // MOVING TABLES (F281)
--------------------------------------------------------------------------------

  20,000 random moments per row. "Bad" means the cube was allowed to jump
  while its gyroscope zero was wrong by more than 0.5 °/s, the limit that
  bench test B87 sets.

    the table             fastest    R37 alone          with the check
                          turn       allowed    bad     allowed    bad
    rocks on its feet      1 °/s      19399    12992        12       4
    rocks on its feet      2 °/s      17069    14615         0       0
    rocks on its feet      5 °/s      13170    12455         0       0
    tilts under the cube   1 °/s      19386    13155        11       1
    someone leans on it    1 °/s      20000    10030      3923       0
    someone leans on it    5 °/s      19954    15849      1865       0
    a hanging shelf        1 °/s      20000    13258       382     382
    a hanging shelf        2 °/s      20000    16700         0       0

  · On a standing table the worst zero let through was 0.63 °/s off. Before,
    it could be off by as much as the table turned.
  · "Allowed" while someone leans means the moments before the push starts or
    after it ends. None of them was bad.
  · Below about 0.3 °/s the rocking is often allowed, and harmless.
  · A HANGING SHELF IS THE WEAK SPOT. On something that swings like a
    pendulum, gravity seems to swing along, so the second sense is blind. Slow
    swings of about 1 °/s get through, up to 0.95 °/s off.

  WHAT EACH PART DOES. Bad moments let through at 1 °/s, of 20,000, in a
  separate run of the same model:

                                standing table    hanging shelf
    gyroscope only                    2127               463
    gravity only                       439             13353
    both, but only 0.2 s              4022              7160
    both, 0.56 s                         0               463

  R03 guessed half a second in November. The model supports it: 0.2 s is far
  too short.

--------------------------------------------------------------------------------
04 // THE CUBE'S OWN NOISE (F282)
--------------------------------------------------------------------------------

  To jump, the cube winds a spring for 1.1 s and locks it with a latch that
  clicks. The check feels all of that. Time from the start of the gesture to
  the first motion (limit 1.5 s, R08):

    motor shakes the sensor by     its own noise     its own noise
                                   forgiven          counted
      0 mg                         1.32 s            1.32 s
     50 to 300 mg                  1.32 s            1.82 s
    400 mg                         1.85 s            1.82 s

  So while its motor runs, the cube allows a hum and one click at a time, and
  leaves the 15 ms after a click out of its averages. It still watches for
  tilting and turning during that time.

  · REQUIREMENT (D163): the motor may shake the sensor by at most 200 mg, and
    the latch by at most 2 g. The model passes at 300 mg and 3 g. No motor
    has been measured.
  · A COST: a real knock on the table while the spring winds can be mistaken
    for the latch. From 20 ms after the motor stops, knocks count again.
  · Three earlier drafts of this rule failed the random test: the click
    shifted the averages enough for the cube to hold itself up. Weighting
    each average toward its middle, and starting a new one after a click,
    solved it.

--------------------------------------------------------------------------------
05 // A BUSY TABLE (F283)
--------------------------------------------------------------------------------

  300 s each. How strong real typing or a real loom is has not been
  measured; the strengths below are a scale, not a claim.

    what happens on the table        still, share    LEAPs that find a
                                     of the time     moment within 10 s
    nothing                             100 %             100 %
    typing, 5 a second,  20 mg           64 %             100 %
                         50 mg           15 %             100 %
                        100 mg            5 %              98 %
    a beat, 40 a minute, 300 mg          55 %             100 %
    a beat, 80 a minute, 300 mg          11 %             100 %
    a hum, 50 Hz, 50 mg                 100 %             100 %
    a hum, 20 Hz, 50 mg                   0 %               0 %

  THE LOST MESSAGE. If no still moment came within 10 s, the old code relaxed
  the spring and went back to sleep. The signal was marked as done, but
  nothing had moved. R03 says a guard that fails must step down to a smaller
  gesture. Now it does: the spring relaxes and a NUDGE follows, 12.4 s after
  the start.

  · 12.4 s is late for a notification. A cube that has not been still for the
    last few seconds could choose the NUDGE at once and never wind the
    spring. That is proposed for R39.
  · A washing machine under the table (the 20 Hz row) means NUDGE only.

  THE SPRING THAT STAYS WOUND (F284, OPEN). If the cube falls while it winds
  its spring, it stops, and relaxes the spring once it is still. If it lands
  on something that never stops moving, it never does: in the test the spring
  was still half wound after an hour. This rule is from R12. It never showed,
  because "still" was always true. See D162.

--------------------------------------------------------------------------------
06 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r38-still.py        (all 6 parts)        PASS
  python3 -I scripts/cubiq-r37-loop.py         (all but "old")      PASS
  python3 -I scripts/cubiq-r36-air.py          (all but "old")      PASS
  python3 -I scripts/cubiq-r35-trim.py                              PASS
  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r33-two-sided.py                         PASS
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PASS
  R37's part "old" runs inside R38's. R36's was replaced by R37's.

    · The check agrees with a second version written in Python on 2.2 million
      readings, built with gcc, clang and memory checks.
    · 17 of 17 scenarios pass. 10,000 random LEAPs through the main loop, on
      rocking tables, with late, silent and stuck sensors and a shaking
      motor: every one ended in a LEAP or a NUDGE, none fired on a table that
      had rocked for 150 ms of the last half second, and none waited when
      the table was calm.
    · Fifteen faults planted on purpose were all found.
    · Switched off, all earlier test programs print the same as on the code
      of R32 (30 runs), R36 (39) and R37 (6).

  LIMITS
    · The noise of the sensor, the ringing of the table and the shaking of
      the motor are estimates.
    · A table that starts to move in the last 60 ms before the jump is not
      noticed in time.
    · The sensor reports turning in one direction only (nose up or down).
      Sideways rocking is seen through gravity. A slow turn on the spot, as
      on a revolving tray, is not seen at all.
    · The HOP does not ask whether the cube is still. It needs no gyroscope
      zero, but a HOP on a rocking table has not been studied.
    · The limits were chosen on the same models that then tested them, with
      other random numbers.
    · R37 also planned to switch on the self-correction and the two-sided
      self-check, and to run a v.2 walk with the sensor. Not done.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP, LEAP    The last guard that existed only on paper before a LEAP
                    fires now has code, in simulation.
  v.1  LONG JUMP    The self-check before a long jump gets a zero it can
                    trust, except on a hanging shelf.
  v.2  SWINGS       A walk is a chain of jumps, and the check runs before each
                    one. How long the cube needs to settle between strides is
                    not known yet.
  v.3  LEVITATION   Research. A hovering cube is never "still" by this rule if
                    it drifts, and the hanging shelf shows why: a body that
                    follows gravity cannot feel its own swing. It will need a
                    sense that looks at the table.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 38 — THE LOOM
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 47. A bus driver who weaves scarves on a
  small table loom before the late shift. A design hypothesis, not a product
  claim.

  WHY A CUBE
    · Weaving is a rhythm: throw the shuttle, change the shed, beat. A phone
      breaks it, and a lost count means unpicking a row.
    · Both hands and one eye follow the thread. The other sense that is free
      is touch, and the loom and the cube share one table.
    · The shift starts at a fixed time. Someone has to say so, gently, while
      there is still time to finish the row.

  A MORNING
    · 09:00. The cube stands on its pad beside the loom. The weaver beats
      about forty times a minute. The table jumps a little each time.
    · 09:40. The Memory question is ready. A NUDGE, felt through the table
      between two beats. The weaver answers it at the end of the stripe.
    · 10:25. A badge: one HOP.
    · 11:10. The Index of Systems marks a rare moment, a LEAP. The cube winds
      its spring, feels a beat, waits, and jumps in the pause after it.
    · 11:30. Time to stop and get ready. THE SETTLE.

  WHY R38 MATTERS HERE
    · Without the check the cube would jump in the middle of a beat, or, with
      a strict one, never. In the model, at forty beats a minute, the longest
      wait for a still moment is 0.7 s (§05).
    · If the weaver speeds up and no pause is long enough, the message still
      arrives, as a NUDGE.

  RULES THIS ADDS
    · THE CUBE WAITS FOR THE PAUSE. For people who work in a rhythm this may
      be the most noticeable thing about it, and it needs no setting.
    · A NUDGE between beats can be missed. Nothing checks yet whether a NUDGE
      was felt, or keeps it for the pause.
    · Loose warp threads catch on a jumping cube. The pad belongs on the side
      away from the thread.
    · The 11:30 reminder is started by the user and needs the signal proposed
      in R30 (D144).

  Consumer market: weavers, and others who work in beats on one table:
  leather stampers, jewellers at the hammer, drummers at a practice pad.

--------------------------------------------------------------------------------
09 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. Three cycles have now
       refined a sensor that has never been read on a real table.
  D0   PROCESS. Merge this branch (R01 → R38) to master, or point the
       routine at one long-lived branch. Master still holds only R01, so
       some runs began again at cycle 02.
  D160 NEW. CUBIQ_STILL_R38 as guard G2. Recommend: adopt, switched on at the
       first bench test together with D158.
  D161 NEW. A LEAP or JUMP that finds no still moment in 10 s becomes a
       NUDGE. Recommend: adopt.
  D162 NEW, OPEN. After a fall, should the spring relax after a fixed time
       even if the cube is never still? Recommend: yes, after 60 s, if it is
       not falling and not in a hand. A wound spring in a cube that may be
       picked up is the greater risk. Not built.
  D163 NEW. Requirement: motor at most 200 mg, latch at most 2 g, at the
       sensor. Recommend: adopt, and measure it (B88).
  Earlier open decisions are unchanged.

  NEW BENCH TESTS
    B88  Sensor on the LEAP mechanism while it winds and locks, 50 times.
         PASS: within D163, and the check says "still" throughout.
    B89  Sensor on a real table: someone typing, weaving, leaning, and a
         shelf on cords. PASS: a still moment within 10 s in 95 % of tries
         while typing, and never "still" while a second sensor reads 1 °/s
         or more on a standing table.

--------------------------------------------------------------------------------
10 // NEXT CYCLE (R39) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, with B86 and B88 first.
  · If not: choose the NUDGE at once when the table has been restless (§05);
    build D162 if approved; switch on the self-correction and the two-sided
    self-check from the main loop, and run a v.2 walk with the sensor.
  · Use Case 39, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R38
================================================================================
