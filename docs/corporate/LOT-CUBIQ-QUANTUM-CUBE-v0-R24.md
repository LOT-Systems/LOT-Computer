================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R24
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R24
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-16
VERSION:  0.24 — THE RUNWAY CONE: WHAT SITS BESIDE A WALK
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R23.md (2026-11-10 … 2026-12-14)
================================================================================

R24 is the twenty-fourth development cycle of the v.0 actuated haptic
notification device. Today the cube NUDGEs, HOPs and LEAPs on a desk. It
is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) is still open, so R24 follows R23 §12's "if not" list.
R23 left one number open in D123: how much side clearance a walk needs
from things beside a leg. R24 measured it, and the measurement changed
the reading of R23's own headline result. There are six results.

  1. THE SIDE GAP IS NOT A CONTACT NUMBER (F204). Narrow side gaps do
     cause contacts (4 mm: 6-7 % of walks brush the card reader), but
     from 14 mm up contacts are 0-1 in 100,000. What a side obstacle
     really does is stop the walk: 11 mm → 5.3-6.4 % blocked; 17 mm →
     0.27-0.47 %; 20 mm → 0.03-0.09 %; 25 mm → 0-2 in 100,000; 30 mm →
     0. Same for R21 (which thumps to a timeout instead of stopping).
  2. WHY: THE RUNWAY CONE (F205). On 20 mm strides the cube's heading
     weaves ±3.9° (sd) round the leg, independent of the surface σ
     (1-2°); the largest swing toward the side in a walk reaches
     12.7-13.5° at p99.9. When it swings toward the obstacle, the ToF
     band ahead sees it inside the 85 mm HOP runway, decide() refuses
     the stride and the pivot (R23 F198), and the walk is blocked. The
     no-turn zone is not a band straight ahead: it is a cone of ±weave.
     Side gap needed = (85 + 22.5) · sin(12.7-13.5°) = 23.5-25.1 mm.
     Measured: 25 mm.
  3. CORRECTION TO R23 F199 (F206). R23's apron sweep moved the card
     reader along x with its y fixed. Leg 2 descends, so the reader
     moved AWAY from leg 2 as it moved forward: side gap 11.1 mm at the
     97.5 mm apron, 24.8 mm at 185 mm. Re-running each R23 row with the
     SAME side gap but a 185 mm apron gives the same stuck rate from
     110 mm up (2,528 vs 2,611; 840 vs 864; … 1 vs 1 per 100,000). At
     the R22 geometry the apron itself accounts for 1.6 points of the
     7.4 % stuck; the side gap for 5.7. "≥ 185 mm → 0 stuck" was a side
     gap of 24.8 mm in disguise.
  4. THE R23 CLEARANCE LABEL (F203). R23 said leg 2 clears the reader by
     11.5 mm. Measured as the band a 45 mm cube sweeps along leg 2, it
     is 11.08 mm; the harness's axis-aligned footprint sees 7.94 mm. The
     11.5 was the leg's y at the reader's corner x, not at the x where
     the cube's leading edge reaches it.
  5. THE PLATFORM WALK CHECK (F207). src/shared/cubiq/walk-apron.ts:
     checkWalk(legs, obstacles, surface) returns the apron at every bend
     and the side gap on every leg, with violations, before a walk is
     sent. Exact for box footprints; never more optimistic than a
     21-lane ray-march (worst difference 1.08 mm in 2,000 random
     scenes). Defaults: apron 185 mm (D123, kept), side 25 mm (D126).
  6. Use Case 24 — THE PERFUME ORGAN: a home perfumer's tiered desk of
     glass vials, where everything that matters stands beside the path,
     not on it.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. Firmware changes: none (firmware/cubiq is
byte-identical to R23, checked by git diff in the script). New: the
platform check (TypeScript, no dependencies, not imported by any app or
server code) and the R24 script. Inputs marked EST are placeholders
until measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md   read in full. §04
    (F198 pivot needs the HOP runway, F199 apron table), §05 (contacts
    "0-4 per 20,000 at 11.5 mm", the open side clearance), §11 D123-D125,
    §12 R24 scope.
  firmware/cubiq/cubiq_r23_test.c   the counter world: READER rectangle
    and its comment "y0 = 333.49 + clearance (11.5 mm by default)", the
    R23_CLEAR_MM / R23_APRON_MM knobs (lines 379-381), touches() (axis-
    aligned 45 mm footprint), free_ahead() (5 lanes × 1 mm steps),
    trace mode.
  firmware/cubiq/cubiq_walk.h, cubiq_contract.c G1 (HOP runway 85 mm),
    scripts/cubiq-r23-walk-driver.py part 3.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md   F170 (40 mm strides,
    heading σ ≤ 2°) — the context for the 20 mm weave in §03.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   §07 Use Cases 01-23.

