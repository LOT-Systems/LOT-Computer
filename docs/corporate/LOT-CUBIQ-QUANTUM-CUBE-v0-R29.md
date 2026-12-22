================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R29
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R29
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-22
VERSION:  0.29 — STEADY IS NOT TRUE
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R28.md (2026-11-10 … 2026-12-21)
================================================================================

R29 is the twenty-ninth development cycle of the v.0 actuated haptic
notification device: NUDGE, HOP and LEAP on a desk today, then the long
jump (v.1), horizontal swings across a table (v.2) and levitation as a
research horizon (v.3).

R28 found that on a noisy surface some walks never start, because the cube
trusts one position reading. It proposed averaging several readings while
the cube is at rest (D137). R29 builds that, measures it, and finds the
error it cannot fix.

  1. BUILT, OFF BY DEFAULT (F233). The walk driver can average up to 16
     position fixes at rest, set separately for the start and for every
     later flight. Off, it behaves exactly as R28.
  2. AVERAGING ONLY AT THE START IS NOT ENOUGH (F234). Four fixes remove
     the walks that never start (434 → 0 per 1.2 million at 7 mm). They
     do not reduce the walks that get stuck beside a neighbour.
  3. AVERAGING BEFORE EVERY FLIGHT WORKS, FOR RANDOM ERROR (F235). Four
     fixes halve it. A 10 mm surface, refused until now, passes at the
     21 mm side gap: 0 stuck in 1.2 million.
  4. IT CANNOT FIX AN ERROR THAT LASTS (F236). If the surface shifts every
     reading the same way, the average is steady and wrong. The cube then
     TOUCHES the neighbour at the 21 mm gap R25-R28 called safe: 23
     contacts in 120,000 walks when a 5 mm error lasts the whole walk. It
     needs 25 to 33 mm instead.
  5. SO R28'S TABLE CARRIES A CONDITION. It holds only if the error is
     random. The hardware test planned to fill it in (B73) must compare
     readings with a ruler, not only with each other (§06).
  6. Use Case 29 — THE LIGHT TABLE.

Everything here is simulation or reference code. No hardware exists and no
part has been bought. How much of the real sensor's error is random and how
much lasts is unknown; the splits below are inputs, not measurements.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

  Own prior work
    -R28.md in full. §02 the side-gap line, §04 walks that never start,
      §12 D137, §13 the scope this cycle follows.
    -v0.md (R01) in full, and the §07 use-case index 01-28.
    -R27.md  the B73 hardware test. -R05, -R08, -R12, -R19: cited lines
      only (sensor frame time, bench plan, walk corridor).
    firmware/cubiq/cubiq_walk.*, cubiq_nav.c, cubiq_r23_test.c;
      scripts/cubiq-r27-tail.py and -r28-tof-line.py;
      src/shared/cubiq/walk-apron.ts.
  LOT® Institute and corporate corpus
    LOT-CUBIQ-VISION.md, LOT-CUBIQ-OPERATOR.md   in full. The Operator
      document's delivery logic decides what, when and how to send. R29
      adds a case where the right decision is not to move.
    LOT_QI46_ENGINE.md   Layer 0 (the Institute white papers, piezoelectric
      and haptic language) and Step 3.3 (the cube reports haptic
      preference back into the Calibration Loop).
    CQGS-WHITE-PAPER-SNAPSHOT.md   searched for its calibration, field and
      coherence lines; not re-read in full.
  Other branches
    133 branches of this routine were listed by title. This cycle
    continues `claude/tender-turing-fq0idp` (R01 → R28), the longest chain.
    Use-case titles were collected from all of them; none is a light table.

--------------------------------------------------------------------------------
01 // WHAT CHANGED
--------------------------------------------------------------------------------

  firmware/cubiq/cubiq_walk.c, .h     cubiq_walk_look(),
                                      cubiq_walk_rest_reset(), two config
                                      fields: rest_start, rest_look
  firmware/cubiq/cubiq_r29_test.c     NEW  property and start tests
  scripts/cubiq-r29-rest-fixes.py     NEW  every number in this report
  src/shared/cubiq/walk-apron.ts      fixedAimSideForErrors()
  docs/corporate/…-v0.md, -R29.md, docs/benchmark/LOT-LEDGER.md

  Not changed: the state machine, the signal contract, the server, the app,
  and every default. Nothing in the firmware main loop calls the walk driver
  yet (deferred since R23).

