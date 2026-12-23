================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R30
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R30
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-23
VERSION:  0.30 — KNOW WHERE YOU START
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R29.md (2026-11-10 … 2026-12-22)
================================================================================

R30 is the thirtieth development cycle of the v.0 actuated haptic
notification device: NUDGE, HOP and LEAP on a desk today, then the long
jump (v.1), horizontal swings across a table (v.2) and levitation as a
research horizon (v.3).

R29 found an error the cube cannot see: if a surface shifts every position
reading the same way, the cube walks confidently off its line and touches
things. R30 gives the cube one place where it knows the truth: its pad.

  1. BUILT, OFF BY DEFAULT (F238). Before a walk, the cube takes 16
     readings in the pad's recess, compares them with where the pad is
     known to be, and subtracts the difference from every later reading.
  2. IT WORKS WHEN THE WHOLE TABLE SHARES THE ERROR (F239). At the 21 mm
     side gap: 0 stuck and 0 contacts in 1.2 million walks, with 5 mm or
     7 mm of lasting error. R29 needed 29 mm or more.
  3. IT DOES NOT WHEN THE ERROR CHANGES ACROSS THE TABLE (F240). Shared
     over about 500 mm the gap is 25 mm. Shared over about 250 mm it is
     29 mm, the same as without the pad.
  4. THE PAD'S PLACE MUST COME FROM A RULER (F241), good to about 1 mm. If
     the cube finds its own pad, the check always says "no error".
  5. A FAULT IN R28, FIXED (F242). Walks toward a fragile object stopped
     too late when a 7 mm error lasts. The end must be pulled back.
  6. Use Case 30 — THE TEA TABLE.

Everything here is simulation or reference code. No hardware exists and no
part has been bought. How large the real sensor's lasting error is, and how
far across a table it stays the same, are unknown; both are inputs here.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R29.md in full: §04 the lasting error, §05 the fragile end left open,
      §11 the scope this cycle follows. -v0.md (R01) in full, and the §07
      entries for Use Cases 27-29.
    -R08.md §04  the pad and its 0.5 mm recess (cited lines only).
    firmware/cubiq/cubiq_walk.*, cubiq_nav.h, the R23 and R29 harnesses;
      scripts for R24, R25, R27, R28, R29; src/shared/cubiq/walk-apron.ts.
    R02-R07 and R09-R27 were not re-read this cycle.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md in full, LOT-CUBIQ-OPERATOR.md in most part.
    LOT_QI46_ENGINE.md   the Institute corpus lines (piezoelectric, haptic)
      and Step 3.3, where the cube reports back to the Calibration Loop.
    CQGS-WHITE-PAPER-SNAPSHOT.md   the Quantum Certified Factory: listen to
      the material before acting on it. The pad check has the same order:
      read the surface first, then decide whether to move.
  Other branches
    134 branches of this routine were listed by title. This cycle continues
    `claude/tender-turing-dcuduj` (R01 → R29), the longest chain. Use-case
    titles were collected from all of them; none is a tea table.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_walk.c, .h        cubiq_walk_pad_look(); config
                                         pad_fixes (0 = off), pad_max_um
                                         (15 mm); new stop
                                         WALK_STOP_SURFACE
  firmware/cubiq/cubiq_r30_test.c        NEW  property tests
  scripts/cubiq-r30-pad-reference.py     NEW  every walk count in this
                                         report
  src/shared/cubiq/walk-apron.ts         fixedAimSideWithPad();
                                         fragileEndMm() option alongMm
  docs/corporate/…-v0.md, -R30.md, docs/benchmark/LOT-LEDGER.md

  Not changed: the state machine, the signal contract, the server, the app,
  and every default. Nothing in the firmware main loop calls the walk driver
  yet, and nothing in the app or server calls the new platform functions.

