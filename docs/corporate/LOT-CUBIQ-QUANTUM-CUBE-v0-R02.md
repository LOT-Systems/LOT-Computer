================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R02
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report, Cycle 02
          Physics Budget · Architecture Corrections · Firmware · Signal Bridge
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-20
VERSION:  0.2 — ENGINEERING BASELINE
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (v0.1, 2026-07-28)
STATUS:   v.0 — PRE-HARDWARE · ARCHITECTURE REVISED · DESIGN LOCK STILL PENDING
================================================================================

--------------------------------------------------------------------------------
00 // READING LOG — WHAT THIS CYCLE IS BUILT ON
--------------------------------------------------------------------------------

Cycle 02 opens 145 days after cycle 01. Before writing, every prior CUBIQ
document and every LOT® Institute source it cites was re-read:

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md         (cycle 01 — my own)
    The v.0 spec: 45mm cube, <120g, voice-coil hop, piezo forward-bias,
    IMU landing recovery, ToF edge gate, four-gesture language (NUDGE,
    HOP, LEAP, SETTLE), v.0→v.3 roadmap, Use Case 01 "The Desk
    Migration". Section 07 rule: one new use case per cycle, append
    only, never edit a prior entry. This cycle obeys that rule.

  docs/corporate/LOT-CUBIQ-VISION.md                  (2026-06-23)
    Anti-feed thesis; Section 03 names "quantum entanglements" as a
    readable property of an operator's public profile; Section 04 names
    "real fathers and mothers feel of being needed." Both feed Use
    Case 02 below.

  docs/corporate/LOT-CUBIQ-OPERATOR.md
    Section 03 Index of Systems (signal record, 7-day window); Section 05
    Community Creation — Cohort Connect, Collective Consciousness,
    Community Biofield. The cube's first multi-operator behaviour is
    built on Section 05.

  docs/corporate/LOT_QI46_ENGINE.md  (LOT® Institute lineage)
    Line 110: "piezoelectric mechanics, nano-ceramic architecture,
    biofield theory, haptic feedback language." Lines 750-764: Quantum
    Cube sync — haptic preference, usage frequency, biofield response
    into the Calibration Loop. Line 458: the voice-calibration prompt
    "My Quantum Cube arrived." — EXPECTED TONE "Present. Celebratory.
    Specific to the milestone." This cycle borrows that tone as the
    unboxing gesture (Section 06).

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  (institute.lot-systems.com)
    Row 32: Quantum Cube = "bioelectric hardware, haptic feedback,
    nano-ceramic, piezoelectric." Row 34: "$399/mo priority with Quantum
    Cube sync." Row 180: "Quantum Cube Hardware — PLANNED."

  src/server/routes/api.ts  (live codebase)
    `GET /sync` is a working Server-Sent-Events stream; the server emits
    on an internal bus via `sync.emit('<event>', payload)` (settings,
    chat, direct messages, users_total, live_message). This is the
    existing, proven transport the cube will listen on (Section 07).

  WHAT CYCLE 01 LEFT OPEN
    Cycle 01 described the cube qualitatively. It contained no numbers
    for energy, force, stroke, flight time, landing shock, battery life
    or righting geometry. Cycle 02 runs those numbers — and the numbers
    overturn three of cycle 01's choices (Section 02).

