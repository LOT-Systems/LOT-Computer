================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R27
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R27
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-19
VERSION:  0.27 — THE TAIL IS WHERE THE CUBE THINKS IT IS
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R26.md (2026-11-10 … 2026-12-18)
================================================================================

R27 is the twenty-seventh development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R27 takes an item from R26 §12's "if
not" list. R26 found a floor of 1-2 stuck walks per 100,000 that does not
move between 17 and 21 mm side gap (30 mm strides, σ 1°, fixed aim). A
rule that says "21 mm" while the failures ignore the gap is a rule we do
not understand yet. R27 traced those walks, named the cause, and measured
the three knobs that could act on it: the apron, the aim clip and the ToF
position-fix noise: 144 cells × 100,000 = 14.4 million walks in the
sweeps, plus the trace. Four
results.

  1. THE TAIL IS TWO WALKS, AND THEY ARE THE SAME AT EVERY GAP (F220).
     At 17, 18, 19 and 20 mm the same two walks get stuck; at 21 mm one of
     them gets through. Both end with a blocked stop and no contact. In
     both, the position estimate is 7-10 mm off the truth across the leg.
     The aim law steers to correct an error that does not exist, the cube
     ends up 9-13° off the leg and facing the card reader's front face
     73-74 mm away. That is inside the 85 mm HOP runway, so the FSM turns
     the stride into a NUDGE, which cannot turn the cube, and the walk
     stops (R23 F196, F198).
  2. NEITHER THE APRON NOR THE AIM CLIP REMOVES IT (F221, F222). Apron 185
     → 230 mm: pooled stuck 7 / 1 / 2 / 3 per 1.2 M walks, with no trend.
     D123 (185) stands. Aim clip 9.9° → 7° → 5°: pooled 7 / 5 / 4, within
     noise. But the smaller clip cuts pivots by 7-52 % and flights by
     0.4-2 %, at no measured cost to arrival (p98 ± 0.05 mm).
  3. THE TAIL IS THE POSITION ESTIMATE (F223). Halving the ToF position
     noise (5 → 2.5 mm, both EST) takes the pooled tail at 21 mm from 7
     to 0, and at 17 mm from 95 to 4, per 1.2 M walks. It also halves
     pivots at 10 mm strides and improves p98 arrival by 0.9-1.6 mm. Under
     the R24 rule, a cube with 2.5 mm ToF σ needs at most 17 mm side gap
     at every stride (17 is the narrowest gap measured).
  4. THE PLATFORM KEYS THE SIDE GAP TO THE MEASURED ToF σ (F224).
     walk-apron.ts gains CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM and
     fixedAimSideForTof(). Unreported σ keeps 21 mm. σ ≤ 2.5 mm gives
     17 mm. σ above 5 mm is refused (D134).
  5. Use Case 27 — THE LISTENING DESK: a record collector's desk where the
     object at the end of the walk is a turntable that must not be shaken
     while it plays, and where the dark surface is the likely source of a
     noisier position fix.