--------------------------------------------------------------------------------
02 // FIXES AT REST (F233)
--------------------------------------------------------------------------------

  The cube is at rest before every flight, so it can read its position more
  than once there. The caller passes each fix to cubiq_walk_look(), which
  returns how many more it needs. At 0 the mean has gone into the position
  estimate and the walk can be planned.

    rest_start   fixes averaged before the first flight      0 or 1 = one
    rest_look    fixes averaged before every later flight    0 or 1 = one

  One rule matters for safety: fixes from two resting places are never
  mixed. A flight drops a half-finished set, and the caller drops it with
  cubiq_walk_rest_reset() if the motion sensor sees the cube being moved.

  COST. At about 66 ms per sensor frame (EST; R05 assumed 30-60 ms), four
  fixes add about 0.2 s per look, or 4-5 s to a 48 s walk of 22 looks. The
  simulation does not include this time.

--------------------------------------------------------------------------------
03 // WHAT AVERAGING FIXES (F234, F235)
--------------------------------------------------------------------------------

  WALKS THAT NEVER START, per 1.2 million starts. In brackets, the number
  predicted by 2Φ(−25·√N/σ):

    error σ    1 fix             2 fixes        4 fixes      8 fixes
    6 mm          37 (37.1)        0 (0.0)      0 (0.0)      0
    7 mm         429 (426.0)       0 (0.5)      0 (0.0)      0
    8 mm       2,118 (2,133.7)    12 (11.9)     0 (0.0)      0
    10 mm     15,018 (14,903.2)  488 (488.3)    1 (0.7)      0

  WALKS THAT GET STUCK beside the card reader. This is the R24-R28 counter:
  4 stride lengths × 3 heading errors, 1.2 million walks per row. "Rule" is
  R24's: at most 2 stuck per 100,000 in every cell, and no contact.

    error    averaging              gap     stuck   never started   rule
    7 mm     none (R28)             21 mm     38        433         fails
    7 mm     none (R28)             25 mm      1        434         passes
    7 mm     4 at the start only    21 mm     53          0         fails
    7 mm     4 at the start only    25 mm      3          0         passes
    7 mm     4 before every flight  17 mm      9          0         passes
    10 mm    4 before every flight  17 mm    102          1         fails
    10 mm    4 before every flight  21 mm      0          1         passes

  · Averaging at the start does what D137 asked and no more. 53 against 38
    is within chance (about 1.6 standard deviations), so it is neither
    better nor shown to be worse.
  · Averaging before every flight with independent errors is, by
    arithmetic, the R28 line read at σ/√N. The rows confirm it: 7 mm with
    four fixes gives 9 stuck where a true 3.5 mm gives 12; 10 mm gives 102
    where R28 measured 95 at 5 mm.
  · The 17 mm pass is not used. The equivalent 3.5 mm row fails at 17 mm
    with a worst cell of 4 against 2: the two sit on either side of the
    limit by chance. The platform keeps 21 mm there.

--------------------------------------------------------------------------------
04 // WHAT IT CANNOT FIX (F236)
--------------------------------------------------------------------------------

  A sensor reading a table edge through glass, or against a glossy border,
  may be wrong by the same amount every time. R25-R28 never modelled that:
  every fix had a fresh, independent error.

  R29 splits the error in two: a random part, new at each fix, and a lasting
  part, one offset drawn per walk. Four fixes are averaged before every
  flight, so the random part is already halved. "Random left" is what
  remains of it.

    lasting   random left   gap      walks       stuck   CONTACTS   rule
    3.5 mm    3.0 mm        17 mm      120,000     65       17      fails
    3.5 mm    3.0 mm        21 mm    1,200,000     19        9      fails
    3.5 mm    3.0 mm        25 mm    1,200,000      2        0      passes
    4.9 mm    2.5 mm        21 mm      120,000     53       24      fails
    4.9 mm    2.5 mm        25 mm    1,200,000     22       12      fails
    4.9 mm    2.5 mm        29 mm    1,200,000      1        0      passes
    5.0 mm    0             21 mm      120,000     21       23      fails
    5.0 mm    0             25 mm    1,200,000     11       14      fails
    5.0 mm    0             29 mm    1,200,000      1        0      passes
    7.0 mm    0             25 mm      120,000     92       74      fails
    7.0 mm    0             29 mm    1,200,000     55       53      fails
    7.0 mm    0             33 mm    1,200,000      0        0      passes

  (Rows of 120,000 stopped early: the first 10,000 walks of each cell had
  already broken the rule, and they are the same walks the full run starts
  with. Do not compare raw counts between the two sizes.)

  · The failure is worse in kind. With random error the cube stops short
    and touches nothing. With lasting error it walks a straight, confident
    line that is a few millimetres off, and touches the neighbour.
  · The cube cannot tell. Its own estimate looks calm: with the error
    entirely lasting it makes FEWER correcting pivots (1.1-1.2 a walk at
    10 mm strides, against 4.4 with 7 mm of random error).
  · The end point moves too: worst 98th-percentile arrival error 16 mm at
    5 mm lasting and 21 mm at 7 mm, against 9-11 mm in §03.
  · At 7 mm lasting, 441-453 walks per 1.2 million still never start. More
    averaging does not help those either.

  CORRECTION TO R25-R28. "21 mm side gap at 5 mm error" is right only when
  the error is random. If all 5 mm lasts, 21 and 25 mm both allow contacts
  and 29 mm is needed. R28 §04 also said averaging gives "half the σ": true
  of the random part only.

  LIMITS. One offset for a whole walk is the extreme case. A real surface
  may shift readings differently from place to place, which should fall
  between §03 and §04 but was not simulated. Only one counter layout and
  the fixed-aim law were tested.