--------------------------------------------------------------------------------
01 // CYCLE 02 SUMMARY — FOR S-2
--------------------------------------------------------------------------------

  1. PHYSICS BUDGET CLOSED for every v.0 gesture and for the v.1 long
     jump. The LEAP needs ≈69 mJ at the shell and ≈10 N for ≈15 ms —
     well inside small voice-coil territory. Feasible. (Section 03)

  2. THREE ARCHITECTURE CORRECTIONS to cycle 01 (Section 02):
       C-1  Piezo bimorph cannot meaningfully bias a 120g leap.
            → Re-assigned: piezo becomes the NUDGE driver AND the
              landing/touch SENSOR. Forward bias comes from a fixed
              10° plunger cant.
       C-2  A vertical actuator cannot right a cube lying on its side.
            → v.0 self-rights passively (low centre of mass + chamfered
              top edges, critical tilt raised 45° → 56°). Active
              righting moves to the reaction wheel (C-3).
       C-3  v.2 "actuated traction pads" replaced by a single
            REACTION WHEEL — one part gives yaw steering, swing
            momentum, and full topple recovery. Mounting volume is
            reserved in v.0 now.

  3. v.1 LONG-JUMP FINDING: at cycle 01's 15° bias, a 150mm jump costs
     ≈132 mJ. A "lean-then-launch" (tilt to 45° before firing) halves
     that to ≈66 mJ. v.1 should launch from an edge, not a face.

  4. FIRMWARE STATE MACHINE, safety interlocks and gesture packet
     format specified (Sections 05-06).

  5. SIGNAL BRIDGE to the live platform specified on the existing
     `/sync` SSE bus — one new event type, `cubiq_gesture`. (Section 07)

  6. TEST PLAN v0.2 replaces the single 500/500 gate with seven
     numbered gates (Section 09).

  7. USE CASE 02 — THE ENTANGLED PAIR: two cubes, two cities, one
     signal. The first CUBIQ™ use case that connects two people.
     (Section 11)

--------------------------------------------------------------------------------
02 // ARCHITECTURE CORRECTIONS
--------------------------------------------------------------------------------

  C-1  PIEZO BIAS → PIEZO NUDGE + PIEZO SENSE
  ──────────────────────────────────────────
  Cycle 01: "a piezoelectric bimorph strip, angle-mounted, fires a
  millisecond after actuator release to bias the leap 5-15° off
  vertical."

  Problem: a bimorph of the size that fits a 45mm cube produces on the
  order of 0.1-1 N with sub-millimetre to ~1mm tip travel — energy in
  the micro-joule range. The leap carries ≈47,000 µJ. And 1 ms after
  release the shell is already leaving the table; there is nothing left
  to push against. The bias element would do almost nothing.

  Correction: keep the Institute-named piezo — re-assign it to the two
  jobs it is excellent at:
    (a) THE NUDGE — a piezo disc bonded to the inner base plate,
        driven at 150-250 Hz, produces a tremor felt through the desk
        and inaudible at arm's length. The voice coil no longer has to
        fake sub-threshold motion; it stays reserved for liftoff.
    (b) PIEZO SENSE — four thin piezo film elements inside the feet.
        They read landing impact (time of touchdown, which foot first),
        and they read the operator's TAP on the shell or the desk. That
        makes the cube an input device for the first time — exactly the
        "haptic preference (pressure, duration, cadence)" signal QI·46
        expects at Month 12 (LOT_QI46_ENGINE.md line 757). The CQGS
        principle — "the object should feel the field it sits in" — is
        now a sensor, not a metaphor.

  Forward bias is moved into geometry: the plunger axis is canted 10°
  from vertical. Every full-amplitude launch therefore carries a fixed
  forward component; DIRECTION is chosen by which way the cube faces
  (v.0: set by hand / by where it lands; v.2: set by the reaction wheel).

  C-2  ACTIVE RIGHTING → PASSIVE SELF-RIGHTING (v.0)
  ─────────────────────────────────────────────────
  Cycle 01: "if the cube lands off-axis (tips past 25°), a corrective
  micro-pulse from the same actuator rights it."

  Problem: a vertical plunger fires along the cube's own axis. If the
  cube has tipped onto a side face, the plunger now points sideways and
  pushes against nothing. A single-axis jumper cannot right itself from
  a full topple.

  Correction for v.0 — make toppling rare and partial tilts self-correct:
    - Battery (the densest part) sits directly on the base plate. Target
      centre of mass 15mm above the base (a uniform cube sits at 22.5mm).
    - Tip-over begins when the COM passes over the pivot edge:
        uniform:      atan(22.5 / 22.5) = 45.0°
        v.0 target:   atan(22.5 / 15.0) = 56.3°
      Any landing that tilts the cube less than ≈56° rocks back flat on
      its own — no actuator, no energy.
    - Top four edges chamfered 4mm. A cube that does fully topple tends
      to roll onto its chamfer and is easy to set upright by hand.
    - IMU detects a topple (gravity vector >60° from base normal for >1s)
      and the cube reports TOPPLED: the pad LED shows amber, and the
      platform logs it. No more gestures until it is upright. A toppled
      cube is a safe cube.

  C-3  v.2 TRACTION PADS → REACTION WHEEL
  ──────────────────────────────────────
  Cycle 01 planned v.2 surface swings by turning two feet into actuated
  traction pads. That adds two actuators, depends heavily on the surface,
  and still cannot right a toppled cube.

  Correction: a single brushless reaction wheel (flywheel) on the
  vertical axis, plus — in v.2 — a brake. The pattern is proven in
  public robotics research (self-balancing and self-assembling cubes
  that use spinning wheels and sudden braking to pivot, roll and
  stand up).
    - Spin up / spin down  → yaw torque: the cube rotates in place to
      face any direction before a canted LEAP. Directed swings across
      the table = rotate → leap → rotate → leap.
    - Sudden brake         → angular impulse: the cube pivots over an
      edge (a "swing") or flips back onto its base from a topple.
    - v.0 implication: reserve a Ø30 × 8mm cylinder in the upper third
      of the shell and route its 3 motor phases now. v.0 ships with the
      volume filled by a mass-matched blank so v.0 and v.2 share a shell.