--------------------------------------------------------------------------------
02 // THE PAD CHECK (F238)
--------------------------------------------------------------------------------

  On the pad:    offset = mean of 16 readings − known place of the pad
  On the walk:   every reading − offset
  Refuse:        offset above 15 mm sideways or lengthways → do not walk

  · The estimate starts at the pad's known place, not at a reading. So with
    the pad check on, no simulated walk was lost to the "never starts"
    fault of R28.
  · It takes about 1.1 s before the first flight (16 × 66 ms, EST).
  · Refusals are the visible cost: 0.8 % of walks at 5 mm lasting error,
    7.3 % at 7 mm. The person sees a cube that stays on its pad.
  · It covers only walks that start on the pad.

--------------------------------------------------------------------------------
03 // WHEN THE WHOLE TABLE SHARES THE ERROR (F239)
--------------------------------------------------------------------------------

  The R24-R29 counter: fixed aim, 4 stride lengths × 3 heading errors, 1.2
  million walks per row, 4 readings before every flight. Random error is
  4.95 mm per reading. The pad's place is known to 1.1 mm. "Rule" is R24's:
  at most 2 stuck per 100,000 in every cell, and no contact.

    lasting   pad check   gap      stuck   contacts   refused   rule
    4.95 mm   off (R29)   25 mm      22       12           0    fails
    4.95 mm   on          17 mm       6        0       9,898    passes
    4.95 mm   on          21 mm       0        0       9,862    passes
    7.00 mm   on          21 mm       0        0      87,178    passes

  Arrival improves too: the worst 98th-percentile error falls from 16 mm to
  10 mm. The platform keeps 21 mm; the 17 mm pass is recorded, not used.

--------------------------------------------------------------------------------
04 // WHEN THE ERROR CHANGES ACROSS THE TABLE (F240)
--------------------------------------------------------------------------------

  R29 modelled one offset for the whole walk. A real surface has seams,
  reflections and uneven light, so the error at the pad may not be the
  error 400 mm away. R30 draws a smooth random error over the table. "Shared
  over" is the distance at which it is still about 60 % alike.

    shared over   gap      pad off: stuck / contacts   pad on: stuck / contacts
    1000 mm       21 mm    fails early  (46 / 26 *)          0 / 0   passes
    1000 mm       25 mm        24 / 8    fails               0 / 0   passes
    500 mm        21 mm    fails early  (35 / 27 *)          6 / 0   FAILS
    500 mm        25 mm        23 / 5    fails               0 / 0   passes
    250 mm        21 mm    fails early  (49 / 15 *)   50 / 5 *       FAILS
    250 mm        25 mm        26 / 3    fails              39 / 1   FAILS
    250 mm        29 mm         2 / 0    passes              1 / 0   passes

    * 120,000 walks: the first 10,000 of each cell already broke the rule.
      Do not compare these counts with the 1.2 million rows.

  · 500 mm at 21 mm is on the line. Its worst cell has 3 stuck against a
    limit of 2; a trial run with an almost identical error (4.95 instead of
    4.9497 mm) had 2 and passed. The platform uses 25 mm.
  · At 250 mm the check brings nothing at the gap, and it makes the arrival
    worse: 18.5 mm against 15.9 mm. The cube is correcting with an error
    from somewhere else.
  · The arithmetic agrees. Subtracting helps only while the two places are
    more than half alike, which here means closer than about 1.2 times the
    "shared over" distance.

  This can be measured without knowing any such distance: compare the error
  at the far end of a walk with the error at the pad (σ of the difference,
  "differ"). The platform rule uses that number:

    fixedAimSideWithPad()     differ ≤ 2.3 mm → 21 mm
                              differ ≤ 4.2 mm → 25 mm
                              differ ≤ 6.4 mm → 29 mm
                              anything else, or outside what was simulated
                              (random or lasting above 4.9 mm, pad place
                              above 1.1 mm, walk above 480 mm) → refuse

  LIMITS. One counter layout, one kind of smooth error field. A sharp step
  in the error, such as a glass panel meeting a wood frame, was not
  simulated and would be worse than a smooth change.