Parallel CUBIQ work (other branches, read this cycle):
  The longest chain is `claude/tender-turing-0y70tg` (R01 → R23, last
  commit 2026-12-14). This run started from `master` (R01 only) and
  fast-forwarded to it, so this branch holds R01 → R24 in order. A
  separate "Cycle 02" lineage continued on `claude/tender-turing-o3ef6q`
  (2026-12-15, LOT-CUBIQ-DEV-CYCLE-02.md) and several earlier branches;
  it restarts from R01 and is not merged here. Use case titles were
  collected again from every CUBIQ document on every remote branch
  (about 130 distinct). None is set at a perfumer's desk, and none is
  about objects that line a path rather than block it.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "the experience is spatial,
                                          not flat". R24: the space a
                                          cube needs is a cone, because
                                          it never walks a straight line.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §04 "AI decides WHAT/WHEN/HOW".
                                          The platform check is part of
                                          HOW: a walk is not sent until
                                          the room allows it.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 cube sync and haptic
                                          preference. A blocked walk is a
                                          signal that never arrives;
                                          R24 counts it as the cost.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". R24: the
                                          field includes what stands
                                          beside the cube, not only in
                                          front of it.

PROCESS NOTE — CONTINUITY, S-2 (twenty-second time)
  Each scheduled run still starts from `master`, which holds only R01.
  D0 (merge one CUBIQ branch, or point the routine at one long-lived
  branch) is still the fix. Scheduled runs have no live input, so
  nothing is spent, no server code is changed, and no product decision
  is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R24