--------------------------------------------------------------------------------
05 // THE LINE AT 3.5 mm, FILLED IN (F237) — AND THE PLATFORM RULE
--------------------------------------------------------------------------------

  R28 left 18-20 mm unmeasured at 3.5 mm random error (one fix):

    gap       17      18      19      20      21 mm (R28)
    stuck     12       3       1       1       0      per 1.2 million
    rule      fails   passes  passes  passes  passes

  The true minimum is 18 mm. The platform keeps 21 mm: 3 mm saved is not
  worth a tighter rule on an error nobody has measured.

  fixedAimSideForErrors(random, lasting, fixes)          walk-apron.ts
    no lasting error        R28's table, read at random / √fixes
    lasting ≤ 3.5 mm        25 mm, if the random part left is ≤ 3.0 mm
    lasting ≤ 4.9 mm        29 mm, if the random part left is ≤ 2.4 mm
    anything else           refuse the walk

  The 7 mm / 33 mm row is left out: it was measured with no random error at
  all, and no real sensor has none. Nothing in the app or server calls this
  function yet.

  STILL OPEN. fragileEndMm() (R28) allows for 10 mm of sideways drift. R29
  did not check whether that covers a lasting error. Until it is checked, a
  walk toward a fragile object needs a surface measured as in §06.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R28 §09
--------------------------------------------------------------------------------

  B73  REVISED  ToF error on hardware. As written in R27 it reports the
                scatter of 200 fixes at each position. That sees only the
                random part, and would pass exactly the surface that makes
                the cube touch things. New procedure: at each of at least
                20 positions per surface, compare the MEAN of the fixes
                with a ruler or overhead camera. Report two numbers:
                  random   scatter about each position's own mean
                  lasting  scatter of those means about the truth
                Add a sixth surface: backlit glass (Use Case 29).
  B76  REVISED  200 walk starts with 1 fix and 200 with 4, on the noisiest
                surface. 200 starts can only show a difference if refusals
                are common (about 1 in 80 at 10 mm); at 7 mm expect none in
                either arm, and report that as "not tested", not a pass.
  B78  NEW      Lasting error on purpose: shift the reported position by a
                fixed 5 mm and walk past a soft dummy at 21 and 29 mm.
                At the §04 rate (about 1 in 5,000 at 21 mm) contacts will
                be too rare to count, so measure the closest approach
                instead. PASS if the mean path shifts by 5 ± 1 mm.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r29-rest-fixes.py        RESULT: PASS (full run)
  --quick runs 10,000 walks per cell in about 95 s on 4 cores; also PASS.

  · R28 firmware against R29 with averaging off: identical counters in 4
    cells × 2,000 walks. The R23 equivalence test (200,000 states) and all
    four walk variants with an obstacle also match.
  · Properties, 200,000 cases each under gcc, clang and gcc with address
    and undefined-behaviour checks: 0 failures. Two deliberate faults (the
    start ignores its setting; a flight keeps old fixes) are both caught.
  · 300 cells of walks: 0 falls, 0 invariant failures. R28's 7 mm rows
    (38 and 1) and its 3.5 mm row (12) are reproduced exactly.
  · node src/shared/cubiq/walk-apron.ts: PASS.
  · The test harness now runs about four times faster by reusing repeated
    flights and skipping empty space in the sensor ray. Checked equal to
    the plain harness on the same 4 cells, not on every cell.
  · The R27 and R28 scripts check that the firmware has not changed since
    their own cycle. It now has, so that check will fail when they are
    rerun on this branch. Run them from their own commits.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK
