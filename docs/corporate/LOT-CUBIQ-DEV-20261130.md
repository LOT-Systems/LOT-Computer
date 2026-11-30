================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-DEV-20261130
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report, Cycle 02
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-11-30
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (Cycle 01, 2026-07-28)
STATUS:   v.0 — ARCHITECTURE REVISED, NUMBERS ATTACHED, DESIGN LOCK STILL PENDING
================================================================================

Cycle 01 wrote down WHAT the cube should do. Cycle 02 puts numbers on it,
checks those numbers against physics, and fixes the two places where
Cycle 01's architecture would not have worked as written. It also adds
Use Case 02 (Section 09) and opens the first measured look at the
levitation horizon.

--------------------------------------------------------------------------------
00 // READING LOG — WHAT THIS CYCLE IS BUILT ON
--------------------------------------------------------------------------------

Read in full before writing:

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   Cycle 01 spec (own prior
                                                 work). The baseline this
                                                 report revises.
  docs/corporate/LOT-CUBIQ-VISION.md            Anti-feed thesis; Section
                                                 05 physical-product arc.
  docs/corporate/LOT-CUBIQ-OPERATOR.md          Operator model, the 5-11
                                                 minute cubic, Index of
                                                 Systems, Phase 4 (Days
                                                 90+) physical extension.
  docs/corporate/LOT_QI46_ENGINE.md             LOT® Institute corpus,
                                                 Layer 0: "piezoelectric
                                                 mechanics, nano-ceramic
                                                 architecture, biofield
                                                 theory, haptic feedback
                                                 language". Step 3.3:
                                                 Quantum Cube sync at
                                                 Month 12 (haptic
                                                 preference, usage
                                                 frequency, biofield
                                                 response).
  docs/corporate/LOT-AMBIENT-AI-VISION.md       QIoT™: LOT® Station
                                                 (air/weather) and LOT®
                                                 Brush (toothbrush) as
                                                 hardware signal sources.
                                                 Not read in Cycle 01. It
                                                 makes CUBIQ™ the first
                                                 QIoT™ OUTPUT device in a
                                                 family that so far only
                                                 has INPUT devices.

What changed in the record between Cycle 01 and Cycle 02: no new CUBIQ™
hardware documents. The repo gained Badge Codex v32/v33 (812→843 badges).
That matters here because badge unlocks are the main trigger for the HOP
and LEAP gestures, and badge rarity tiers set which gesture fires
(Section 06).

--------------------------------------------------------------------------------
01 // CYCLE 02 SUMMARY
--------------------------------------------------------------------------------

  FINDING                                   EFFECT ON v.0
  ───────                                   ─────────────
  F-01  The "drive the mass DOWN into the    Architecture change: the
        base" hop (Cycle 01 §03) cannot      reaction mass now goes UP
        lift the cube. Pushing down on the   and hits a hard stop
        table only loads it. A jump needs    (impulse-stop launch).
        the ground pushing back harder than
        the cube's weight.
  F-02  A voice coil alone can make the      Actuator split: voice coil
        NUDGE, SETTLE and HOP, but not the   for the small gestures,
        LEAP: it would need ~23 N peak in    plus a latched spring
        a 45 mm cube.                        (charged slowly, released
                                             in one go) for the LEAP.
  F-03  A forward-facing time-of-flight      Sensor change: four "cliff"
        sensor cannot see a table edge.      sensors angled down at
        Nothing sits in front of an edge;    about 45°, one per side.
        the floor drops away below it.
  F-04  A 5-15° piezo bias cannot reach      v.1 strategy: tip onto an
        the 35-45° launch angle the v.1      edge, then launch. The
        LONG JUMP (>150 mm) needs.           cube's own geometry sets
                                             the angle.
  F-05  For a 100-300 g body, the only       v.3 direction narrowed to
        levitation routes worth pursuing     active electromagnetic
        are active electromagnetic           levitation over the pad,
        levitation and near-field            with squeeze-film acoustic
        acoustic ("squeeze-film")            levitation as a v.2
        levitation. Diamagnetic and          friction-reduction aid.
        superconducting levitation are
        ruled out.
  F-06  Use Case 02 (the bedside) requires   New requirement R-NOISE:
        a landing that is almost silent.     landing peak ≤ 30 dB(A) at
                                             1 m in NIGHT mode.

--------------------------------------------------------------------------------
02 // LAUNCH PHYSICS — THE NUMBERS BEHIND THE FOUR GESTURES
--------------------------------------------------------------------------------