--------------------------------------------------------------------------------

  F203 R23's 11.5 mm label: swept band 11.08 mm, harness footprint 7.94.  §02
  F204 Side gap sweep: blocked stops, not contacts, set the minimum.      §02
  F205 The runway cone: ±weave × HOP runway → 25 mm side gap.             §03
  F206 CORRECTION R23 F199: the apron sweep was a side-gap sweep.         §04
  F207 Platform walk check: checkWalk() in src/shared/cubiq/walk-apron.ts. §05
  F208 Use Case 24 — THE PERFUME ORGAN.                                   §10

  FILES  NEW src/shared/cubiq/walk-apron.ts (platform check + self-test),
         scripts/cubiq-r24-side-clearance.py. Unchanged since R23
         (checked by git diff in part 3): firmware/cubiq/*. Nothing in
         src/client or src/server imports the new module.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r24-side-clearance.py
  (gcc, clang, Python 3.11+, Node 22, git; deterministic; ~17 min on 4
  cores. The R23 harness is reused unchanged through its own knobs.)

--------------------------------------------------------------------------------
02 // THE SIDE GAP (F203, F204)
--------------------------------------------------------------------------------

  GEOMETRY (F203)
    The R23 counter: pad (420, 330), bend (600, 330), ledger (900,
    282.5); leg 2 heads −9.0°. The card reader is a 70 × 60 mm box with
    its near corner at (720, 345). R23 called its clearance 11.5 mm.
      swept band (45 mm cube moving along leg 2)    11.08 mm
      harness footprint (axis-aligned square)        7.94 mm
      R23 label (leg y at x = 720, + 22.5)          11.50 mm
    The label took the leg's height at the reader's corner. The cube's
    leading half reaches that corner 22.5 mm earlier, where leg 2 is
    3.6 mm higher. R24 uses the swept band throughout: it is what the
    platform can compute from a map, and the harness is 3.2 mm more
    conservative than it on this leg.

  THE SWEEP
    Reader placed by swept gap g from leg 2 and with a 185 mm apron
    (R23 D123, so the bend itself is not the issue), σ 1-2°, R21 and
    R23 variants, 100,000 walks per cell (part 1):

    gap mm | contacts            | stuck (R21 timeout / R23 blocked)
           |  R21       R23      |  R21 σ1.0 σ1.5 σ2.0   R23 σ1.0 σ1.5 σ2.0
      4    | 6,627-6,990 5,956-6,610 | 47,042 47,184 47,249  51,563 51,926 51,989
      6    | 2,167-2,467 2,064-2,246 | 27,962 28,764 29,434  31,346 32,142 32,862
      8    |   297-512   326-451  | 14,743 15,935 16,603  16,886 17,697 18,800
     11.08 |     3-12      1-9    |  4,796  5,312  5,860   5,317  5,749  6,446
     14    |      0       0-1     |  1,358  1,518  1,809   1,413  1,670  1,920
     17    |      0        0      |    279    327    439     273    359    474
     20    |      0        0      |     29     57     88      30     61     87
     25    |      0        0      |      0      1      2      0      1      2
     30    |      0        0      |      0      0      0      0      0      0
    (Falls 0; V1-V4 invariants 0 in every cell; p98 arrival 7.6-7.9 mm
    in every cell; gcc = clang byte-for-byte at 11.08 mm.)

  What it shows:
    · Contacts vanish by 14 mm. Stops do not: at 14 mm 1.4-1.9 % of
      walks are blocked, 300 times the contact rate. A side gap chosen
      for contact (R23 §05 asked for "more than 11.5 mm") would ship a
      walk that silently fails about one time in sixty.
    · R21 and R23 are stuck at the same rate; R23 stops (0.003-0.06
      thumps per walk from 11 mm up), R21 thumps until the 60-flight
      timeout (2.3-2.8 thumps per walk at 11 mm). R23 F196 does its job;
      the stops are geometry, not the driver.
    · σ barely matters (×1.1-1.4 from 1° to 2°). The cause is not the
      surface. §03.

--------------------------------------------------------------------------------
03 // THE RUNWAY CONE (F205)
--------------------------------------------------------------------------------

  A BLOCKED WALK, TRACED (σ 1.5°, gap 8 mm, seed 4)
    flight 9   leg 2, x 682.7, heading −1.8°  (leg is −9.0°)
    flight 11  x 699.7, heading −4.0°, ToF free ahead 85 mm → HOP, no stride
    flight 12  same place, free ahead 84 mm → NUDGE, no turn → BLOCKED
  The cube is beside the reader, not facing it. But its heading has
  swung 5-7° toward it, and the five ToF lanes across its front see the
  reader's corner inside the HOP runway. decide() G1 then refuses both
  the stride and the pivot (R23 F198): a cube that sees something within
  85 mm cannot turn away from it. Seeds 6 and 8 are the same story at
  headings −3.8° and +2.6°.

  THE WEAVE (part 1c, 3,000 walks per σ, landings past the bend transient)
    σ     sd per landing, leg 1    sd, leg 2     largest swing toward the
          (40 mm strides)          (20 mm)       side per walk: p99  p99.9  max
    1.0   2.70°                    3.84°         11.1°  12.7°  13.5°
    1.5   2.78°                    3.91°         11.4°  12.9°  13.6°
    2.0   2.85°                    3.97°         11.5°  13.5°  13.8°
  The weave is set by the steering, not the surface: doubling σ adds
  0.13° to the sd. 20 mm strides weave 40 % more than 40 mm strides. Hypothesis
  (not tested this cycle): the R19 cross-track gain was tuned on 40 mm
  strides, and the same lateral correction over half the stride needs
  about twice the heading; R20 F170's "σ ≤ 2°" was a landing scatter, not
  a heading spread, and the two are different numbers. R25.

  THE CONE
    An obstacle at lateral distance g from the band's edge, D mm ahead
    of the cube's centre, enters the ToF band when the heading turns
    toward it by Δ with D · sin Δ ≥ g. It matters only inside the HOP
    runway, D ≤ 85 + 22.5. So:
        g_min = (85 + 22.5) · sin(Δ_max)
    With Δ_max = p99.9 of the walk-max swing (12.7°, 12.9°, 13.5° at σ
    1, 1.5, 2°): 23.5, 24.0, 25.1 mm. Measured (§02): 25 mm leaves 0-2
    stops in 100,000; 20 mm (Δ 10.7°) leaves 30-88. The formula is
    conservative because the weave must peak in the 100 mm window beside
    the obstacle, which the p99.9 walk maximum does not require.
    For other strides and runways the same line gives the side gap:
    40 mm strides (sd 2.8°, Δ ≈ 10.5° EST from the leg-1 p99.9) →
    ~20 mm; a LEAP runway (125 mm) on 20 mm strides → ~34 mm EST.

--------------------------------------------------------------------------------
04 // CORRECTION TO R23 F199 — THE APRON SWEEP (F206)
--------------------------------------------------------------------------------

  R23 part 3 set R23_APRON_MM, which moves the reader's x and leaves its
  y at 345. Leg 2 descends 47.5 mm over 300, so every millimetre the
  reader moved forward also moved it 0.16 mm further from leg 2:

    R23 apron   side gap   stuck, R23 as run   stuck, same side gap at a
    (mm)        (mm)       (per 100,000)       185 mm apron (per 100,000)
     97.5       11.08        7,358               5,737
    110.0       13.04        2,528               2,611
    125.0       15.38          840                 864
    140.0       17.73          260                 242
    155.0       20.07           49                  60
    170.0       22.42           13                  11
    185.0       24.77            1                   1
    (σ 1.5°, R23 variant. Part 1b reruns this with the script's N.)

  From 110 mm up the two columns agree within counting noise: the apron
  changed nothing; the side gap did all of R23's improvement. Only at
  97.5 mm does the apron itself add stuck walks (7,358 − 5,737 = 1.6
  points). So:
    · F198 stands: a cube facing something closer than 85 mm cannot
      turn. That is the mechanism of both results.
    · F199's numbers stand as measured; their attribution does not. The
      apron's real minimum lies somewhere between 97.5 and 110 mm in
      this geometry; R24 cannot separate it further because on a 9°
      bend anything straight ahead of the bend is also close beside leg
      2. A bend of 30° or more decouples the two (R25, needs a new
      harness waypoint knob).
    · D123's 185 mm stays as the platform default until then: it is
      safe, and it is what R23 measured. D126 adds the side gap, which
      is the number that actually bound.
  Use Case 23 is unaffected in substance: the watchmaker's strip needs
  both rules, and the narrative's 185 mm apron is now joined by a 25 mm
  side gap to the parts trays and timegrapher (§10 note).

--------------------------------------------------------------------------------
05 // THE PLATFORM WALK CHECK (F207)
--------------------------------------------------------------------------------

  src/shared/cubiq/walk-apron.ts — plain TypeScript, no dependencies:

    checkWalk(plan, obstacles, surface, limits?) → {
      ok, violations[],
      bends[]: { bend, at, apronMm, blocker, ok }   // per bend (D123)
      legs[]:  { leg, sideMm, nearest, ok }          // per leg (D126)
    }
    apronAhead(at, heading, obstacles, surface)      // band ray, exact
    sideGap(a, b, box)                               // swept band gap
    CUBIQ_WALK_LIMITS = { apronMm 185, sideMm 25, cubeHalfMm 22.5,
                          lookMm 400 }

  Method. apronAhead() moves each box into the frame (along, across)
  the incoming heading, clips it to the cube's width (Sutherland-
  Hodgman) and to what lies ahead, and takes the nearest point; the
  surface edge is tested on the centre and both edge lines. sideGap() is
  the segment-to-box distance minus the half-width (0 if they meet).
  Both are closed-form; no sampling.

  Self-test (node src/shared/cubiq/walk-apron.ts; part 2 of the script):
    · R23 counter → apron 97.50 mm (card reader), leg 2 side 11.08 mm;
      fails D123 and D126.
    · Every R23 apron row is measured exactly and classified as R23
      measured it (fail below 185, pass at and above).
    · Reader 185 mm ahead and 25 mm beside → passes; at 20 mm beside →
      fails D126 only.
    · 2,000 random scenes (3 boxes, random heading) against an
      independent 21-lane ray-march in 0.05 mm steps: never more
      optimistic, worst difference 1.08 mm (the march's lane spacing).

  What it is not: it does not model the weave (D126's number carries
  it), it assumes box footprints (a round vase is boxed), and it trusts
  the map. Where the map comes from — the cube's own ToF looks (R05
  multizone) or a one-time surface setup in the app — is D127.

--------------------------------------------------------------------------------
06 // WHAT DID NOT CHANGE
--------------------------------------------------------------------------------

  · Firmware. No file in firmware/cubiq changed (part 3). The fix is in
    the platform's plan, not the cube: the cube already stops honestly
    (R23 F196) when the room does not allow a walk.
  · The contract. No new field; the walk request R23 defined is what
    the check validates.
  · R23 §12's "wire cubiq_walk into cubiq_loop" is deferred to R25. The
    side-gap result changes what the loop's walk request must be
    checked against before it is accepted, so it came first.

--------------------------------------------------------------------------------
07 // VERIFICATION
--------------------------------------------------------------------------------

  python3 -I scripts/cubiq-r24-side-clearance.py
  0. BUILD       R23 harness, unchanged, gcc and clang -std=c99 -Wall
                 -Wextra -Wpedantic -Werror. reader_env() reproduces the
                 R23 default corner (720, 345) from (11.08 mm, 97.5 mm).
                 PASS.
  1. SIDE        9 gaps × 3 σ × {R21, R23} × 100,000 walks: invariants 0,
                 falls 0; smallest gap with 0 contacts at it and every
                 wider gap in all cells: reported (17 mm at full N; the
                 14 mm σ 2.0 R23 cell has 1 contact); gcc = clang at
                 11.08 mm. PASS.
  1b. DECOUPLE   7 R23 rows × {as run, same gap at 185 mm apron} ×
                 100,000: from 110 mm up, agreement within 4√n + 5; at
                 97.5 mm the apron adds blocked stops. PASS.
  1c. WEAVE      3 σ × 3,000 traced walks: 20 mm strides weave more than
                 40 mm in every σ. PASS.
  2. PLATFORM    walk-apron.ts self-test. PASS.
  3. UNCHANGED   git diff 51cccce (R23) -- firmware/cubiq: empty. PASS.
  RESULT: PASS.

  NOTES ON THE FIRST RUNS
    · The first sweep set R23_CLEAR_MM directly, reading it as R23's
      "clearance". Working the geometry by hand for the report showed
      the knob's base (333.49) is the label of F203, and that with the
      apron moved to 185 the knob no longer meant the gap at all. The
      sweep was discarded and re-run with reader_env(), which places the
      corner by swept gap and apron. No firmware changed.
    · The first self-test used a 14 mm side limit (the contact number).
      It was set to 25 after §02-§03; the check at 25.00 mm then failed
      on a 10⁻¹⁴ mm rounding, and a 1 nm tolerance was added.

--------------------------------------------------------------------------------
08 // VALIDATION PLAN — DELTAS TO R23 §08
--------------------------------------------------------------------------------

  B23  REVISED  CI runs `python3 -I scripts/cubiq-r24-side-clearance.py`
                and `node src/shared/cubiq/walk-apron.ts`.
  B64  REVISED  Counter walk: build it with a 185 mm apron AND a 25 mm
                side gap; negative controls at 11 mm side (expect ~6 %
                blocked) and at the R22 97.5 mm apron. Telemetry adds:
                heading per landing (the weave), ToF free-ahead at each
                downgrade.
  B67  NEW      Weave on hardware. MULE-2 on oak and laminate, 50 walks
                each of 20 mm and 40 mm strides on a straight leg: heading
                sd per landing and walk-max swing. PASS if the simulated
                3.9° / 2.8° and 12.7-13.5° p99.9 are not exceeded by more than
                25 %; otherwise D126 is re-derived from the measured
                weave with §03's line.
  B68  NEW      Perfume organ (Use Case 24). A row of 10 ml glass vials
                (Ø 24 mm) 25 mm beside a 400 mm leg; 50 walks: 0 contacts,
                ≤ 1 blocked; then at 15 mm: record contacts and stops.
  B67 and B68 share MULE-2 with B55 and B58-B66. No new custom part.

--------------------------------------------------------------------------------
09 // ROADMAP CHECK — DOES R24 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Neutral, and proven so: no firmware changed.
  v.1 LONG JUMP   Helps. The cone generalises to any gesture with a
                  runway: a JUMP (201 mm + 50 at 200 mm, R06) sees a
                  side obstacle at 251 · sin Δ. Even at Δ 5° that is
                  22 mm beside the take-off line; the v.1 take-off check
                  should be checkWalk() with the JUMP runway.
  v.2 SWINGS      Directly. Walks are now checked for both failure modes
                  that R23 and R24 found, before they are sent. The
                  weave (§03) is the next thing to tighten: halving it
                  would halve D126.
  v.3 LEVITATION  Supports. A hovering cube has no landing slip but will
                  have a station-keeping wobble; the cone becomes
                  (clearance) · sin(wobble), and the same check applies.
  PLATFORM        D126 (side gap) and D127 (map source). No contract,
                  server or app change.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 24 — THE PERFUME ORGAN
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 38. An independent perfumer who
  composes from a spare room at home: a curved, tiered desk — the
  "organ" — with about 300 raw materials in 10 ml glass vials on three
  stepped shelves, a precision scale in the middle of the work surface,
  smelling strips in a jar, and a notebook. Mornings are for smelling
  with fresh nose; afternoons for weighing trials to 0.001 g. Sound is
  tolerated, but a phone is not: picking it up means putting down a
  pipette, and a screen pulls the attention out of the nose. Joined LOT®
  for the daily check-in, the Memory questions (which have become a
  scent journal) and the evening reflection. A v.2 cube lives on a pad
  at the right end of the work surface.
  A design hypothesis, not a product claim: someone working through the
  nose wants a signal that arrives in peripheral vision, slowly, and
  never among the glass.

  WHY THIS DESK IS DIFFERENT
    Every earlier use case placed the risk ON the path: a book slid
    across the counter, a tray dropped onto the strip, an edge ahead.
    Here nothing ever sits on the path. The path is the 120 mm lane
    along the front edge of the work surface, and both sides of it are
    lined: vials on the lowest shelf to the back, the edge to the front.
    The walk never meets an obstacle; it only passes them. That is the
    case R24 is about.
    · Under R23's rules (apron 185 mm, side "more than 11.5 mm"), a walk
      centred in the lane would pass the lowest vial row at about 15 mm.
      R24's numbers (§02: 1.4-1.9 % at 14 mm, 0.3-0.5 % at 17 mm) say
      that walk would be blocked about one time in a hundred, at the
      moment its heading swings toward the glass. It would stop honestly
      (R23 F196), so nothing breaks; but the signal would not arrive,
      and the perfumer would not know one had been sent.
    · checkWalk() refuses that plan (D126). The platform's alternatives,
      in order: offset the lane toward the front edge (the edge is a
      side obstacle too, so the lane only has room for 120 − 45 − 2·25 =
      25 mm of offset); shorten the walk to stop before the vials begin;
      or NUDGE on the pad. On this desk the plan that passes is a 260 mm
      walk that stops 30 mm short of the first vial and NUDGEs there,
      inside the scale's field of view.
    · The scale is the other side obstacle: during a weighing the
      platform treats it as "hands busy" (R23 D125) and waits; a cube
      that HOPs within 300 mm of a 0.001 g scale reads as a gram on the
      display. The per-surface "no thump" setting is on for this desk:
      walks and NUDGE only.

  A DAY
    · 09:00. Fresh nose. The daily check-in is ready. The cube NUDGEs on
      its pad: the perfumer is smelling at the organ, cube in view.
    · 10:40. A Memory question ("what did you smell first today?"). The
      perfumer is at the organ, not the scale. The cube walks 260 mm
      along the front lane, 25 mm clear of the edge and of the lowest
      vial row's start, and NUDGEs once. The answer goes in as a scent
      note.
    · 14:15. A weighing session is open (the scale reports through the
      bridge as an instrument session, D125). A reminder waits.
    · 14:50. The perfumer has pulled a tray of trial vials forward to the
      lane's back edge. The cube's next look maps them at 12 mm beside
      the lane: checkWalk() fails D126; the platform does not walk and
      the cube NUDGEs on its pad instead. No stop, no thump, no glass.
    · 18:30. The evening reflection. The tray is back. The cube walks
      the lane and NUDGEs.

  What Use Case 24 proves that 01-23 did not:
    · Obstacles beside a path matter as much as obstacles on it, and
      for a different reason: not contact, but a walk that cannot turn
      because its own weave has pointed it at the glass.
    · The minimum side gap is a property of the cube's steering (the
      weave), not of the surface, and it has to be planned before the
      walk.
    · A walk the room does not allow should not be sent. A signal that
      starts and silently stops is worse than a NUDGE on the pad.

  Consumer market: people who work among many small, fragile, standing
  objects arranged around a working lane — perfumers and flavourists,
  home cosmetic formulators, tea blenders and tasters, pharmacy and
  compounding hobbyists, collectors who display glass and ceramics on
  working desks, model-railway and diorama builders whose scenery lines
  the access strip. The design duties this segment adds:
    · D126's side gap as a default with a visible "lane" in the surface
      setup (the app shows where the cube may walk, and why not);
    · "send or don't send": a walk that fails checkWalk() becomes a pad
      NUDGE, never a walk that may stop halfway (D128);
    · instrument sessions (scale, refractometer) as "hands busy" (D125,
      R23) and as no-HOP zones around them (radius EST 300 mm).
  No layout change in R24.

--------------------------------------------------------------------------------
11 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0   PROCESS: merge one CUBIQ branch (this one, R01 → R24) to master, or
       point the routine at a single long-lived branch. (Twenty-second
       time.)
  D41  FIRST SPEND: still open from R08. B55 and B58-B68 share MULE-2.
  D123 REVISED (platform, v.2) Bend apron: keep ≥ 185 mm as the default
       (safe, measured). Its true minimum lies between 97.5 and 110 mm
       on a 9° bend (F206); re-measure on a ≥ 30° bend in R25 before
       lowering it.
  D126 NEW (platform, v.2) Side gap: ≥ 25 mm between the band the cube
       sweeps along each leg and any obstacle or edge beside it, for
       20 mm strides and the HOP runway (F204, F205). Re-derive with
       g = (runway + 22.5) · sin(Δ_max) for other strides, runways, or
       a measured weave (B67).
  D127 NEW (platform, v.2) Map source for checkWalk(): the cube's own ToF
       looks, a one-time surface setup in the app, or both. Recommend
       both: setup gives the lane; looks catch what moved (Use Case 24,
       14:50).
  D128 NEW (platform, v.2) Send or don't send: a walk that fails
       checkWalk() is not sent; the platform falls back to the pad
       NUDGE and logs why. (Completes R23 D124, which handles a walk
       that is blocked after it was sent.)
  D129 NEW (firmware, v.2, R25) Investigate the 20 mm weave: test the
       hypothesis that the R19 cross-track gain should scale with
       stride. Halving the weave would halve D126.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73-D77; R15 D78-D81; R16 D82-D87; R17 D88-D93; R18 D95, D97, D98;
  R19 D99-D105; R20 D107-D111; R21 D112, D115-D117; R22 D118-D121;
  R23 D122, D124, D125.

--------------------------------------------------------------------------------
12 // NEXT CYCLE (R25) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, then B49 and B53
    on a dev board; B65 (pivot runway) and B67 (weave) first on MULE-2,
    because D123 and D126 both rest on simulated numbers.
  · If not:
      – The weave (D129): measure heading sd vs stride (10-40 mm) in the
        R23 harness; if the cross-track gain is the cause, scale it with
        stride in cubiq_nav and prove R19-R24 unchanged at 40 mm.
      – Decouple the apron (F206): a counter variant with a ≥ 30° bend,
        so an obstacle straight ahead of the bend is far from leg 2.
      – Wire cubiq_walk into cubiq_loop (R23 §12, deferred), with
        checkWalk()'s result as the walk request's precondition.
      – R15 §11's app-side clock path end to end, still open.
  · Use Case 25, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R24
================================================================================