--------------------------------------------------------------------------------
03 // PHYSICS BUDGET
--------------------------------------------------------------------------------

  Constants: g = 9.81 m/s². Air drag ignored (≤1% at these speeds).
  Launch angle θ is measured from the horizontal; a 10° cant = 80°.

  3.1  TAKEOFF REQUIREMENTS PER GESTURE
  ─────────────────────────────────────
  GESTURE   MASS   TARGET                v_takeoff  PEAK   FLIGHT  E_shell
  ───────   ────   ──────                ─────────  ────   ──────  ───────
  HOP       120g   10mm rise, in place   0.44 m/s   10mm    90ms   12 mJ
  LEAP      120g   40mm forward @ 80°    1.07 m/s   57mm   215ms   69 mJ
  LEAP-15°  120g   40mm forward @ 75°    0.89 m/s   37mm   175ms   47 mJ
  v.1 JUMP   90g   150mm @ 75°           1.72 m/s  140mm   340ms  132 mJ
  v.1 JUMP   90g   150mm @ 45° (lean)    1.21 m/s   37mm   175ms   66 mJ

  Formulae:  h = v²/2g (vertical)   ·   R = v²·sin(2θ)/g   ·
             h_peak = v²·sin²θ/2g   ·   t_flight = 2·v·sinθ/g   ·
             E = ½·m·v²

  READING THE TABLE
    - The 10° cant (C-1) costs more energy per mm of forward travel than
      15° (69 vs 47 mJ for 40mm), but gives a taller, more readable arc
      and keeps the landing near-vertical, which is what makes passive
      self-righting (C-2) work. v.0 ships 10°; the cant insert is a
      replaceable part so 15° can be tested on the bench.
    - v.1 should not try to reach 150mm with a near-vertical launch.
      Tilting the cube onto an edge first (lean-then-launch) cuts energy
      in half and drops peak height from 140mm to 37mm — far safer on a
      desk shared with a coffee cup. Lean is produced in v.1 by the
      plunger's partial stroke; in v.2 by the reaction wheel.

  3.2  ACTUATOR SIZING (LEAP @ 10° cant, worst case)
  ─────────────────────────────────────────────────
  Topology chosen: PLUNGER-THROUGH-BASE. A Ø8mm foot extends through a
  central port in the base plate and pushes directly on the table. (The
  alternative — an internal mass that strikes an end-stop — passes on
  only m_reaction / m_total of the energy, ≈33% at 40g/120g, and is
  louder. Rejected.) The Qi receive coil becomes an annulus around the
  port.

    Stroke s                  8 mm
    Required accel a = v²/2s  1.15 / 0.016          = 72 m/s²
    Push time t = v/a         1.07 / 72             = 14.9 ms
    Force F = m(a + g)        0.120 × 81.5          = 9.8 N peak
    Mechanical power ≈ E/t    69 mJ / 14.9 ms       ≈ 4.6 W
    Electrical @ 20% eff.     ≈ 23 W for 14.9 ms    ≈ 0.35 J per LEAP

  → Voice-coil actuator class: ≥12 N peak, ≥10mm stroke, ≤25g moving
    mass. Commercially available in this envelope. A pre-loaded return
    spring retracts the plunger and holds it flush between gestures.

  3.3  POWER STAGE
  ────────────────
  A 23 W pulse is too sharp for a small LiPo to deliver cleanly. A
  supercapacitor buffer (≈0.5 F, charged to 5 V → 6.25 J stored) feeds
  the coil driver; one LEAP uses ≈6% of it. The battery refills the
  cap at <1 W in under a second. Bonus: the cap is the hard energy
  ceiling — the actuator physically cannot be driven harder than the
  cap allows, which is a safety property, not just an efficiency one.

  3.4  LANDING SHOCK
  ──────────────────
    Impact speed from 57mm peak   √(2·9.81·0.057)      = 1.06 m/s
    Elastomer foot travel         2 mm
    Deceleration                  1.06² / (2·0.002)    = 279 m/s² ≈ 28 g

  → Accelerometer range ±32 g (a ±16 g part has little headroom: harder
    surfaces or a missed foot exceed it and clip the landing signature). All boards potted or
    foam-backed; battery restrained on all six faces; ~30 g is a normal,
    repeated load, not an accident.

  3.5  ENERGY / BATTERY LIFE
  ──────────────────────────
    Battery                 300 mAh LiPo @ 3.7 V ≈ 1.1 Wh ≈ 4,000 J
    Standby (BLE advertise 1 Hz + IMU wake-on-motion + piezo sense)
                            ≈ 0.25 mW
    Gesture cost            NUDGE ≈ 0.05 J · HOP ≈ 0.06 J · LEAP ≈ 0.35 J
    Profile (heavy user)    20 NUDGE + 10 HOP + 3 LEAP per day ≈ 2.7 J/day
    Standby per day         0.25 mW × 86,400 s ≈ 21.6 J/day
    ───────────────────────────────────────────────────────────────
    Total ≈ 24 J/day  →  ≈ 165 days off the pad (theoretical)

  Standby, not motion, dominates. Design target: ≥30 days off the pad
  after real-world losses. In practice the cube lives on its pad.

