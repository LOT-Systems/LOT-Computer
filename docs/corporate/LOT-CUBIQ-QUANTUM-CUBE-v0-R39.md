================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R39
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R39
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2027-01-01
VERSION:  0.39 — PATIENCE
STATUS:   v.0 — PRE-HARDWARE · PATIENCE WRITTEN, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R38.md (2026-11-10 … 2026-12-31)
================================================================================

R39 is the thirty-ninth development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

Since R38 the cube knows when it is still. On a table that will not rest it
still wound its spring, held it for 10 s, gave up and made a NUDGE. R38
proposed to make that NUDGE at once. R39 tried it, and found something
better.

  1. WAIT WITH THE SPRING RELAXED (F285). On a restless table the LEAP stays
     in the queue for up to 60 s and starts when the table calms. On a
     machine that pauses every 40 s, 91 % of LEAPs happen instead of 38 %.
  2. A NUDGE AT ONCE IS THE WRONG ANSWER (F286, corrects R38 §05). It gives
     away LEAPs that only needed a few seconds.
  3. A WOUND SPRING NO LONGER STAYS WOUND (F287, closes most of F284). After
     a fall it relaxes within 60 s, even on a floor that keeps moving.
  4. THE SENSOR CANNOT STAY ON ALL DAY (F288). Off the pad that would cut 152
     days of battery to about 15.
  5. TWO OF OUR RULES DISAGREE (F289, open). R06 says: wait 120 s after
     vibration before a jump. R38 and R39 jump after half a second.
  6. Use Case 39 — THE WASH DAY.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R38.md in full. -v0.md: spec and roadmap in full, use cases up to 11
    and 37 to 38, the others by title. The energy budget in -R04.md and rule
    G9 in -R06.md. Other reports were searched, not re-read.
  Firmware and scripts
    cubiq_fsm, cubiq_air and cubiq_loop, R38's script and test program.
  LOT® Institute and corporate corpus
    Parts of LOT-CUBIQ-VISION.md, LOT-CUBIQ-OPERATOR.md, LOT_QI46_ENGINE.md
    and CQGS-WHITE-PAPER-SNAPSHOT.md. The white paper says the cost of
    inference is the quality of listening. Here it is literal: listening to
    the table costs battery (F288), and waiting for it costs seconds (F285).
  Other branches
    This cycle continues `claude/tender-turing-5gvypt` (R01 → R38), the
    longest chain.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_loop.{h,c}    NEW  cubiq_loop_set_patience()
  firmware/cubiq/cubiq_air.{h,c}     remembers the last still moment
  firmware/cubiq/cubiq_fsm.{h,c}     relaxes a wound spring after a fixed time
  firmware/cubiq/cubiq_r39_test.c    NEW  test program
  scripts/cubiq-r39-patience.py      NEW  the tables in §02, §03 and §05
  docs/corporate/…-R39.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Everything is off unless cubiq_loop_set_patience() is called. It costs 328
  bytes of memory. Not changed: signal contract, platform code, app, print
  files.

--------------------------------------------------------------------------------
02 // PATIENCE (F285, F286)
--------------------------------------------------------------------------------

  THE RULE
    · If the sensor has watched for 3 s and seen no still moment, a LEAP or a
      JUMP is not started. It stays in the queue and the spring stays relaxed.
    · It starts at the next still moment.
    · After 60 s, or 5 s before the signal expires, it becomes a NUDGE.
    · Other signals do not wait for it.
    · If the sensor was only just switched on, it does not know. Then the cube
      does what R38 did: it winds, and waits up to 10 s.

  THREE RULES ON THE SAME 300 MOMENTS. The signal arrives at a random time.
  Times count from the signal and are medians. "Wasted" means the spring was
  wound and relaxed again without a jump.

    the table                     rule            LEAPs    after    wasted
    still                         all three       100 %    1.5 s      0 %
    a beat, 90 a minute           R38             100 %    2.5 s      0 %
                                  NUDGE at once    89 %    2.6 s      0 %
                                  patience        100 %    2.7 s      0 %
    hard typing, 60 s on,         R38              96 %    2.9 s      4 %
      15 s off                    NUDGE at once    65 %    2.8 s      3 %
                                  patience         96 %    4.1 s      4 %
    a machine, 12 s on, 4 s off   R38              87 %    5.0 s     13 %
                                  NUDGE at once    27 %    1.5 s     13 %
                                  patience         87 %    6.3 s     13 %
    a machine, 40 s on, 10 s off  R38              38 %    2.3 s     62 %
                                  NUDGE at once    15 %    1.5 s      9 %
                                  patience         91 %   15.5 s      9 %
    a machine that never stops    R38               0 %      -      100 %
                                  NUDGE at once     0 %      -        0 %
                                  patience          0 %      -        0 %

  The rest of each row became NUDGEs. No signal was lost.

  · Patience pays when the pauses are more than 10 s apart. When they are
    closer together, R38 was as good and a second or so faster.
  · On a table that never rests the NUDGE now comes after 60 s, not after
    12.6 s. That is the price. The spring is not wound at all.
  · STILL WASTED: if the table was calm a moment ago, the cube winds, and a
    machine that starts just then makes it give up after 10 s. Going back to
    waiting would be better than a NUDGE. Proposed for R40.

  WHY 3 s. Tried from 1 to 8 s with other random moments. Shorter makes
  typing slower (4.9 s at 1 s, 4.0 s at 3 s). Longer wastes more windings on
  the 40 s machine (6 % at 3 s, 18 % at 8 s). 3 s is a compromise, not an
  optimum.

  The 60 s are a choice. The model can't say how long a message may wait.

