================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R32
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R32
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-25
VERSION:  0.32 — THE FIRST LEAP
STATUS:   v.0 — PRE-HARDWARE · LEAP RIG READY TO PRINT · FIRST SPEND (D41) OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R31.md (2026-11-10 … 2026-12-24)
================================================================================

R32 is the thirty-second development cycle of the v.0 actuated haptic
notification device. The goal has three stages: gestures on a desk (v.0),
long jumps and swings across a table (v.1, v.2), and levitation (v.3).

R31 prepared the HOP for a bench. R32 does the same for the LEAP, the 40 mm
jump that every later motion is built on. Following the cube through the
whole push for the first time changed four things.

  1. THE LEAP CAN BE TESTED WITHOUT ELECTRONICS (F249). One spring, one
     printed frame, steel bars, a thread to burn and a phone. The frame is
     in this repository, ready to print. It needs no motor, so it can come
     before R31's HOP kit.
  2. THE SPRING IS TOO STRONG (F250). At 43 mJ the cube travels 64 mm, not
     40. About 28 mJ is right.
  3. A SLIPPING TIP MAKES THE CUBE TUMBLE (F251). R06 said slipping only
     makes the LEAP short, and therefore safe. In the model the cube goes
     over whenever the tip's grip (μ) is 0.45 or less.
  4. A PERFECTLY AIMED CUBE STILL TIPS FORWARD (F252). Gravity turns it
     during the push. The self-check that must approve long jumps (G12)
     would refuse every such cube, and would approve one that rolls over.
  5. Use Case 32 — THE DARK FIELD.

All of this is a model and a design. Nothing has been printed, bought or
measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R31.md and -R30.md in full (this cycle follows R31 §11).
    -R03.md in full (foot plunger, mass budget).
    Sections only: -R06.md §02-§03 (long jump, friction), -R07.md §03-§04
    (cam, sleeve), -R08.md §02, §04, §07 (plunger, pad, bench plan),
    -R11.md §03, -R12.md §02 (pitch, G12), -R20.md §02 (stride).
    -v0.md (R01) in full. Other reports were searched, not re-read.
  LOT® Institute and corporate corpus
    LOT_QI46_ENGINE.md   the Institute lines on piezoelectric mechanics and
      haptic feedback, and Step 3.3 (Month-12 cube sync).
    CQGS-WHITE-PAPER-SNAPSHOT.md   the Quantum Cube product line.
    Not re-read this cycle: LOT-CUBIQ-VISION.md, LOT-CUBIQ-OPERATOR.md.
  Other branches
    136 branches of this routine were listed. This one continues
    `claude/tender-turing-uwo5u5` (R01 → R31), the longest chain. All CUBIQ
    documents on them were searched: none mentions telescopes, astronomy or
    night vision.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  scripts/cubiq-r32-first-leap.py          NEW  launch model, checks, and the
                                           program that reads bench results
  hardware/cubiq/leap-rig.py               NEW  draws and checks the frame
  hardware/cubiq/leap-rig-frame-30deg.stl  NEW  print file, today's angle
  hardware/cubiq/leap-rig-frame-20deg.stl  NEW  print file, proposed angle
  hardware/cubiq/leap-rig-section.svg      NEW  section drawing of both
  docs/corporate/…-R32.md, …-v0.md, docs/benchmark/LOT-LEDGER.md

  Not changed: firmware, signal contract, platform code, app. §04 and §05
  propose firmware changes; they wait for a bench result.

--------------------------------------------------------------------------------
02 // THE SPRING IS TOO STRONG (F250)
--------------------------------------------------------------------------------

  Every report since R03 assumed that 60 to 80 % of the spring's energy ends
  up as motion, and chose 43 mJ, the cautious end. R32 calculates the losses
  instead. The cube is 108.7 g, the stroke 6 mm, the axis 30° off vertical.

    spring    speed      share to motion    travel    hand check
    24 mJ     0.55 m/s        69 %          35.0 mm     34.0 mm
    28 mJ     0.61 m/s        72 %          40.9 mm     40.4 mm
    36 mJ     0.71 m/s        76 %          52.8 mm     53.3 mm
    43 mJ     0.79 m/s        79 %          63.9 mm     64.6 mm

  Two effects were missing, both from the stroke itself:
    · The flight starts 5 mm above the table and 3 mm forward, so the cube
      flies farther than a jump from table level.
    · Lifting the cube through the stroke costs 5.5 mJ, the largest single
      loss. The rest: friction 1.4 mJ; stop, spin and tip 1.0 mJ.

  In 400 simulated LEAPs with varying parts, 28 mJ gave 40.9 ± 2.4 mm and
  every one landed inside B4's 30-50 mm. At 43 mJ none did.

  · NO NEW PART IS NEEDED. The cam can arm the same spring to 4.8 mm instead
    of 6 mm, which stores 28 mJ and travels 41 mm.
  · KEEP THE RESERVE. A soft tip or a sticky guide costs about 4 mm.
  · SAFETY TODAY. R08's pad allows for a 104 mm reach of the cube's front.
    With 24 mm more it is about 128 mm on a 160 mm deck, so it still fits.
  · v.1. R06's 137 mJ "150 mm" jump travels about 208 mm. About 100 mJ is
    enough. A cube with R06's spring would pass the 201 mm of free table
    that the signal contract asks for.

