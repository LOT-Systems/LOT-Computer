================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R33
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R33
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-26
VERSION:  0.33 — GRIPPING TOE, SLIPPERY FEET
STATUS:   v.0 — PRE-HARDWARE · THREE LEAP FRAMES READY TO PRINT · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R32.md (2026-11-10 … 2026-12-25)
================================================================================

R33 is the thirty-third development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

R32 found that the self-check guarding the long jump (G12) approves cubes
that roll over. R33 set out to repair it, and found that the feet matter as
much as the check.

  1. THE FEET DECIDE WHETHER A LONG JUMP LANDS (F253). Feet that grip trip
     the cube on landing, even when its aim is right. The tip that pushes
     off must grip; the feet must slide a little, and must not bounce.
  2. G12 IS REWRITTEN FOR BOTH DIRECTIONS OF SPIN (F254, F255). In
     simulation the old rule approved 1,510 cubes, and 638 of them rolled.
     The new rule approved 5,004 in two groups, and none rolled. It is in
     the firmware, switched off.
  3. AIM 0.5 mm AHEAD, NOT 1.6 (F256, correction to R32). R32's value sits
     at the edge of what a real v.1 spring allows.
  4. A 25° PLUNGER, NOT 20° (F257, correction to R32's proposal). 20° fits
     the cube but nearly removes the aiming margin of the long jump.
  5. Use Case 33 — THE ROW COUNT.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -v0.md (R01) and -R32.md in full (this cycle follows R32 §11).
    Sections only: -R31.md §04, §11 (bench kit), -R12.md §02 (G12),
    -R11.md §03 (landing), -R08.md §02-§03 (plunger, layout).
    Other reports were searched, not re-read.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-OPERATOR.md §01-§07.
    Not re-read this cycle: LOT-CUBIQ-VISION.md, and LOT_QI46_ENGINE.md,
    the source of the Institute lines on piezoelectric mechanics and haptic
    feedback. R01 quotes them.
  Other branches
    137 branches of this routine were listed. This one continues
    `claude/tender-turing-832v7t` (R01 → R32), the longest chain. The CUBIQ
    documents on all of them were searched: none mentions knitting or
    crochet.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_g12.[ch]            the two-sided rule, beside the old
  firmware/cubiq/cubiq_fsm.[ch]            uses it only if switched on
  firmware/cubiq/cubiq_r33_test.c          NEW  tests
  docs/corporate/cubiq/g12-v0.2-draft-vectors.json    NEW  22 test cases
  scripts/cubiq-r33-launch.c               NEW  R32's launch model in C
  scripts/cubiq-r33-two-sided.py           NEW  every number in this report
  hardware/cubiq/leap-rig-frame-25deg.stl  NEW  print file, proposed angle
  hardware/cubiq/leap-rig.py, -section.svg      25° added
  docs/corporate/…-R33.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  With the rule off, 13 earlier test programs give exactly the output they
  gave on R32's code. Not changed: signal contract, platform code, app.

--------------------------------------------------------------------------------
02 // GRIPPING TOE, SLIPPERY FEET (F253)
--------------------------------------------------------------------------------

  R32 always used the same feet: grip (μ) 0.5, bounce 0.2. Both are
  estimates from R04. R33 varied them. Share of long jumps that roll over,
  with the thrust line 0 to 1 mm ahead of the centre of mass:

    JUMP 150 mm    bounce    0.1     0.2     0.3     0.4
      foot grip 0.3           0 %     0 %     0 %     0 %
      foot grip 0.4           0 %     0 %     0 %     0 %
      foot grip 0.5           0 %     0 %     0 %    53 %
      foot grip 0.6           0 %     0 %    76 %   100 %
    JUMP 200 mm
      foot grip 0.3           0 %     0 %     0 %    12 %
      foot grip 0.4           0 %     0 %     0 %    24 %
      foot grip 0.5           0 %     0 %    47 %    88 %
      foot grip 0.6           0 %    59 %    82 %    88 %

  A foot that grips stops dead while the body keeps moving, so the cube
  trips over it. A foot that slides lets the motion run out along the table.

  Sliding costs distance. Farthest stopping point, measured from the start:

      foot grip             0.2     0.3     0.4     0.5
      LEAP                   56      48      45      42 mm
      JUMP 150              202     175     166     161 mm
      JUMP 200              267     234     223     212 mm

  At a grip of 0.2 the 150 mm jump uses up all of the 201 mm of free table
  that the signal contract asks for. So there is a lower limit too.

  REQUIREMENT (D151): foot grip 0.3 to 0.4, bounce 0.25 or less, on every
  surface. The tip stays silicone. A cube on such feet still stands on a
  16° slope. The old material note, "elastomer feet" (R01), points the
  wrong way for v.1: soft rubber usually grips more than this.

  STILL OPEN. The walk studies (R19 to R30) used the old feet. A v.2 stride
  will slide a little farther, so their distances must be run again.

--------------------------------------------------------------------------------
03 // WHY THE OLD CHECK FAILED (F254)
--------------------------------------------------------------------------------

  G12 lets a cube make long jumps only after five LEAPs that turned slowly.
  It ignored the direction. But gravity tips every cube forward during the
  push (R32 F252), so a well-aimed cube turns forward at about 50 °/s on a
  LEAP. A cube that reads zero is aimed wrongly, and rolls backward on a
  long jump.

  Spin on a LEAP (+ is nose down), and what happens on the JUMP, from 3,000
  simulated cubes with varying parts, feet as in §02:

                        rolls backward      safe range,        rolls forward
                        at or below         1.5x margin        at or above
      JUMP 150 mm           2 °/s            16 to 66 °/s         79 °/s
      JUMP 200 mm          20 °/s            29 to 60 °/s         68 °/s
      old rule, 150 mm                      −35 to 35 °/s

  One v.1 spring is assumed for all three motions, armed to 4.6, 8.7 and
  10 mm.

--------------------------------------------------------------------------------
04 // THE NEW RULE (F255), IN FIRMWARE, OFF
--------------------------------------------------------------------------------

    · Every LEAP and JUMP is compared with a window for that motion. The
      result is stored as 200, 150 or 0 mm.
    · A JUMP needs five results on record. The smallest of the last five is
      the longest jump allowed.
    · A flight of the wrong length is ignored only if its spin was fine. If
      the spin was wrong too, it counts as 0. That is what a slipping tip
      looks like, and the old rule threw that evidence away.
    · Being touched in flight: ignored. Gyroscope at its limit: 0.
    · A fall clears the record. A short walking stride is not a sample,
      because a shorter push spins the cube differently.

  Both rules on new simulated cubes, five LEAPs each, then the longest jump
  the rule allows:

                                          old rule             new rule
      slippery feet, any aim          638 of 1,510 rolled    0 of 1,201
      slippery feet, aim 0.5 ± 0.3 mm   0 of 38              0 of 3,803
      gripping feet (0.4 to 0.65)     503 of 740            64 of 555
      gyroscope mounted backward      354 of 776           362 of 413
      tip slips (0.35 to 0.45)          1 of 3               0 of 0

  · The old rule also refuses good cubes. Of 4,000 well-aimed ones it let
    38 jump. The new rule let 3,803 jump.
  · None of 5,004 rolled, so within this model the true rate is below
    0.06 %. That says nothing yet about a real cube.
  · THE NEW RULE DOES NOT REPLACE GOOD FEET. With gripping feet, 12 % of
    the cubes it approves still roll.
  · A GYROSCOPE MOUNTED BACKWARD DEFEATS IT. A well-aimed cube is then
    refused, but a badly aimed one is approved. The direction has to be
    checked on every unit (B81): tilt the cube forward by hand and compare
    the gyroscope with the accelerometer.

  To switch it on, the integrator sets `fsm.g12s` after `cubiq_fsm_init`.
  Recommend leaving it off until B4 and B42 have replaced the simulated
  windows with measured ones.

--------------------------------------------------------------------------------
05 // WHERE TO AIM (F256, correction to R32 D150)
--------------------------------------------------------------------------------

  R32 recommended 1.6 mm ahead of the centre of mass. It had compared a
  LEAP with a 6 mm push against a JUMP of 150 mm. With one spring for all
  motions, the LEAP's push is only 4.6 mm, and spin on a LEAP is about
  67 − 35 × (mm ahead) °/s. At 1.6 mm that is 11 °/s, which the new rule
  refuses.

  The middle of the 200 mm window is 44 °/s, or about 0.5 to 0.7 mm ahead.
  0.5 mm with the existing ±0.3 mm tolerance keeps 95 % of the simulated
  cubes jumping, 86 % of them at full range.

--------------------------------------------------------------------------------
06 // WHICH PLUNGER ANGLE (F257, answers R32 D148)
--------------------------------------------------------------------------------

  R32 proposed 20° instead of 30°, because a steeper push slips less, and
  left the layout unchecked. Each row uses a spring set for a 40 mm LEAP:

                                   20°          25°          30°
      LEAP spring                 37 mJ        31 mJ        28 mJ
      grip the tip needs         0.28         0.36         0.46
      largest charging coil      22.6 mm      24.2 mm      26.0 mm
      JUMP 150 spring            138 mJ       114 mJ       100 mJ
      safe aim for JUMP 150      0.5 to 0.9   0.0 to 1.8   −0.4 to 2.0 mm

  · 20° is the best LEAP and the worst JUMP. The flight is higher and
    longer, so the cube has more time to turn. With 0.4 mm of safe aim, a
    ±0.3 mm tolerance leaves nothing. The 24 mm coil no longer fits either.
  · 25° slips less than 30°, keeps the 24 mm coil and leaves 1.8 mm.
  · RECOMMEND 25° (D148). The aim of §05 and the windows of §04 were found
    at 30° and must be calculated again once the angle is chosen.

  CORRECTION TO R08. Its layout check stopped at the middle of the tilted
  spring sleeve and left out the upper corner, which would touch the motor.
  With the corner, R08's own spring needs the motor 2.0 mm higher. A spring
  of 0.6 mm wire for the lower energies of R32 needs only 0.4 to 0.7 mm,
  and the space above the motor is enough for that.

--------------------------------------------------------------------------------
07 // WHAT THIS CHANGES ON THE BENCH
--------------------------------------------------------------------------------

  R32's LEAP kit and its eight steps stand. Three changes:

    · Print the 25° frame as well: 26 g, same bars, rod, spring and shims.
      The spring for 25° is set to 31 mJ.
    · B82 NEW   FEET. Under the weighed rig, drag three candidate foot
      materials (hard plastic, felt, and the 1.5 mm silicone of R32) over
      oak, glass and laminate, clean and dusty. Drop the rig flat from
      20 mm and film the bounce.
      PASS: grip 0.3 to 0.4 and bounce 0.25 or less on all three.
      If no material passes everywhere, v.1 needs a per-surface limit.
    · B81 NEW   GYROSCOPE DIRECTION, once there are electronics. Every
      unit, before its first JUMP.

  R32's kit has silicone feet. They do for the LEAP, which stayed upright
  with either kind. They are probably wrong for a JUMP.

--------------------------------------------------------------------------------
08 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r33-two-sided.py   RESULT: PASS (about 100 s)
    · The C launch model gives R32's results to six decimals on five LEAPs,
      and reproduces R32's published JUMP table.
    · The firmware windows are exactly the derived ones.
    · 22 test cases, written from the rule before running it: 22/22 in the
      firmware and in a separate reference. 200,000 random commands: same
      answers from both. 10 of 10 scenarios in the state machine.
    · Seven deliberate faults, among them "direction ignored": all caught.
    · Memory and overflow checks: clean.
    · Rule off: 30 of 30 runs of 13 earlier programs, identical output.
  scripts/cubiq-r12 and -r13: PASS. hardware/cubiq/leap-rig.py: PASS, with
  the 20° and 30° frames unchanged byte for byte.

  The scripts of R16, R17 and R21 do not pass on this branch. They did not
  pass before this cycle either: R16 and R17 require that the code has not
  changed since their own date, and R21 stops while building its copy of
  the older code. R22's was stopped after 280 s without a result. Their
  test programs are among the 13 above.

  LIMITS
    · Motion in one plane. A jump that lands on one corner is not modelled.
    · Grip and bounce are single numbers per landing. The table of §02
      shows a trend; the exact percentages depend on the contact model.
    · The new cubes of §04 are drawn with the same assumptions as those
      that set the windows. This tests the rule, not the assumptions.
    · The stopping distances assume a level table.
    · The layout is a calculation with cylinders, not a CAD model.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  LEAP         Unaffected by the feet. 25° makes it safer on slippery
                    tables.
  v.1  LONG JUMP    For the first time feet, aim, spring and self-check fit
                    together in the model, up to 200 mm. The feet must
                    still be found.
  v.2  SWINGS       Stride distances to be run again with the new feet.
  v.3  LEVITATION   Still research, no change.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 33 — THE ROW COUNT
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 58. A bus driver who knits in the
  evening, in an armchair with a small oak side table. The current piece is
  a cabled jumper for a grandchild. Every eighth row the cables cross. One
  missed crossing is found an hour later and costs that hour.
  A design hypothesis, not a product claim.

  WHY A CUBE
    · Both hands are full and both eyes are on the stitches. A phone means
      putting the work down, and that is when stitches slip off.
    · The forearm rests on the side table, so a tap in the wood is felt.

  AN EVENING
    · 19:40. The cube sits by the lamp, clear of the wool. The operator
      starts the count. At the end of each row they tap the table once.
    · 19:58. Seventh row done. The cube gives a NUDGE: the next row is a
      cable row. The hands do not stop.
    · 20:45. A Memory question is ready. The cube waits for the end of a
      row, then makes one HOP. The operator answers when the row allows.
    · 21:30. The back panel is finished, which the Index of Systems marks
      as a rare moment. On a clear table this would be a LEAP. The cube
      sees the ball of wool in its path and makes a HOP instead.
    · 21:35. THE SETTLE. The count is kept for tomorrow.

  WHY R33 MATTERS HERE
    · Wool sheds. Fluff under the feet makes them slide, and fluff on the
      tip makes it slip. §02 says the first is harmless within limits. R32
      says the second tumbles the cube.
    · So the tip needs to be easy to wipe, and the test stride (D149) needs
      to run again after an evening of wool.

  RULES THIS ADDS
    · A count the operator advances with a tap on the table, and a NUDGE
      set to every n-th tap. The cube has no such signal today. It would
      extend the user-started signal of R30 (D144).
    · A tap must be told apart from a mug being put down. Not studied.
    · Reminders wait for the end of a row while a count is running.

  Consumer market: knitters, crocheters and weavers, and anyone who counts
  with both hands full: rowing machines, physiotherapy sets, bread folds.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82 added.
  D0   PROCESS. Merge this branch (R01 → R33) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D148 REVISED. Plunger at 25°, not 20° or 30°. Recommend: adopt for the
       bench, and print the other two for comparison.
  D150 REVISED. Aim 0.5 mm ahead, not 1.6. Recommend: adopt for v.1 at 30°;
       calculate again for the chosen angle.
  D151 NEW. Feet with a grip of 0.3 to 0.4 and little bounce. Recommend:
       adopt as a requirement, and choose the material from B82.
  D152 NEW. The two-sided G12 replaces the old one. Recommend: adopt, but
       switch it on only with measured windows. Until then no JUMP.
  D153 NEW. Gyroscope direction checked on every unit (B81). Recommend:
       adopt.
  D147, D149 (R32) and earlier open decisions are unchanged.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R34) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, starting with grip of tip and feet.
  · If not: aim, windows and stopping distance again at 25°, and the v.2
    stride distances with the new feet.
  · Use Case 34, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R33
================================================================================