--------------------------------------------------------------------------------
03 // THE SENSOR CANNOT STAY ON ALL DAY (F288)
--------------------------------------------------------------------------------

  R04 budgeted 40 µA for the sleeping cube, with the sensor asleep too.
  Patience needs the sensor on. A sensor of this class draws about 0.6 mA (an
  estimate, no part has been chosen):

    sensor asleep between signals                  152 days off the pad
    sensor on all day                               15 days
    sensor on for 70 s per LEAP, 12 LEAPs a day    140 days

  REQUIREMENT (D166): on the pad the sensor may stay on. Off the pad it is
  switched on when a signal arrives, or 3 s before one that is planned. An
  unplanned LEAP then behaves as in R38. R38 did not mention this cost.

--------------------------------------------------------------------------------
04 // TWO RULES THAT DISAGREE (F289, OPEN)
--------------------------------------------------------------------------------

  R06 wrote rule G9 for a workbench. If the table vibrates by more than 0.05 g
  (average over 1 s), nothing moves, and a jump comes only after 120 s of
  quiet, because people put tools down and pick them up again. R38 and R39
  jump after 0.56 s of quiet.

  · They meet rarely today. By estimate the machine in §02 (0.035 g) and the
    beats (about 0.045 g at 90 a minute) stay below G9's limit. The hard
    typing (about 0.057 g) is above it.
  · No code measures G9. The main loop takes it as a flag, and only test
    programs have ever set it. G2 was in the same state until R38.
  · G9 also lets a signal expire without any motion. R38 removed that from G2,
    and R06 wanted it: a NUDGE on a shaking table is not felt.

  RECOMMENDATION (D167): G9 first, patience below it. Above 0.05 g the cube
  keeps R06's 120 s. Until G9 is measured in code, patience should not be
  switched on where tools are used.

--------------------------------------------------------------------------------
05 // THE SPRING THAT STAYED WOUND (F287)
--------------------------------------------------------------------------------

  If the cube falls while it winds, the motor stops and the spring stays
  partly wound. Until now it was relaxed only once the cube was still. Now it
  is also relaxed after 60 s without a fall and without a hand.

    after the fall                          until R38       now
    lies still                              at once         at once
    lies on something that keeps moving     never           after 60 s
    is picked up for a while                never           60 s after that
    falls again                             never           60 s after that
    stays in a hand or a moving bag         never           NEVER (open)

  · The last row follows D162 as R38 wrote it: "not in a hand". But before a
    fall the cube already relaxes its spring in a hand (rule G7). Relaxing
    only lowers the stored energy. So the exception may protect nothing. See
    D165.
  · My first version forgot a second fall: the clock kept running. The random
    test and one scenario both found it.