--------------------------------------------------------------------------------
04 // REVISED v.0 STACK & BILL OF MATERIALS (DESIGN INTENT, NOT A QUOTE)
--------------------------------------------------------------------------------

  #   SUBSYSTEM            PART CLASS                         MASS   NOTE
  ──  ─────────            ──────────                         ────   ────
  1   Shell                Nano-ceramic composite, 1.2mm wall  28g   4mm top chamfers
  2   Base plate           Glass-filled nylon, Ø8 port         8g    holds feet + coil
  3   Jump actuator        Voice coil, ≥12 N, 10mm stroke     24g   10° cant insert
  4   Plunger + spring     Ti foot, Ø8, preloaded return        4g
  5   Nudge driver         Piezo disc Ø20, bonded to base       2g   C-1(a)
  6   Sense feet (×4)      Piezo film + elastomer, Shore 40A    3g   C-1(b)
  7   IMU                  6-axis, accel ±32 g, gyro ±2000°/s   <1g  geometric centre
  8   Cliff sensors (×2)   ToF, forward-down 45°, 20-80mm       1g   see Section 05
  9   MCU + radio          BLE 5.x SoC                          2g
  10  Energy               300 mAh LiPo + 0.5 F supercap       14g   on base, low COM
  11  Charging             Qi-class Rx annulus coil             4g
  12  Reaction-wheel bay   Mass-matched blank (v.2: BLDC+disc)  12g   C-3
  13  Wiring, PCB, potting                                     10g
  ───────────────────────────────────────────────────────────  ────
                                                    TOTAL     ≈113g   (target <120g)

  THE PAD (charging surface — cycle 01 Section 02)
    Qi-class transmitter · Wi-Fi + BLE bridge to lot-systems.com ·
    amber/white status LED · 180 × 180mm landing field with a 15mm
    raised lip. The lip is a second, mechanical edge guard: a LEAP from
    the pad centre travels 40mm; the lip is 90mm away. Even a
    mis-aimed LEAP lands on the pad, and the lip stops a slide.