Baseline mass budget (Cycle 01 §02): total M = 120 g. Internal reaction
mass m = 30 g (25% of M). Internal stroke s = 8 mm. g = 9.81 m/s².

  2.1  THE IMPULSE-STOP LAUNCH (replaces Cycle 01 §03 mechanism)
    1. The reaction mass accelerates UP along the internal guide rail.
       The reaction force presses the shell into the table, and the
       table pushes back.
    2. Near the top of its stroke the mass strikes a hard stop bonded
       to the shell's top face.
    3. Momentum carries over: m·u = M·v. The whole cube leaves the
       table at velocity v.
    The stop is an inelastic collision, so the energy that carries over
    is about m/M ≈ 25% of the mass's kinetic energy. This is the same
    principle used in published self-balancing and self-jumping cube
    research, where a spinning wheel is braked hard. Here the motion is
    a straight line, not a rotation.

  2.2  GESTURE ENVELOPES

  GESTURE   TARGET               BODY v     MASS u    MASS KE    ACTUATOR
  ───────   ──────               ──────     ──────    ───────    ────────
  NUDGE     no lift-off, felt    —          <0.6 m/s  <5 mJ      voice coil,
            through the desk                                       60-120 Hz
                                                                   burst
  SETTLE    2 s steady pressure  —          —         ~0         voice coil,
                                                                   held current
  HOP       ~10 mm rise, lands   0.44 m/s   1.77 m/s  47 mJ      voice coil,
            in place                                               ~5.9 N peak
  LEAP      ~40 mm forward,      0.89 m/s   3.54 m/s  188 mJ     latched
            launched 15° off                                       spring,
            vertical, ~37 mm                                       k ≈ 5.9 kN/m,
            apex                                                   ~47 N peak

    Derivations:
      HOP:  v = √(2gh) = √(2·9.81·0.010) = 0.443 m/s
            u = v·M/m = 1.77 m/s
            a = u²/2s = 196 m/s², so F = m·a = 5.9 N
      LEAP: R = v²·sin(2θ)/g, with θ = 15° from vertical and R = 40 mm
            v² = 0.785 → v = 0.886 m/s
            apex = v²·cos²θ/2g ≈ 37 mm
            u = 3.54 m/s; spring energy ½·m·u² = 188 mJ at an 8 mm
            stroke, so k = 2E/s² ≈ 5.9 kN/m

  2.3  WHY THE LEAP NEEDS A SPRING (F-02)
    Driving 30 g to 3.5 m/s inside 8 mm needs ~47 N at the end of the
    stroke, or ~23 N if the force stayed constant. A voice coil that
    fits a 45 mm cube under the mass budget delivers single-digit
    newtons. A spring stores the energy slowly instead: a micro gear
    motor and cam take ~1.5 s to charge it, at about 0.15 W average,
    then a latch releases it in about 2 ms. Latch candidates:
      (a) Shape-memory-alloy wire trigger. Silent, only a few parts,
          but needs about 0.5 s to cool before it can fire again.
      (b) Cam overrun. The motor keeps turning past the cam's peak and
          the spring releases on its own. One motor does both jobs and
          it is the cheapest option, but you hear an audible click.
    v.0 picks (b) for the engineering build and keeps (a) as the
    candidate for NIGHT mode (Section 05).

  2.4  THE CHARGE-THEN-LEAP DELAY IS A FEATURE
    A LEAP needs 1.5 s of audible spring charging before it fires.
    Cycle 01 treated motion as instant. Cycle 02 makes the charge part
    of the gesture: the motor wind-up is a 1.5 s low hum, and then the
    cube jumps. The operator gets a short warning first, the way a
    person draws a breath before speaking. This matches the "presence
    without spectacle" principle: no LEAP arrives without warning.