--------------------------------------------------------------------------------
06 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r39-patience.py     (all 6 parts)        PASS
  python3 -I scripts/cubiq-r38-still.py        (all but "old")      PASS
  python3 -I scripts/cubiq-r37-loop.py         (all but "old")      PASS
  python3 -I scripts/cubiq-r36-air.py          (all but "old")      PASS
  python3 -I scripts/cubiq-r35-trim.py                              PENDING
  python3 -I scripts/cubiq-r34-stride-25.py                         PENDING
  python3 -I scripts/cubiq-r33-two-sided.py                         PENDING
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PENDING
  The "old" parts of R37 and R38 run inside R39's.

    · 20 of 20 scenarios pass, built with gcc, clang and memory checks.
    · 3,440 random LEAPs with 3,436 other signals mixed in, on rocking
      tables, with late and silent sensors: none was lost. With a working
      sensor none was wound on a table that had rocked for 3.9 s, and with no
      other signal in the way every LEAP came within 2.3 s of the calm.
    · 3,300 random falls: the spring never relaxed too early, and never too
      late. In 465 it was still wound at the end, after up to 400 s of falls
      and hands.
    · Twelve faults planted on purpose were all found.
    · Switched off, all earlier test programs print the same as on the code
      of R32 (30 runs), R36 (39), R37 (6) and R38 (6).

  LIMITS
    · How strong a real washing machine or real typing is, and how long their
      pauses are, has not been measured. The rows in §02 are a scale.
    · If the sensor fails in mid-jump the cube takes it for a fall and stops
      until someone runs the self-test. That is R36's rule, seen here in 7
      random cases.
    · The 5 s before expiry cover a SETTLE, a NUDGE or a HOP that happens to
      be running, not a second LEAP.
    · The tests use the v.0 LEAP. No signal asks for a JUMP yet (D27).
    · A hanging shelf can still fool the still check (R38 F281).
    · R38 also planned to switch on the self-correction and the two-sided
      self-check from the main loop, and a v.2 walk with the sensor. Not done.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP, LEAP    A LEAP is no longer spent on a bad moment. In simulation.
  v.1  LONG JUMP    The same code covers the JUMP, whose larger spring takes
                    3 to 4 s to wind (R10). Only the LEAP was tested.
  v.2  SWINGS       A walk does not use this rule yet. On a restless table it
                    should stop between strides, spring relaxed, and go on.
  v.3  LEVITATION   Research. A hovering cube needs its sensor and its field
                    on all the time. §03 shows that the sensor alone uses up
                    the battery in two weeks, so hovering belongs on the pad.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 39 — THE WASH DAY
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 63. A retired postal worker in a small
  flat who washes and mends clothes for the neighbours. The folding table
  stands over the washing machine. A design hypothesis, not a product claim.

  WHY A CUBE
    · Wet hands, a hot iron, pins between the lips. The phone is in another
      room because steam is bad for it.
    · A washing machine has its own beeps, and so has everything else in the
      flat. One more sound would be lost.
    · The table shakes for most of the morning. A cube that gives up after
      10 s would rarely jump here.

  A MORNING
    · 08:30. The cube is on its pad at the far end of the table, away from the
      iron. The first load turns.
    · 09:05. The Memory question is ready. A NUDGE. The drum is turning and it
      goes unfelt. The question waits in the app, as always.
    · 09:40. The Index of Systems marks a rare moment, a LEAP. The drum is
      turning. The cube does nothing, and its spring is relaxed. Twenty
      seconds later the drum stops to change direction, and the cube jumps.
    · 10:15. The spin cycle, several minutes without a pause. Another rare
      moment would end as a NUDGE after a minute.
    · 11:00. The machine is empty and the table is quiet. The Assembly phase
      advances. THE SETTLE.

  WHY R39 MATTERS HERE
    · In the model, with pauses every 40 s, 91 % of LEAPs find one (§02).
    · The cube is silent while it waits. It does not wind and unwind beside
      someone who is counting stitches.

  RULES THIS ADDS
    · WAITING LOOKS LIKE NOTHING. That is right for most people, but the app
      should say "waiting for the table to calm". The cube already reports the
      reason once (DEFERRED, "G2_restless").
    · A NUDGE ON A SHAKING TABLE IS PROBABLY NOT FELT, and the cube books it
      as done. Same gap as in R38.
    · Steam fogs the sensor that looks for the table edge. R11's rule holds:
      a fogged window means SETTLE only.
    · A strong spin cycle may shake the table by more than 0.05 g. Then G9
      should apply (§04).

  Consumer market: people who share a table with a machine: laundries and
  alteration shops, home sewing, small kitchens, 3D-printer desks.

--------------------------------------------------------------------------------
09 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. Four cycles have now refined
       a sensor that has never been read on a real table.
  D0   PROCESS. Merge this branch (R01 → R39) to master, or point the routine
       at one long-lived branch. Master still holds only R01.
  D164 NEW. Patience: 3 s, then wait up to 60 s. Recommend: adopt, switched on
       together with D160. It replaces R38's proposal of a NUDGE at once.
  D162 from R38: relax the spring 60 s after a fall. NOW BUILT, switched off.
       Recommend: adopt.
  D165 NEW. Should it also relax in a hand or a bag? Recommend: yes, by the
       same 60 s. Not built. Check first that the motor can't pinch a finger.
  D166 NEW. Off the pad the sensor sleeps between signals. Recommend: adopt.
  D167 NEW. G9 before patience (§04). Recommend: adopt, and measure G9 in code
       next.
  Earlier open decisions are unchanged.

  NEW BENCH TESTS
    B90  The sensor on a table over a running washing machine, one full wash.
         RECORD: strength in g, length of the pauses, share of time still.
         PASS: in 90 % of tries outside the spin cycle, a still moment within
         60 s.
    B91  Wind half way, stop the motor, lay the mechanism on a shaking plate.
         PASS: relaxed 60 to 62 s later, 20 of 20.

--------------------------------------------------------------------------------
10 // NEXT CYCLE (R40) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, with B86, B88 and B90 first.
  · If not: measure G9 from the samples and put it before patience (D167);
    return to waiting when the 10 s run out (§02); D165 if approved.
  · Then the items carried over from R37: self-correction and two-sided
    self-check from the main loop, a v.2 walk with the sensor.
  · Use Case 40, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R39
================================================================================
