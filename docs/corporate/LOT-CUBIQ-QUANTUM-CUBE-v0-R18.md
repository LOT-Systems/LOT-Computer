================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R18
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R18
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-08
VERSION:  0.18 — THE PATIENT HEADING
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R17.md (2026-11-10 … 2026-12-07)
================================================================================

R18 is the eighteenth development cycle of the v.0 actuated haptic
notification device: the desk object that NUDGEs, HOPs and LEAPs today,
and is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) and D64 (which class earns a JUMP) are still open, so
R18 follows R17 §11's "if not" list. Its first item was the heading
estimator: blend each table-edge fix with the turns already booked,
instead of letting every fix overwrite the estimate. R18 does that in C,
adds a gate for the case the blend would get wrong (the cube moved
without being lifted), and measures both through the main loop. There
are seven results.

  1. A BLENDED ESTIMATE MAKES THE WHEEL 3-9× CHEAPER (F155). With a
     fixed blend gain of 0.4, wheel energy falls from 31-374 mJ a day
     (R17, fix noise σ 0.5-3°) to 9-41 mJ a day, and the wheel runs on
     about half as many flights. Most of R17's energy went into chasing
     measurement noise. A blended estimate stops passing that noise to
     the wheel.
  2. A NOISY FIX STOPS MATTERING SO MUCH (F155). At fix noise σ 2°, the
     worst heading error (p95 over 30 days) falls from 8.47° to 6.48°. At
     σ 3° it falls from 11.49° to 7.37°. With a good fix (σ ≤ 1°) the
     blend costs 0.2-1.0° of heading. A gain set from the measured σ
     (the steady-state Kalman gain) gets the best of both. The formula's
     gain lands at the loop's best gain at every noise level tested.
  3. THE SENSOR REQUIREMENT CAN BE RELAXED (F159). R17 asked B56 for a
     per-fix σ ≤ 1°. With the blend, σ 2° holds the heading to 6.48°
     (worst p95), about 1° looser than R17 at σ 1° (5.44°), on a third
     of the energy (21 against 60 mJ a day). D95 proposes σ ≤ 2° with a
     7° hold. That allows a cheaper ToF part or a simpler edge fit.
  4. A BLEND ALONE DOES NOT STOP THE SNAP (F156). If something slides the
     cube 15-40° without lifting it, G7 sees no lift, and R17's F149
     re-aim never starts. R17 snaps round by up to 11.56° on its next
     HOP (2,928 of 2,932 shoves). The blend alone still snaps on 98 %,
     because 0.4 of a 30° error is still more than one flight can turn.
  5. THE SHOVE GATE (F156, F157). A fix more than 12° from the estimate
     cannot be slip or noise. The cube takes that fix whole and treats
     the error as a re-aim at ≤ 3° per flight, exactly as after a lift.
     Snaps fall from 2,928 to 0 (σ 1°), 1 (σ 2°) and 3 (σ 3°) out of
     2,932. Energy falls from 405 to 90 mJ a day at σ 1°. The cost is
     time. The cube is back within 5° after about 7.4 flights instead of
     2.4. That is the F149 trade, now made for shoves as well as lifts.
  6. WITH BOTH SETTINGS 0, THE LOOP IS R17 (F158). The R17 driver, built
     against the R17 tree and against this one, prints identical output.
     The only change is the RAM size: +16 B, 27,232 B.
  7. Use Case 18 — THE QUILTING TABLE: a quilter's cutting table, where
     fabric slides across the surface all day and a sewing machine shakes
     it. It is the first use case where objects, not people, move the
     cube, and where the table makes the cube's look noisy.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server, app or contract code was changed.