Everything here is analysis or reference code. No hardware exists and no
part has been bought. firmware/cubiq is unchanged since R26 (part 0 checks
it with git diff). The instrumented harness is a scratch copy made by the
script; the repository harness is untouched. Inputs marked EST are
placeholders until measured. The ToF σ in particular has been 5 mm EST
since R10, and R27 shows it is the number the side gap depends on most.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R26.md   in full. §02 the
    30 mm σ 1° floor, §04 the flight budget, §11 D132/D133, §12 R27 scope.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R25.md   §02-§05 (aim law,
    ref_um, cone line).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md   F196 blocked stop, F198
    a pivot needs the HOP runway, F199/D123 apron.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md, -R05.md   where the ToF
    position σ 5 mm comes from (R10 EST; R05: the aim law holds while
    lateral ToF noise is ≤ 5 mm).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   §07, Use Cases 01-26.
  firmware/cubiq/cubiq_r23_test.c   the harness: free_ahead(), fly(), the
    trace mode, SIG_TOF_MM, R25 knobs. cubiq_walk.c (downgrade/blocked
    rule), cubiq_nav.c (aim law, clip_mdeg 9,900).
  scripts/cubiq-r26-stride-side.py, cubiq-r24-side-clearance.py
    (reader_env() is imported: R27 geometry is R24-R26's to the digit).
  src/shared/cubiq/walk-apron.ts   R23-R26 platform check.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-4u4udw` (R01 → R26, last
  commit 2026-12-18). This run's branch started at `master` (R01 only)
  with no commits of its own, so it was reset onto that chain: it now
  holds R01 → R27 in order. The DEV-CYCLE / DEV-REPORT documents on
  `-o3ef6q` and `-5au9mp` (Cycle 02) are a separate, shorter line and are
  not continued here. Use-case titles were collected again from every
  CUBIQ document on every remote branch (about 150 distinct strings).
  None is set at a turntable, a record shelf or a listening desk.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". R27: the
                                          structure a walk needs most is
                                          knowing where the cube is.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          D134 makes HOW depend on a
                                          measured sensor property, not
                                          on a guess.
  docs/corporate/LOT_QI46_ENGINE.md       haptic preference. Pivots are
                                          taps nobody asked for; ToF
                                          quality halves them at 10 mm.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R27: it has
                                          to see it first.

PROCESS NOTE — CONTINUITY, S-2 (twenty-fifth time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so
  nothing is spent, no server or app code is changed, no default is
  flipped, and no product decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R27
--------------------------------------------------------------------------------

  F220 The R26 floor is two walks, the same at every gap: estimate error
       → turn toward the neighbour → its face inside the HOP runway.  §02
  F221 Apron 185-230 mm: no trend. D123 stands.                       §03
  F222 Aim clip 9.9 → 5°: same tail, 7-52 % fewer pivots.             §04
  F223 ToF σ 5 → 2.5 mm: tail 7 → 0 (21 mm), 95 → 4 (17 mm).          §05
  F224 Platform: CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM, fixedAimSideForTof(). §06
  F225 Use Case 27 — THE LISTENING DESK.                               §11

  FILES  CHANGED src/shared/cubiq/walk-apron.ts (+ table, + function,
         + 4 self-test checks; header line).
         NEW scripts/cubiq-r27-tail.py.
         NEW docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R27.md (this).
         docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (§07 Use Case 27).
         docs/benchmark/LOT-LEDGER.md (one line).
         firmware/cubiq: nothing.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r27-tail.py
  (gcc, clang, Python 3.11+, Node 22, git; deterministic; ~50 min on 4
  cores. `--quick` runs every part at 10 % of N in ~5 min.)

--------------------------------------------------------------------------------
02 // THE TAIL, WALK BY WALK (F220)
--------------------------------------------------------------------------------

  Part 1 runs the R26 cell (30 mm leg-2 strides, σ 1°, fixed aim, apron
  185, 100,000 walks) at gaps 17-21 with a harness copy that keeps the
  flights of every walk that does not arrive.

    gap   stuck   walks (index in the run)     how
    17    2       22650, 54556                 blocked, 0 contacts
    18    2       22649, 54555                 blocked, 0 contacts
    19    2       22649, 54555                 blocked, 0 contacts
    20    2       22649, 54555                 blocked, 0 contacts
    21    1       54554                        blocked, 0 contacts
  (The walk index shifts by one at 17 and 21 mm, a different number of
  random draws earlier in the run; the flights are identical.)

  Walk "54555", the one that stays stuck at 21 mm, last three flights
  (leg 2 heading −9.0°; + is toward the reader):

    flight  heading est / true   est y / true y    turn asked → made   flew
     9      −12.25 / −12.05      315.0 / 314.6     +5.05 → +5.05       LEAP 30
    10       −8.43 / −6.90       305.1 / 312.2     +7.77 → +7.77       LEAP 30
    11       +2.47 / +3.98       307.7 / 312.2     −13.13 → 0          NUDGE
                                                   (free ahead 73 mm)

  · At flight 10 the cube is 0.2 mm from the leg line. The estimate puts
    it 7.4 mm below the line. The aim law (fixed 40 mm aim, R25) asks for
    +8.4° off the leg to come back. It gets it.
  · Now the heading is +3.98°, 13° off the leg toward the reader. Its
    front face (x = 807.5) is 73 mm ahead of the cube's face, inside the
    HOP runway (85 mm). The FSM cannot throw a 30 mm stride (needs
    85 + 30) and cannot shorten it to fit (R21 F179: nothing fits below
    85). It NUDGEs. A NUDGE makes no turn, so the walk stops
    (R23 F196). The correcting turn (−13.1°) is never flown.

  Walk "22649" is the same story: a 9.5 mm estimate error, a +4.85° turn,
  heading 8.9° off the leg, the reader 74 mm ahead, NUDGE, stop.

  Why the side gap does not matter between 17 and 21 mm: once the cube is
  9-13° off the leg toward the reader, the R25 cone puts the reader's face
  inside the runway at any gap up to (85 + 22.5) · sin(9-13°) = 16.8-24.2
  mm, plus the cube's own drift toward it. That is why R26 saw 0 only at
  25 mm. The gap sets how big a swing is needed; the estimate error sets
  how often a swing that big happens.

  What it is not: not a contact (0 in every walk), not a fall, not an
  invariant breach (V1-V4 0), not the R20 finish (R26 §12 guessed this;
  both walks stop mid-leg, 190 mm before the goal).

--------------------------------------------------------------------------------
03 // THE APRON DOES NOT ACT ON IT (F221)
--------------------------------------------------------------------------------

  Part 2: apron 185 / 200 / 215 / 230 mm (R23_APRON_MM, reader moved
  along the leg, side gap held by reader_env()). Stuck per 100,000 at
  σ 1 / 1.5 / 2°, contacts 0 in every cell:

    fixed aim, side 21 mm
    stride   a185      a200      a215      a230
    10 mm    1 0 1     0 0 1     0 0 0     0 0 0
    15 mm    0 0 2     0 0 0     0 0 0     0 0 0
    20 mm    0 0 2     0 0 0     0 0 1     0 2 0
    30 mm    1 0 0     0 0 0     0 0 1     1 0 0
    pooled   7         1         2         3      (per 1.2 M)

    per hop, side 25 mm (the strides D133 allows)
    20 mm    0 1 2     0 2 2     0 1 2     0 2 5
    30 mm    0 0 1     0 0 0     0 0 0     0 0 0

  · Apron 185 reproduces R26 cell for cell (the script asserts it).
  · No trend with apron. Moving the reader further along the leg moves
    the place where the swing has to happen, not how often it happens.
    D123 (185 mm) stands for both laws; nothing is gained beyond it.
  · Per hop at 20 mm sits on the R24 rule's edge at every apron (1-2 at
    σ 2°, 5 at 230 mm). Under the rule's own wording ("there and every
    longer"), 230 mm fails. That is not a reason to shorten the apron. It
    is a 100,000-walk cell resolving 2 vs 5 events, which R26 §02 already
    warned about. Read per hop 20 mm as "at the limit" (as R24-R26 did).

--------------------------------------------------------------------------------
04 // THE AIM CLIP: SAME TAIL, FEWER PIVOTS (F222)
--------------------------------------------------------------------------------

  The aim law's clip (cubiq_trav_cfg.clip_mdeg, R10: 9,900, the 20 mm
  flight's turn limit) bounds how far off the leg the cube may aim.
  Smaller clip, smaller swing: the obvious fix. Part 3, fixed aim, apron
  185, side 21:

    stride  clip     stuck s1 s1.5 s2   p98 arrival   flights   pivots
    10 mm   9.9°     1 0 1              7.70 mm       38.16     2.43
            7.0°     0 0 0              7.65          38.01     2.29
            5.0°     0 0 0              7.67          37.99     2.26
    15 mm   9.9°     0 0 2              7.19          27.14     1.29
            7.0°     0 1 2              7.24          27.00     1.16
            5.0°     0 0 1              7.23          26.95     1.10
    20 mm   9.9°     0 0 2              8.00          21.85     1.07
            7.0°     0 1 1              8.01          21.71     0.93
            5.0°     0 0 0              7.96          21.65     0.87
    30 mm   9.9°     1 0 0              9.84          16.40     0.64
            7.0°     0 0 0              9.87          16.22     0.47
            5.0°     0 0 3              9.85          16.06     0.31
    pooled stuck: 9.9° 7 · 7.0° 5 · 5.0° 4 per 1.2 M; contacts 0 in all.

  · The tail is not significantly smaller (7 vs 4 events; 30 mm σ 2° even
    shows 3 at 5°). A clip limits the aim, but the walk-54555 swing was
    8.4° of aim plus 1.5° of heading estimate error plus slip. Clipping
    to 5° still leaves 8° of total swing in the worst draws.
  · Pivots fall at every stride: −7 % (10 mm), −15 % (15), −19 % (20),
    −52 % (30). A pivot is an in-place HOP: a tap on the table that moves
    the cube nowhere (R26 §04). Flights fall by 0.2-0.3 per walk; p98
    arrival does not move.
  · Recommendation (D135, open): a 5° clip for the fixed-aim profile is a
    free reduction in taps in simulation. Not adopted now: no default is
    flipped by a scheduled run, and B67 on hardware should confirm it
    together with D130.

--------------------------------------------------------------------------------
05 // THE TAIL IS THE POSITION ESTIMATE (F223)
--------------------------------------------------------------------------------

  The cube's position estimate is a blend (R19 F167, 30 %) of its read-back
  of what flew (R23 F194) and a ToF position fix with σ 5 mm (R10, EST;
  the harness SIG_TOF_MM). Part 4 runs the instrumented harness with
  σ 2.5 mm, everything else unchanged (fixed aim, apron 185):

    gap  ToF σ  stride  stuck s1 s1.5 s2   p98 est err   p98 arrival   pivots
    17   5.0    10 mm   2  3 20            6.28 mm       7.70 mm       2.43
                15 mm   4  6 20            6.48          7.18          1.29
                20 mm   1  8 16            6.91          7.99          1.07
                30 mm   2  5  8            7.96          9.85          0.64
                pooled  95 per 1.2 M
    17   2.5    10 mm   0  0  1            3.74          6.18          1.13
                15 mm   0  0  1            4.19          5.61          1.01
                20 mm   0  0  1            4.84          6.57          0.94
                30 mm   0  1  0            6.40          8.95          0.44
                pooled  4 per 1.2 M
    21   5.0    pooled  7 per 1.2 M (= R26, = §03 a185)
    21   2.5    pooled  0 per 1.2 M
    (σ 1.5 columns for the estimate, arrival and pivots; contacts 0 in all.)

  · The 17 mm / 5.0 rows reproduce R26 §02 exactly (2 3 20 / 4 6 20 /
    1 8 16 / 2 5 8). The script asserts that the explicit 5.0 equals the
    default.
  · Halving the fix noise divides the 17 mm tail by 24 and removes the
    21 mm tail. Every 17 mm cell at 2.5 mm meets the R24 rule (≤ 2, 0
    contacts, and 21 mm is 0). So with a 2.5 mm fix the fixed-aim side gap
    is ≤ 17 mm at every stride; R27 did not measure below 17.
  · It is also the cheapest pivot reduction found so far: −54 % at 10 mm
    strides (2.43 → 1.13), more than any aim-law or clip change. The
    weave R25 attributed to the aim law is partly the aim law chasing
    position noise.
  · A wider side gap pays for a noisy position fix, at 4 mm a side.
    That is the trade the platform should make explicitly (§06), and the
    number to measure first on hardware (B73).

  CAUTION. Both 5 and 2.5 mm are EST. The 5 mm figure came from R10 as a
  placeholder for a multizone ToF table-edge fit and has never been
  measured. If the real σ is above 5 mm, the 21 mm rule is optimistic;
  R27 gives the platform no number for that case and refuses it (D134).

--------------------------------------------------------------------------------
06 // THE PLATFORM (F224)
--------------------------------------------------------------------------------

  src/shared/cubiq/walk-apron.ts gains:
    CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM
        [{ tofSigmaMm: 2.5, sideMm: 17 }, { tofSigmaMm: 5, sideMm: 21 }]
    fixedAimSideForTof(tofSigmaMm?): number | null
        unreported σ → 21 (the R25 profile, unchanged); σ ≤ 2.5 → 17;
        σ ≤ 5 → 21; σ > 5, NaN or negative → null (not measured = not
        allowed).
  Self-test additions (PASS): unreported keeps 21; measured rows; above
  5 mm and NaN refused; the table never widens the R25 profile.
  checkWalk() and sideGapForStride() are unchanged. Nothing in src/client
  or src/server imports the module.

  What it means for the platform today: nothing changes until the cube
  reports a measured ToF σ (that needs B73 and a status field, D131's
  neighbour). With σ ≤ 2.5 mm reported, an 87 mm lane (R26's calligraphy
  desk, 45 + 2·21) becomes a 79 mm lane (45 + 2·17).

--------------------------------------------------------------------------------
07 // WHAT DID NOT CHANGE
--------------------------------------------------------------------------------

  · firmware/cubiq. Not a byte (part 0: git diff vs R26 262cc41 empty).
  · The harness in the repository. Part 0 builds an instrumented copy in a
    temp directory (stuck-walk dump, R27_CLIP_MDEG, R27_TOF_MM) and checks
    it gives the same counters as the original on two cells, with gcc and
    clang, with the clip set explicitly to its default.
  · Defaults: ref_um 0, clip 9,900, apron 185, side 25 / 21. No test, gate
    or threshold moved.
  · The contract and the server. No field, no endpoint.
  · cubiq_loop wiring of cubiq_walk (R23 §12): deferred a fourth time. The
    tail had to be understood first, because the loop is where a blocked
    stop becomes a message to the platform; it is now known to be an
    estimate tail, ~6 per million walks at 21 mm, always a clean stop.

--------------------------------------------------------------------------------
08 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r27-tail.py
  0. BUILD+SAME  firmware/cubiq unchanged since R26; original and
                 instrumented harness, gcc and clang -std=c99 -Wall
                 -Wextra -Wpedantic -Werror; instrumented = original on
                 (30 mm, 21, σ 1, fixed aim) and (20 mm, 25, σ 1.5, per
                 hop). PASS.
  1. TRACE       5 cells; every stuck walk blocked with 0 contacts and
                 facing < 115 mm (HOP runway + stride); the tail present
                 at every gap 17-21. PASS.
  2. APRON       4 aprons × (12 fixed-aim + 6 per-hop cells) × 100,000;
                 apron 185 reproduces R26. PASS.
  3. CLIP        2 new clips × 12 cells × 100,000. Invariants and falls 0
                 in all part 2-3 cells. PASS.
  4. TOF         2 σ × 2 gaps × 12 cells × 100,000; 5.0 explicit = default;
                 2.5 pooled < 5.0 pooled at 17 mm. PASS.
  5. PLATFORM    walk-apron.ts self-test (R24-R27 checks). PASS.
  RESULT: PASS (full run 2026-12-19; --quick also PASS).

  NOTES ON THE FIRST RUNS
    · The first trace printed only the last flight. It showed a NUDGE at
      73 mm and nothing about why the cube was facing the reader. The
      heading estimate at launch (`hest`) was added to the dump; that is
      what showed the turn was asked for, not slipped into.
    · The first draft of §04 expected the clip to be the fix (the swing
      looked like aim). The sweep said no. The clip result is kept as
      found, with the pivot gain it does have.
    · --quick (10,000 walks) shows 0 stuck in nearly every cell. Only the
      full run resolves this tail; quick is a smoke test.

--------------------------------------------------------------------------------
09 // VALIDATION PLAN — DELTAS TO R26 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r27-tail.py --quick`
                and `node src/shared/cubiq/walk-apron.ts`.
  B73  NEW      ToF position σ on hardware (MULE-2, the multizone ToF and
                the table-edge fit as R10): cube at rest at 5 positions on
                4 surfaces (oak, grey felt, black lacquer, dark walnut),
                200 fixes each; report lateral and along-track σ and the
                worst 1-in-1,000 error. Decides D134's row for each
                surface. The first measurement R27 asks for, before B67.
  B74  NEW      Estimate-error trigger on hardware: 50 fixed-aim walks
                past a box at 21 mm on the noisiest B73 surface; log every
                launch where the estimate and the overhead-camera truth
                differ by > 7 mm, and every blocked stop. PASS if every
                blocked stop follows such a launch (confirms F220).
  B75  NEW      Listening desk (Use Case 27): fixed aim, 20 mm strides,
                stylus-on-record accelerometer on the turntable plinth,
                50 walks ending 120 mm from the plinth: 0 contacts, no
                plinth event above the turntable's skip threshold (EST,
                measured first with a hand tap).
  B67  REVISED  Add the 5° clip (D135) as a third arm: log pivots/walk.
  All on MULE-2 with B55 and B58-B72. No new custom part.

