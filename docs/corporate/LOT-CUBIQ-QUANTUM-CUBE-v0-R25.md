================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R25
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R25
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-17
VERSION:  0.25 — THE WEAVE IS THE AIM LAW
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R24.md (2026-11-10 … 2026-12-16)
================================================================================

R25 is the twenty-fifth development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R25 follows R24 §12's "if not" list.
R24 found that what stands BESIDE a walk sets its clearance, because on
20 mm strides the cube's heading weaves (sd 3.9°) and a swing toward the
side points the ToF at the obstacle inside the 85 mm HOP runway. R24
left the cause as a hypothesis (D129): the cross-track aim law was tuned
per hop, so half the stride asks for twice the heading. R25 tested it.
The hypothesis holds. Five results, one of them a cost.

  1. THE CAUSE (F209). The R05 aim law is aim = atan(gain · y / L), with
     L = this hop's length. A cross-track error y read through 5 mm ToF
     noise becomes a heading command that grows as the stride shrinks.
     Heading sd on leg 2 (σ 1.5°): 10 mm 4.14°, 15 mm 4.32°, 20 mm
     3.91°, 30 mm 3.13°, 40 mm 2.74°. Surface σ 1° → 2° moves the 20 mm
     figure by 0.13°. The weave is the steering, not the table.
  2. THE FIX (F210). One new field, cubiq_trav_cfg.ref_um: the length
     the aim law divides by. 0 (default) = this hop, as R05-R24. 40,000
     (= the LEAP stride) = steer per 40 mm travelled, whatever the
     stride. With it every stride weaves like a 40 mm stride: 2.62-2.69°
     from 10 to 30 mm (−32 % at 20 mm), cross-track sd +0.07 mm.
  3. WHAT IT BUYS (F211). On the R24 side-gap sweep (100,000 walks per
     cell) stuck walks fall 12× or more at 14-20 mm (17 mm: 273-474 →
     1-16; 20 mm: 30-87 → 0-4);
     the minimum side gap falls from 25 mm to 21 mm (D130); pivots per
     walk fall 2.73 → 1.07, flights 23.5 → 21.9. On 10 mm strides,
     pivots on one leg fall 17.6 → 2.2. On the R23 default counter
     (apron 97.5, gap 11.08), stuck walks fall 6.8-8.0 % → 0.9-1.4 %.
  4. WHAT IT COSTS (F212). A slower steer lets the cube drift a little
     further across: below 17 mm, contacts rise (11.08 mm: 1 → 13 per
     100,000 at σ 1.5; 8 mm: 388 → 854). From 17 mm up, contacts are 0
     under both laws in every cell. p98 arrival +0.3 mm (7.72 → 8.00).
     A longer length (50-80 mm) trades further: fewer stops, more
     contacts. 40 mm is the knee, and it is the length the R19-R24
     tuning was already done at.
  5. Use Case 25 — THE BONSAI BENCH: a grower's bench where the only
     lane to the far end is 88 mm between two rows of pots — refused
     under R24's 25 mm side gap, open under R25's 21 mm.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. Firmware: cubiq_nav.{c,h} gain one field and