--------------------------------------------------------------------------------
05 // WHAT IT COSTS (F241)
--------------------------------------------------------------------------------

    random    lasting   pad place    gap      stuck   contacts   rule
    4.95 mm   4.95 mm   3.0 mm       21 mm      2         2      fails
    4.95 mm   4.95 mm   3.0 mm       25 mm      0         0      passes
    10 mm     0         1.1 mm       21 mm     40         0      fails
    10 mm     4.95 mm   1.1 mm       21 mm     34         1      fails
    10 mm     4.95 mm   1.1 mm       25 mm      2         0      passes

  · THE PAD'S PLACE. Any error in it becomes a new lasting error. By eye
    (3 mm) is not enough for 21 mm; with a ruler (about 1 mm) it is.
  · NOT FROM THE CUBE. If setup lets the cube read its own pad position, the
    offset is zero whatever the surface does. The check then passes every
    time and protects nothing. This is the easiest mistake to ship.
  · NOISY SURFACES. With 10 mm random error, 16 readings still leave
    2.5 mm. If there was no lasting error to remove, the check only adds
    that: 40 stuck, where R29 had 0 without it.

--------------------------------------------------------------------------------
06 // CORRECTION TO R28: STOPPING SHORT OF FRAGILE THINGS (F242)
--------------------------------------------------------------------------------

  R28's fragileEndMm() ends a walk before any place from which the cube
  could end up tapping beside a fragile object. It allows 10 mm of sideways
  drift. R29 asked whether a lasting error breaks it. It does.

    lasting   allowance                  stuck   facing it at the end
    0         10 mm sideways (R28)          0          0
    4.95 mm   10 mm sideways (R28)          0        255
    7.00 mm   10 mm sideways (R28)         48      2,475
    7.00 mm   20 mm sideways               33      1,780
    4.95 mm   10 mm + pulled back 15 mm     0          4
    7.00 mm   10 mm + pulled back 21 mm     0         13
    4.95 mm   10 mm, pad check on           0          0
                                       (1.2 million walks per row, gap 21 mm)

  "Facing it" means the walk ended with the object inside the distance the
  cube needs for its next stride. No row had a contact.

  The problem is lengthways, not sideways: the cube passes the end point
  because it believes it has not arrived. More sideways room hardly helps.
  Ending the walk three times the lasting error earlier does (new option
  alongMm). At 7 mm lasting, about 950 walks per 1.2 million still never
  start; that fault is separate, and the pad check removes it.

--------------------------------------------------------------------------------
07 // VALIDATION PLAN — DELTAS TO R29 §06
--------------------------------------------------------------------------------

  B73  EXTENDED  Same ruler test, same data, one more number:
                   differ   σ of (error at the far end of a walk − error
                            at the pad), at least 20 pad-to-end pairs
                 If differ is larger than the lasting error itself, leave
                 the pad check off on that surface.
  B79  NEW       Pad placement. 10 people place the pad and enter its
                 position with a ruler; compare with an overhead camera.
                 PASS if σ ≤ 1.1 mm per axis. If not, the pad needs a
                 printed corner gauge in the box.
  B80  NEW       Pad check on purpose. Shift the reported positions by 5 mm
                 and walk past a soft dummy, check off and on. PASS if the
                 path shifts by 5 ± 1 mm with it off and by less than
                 1.5 mm with it on. Then shift by 20 mm: the cube must
                 refuse 20 times out of 20.

