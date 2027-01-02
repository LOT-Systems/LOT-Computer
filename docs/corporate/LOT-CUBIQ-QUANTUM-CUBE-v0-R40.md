================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R40
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R40
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2027-01-02
VERSION:  0.40 — WORK ON THE TABLE
STATUS:   v.0 — PRE-HARDWARE · GUARD G9 WRITTEN, SWITCHED OFF · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R39.md (2026-11-10 … 2027-01-01)
================================================================================

R40 is the fortieth development cycle of the v.0 actuated haptic notification
device. The goal has three stages: gestures on a desk (v.0), long jumps and
swings across a table (v.1, v.2), and levitation (v.3).

Since R38 the cube knows when its table is still. It did not know whether
somebody is working on it. R06 wrote a rule for that (G9), but no code ever
measured it.

  1. TODAY'S RULE JUMPS BESIDE A HAMMER (F291). In the model every LEAP on a
     table with a hammer on it came within 30 s of a blow. The pause between
     two blows looks like a still moment.
  2. THE CUBE NOW MEASURES WORK (F291). While somebody works, nothing moves.
     A jump waits for 120 s of quiet, as R06 asked.
  3. R06'S LIMIT IS PROBABLY TOO LOW (F292). At 0.05 g, footsteps and hard
     typing also count as work, and no LEAP happens at all. At 0.10 g they do
     not, and the hammer and the sander still do.
  4. AN OLD FAULT, FIXED (F290). If a LEAP arrived while the cube was held in
     a hand, the cube ignored every later signal until it was restarted. It
     has been in our code since R13.
  5. NO LEAP IS GIVEN UP TOO EARLY (F294). If the table starts to shake while
     the spring is wound, the LEAP goes back to the queue.
  6. Use Case 40 — THE LEATHER TABLE.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R39.md in full. -v0.md up to its first use case, the later ones by
    title. Rule G9 and Use Case 06 in -R06.md. Other reports were searched,
    not re-read.
  Firmware and scripts
    cubiq_loop and the sensor header in full, most of cubiq_fsm, the test
    programs of R38 and R39.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md in full, LOT-CUBIQ-OPERATOR.md up to section 03, the
    Quantum Cube passages of LOT_QI46_ENGINE.md and of the CQGS white paper.
    The engine document says a well-made tool responds to a skilled hand.
    Here the cube has to notice that the hand is busy.
  Other branches
    This cycle continues `claude/tender-turing-6e3e27` (R01 → R39), the
    longest chain.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_air.{h,c}     NEW  cubiq_shake: is somebody working?
  firmware/cubiq/cubiq_loop.{h,c}    NEW  cubiq_loop_set_shake()   guard G9
                                     NEW  cubiq_loop_set_again()   §05
                                     FIX  F290, always on
  firmware/cubiq/cubiq_r40_test.c    NEW  test program
  firmware/cubiq/cubiq_r13_test.c    looks for stuck cubes (§02)
  firmware/cubiq/cubiq_r39_test.c    can now be included by R40's
  scripts/cubiq-r40-work.py          NEW  every table in this report
  docs/corporate/…-R40.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Both new rules are off until they are switched on. They cost 496 bytes of
  memory. Not changed: signal contract, platform code, app, print files.

--------------------------------------------------------------------------------
02 // THE CUBE THAT WENT SILENT (F290)
--------------------------------------------------------------------------------

  The random tests for §03 pick the cube up at random times. One of them
  never ended. The cause was not in the new code.

    · A LEAP arrives while the cube is held. The cube starts the gesture,
      sees the hand and stops, all within one step of the main loop.
    · The loop looks for the end of a gesture one step later. It missed this
      one, and went on waiting for it.
    · From then on no signal moved the cube. Only a restart helped.

    a signal arrives in a hand;
    does the next one still move the cube?      LEAP           HOP
    R13, R32, R39                               never again    yes
    R40                                         yes            yes

  The fix is one line and always on.

  WHY NOBODY SAW IT. R13's random test had met it from the first day. Of its
  1,200 simulated stretches of 48 hours, 725 ended with a cube that would
  never move again. They all counted as passed, because the test checked what
  the cube did and never that it still did something. In that test hands are
  far more common than in life. With the fix the same inputs give 46 % more
  gestures in the first 400 runs (32,194 → 46,896), and R13's test now has
  the missing check.

  STILL OPEN (F293): that LEAP is used up. It ends without motion and does
  not come back once the cube is put down. And a HOP that arrives in a hand
  is performed there, because the hand is only checked while the big spring
  winds. See D168.