--------------------------------------------------------------------------------
03 // REVISED v.0 ARCHITECTURE — BILL OF MATERIALS (ENGINEERING BUILD)
--------------------------------------------------------------------------------

  SUBSYSTEM        PART CLASS (v.0 candidate)               MASS    NOTE
  ─────────        ──────────────────────────               ────    ────
  Shell            Nano-ceramic composite, 45 mm, 1.2 mm     34 g   Institute
                   wall, matte LOT® black                           material
  Reaction mass    Tungsten-alloy slug on a linear guide     30 g   dense =
                   (short, so the stroke stays at 8 mm)             compact
  Small actuator   Moving-magnet voice coil, ±4 mm, ~6 N     12 g   NUDGE/
                   peak                                             SETTLE/HOP
  Leap actuator    Micro gear motor + cam + compression       9 g   LEAP only
                   spring (k ≈ 5.9 kN/m)
  Bias element     Piezo bimorph, angle-mounted              2 g   Cycle 01,
                                                                    kept
  IMU              6-axis accelerometer + gyroscope           <1 g  landing
                                                                    recovery
  Cliff sensors    4× miniature time-of-flight sensors,       2 g   F-03
                   angled down ~45°, one per side face
  MCU + radio      BLE 5.x system-on-chip                     2 g   gesture
                                                                    driver
  Battery          LiPo 300 mAh, 3.7 V (1.1 Wh)               7 g
  Power            Qi-class receiving coil + charger IC       5 g   base face
  Feet             4× soft elastomer (Shore 30A)              2 g   R-NOISE
  Structure        Internal frame, fasteners, flex PCB       12 g
                                                            ─────
                                                   TOTAL   ~118 g   under the
                                                                    120 g
                                                                    target

  POWER BUDGET
    Battery          1.1 Wh ≈ 4,000 J
    LEAP             ~0.6 J from the battery (188 mJ spring energy at
                     ~30% motor-to-spring efficiency)
    HOP              ~0.2 J
    Idle             BLE advertising + IMU in low-power mode ≈ 0.4 mA,
                     about 30 days of standby
    Realistic day    20 NUDGE + 6 HOP + 2 LEAP + idle ≈ 5% of battery
    In practice it sits on its charging pad, so battery size is set by
    weight and safety margin, not runtime.

--------------------------------------------------------------------------------
04 // FIRMWARE — GESTURE STATE MACHINE (v.0)
--------------------------------------------------------------------------------

    IDLE ──signal──▶ ARBITRATE ──▶ PRECHECK ──ok──▶ EXECUTE ──▶ LAND ──▶ REPORT ──▶ IDLE
                         │              │                         │
                         │              └─fail──▶ DOWNGRADE       └─tilt>25°──▶ RIGHT
                         │                        (LEAP→HOP→                     (up to
                         │                         NUDGE)                         3 pulses)
                         └─quiet window / NIGHT ──▶ QUEUE

  ARBITRATE   Fire at most one gesture every 90 s. Queued signals merge,
              and the highest-ranked one wins. This rate limit is how the
              anti-feed thesis is enforced in hardware: the cube can
              never machine-gun the desk.
  PRECHECK    All four cliff sensors read a surface within 60 mm below
              them. The IMU reads the cube within 3° of level, the
              battery is above 15%, and the cube sits on its charging
              pad or within 120 mm of its last known position.
  DOWNGRADE   If a precheck fails, the cube steps down to a smaller
              gesture and never steps up. A cube near an edge shudders
              (NUDGE); it does not jump.
  RIGHT       Corrective voice-coil pulses up to 3 times, then an alert
              over BLE ("CUBE TIPPED"), then it stops trying.
  REPORT      Sends gesture ID, launch time, flight time, landing tilt,
              landing offset and battery state to LOT® OS. This is the
              "haptic preference / cadence" signal QI·46 Step 3.3
              expects.

  BLE GATT SKETCH (v.0, subject to change)
    SERVICE  CUBIQ-GESTURE
      gesture_request   write    {id: u8, priority: u8, mode: u8}
      gesture_result    notify   {id, status, flight_ms, tilt_deg,
                                  offset_mm, batt_pct}
      mode              r/w      DAY | QUIET | NIGHT | MUTE
      telemetry         notify   1 Hz IMU summary while active, off
                                 otherwise

--------------------------------------------------------------------------------
05 // MODES AND THE NOISE REQUIREMENT
--------------------------------------------------------------------------------

  MODE    GESTURES ALLOWED            LED   MAX LANDING NOISE
  ────    ────────────────            ───   ─────────────────
  DAY     NUDGE · SETTLE · HOP · LEAP pair  ≤ 45 dB(A) at 1 m
  QUIET   NUDGE · SETTLE · HOP        off   ≤ 38 dB(A) at 1 m
  NIGHT   NUDGE · SETTLE              off   ≤ 30 dB(A) at 1 m  (R-NOISE)
  MUTE    none, signals queue only    off   —

  NIGHT mode follows the LOT® OS /night theme state automatically. The
  software and the object share one clock.
  R-NOISE comes from Use Case 02 (Section 09). Meeting it requires the
  soft Shore 30A feet and an S-curve current profile on the voice coil
  (no square-wave edges). In NIGHT mode the cam-overrun click is
  disallowed, which is why the SMA latch stays on the candidate list
  (§2.3).