--------------------------------------------------------------------------------
05 // SAFETY INTERLOCKS — HARD GATES IN FIRMWARE
--------------------------------------------------------------------------------

  Cycle 01 specified a forward-facing ToF on the base face. A sensor on
  the base face looks straight down at the table under the cube and
  cannot see an edge ahead. Revised: two ToF sensors on the front face,
  aimed 45° down, reading the table 20-80mm ahead. A drop-off reads as
  a sudden jump in range — the same "cliff sensor" principle household
  robot vacuums rely on.

  A gesture with liftoff (HOP, LEAP) fires only if ALL of these hold:

  ID    INTERLOCK              CONDITION TO FIRE
  ──    ─────────              ─────────────────
  S-01  LEVEL                  IMU tilt < 3° from gravity
  S-02  CLIFF                  Both cliff ToF ranges within ±5mm of
                               table baseline (no drop within 80mm)
  S-03  STILL                  No motion for 2 s (nobody is holding it)
  S-04  HAND-CLEAR             No touch on shell in last 2 s (piezo sense)
  S-05  ON-SURFACE             All 4 sense feet loaded
  S-06  ENERGY                 Supercap ≥ required gesture energy
  S-07  QUIET HOURS            Not inside operator's quiet window
                               (defaults to the platform's night mode)
  S-08  RATE                   ≤ 1 LEAP / 60 s · ≤ 6 liftoff gestures / hour
  S-09  NOT TOPPLED            No unresolved TOPPLED state

  On any failed interlock: downgrade to THE NUDGE (no liftoff), log the
  failed interlock ID. Never retry silently.

--------------------------------------------------------------------------------
06 // FIRMWARE — STATE MACHINE & GESTURE PACKET
--------------------------------------------------------------------------------

  6.1  STATES
  ───────────
     SLEEP ──(BLE packet / tap)──▶ AWAKE
     AWAKE ──(gesture queued)─────▶ ARMING  ──check S-01…S-09──┐
                                                               │
               ┌────── any fail ───────────────────────────────┤
               ▼                                               ▼ all pass
          DOWNGRADE (NUDGE)                               LAUNCH (plunger)
               │                                               │
               │                              FLIGHT (IMU free-fall < 0.3 g)
               │                                               │
               │                         LANDING (piezo feet + accel spike)
               │                                               │
               │                         VERIFY (tilt < 10° within 500 ms?)
               │                              │ yes               │ no, >60°
               ▼                              ▼                   ▼
            REPORT ◀──────────────────── REPORT              TOPPLED
               │                                       (reports, waits for hand)
               ▼
             SLEEP

  6.2  GESTURE PACKET (pad → cube, BLE, 12 bytes)
  ───────────────────────────────────────────────
    byte  0     version (0x02)
    byte  1     gesture  0=NUDGE 1=HOP 2=LEAP 3=SETTLE 4=ARRIVAL 5=PAIR
    byte  2     amplitude 0-255 (scaled to the gesture's energy ceiling)
    byte  3     repeat count (1-3)
    bytes 4-7   event id (truncated, for telemetry matching)
    bytes 8-11  CRC-32

  6.3  TELEMETRY (cube → pad → platform, after every gesture)
  ───────────────────────────────────────────────────────────
    event id · gesture requested · gesture performed · interlock failed
    (if any) · flight time ms · landing peak g · landing tilt ° ·
    displacement estimate mm · time to operator touch s (piezo sense,
    if the operator touches it within 10 min)

  "Time to operator touch" is the most important field. It is the
  first real-world, physical measure of whether a notification reached
  a person — and it is exactly the "cadence" QI·46 asks for at the
  Month-12 milestone.

  6.4  NEW GESTURE: THE ARRIVAL
  ─────────────────────────────
  Performed once, on first pairing, out of the box. Three HOPs of
  rising amplitude, a pause, then one LEAP toward whoever is holding the
  phone that paired it. Tone source: LOT_QI46_ENGINE.md line 458 — "My
  Quantum Cube arrived." → "Present. Celebratory. Specific to the
  milestone." The cube's first act is to say hello, once, and never
  again.

--------------------------------------------------------------------------------
07 // SIGNAL BRIDGE — HOW THE PLATFORM REACHES THE CUBE
--------------------------------------------------------------------------------

  The live server already pushes real-time events to every open client
  over Server-Sent Events: `GET /sync`, emitted with
  `sync.emit('<event>', payload)` (src/server/routes/api.ts). The pad
  is, to the server, just one more long-lived SSE client — no new
  transport, no new protocol, no polling.

    Index of Systems signal ──▶ sync.emit('cubiq_gesture', {...})
                                       │  (SSE over HTTPS)
                                       ▼
                         PAD (Wi-Fi) — authenticated as the operator
                                       │  maps payload → 12-byte packet
                                       ▼ (BLE)
                                     CUBE ── telemetry ──▶ PAD ──▶ POST
                                                         /api/cubiq/telemetry

  PROPOSED EVENT (no code shipped this cycle — spec only):

    cubiq_gesture {
      userId,                 // addressed to one operator only
      gesture: 'NUDGE' | 'HOP' | 'LEAP' | 'SETTLE' | 'PAIR',
      source:  'memory_ready' | 'badge_unlock' | 'assembly_phase'
             | 'entangled_partner' | 'arrival',
      rarity?: 'common' | 'uncommon' | 'rare' | 'legendary',
      eventId
    }

  MAPPING (unchanged from cycle 01, plus one row):
    memory_ready          → NUDGE
    badge_unlock common   → HOP      ·  rare and above → LEAP
    assembly_phase        → SETTLE
    entangled_partner     → PAIR     (new — Use Case 02)

  Privacy rule: the event carries a class and a rarity, never content.
  The cube never knows WHAT the memory question is or WHICH badge — only
  that something is ready. The pad stores nothing beyond the last 50
  telemetry records.

  NEXT-CYCLE CODE TASK (not done this cycle): add the `cubiq_gesture`
  emit points beside the existing badge-unlock and memory paths, plus a
  browser "virtual cube" — a small CSS 3D cube that performs the
  gestures on screen — so the whole signal path can be tested before
  any hardware exists.

--------------------------------------------------------------------------------
08 // UPDATED ROADMAP
--------------------------------------------------------------------------------

  v.0  CONTROLLED HOP         plunger-through-base, 10° cant, piezo
                              nudge+sense, passive self-righting, cliff
                              ToF, pad with lip, `cubiq_gesture` bridge
  v.1  LONG JUMP ≥150mm       lean-then-launch from an edge, 90g shell,
                              ≈66 mJ budget (Section 3.1)
  v.2  SURFACE SWINGS         reaction wheel + brake in the reserved bay
                              (C-3): rotate-leap-rotate traverses, edge
                              pivots, active topple recovery
  v.3  LEVITATION (research)  unchanged from cycle 01: (a) phased
                              ultrasonic array in the pad; (b) active
                              electromagnetic array in the pad + magnet
                              in the cube. Cycle 02 note: path (a) is
                              realistically limited to very light
                              objects; at ~100g, path (b) — magnetic,
                              closed-loop, pad-powered — is the only
                              credible route. The pad-as-surface choice
                              from cycle 01 is what keeps it open.

--------------------------------------------------------------------------------
09 // TEST PLAN v0.2 — GATES BEFORE v.0 CAN CLOSE
--------------------------------------------------------------------------------

  G-1  ACTUATOR BENCH     Plunger on a load cell: ≥12 N peak, 10,000
                          cycles, <5% force drift.
  G-2  HOP ACCURACY       500 HOPs, rise 10mm ±3mm, landing within
                          ±10mm of start, 0 topples.
  G-3  LEAP ACCURACY      200 LEAPs on wood, glass, laminate: 40mm
                          ±15mm forward, ≥98% land flat.
  G-4  CLIFF GATE         100/100 approaches to a real table edge from
                          10 angles: 0 liftoffs within 80mm of edge.
  G-5  SELF-RIGHTING      Tilt-release from 0-55° in 5° steps ×20:
                          100% return flat.
  G-6  SHOCK              2,000 LEAP landings: 0 board, battery or
                          solder failures; IMU calibration drift <0.5°.
  G-7  END-TO-END         Real badge unlock on a staging account →
                          SSE → pad → cube gesture in <2 s, 100/100.

  Cycle 01's single "500/500 hop-and-recover" gate is now G-2 + G-5.

--------------------------------------------------------------------------------
10 // RISK REGISTER
--------------------------------------------------------------------------------

  R-1  NOISE        A LEAP landing on glass may be louder than a chime —
                    which would break the "felt, not heard" principle.
                    Mitigation: Shore 40A feet, landing telemetry, cap on
                    LEAP frequency (S-08). Measure in G-3.
  R-2  MASS CREEP   113g estimate has ~7g margin. Every added part must
                    pay for itself. Mass is reviewed every cycle.
  R-3  CERAMIC SHELL Ceramic is brittle under repeated 30 g shock.
                    Mitigation: composite (not monolithic) ceramic over
                    a polymer inner frame; test in G-6.
  R-4  PETS / CHILDREN A moving object attracts hands and paws. S-03 and
                    S-04 block launch when the cube was just touched;
                    the plunger's energy is capped by the supercap.
  R-5  NOTIFICATION FATIGUE A cube that hops too often becomes a toy,
                    then an annoyance, then a drawer object. S-08 rate
                    limit plus QI·46 learning from "time to operator
                    touch" — if the operator stops touching it, the cube
                    hops less.

--------------------------------------------------------------------------------
11 // CONSUMER USE CASE — CYCLE 02
--------------------------------------------------------------------------------
  (Also appended to Section 07 of the parent document, per its
   append-only rule.)

  USE CASE 02 — THE ENTANGLED PAIR                          2026-12-20
  ─────────────────────────────────────────────────────────────────
  Operator profiles: a father, 68, Legacy tier, living alone in Riga,
  and his daughter, 34, Usership tier, in Lisbon. Both Month 12+, both
  with a Quantum Cube on their pad. On each other's public profile
  (lot-systems.com/u/name) they have accepted a QUANTUM ENTANGLEMENT —
  the readable relationship already named in LOT-CUBIQ-VISION.md,
  Section 03. Each opted in to one signal only: "my partner finished
  their evening self-care."

  The problem it solves is not information. They speak on Sundays. The
  problem is the six days between, when the only way to know he is all
  right is to send a text — which feels like checking up on him, and
  which he answers with a thumbs-up he would rather not have to type.

  21:40, Riga. The father finishes his 7-minute evening cubic — mood
  logged, memory answered, self-care checked. Nothing in that session
  is shared. Only its completion is.

  21:40, Lisbon (20:40 local). On a shelf by the daughter's front door,
  her cube performs THE PAIR: one soft HOP, a pause, a second smaller
  HOP — the shape of two heartbeats. No screen lights up. No message
  arrives. She is taking off her coat; she sees it from the corner of
  her eye and knows, without reading anything, that her father is home,
  upright, and looking after himself today.

  She taps the top of her cube twice. Piezo sense (Section 02, C-1(b))
  reads the tap; the platform carries it back as an
  `entangled_partner` signal. In Riga, his cube performs THE SETTLE —
  two seconds of still, pressing presence on the desk under his hand.
  He feels it. He does not need to type anything back.

  Night three, he skips his session. Her cube stays still. The
  stillness is the information. She calls him — not because an app
  told her to worry, but because the cube, for once, did not hop.

  WHY ONLY THE CUBE CAN DO THIS
    - A push notification saying "Dad completed self-care" is
      surveillance in text form. A hop is a presence.
    - The signal is binary and contentless by design (Section 07
      privacy rule) — the cube cannot leak more than "done."
    - It reuses only v.0 hardware: HOP, SETTLE and piezo-tap sense.
      No locomotion, no levitation — the smallest true thing, again.
    - It is the first CUBIQ™ case where the cube is both OUTPUT and
      INPUT, closing the QI·46 Month-12 loop between two people rather
      than between one person and a server.
    - It is "the fathers and mothers feel of being needed"
      (LOT-CUBIQ-VISION.md, Section 04) made into an object on a shelf.

  REQUIREMENTS THIS USE CASE ADDS TO v.0
    U2-1  Gesture byte 5 = PAIR (two-heartbeat HOP pattern).
    U2-2  Piezo double-tap recognition (two taps, 150-500 ms apart).
    U2-3  `entangled_partner` source in the `cubiq_gesture` event; mutual
          opt-in on both profiles; either side can revoke instantly.
    U2-4  Quiet hours (S-07) are evaluated in the RECEIVER's time zone.
    U2-5  No "missed" indicator. A day without a signal produces no
          motion and no light. Absence is never dramatised.

--------------------------------------------------------------------------------
12 // OPEN QUESTIONS FOR S-2
--------------------------------------------------------------------------------

  Q-1  Cant angle: ship 10° (taller, safer landing) or 15° (≈30% less
       energy for the same LEAP)? Recommendation: 10° for v.0.
  Q-2  Pricing: CQGS snapshot row 34 bundles Cube sync with the
       $399/mo priority tier; LOT-CUBIQ-VISION lists Usership at
       $99/mo. Which tier receives the cube at Month 12?
  Q-3  Entanglement scope: should THE PAIR be limited to one partner per
       cube in v.0 (recommended — keeps it intimate and unambiguous)?
  Q-4  Next cycle: approve building the browser "virtual cube" and the
       `cubiq_gesture` emit points (Section 07) as the first code
       deliverable of CUBIQ™ hardware work?

--------------------------------------------------------------------------------
13 // CYCLE LOG
--------------------------------------------------------------------------------

  CYCLE  DATE        DOCUMENT                              USE CASE
  ─────  ──────────  ────────────────────────────────────  ─────────────────
  01     2026-07-28  LOT-CUBIQ-QUANTUM-CUBE-v0.md          01 Desk Migration
  02     2026-12-20  LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md      02 Entangled Pair

  Next cycle reads this table first, then both documents above.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R02
================================================================================