--------------------------------------------------------------------------------
10 // ROADMAP CHECK — DOES R27 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral: no firmware change.
  v.1 LONG JUMP   Helpful. A JUMP's 251 mm runway is checked against the
                  same free-ahead and lands on the same estimate. A 7 mm
                  estimate error at JUMP length is a landing 7 mm off: the
                  ToF σ belongs in the v.1 landing budget (R11) too.
  v.2 SWINGS      Directly. The side gap of every lane depends on the ToF
                  σ more than on stride or aim law. Lanes get 8 mm
                  narrower if the fix is 2.5 mm.
  v.3 LEVITATION  Supports. A levitating cube has no read-back of a
                  landing; it lives on its position fix. R27 is the first
                  number on how much that fix matters.
  PLATFORM        D134 new (side gap by measured ToF σ).

--------------------------------------------------------------------------------
11 // CONSUMER USE CASE 27 — THE LISTENING DESK
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 52. A record collector and part-time
  mastering engineer who works from a home studio: a 1.6 m dark walnut
  desk, a turntable on its own isolation plinth at the right end,
  monitors on stands, a shelf of sleeves behind. Evening listening is the
  ritual: one side of one album, start to finish, no phone. A stylus in
  the groove skips if the desk is knocked, and a skip in the middle of a
  first listen is the thing this person most wants to avoid. Joined LOT®
  for the evening reflection and the "one thing well" practice; answers
  Memory questions about music ("what did you hear today that you had
  not noticed before?"). A v.2 cube lives on a pad at the left end of the
  desk, behind the keyboard.
  A design hypothesis, not a product claim: someone who has made a room
  for one kind of attention wants signals that respect it and arrive by
  the hand, not across the desk while the record plays.

  WHY THIS DESK IS DIFFERENT
    · The way from the pad to the near-right corner (where the person
      sits while listening) runs along the front of the desk and ends
      beside the turntable plinth. The plinth is the neighbour at the end
      of the walk, the same geometry as the R23-R27 counter's card reader
      (an object beside the last leg).
    · R27's tail is exactly this case: an estimate error late in the walk
      turns the cube toward the neighbour, and the walk stops in front of
      it. On a counter that is a cube stopping 190 mm short. Here it is a
      cube stopping and NUDGEing near a playing turntable. It never
      touches (0 contacts in every R27 walk), but the NUDGE is a vibration
      on the same desk. The desk is "no thump" while a record plays
      (R23 D125), so a stopped walk ends with a NUDGE where it stopped,
      not a pivot.
    · The desk is dark walnut. A multizone ToF fix on a dark, low-
      reflectance surface is expected to be noisier (EST: weaker return;
      not measured, B73 measures exactly this). R27 says that is the
      number that matters: at 5 mm the lane beside the plinth needs 21 mm
      a side and leaves ~6 stopped walks per million; at 2.5 mm, 17 mm a
      side and none in 1.2 M. Above 5 mm the platform has no measured rule
      and refuses the walk (D134).
    · So the platform's choice depends on the surface: on this desk, until
      B73 says otherwise, the cube walks only between sides, never during
      one, and ends its walk 120 mm short of the plinth (outside the
      cone), where a stopped walk is harmless.

  AN EVENING
    · 19:30. The day's last Memory question is ready. Nothing is playing.
      The cube walks the front edge on 20 mm strides, fixed aim, and
      NUDGEs by the right hand, 120 mm from the plinth.
    · 19:40. Side A begins. The app knows it from the "listening" focus
      mode the person set; the desk is "no thump", walks are held.
    · 19:58. A message from the person's daughter arrives, marked
      important by the person's own rule. The cube does not walk. It
      NUDGEs once, at very low intensity, where it already is, beside the
      hand (no movement toward the turntable while the stylus is down).
    · 20:01. Side A ends; the tonearm lifts. The app infers the pause from
      the focus timer. The cube walks home to its pad (the walk away from
      the plinth starts with the plinth behind it: no neighbour ahead).
    · 21:30. Evening reflection, by the pad.

  What Use Case 27 proves that 01-26 did not:
    · The rule for a lane depends on the surface the cube is walking on,
      through its sensor, not only on the objects beside it.
    · A walk's failure mode has a place: where an estimate error meets a
      neighbour. The platform should end walks short of fragile
      neighbours, outside the cone, instead of beside them.
    · "Measure the sensor first" is a consumer requirement, not only an
      engineering one: it decides how close to a turntable the cube may
      walk.

  Consumer market: people who build rooms for one kind of attention —
  record collectors and home listeners, mastering and mixing engineers,
  piano and string players with practice rooms, people who meditate at a
  low table, readers with a reading chair and a side table. The design
  duties this segment adds:
    · a "listening" focus mode: no walks while the record plays, NUDGE in
      place only for messages the person marked important;
    · walk endpoints placed outside the R25 cone of fragile neighbours,
      not beside them;
    · per-surface ToF calibration at setup (B73 as a factory and an
      in-home step), so the platform's lanes come from a measured σ.
  No layout change in R27.

--------------------------------------------------------------------------------
12 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R27) to master,
       or point the routine at a single long-lived branch. (Twenty-fifth
       time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B75 share MULE-2.
       R27 adds a reason to spend: B73 (ToF σ) is the one measurement that
       moves the side gap the most, and it needs only MULE-2's ToF board.
  D134 NEW (platform, v.2) Side gap by measured ToF position σ (F223):
       21 mm while unreported or ≤ 5 mm, 17 mm at ≤ 2.5 mm, refuse above
       5 mm. Recommend: adopt the table now (it changes nothing until a
       cube reports σ), and add a ToF σ field to cube status alongside
       D131's aim profile.
  D135 NEW (firmware profile, open) Aim clip 5° in the fixed-aim profile
       (F222): pivots −7 to −52 %, same tail, same arrival. Recommend:
       test on hardware as a B67 arm; do not flip now.
  D123 CONFIRMED (apron 185) for both laws (F221).
  D130 (R25) unchanged: adopt after B67 on hardware.
  D131 (R25) unchanged: the cube reports its aim profile in status.
  D133 (R26) unchanged: no 10-15 mm strides under per hop.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121;
  R23 D122, D124, D125; R24 D126-D128; R25 D130, D131; R26 D133.

--------------------------------------------------------------------------------
13 // NEXT CYCLE (R28) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10; B73 (ToF σ on
    four surfaces) first on MULE-2, then B67.
  · If not:
      – Wire cubiq_walk into cubiq_loop (R23 §12, deferred four times),
        with checkWalk(), sideGapForStride() and fixedAimSideForTof() as
        the precondition and a blocked stop reported in the outbox.
      – ToF σ sweep beyond two points (2.5 / 3.5 / 5 / 7 mm): where the
        21 mm rule breaks, so the platform can refuse above a measured
        line instead of a guessed one.
      – A "stop outside the cone" rule for walk endpoints near neighbours
        marked fragile (Use Case 27): geometry in walk-apron.ts.
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 28, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R27
================================================================================