--------------------------------------------------------------------------------
06 // SIGNAL → GESTURE MAP, UPDATED FOR BADGE CODEX v33
--------------------------------------------------------------------------------

  SIGNAL (Index of Systems)                 GESTURE   RANK
  ─────────────────────────                 ───────   ────
  Memory question ready                     NUDGE     3
  Badge unlocked: common / uncommon         HOP       4
  Badge unlocked: rare and above            LEAP      6
  Assembly phase advanced                   SETTLE    5
  Self-care moment due (Breathe cadence)    SETTLE    2   NEW — a 4-2-6
                                                          pulse train that
                                                          matches /breathe
  LOT® Brush: morning routine logged        HOP       1   NEW — first
                                                          QIoT™ device-to-
                                                          device signal
  LOT® Station: CO₂ above 1,200 ppm         NUDGE ×2  2   NEW — "open a
                                                          window"
  Evening close pending (P79 pattern)       SETTLE    3   NEW — Use Case 02

  The rank decides who wins when several signals are queued at once:
  the higher number fires. With 843 badges in the Codex, unlock events
  can come in bursts. ARBITRATE (§04) folds a burst into one LEAP or HOP
  rather than a string of jumps.

--------------------------------------------------------------------------------
07 // v.0 TEST PROTOCOL — TOWARD THE 500/500 GATE
--------------------------------------------------------------------------------

  T-01  HOP repeatability      500 cycles on oak. Landing offset ≤ 10 mm
                               (95th percentile). Upright 500/500, with
                               RIGHT allowed.
  T-02  LEAP envelope          100 cycles each on oak, glass and laminate.
                               Displacement 40 ± 12 mm. Upright after
                               RIGHT in 100/100.
  T-03  Edge refusal           Cube placed 0-60 mm from an edge in 10 mm
                               steps, all 4 headings, 100 trials per
                               step. Zero falls. Within 30 mm of an edge,
                               a LEAP must always downgrade.
  T-04  Noise                  Anechoic box, 1 m, A-weighted peak, per
                               mode (§05).
  T-05  Spring life            50,000 LEAP charge/release cycles. Spring
                               rate drift ≤ 5%.
  T-06  Drop / abuse           1 m drop onto hardwood, 6 faces + 4
                               corners. The latch must not fire on
                               impact (stored energy is a hazard).
  T-07  Arbitration            Synthetic burst of 40 badge unlocks within
                               60 s. At most 1 gesture per 90 s; the
                               highest rank wins.

  SAFETY NOTES (open)
    - A charged spring holds 188 mJ of stored energy. The latch must
      default to releasing slowly, through the motor, never by a sudden
      trigger, on low battery, on a fault, or when the cube is picked up
      (IMU detects free-fall or being held).
    - Small-object and battery rules apply. The 45 mm cube passes
      small-parts choke tests, but the feet and the charging pad must
      be designed to survive a child or a pet.
    - Pets: a cat batting the cube must never trigger a LEAP. Any
      unexplained acceleration on the IMU locks out the LEAP for 10
      minutes.

--------------------------------------------------------------------------------
08 // ROADMAP REVISIONS
--------------------------------------------------------------------------------

  v.1 — THE LONG JUMP (revised by F-04)
    A displacement above 150 mm needs v² = R·g/sin(2θ). The minimum is
    at θ = 45°: v = 1.21 m/s. A 5-15° piezo bias cannot produce that
    angle. The new strategy is EDGE-LEAN LAUNCH:
      1. The voice coil fires a small offset pulse that tips the cube
         onto one bottom edge (about 35-45° lean, which the IMU
         confirms).
      2. The spring fires along the cube's own axis. Because the cube
         is leaning, the launch angle is set by the cube's geometry,
         not by a second actuator.
      3. The body is mid-rotation as it flies, so landing becomes a
         controlled tumble onto the next face. Roughly, a cube that
         jumps far also turns over by 90°.
    Consequence: every face needs feet and cliff sensors. "Base face"
    stops meaning anything, and the charging coil must work on any face
    or the cube must return to the pad. Proposed v.1 gate addition: the
    cube finds the pad by itself and settles on it after a LONG JUMP.

  v.2 — SURFACE SWINGS
    Cycle 01 proposed actuated traction pads. Cycle 02 adds a cheaper
    candidate: STICK-SLIP STEPPING. Short asymmetric voice-coil pulses,
    sharp in one direction and slow in the other, walk the cube across
    the surface. This is the principle behind piezo inertial motors,
    scaled up. It needs no new actuator and no added mass. The mass of
    a v.0 unit is ready for it; only the friction model is missing.
    Yaw control remains open.

  v.3 — LEVITATION (narrowed by F-05)
    RULED OUT
      Far-field acoustic levitation   Works only for millimetre-scale,
                                      low-density objects. It cannot
                                      lift a 100 g cube.
      Diamagnetic (pyrolytic graphite) Lifts gram-scale objects only.
      Superconducting                 Needs cryogenics. Not a consumer
                                      product.
    PURSUED
      Active electromagnetic levitation over the pad. A permanent
      magnet in the cube, a servo-driven electromagnet and Hall-sensor
      array in the pad. Consumer levitation products already lift
      several hundred grams by 10-20 mm this way. Cost to the cube:
      about 20-30 g of magnet, which works against the jump mass
      budget. A levitating cube must be lighter in everything else.
      Recommended form: the pad is the ALTAR. Levitation happens only
      above it, as a resting state, while jumping and swinging happen
      on the table around it.
      Near-field (squeeze-film) acoustic levitation. An ultrasonic
      plate can float a flat-faced object of a few hundred grams on an
      air film tens of micrometres thick. That is not visible
      levitation, but it removes almost all friction. That makes it a
      v.2 aid: on a squeeze-film pad the cube can glide, not just
      step.
    v.3 now has a candidate gate: the cube lifts 10 mm above the pad
    and holds ±1 mm for 60 s, while the electromagnet array draws
    ≤ 3 W average.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 02 — THE BEDSIDE                      2026-11-30
