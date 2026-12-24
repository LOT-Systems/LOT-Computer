================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R31
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R31
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-24
VERSION:  0.31 — THE FIRST HOP
STATUS:   v.0 — PRE-HARDWARE · BENCH KIT DEFINED · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R30.md (2026-11-10 … 2026-12-23)
================================================================================

R31 is the thirty-first development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

The last cycles refined how a cube walks across a table. No cube has hopped
yet. R31 returns to the first motion, the 10 mm HOP, and prepares it for a
bench.

  1. A COIL THAT CAN DO IT IS IN A CATALOGUE (F243). The motor strength that
     reports since R04 have called "unmeasured" is listed for a stock part:
     1.68 N/√W against a target of 1.5.
  2. THE FIRST KIT IS SMALL (F247). One motor, a printed frame, a 12 V
     bench supply, a switch and a phone. No circuit board, no battery and
     no firmware.
  3. THE CLICK INSIDE CARRIES MORE ENERGY THAN THE LANDING (F244). The
     moving mass hits its stop with about 18 mJ; the landing takes 7 mJ.
     R07's noise budget counted only the landing.
  4. A HOP CAN KNOCK TWICE (F245). If the coil is switched off after the
     stroke, the mass falls back and hits again, up to 26 ms after landing.
     A light holding force of 1 N removes that.
  5. A PHONE'S MICROPHONE CAN MEASURE THE HOP (F246). Click to knock gives
     the height within 0.1 mm in the model.
  6. Use Case 31 — THE LIFE-DRAWING ROOM.

All of this is a model and a plan. No part has been bought and nothing has
been measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R30.md in full (this cycle follows its §11). -v0.md (R01).
    -R03.md in full (how the cube leaves the table, mass budget).
    -R04.md power path. -R07.md noise budget. -R08.md coil and bench plan.
    -R09.md first half and the moving-magnet choice. -R12.md first half.
    Other reports were searched for coil, stop and bench-test entries,
    not re-read.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-OPERATOR.md   sessions, Index of Systems, physical products.
    LOT-CUBIQ-VISION.md     thesis and tiers.
    LOT_QI46_ENGINE.md, CQGS-WHITE-PAPER-SNAPSHOT.md   the lines on
      piezoelectrics, nano-ceramics and haptic feedback only.
  Other branches
    135 branches of this routine were listed by title. This one continues
    `claude/tender-turing-5ho4lw` (R01 → R30), the longest chain. None of
    their report files mentions life drawing, easels or posing.
  Outside sources
    Motor listings, read through a web search engine. The makers' own sites
    could not be opened from this session, so every catalogue value here
    must be checked on the data sheet before ordering. Links in §09.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  scripts/cubiq-r31-first-hop.py      NEW  HOP model, predictions, and the
                                      program that reads bench results
  docs/corporate/…-R31.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Not changed: firmware, signal contract, platform code, app.

--------------------------------------------------------------------------------
02 // THE COIL (F243)
--------------------------------------------------------------------------------

  Motor strength (km, in N/√W) says how much force a coil gives for the heat
  it makes. R04 set the target at 1.5 and warned that below 1.0 the design
  has to change.

                          Moticont            H2W
                          LVCM-025-022-01     NCC04-10-005-1B
    diameter              25.4 mm             25 mm
    stroke                9.5 mm              10.2 mm
    force constant        3.1 N/A             3.6 N/A
    resistance            3.4 Ω               3.4 Ω
    km (calculated)       1.68 N/√W           1.95 N/√W
    continuous / peak     4.7 / 14.9 N        2.2 N / not found
    moving coil           20 g                18 g
    magnet body           62 g                not found
    bearing               none                none

  · The first listing agrees with itself: 4.7 N at 1.68 N/√W needs 7.8 W,
    and 8.0 W is listed.
  · THE CATCH IS WEIGHT. Coil plus body is 82 g. The cube allows 54 g for
    its fixed and moving parts together. So this motor suits a bench rig
    and is too heavy for the product.
  · R09 proposed letting the magnet move instead of the coil. This motor
    makes the case stronger: its 62 g body becomes useful moving mass.

