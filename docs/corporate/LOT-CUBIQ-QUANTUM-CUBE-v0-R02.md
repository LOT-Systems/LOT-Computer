================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R02
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report, Cycle 02
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-06
VERSION:  0.2 — ENGINEERING PASS (PHYSICS BUDGET, ARCHITECTURE REVIEW)
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (v0.1, 2026-07-28)
STATUS:   v.0 — PRE-HARDWARE. THREE ENGINEERING CHANGE REQUESTS OPENED.
          NONE ARE APPLIED TO THE PARENT SPEC UNTIL S-2 SIGNS THEM.
================================================================================

--------------------------------------------------------------------------------
00 // READING LOG — WHAT THIS CYCLE READ BEFORE WRITING
--------------------------------------------------------------------------------

Cycle 02 starts where Cycle 01 stopped. Read in full, in this order:

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md         (Cycle 01 — own prior
                                                       work, 2026-07-28)
    The v.0 spec: 45mm cube, <120g, one vertical voice-coil actuator with
    an internal reaction mass, piezo bimorph for 5-15° forward bias, 6-axis
    IMU, forward ToF edge gate, four-gesture vocabulary (NUDGE, HOP, LEAP,
    SETTLE), roadmap v.0 → v.3, Use Case 01 "The Desk Migration".
    Section 07 rule: each cycle appends ONE new consumer use case and never
    edits a prior one. This cycle honours that rule (see Section 10 and the
    parent document, Use Case 02).

  docs/corporate/LOT-CUBIQ-VISION.md                  (2026-06-23)
    CUBIQ as the anti-feed. Section 04 — the robot inherits "real parental
    loneliness" and "real fathers and mothers feel of being needed". That
    line drives this cycle's use case.

  docs/corporate/LOT-CUBIQ-OPERATOR.md                (2026-06-23)
    Operator model, behavioural cohorts, COHORT CONNECT (line ~320). The
    "cohort resonance ping" trigger named in the parent spec is grounded
    here.

  docs/corporate/LOT_QI46_ENGINE.md
    LOT® Institute corpus (Layer 0, line 108-110): "Institute white papers —
    CQGS, Quantum Cube, bioelectric philosophy", "piezoelectric mechanics,
    nano-ceramic architecture, biofield theory, haptic feedback language".
    Step 3.3 (line ~750): Quantum Cube sync at the Month-12 milestone —
    haptic preference (pressure, duration, cadence), usage frequency,
    biofield self-report.

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md         (institute.lot-systems.com)
    Line 32: Quantum Cube = "bioelectric hardware, haptic feedback,
    nano-ceramic, piezoelectric". Line 34: $399/mo priority Usership tier
    "with Quantum Cube sync". Line 180: "Quantum Cube Hardware — Month 12+ —
    PLANNED".

  docs/benchmark/LOT-MANIFEST.md
    COSMO® Cube (Kuzya's hardware computer) remains a separate object.
    No naming collision introduced this cycle.

What Cycle 01 did NOT do, and this cycle does: put numbers on it. Cycle 01
named the mechanism. Cycle 02 runs the energy, momentum and mass budgets
against that mechanism and reports where the physics agrees, where it
pushes back, and what that means for v.1, v.2 and the levitation horizon.

--------------------------------------------------------------------------------
01 // EXECUTIVE SUMMARY
--------------------------------------------------------------------------------

  1. THE HOP AND THE NUDGE ARE CHEAP. A 10mm hop of a 120g cube is ~12 mJ
     of mechanical energy. The battery holds ~4,000 J. Energy is not the
     constraint on a notification device. Peak force is.

  2. THE LEAP NEEDS ~47 mJ, AND THE INTERNAL-REACTION-MASS DESIGN WASTES
     TWO THIRDS OF IT. With a 40g reaction mass inside a 120g cube, the
     inelastic stop that transfers momentum to the shell keeps only
     m_r / m_total ≈ 33% of the actuator's work. It also needs ~18 N peak
     from a voice coil that has to fit inside 45mm. That is at the edge of
     what that size of voice coil can do.
     → ECR-01: a SPRING-LATCH BASE PISTON for HOP/LEAP. The voice coil
       stays for NUDGE and SETTLE.

  3. THE v.1 LONG JUMP CANNOT COME FROM A 5-15° PIEZO BIAS. At 15° off
     vertical, a 150mm jump needs ~2× the energy of a 45° launch and rises
     ~140mm. That is a lob, not a long jump.
     → ECR-02: LEAN-AND-LAUNCH. The cube tilts to a set angle before it
       fires.

  4. THE v.2 TABLE SWING MAY NOT NEED ACTUATED FEET. A horizontal inertial
     mass driven with asymmetric acceleration (stick-slip) moves a body
     across a surface without any external moving part.
     → ECR-03: SLIDE AXIS. Prototype stick-slip before tooling actuated
       traction pads.

  5. LEVITATION: ACOUSTIC IS RULED OUT AT CUBE SCALE. ACTIVE MAGNETIC
     LEVITATION STAYS. Ultrasonic levitation lifts millimetre-scale,
     milligram-scale objects. A ~100g, 45mm body is several orders of
     magnitude out of reach. Active electromagnetic levitation (feedback-
     stabilised; Earnshaw's theorem rules out stable passive static
     levitation) is how commercial floating desk objects already lift a few
     hundred grams.
     → v.0 must reserve VOLUME and MASS for a magnet ring, keep the shell
       non-ferrous, and not depend on a magnetometer.

  6. NEW USE CASE: 02 — "THE KITCHEN TABLE, TWO CITIES APART". A cohort
     resonance ping between a parent and an adult child (Section 10).

--------------------------------------------------------------------------------
02 // PHYSICS BUDGET — THE FOUR GESTURES
--------------------------------------------------------------------------------

Reference body: m = 0.120 kg, g = 9.81 m/s². Ballistic, drag ignored
(at <1.5 m/s and 45mm scale, drag is under 1% of weight).

  GESTURE   TARGET                     LAUNCH v     MECH. ENERGY   APEX
  ───────   ──────                     ────────     ────────────   ────
  NUDGE     no liftoff, felt via desk  —            <1 mJ/pulse    0
  HOP       ≤10mm rise, in place       0.44 m/s     11.8 mJ        10mm
  LEAP      40mm range @15° off vert.  0.89 m/s     47 mJ          37mm
  SETTLE    2s standing pressure       —            ~0 (static)    0

  Derivations
    HOP     E = m·g·h = 0.12 × 9.81 × 0.010 = 11.8 mJ
            v = √(2gh) = 0.44 m/s
    LEAP    launch elevation α = 75° (15° off vertical)
            R = v²·sin(2α)/g → v² = 0.040 × 9.81 / sin(150°) = 0.785
            v = 0.886 m/s,  E = ½·m·v² = 47 mJ
            apex = v²·sin²α / 2g = 37mm

  Observation: Cycle 01 described THE LEAP as "~40mm displacement". The
  physics says the same launch also puts the cube ~37mm in the air, so the
  gesture is as tall as it is long. That is fine for v.0. It reads as a
  joyful hop, not a lunge. But the copy in the parent's Section 04 should
  say "~40mm forward, ~35mm high" so industrial design plans the landing
  for that height.

  BATTERY CHECK
    Candidate cell: 300 mAh LiPo, 3.7 V → 1.11 Wh ≈ 4,000 J, ~7 g.
    At ~20% wall-to-motion efficiency, one LEAP ≈ 0.25 J electrical.
    → ~16,000 LEAPs per charge. Idle radio and the ToF sensor use more
      energy than the motion does. The cube lives on the Qi pad anyway
      (parent Section 02), so the battery only has to cover the time the
      operator spends holding or moving the cube.

--------------------------------------------------------------------------------
03 // ECR-01 — SPRING-LATCH BASE PISTON (HOP / LEAP ACTUATOR)
--------------------------------------------------------------------------------

  PROBLEM
    Parent Section 03: a voice coil drives an internal reaction mass. The
    shell leaps when that mass is stopped against it. Momentum
    conservation says:

        m_r · v_r = m_total · v_takeoff

    With m_r = 40 g and v_takeoff = 0.886 m/s (LEAP):
        v_r = 2.66 m/s
        reaction-mass KE = ½ · 0.040 · 2.66² = 141 mJ
        delivered to flight = 47 mJ  → 33% efficiency
        over an 8mm stroke: a = v²/2s ≈ 442 m/s² (45 g), F ≈ 18 N peak

    A voice coil that fits inside a 45mm cube with room left for battery,
    MCU and IMU usually produces single-digit newtons. 18 N needs a
    coil-and-magnet volume that eats the budget for the cell and the
    magnet ring (Section 06).

  PROPOSAL
    Split the job by time scale:

    (a) BASE PISTON, LATCH-MEDIATED SPRING
        The base face is a 38×38mm plate that rides on a short (6-8mm)
        guided stroke. A small geared motor (or SMA wire, see open
        question Q2) slowly compresses a spring over ~0.5-1.5 s. A latch
        releases it. The plate strikes the table and the whole cube leaves
        the surface. Only the plate (~6 g) is "wasted" mass, so efficiency
        rises from ~33% to ~85-90%.
            spring energy for LEAP with margin: ~60 mJ
            8mm stroke → k = 2E/x² ≈ 1,900 N/m, peak ≈ 15 N
            (the force is delivered by the spring, not the coil)
        Amplitude control: the motor compresses the spring partway for a
        HOP and fully for a LEAP. Compression is read by a Hall sensor on
        the plate.

    (b) VOICE COIL, KEPT, REASSIGNED
        A small voice coil or LRA-class exciter stays for NUDGE (sub-
        threshold tremor through the desk) and SETTLE (held pressure). It
        is quiet, instant and well suited to the haptic-feedback language
        the Institute corpus names (QI46 line 110).

    (c) PIEZO BIMORPH, KEPT
        Still useful as a fine trim on take-off attitude. It can no longer
        set range by itself (see ECR-02).

  COST OF THE CHANGE
    + A latch is one more wear part. It joins the 500/500 gate.
    + Wind-up latency of 0.5-1.5 s before a LEAP. For notifications this
      is acceptable, arguably a feature: a soft "inhale" sound or LED
      breath can come before the motion.
    − Removes ~25 g of voice-coil magnet. The mass saved goes to the
      levitation ring (Section 06).

  DECISION REQUESTED: S-2 sign-off to prototype (a) and the parent's
  original design side by side. The winner goes into v.0 by measured
  energy per LEAP and failure count over 500 cycles.

--------------------------------------------------------------------------------
04 // ECR-02 — LEAN-AND-LAUNCH (THE v.1 LONG JUMP)
--------------------------------------------------------------------------------

  v.1 target (parent Section 06): >150mm single-bound range, m < 90 g.

  LAUNCH ANGLE     v²/(Rg)    v (m/s)   ENERGY (90 g)   APEX
  ────────────     ───────    ───────   ─────────────   ────
  15° off vert.    2.00       1.72      132 mJ          140mm
  30° off vert.    1.15       1.30       76 mJ          65mm
  45° (optimal)    1.00       1.21       66 mJ          37mm

  At the parent spec's 15° bias, the long jump costs twice the energy of a
  45° launch and goes nearly as high as it goes far. That is less
  controllable, has a harder landing and a bigger tip-over risk.

  PROPOSAL
    Before firing, the cube leans. An eccentric cam on one edge of the base
    piston (or the piston plate itself, hinged on one edge) tilts the body
    20-30° toward the target. The IMU confirms the tilt and yaw. Then the
    spring fires along the body axis. Range is set by tilt angle and spring
    pre-load, both measurable before launch, rather than by millisecond
    piezo timing.

  WHAT THIS GIVES v.2 FOR FREE
    Lean direction = jump direction. With the slide axis in ECR-03 for yaw
    correction, the cube can aim. That is the "close distance toward the
    operator's hand" behaviour the parent assigns to v.2.

--------------------------------------------------------------------------------
05 // ECR-03 — SLIDE AXIS (v.2 HORIZONTAL SWINGS WITHOUT ACTUATED FEET)
--------------------------------------------------------------------------------

  The parent spec plans v.2 table-walking via two actuated traction pads.
  An alternative needs no external moving part:

  STICK-SLIP INERTIAL DRIVE
    A horizontal internal mass is pushed slowly one way and snapped back
    fast. During the slow phase the inertial force stays below static
    friction, so the cube does not move. During the snap the inertial
    force exceeds μ·m·g, so the cube slides a small step. Repeat at
    20-60 Hz and the cube glides across the table.

    Threshold, 120 g cube on hard polymer feet, μ_s ≈ 0.3:
        μ·m·g ≈ 0.35 N
        with a 20 g slide mass → snap acceleration > ~18 m/s² (~2 g)
    Well within a small voice coil's range, so this could be the same
    exciter as ECR-01(b), mounted on a horizontal axis or a 2-axis flexure.

    Two exciters at 90° give X/Y translation. Driving them out of phase
    gives a yaw (rotation in place). That is the HORIZONTAL SURFACE SWING
    in the original brief, done with the parts already inside.

  TRADE-OFF
    − Feet friction must be tuned DOWN for sliding. Hopping, by contrast,
      wants grippy feet. Mitigation: hard polymer feet with an elastomer
      ring that only touches on landing (compliance under impact).
    − Speed is low, ~5-20 mm/s. For a notification object this is a
      feature: a visible, deliberate approach and not a dash.

  PROTOTYPE FIRST, TOOL LATER. If stick-slip meets the v.2 gate (200mm
  traverse, <15mm cross-track, three surfaces), actuated pads are dropped.

--------------------------------------------------------------------------------
06 // LEVITATION TRACK — FEASIBILITY TRIAGE
--------------------------------------------------------------------------------

The parent spec lists two candidate directions. Cycle 02 triages them.

  (a) ACOUSTIC (phased ultrasonic array in the pad) — RULED OUT FOR THE
      CUBE. Acoustic standing-wave and phased-array levitation lifts beads
      and droplets at the millimetre and milligram scale. Radiation
      pressure that could hold a 45mm, ~100g solid would mean sound levels
      that are not acceptable on a desk next to a person. KEEP AS A
      SEPARATE IDEA ONLY: a future "cube-shaped mote" or particle display
      floating ABOVE the pad, not the cube itself.

  (b) ACTIVE ELECTROMAGNETIC LEVITATION — RETAINED, PROMOTED TO "DESIGN-
      FOR" STATUS. A pad with a ring of electromagnets under closed-loop
      control from Hall sensors, plus a permanent magnet ring in the
      cube's base. This is the same architecture consumer floating
      desk objects already ship, carrying hundreds of grams with a
      gap of roughly 10-20mm. Earnshaw's theorem forbids stable static
      levitation from fixed magnets alone. Active feedback is required,
      and it lives in the PAD, not the cube.

  WHAT THIS MEANS FOR v.0 DECISIONS MADE TODAY
    1. Reserve a ~10-15 g, ~4mm-thick annular volume in the base for a
       future NdFeB ring. Fill it with ballast in v.0 so the mass budget
       and centre of gravity are already correct.
    2. Shell: non-ferrous nano-ceramic, as already specified. No steel
       fasteners near the base.
    3. IMU: 6-axis only. Do not rely on a magnetometer for heading. Under
       a levitation field it would be unusable. Yaw comes from gyro
       integration plus ToF landmarks.
    4. Pad: Qi charging coil and levitation coils must share one
       footprint. Floating-object products already pass power across the
       gap inductively. Not a v.0 problem, but the pad's industrial design
       must leave a ~70mm diameter coil zone free.
    5. Haptic in flight: once levitating, the cube cannot hop. The
       gesture vocabulary will move to altitude changes (bob), slow spin
       and drift. The v.0 gesture driver (Section 07) is written so that
       gestures are abstract and a levitating cube can render them
       differently.

  Levitation stays a research track with no gate. It now has concrete
  constraints that v.0 respects, so it is not closed off.

--------------------------------------------------------------------------------
07 // FIRMWARE ARCHITECTURE — GESTURE DRIVER v0.2
--------------------------------------------------------------------------------

  CANDIDATE SILICON (class, not vendor lock)
    MCU + radio   BLE 5 SoC, Cortex-M4F class, ~1 MB flash
    IMU           6-axis accel + gyro, ≥1.6 kHz ODR for landing capture
    EDGE          Two ToF ranging sensors at ±35° forward-down (v.0),
                  four for v.2 (all-round cone, parent Section 06)
    PISTON        Hall sensor on plate (spring pre-load), latch switch
    POWER         Qi receiver, 1S LiPo charger, fuel gauge

  GESTURE MODEL
    Gestures are INTENTS, not motor scripts. Each body (hopping v.0,
    sliding v.2, levitating v.3) has its own renderer.

      intent      v.0 render                 v.3 render (future)
      ──────      ──────────                 ───────────────────
      NUDGE       exciter tremor 150 ms      2mm bob
      HOP         piston, partial preload    10mm rise-and-return
      LEAP        piston, full preload       drift 40mm + spin 90°
      SETTLE      exciter hold 2 s           hover-lower 5mm, hold
      APPROACH*   lean + leap / slide axis   drift toward operator
      (* v.1/v.2 intent, reserved now)

  STATE MACHINE

      ┌────────┐ signal  ┌──────────┐ pass  ┌─────────┐ done ┌──────────┐
      │ DOCKED │───────▶│ PREFLIGHT │──────▶│ RENDER  │─────▶│ RECOVER  │
      │ (idle) │        │ edge·tilt │       │ gesture │      │ IMU check│
      └────────┘        │ batt·quiet│       └─────────┘      └────┬─────┘
          ▲             └─────┬─────┘                             │
          │           fail    │ downgrade LEAP→HOP→NUDGE           │
          │                   ▼                                    │
          │             ┌──────────┐                               │
          └─────────────│ TELEMETRY│◀──────────────────────────────┘
                        └──────────┘

  PREFLIGHT GATES (all must pass, otherwise the gesture DOWNGRADES and is
  never skipped silently):
    G1 EDGE      no surface edge within 20mm of the predicted landing
                 envelope (parent Section 03 hard gate)
    G2 LEVEL     resting tilt < 5°; on a slope, no ballistic gestures
    G3 HELD      no hand or lift detected in the last 2 s (IMU variance)
    G4 QUIET     operator-set quiet hours → NUDGE only, or nothing
    G5 POWER     fuel gauge > 10% or docked
    G6 CADENCE   ≤ 1 ballistic gesture per 10 min unless the operator
                 raises it. The cube must never become a feed. Rate
                 limiting is the anti-feed thesis expressed in firmware.

  RECOVER
    Landing tilt > 25° → corrective pulse (parent Section 03). Landing
    tilt > 60° or inverted → no further gestures; LED amber; the operator
    sets it right. A cube that flails trying to right itself is worse than
    a cube that waits.

  TELEMETRY PACKET (→ QI·46 Calibration Loop, QI46 Step 3.3)
      {
        "src": "cubiq.v0",
        "intent": "LEAP",
        "rendered": "HOP",            // after any downgrade
        "downgrade": "G1_EDGE",       // null if none
        "trigger": "badge.rare",
        "t_signal": 1733500000.120,
        "t_motion": 1733500001.410,   // includes piston wind-up
        "landing_tilt_deg": 3.2,
        "displacement_mm": 21,
        "ack": "glance|touch|none",   // operator response within 10 min
        "ack_latency_s": 312
      }
    "ack" is the haptic-preference signal QI·46 expects (pressure,
    duration, cadence). A NUDGE answered by a touch within a minute
    teaches the engine something a push notification cannot: the
    operator wanted to be reached. A LEAP ignored for an hour teaches the
    opposite. The engine adjusts gesture intensity per operator over
    weeks. This is the Calibration Loop closing through matter.

--------------------------------------------------------------------------------
08 // MASS BUDGET v0.2 (target < 120 g)
--------------------------------------------------------------------------------

  SUBSYSTEM                         MASS (g)   NOTE
  ─────────                         ────────   ────
  Nano-ceramic shell, 5 faces         34       1.6mm wall
  Base piston plate + guides           8
  Spring + latch + micro gearmotor    12       ECR-01(a)
  Exciter (NUDGE/SETTLE/slide)         9       ECR-01(b), ECR-03
  Piezo bimorph trim                   2
  PCB + MCU + IMU + 2× ToF             7
  Qi coil + receiver                   6
  LiPo 300 mAh                         7
  Levitation reserve (ballast)        12       Section 06
  Elastomer + polymer feet, ring       3
  Fasteners, wiring, adhesive          6
  ────────────────────────────────  ──────
  TOTAL                              106 g     14 g margin

  Shell is the largest line item. v.1's <90 g target needs either a
  thinner shell (1.2mm, ~26 g) or removing the levitation ballast for
  the long-jump SKU. That decision is deferred to v.1.

--------------------------------------------------------------------------------
09 // TEST PLAN TO CLOSE v.0, AND RISK REGISTER
--------------------------------------------------------------------------------

  BENCH RIG
    One 600×600mm plate with swappable tops (oak, glass, laminate).
    Overhead 240 fps camera with fiducial on the cube top face for ground-
    truth displacement and tilt. Edge simulated by a removable 40mm drop
    strip on one side. Every trial logs the telemetry packet next to
    camera ground truth.

  GATES
    T1  500/500 HOP+RECOVER, zero off-table, zero actuator faults
        (parent v.0 gate, unchanged)
    T2  100/100 edge approaches with G1 downgrade, zero leaps over the
        edge (parent Section 03 hard gate, unchanged)
    T3  NEW. Telemetry displacement within ±5mm of camera truth, 95% of
        trials (the Calibration Loop must not learn from wrong data)
    T4  NEW. Acoustic: HOP < 35 dBA at 1 m, NUDGE inaudible at 1 m
        against a 30 dBA room. A notification object that clacks is a
        phone in a different shell.
    T5  NEW. Latch endurance 5,000 cycles (10× the T1 count)

  RISK REGISTER
    R1  Latch wear / creep            MED   Hall pre-load check each fire;
                                            T5 endurance
    R2  Landing tip-over on glass     MED   elastomer landing ring; G2
    R3  Cube walks off pad over days  LOW   RECOVER logs drift; APPROACH
        (accumulated drift)                 intent "homes" back in v.2
    R4  Pet / child interaction       MED   G3 HELD; ballistic gestures off
                                            by default until the operator
                                            enables them in onboarding
    R5  Notification fatigue          HIGH  G6 CADENCE in firmware, not
        (becomes a feed)                    just in the app
    R6  ToF blind to transparent      MED   glass test top in T2; fall
        edges / glass tables                back to IMU-mapped pad bounds

  OPEN QUESTIONS FOR THE LOT® INSTITUTE
    Q1  Does the nano-ceramic shell line (QI46 line 110) survive 5,000
        landings at ~35mm on glass without chipping? A drop-test coupon
        series is needed before shell tooling.
    Q2  SMA wire instead of gearmotor for spring wind-up: silent, but slow
        and hot. Worth a coupon test for the NUDGE-to-LEAP wind-up profile?
    Q3  Piezoelectric harvest: can the piezo trim element recover usable
        energy or (more interesting) SENSE the operator's touch on the
        desk, so it can serve as the "ack" input in Section 07 without
        a capacitive pad?
    Q4  What gesture vocabulary does the biofield self-report (QI46 Step
        3.3) correlate with? This is a study, not an engineering task.
        The cube is the instrument.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE — CYCLE 02
--------------------------------------------------------------------------------

  USE CASE 02 — THE KITCHEN TABLE, TWO CITIES APART          2026-12-06
  ─────────────────────────────────────────────────────────────────
  (Also appended to the parent spec, Section 07, per its accumulation rule.)

  Operator profiles: two Usership operators, a father (68, widowed,
  lives alone, kitchen table by the window) and his daughter (34, three
  time zones away, two children, no spare minutes). Each owns a CUBIQ.
  Both have opted in to a two-person COHORT LINK. It is a cohort of two,
  built on the COHORT CONNECT mechanism (LOT-CUBIQ-OPERATOR.md, ~line 320),
  but declared by the operators, not inferred by the engine.

  The problem is not communication. They talk on Sundays. The problem is
  the six days between: he does not want to text and seem needy, and she
  does not want to text and seem like she is checking on him. Both have
  stopped sending "how are you" messages because the answer is always
  "fine", and the sending itself carries a small weight of obligation.
  This is the "real parental loneliness" and "real fathers and mothers
  feel of being needed" that LOT-CUBIQ-VISION.md Section 04 names.

  With CUBIQ v.0: when the daughter completes her 5-11 minute cubic
  session in the morning, her father's cube, on the kitchen table, does a
  single HOP. Nothing else happens. No message, no read receipt, no
  content, no mood score, no location. The only thing shared is that she
  just finished taking care of herself. He sees it out of the corner of
  his eye while the kettle boils. It is enough.

  When he completes his own session, her cube does a NUDGE, a tremor
  through her desk that she half-notices between meetings. Asymmetric by
  her choice. She set the incoming gesture to the quietest one, because
  her days are loud. He set his to HOP, because his are quiet.

  Firmware already supports this without new parts:
    - trigger "cohort.link.session_complete"
    - G4 QUIET honours each recipient's own quiet hours. Her father's
      6 a.m. session does not reach her at 3 a.m. It waits, and arrives
      as one NUDGE when her quiet hours end.
    - G6 CADENCE caps link gestures at two a day each way. The link is
      a pulse, not a channel. It cannot become a conversation and it
      cannot become a feed.
    - Telemetry "ack" lets QI·46 notice, over weeks, that the father
      touches the cube within a minute of almost every HOP. Without
      showing it to anyone, the engine learns that this signal matters to
      him and protects it: it never downgrades his link gesture to save
      battery, and it raises the priority of his daughter's session-
      complete event above badge notifications on his cube.

  The thing worth noting is what the cube does NOT transmit. A phone
  could send "Anna completed her session ✓". That would be read, judged
  and answered, and it would become another small duty. A cube that
  hops once on a kitchen table is not read. It is felt. It needs no
  reply. It is the physical form of "I'm here, I'm taking care of myself,
  you don't need to worry," sent without words by someone who would never
  say it out loud, to someone who would never ask.

  PRODUCT IMPLICATIONS
    - COHORT LINK becomes a v.0 software feature (pairing two cubes,
      opt-in on both sides, revocable by either side at any time).
    - It supports selling CUBIQ in pairs. A "two-cube" SKU at the $399/mo
      priority tier with Quantum Cube sync (CQGS-WHITE-PAPER-SNAPSHOT.md
      line 34) is a gift-shaped product: one for you, one for someone
      far away.
    - Privacy by construction: the link carries a single bit (session
      complete), never session content. This must be written into the
      COHORT LINK spec as a hard constraint, not a default.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (03) — PROPOSED SCOPE
--------------------------------------------------------------------------------

  1. S-2 decision on ECR-01 / ECR-02 / ECR-03.
  2. Bench-model the base piston: spring rate, latch geometry, plate
     guide friction. First physical coupon if a workshop slot is open.
  3. COHORT LINK protocol spec (pairing, single-bit payload, revocation,
     quiet-hour queueing).
  4. Industrial-design pass on the LEAP landing at ~35mm apex: landing
     ring geometry, acoustic signature (T4).
  5. Use Case 03, appended to parent Section 07.

  CYCLE LOG
    C01  2026-07-28  v0.1 spec, controlled-hop architecture, Use Case 01
    C02  2026-12-06  physics budget, ECR-01/02/03, levitation triage,
                     gesture driver v0.2, test plan, Use Case 02

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV  (ECRs PENDING SIGNATURE)
END LOT-CUBIQ-QUANTUM-CUBE-v0-R02
================================================================================
