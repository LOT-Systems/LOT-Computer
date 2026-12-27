================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R34
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R34
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-27
VERSION:  0.34 — THE CUBE CORRECTS ITS OWN SPRING
STATUS:   v.0 — PRE-HARDWARE · THREE LEAP FRAMES READY TO PRINT · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R33.md (2026-11-10 … 2026-12-26)
================================================================================

R34 is the thirty-fourth development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

R33 proposed tilting the plunger 25° instead of 30°, and asked for slippery
feet. Its numbers for aim, self-check and walking strides still belonged to
the old design. R34 calculates them again for the new one.

  1. 25° HOLDS UP (F258, F259). The 0.5 mm aim still sits in the middle of
     the safe range. The firmware's simple rule "twice the energy, twice
     the stride" is right within 6 %. At 30°, short strides land before the
     cube has finished turning. At 25° they do not.
  2. STRONG SPRINGS OVERSHOOT (F260). About 1 in 100 approved cubes slides
     past the 251 mm of free table that a 200 mm jump asks for.
  3. THE CUBE CAN CORRECT THIS ITSELF (F261). It already times its flights.
     A cube that stays up too long has a strong spring and arms less. In
     2,000 simulated cubes the overruns fell from 19 to 0.
  4. WALKING TOLERATES WRONG STRIDES (F262). Strides 25 % too long or short
     for a whole walk caused no contact in 240,000 walks each.
  5. ONE APPROVED CUBE ROLLED (F263). R33 reported none in 5,004. A larger
     run here found 1 in 8,715. The self-check is good, not perfect.
  6. Use Case 34 — THE BRANCH LINE.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R33.md in full (this cycle follows R33 §12). Sections only:
    -v0.md §07 (use cases), -R32.md §02-§08, -R29.md §02-§05,
    -R20.md §00-§04. Other reports were searched, not re-read.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md in full. LOT-CUBIQ-OPERATOR.md §01-§03.
    LOT_QI46_ENGINE.md, Step 3.3 (cube sync at month 12: haptic preference,
    usage, response).
    CQGS-WHITE-PAPER-SNAPSHOT.md was searched, not re-read.
  Other branches
    138 branches of this routine were listed. This one continues
    `claude/tender-turing-jpbbl1` (R01 → R33), the longest chain. No CUBIQ
    document on any of them has a model-railway use case; R24 names those
    hobbyists once, in a list of possible customers.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  scripts/cubiq-r34-stride-25.py     NEW  every number in this report
  docs/corporate/…-R34.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Not changed: firmware, signal contract, platform code, app, print files.
  The new windows of §03 are not in the firmware. They wait for D148, and
  the rule that would use them is still switched off.

--------------------------------------------------------------------------------
02 // STRIDES AT 25° (F258)
--------------------------------------------------------------------------------

  Since R21 the firmware arms the spring in proportion to the stride: half
  the stride, half the energy. R32 doubted this. R34 checked it with one
  v.1 spring for every motion and the feet of R33 (D151). Aim is 0.5 mm.

    stride asked             8     10     15     20     30     40 mm
    25°, foot grip 0.3     8.5   10.6   15.9   21.1   31.7   42.3 mm
    25°, foot grip 0.4     7.9    9.9   14.9   19.9   30.0   40.0 mm
    30°, foot grip 0.3     9.1   11.3   16.8   22.5   33.8   45.2 mm

  · The rule holds. At 25° the worst difference is 6 %, at 30° 14 %.
  · CORRECTION TO R32 §08. It said the stride table "must be measured, not
    scaled", because arming to half the DEPTH gave 15 mm instead of 10.
    Half the depth is a quarter of the energy, and that spring was already
    too strong. By energy the simple rule predicts 15.6 mm. The table still
    has to be confirmed on the bench (B62).

  TURNING IN THE AIR. The wheel that turns the cube plans its turn from a
  flight time the firmware calculates. R16 found that landing up to 15 %
  early does no harm. Real flight as a share of the planned one:

    stride                   8     10     15     20     30     40 mm
    25°                    93 %   96 %  100 %  102 %  105 %  107 %
    30°                    77 %   81 %   86 %   89 %   92 %   94 %

  At 30°, strides of 8 and 10 mm fall outside that limit. This was not
  known before. It is a second reason for 25° (D148).

  WHAT VARIES. In 300 simulated cubes on 300 tables, the stride error of
  one cube on one table hardly changes: 1.5 % from stride to stride. The
  error that lasts is larger: standard deviation 7 %, extremes −20 and
  +22 %. It comes from the spring, the friction and the table. The walk
  studies R19 to R30 assumed the opposite: 10 % at random and nothing that
  lasts. §06 tests the difference.