--------------------------------------------------------------------------------
03 // IS SOMEBODY WORKING? (F291)
--------------------------------------------------------------------------------

  THE RULE
    · A second is loud if the sensor varies by more than 0.05 g in it.
    · One loud second is a cup put down. Two of them, 2 to 30 s apart, are
      work.
    · For 30 s after work nothing moves. For 120 s there is no HOP, LEAP or
      JUMP. Both times are R06's.
    · A signal that expires while it waits expires without motion. That is
      also R06's rule: a NUDGE on a table being hit is not felt.
    · What the cube does itself is not counted, nor is being carried.
    · This comes before patience (R39). Patience starts after the work.

  "Two loud seconds" is new. By R06's letter one cup is enough, and the cube
  stays still for two minutes.

  FOUR RULES ON THE SAME 100 MOMENTS. Each LEAP has ten minutes to live.
  Times count from the signal and are medians. "Close" means less than 30 s
  after the last shake.

    the table                   rule                LEAPs    after   close
    a hammer,                   R39                 100 %    1.5 s   100 %
      5 s on, 25 s off          G9 (R06 and R40)      0 %      -       0 %
    a sander,                   R39                  97 %    5.0 s    97 %
      30 s on, 30 s off         G9 (R06 and R40)      0 %      -       0 %
    a cup put down              R39                 100 %    1.5 s    40 %
      about once a minute       G9 as R06 wrote it   89 %   87.7 s     7 %
                                G9 of R40           100 %    1.5 s    33 %
    a machine, 40 s on,         R39                  92 %   12.3 s    92 %
      10 s off, 0.035 g         G9 (R06 and R40)    100 %   14.8 s   100 %
    hard typing,                R39                  95 %    3.2 s    95 %
      60 s on, 15 s off         G9 (R06 and R40)      0 %      -       0 %
    walking,                    R39                 100 %    2.7 s   100 %
      90 steps a minute         G9 (R06 and R40)      0 %      -       0 %

  · The G9 rows also use §05. That is where the machine's 100 % come from.
  · The missing LEAPs expired. Nothing moved and nobody was told (§08).
  · The hammer is the reason for the rule: the cube is a small thing that
    jumps, and somebody is swinging a tool next to it.
  · Two cups within 30 s still look like work. In the slowest 5 % of the cup
    row the LEAP came after 190 s or more.
  · It takes about 3 s of work before the cube calls it work. Meanwhile a
    single loud second already holds back a jump.

--------------------------------------------------------------------------------
04 // WHERE IS THE LIMIT? (F292)
--------------------------------------------------------------------------------

  The last two tables in §03 are everyday life, not work. At R06's limit a
  person who types hard, or walks past, never sees a LEAP.

    LEAPs that happen, of 40          0.05 g  0.075 g  0.10 g  0.15 g  0.20 g
    walking, 40 steps a minute          0 %    100 %    100 %   100 %   100 %
    walking, 90 steps a minute          0 %     10 %    100 %   100 %   100 %
    hard typing                         0 %      0 %    100 %   100 %   100 %
    a sander                            0 %      0 %      0 %   100 %   100 %
    a hammer                            0 %      0 %      0 %     0 %     0 %
    a light hammer                      0 %      0 %      0 %     0 %     2 %

  Only 0.10 g sorts all six. That is no proof: we chose the strengths
  ourselves, and the sander (0.115 g) is close to the line. B92 measures
  them. The code still says 0.05 g until S-2 decides (D167, revised).

  R39 §04 estimated that the 90-step beat stays below the limit, at 0.045 g.
  That was an average, for the vertical axis alone. Single seconds go over
  it, and two of them are enough. CORRECTED here.