--------------------------------------------------------------------------------
03 // THE HOP, MODELLED WITH A REAL COIL
--------------------------------------------------------------------------------

  Earlier reports used one formula for the whole hop. R31 follows the shell
  and the moving mass separately, with coil resistance, inductance and
  back-voltage, a stop at each end of an 8 mm stroke, and elastic feet.

  Each case is set to rise 10 mm, with the mass held up after the stroke:

                              product     rig A        rig B
                              on paper    coil moves   magnet moves
    moving / total mass       40 / 114 g  40 / 127 g   64 / 109 g
    voltage at the coil       7.6 V       8.9 V        5.0 V
    peak current              2.0 A       2.4 A        1.4 A
    stroke time               11.7 ms     10.7 ms      19.1 ms
    electrical energy         139 mJ      176 mJ       104 mJ
    lost at the internal stop 17.9 mJ     23.1 mJ      6.7 mJ
    lost at landing           7.1 mJ      8.4 mJ       4.3 mJ

  Agreement with earlier work: R04 gave 139 mJ at km 1.5 and a 12.1 ms
  stroke. A hand calculation without feet or holding force gives 9.3 to
  9.7 mm instead of 10.

  THE CLICK (F244, addition to R07). In the product case the internal stop
  takes about 2.5 times the landing's energy. If both turned into sound
  equally well, the HOP would be about 3.6 dB louder than R07 estimated.
  Whether they do is unknown. A heavier, slower mass (rig B) loses about a
  third as much at the stop.

  THE SECOND KNOCK (F245). After the click the mass sits at the top of its
  stroke. What happens next depends on the switch:

    after the stroke       rise           second knock after landing
    coil holds 1 N up      10.0 mm        none
    coil shorted           10.5-11.7 mm   6 to 26 ms later
    coil disconnected      10.2-14.2 mm   0 to 16 ms later; in some cases
                                          it has already hit in the air

  So the person could feel a smear instead of one clean tap, and the height
  would depend on how bouncy the stop is. Holding costs about 0.35 W for a
  tenth of a second. The mass must then be lowered gently.

  THE SUPPLY (F248). At this winding the product needs 7.6 V, but R04's
  storage capacitor gives 5 V falling to 3 V. The motor itself is fine: it
  needs fewer, thicker turns. Designed for the 3 V end, that is 40 % of the
  turns and a 5.1 A peak. R04 asked for a driver of at least 6 A, which
  still fits. A stock winding will not run from that capacitor.

--------------------------------------------------------------------------------
04 // THE BENCH KIT (F247)
--------------------------------------------------------------------------------

  BUY OR BORROW
    1  linear voice-coil motor from §02 (the only special part)
    1  linear guide: 4 mm shaft and two plain bushings, non-magnetic
    1  lab supply, 0-12 V, 3 A, with adjustable current limit
    1  MOSFET switch module and flyback diode
    1  second small supply or resistor for the 1 N holding current (0.3 A)
    1  microcontroller board, used only as a pulse timer
    1  1,000 µF capacitor across the supply
       thin flexible silicone wire, 1.5 mm elastomer sheet, soft feet,
       steel or brass ballast (keep steel away from the magnet)
    1  scale reading 0.1 g, one ruler, one phone with 240 fps video
       three surfaces: oak, glass, laminate
  PRINT
    1  open 45 mm frame with a stop at each end of an 8 mm stroke

  Prices are not listed because none could be confirmed. The motor needs a
  quotation; the rest is common workshop stock.

  WHY A 12 V SUPPLY AND A TIMER ARE ENOUGH
    The mass stops at the top whether or not the coil is still pushing. In
    the model any pulse longer than the stroke gives the same height:

      pulse       10 ms    12 ms    16 ms    20 ms    40 ms
      rig A       9.8      10.0     10.0     10.0     10.0 mm
      rig B       1.2      3.1      7.3      10.0     10.0 mm

    One 20 ms pulse therefore suits both rigs. Height is set with voltage.