--------------------------------------------------------------------------------
03 // THE TIP MUST GRIP (F251, correction to R06)
--------------------------------------------------------------------------------

  When the tip slides, the table's push no longer goes through the centre of
  mass, and the cube spins. Highest tilt after launch, in degrees:

    grip μ             0.20   0.30   0.35   0.40   0.45   0.50   0.60   0.90
    30° axis, 28 mJ    over   over   over   over   over    28     10     10
    20° axis, 36 mJ    over    30      8      8      8      8      8      8
    15° axis, 28 mJ     23      6      6      6      6      6      6      6

  · R06 wrote: "The failure is SHORT, never long." The first landing is
    short, but the cube then rolls. It ended up to 64 mm from the start,
    farther than the LEAP it was meant to do.
  · The real grip of a silicone tip on dusty laminate or damp glass is
    unknown. No usable value was found this cycle. B20 measures it, and it
    is now the most important number for the LEAP.

  PROPOSAL: A STEEPER AXIS (D148). At 20° off vertical and 36 mJ the cube
  also travels 40 mm, stays up at a grip of 0.30, and the present 43 mJ
  spring has room to spare. The price is a higher arc: 22 mm instead of
  about 13, so a harder landing. Whether the plunger still fits beside the
  motor at 20° has not been checked. Both frames can be printed and compared.

  PROPOSAL: A TEST STRIDE (D149). Before the first LEAP on a new surface,
  the cube arms to 3 mm and makes a small stride. The gyroscope sees the
  difference before any harm is done:

    grip μ     travel     spin        highest tilt
    0.90       15.0 mm     77 °/s          5°
    0.40        8.9 mm    239 °/s         14°
    0.20        3.1 mm    471 °/s         22°

  Above about 150 °/s the cube stays with NUDGE and SETTLE on that surface.

--------------------------------------------------------------------------------
04 // GRAVITY TIPS THE CUBE DURING THE PUSH (F252, correction to R04 and R11)
--------------------------------------------------------------------------------

  For about 14 ms the cube stands on one tilted leg, and gravity tips it
  forward. With perfect aim it leaves the table turning at 86 °/s. With
  gravity switched off during the push, 13 °/s remain. A hand estimate of
  the gravity part gives 101 °/s against the model's 73.

  A single LEAP can live with this: the cube lands about 10° nose-down and
  settles. The long jump is less forgiving, and it is guarded by G12, which
  allows it only if the cube turned slower than 35 °/s on its last LEAPs.

    thrust line ahead of
    the centre of mass by       0      1.0     1.6     2.0     2.5 mm
    LEAP 28 mJ  spin           86       51      30      15      −4 °/s
    G12 reads                  96       55      31      16       4 °/s
    JUMP 104 mJ spin           70       10     −26     −50     −79 °/s
    JUMP highest tilt          16       16       8      42    over °

  · AIMED AT THE CENTRE, as R04 and R05 ask, G12 refuses the jump forever.
  · AIMED 2.5 mm AHEAD, the LEAP looks perfect and G12 allows even 200 mm.
    On a 150 mm jump that cube rolls over backward. G12 assumes that a
    straight LEAP means a straight JUMP. Gravity acts on each differently.
  · AIMED 1.6 mm AHEAD, both are acceptable and G12 passes.

  So the ±0.3 mm tolerance can stay, but its middle belongs about 1.6 mm
  ahead of the centre of mass (D150). G12 also needs a lower limit, or a
  separate rule for each direction of spin. That should wait for the bench.