--------------------------------------------------------------------------------
03 // AIM AND SELF-CHECK AT 25° (F259, F263)
--------------------------------------------------------------------------------

  G12 is the self-check that allows a long jump only after five LEAPs with
  the right spin. Spin on a LEAP (+ is nose down) and what follows, from
  3,000 simulated cubes:

                      rolls backward     window with        rolls forward
                      at or below        1.5x margin        at or above
    JUMP 150 mm          −4 °/s            7 to 49 °/s         61 °/s
    JUMP 200 mm           9 °/s           17 to 44 °/s         52 °/s

  The middle of the 200 mm range is 0.54 mm ahead of the centre of mass.
  So R33's 0.5 mm (D150) needs no change at 25°.

  The rule on new cubes, aimed at 0.5 mm:

    tolerance      refused     up to 150 mm     up to 200 mm     rolled
    ± 0.3 mm         3 %            8 %             89 %        0 of 2,897
    ± 0.5 mm        11 %           20 %             70 %        1 of 2,686
    ± 0.7 mm        22 %           26 %             52 %        0 of 2,335

  · A looser assembly tolerance costs range and yield, not safety. ± 0.3 mm
    stays the target.
  · Of 797 more cubes approved from any aim, none rolled. In all that is 1
    in 8,715. R33 gave "below 0.06 %" at 30°; at 25° the honest upper limit
    is about 0.05 %, and it is not zero.
  · THE CUBE THAT ROLLED had a spring 6.5 % too strong and an aim of
    0.79 mm. Its last jump spun just outside the window. §05 deals with
    strong springs, but was not tested on this case.
  · GRIPPING FEET STILL DEFEAT THE CHECK: 123 of 387 approved cubes roll.
    At 30° it was 64 of 555. So 25° does not relax D151.

--------------------------------------------------------------------------------
04 // STRONG SPRINGS OVERSHOOT (F260)
--------------------------------------------------------------------------------

  Before a long jump the cube checks that the table ahead is free: 201 mm
  for a 150 mm jump, 251 mm for 200 mm. Where 2,000 well-aimed cubes stop:

    foot grip       JUMP 150: farthest, past limit     JUMP 200: farthest, past limit
    0.3 to 0.4          195 mm     0                       279 mm    19  (1.0 %)
    0.2 to 0.3          207 mm     6  (0.3 %)              295 mm   111  (5.6 %)

  The jumps that overrun come from the lasting error of §02: a spring that
  is strong today is strong every day. Such a cube would run out of table
  again and again in the same home.

--------------------------------------------------------------------------------
05 // THE CUBE CORRECTS ITS OWN SPRING (F261)
--------------------------------------------------------------------------------

  G12 needs five LEAPs before the first long jump anyway, and the motion
  sensor times each one. The usual flight is 125 ms. The correction:

      arming energy = planned energy × (125 ms / own flight time)²

  Same cubes, each flight timed to 1 ms:

                                   lasting error    JUMP 200: farthest, past 251 mm
    feet 0.3-0.4   as built            6.3 %           279 mm     19 of 2,000
                   corrected           3.6 %           249 mm      0 of 2,000
    feet 0.2-0.3   as built            7.7 %           295 mm    111 of 2,000
                   corrected           5.2 %           278 mm     15 of 2,000

  · No new part and no new sensor. One number per cube, from flights it
    makes anyway. No cube rolled in any row.
  · IT DOES NOT SEE THE FEET. How far the cube slides is decided after the
    flight, so slippery feet still overrun.
  · 249 mm against a limit of 251 is luck, not margin. A smaller run with
    other random numbers had 1 overrun in 700. Arming 7 %
    less for the 200 mm jump leaves real margin: farthest 231 mm on good
    feet, median 190 mm (D155). On slippery feet 2 of 2,000 still pass 251.
  · A weak spring cannot be corrected for the 200 mm jump. It is already at
    full stroke and simply lands short.

  PROPOSAL (D154): build this into the firmware next, switched off, with a
  limit on how far it may correct.

--------------------------------------------------------------------------------
06 // WALKING WITH THE WRONG STRIDE (F262)
--------------------------------------------------------------------------------

  The walk of R23 to R30: a counter, one bend, a card reader 21 mm to the
  side. The firmware is unchanged. Every stride is now wrong by the same
  share for the whole walk, with 3 % at random. 240,000 walks
  per row, position known to 5 mm and averaged over four readings:

    lasting error     stuck or touching     98 % stop within     flights
      none                   0                    6.3 mm            21.7
      −10 %                  0                   11.7 mm            23.6
      +10 %                  0                   11.7 mm            20.1
      −25 %                  0                   17.4 mm            30.0
      +25 %                  0                   22.5 mm            18.5

  The cube looks where it is before every stride, so an error in length
  does not add up. It only shows at the end: the last stride is as wrong as
  the others. This closes the open point of R33 §02. The strides do slide
  farther on slippery feet, and the 21 mm side gap still stands.