--------------------------------------------------------------------------------
05 // BACK TO THE QUEUE (F294)
--------------------------------------------------------------------------------

  R39 left this open: the table is calm, the cube winds, a machine starts,
  and after 10 s the cube gives up with a NUDGE. Now the spring is relaxed
  and the LEAP waits again, unwound, for the next still moment.

    · The 60 s of patience count from the first try. Then it is a NUDGE.
    · A try without a jump does not count toward the hourly limit of 12.
    · LEAPs, without G9: machine 12 s on, 4 off: 84 → 100 %. Machine 40 s on,
      10 off: 92 → 100 %. Hard typing: 95 → 100 %.
    · It does not save windings. In those rows 5 to 16 of 100 were still for
      nothing.
    · If work begins while the spring is wound, the LEAP is also taken back,
      and waits for 120 s of quiet.

  FOR THE APP: a signal reported as PERFORMED can now be followed by DEFERRED
  and a second PERFORMED. Until now PERFORMED was always followed by DONE.

--------------------------------------------------------------------------------
06 // A SENSOR THAT SLEPT (F295)
--------------------------------------------------------------------------------

  R39 found that the sensor must sleep off the pad (D166). But a sensor that
  has just woken up knows nothing about the last two minutes. How long must
  it look before a jump?

    it sees the work, after looking for   1 s    10 s    30 s    60 s   120 s
    a sander, 30 s on, 30 s off           50 %    61 %    96 %   100 %   100 %
    a hammer, 5 s on, 25 s off            15 %    41 %   100 %   100 %   100 %
    a hammer, 5 s on, 55 s off             8 %    22 %    54 %   100 %   100 %
    a blow every 10 s or so               10 %    39 %    83 %    98 %   100 %

    battery, 12 LEAPs a day, days off the pad
                                          150     n/a     145     140     131

  · It must look for longer than the longest pause in the work. One second,
    the value in the code, is not enough off the pad.
  · Battery is not the problem. The wait is: 60 s before every unplanned
    LEAP. A rare badge can wait a minute (D169).
  · On the pad the sensor is always on, and none of this matters.