--------------------------------------------------------------------------------
05 // THE LEAP KIT (F249)
--------------------------------------------------------------------------------

  A plunger runs in a tilted tube through a 45 mm frame. A thread holds it
  back against the spring. Burn the thread and the cube leaps. Section
  drawing: hardware/cubiq/leap-rig-section.svg

  PRINT     one frame, 26 g PLA; plus a spring cap and 0.5 / 1 mm shims
  BUY OR BORROW
    1  compression spring: outside diameter 8 mm or less, rate 0.8 to
       1.2 N/mm, free length about 21 to 23 mm, closed length under 14 mm
    1  aluminium rod, 4 mm; an 8 mm collar for it; 2 mm steel pins
    4  steel bars, 10 mm diameter × 33 mm (they bring it to cube weight)
       silicone sheet 2 mm (tip) and 1.5 mm (feet), nylon thread, lighter
    1  scale reading 0.1 g, one ruler, one phone with 240 fps video
       three surfaces: oak, glass, laminate

  No stock spring with confirmed data was found this cycle, so the rate is
  given as a range. Shims set the energy. For 28 mJ over a 6 mm stroke:

    spring rate         0.8      1.0      1.2 N/mm
    squeeze by shims    2.8      1.7      0.9 mm
    force when ready    7.1      7.7      8.3 N

  CHECKED ON THE DRAWING (both angles)
    · One closed solid inside 45 mm; plunger, spring and bars do not touch
      the frame anywhere in their travel.
    · 109.4 g and centre of mass at 20.7 mm; the product is 108.7 g, 20.6.
    · The bars slide ±2.5 mm, which moves the thrust line from 1.7 mm ahead
      to 1.6 mm behind the centre of mass. That tests §04 directly.
    · DIFFERENCE: the rig resists turning about 19 % less than the product.
      The rig predictions below include this.

--------------------------------------------------------------------------------
06 // PROCEDURE: B4 ON THE BENCH
--------------------------------------------------------------------------------

  SAFETY. Eye protection. Never lean over a cocked rig, and point it away
  from people. Work in a tray with a raised edge, on a surface that does
  not burn. Keep a cup of water beside the lighter.

    1  WEIGH AND BALANCE. 108 to 110 g. Balance the rig on a ruler edge to
       find the centre of mass. Mark it with a dot on the side.
    2  SPRING. Press the plunger onto the scale at 0, 3 and 6 mm and read
       the force. Choose shims for 28 mJ (area under the three readings).
    3  GRIP (B20). Drag the rig's tip pad under a known weight over each
       surface, clean and then dusty. Do not LEAP where μ is below 0.6.
    4  FIRST LEAP. Tie, place, film from the side at dot height, burn.
    5  TEN LEAPS on oak. Read click, first touch, travel of the dot, pitch.

         expect           bars centred    bars fully back
         travel               41 mm            38 mm
         pitch at touch        9°               3°
         click to touch      107 ms           108 ms

       If the travel is off by more than 20 %, stop and find out why.
    6  AIM. Repeat with the bars fully back. If the pitch does not fall,
       §04 is wrong and G12 stays as it is.
    7  B4. 20 LEAPS on each of three surfaces, same shims throughout.
       PASS: every one worth 30 to 50 mm, pitched less than 15°.
    8  SLIP, ON PURPOSE. Tape over the tip (grip about 0.3 to 0.4, measure
       it). Expect a tumble. Then the 20° frame with the same tape.

  READING THE RESULT
    python3 -I scripts/cubiq-r32-first-leap.py --analyse leaps.csv
    columns: surface,setting,trial,click_ms,land_ms,travel_mm,pitch_deg
    Time in the air and distance give speed and launch angle separately, so
    a weak spring (slow) and a slipping tip (steep and spinning) can be told
    apart. 60 passes out of 60 mean a true success rate of at least 95 %.

  ONE LIMIT OF THE RIG. After a launch the plunger stays out, because the
  rig has no floating sleeve (R07). Judge the flight up to the first touch.
  The bounce after it says nothing about the product.

  NOT TESTED BY THIS KIT: the cam, the sleeve, landing, edge safety,
  self-righting and anything electronic.