Inputs marked EST are placeholders until they are measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md   read in full. §04 F149
    (lift → re-aim), F150 (book the achieved turn), F151 (the hold table
    this report re-runs, and its last bullet, which proposed this
    estimator), §06 B56, §10 D91-D93, §11 the R18 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md   §04 F142 (energy ∝
    ψ²/τ³) and F143 (heading hold with perfect knowledge).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R10.md   G11 moving surface,
    landing slip 1.0° + 0.3° (the 1.044° per flight used here, EST).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   R01 §00-§07 and Use Cases
    01-17.
  firmware/cubiq/*.c, *.h (R11-R17) and scripts/cubiq-r17-wheel-loop.py,
    which was run before any change (PASS, 2 min 10 s).

Parallel CUBIQ work (other branches, read this cycle):
  No other branch holds an R18. This run started from `master` (R01
  only) and fast-forwarded onto `claude/tender-turing-i5noao` (R17), so
  this branch holds R01 → R18 in order. Use-case titles were collected
  from every CUBIQ document on all remote branches (214 heading lines).
  None covers sewing, quilting or fabric. One restart branch mentions "the
  dog's table bump" in passing, and one used a standing desk, so neither
  was used here.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". Use Case 18's space
                                          is a working surface that
                                          changes all day.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §01 PRESENCE. A presence that
                                          lurches each time the table is
                                          disturbed is not a calm one.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync, "haptic
                                          preference — pressure, duration,
                                          cadence". R17's D90 turn report
                                          gains one reason: "shove".
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in." R18's version:
                                          trust the field over many
                                          readings, not a single one, and
                                          recognise when the field itself
                                          has moved.

PROCESS NOTE — CONTINUITY, S-2 (sixteenth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so nothing
  is spent, no server code is changed, and no product decision is
  assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R18
--------------------------------------------------------------------------------

  F154 Complementary filter in cubiq_loop_heading_fix (fix_gain_ppm).  §02
  F155 Hold re-run: fix σ × gain; Kalman gain = loop optimum.          §03
  F156 Shove gate (shove_mdeg): unseen move → take fix, re-aim.        §04
  F157 Gate threshold: false fires vs misses by σ; default 12°.        §04
  F158 Both 0 = R17 (R17 driver, two trees, identical output).         §05
  F159 B56 relaxed: σ ≤ 2° per fix with the blend.                     §06
  F160 Use Case 18 — THE QUILTING TABLE.                               §08

  FILES  CHANGED firmware/cubiq/cubiq_loop.h (two cubiq_wheel_cfg fields,
         two counters), cubiq_loop.c (heading_fix: shove gate, blend;
         F149 path moved into reaim_if_far(), same behaviour; +35 lines).
         CHANGED firmware/cubiq/cubiq_r17_test.c (one line: the two new
         fields set to 0 in wheel_default). NEW firmware/cubiq/
         cubiq_r18_test.c (includes the R17 driver; scenarios e1-e6, hold,
         shove, unit and fuzz modes). NEW scripts/cubiq-r18-heading.py.
         Unchanged: cubiq_fsm, cubiq_yaw, cubiq_g12, the contract,
         decide(), request_turn(), book_turn(), and all server and app
         code.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r18-heading.py 5000
  (gcc, clang, Node 22, Python 3.11+; about 3 min 15 s including the R17
  → R16 → R14 → R13 regression chain; deterministic.)

--------------------------------------------------------------------------------
02 // THE ESTIMATOR (F154)
--------------------------------------------------------------------------------

  WHAT R17 DID
    The heading estimate moves in two ways. book_turn() adds what the
    wheel actually turned (F150). heading_fix() sets it to whatever the
    ToF table-edge fit says (D85). The fix overwrote the estimate, so its
    noise went straight into the next correction. At fix σ 3°, a cube
    whose real heading was perfect was still asked to turn about 3° per
    flight, and paid for it in ψ².

  WHAT R18 DOES (cubiq_loop_heading_fix)
      v = wrap(fix − estimate)                 the innovation
      if heading UNKNOWN (after a lift)       take the fix whole (F149,
                                              unchanged)
      else if shove_mdeg > 0 and |v| > shove  take the fix whole, count a
                                              shove, re-aim if far (F156)
      else if 0 < gain < 1                    estimate += gain × v (F154)
      else                                    take the fix whole (R17)
    The booked turn still carries the estimate between fixes. This is a
    one-state complementary filter. With a gain equal to the steady-state
    Kalman gain, it is the optimal linear estimator for a heading that
    random-walks by slip and is measured once per flight.

  SCENARIOS (cubiq_r18_test scen; gcc and clang outputs identical)
      e1  blend                 estimate 0, fix +1.000°, gain 0.4 → +0.400°
      e2  lift, then fix −40°   taken whole, re-aim set (F149 kept)
      e3  wrap                  estimate +179°, fix −179°, gain 0.5 → 180°
                                (innovation +2°, not −358°)
      e4  shove 30°, gate 8°    shove counted, re-aim, next HOP −2.998°
      e5  same, R17 estimator   next HOP −11.559° (the energy limit: a snap)
      e6  blend then short      blended to −2.000°; touchdown at 55 % turns
          touchdown             1.233°; estimate −0.767° (F150 kept)

  UNIT CHECK (heading_fix alone, 1,000,000 random cases including fixes
  outside ±180°, all gains 0-1, gates on and off)
      E1 the estimate stays in (−180°, 180°]
      E2 a fix never moves the estimate away from itself, or past it
      E3 the result equals a float reference within 1 mdeg
      0 failures.

--------------------------------------------------------------------------------
03 // THE HOLD, RE-RUN (F155)
--------------------------------------------------------------------------------

  Same experiment as R17 F151: 200 cubes × 30 days × 8 HOPs through the
  C loop, dead band 1° (R17 D91). Before each HOP a fix arrives (true
  heading + Gaussian σ). After each flight, the true turn is achieved ×
  (1 ± 3 %) plus landing slip N(0, 1.044°) (EST, R10).
  Each cell: worst heading error over 30 days (p95) · wheel energy per day.

    fix σ  Kalman K   g 0 (R17)        g 0.7            g 0.5            g 0.4            g 0.3            g 0.2
    0.5°    0.84      4.49°  30.6 mJ   4.75°  16.3 mJ   5.12°  11.0 mJ   5.53°   8.9 mJ   5.89°   7.1 mJ   6.97°   5.4 mJ
    1.0°    0.63      5.44°  60.0 mJ   5.13°  26.4 mJ   5.38°  14.8 mJ   5.66°  11.0 mJ   6.04°   8.1 mJ   6.96°   5.8 mJ
    2.0°    0.40      8.47° 181.0 mJ   6.81°  71.0 mJ   6.33°  33.4 mJ   6.48°  21.4 mJ   6.41°  13.2 mJ   7.16°   7.6 mJ
    3.0°    0.29     11.49° 374.2 mJ   9.17° 146.9 mJ   7.91°  66.4 mJ   7.37°  41.0 mJ   7.35°  22.8 mJ   7.67°  11.2 mJ
    (g 0.1 in the script output: 9.0-9.2°, 3.5-4.7 mJ; too slow at every σ)

  · Energy falls at every σ and every gain. At g 0.4 it is 3.4-9.1× lower
    than R17, and the wheel runs on 0.23-0.50 of flights instead of
    0.45-0.82. Fewer wheel runs mean less wear and fewer chances to be
    heard (R07's acoustic budget). The cell is not the reason: R17 F147
    showed the battery is not the limit. Wear and sound are.
  · Heading improves where the fix is noisy (σ ≥ 2°) and gets slightly
    worse where it is good (σ ≤ 1°): with a good fix, the blend ignores
    information it could have used.
  · The Kalman column is computed independently, from the slip and the
    fix noise alone (K = P/(P + σ²), P the steady-state prior variance).
    At every σ, the grid gain nearest K is within 0.35° of the best gain
    the loop finds (σ 0.5 → R17's overwrite; 1 → 0.7; 2 → 0.4-0.5;
    3 → 0.3). The script checks this.
  · A fixed g 0.4 is the robust default while σ is unknown: no row
    worse than 7.37°, against 11.49° for R17. Once B56 measures σ, the
    gain is set from it (D94).

  INDEPENDENT MODEL
    A Python model of the same closed loop (fix → blend → HOP turn →
    slip), written from the text of R16-R18 and not from the C, with its
    own random numbers and 1,000 cubes. It agrees with the C within
    3 % on heading and 2 % on energy at σ 1, 2 and 3° for g 0 and 0.4.

--------------------------------------------------------------------------------
04 // THE SHOVE (F156, F157)
--------------------------------------------------------------------------------

  THE CASE R17 DOES NOT COVER
    F149 handles the cube being LIFTED: G7 sees the hand, the heading
    becomes UNKNOWN, and the first fix starts a slow re-aim. But a cube
    can also be SLID: a sleeve, a book, a bolt of fabric dragged across
    it. Its feet stay on the table, so G7 sees no lift. R17 takes the next
    fix whole and treats a 30° error as a correction: the next HOP
    turns 11.56°, the most one flight allows.

  THE GATE
    Landing slip is about 1° per flight (EST) and fix noise is 1-3°. An
    innovation above 12° is not either of them. The cube was moved. The
    fix is taken whole, a shove is counted, and if the error is more than
    one step the loop re-aims at ≤ 3° per flight (D87). The turn report
    gains a reason, "shove", in D90's existing field (D97).

  EXPERIMENT: 200 cubes × 30 days, an unseen shove of 15-40° (either
  sign) on half of the days, before a random flight.

    fix σ  estimator          hold p95  mJ/day  1st-flight turns > 5°  flights back ≤ 5°  gate fires / real
    1.0°   R17                  5.45°   405.3     2,928 of 2,932             2.4             0 / 2,932
    1.0°   blend, no gate       5.96°   245.1     2,886 of 2,932             3.8             0 / 2,932
    1.0°   blend, gate 8°       5.23°    89.5         0 of 2,932             7.4         2,932 / 2,932
    1.0°   blend, gate 12°      5.23°    89.5         0 of 2,932             7.4         2,923 / 2,932
    2.0°   R17                  8.05°   504.4     2,928 of 2,932             2.5             0 / 2,932
    2.0°   blend, gate 8°       5.92°    94.7         0 of 2,932             7.4         3,070 / 2,932
    2.0°   blend, gate 12°      5.92°    94.7         1 of 2,932             7.4         2,907 / 2,932
    3.0°   R17                 11.17°   661.7     2,925 of 2,932             2.5             0 / 2,932
    3.0°   blend, gate 8°       7.81°   105.0         0 of 2,932             7.4         4,844 / 2,932
    3.0°   blend, gate 12°      7.14°   104.1         3 of 2,932             7.3         2,958 / 2,932
    ("hold p95" counts only flights outside a shove's re-aim, so it is not
    directly comparable with §03.)

  · The blend alone does not help here (F156). It takes 0.4 of a 30°
    error, 12°, which is still more than a flight can turn. The gate is
    what turns a snap into a re-aim.
  · The trade is the F149 trade. The cube is back within 5° after
    7.4 flights instead of 2.4, about a day at 8 flights a day. Over
    those flights it turns 3° at a time, too little to see, and uses
    under a quarter of the energy.
  · F157 — the threshold. Too low and noise fires it: at σ 3°, gate 8°
    fires 4,844 times for 2,932 real shoves. A false fire costs little.
    It takes one fix whole, which is what R17 did on every fix. Too high
    and a small shove is missed and blended instead (3 of 2,932 at σ 3°,
    gate 12°). A rule of thumb: about 4× the innovation's standard
    deviation, √(P + σ²): 6.6° at σ 1°, 10.3° at 2°, 14.3° at 3°. The
    default is 12° (EST) until B56 measures σ (D96).
  · A shove the IMU does see (a slide is an acceleration) could set the
    heading to UNKNOWN directly, as G7 does for a lift. That needs a
    slide detector, which v.0 does not specify. The gate needs no new
    sensor. B59 measures both (§06).

--------------------------------------------------------------------------------
05 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r18-heading.py 5000
  0. BUILD + SCENARIOS gcc and clang, -std=c99 -Wall -Wextra -Wpedantic
                      -Werror. e1-e6 identical across compilers; every
                      expectation met. PASS.
  1. F158             The R17 driver built against the R17 tree (git
                      d857e003) and inside the R18 binary: scenarios
                      (sizeof_loop excepted), fuzz 500, two hold runs.
                      4 of 4 identical. RAM 27,216 → 27,232 B. PASS.
  2. UNIT             1,000,000 heading_fix cases, E1-E3: 0 failures. PASS.
  3. HOLD             28 configurations × 200 runs × 30 days: 0 invariant
                      breaches; Kalman gain at the loop optimum (±0.35°);
                      g 0.4 at least halves energy at every σ; minimax
                      < 8°; beats R17 by > 3° at σ 3°. PASS.
  4. PYTHON MODEL     6 of 6 points within 12 % / 15 % (actual ≤ 3 % /
                      2 %). PASS.
  5. SHOVE            12 configurations; R17 snaps on > 90 % of shoves;
                      gate 12° snaps on ≤ 0.1 % at σ ≤ 2°; 0 invariant
                      breaches. PASS.
  6. MUTATIONS        M10 innovation not wrapped (e3; the unit check also
                      catches it) · M11 shove gate removed (e4; the unit
                      check also catches it). 2 of 2 caught.
  7. FUZZ             5,000 R17 fuzz runs (W1-W7 on every 1 ms tick)
                      with a random gain (0 or 0.1-1.0) and gate (off or
                      4-34°) per run: 6,980 turns, 2,264 short touchdowns,
                      184 energy clips; 0 failures; gcc = clang. PASS.
  8. SANITIZERS       gcc ASan + UBSan: scenarios, unit 100k, fuzz 500,
                      hold, shove. PASS.
  9. REGRESSION       cubiq-r17-wheel-loop.py 5000 (and through it R16 →
                      R14 → R13, cubiq-r09/r10-contract-check.ts,
                      cubiq-r15-server-clock.ts): PASS. git diff against
                      R17 for cubiq_fsm, cubiq_yaw, cubiq_g12, the
                      contract, src/shared/cubiq, server, client: empty.
  RESULT: PASS.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R17 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `python3 -I scripts/cubiq-r18-heading.py 5000`
                (which runs the R17 script, and through it every earlier
                one).
  B56  REVISED  (F159) PASS: per-fix σ ≤ 2.0° (was 1.0°) on the three
                reference surfaces, AND the R18 hold run with the
                measured σ and the gain set from it gives worst p95
                ≤ 7° over 30 days. The measured σ sets the gain (D94)
                and the gate (D96).
  B59  NEW      Shove and vibration bench (MULE-2 top cap on the
                reference table). (a) Slide the cube 10, 15, 20, 30
                and 40° by pushing it with a book, a sheet of card and a
                fabric bolt, 20 times each, without lifting it. Record
                whether G7 fires (it must not) and the innovation at the
                next fix. PASS: every slide ≥ 15° gives an innovation
                above the D96 gate. (b) Repeat B56's fix-noise
                measurement with a 60 W sewing machine running at the
                far end of the same table (and with a 25 Hz shaker as
                a stand-in). Record σ under vibration. That is the σ
                Use Case 18's operators will see.
  MULE allocation: B59 shares MULE-2 with B55 and B58. No new custom part.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R18 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so. A v.0 build has wheel.on = 0;
                  heading_fix only runs with the wheel, and with both new
                  settings 0 the loop is R17 (F158).
  v.1 LONG JUMP   Neutral. D64 still keeps JUMP out of decide(), and the
                  JUMP turn cap stays 0. A JUMP lands far from where it
                  took off, so the first fix after a JUMP should be
                  treated like a shove: R18's gate already does that for
                  any landing more than 12° off. Noted for when D64 opens.
  v.2 SWINGS      Helped, directly. The traverse planner (deferred to R19)
                  needs a heading estimate that does not jump with every
                  noisy fix. A swing-hop path that re-aims on raw fixes
                  would zig-zag with fix noise. The blended estimate gives
                  the planner a smooth heading. The gate lets it recover
                  from being pushed off course.
  v.3 LEVITATION  Helped. A hovering cube has no landing slip but a much
                  noisier attitude reference (no table contact). The
                  estimator structure (integrate what the actuator did,
                  correct slowly from an absolute reference, gate large
                  disagreements) is the same one a levitating body needs.
  PLATFORM        No contract change. D90's turn_reason gains "shove"
                  (operator-private, R09 F74).

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 18 — THE QUILTING TABLE
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 47. Runs a small quilt-pattern
  business from the dining room. The dining table is the cutting table:
  a self-healing mat, rotary cutters, long acrylic rulers, and a
  domestic sewing machine clamped at the far end. Works in long blocks
  of cut, piece, press, sew, and keeps the phone in another room while
  working because it keeps getting buried under fabric. Joined LOT® for
  the daily Memory questions and a small cohort of other pattern
  designers. A v.2 cube sits on its home pad at the near corner of the
  table, set to face the operator's chair (D93, "straight ahead").
  A design hypothesis, not a product claim: in a craft room, the right
  notification is one that does not need a free hand and does not
  compete with a needle.

  AS R17 WOULD SHIP IT (blend off, no gate)
    · Fabric moves all day. A two-metre length of cotton is pulled across
      the table to the mat, and its edge drags the cube 20-30° round
      without lifting it. G7 sees no hand, so there is no re-aim. On the
      next HOP the cube snaps round by its full 11.56°, a visible jerk on
      a surface where the operator's hands are guiding a rotary cutter.
    · The sewing machine shakes the table while it runs. If the cube's
      look is noisier under vibration (an EST hypothesis; B59 measures
      it), every fix is off by a few degrees, every correction chases
      it, and the wheel whirs on most flights. On a quiet table that is
      a small cost. Next to a machine at full speed nobody hears it. In
      the quiet minutes between seams, it is one more sound.

  AS R18 PROPOSES (v.2, blend gain 0.4, gate 12°)
    · A fabric drag of 25° is far outside anything slip or noise can do.
      The gate takes it as a shove, and the cube comes back 3° per
      flight. Within about a day it faces the chair again, and nobody saw
      it move.
    · While the machine runs, fixes are blended rather than obeyed. The
      heading holds to 6.5-7.4° worst case even at a fix σ of 2-3°, and
      the wheel runs on a third to a half of flights instead of three
      quarters or more.
    · When the Memory question is ready, the NUDGE comes through the
      table. The quilter is pressing a seam and feels it in the
      forearms. When they sit back down and open the session on the
      laptop, the LEAP lands 40 mm toward the chair, on the cleared
      corner, not into the fabric.
    · The turn report (D90) shows "shove" eight or ten times on a
      cutting day and none on an admin day. That is the operator's
      working rhythm seen from the cube. It is operator-private, like
      every turn report.

  What Use Case 18 proves that 01-17 did not:
    · Objects move the cube, not only people. Use Case 17's carer lifted
      it. Here nobody touches it: fabric slides it. The cube needs a
      second way to know it has been moved, and the shove gate gives it
      one without a new sensor.
    · A noisy look should be averaged, not obeyed. The table that
      carries the haptic also shakes the sensor. The cube trusts many
      readings over any one of them.
    · Patience is cheap. Turning back slowly after a shove uses under a
      quarter of the energy of snapping back, and is invisible.
    · A working surface is a valid home. Earlier use cases put the cube
      on desks, tables and shelves people sit at. This one puts it on a
      table people work on, where material crosses it all day. It has
      to stay calm there.

  Consumer market: makers whose table is their workspace: quilters and
  sewists, dressmakers, upholsterers, leather and paper crafters, model
  and miniature builders, architects and illustrators at cutting tables.
  It is a large hobby market with a strong home-studio and small-business
  side. These are people who often keep their phones away from the work
  surface because the work covers them. For them, a notification that
  reaches the forearms through the table, with no screen and no free
  hand needed, fits how they already work.
  The design duty this segment adds: the cube's top face and feet must
  shed lint and thread (no exposed gaps at the top-cap seam or wheel
  bearing). This is noted for the v.2 layout review. No layout change in
  R18.

--------------------------------------------------------------------------------
09 // MASS BUDGET AND FIRMWARE RAM
--------------------------------------------------------------------------------

    Mass unchanged: v.0 108.7 g (margin 11.3 g). v.2 116.2 g (margin
    3.8 g).
    RAM (x86-64 host build, same basis as R14-R17): sizeof(cubiq_loop)
    = 27,232 B, +16 B on R17 (two config words, two counters, with
    padding). The filter itself needs no state beyond the estimate it
    already had. On the MCU it is one 64-bit multiply and one divide per
    fix, a few fixes a day.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R18) to master, or
      point the routine at a single long-lived branch. (Sixteenth time.)
  D41 FIRST SPEND: still open from R08. B55, B58 and B59 share MULE-2.
  D94 (firmware) Adopt the blended heading estimate (F154). Default gain
      0.4 (EST) until B56 measures σ; then set the gain to the
      steady-state Kalman gain for that σ (0.84 at 0.5°, 0.63 at 1°,
      0.40 at 2°, 0.29 at 3°).
  D95 (test) Relax B56 to a per-fix σ ≤ 2.0° with the R18 hold criterion
      (worst p95 ≤ 7° in 30 days) (F159). This replaces R17 D91's σ ≤ 1°;
      D91's 1° dead band stands.
  D96 (firmware) Adopt the shove gate (F156). Default 12° (EST); set to
      about 4× the innovation standard deviation once σ is measured
      (6.6° at σ 1°, 10.3° at 2°, 14.3° at 3°).
  D97 (uplink) turn_reason gains "shove" when the turn is part of a
      re-aim that a shove started. Operator-private, like the rest of D90.
  D98 (layout, for the v.2 review) Lint and thread: no open seam at the
      top cap or the wheel bearing (Use Case 18).
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93 (D91's σ ≤ 1° is
  replaced by D95; its dead band stands).

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R19) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and
    B53 on a dev board. B55, B58 and B59 when a MULE-2 top cap exists.
  · If not:
      – The v.2 traverse planner in C on top of request_turn() and the
        R18 estimate: ToF edge fit → goal bearing → swing-hop with an
        aim. Re-run R10's traverse (p98 < 15 mm) through the loop with
        the wheel on, with and without the blend, and with a shove
        partway through.
      – The gain and gate from a measured σ: a small table in firmware
        (σ → K, gate), so D94/D96 are one setting, not two.
      – R15 §11's app-side clock path end to end (ServerClock → BLE
        write → loop), still open.
  · Use Case 19, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R18
================================================================================