--------------------------------------------------------------------------------
05 // PROCEDURE: B2 ON THE BENCH
--------------------------------------------------------------------------------

  SAFETY. Wear eye protection. Keep fingers out of the stroke. The magnet
  pinches and damages cards. Start at 3 V with the current limit at 3 A, and
  work inside a tray with a raised edge.

    1  COIL ALONE. Measure resistance. Hold the coil at mid-stroke over the
       scale, pass 0.5 A, read the force. Repeat at both ends.
       Expect about 1.55 N (158 g on the scale) at mid-stroke.
       STOP if km is below 1.0 N/√W. Below 1.5, continue and record it.
    2  WEIGH. Moving part and total, to 0.1 g. Put them in the script.
    3  FIRST LIFT. Single 20 ms pulses, raising the voltage by 0.5 V each
       time, until light shows under the feet.
    4  SET 10 mm. Adjust the voltage until 10 hops average 10 mm by sound.
       Expect about 9 V on rig A or 5 V on rig B. If it is more than 20 %
       away, stop and find out why before collecting data.
    5  CHECK THE RULER. Film 10 of those hops beside a ruler. Sound and
       video should agree within 1 mm.
    6  B2. 100 hops on each of three surfaces, same voltage throughout.
       PASS: every hop between 7 and 13 mm.
    7  THE SWITCH. 20 hops each with the coil held, shorted and
       disconnected. Count the knocks in the recording.
    8  SWAP. Turn the motor over so the other half moves. Repeat 2 to 4.
       This tests the rule every later number rests on: the share of energy
       that reaches the shell is moving mass divided by total mass.

  READING THE HEIGHT BY SOUND (F246)
    Record on a phone lying on the same table. In the recording, mark the
    click and the landing knock. Height = g × time² / 8. A 10 mm hop lasts
    90 ms, and an error of 1 ms is 0.2 mm. It holds only while the mass is
    held up; with the coil shorted or disconnected it can read up to 2 mm
    low.

  READING THE RESULT
    python3 -I scripts/cubiq-r31-first-hop.py --analyse hops.csv
    columns: surface,setting,trial,click_ms,land_ms,video_mm
    It answers PASS or NOT PASSED, and what the numbers support:

      no failures in     true success rate is at least (95 % confidence)
      20 hops            86.1 %
      100 hops           97.0 %
      500 hops           99.4 %     (R01's closing gate)

  WHAT TO EXPECT. With assumed variation in voltage, coil, warmth, friction
  and stops, the model spreads by about 0.5 mm. All 12,000 simulated hops
  stayed between 7 and 13 mm. A real spread above 1 mm would mean something
  the model lacks, most likely the guide sticking.

  NOT TESTED BY THIS KIT: LEAP, edge safety, self-righting, battery power
  and anything wireless. Those follow R08's plan.

--------------------------------------------------------------------------------
06 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r31-first-hop.py        RESULT: PASS (15 s)
    · Time steps of 10, 5 and 2.5 µs agree within 0.01 mm.
    · The bench reader accepts a good made-up file and rejects five bad
      ones: too wide, too few hops, two surfaces, wrong height, and a
      voltage changed between surfaces.
  Signal contract checks from R09 and R10, and walk-apron.ts: PASS.

  LIMITS
    · Assumed, not measured: frame 25 g, stop stiffness and bounce, feet,
      friction 0.2 N. The force constant is treated as even along the
      stroke; real motors usually weaken at the ends.
    · Motion is straight up only. Tilting on takeoff is not modelled.
    · Click and landing are compared by energy, not by loudness.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP          From "unmeasured" to a test that one person can run.
  v.1  LONG JUMP    Uses the spring, not this coil. The same sound method
                    measures its time in the air.
  v.2  SWINGS       Same spring. Walk software stays as R30 left it.
  v.3  LEVITATION   Still research. A 62 g moving magnet would also respond
                    to coils in a pad: useful or disturbing, not yet known.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 31 — THE LIFE-DRAWING ROOM
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 52. An illustrator who hosts a weekly
  life-drawing evening for eight people. Poses run 1, 2, 5 and 20 minutes.
  Hands are black with charcoal, eyes should stay on the model, and the
  room is quiet. Today a phone alarm ends each pose, and everybody flinches.
  A design hypothesis, not a product claim.

  WHO NEEDS THE TIME
    The person posing most of all. They cannot turn to a clock without
    breaking the pose. A cube on the wooden platform beside their hand tells
    them through the wood.

  AN EVENING
    · 19:00. The cube goes on the platform, an arm's length from the model.
      The host picks the pose list, then puts the phone away.
    · 19:05. One-minute poses. One HOP ends each. The model feels it and
      moves; the group sees the model move. Nobody is startled.
    · 19:40. The 20-minute pose. At 18 minutes, one NUDGE: only the model
      feels it. Two minutes left to hold. At 20, one HOP.
    · 20:10. The host's Memory question is ready. The cube holds it back,
      because a pose is running.
    · 21:00. The last pose ends with THE SETTLE. At home the host washes
      their hands and answers the question.

  WHY R31 MATTERS HERE
    · A model waiting for one tap must get one tap. A second knock 20 ms
      later could feel like a mistake (§03). This is the reason to hold the
      mass up until the cube has landed.
    · The room is quiet enough to hear the internal click. Whether that is
      acceptable is a question for the bench recording.

  RULES THIS ADDS
    · No LEAP and no walking on a platform with a person on it.
    · A pose list is a user-started timer. It needs the signal proposed in
      R30 (D144); today's contract has none.
    · A platform may be hollow and ring. The surface check already lowers
      gestures there, and then a HOP may become a SETTLE. The host must be
      able to try it before the evening starts.
    · The cube has no camera and no microphone. In this room that is a
      condition for being allowed in.

  Consumer market: art classes and studios, yoga and meditation teachers,
  portrait photographers, and anyone who must keep still on a count.

--------------------------------------------------------------------------------
09 // SOURCES FOR §02
--------------------------------------------------------------------------------

  Moticont LVCM-025-022-01
    https://moticont.com/lvcm-025-022-01.htm
    https://moticont.com/Linear_DC_Motors_Comparison_table.htm
    https://www.pwr-con.com/ecommerce/product.asp?pid=13
  H2W NCC04-10-005-1B
    https://www.h2wtech.com/product/voice-coil-actuators/NCC04-10-005-1B
  Read as search-engine extracts on 2026-12-24, not on the pages themselves.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08, now smaller. Recommend: approve the §04
       kit only. It answers whether the HOP works before anything custom is
       ordered. First step: a quotation for one motor.
  D0   PROCESS. Merge this branch (R01 → R31) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D145 NEW. Hold the mass up with about 1 N from the click until the cube
       has landed, then lower it. Recommend: adopt for the bench, and in the
       firmware if step 7 confirms the second knock.
  D146 NEW. The product coil is wound for the 3 V end of the capacitor.
       Recommend: adopt as a requirement for the custom coil.
  D141-D144 (R30) and earlier open decisions are unchanged. R31 strengthens
  the case for R09's moving magnet (D48).

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R32) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: replace §03's assumptions with steps 1 to 4.
  · If not: the same treatment for the LEAP. One spring, one frame, one
    page of procedure, so both v.0 motions are ready for the same bench day.
  · A drawing of the printed frame with both rigs' dimensions.
  · Use Case 32, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R31
================================================================================
