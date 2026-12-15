================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-DEV-CYCLE-02
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Cycle 02 Report
          Physics Budget · Architecture Corrections · Firmware · Test Plan
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-15
VERSION:  0.2 — ENGINEERING BASELINE
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (v0.1, 2026-07-28)
STATUS:   v.0 — PRE-HARDWARE · BENCH RIG READY TO BUILD
================================================================================

--------------------------------------------------------------------------------
00 // READING LOG — WHAT THIS CYCLE WAS BUILT ON
--------------------------------------------------------------------------------

Read in full before writing, per the rule set in the parent document:

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md       (cycle 01 — own prior work)
    The v.0 spec: 45mm cube, <120g, voice-coil reaction mass, piezo bias
    element, IMU landing recovery, ToF edge gate, four-gesture language
    (NUDGE / HOP / LEAP / SETTLE), v.0→v.3 roadmap, Use Case 01.

  docs/corporate/LOT-CUBIQ-VISION.md
    CUBIQ® as the anti-feed; §05 physical products as "the completion
    of the cubic."

  docs/corporate/LOT-CUBIQ-OPERATOR.md
    §03 Index of Systems — 15 signal sources, 7 badge rarity tiers,
    chakra state, assembly phases (dormant → awakening → forming →
    assembled → integrated). These are the inputs the cube reacts to.

  docs/corporate/LOT_QI46_ENGINE.md
    Quantum Cube as Month-12 delivery milestone; hardware feedback
    signal "haptic preference — pressure, duration, cadence" (§3.3);
    bioelectric domain vocabulary: piezoelectric, nano-ceramic.

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md
    "Quantum Cube — bioelectric hardware, haptic feedback, nano-ceramic,
    piezoelectric"; "$399/mo priority with Quantum Cube sync";
    "Quantum Cube Hardware — Month 12+ — PLANNED".

  docs/corporate/LOT_ROBOTICS_COSMO.md
    COSMO® robotics line. Confirms the boundary: COSMO® is the robot that
    carries an owner's behavioral profile; CUBIQ™ is a notification body.
    CUBIQ™ shares its safety doctrine (no activation without a verified
    LOT profile) — adopted below as gate G-06.

  src/client/stores/selfAssembly.ts
    The software Quantum Cube already exists as the "system heartbeat"
    narrative ("Quantum Cube dormant. Send the first signal — assembly
    begins with you."). The hardware's SETTLE gesture is wired to the same
    assembly-phase transitions this store computes.

Nothing has been built in hardware yet. No commits touched CUBIQ™ between
cycle 01 (2026-07-28) and this cycle. This cycle therefore does what a
second engineering pass should do: put numbers under every claim in v0.1,
correct what the numbers break, and turn the spec into something a bench
can be built from.

--------------------------------------------------------------------------------
01 // CYCLE 02 SUMMARY
--------------------------------------------------------------------------------

  1. PHYSICS BUDGET CLOSED for HOP and LEAP (§02). Both are achievable
     with one voice-coil and a 35g reaction mass. The LEAP is ~4× the
     energy of the HOP, not 2×, because a 40mm displacement at a steep
     launch angle demands a ~37mm rise.

  2. TWO CORRECTIONS to v0.1 (§03):
     C-01  The jump stroke runs UPWARD (mass fires up, strikes the top
           cap). v0.1 wording "drives the mass downward against the base"
           would push the cube into the table, not off it.
     C-02  The piezo bimorph cannot steer a jump. Forward bias now comes
           from tilting the actuator axis 15° inside the body. The piezo
           is reassigned to the job it is actually good at: THE NUDGE.

  3. MASS BUDGET: 105.5g designed, 14.5g margin under the 120g cap (§04).

  4. POWER: supercapacitor pulse bank + 150mAh LiPo. A LEAP costs
     <1 J electrical; the battery carries ~2,000 J (§05).

  5. NEW FINDING — PAD DRIFT. Every HOP moves the cube ~10mm forward. A
     single-coil Qi pad loses the cube after one LEAP. Decision: the
     charging pad becomes a multi-coil surface (§06). This is also the
     first physical step toward the v.3 levitation surface.

  6. FIRMWARE state machine, BLE gesture protocol, and pad-as-hub
     signal path specified (§07–§08).

  7. TEST PLAN T-01…T-10 and BENCH BUILD PLAN B0–B3 (§10–§11).

  8. NEW CONSUMER USE CASE 02 — THE QUIET HOUSE (§13). Also appended to
     the parent document §07, per its rule.

--------------------------------------------------------------------------------
02 // PHYSICS BUDGET — HOP AND LEAP
--------------------------------------------------------------------------------

Model: internal reaction mass m_r is accelerated along the actuator axis
over stroke s, then strikes an elastomer stop on the top cap. The strike
is treated as fully inelastic (worst case). Momentum m_r·v_r becomes the
momentum of the whole cube, M·v. All numbers use the 120g cap (worst
case), not the 105.5g design mass.

  CONSTANTS
    M    = 0.120 kg      total mass (cap)
    m_r  = 0.035 kg      reaction mass (tungsten-loaded moving magnet)
    s    = 0.008 m       usable acceleration stroke
    g    = 9.81 m/s²
    θ    = 15°           actuator axis tilt from vertical (see C-02)

  THE HOP — target rise h = 10mm
    Liftoff speed     v   = √(2gh)            = 0.443 m/s
    Momentum          p   = M·v               = 0.053 kg·m/s
    Mass speed        v_r = p / m_r           = 1.52 m/s
    Mass accel        a   = v_r² / 2s         = 144 m/s²
    Coil force        F   = m_r(a + g)        ≈ 5.4 N
    Stroke time       t   = v_r / a           ≈ 10.5 ms
    Mass KE           E_r = ½·m_r·v_r²        = 0.040 J
    Transfer eff.     m_r / M                 = 29%
    Forward drift     2·v²·sinθ·cosθ / g      ≈ 10 mm  (lands "in place")

  THE LEAP — target horizontal displacement 40mm at θ = 15°
    Range R = v²·sin(2·(90°−θ)) / g  →  v = √(R·g / sin150°)
    Liftoff speed     v                       = 0.886 m/s
    Peak rise         (v·cosθ)² / 2g          ≈ 37 mm
    Momentum          p                       = 0.106 kg·m/s
    Mass speed        v_r                     = 3.04 m/s
    Mass accel        a                       = 578 m/s²
    Coil force        F                       ≈ 20.6 N
    Stroke time       t                       ≈ 5.3 ms
    Mass KE           E_r                     = 0.162 J   (4.0× HOP)
    Landing speed     ≈ 0.89 m/s — absorbed by elastomer feet (T-06)

  WHAT THE NUMBERS SAY
    - HOP is comfortably inside small voice-coil territory (~5N).
    - LEAP needs ~20N peak for ~5ms. Achievable with a short-duration
      overdrive pulse (5–6A) from a supercapacitor, at the edge of what
      an ~18g actuator can do without coil overheating. This is RISK R-01.
      Fallback: spring-assist — a preload spring stores part of the LEAP
      energy, cocked slowly by the coil at low current between gestures.
    - v.1 LONG JUMP (>150mm) at a fixed 15° axis would need a ~140mm
      rise (v ≈ 1.72 m/s, ~4× LEAP momentum). That is not a tuning
      problem; it is a geometry problem. v.1 needs a launch angle near
      45° (range-optimal: 150mm at v = 1.21 m/s, rise ≈ 37mm — the same
      rise as today's LEAP). See §09: "tip-and-fire."

--------------------------------------------------------------------------------
03 // CORRECTIONS TO v0.1
--------------------------------------------------------------------------------

  C-01  STROKE DIRECTION
    v0.1 §03: "drives a spring-loaded internal reaction mass downward
    against the base face … the shell leaps."
    Correct sequence: the mass rests (or is cocked) LOW, then is fired
    UPWARD and strikes the TOP cap. While the mass accelerates upward,
    its reaction presses the shell into the table — the table supplies
    the external force. At the strike, upward momentum passes to the
    whole body and it leaves the surface. A mass driven downward into
    the base only pushes the cube harder into the desk.
    The v0.1 intent ("spring-loaded") survives as the spring-assist
    fallback (R-01): spring cocked downward, released upward.

  C-02  WHERE FORWARD BIAS COMES FROM
    v0.1 §03 assigned forward bias to an angle-mounted piezo bimorph
    firing after actuator release. A bimorph moves microns with
    millinewton forces; it cannot redirect a 0.1 kg·m/s impulse.
    Forward bias needs a horizontal external force, and only the table
    can supply it — through friction, during the stroke.
    v0.2 design: the voice-coil axis is fixed at 15° from vertical,
    leaning toward the cube's FRONT face. During the stroke the shell is
    pushed back-and-down; elastomer feet (μ ≈ 0.6–0.9) hold it, since
    μ > tan15° ≈ 0.27. The strike then sends the cube forward-and-up.
    The piezo element STAYS — LOT Institute lineage (QI·46 §"bioelectric
    domain": piezoelectric mechanics) — but as the NUDGE transducer:
    a 150–250Hz tremor bonded to the base plate, coupled through the feet
    into the desk. That is the job piezo does best: felt, not seen.

  WHAT DOES NOT CHANGE
    Form factor, mass cap, IMU recovery, ToF edge gate, the four-gesture
    language, the v.0→v.3 roadmap, the QI·46 feedback loop.

--------------------------------------------------------------------------------
04 // MASS BUDGET (DESIGN, v0.2)
--------------------------------------------------------------------------------

  ITEM                                         MASS (g)   NOTE
  ────                                         ────────   ────
  Shell — nano-ceramic composite, 1.0mm wall     23.0     ~12 cm³ @ 1.9 g/cm³
  Reaction mass — W-loaded moving magnet         35.0     the engine
  Voice-coil stator, coil, guide, top stop       18.0     15° axis
  Supercapacitor pulse bank (0.5F, 5.5V)          4.0     stacked coin
  LiPo pouch, 150 mAh                             3.5     no coin cells
  Main PCB — MCU (BLE SoC), IMU, drivers          6.0
  ToF sensors ×4 (one per side face, angled)      1.0     edge cone, all sides
  Qi receive coil + ferrite                       5.0     base face
  Piezo disc + boost driver                       2.0     NUDGE
  Elastomer feet ×4, frame, fasteners             8.0
  ─────────────────────────────────────────────  ─────
  TOTAL                                          105.5
  MARGIN TO 120g CAP                              14.5

  Reaction-mass ratio at design mass: 35 / 105.5 = 33%. Every gram removed
  from the shell raises jump height for free — the shell is the first
  target for v.1's <90g goal.

  NOTE ON v0.1 §03 EDGE GATE: v0.1 specified one forward-facing ToF. Pad
  drift (§06) and the 15° axis make the cube's heading matter, but a
  person can rotate it by hand at any time. v0.2 brings the multi-
  directional edge cone (originally v.2) forward into v.0 — four sensors,
  +1g, no reason to wait.

--------------------------------------------------------------------------------
05 // POWER BUDGET
--------------------------------------------------------------------------------

  STORAGE
    LiPo 150 mAh × 3.7 V                    ≈ 0.55 Wh ≈ 2,000 J
    Supercap 0.5 F charged to 5.0 V         ≈ 6.25 J  (pulse reservoir)

  COST PER GESTURE (electrical, est. 15–20% coil efficiency + drive loss)
    NUDGE    piezo, 800 ms                   ≈ 0.05 J
    HOP      5.4 N, 10.5 ms                  ≈ 0.25 J
    LEAP     20.6 N, 5.3 ms                  ≈ 0.9 J
    SETTLE   low hold current, 2 s           ≈ 0.4 J
    RECOVER  corrective pulse (if needed)    ≈ 0.25 J

  STANDBY
    BLE connected, 1 s interval, IMU wake-on-motion, ToF off: ~60 µA
    → ~100 days of pure standby on 150 mAh.

  A heavy notification day (20 NUDGE, 10 HOP, 3 LEAP, 4 SETTLE, 5 RECOVER)
  costs ~8 J — 0.4% of battery. Energy is not the constraint. Peak
  current is, which is why the supercap exists: the LiPo trickles the
  supercap between gestures; the supercap delivers the 5–6A spike.

  RECHARGE OF PULSE BANK: 0 → 5V in ~3 s at 1 A. This sets the minimum
  spacing between LEAPs (and is a useful anti-spam floor, see §08).

--------------------------------------------------------------------------------
06 // NEW FINDING — PAD DRIFT AND THE MULTI-COIL SURFACE
--------------------------------------------------------------------------------

  PROBLEM
    v0.1 §02 made the Qi charging pad "the table." With a 15° axis, every
    HOP drifts the cube ~10mm toward its front face; every LEAP ~40mm.
    A single Qi coil tolerates ~5–8mm misalignment. After one LEAP the
    cube is no longer charging, and v.0 has no way to walk back (yaw and
    directed travel are v.2).

  DECISION D-04 — THE PAD BECOMES A SURFACE
    The v.0 pad is a 200 × 120mm multi-coil tile (3×2 overlapping coil
    array, coil-select by foreign-object/load sensing). The cube charges
    anywhere on it. The pad's raised 3mm lip is also the physical edge
    the ToF cone is tuned against — a known edge, always present.

  WHY THIS MATTERS BEYOND CHARGING
    v0.1 §06 named two levitation directions: (a) a phased ultrasonic
    array in the table surface, (b) a servo-controlled electromagnet
    array in the table surface. Both require the surface to be an
    ACTIVE ARRAY under the cube. D-04 makes the pad an array of coils
    from v.0 onward. It cannot levitate anything — but the mechanical
    envelope, the coil-select electronics, the cube-position sensing,
    and the industrial design of "the cube lives on an active tile" are
    all established three versions early. This is the first concrete
    piece of v.3 that exists in v.0.

  OPERATOR BEHAVIOR
    Drift is also a feature. Over a day, the cube's position on the tile
    is a physical record of how many times it reached for the operator.
    The pad reads cube position (coil load map) and reports it as
    telemetry: "displacement-since-reset" is a free, honest attention
    metric. The operator resets it by moving the cube back — a small
    ritual, not a chore.

--------------------------------------------------------------------------------
07 // FIRMWARE — GESTURE STATE MACHINE
--------------------------------------------------------------------------------

  STATES
    SLEEP ──(BLE cmd / pad wake)──▶ IDLE
    IDLE ──(gesture cmd)──▶ ARMING
    ARMING  runs the PRE-FIRE GATES; any failure → DEGRADE
    FIRE    coil pulse profile for the gesture (open-loop, 5–11 ms)
    FLIGHT  IMU free-fall detect (|a| < 0.3 g); flight time measured
    LAND    impact spike detected; settle window 150 ms
    RECOVER if tilt > 25°: corrective pulse, max 2 attempts, then
            FAULT_TIPPED (report, stop all motion gestures)
    REPORT  telemetry packet → hub
    DEGRADE substitute the next-lower gesture (LEAP→HOP→NUDGE); report why
    IDLE

  PRE-FIRE GATES (all must pass for HOP / LEAP)
    G-01  Upright: gravity vector within 5° of body Z
    G-02  Level surface: no tilt drift over last 2 s
    G-03  Edge clear: all four ToF > 20mm beyond projected landing point
          (projected from gesture + current heading)
    G-04  Not held: no motion in last 2 s, no hand-proximity on ToF
          (a cube in a hand gets NUDGE only — never a jump)
    G-05  Pulse bank ≥ required energy (§05)
    G-06  Paired to a verified LOT profile (COSMO® doctrine: no
          activation without one). Unpaired cube moves for nobody.
    G-07  Quiet window not active (§08)

  The edge gate (G-03) remains the hard ship gate from v0.1: 100/100
  edge-approach trials with zero off-surface landings (T-04).

--------------------------------------------------------------------------------
08 // SIGNAL PATH AND GESTURE PROTOCOL
--------------------------------------------------------------------------------

  PATH (v.0)
    lot-systems.com server
        │  server-sent events (the platform already streams via SSE)
        ▼
    PAD (hub) — Wi-Fi + BLE SoC inside the multi-coil tile
        │  BLE GATT
        ▼
    CUBE — executes gesture, returns telemetry
        │
        ▼
    PAD → server: haptic-preference signal into QI·46 Calibration Loop

    Rationale: the pad is always powered and always on the desk; the
    cube is a battery body that should sleep. The browser is never in
    the loop, so notifications arrive with the laptop closed — which is
    the entire point of Use Case 01 and Use Case 02.

    Bench-only path: Web Bluetooth from a desktop browser straight to
    the cube, for B1/B2 testing before the pad exists.

  GATT SERVICE "CUBIQ-G" (proposed, v0.2)
    GESTURE (write)      [id:u8][amplitude:u8 0–255][seq:u16][flags:u8]
                          id: 1 NUDGE · 2 HOP · 3 LEAP · 4 SETTLE · 0 STOP
                          flags: bit0 allow-degrade, bit1 ignore-quiet
                          (bit1 honored only for operator-initiated tests)
    TELEMETRY (notify)   [seq:u16][result:u8][flight_ms:u16]
                          [land_tilt_deg:u8][recover_count:u8]
                          [batt_pct:u8][bank_mv:u16][gate_fail_mask:u8]
    PREFS (read/write)   quiet window, max gestures/hour, amplitude cap
    CONTACT (notify)     operator touched/lifted cube within 10 s of a
                          gesture → "acknowledged" (closes the loop)

  SIGNAL → GESTURE MAP (extends v0.1 §04 with Index of Systems sources)
    SIGNAL (Index of Systems)                     GESTURE
    ─────────────────────────                     ───────
    memory: question ready                         NUDGE
    badges: common / uncommon                      HOP (amp 60%)
    badges: rare / epic                            LEAP
    badges: legendary / mythic / cosmic            LEAP + SETTLE
    assembly: phase transition (selfAssembly.ts)   SETTLE
    selfcare: streak at risk (evening, no log)     NUDGE ×2, 4 s apart
    cohort: resonance ping                         HOP (amp 40%)
    anything else                                  nothing — the cube is
                                                    not a mirror of the feed

  RATE DOCTRINE (anti-feed, enforced in pad firmware, not just server)
    - Max 6 motion gestures per hour; NUDGE does not count.
    - Max 1 LEAP per 20 minutes.
    - Unacknowledged gestures do NOT repeat. One invitation, then silence.
    - Quiet window defaults to the operator's circadian pattern from the
      Index (sleep window), editable in PREFS.
    A notification device that escalates when ignored is a feed. This one
    does not escalate.

--------------------------------------------------------------------------------
09 // ROADMAP UPDATE (DELTAS ONLY)
--------------------------------------------------------------------------------

  v.0   unchanged scope; edge cone moved from v.2 into v.0 (§04);
        multi-coil pad added (D-04).

  v.1   LONG JUMP — now has a mechanism: TIP-AND-FIRE.
        A small eccentric mass on a micro gear-motor shifts the CoM so the
        cube rests leaned on its front edge (two feet + edge bumper),
        rotating the 15° actuator axis to ~45° from vertical. Fire from
        the lean. Range-optimal launch: 150mm at v ≈ 1.21 m/s, ~37mm rise
        (same rise as v.0 LEAP, so landing shock is already characterized).
        Momentum needed 0.145 kg·m/s at 120g → v_r ≈ 4.1 m/s: still
        beyond v.0 coil; v.1 needs either the <90g shell (→ v_r ≈ 3.1 m/s,
        ≈ v.0 LEAP) or spring-assist. The <90g target from v0.1 is now
        a derived requirement, not a wish.

  v.2   SWING / TABLE-WALK — the eccentric mass from v.1 doubles as a
        reaction mass for small yaw corrections (spin it, the body
        counter-rotates). Two actuators (axial coil + eccentric) give
        heading + hop = directed travel, and RETURN-TO-PAD (cancels
        §06 drift). Pad coil-load map gives absolute position.

  v.3   LEVITATION — research track unchanged; D-04 places the active
        array under the cube from v.0. Research question for the LOT
        Institute recorded: can a 3×2 coil tile, re-wound and driven as
        an electromagnet array, stabilize a magnet-bearing cube of
        <90g at a 2–5mm gap? (Earnshaw: requires active feedback or
        diamagnetic stabilization. Not a promise; a question.)

--------------------------------------------------------------------------------
10 // TEST PLAN — v.0 GATES
--------------------------------------------------------------------------------

  ID    TEST                         METHOD                        PASS
  ──    ────                         ──────                        ────
  T-01  Mass speed v_r               bench rig, high-speed video   HOP ≥1.5,
                                     (≥240 fps), 20 shots           LEAP ≥3.0 m/s
  T-02  Hop height / drift           shelled unit, grid backdrop   h 10±3mm,
                                                                    drift ≤15mm
  T-03  LEAP displacement            3 surfaces (wood, glass,      30–50mm,
                                     laminate)                      9/10 per surface
  T-04  Edge gate                    approach pad lip and desk     100/100,
                                     edge from 4 headings           zero falls
  T-05  Landing recovery             500 HOP+LEAP cycles           500/500 upright
                                                                    after ≤2 pulses
  T-06  Landing shock / drop         1m drop ×10 onto wood         no cracks,
                                                                    no re-cal needed
  T-07  Coil thermal                 LEAP every 3 s ×30            coil < 85°C
  T-08  Acoustic                     1m, A-weighted                NUDGE <25 dBA,
                                                                    HOP <40 dBA
  T-09  NUDGE perceptibility         10 people, palm on desk at    ≥8/10 feel it,
                                     30cm, blind trials             ≤2/10 hear it
  T-10  Held-cube safety             cube in hand, send LEAP       0/50 jumps
                                                                    (degrades)

  v.0 CLOSES when T-01…T-10 pass AND the v0.1 gate holds: 500/500
  hop-and-recover cycles, zero off-surface landings, zero actuator
  failures.

--------------------------------------------------------------------------------
11 // BENCH BUILD PLAN
--------------------------------------------------------------------------------

  B0  ACTUATOR RIG — off-the-shelf linear voice-coil, 35g brass/tungsten
      slug on a linear guide, bench supply + supercap, MCU pulse driver.
      No shell. Output: measured v_r vs. pulse current/width (T-01).
      This alone retires R-01 or triggers spring-assist.

  B1  PRINTED CUBE — SLA resin shell at 45mm, B0 actuator at 15°,
      breakout IMU + ToF, LiPo. Tethered or Web Bluetooth control.
      Output: T-02, T-03, T-05 first data; landing behavior on real desks.

  B2  INTEGRATED PCB — custom board (BLE SoC, IMU, 4× ToF, H-bridge,
      supercap charger, Qi receiver, piezo boost). Firmware §07 complete.
      Output: T-04, T-07, T-08, T-09, T-10.

  B3  CERAMIC SHELL + PAD — nano-ceramic composite shell (mass-critical),
      multi-coil pad with Wi-Fi hub, SSE path live against a staging
      endpoint. Output: full v.0 gate run; first 5 units to S-2 desk.

  Indicative prototype BOM at qty 10 (B2/B3): cube USD 90–140, pad USD
  60–90. Not a price; a planning number.

--------------------------------------------------------------------------------
12 // RISK REGISTER AND OPEN QUESTIONS FOR S-2
--------------------------------------------------------------------------------

  RISKS
  R-01  LEAP force (~20N) at edge of an 18g voice-coil.
        → B0 measures it first. Fallback: spring-assist.        [HIGH]
  R-02  Strike noise — inelastic top-stop impact is a "clack."
        → Tuned elastomer stop; T-08.                             [MED]
  R-03  Ceramic shell brittleness vs. repeated landings.
        → T-06; polymer-ceramic composite, not pure ceramic.      [MED]
  R-04  Surface variance — glass is slippery; μ may fall below
        tan15° on wet/polished glass → shell slides during stroke.
        → T-03 on glass; pad surface is the reference surface.    [MED]
  R-05  Desk clutter — cup, pen, plant on the pad.
        → G-03 treats any ToF return as an edge; degrades to NUDGE. [LOW]
  R-06  Over-notification creep from server-side feature pressure.
        → Rate doctrine enforced in PAD FIRMWARE, not server.     [LOW]

  OPEN QUESTIONS (need an S-2 decision, nothing blocks B0)
  Q-01  Pad size — 200×120mm (desk tile) or 300×300mm (table tile,
        room for v.2 walking)? Recommendation: 200×120 for v.0.
  Q-02  Shell color/finish options beyond LOT® black at v.0? 
        Recommendation: black only until B3.
  Q-03  Delivery milestone — keep Month 12 (QI·46) or offer v.0 earlier
        to Usership $399/mo as a bench-unit program? Recommendation:
        5-unit S-2 desk program first; no subscriber units before v.0 closes.

--------------------------------------------------------------------------------
13 // CONSUMER USE CASE 02 — THE QUIET HOUSE                     2026-12-15
--------------------------------------------------------------------------------

  Operator profile: Usership tier, 8 months in. Hard of hearing since
  childhood; reads lips, uses captions everywhere, keeps phone
  notifications on vibrate-only and still misses most of them because
  the phone is face-down in another room. Parent of a 5-month-old. Works
  from the kitchen table during the baby's naps — two windows a day,
  roughly 70 minutes each, in a house that must stay silent.

  THE PROBLEM TODAY
  Every notification system this operator owns is built on sound, with
  vibration as an afterthought. A chime is useless to them and dangerous
  to the nap. A phone buzz is felt only if the phone is on their body.
  Their self-care log suffers most: the evening streak breaks not from
  lack of will but because the reminder never reached them.

  WITH CUBIQ™ v.0
  The multi-coil tile sits at the corner of the kitchen table. The cube
  sits on it. The operator's quiet window (§08) is not their sleep —
  it is the baby's naps, set once in PREFS, with motion gestures
  allowed but amplitude capped at 50%. Sound budget is the hard limit;
  T-08's numbers are the reason this works.

  13:40 — The Memory Engine has a question ready. The cube performs
  THE NUDGE: piezo tremor through the table at ~200Hz. Silent to the
  room (T-09: heard by ≤2 in 10 people with normal hearing, at 1m).
  The operator's forearm is on the table. They feel it the way you feel
  someone sit down next to you on a bench. They finish their paragraph,
  touch the cube — CONTACT acknowledges — and answer the question
  later.

  15:05 — A rare badge unlocks from work they did that morning. Quiet
  window active, amplitude cap 50%: LEAP degrades to HOP (§07 DEGRADE).
  The cube lifts 5mm, drifts a few millimeters forward, and lands on its
  elastomer feet. In their peripheral vision — where, for someone who
  lives by sight, most of the world's signals already arrive — the
  small black object moved. No sound reached the crib.

  20:30 — No self-care log yet; streak at risk. NUDGE ×2, four seconds
  apart. The operator is clearing the table. Hand on the wood, they feel
  it, log in under a minute. The streak holds. The cube does not ask
  again if they had ignored it — one invitation, then silence.

  WHY THIS USE CASE MATTERS FOR v.0
  - It is the first use case where MOTION is not a nicer alternative to
    sound — it is the only channel that works. For deaf and hard-of-
    hearing operators, CUBIQ™ is an accessibility device before it is a
    luxury object.
  - It hard-tests the doctrine: silence (T-08), perceptibility (T-09),
    degrade-not-skip (§07), no escalation (§08).
  - It turns the pad drift (§06) into a gentle record: by evening, the
    cube is a few centimeters from where it started. The day's
    attention, made visible on a kitchen table, with nothing lit and
    nothing heard.
  - QI·46 telemetry: CONTACT latency per gesture class becomes this
    operator's "haptic preference — cadence" signal. Over weeks the
    system learns NUDGE alone is enough for them, and stops spending
    HOPs.

--------------------------------------------------------------------------------
14 // DECISION LOG — CYCLE 02
--------------------------------------------------------------------------------

  D-01  Stroke fires upward into top stop (C-01).
  D-02  Forward bias from 15° fixed actuator axis; piezo → NUDGE (C-02).
  D-03  Supercap pulse bank + 150mAh LiPo; no coin cells anywhere.
  D-04  Charging pad becomes a 3×2 multi-coil tile with position sensing.
  D-05  Four-sided ToF edge cone in v.0 (moved forward from v.2).
  D-06  Pad is the hub (Wi-Fi + SSE); browser out of the loop.
  D-07  Rate doctrine lives in pad firmware.
  D-08  v.1 long jump mechanism = tip-and-fire; <90g shell is a hard
        requirement for v.1, not a goal.

  NEXT CYCLE (03) — PROPOSED
    B0 actuator rig detail: actuator part class selection, pulse driver
    schematic, measurement protocol; T-01 data template. Use Case 03.

--------------------------------------------------------------------------------
15 // BRAND
--------------------------------------------------------------------------------

LOT® Quantum Cube             The object
CUBIQ™                        The experience — software and hardware
LOT®† CUBIQ®                  The combined mark

All physics values in this document are first-order engineering
estimates for bench planning; B0 measurements supersede them.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-DEV-CYCLE-02
================================================================================