--------------------------------------------------------------------------------
07 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r40-work.py         (all 9 parts)        PASS
  python3 -I scripts/cubiq-r39-patience.py     (all but "old")      PASS
  python3 -I scripts/cubiq-r38-still.py        (all but "old")      PASS
  python3 -I scripts/cubiq-r37-loop.py         (all but "old")      PASS
  python3 -I scripts/cubiq-r36-air.py          (all but "old")      PASS
  python3 -I scripts/cubiq-r35-trim.py         (see below)          PASS on the copy
  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r33-two-sided.py    (see below)          PASS on the copy
  python3 -I scripts/cubiq-r14-clock-pass.py   (R12, R13, R14)      PASS
  The "old" parts of R37, R38 and R39 run inside R40's.

    · The new measurement gives the same 3,145 answers as a second version,
      written separately in Python, on 1.4 million samples.
    · 30 of 30 scenarios pass, built with gcc, clang and memory checks.
    · 12,500 random LEAPs with other signals, tools, rocking tables and hands.
      Nothing moved within 30 s of work, no jump started within 120 s of it.
      No signal was lost; the ones that expired had work on the table.
    · Nineteen faults planted on purpose were all found. The first run missed
      two: one needed a new scenario, the other showed a needless line of
      code, now removed.
    · Switched off, and with F290's line taken out, all earlier test programs
      print the same as on the code of R32 (30 runs), R36 (39), R37, R38 and
      R39 (6 each). So that line is the only change of behaviour.
    · The scripts of R33 and R35, and the "old" parts of R36 to R39, compare
      with code that still has the fault. Run by themselves they now FAIL, in
      R13's and R14's random runs and because R13's test has changed. R40's
      script runs them on a copy without the line, and there they pass.

  LIMITS
    · How strong a hammer, a step or a keyboard is at the cube's place has
      not been measured. All rows are a scale, not a prediction.
    · Slow rocking counts as shaking too. A table that tilts back and forth
      by about 4° is "work" for this rule.
    · A HOP has no still check. Only G9 holds it back, and G9 needs one loud
      second first.
    · A single blow every 31 s or more is never called work.
    · The walk of v.2 uses neither rule yet.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP, LEAP    Both now keep still beside a tool. In simulation.
  v.1  LONG JUMP    The same code covers the JUMP, which needs the rule most:
                    it carries the most energy. Only HOP and LEAP were
                    tested.
  v.2  SWINGS       A walk must stop when work begins, and not go on for two
                    minutes. Not built.
  v.3  LEVITATION   Research. A hovering cube cannot keep still by doing
                    nothing. When work begins beside it, it has to land. A
                    soft landing within about 3 s belongs on the list of
                    requirements.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 40 — THE LEATHER TABLE
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 35. A nurse who makes belts and wallets at
  the dining table on days off: a cutting mat, a stone slab, a mallet, two
  needles and waxed thread. A design hypothesis, not a product claim.

  WHY A CUBE
    · Saddle stitching needs both hands, one needle in each. A phone that
      buzzes has to be answered with a hand.
    · The work changes between very loud and very quiet. Punching holes takes
      five minutes, the seam takes an hour.
    · The mallet lands 40 cm from the cube, next to fingers holding a punch.
      Nothing else on that table may jump at that moment.

  AN AFTERNOON
    · 14:00. The cube is on its pad behind the cutting mat.
    · 14:20. Punching holes: a few blows, move the punch, a few blows. The
      Index of Systems marks a rare moment, a LEAP. The cube does nothing.
      Until R39 it would have jumped between two blows.
    · 14:26. The mallet is put away. Two minutes later the table is quiet and
      the cube jumps. The operator is threading the needles and looks up.
    · 15:10. The seam. The Memory question is ready. A NUDGE, felt through
      the table under both wrists.
    · 15:30. A cup is put down hard. The cube takes no notice.
    · 16:00. The Assembly phase advances. THE SETTLE.

  WHY R40 MATTERS HERE
    · The moment that deserved a LEAP gets it, two minutes after the work and
      not in the middle of it.
    · The cup does not cost two minutes (§03).

  RULES THIS ADDS
    · THE SIGNAL MUST LIVE LONGER THAN THE WORK. With ten minutes to live a
      LEAP expires during a long session, without a trace. A rare badge
      should live for hours, and the app should list what expired.
    · THE CUBE NEVER SAYS "I AM WAITING". The app should: "waiting for the
      work to end" (reason "G9_machine_vibration").
    · The cube belongs on the table, not on the stone slab, where every blow
      is strongest.

  Consumer market: people who make things by hand at a shared table: leather,
  jewellery, model making, upholstery, picture framing.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. Five cycles have now refined
       a sensor that has never been read on a real table.
  D0   PROCESS. Merge this branch (R01 → R40) to master, or point the routine
       at one long-lived branch. Master still holds only R01.
  D167 REVISED. G9 before patience: NOW BUILT, switched off. Recommend: adopt,
       with a limit of 0.10 g instead of 0.05 g until B92 has measured it, and
       with "two loud seconds" instead of one.
  D168 NEW. The cube in a hand: no HOP, and a LEAP waits until it has been put
       down. Recommend: adopt. Not built.
  D169 NEW. Off the pad the sensor looks for 60 s before an unplanned HOP,
       LEAP or JUMP. Recommend: adopt. One number in the code.
  D170 NEW. A LEAP goes back to the queue when its 10 s run out (§05).
       Recommend: adopt, together with D164. The app must accept a second
       PERFORMED.
  Earlier open decisions are unchanged.

  NEW BENCH TESTS
    B92  The sensor on three tables: typing, walking past, cups, a mallet, a
         drill, a sander. Ten minutes each.
         RECORD: how much each second varies, in g.
         PASS: one limit separates the tools from the rest in 95 % of the
         seconds. If none does, G9 needs more than strength.
    B93  Pick the cube up as a LEAP starts, 50 times, at different moments.
         PASS: the next signal moves it, 50 of 50.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R41) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, with B92, B90 and B86 first.
  · If not: the hand (D168). Then one setting that switches on everything from
    R35 to R40 together, tested as a whole. So far each part has mostly been
    tested with the parts before it, and F290 shows what such gaps can hide.
  · Then the v.2 walk with the sensor: stop when work begins.
  · Use Case 41, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R40
================================================================================