--------------------------------------------------------------------------------

  Operator profile: Legacy tier. A parent of two young children. The
  system has detected the P79 evening-close pattern as unstable: the
  cubic is opened at night but abandoned at minute 3-4, because the
  phone in the bedroom drags the operator back into feeds. The
  operator has decided to keep the phone out of the bedroom. The CUBIQ
  pad sits on the nightstand. LOT® OS has switched to /night.

  21:40. The day's cubic has not closed. In the old setup that meant a
  push notification on a phone in the next room, which is exactly the
  device this operator is trying to escape. Instead the cube, in NIGHT
  mode, does a SETTLE: two seconds of light pressure against the
  nightstand. It makes no sound and gives off no light. The operator,
  reading a paper book, notices it only as a faint stillness in the
  wood, the way you notice someone sit down beside you.

  They do not open a screen. They put a hand on the cube. The IMU reads
  the hand as a HOLD, not a fall (§07). That gesture is itself a
  signal: "acknowledged, close the day." LOT® OS logs a minimal evening
  close: the time, the acknowledgement, and the room CO₂ from the LOT®
  Station. The P79 arc completes without the operator touching a
  screen.

  22:05. A child calls from the next room. The operator leaves. The
  cube does nothing. MUTE engages automatically when the IMU sees the
  pad unattended after a recent hold. A device that moves on its own in
  a sleeping child's house must know when to keep still.

  06:50. A gentle NUDGE ×2: the room's CO₂ passed 1,200 ppm overnight.
  The operator opens the window before picking up anything with a
  screen.

  WHAT THIS USE CASE REQUIRES OF v.0
    - R-NOISE: a ≤ 30 dB(A) landing ceiling in NIGHT mode (§05)
    - HOLD detection as an INPUT gesture: the cube's first touch-in
      signal, and the start of two-way haptic communication
    - Automatic MUTE when unattended (§04 ARBITRATE)
    - The QIoT™ link to the LOT® Station (§06)

  WHY IT MATTERS
    Use Case 01 showed the cube can bring the operator to the cubic.
    Use Case 02 shows the cube can close the cubic with no screen at
    all. For a parent trying to keep a phone out of the bedroom, that
    is the product: the self-care loop completes and nothing glows.

--------------------------------------------------------------------------------
10 // OPEN QUESTIONS FOR CYCLE 03
--------------------------------------------------------------------------------

  Q-01  SMA latch vs cam overrun: settle with a noise measurement on a
        bench prototype (T-04).
  Q-02  Can one Qi-class receiver work on multiple faces after v.1
        tumbling, or does the cube need to find its way home?
  Q-03  HOLD gesture vocabulary: is a single hold enough, or do we need
        hold, double-tap and turn-over as a three-word input language?
  Q-04  Mass conflict: the levitation magnet (20-30 g) against the jump
        reaction mass (30 g). Can the magnet BE the reaction mass?
        Worth modelling: one tungsten-free magnetic slug that is both
        the jump mass and the levitation anchor would resolve F-05
        against the §03 budget.
  Q-05  Biofield response (QI·46 Step 3.3): what does the cube measure
        that the operator's self-report does not? Candidates: hand-hold
        duration, grip tremor through the IMU, skin-contact temperature
        through the shell.

  Rule carried forward from Cycle 01: each cycle adds one new consumer
  use case and never edits or removes a prior one.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-DEV-20261130
================================================================================