one line; with the field at 0 every output of the R23/R24 harness is
byte-identical to the R24 tree (part 0, built side by side). The
default stays 0: switching it on is a decision (D130), not a side effect
of this cycle. Inputs marked EST are placeholders until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R24.md   read in full. §03 (the
    weave table, the cone g = (85 + 22.5) · sin Δ, the untested
    hypothesis), §11 D126-D129, §12 R25 scope.
  firmware/cubiq/cubiq_nav.{c,h}   aim_from(): atan2(−y · gain, hop_um),
    hop_um set per stride by cubiq_stride_plan() (cc.hop_um = len). This
    is where the stride enters the heading command.
  firmware/cubiq/cubiq_stride.c, cubiq_walk.c   how the leg frame and
    the stride length reach the planner; the R20 F172 finish (last two
    strides re-spaced), which is why a 40 mm leg is not bit-identical
    under the two laws (§02).
  firmware/cubiq/cubiq_r23_test.c   the counter world, trace mode, the
    R23 knobs; scripts/cubiq-r24-side-clearance.py reader_env(), reused
    as an import so the R25 geometry is R24's to the digit.
  src/shared/cubiq/walk-apron.ts   CUBIQ_WALK_LIMITS (side 25, D126).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   §07 Use Cases 01-24.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-eeksqc` (R01 → R24, last
  commit 2026-12-16). This run started from `master` (R01 only) and
  merged it, so this branch holds R01 → R25 in order. The separate
  "Cycle 02" lineage (LOT-CUBIQ-DEV-CYCLE-02, DEV-REPORT-20261213, and
  others restarting from R01) is not merged here. Use case titles were
  collected again from every CUBIQ document on every remote branch
  (about 130 distinct). None is set at a plant or bonsai bench, and none
  is about a lane that is too narrow to be offered at all.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R25: how much space
                                          a walk needs is a property of
                                          how it steers.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          The fixed-aim profile changes
                                          HOW (more lanes are allowed);
                                          WHAT and WHEN are untouched.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync and haptic
                                          preference. A pivot is a HOP
                                          in place: a sound the person
                                          did not ask for. R25 counts
                                          pivots per walk as a cost.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R25: and it
                                          should not over-react to its
                                          own noisy reading of it.

PROCESS NOTE — CONTINUITY, S-2 (twenty-third time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so
  nothing is spent, no server or app code is changed, no default is
  flipped, and no product decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R25
--------------------------------------------------------------------------------

  F209 The weave is the aim law: heading sd vs stride, σ-independent.   §02
  F210 cubiq_trav_cfg.ref_um: a fixed aim length (default 0 = R24).     §02
  F211 Fixed 40 mm aim: side gap 25 → 21 mm, stops ÷12+, pivots ÷2.5.  §03
  F212 The cost: contacts below 17 mm, +0.3 mm p98; the ref sweep.      §04
  F213 Platform: coneSideGapMm() and the fixed-aim limits profile.      §05
  F214 Use Case 25 — THE BONSAI BENCH.                                  §10

  FILES  CHANGED firmware/cubiq/cubiq_nav.h (+3 lines: ref_um),
         firmware/cubiq/cubiq_nav.c (default 0, aim_from divisor, config
         check ref_um ≥ 0), firmware/cubiq/cubiq_r23_test.c (+8 lines:
         R25_REF_UM and R25_LEG2_UM knobs, read only when set),
         src/shared/cubiq/walk-apron.ts (coneSideGapMm,
         CUBIQ_WALK_LIMITS_FIXED_AIM, self-test lines).
         NEW scripts/cubiq-r25-weave.py.
         Nothing in src/client or src/server imports the platform module.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r25-weave.py
  (gcc, clang, Python 3.11+, Node 22, git; deterministic; ~20 min on 4
  cores. `--quick` runs every part at 10 % of N in ~1.5 min.)

--------------------------------------------------------------------------------
02 // THE CAUSE AND THE FIX (F209, F210)
--------------------------------------------------------------------------------

  THE LAW
    R05 set the cross-track aim: steer back to y = 0 in about 1/gain
    hops, aim = atan2(−gain · y_pred, hop), gain 0.8, clipped to the
    flight's turn limit. R19 made it look ahead one hop (F162), R20 made
    the hop a stride (cc.hop_um = stride), R23 rotated it into each leg.
    None of them touched the divisor. So the heading the cube is told to
    take for a given cross-track reading is
        20 mm stride: atan(0.8 · y / 20)  ≈ 2.29° per mm of y
        40 mm stride: atan(0.8 · y / 40)  ≈ 1.15° per mm of y
    The position fix is a 5 mm ToF look (EST, R05), blended (R19 F167).
    Whatever part of that noise survives the blend is multiplied by
    twice as much heading on a 20 mm stride. That is the weave.

  THE TEST (part 1: leg 2 of the R23 counter, reader 30 mm away so it
  never interferes; 3,000 traced walks per row; landings 660 < x < 870)

    stride  aim law    σ    heading sd  cross-track  walk-max swing      leg-2    leg-2   cone gap
                                        sd           p99   p99.9  max    flights  pivots  (85+22.5)·sinΔ
    10 mm   per hop    1.5  4.14°       1.92 mm      9.47  10.64  11.86  48.1     17.64   19.8 mm
    10 mm   per 40 mm  1.5  2.69°       2.01 mm      7.98   8.78   8.84  32.9      2.24   16.4 mm
    15 mm   per hop    1.5  4.32°       2.11 mm     10.84  11.84  12.42  28.5      7.73   22.1 mm
    15 mm   per 40 mm  1.5  2.67°       2.21 mm      8.39  10.12  10.52  21.9      1.10   18.9 mm
    20 mm   per hop    1.5  3.91°       2.37 mm     11.38  12.88  13.55  18.3      2.55   24.0 mm
    20 mm   per 40 mm  1.5  2.63°       2.44 mm      7.95   9.93  11.08  16.6      0.88   18.5 mm
    30 mm   per hop    1.5  3.13°       2.81 mm      9.14  11.15  12.30  11.5      0.76   20.8 mm
    30 mm   per 40 mm  1.5  2.62°       2.87 mm      7.39   9.23  10.91  11.2      0.45   17.2 mm
    40 mm   per hop    1.5  2.74°       3.27 mm      7.68   8.96  10.14   8.3      0.20   16.7 mm
    40 mm   per 40 mm  1.5  2.71°       3.29 mm      7.51   8.71  10.13   8.2      0.14   16.3 mm
    20 mm   per hop    1.0  3.84°       2.25 mm     11.09  12.65  13.46  18.3      2.58   23.5 mm
    20 mm   per 40 mm  1.0  2.52°       2.23 mm      7.74   9.74  10.43  16.6      0.88   18.2 mm
    20 mm   per hop    2.0  3.97°       2.51 mm     11.48  13.49  13.76  18.3      2.54   25.1 mm
    20 mm   per 40 mm  2.0  2.74°       2.67 mm      8.30  10.34  11.45  16.6      0.88   19.3 mm

  What it shows:
    · Per hop, the weave grows as the stride shrinks (2.74° → 3.91° →
      4.32°). 10 mm is slightly below 15 mm because at 10 mm the cube
      spends a third of its flights pivoting (17.6 pivots in ~48
      flights): a pivot is a HOP in place that turns toward the aim from
      where the cube is, which damps the swing at a cost in sound.
    · Per 40 mm, the weave is flat: 2.62-2.71° from 10 to 40 mm. That is
      the R24 hypothesis, confirmed: the stride entered the heading
      command through the divisor and nowhere else that matters.
    · σ is a bystander under both laws (±0.13-0.22° from σ 1° to 2°).
    · Cross-track sd is set by the stride (shorter strides, more looks
      per mm), barely by the law (+0.07-0.10 mm per 40 mm).
    · R24's numbers reproduce: 20 mm per hop, σ 1/1.5/2: heading sd 3.84
      / 3.91 / 3.97°, p99.9 12.65 / 12.88 / 13.49° (R24: 3.84 / 3.91 /
      3.97°, 12.7 / 12.9 / 13.5°).
    · At 40 mm the two laws differ only on the last two strides, which
      R20 F172 re-spaces shorter (2.71° vs 2.74°; checked within 3 %).

  THE FIELD (F210)
    cubiq_trav_cfg gains one field:
      int32_t ref_um;  /* 0 = this hop's length (R05-R24);
                          > 0 = a fixed length: steer per mm travelled */
    aim_from() divides by ref_um when it is > 0. cubiq_trav_default()
    sets 0. ref_um < 0 is a configuration error (TRAV_STOP_CONFIG), like
    every other out-of-range field. Nothing else in firmware/cubiq
    changed. The 40 mm value is a recommendation (D130), not a default.

  BYTE-IDENTITY (part 0)
    The R24 tree (fff53fd6f) is extracted with git show and built beside
    the R25 tree. Five harness runs (counter at σ 1/1.5/2, book on/off,
    variants 0/2/3, and the equiv fuzz), each with the knobs unset and
    with R25_REF_UM=0: 10 / 10 byte-identical. gcc = clang with ref 40.

--------------------------------------------------------------------------------
03 // WHAT IT BUYS (F211)
--------------------------------------------------------------------------------

  THE R24 SWEEP, BOTH LAWS (part 2: apron 185, R23 variant, 100,000 walks
  per cell; stuck = blocked stop or timeout)

    side gap | stuck per 100,000                          | contacts, max over σ
       mm    | per hop σ1.0  σ1.5  σ2.0 | per 40 mm σ1.0 σ1.5 σ2.0 | per hop / per 40 mm
      8.00   |   16,886 17,697 18,800   |   3,453  4,476  5,624     |   451 / 1,178
     11.08   |    5,317  5,749  6,446   |     407    674    967     |     9 /    34
     14.00   |    1,413  1,670  1,920   |      45     77    155     |     1 /     1
     17.00   |      273    359    474   |       1      8     16     |     0 /     0
     20.00   |       30     61     87   |       0      1      4     |     0 /     0
     21.00   |       10     33     36   |       0      0      2     |     0 /     0
     25.00   |        0      1      2   |       0      0      0     |     0 /     0
    (Invariants V1-V4 0 and falls 0 in every cell. At 25 mm, σ 1.5:
    p98 arrival 7.72 → 8.00 mm, pivots per walk 2.73 → 1.07, flights
    per walk 23.52 → 21.85.)

  The minimum side gap. R24's rule: the smallest gap with ≤ 2 stuck per
  100,000 and 0 contacts, at that gap and every wider one, at every σ.
    per hop    25 mm   (reproduces R24 D126)
    per 40 mm  21 mm   (D130)
  The cone line agrees: (85 + 22.5) · sin(10.34°) = 19.3 mm at the σ 2°
  p99.9 swing, against 25.1 mm per hop. As in R24, the line is a little
  optimistic for the fixed aim at σ 2° (20 mm leaves 4 stops), because
  the per-40 mm walk-max tail is longer than its p99.9 (max 11.45°).
  The measured 21 mm stands; the line is the guide for other runways.

  THE R23 DEFAULT COUNTER (part 4: apron 97.5, gap 11.08 — the geometry
  that fails both D123 and D126, so a platform would not send it)
                     stuck / 100,000   thumps/walk   pivots   contacts   p98
    σ 1.0 per hop        6,837            0.067        2.62        6     7.69
    σ 1.0 per 40 mm        902            0.009        1.06       11     7.85
    σ 2.0 per hop        7,987            0.079        2.60       16     7.83
    σ 2.0 per 40 mm      1,449            0.014        1.06       51     8.14
  With the book across leg 1 (UC22): every walk is blocked under both
  laws (100,000 / 100,000), as designed; 0.56 thumps per walk either
  way. The aim law does not change what a real blockage does.

  Pivots are the quiet win. A pivot is an in-place HOP: a sound and a
  tap on the table that moves the cube nowhere. Per hop, a 20 mm leg
  pivots 2.55 times; per 40 mm, 0.88. On 10 mm strides (the shortest
  the platform would use beside something fragile) 17.6 → 2.2.

--------------------------------------------------------------------------------
04 // WHAT IT COSTS (F212)
--------------------------------------------------------------------------------

  Steering per 40 mm instead of per hop halves the correction rate on a
  20 mm stride: the cube takes two strides to do what it did in one. It
  drifts a little further before it comes back, and a narrow gap sees
  that drift as contacts.

  THE LENGTH SWEEP (part 3: σ 1.5, 100,000 walks per cell)
    ref      gap 8 mm          gap 11.08 mm       gap 17 mm   pivots   p98
             stuck  contacts   stuck  contacts    stuck       /walk    mm
    hop      17,697    388     5,749      1         359       2.73     7.72
    30 mm     8,150    656     1,764     14          32       1.62     7.91
    40 mm     4,476    854       674     13           8       1.07     7.99
    50 mm     3,088  1,132       376     26           2       0.89     7.99
    60 mm     2,365  1,327       213     30           1       0.81     8.03
    80 mm     1,884  2,009       174     62           0       0.72     8.11

  Reading it:
    · Every longer length trades stops for contacts at narrow gaps.
      Contacts at 8 mm grow 5× from hop to 80 mm; at 11.08 mm, 1 → 62.
    · At 17 mm and wider there are no contacts under any length in the
      part-2 cells; the trade only exists where the platform would not
      send a walk (D126 / D130 refuse anything under 21 mm).
    · 40 mm is the knee: at 11.08 mm it takes 91 % of the stop
      reduction that 80 mm does (5,749 → 674 against → 174: 5,075 of
      5,575) for a fifth of the extra contacts (12 of 61), and it is the
      stride the R19-R24 gains, gates and finish were tuned on. A longer
      length would need those re-checked.
    · p98 arrival worsens by 0.2-0.4 mm. Well inside the 15 mm band and
      the R20 finish.

  So the fix is not free and is not a default. It is a profile: firmware
  that steers per 40 mm, and a platform that knows it and allows a
  21 mm side gap instead of 25 (D130).

--------------------------------------------------------------------------------
05 // THE PLATFORM (F213)
--------------------------------------------------------------------------------

  src/shared/cubiq/walk-apron.ts gains:
    coneSideGapMm(runwayMm, weaveDeg, halfMm = 22.5)
        the R24 cone line as a function: (runway + half) · sin(weave).
    CUBIQ_WALK_LIMITS_FIXED_AIM = { ...CUBIQ_WALK_LIMITS, sideMm: 21 }
        the D130 profile. Used only when the cube says it steers per
        40 mm; otherwise CUBIQ_WALK_LIMITS (side 25) as in R24.
  Self-test additions: the counter at 21 mm passes the fixed-aim
  profile, at 20 mm fails it, and at 21 mm still fails the R24 profile;
  coneSideGapMm(85, 13.5) = 25.1 mm (R24), (85, 10.34) = 19.3 mm.

  How the platform learns the profile is open (D131): the cube would
  report it in its status (a contract field — not added this cycle, as
  R24 kept the contract unchanged), or the app pins it by firmware
  version. Until then the platform must assume per hop: 25 mm.

--------------------------------------------------------------------------------
06 // WHAT DID NOT CHANGE
--------------------------------------------------------------------------------

  · Default behaviour. ref_um = 0 everywhere; every R24 output is
    reproduced byte for byte. No test, gate or threshold moved.
  · The contract and the server. No field, no endpoint.
  · cubiq_loop. R23 §12's "wire cubiq_walk into cubiq_loop" is deferred
    again: the weave changes the side-gap precondition the loop's walk
    request is checked against, and that is now settled per profile.
  · D123 (apron 185 mm). Not re-measured this cycle; the ≥ 30° bend
    harness (R24 §04) needs a waypoint knob and is R26.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r25-weave.py
  0. BUILD+SAME  gcc and clang -std=c99 -Wall -Wextra -Wpedantic -Werror.
                 R24 tree built alongside; 10/10 byte-identical with the
                 knobs unset or 0. firmware/cubiq diff vs R24: nav.{c,h}
                 and the harness only. gcc = clang with ref 40. PASS.
  1. WEAVE       14 rows × 3,000 traced walks. Ref 40 cuts the 20 mm
                 heading sd by > 20 % and lowers p99.9 at every σ; every
                 stride under ref 40 weaves ≤ 40 mm strides + 5 %. PASS.
  2. SIDE        7 gaps × 3 σ × 2 laws × 100,000. Invariants and falls 0;
                 minimum gap per hop 25 (= R24), per 40 mm 21; per 40 mm
                 never more stuck in any cell; 0 contacts at ≥ 17 mm in
                 every cell. PASS.
  3. REF SWEEP   6 lengths × 3 gaps × 100,000: the stop/contact trade is
                 monotone at 8 mm; at 11.08 mm ref 40 adds contacts (the
                 cost, asserted so that it cannot be hidden); at 17 mm
                 ≥ 10× fewer stuck. PASS.
  4. OTHER       R23 default counter σ 1/2 × book 0/1 × 2 laws × 100,000:
                 clear counter improves; book blocks every walk under
                 both. PASS.
  5. PLATFORM    walk-apron.ts self-test (R24 checks + R25 profile). PASS.
  RESULT: PASS.

  NOTES ON THE FIRST RUNS
    · The quick exploration (400 walks) put the per-40 mm p99.9 swing at
      8.7° and suggested a 17-20 mm side gap; the first platform profile
      said 20. The 3,000-walk weave (9.9-10.3°) and the 100,000-walk
      sweep (20 mm leaves 4 stops at σ 2°) moved it to 21. The 21 mm row
      was added to the sweep after that run.
    · The first script asserted that ref 40 adds no contacts at 11.08 mm.
      At 100,000 walks it adds 12 (σ 1.5). The assertion was turned
      around: the script now asserts the cost exists, and §04 reports it.
    · The first script asserted the two laws are identical on 40 mm
      strides. They are not: R20 F172's shortened last two strides use
      the per-hop divisor. Relaxed to 3 % with the reason in the code.
    · The book rows were first checked for "improves"; every walk is
      blocked by design in UC22 under both laws, so the check is now
      "equal, and all blocked".

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R24 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r25-weave.py --quick`
                and `node src/shared/cubiq/walk-apron.ts`.
  B67  REVISED  Weave on hardware: MULE-2, oak and laminate, 50 walks each
                of 10, 20 and 40 mm strides, under BOTH laws (one config
                field). PASS if per-hop 20 mm sd ≥ 1.3 × per-40 mm sd
                (simulated 1.49×) and per-40 mm sd is flat across strides
                within 15 %. If not, the cause is elsewhere (wheel,
                IMU) and D130 is not adopted.
  B69  NEW      Bonsai bench (Use Case 25). An 88 mm lane between two rows
                of Ø 120 mm pots, 500 mm long, 20 mm strides. 50 walks per
                law: per 40 mm 0 contacts, ≤ 1 blocked; per hop record
                stops (expected a few per hundred at a 21.5 mm gap).
  B70  NEW      Pivot count as a product metric: on every B-walk, log
                in-place HOPs per walk; target ≤ 1.2 per 20 mm walk under
                per 40 mm (simulated 0.88-1.07).
  All on MULE-2 with B55 and B58-B68. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R25 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so: byte-identical with the field
                  off; nothing in decide(), G-gates or the FSM touched.
  v.1 LONG JUMP   Helps. A JUMP's 251 mm runway makes the cone steep:
                  coneSideGapMm(251 − 22.5, Δ). Every degree of weave
                  removed is 4.4 mm of side gap at take-off. The fixed
                  aim length is how the approach to a JUMP stays straight
                  when its last strides are short.
  v.2 SWINGS      Directly. Short strides are what v.2 uses beside
                  fragile things; with the fixed aim they weave like long
                  ones and pivot a fifth as often. Narrower lanes open.
  v.3 LEVITATION  Supports. A hovering station-keeper has the same
                  structure (correct a noisy position with a heading or
                  thrust command); the lesson carries: scale the
                  correction by distance, not by control step, or a
                  faster control loop will wobble more.
  PLATFORM        D130 (profile), D131 (how the platform learns it).

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 25 — THE BONSAI BENCH
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Legacy tier, 61. A retired surveyor who keeps about
  forty bonsai, a dozen of which spend winter indoors on a long bench
  under grow lights in a sunroom: a 1.8 m teak bench, two rows of
  shallow pots along it, a turntable at the far end where the work
  happens — wiring, pruning, repotting. Hands are in soil, wire or
  cut paste for an hour at a time. The phone is on the kitchen table on
  purpose. Joined LOT® for the daily check-in and the evening reflection,
  and uses the Memory questions as a care log ("which tree did you water
  today, and why that one?"). A v.2 cube lives on a pad at the near end
  of the bench, by the door.
  A design hypothesis, not a product claim: someone absorbed in slow,
  careful handwork wants a signal that comes to where the hands are, but
  only if it can get there without touching anything alive.

  WHY THIS BENCH IS DIFFERENT
    Use Case 24's lane had room: 120 mm, lined on both sides. Here the
    only way from the pad to the turntable is the gap between the two
    rows of pots: 88 mm, measured between the pot rims, straight, 1.5 m
    long. Nothing will be in it, and nothing on either side may be
    touched — a pot nudged 2 mm on a tree that was wired yesterday is a
    branch that sets wrong.
    · Under R24 (D126, side gap 25 mm), the lane must be at least
      45 + 2 · 25 = 95 mm. checkWalk() refuses the walk. The cube can
      only NUDGE on its pad, 1.5 m from the grower's hands, at the door.
      That is a signal the grower cannot see from the turntable.
    · With the fixed 40 mm aim (D130, side gap 21 mm), the lane needs
      45 + 2 · 21 = 87 mm. 88 mm passes, with 0.5 mm to spare on each
      side. checkWalk() under the fixed-aim profile allows it.
    · What R25's numbers say about that lane (EST: measured on one
      300 mm leg with one obstacle side, §03 21 mm row): per hop leaves
      about 10-36 stops per 100,000 legs and pivots ~2.5 times per leg;
      per 40 mm leaves 0-2 stops and ~0.9 pivots. Contacts: 0 under
      both at that gap. Two lined sides and five legs' length multiply
      the stops; the ratio between the laws is what carries over.
    · The pivots matter here for their own sake: each is an in-place HOP
      on a bench with soil on it, beside trees. Scaled from the 300 mm
      leg (EST, the leg includes the bend transient, so both are high):
      a 1.5 m walk makes about four under per 40 mm and about twelve
      under per hop.
    · The bench setting is "no thump" (R23 D125): walks and NUDGE only.
      Pivots are HOPs, so with no thump they are refused; a walk that
      needs one stops and NUDGEs where it is (R23 F196). Fewer pivots
      means fewer walks that end short of the turntable.

  A DAY (winter)
    · 08:30. Lights come on. The daily check-in is ready. The grower is
      in the kitchen; the cube NUDGEs on its pad by the door.
    · 10:15. Repotting a juniper at the turntable. A Memory question
      ("what did the roots tell you?"). The cube walks the 1.5 m lane on
      20 mm strides, steering per 40 mm, and NUDGEs 30 mm short of the
      turntable's base — inside the grower's view, outside the soil.
    · 11:40. Wiring. Both hands on a branch. A reminder (water the
      trident maple, which dries fastest) waits: the platform holds
      non-urgent signals while the grower's hands are busy (the "hands
      busy" rule, R23 D125, here a wiring session the grower opened
      in the app) and sends it at the next pause.
    · 12:05. The pause comes. The cube is already at the turntable; it
      NUDGEs once.
    · 15:30. The grower moves a pot into the lane to look at it from the
      side. The cube's next look maps it: the lane is now blocked; the
      walk home is not sent; the cube stays and waits (D128).
    · 18:00. The pot is back. The evening reflection: the cube walks
      home to the pad, so the signal is at the door where the grower
      will pass, and NUDGEs there.

  What Use Case 25 proves that 01-24 did not:
    · How a cube steers decides which places it can reach at all. A
      lane 8 mm narrower than R24's rule is a destination that exists
      or does not.
    · Steering should be scaled by distance travelled, not by step: a
      cube that takes shorter steps near fragile things must not, for
      that reason, wobble more near them.
    · In-place gestures are not only a sound budget (R23); on a surface
      with "no thump" they are the difference between a walk that
      arrives and one that stops short.

  Consumer market: people whose working surface is a long bench of
  living or fragile things with one narrow access lane — bonsai and
  succulent keepers, seed-starting and propagation benches, aquarium
  and terrarium keepers with a row of tanks, orchid growers, potters
  with a bench of drying greenware, lab-at-home hobbyists with racks of
  cultures. The design duties this segment adds:
    · a lane-width readout in surface setup: "this lane needs 87 mm
      (fixed aim) / 95 mm (standard)", so the person can move a pot
      10 mm instead of giving up the walk;
    · the fixed-aim profile on by default for v.2 firmware once B67
      confirms it (D130);
    · "wait where you are" as a walk outcome when the way home closes
      (D128 already refuses the walk; R25 asks that the cube not NUDGE
      at a place the person has left).
  No layout change in R25.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R25) to master,
       or point the routine at a single long-lived branch. (Twenty-third
       time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B70 share MULE-2.
  D129 CLOSED by F209/F210. The 20 mm weave is the per-hop aim law.
  D130 NEW (firmware + platform, v.2) Adopt the fixed 40 mm aim length
       (cubiq_trav_cfg.ref_um = 40,000) for v.2 walks, and the platform
       side gap 21 mm for cubes that use it (CUBIQ_WALK_LIMITS_FIXED_AIM).
       Gains: stops ÷12 or more at 14-20 mm, pivots ÷2.5, side gap −4 mm.
       Cost: contacts at gaps the platform already refuses; +0.3 mm p98.
       Recommend: adopt after B67 on hardware; keep the default 0 until.
  D131 NEW (contract, v.2) How the platform learns the profile: a status
       field from the cube ("aim": "hop" | "40mm"), or by firmware
       version in the app. Recommend the status field (one boolean; the
       contract's first change since R15), decided with D130.
  D132 NEW (platform, v.2) Per-stride side gap. coneSideGapMm() with the
       measured weave per stride gives 16-19 mm for per-40 mm strides
       from 10 to 30 mm at the p99.9 swing; R25 measured only 20 mm in
       the full sweep. Re-sweep 10 and 30 mm in R26 before the platform
       uses anything but 21.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121;
  R23 D122-D125; R24 D126-D128.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R26) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board; B67 (weave, both laws) first on MULE-2, because D126
    and D130 both rest on simulated numbers.
  · If not:
      – D132: the side-gap sweep at 10, 15 and 30 mm strides under the
        fixed aim (the R25_LEG2_UM knob already exists).
      – Decouple the apron (R24 F206): a ≥ 30° bend waypoint knob, then
        re-measure D123 under both laws.
      – Wire cubiq_walk into cubiq_loop (R23 §12, deferred twice), with
        checkWalk() under the right profile as the precondition.
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 26, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R25
================================================================================