--------------------------------------------------------------------------------
07 // THE TEST STRIDE NEEDS A STRICTER LIMIT (F264)
--------------------------------------------------------------------------------

  R32 proposed one small stride on a new table before the first LEAP
  (D149). If the cube spins too fast, the tip is slipping and the cube
  keeps to NUDGE and SETTLE. At 25°, with a 10 mm test stride:

    grip of the tip           0.20   0.25   0.30   0.35   0.40   0.45   0.60
    test stride, spin         281    226    170    112     55     44     41 °/s
    LEAP on the same table    rolls  rolls  rolls  35°    13°     4°     4° tilt

  On 1,500 cubes with a random grip, 526 LEAPs rolled:

    limit       rolling LEAPs missed     good LEAPs refused
    150 °/s          81                       0 %
    100 °/s           0                       9 %
     80 °/s           0                      16 %

  RECOMMEND 100 °/s with a 10 mm stride. R32's 150 °/s belonged to 30°, a
  stronger spring and a longer test stride. Strides up to 20 mm did not
  roll at any grip, so the test itself is safe.

--------------------------------------------------------------------------------
08 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r34-stride-25.py                         PASS
  python3 -I scripts/cubiq-r34-stride-25.py --full aim trim slip    PASS
  About two and three minutes on 4 cores. §03, §04, §05 and §07 quote the
  --full samples.

    · The launch model is R33's, unchanged. The walk is R29's harness; with
      no stride error it gives exactly R29's output.
    · Two checks failed on the first run: "no approved cube rolls" and "no
      jump overruns". Both were findings, not faults in the script. They
      became §03 and §04, and the checks now state what was found.
    · Not run again this cycle: the test programs of R12 to R33. No file
      they test was changed.

  LIMITS
    · Motion in one plane. Turning on landing and corner landings are not
      modelled.
    · How much springs, friction and mass vary is an estimate. So are the
      7 % of §02 and every count that follows from it.
    · The correction of §05 was tested on cubes drawn from those same
      estimates, with a 1 ms timing error that has not been measured.
    · 25° has not been drawn into the product layout, only into R33's
      cylinder check.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  LEAP         The test stride has a limit that fits 25°.
  v.1  LONG JUMP    Aim and self-check settled in the model at 25°. The
                    200 mm jump needs the correction of §05 and a little
                    less energy, or more free table.
  v.2  SWINGS       Stride rule, turning time and side gap hold with the
                    new feet.
  v.3  LEVITATION   Still research, no change.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 34 — THE BRANCH LINE
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 61. A retired signaller with a model
  railway along one wall of the spare room: a single line, two stations and
  a timetable that takes an evening to run. The strip of bare board in
  front of the track is 180 mm deep.
  A design hypothesis, not a product claim.

  WHY A CUBE
    · One hand is on the controller, the other on a point lever, and both
      eyes are on the train. A phone lights up the wrong thing.
    · The operator leans on the board to work, so a tap in the wood is
      felt at once. Real signal boxes used a bell for the same reason.

  AN EVENING
    · 19:30. The cube sits on its pad at the left station. The operator
      starts the timetable, which is a list of reminders with times.
    · 19:42. A NUDGE: the goods train is due out. No screen, no voice.
    · 20:05. The next train leaves from the other station. The cube walks
      along the front strip to it in 20 mm strides and waits there. Where
      it stands is the message.
    · 20:50. A Memory question is ready. It waits until no train is due,
      then arrives as one HOP.
    · 21:15. The last train is home. The Index of Systems marks a rare
      moment. A LEAP would fit the strip, but the cube does not make one
      toward a running line. THE SETTLE closes the evening.

  WHY R34 MATTERS HERE
    · The track runs beside the walk, and a cube on the rails stops the
      evening. §06 says wrong strides do not push it sideways.
    · The cube must stop at the platform, not past it. A stride error of
      10 % moves the stop to about 12 mm. The correction of §05 would bring
      most cubes inside that.
    · Painted board is a new surface. The test stride of §07 runs first.

  RULES THIS ADDS
    · A walk whose end point carries the meaning, sent from a list with
      times. The signal contract has no such signal today.
    · No LEAP or JUMP toward a zone the operator marks as "running".
    · A passing train shakes the board. Whether the cube then still counts
      itself as at rest was not studied.

  Consumer market: model railways, dioramas and slot-car tracks, and other
  work along a long narrow bench: jewellers, fly tyers, watch repairers.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08. Recommend: approve R32's LEAP kit, with
       the 25° frame and the foot samples of B82. The model has now answered
       what it can about the LEAP. The next real facts are on the bench.
  D0   PROCESS. Merge this branch (R01 → R34) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D148 Plunger at 25°. Recommend: adopt. §02 adds a second reason.
  D150 Aim 0.5 mm ahead. Recommend: adopt, now for 25° as well.
  D149 REVISED. Test stride of 10 mm, limit 100 °/s, not 150. Recommend:
       adopt.
  D154 NEW. The cube corrects its arming from its own flight time.
       Recommend: build it, switched off, in R35.
  D155 NEW. JUMP 200 with 7 % less energy, or 280 mm of free table instead
       of 251. Recommend: less energy. Tables are short.
  D151 to D153 (R33) and earlier open decisions are unchanged.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R35) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: the bench, starting with grip of tip and feet.
  · If not: the correction of §05 in the firmware, off by default, with
    tests, including the cube of §03 that rolled.
  · Use Case 35, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R34
================================================================================