--------------------------------------------------------------------------------
07 // VERIFICATION AND LIMITS
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r32-first-leap.py    RESULT: PASS (about 50 s)
    · Travel agrees with a separate energy calculation within 2.5 mm.
    · Halving the time step changes nothing in the first two decimals.
    · In the air, no force other than gravity may act. This check exists
      because an early draft broke it: the released plunger still pulled on
      the cube. The fault was fixed, then put back on purpose, and caught.
    · Every tilt is read after the cube has come to rest. The first draft
      stopped too early and showed the rolling JUMP as a 66° wobble.
    · The bench reader recovers speed within 0.01 m/s and angle within 1° on
      simulated LEAPs that grip. It accepts a good made-up file and rejects
      six bad ones.
  python3 hardware/cubiq/leap-rig.py            RESULT: PASS (needs the
                                                manifold3d package)
  R31 hop model, R12 G12 checks (20,000 cases), R10 contract check and
  walk-apron.ts: PASS.

  LIMITS
    · Motion in one plane only. Yaw and roll are not modelled.
    · Assumed: plunger 1.2 g, guide friction 0.15, drag 0.15 N, tip and
      guide stiffness, foot grip 0.5. Varying them one at a time moved the
      travel between 36.5 and 42.3 mm and the spin between 81 and 97 °/s.
    · Friction is one number per surface. Real silicone also sticks.
    · A tumble depends on how the feet catch, so the edge of "over" is
      approximate. The direction of the result is not.
    · A JUMP's highest tilt depends on the assumed bounce at landing.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  LEAP         Can now be tried on a bench, before any electronics.
  v.1  LONG JUMP    Needs less spring than planned, but a new aim, and G12
                    must be corrected before it guards anything.
  v.2  SWINGS       R20 took travel from energy by a simple square law. At
                    3 mm of arming the model gives 15 mm. The stride table
                    must be measured, not scaled. Walks also need the grip
                    rule: one slipping stride can end in a tumble.
  v.3  LEVITATION   Still research, no change.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 32 — THE DARK FIELD
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 45. A nurse who photographs the night sky
  on days off, from a field an hour outside the city. The camera on the
  telescope takes a long series of exposures by itself. Eyes need twenty
  minutes or more to adapt to the dark, and one look at a phone undoes it.
  A design hypothesis, not a product claim.

  WHY A CUBE
    · Light is the one thing nobody may use here. Sound carries to the
      neighbours. A tap through a folding table disturbs neither.
    · The wait is long and quiet. That is good time for a Memory question,
      if it does not arrive on a screen.

  A NIGHT
    · 21:30. The cube goes on the folding table with the thermos and the
      charts. Its light ring is off for the night. The table stands apart
      from the telescope, so no gesture can shake the picture.
    · 21:40. The operator starts a 45-minute timer and puts the phone away.
    · 22:25. One HOP, heard and felt with a hand on the table. Time to turn
      the telescope to the next target.
    · 23:10. Dew has settled on the table. A special moment in the Index of
      Systems would earn a LEAP. The cube makes one small test stride,
      feels itself spin, and gives a NUDGE instead.
    · 00:40. THE SETTLE closes the session. The Memory question waits for
      the drive home to be over.

  WHY R32 MATTERS HERE
    · Dew is the slippery case of §03. Under the rules up to R31 the cube
      would have tried the LEAP and been expected to land short. The model
      says it would have rolled, in the dark, beside a thermos.

  RULES THIS ADDS
    · A dark mode: no light of any kind, set before leaving home.
    · The first LEAP on a surface needs a test stride, repeated when the
      surface may have changed. How the cube could notice dew is open.
    · The 45-minute timer needs the user-started signal from R30 (D144).
    · The cube is not weatherproof. Dew on the shell is untested, and cold
      weakens the battery (R11 §05).

  Consumer market: amateur astronomers, night photographers and wildlife
  watchers, and at home anyone who keeps a bedroom fully dark.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D41  FIRST SPEND, open since R08, now smaller again. Recommend: approve
       the §05 kit first. It has no motor and no electronics, and it tests
       the motion that v.0, v.1 and v.2 share. R31's HOP kit comes second.
  D0   PROCESS. Merge this branch (R01 → R32) to master, or point the
       routine at one long-lived branch. Master still holds only R01.
  D147 NEW. LEAP energy 28 mJ at 30°, not 43. Recommend: adopt for the
       bench, and set the cam level from the measured travel.
  D148 NEW. A 20° axis instead of 30°. Recommend: decide after step 8, once
       the grip of real surfaces is known and the layout has been checked.
  D149 NEW. A test stride before the first LEAP on a surface. Recommend:
       adopt as a requirement for firmware.
  D150 NEW. Aim the thrust line about 1.6 mm ahead of the centre of mass and
       revise G12. Recommend: adopt if step 6 confirms the effect. Until
       then no JUMP should rely on G12.
  D145, D146 (R31) and earlier open decisions are unchanged.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R33) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: steps 1 to 6, and the measured values into §02-§04.
  · If not: G12 rewritten for both directions of spin, off by default, and
    a layout check of the 20° axis against R08's motor position.
  · Use Case 33, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R32
================================================================================