--------------------------------------------------------------------------------
08 // VERIFICATION AND ROADMAP CHECK
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r30-pad-reference.py       RESULT: PASS
  Full run about 10 to 15 min on 4 cores. --quick (5,000 walks per cell)
  takes about 45 s and checks the code, not the pass rule.

  · R29 firmware against R30 with the check off: identical counters in 4
    cells × 2,000 walks. gcc and clang agree.
  · Properties, 200,000 cases each under gcc, clang and gcc with address and
    undefined-behaviour checks: 0 failures. A constant error is removed
    exactly. Two deliberate faults (the offset is never used; any offset is
    believed) are both caught.
  · 360 cells of walks: 0 falls, 0 invariant failures. R29's 25 mm row (22
    stuck, 12 contacts) is reproduced exactly.
  · node src/shared/cubiq/walk-apron.ts: PASS.
  · The R29 script checks that the firmware has not changed beyond its own
    files, so that check fails if rerun here. Run it from its own commit.

  v.0  HOP          No change. In-place gestures do not use position.
  v.1  LONG JUMP    Gains most. A jump from the pad uses one position with
                    no correction in flight, and the pad is where the cube
                    knows it best. The 60 mm landing zone still has to
                    budget for the jump itself.
  v.2  SWINGS       21 mm lanes return on surfaces that pass B73.
  v.3  LEVITATION   Still research, no mechanism chosen. R29 said a floating
                    cube needs a reference in the pad. This is a first,
                    resting version of it.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 30 — THE TEA TABLE
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 38. A translator who works at a screen
  all day and ends it with loose-leaf tea on a low glass table: a small pot,
  a row of thin cups, a kettle on a side stand. Infusions are short, 20 to
  60 seconds, and each is a little longer than the last. Hands are wet or
  holding something hot. The phone stays in another room, because the tea is
  the point at which the day stops. A design hypothesis, not a product
  claim: people who protect a ritual want its timing without a screen.

  WHY THE CUBE FITS
    · The signal is short, frequent and expected. One HOP is enough, and it
      can be felt through the table without looking up.
    · Glass is the surface R29 warned about. It is also very common.
    · The neighbours are hot. A cup touched here is a burn, not a mess.

  AN EVENING
    · Once, at setup. The person puts the pad at the corner of the table
      away from the kettle, measures two distances with a ruler and types
      them in. The platform asks for the ruler on purpose (§05).
    · 19:30. First infusion. The cube stays on its pad. At 25 seconds: one
      HOP. The tea is poured.
    · 19:34. Second infusion, 35 seconds. One HOP. No sound, no light.
    · 19:50. The Memory question is ready. The cube waits until no infusion
      is running, then gives one NUDGE. The person answers it later.
    · 20:10. The cups are back on the tray and the person says the table is
      clear. If this table has passed its surface test, the cube checks
      itself on the pad for about a second and walks 300 mm along the empty
      edge toward the notebook: an invitation to write. If the check
      disagrees by more than 15 mm, it stays and gives a NUDGE instead.
    · 20:30. Evening close: THE SETTLE, a steady two-second pressure.

  RULES THIS ADDS
    · Never walk while anything hot is on the table. The cube cannot sense
      heat, so the person's "table is clear" is required each time.
    · An infusion timer is not one of today's signals. It would need a new,
      user-started signal in the contract (D144).
    · A HOP must not disturb a full cup. Untested: add a filled thin cup
      100 mm from the pad to the first HOP trials.

  WHAT USE CASE 30 ADDS
    · A known starting point is worth more than more readings.
    · One minute with a ruler buys narrower lanes for as long as the pad
      stays where it is. If the pad is moved, the measurement is void.
    · v.0 already covers most of the evening: HOP, NUDGE and SETTLE.

  Consumer market: tea and pour-over coffee drinkers, home cooks with short
  timings, people who stretch or do breathing exercises on a count, and
  anyone with a glass table who wants a timer that is not a phone.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS. Merge this branch (R01 → R30) to master, or point the
       routine at one long-lived branch. Master holds only R01, so most
       scheduled runs have started again from "report 02".
  D41  FIRST SPEND, open since R08. One multizone ToF sensor board and a
       ruler answer B73. R27 to R30 all wait on that one measurement.
  D141 NEW. Pad check with 16 readings for v.2 walks. Recommend: adopt, but
       switch it on per surface, only after B73 shows it helps there.
  D142 NEW. The pad's place is measured by the person, never by the cube.
       Recommend: adopt as a hard rule in setup.
  D143 NEW. Pull the fragile end back by three times the lasting error, and
       by 15 mm until a surface is measured. Recommend: adopt.
  D144 NEW. A user-started timer signal (Use Case 30). Recommend: consider
       for the next contract version; not needed for v.0 hardware.
  D137-D140 and earlier open decisions are unchanged (R29 §10).

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R31) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: B73 with its three numbers, before anything else.
  · If not, stop refining the position error. Four cycles have shown what
    the answer depends on, and only a measurement can supply it. Instead:
      – Connect the walk driver to the firmware main loop (open since R23).
      – Or return to v.0 itself: one written test procedure and parts list
        for the first HOP on a bench, ready for the day D41 is approved.
  · Use Case 31, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R30
================================================================================