--------------------------------------------------------------------------------

  v.0  HOP          No change. In-place gestures do not use position.
  v.1  LONG JUMP    A jump commits to one position estimate with no
                    correction on the way. A lasting error goes straight
                    into the landing point, so the 60 mm landing zone must
                    budget for it.
  v.2  SWINGS       Side gaps now depend on two measured numbers. Averaging
                    before every flight is worth its 4-5 s on a noisy
                    surface.
  v.3  LEVITATION   Still research, no mechanism chosen. A floating cube
                    holds position on its sensor alone, so a lasting error
                    becomes a steady offset. It will need a reference in
                    the pad.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 29 — THE LIGHT TABLE
--------------------------------------------------------------------------------

(Summary also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profile: Usership tier, 61. Prints and archives film, their own
  and other families'. Evenings go to a backlit glass table: strips of
  negatives in order, a loupe, a grease pencil, cotton gloves. The room is
  dark so the eye can judge density. A phone is a problem twice over: its
  screen ruins the eye's adaptation, and it cannot be used in gloves. They
  joined LOT® for the evening rhythm and like the Memory questions, which
  often land on the pictures in front of them. A design hypothesis, not a
  product claim: people who work in the dark want signals without light.

  WHY THIS TABLE IS DIFFERENT
    · The surface may lie. The cube finds itself by looking for table
      edges. Glass and backlight could shift those edges the same way on
      every reading. That is a hypothesis for B73, not a known fact.
    · The neighbours are loose. A strip of film weighs almost nothing. A
      touch does not break it; it slides it out of an order that took an
      hour to build.
    · Nobody would notice in time. The cube would walk smoothly and
      confidently a few millimetres off, in a dark room.

  AN EVENING
    · 19:40. Setup asks for the surface. The person picks "glass or
      backlit". It has not been measured, so the platform turns walking off
      here and says why in one line: "I can't be sure where I am on glass,
      so I'll stay on my pad."
    · 20:15. The Memory question is ready. The cube, on its pad on the
      wooden ledge beside the glass, gives one NUDGE, felt through the
      ledge by the resting forearm. No light.
    · 20:50. A break is due by the person's own rule. One HOP on the pad,
      if they have allowed movement near the glass; otherwise a second
      NUDGE. They straighten up and look away from the table.
    · 21:30. Evening close. THE SETTLE: a steady two-second pressure, and
      the table light goes off by the person's own hand.
    · Later, if measured. The person runs a surface check: the cube is set
      at marked points on a printed card and compares its readings with the
      card. If the table's lasting error is 3.5 mm or less, a lane 95 mm
      wide (45 + 2 × 25) along the back edge opens for walks. If not, the
      cube stays on its pad and nothing about the evening is worse.

  WHAT USE CASE 29 ADDS
    · A steady reading is not a true one. The cube needs an outside
      reference before it walks among loose things.
    · Refusing to move is a designed behaviour with its own words.
    · v.0 is complete here. NUDGE, HOP and SETTLE carry the whole evening.

  Consumer market: film photographers and printers, stamp and slide
  collectors, illustrators and animators at light boxes, stained-glass
  makers, and anyone with a glass desk. The last group is by far the
  largest, which makes glass a surface to measure early.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS. Merge this branch (R01 → R29) to master, or point the
       routine at one long-lived branch. Master holds only R01, so most
       scheduled runs have started again from "report 02".
  D41  FIRST SPEND, open since R08. The most useful purchase is now small:
       one multizone ToF sensor board and a ruler would answer B73, and
       decide whether the side gap is 21 mm or 29.
  D137 BUILT, OFF. Recommend: turn on four fixes before EVERY flight
       (rest_start = rest_look = 4) for v.2 walks, not at the start only.
  D138 NEW. B73 reports random and lasting error as separate numbers.
       Recommend: adopt. Without it the test can approve an unsafe surface.
  D139 NEW. Side gap from both numbers, fixedAimSideForErrors(). Recommend:
       adopt, and treat 21 mm as provisional until a surface is measured.
  D140 NEW. Unmeasured glass: no walking, pad gestures only. Recommend:
       adopt.
  Earlier open decisions are listed in R28 §12 and are unchanged.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R30) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: B73 in its new form, before anything else.
  · If not:
      – Check fragileEndMm() against lasting error and widen its drift
        allowance if needed (§05).
      – Can the cube catch a lasting error itself? Compare the position it
        reads before leaving the pad with the pad's known position, and
        subtract the difference. This may remove most of §04.
      – Connect the walk driver to the main loop.
  · Use Case 30, from a theme not yet used on any branch.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R29
================================================================================
