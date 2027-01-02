================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Actuated Haptic Notification Device
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-07-28
VERSION:  0.1 — DEVELOPMENT START (see R02-R16 reports for amendments to §03/§06)
STATUS:   v.0 — NOTIFICATION-GRADE ACTUATION (PRE-HARDWARE, DESIGN LOCK PENDING)
================================================================================

--------------------------------------------------------------------------------
00 // READING LOG — SOURCES THIS DOCUMENT IS BUILT ON
--------------------------------------------------------------------------------

This is the first hardware-specification document for the physical Quantum
Cube. It is not a new invention — it is the next layer poured on top of
work already on record. Before writing a line of spec, the following were
read in full:

  docs/corporate/LOT-CUBIQ-VISION.md
    The cubic as a multi-sensory, spatial experience. Section 05 —
    "Physical Products: The Inevitable Step" — names the arc this
    document now begins to execute.

  docs/corporate/LOT-CUBIQ-OPERATOR.md
    Section 04, "AI-Driven Physical Product Delivery" — the AI decides
    WHAT/WHEN/HOW to send physical objects. Section 07, Phase 4 —
    "Physical Extension (Days 90+)." This document is the hardware that
    Phase 4 delivers.

  docs/corporate/LOT_QI46_ENGINE.md
    First and only prior technical description of the Quantum Cube:
    "bioelectric hardware, haptic feedback, nano-ceramic, piezoelectric"
    (line 110). The Month-12 "Quantum Cube sync" milestone (line 750-764)
    already defines the cube as an INPUT device — it reports haptic
    preference, usage frequency, and biofield response back into the
    Calibration Loop. This document is the first to specify the cube as
    an OUTPUT device — a body that moves.

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md
    The CQGS (Coherent Quantum Ground State) white paper snapshot. Row
    "Quantum Cube Hardware | Hardware feedback integration (Month 12+) |
    PLANNED" (line 180) is the line item this document formally opens.
    The Quantum Certified Factory / psychotronic-sensor philosophy
    (Section II) sets the design register: the object should feel the
    field it sits in, not just broadcast into it.

  docs/benchmark/LOT-MANIFEST.md
    Confirms a sibling, textually distinct hardware track — "COSMO®
    Cube — complete hardware computer design v1.0" (brave-lamport-t9z5u8
    series) — under Kuzya's COSMO® brand. That is a general-purpose
    hardware computer. CUBIQ™ is not that object. CUBIQ™ is
    LOT®'s object: a notification body, not a computer. The two are
    related by lineage (father/son, LOT®/COSMO®) and should share no
    naming collision going forward.

No prior document specified jump mechanics, surface locomotion, or a
levitation roadmap. This document is that specification, v.0.

--------------------------------------------------------------------------------
01 // WHAT v.0 IS AND WHAT IT IS NOT
--------------------------------------------------------------------------------

CUBIQ™ (hardware) is the physical face of CUBIQ™ (the quantum cubic
operating experience already running at lot-systems.com). The software
cubic gives the operator a structured 5-11 minute session. The hardware
cubic gives the operator a structured PRESENCE — an object on the desk
that moves, deliberately, when something in the Index of Systems needs
their attention.

  v.0 IS:
    - A locked mechanical + electronic architecture for a single
      notification gesture class: the CONTROLLED HOP.
    - A cube that can perform ONE validated motion — a short vertical
      impulse with forward bias, landing inside a 40mm displacement
      radius on a flat, level surface — triggered by a signal from the
      Index of Systems (badge unlock, memory question ready, cohort
      resonance ping).
    - The actuator, power, and sensing stack that every later motion
      class (longer jumps, multi-hop swings, levitation) is built on top
      of. Nothing in v.0 is thrown away in v.1 or v.2 — it is extended.

  v.0 IS NOT:
    - A cube that reliably performs a "long jump" (>150mm single-bound
      displacement). That is v.1. v.0 proves the actuator and lands the
      short hop; v.1 tunes stroke length and mass distribution to extend
      range.
    - A cube that walks or swings itself across a table surface in a
      controlled path. That is v.2 — it requires the v.0/v.1 actuator
      PLUS a second axis of actuation (yaw torque) and a friction/
      traction model this document opens research on but does not close.
    - A levitating cube. Levitation is the named horizon, not a v.0
      deliverable. Section 06 opens the research track. No claim is made
      here about a working levitation mechanism.

  THE PRINCIPLE
    Ship the smallest true thing first. A cube that reliably hops in
    place and lands upright, triggered correctly by a real signal from a
    real operator's Index of Systems, is a complete v.0. A cube that
    tries to jump far, swing across a table, and levitate before the
    single-hop primitive is proven is not a v.0 — it is a demo video.

--------------------------------------------------------------------------------
02 // PHYSICAL FORM
--------------------------------------------------------------------------------

  DIMENSIONS        45mm × 45mm × 45mm (cube, v.0 reference size)
  SHELL              Nano-ceramic composite, matte, LOT® black —
                      inherits the "nano-ceramic architecture" material
                      line named in LOT_QI46_ENGINE.md line 110
  MASS TARGET        <120g fully assembled — mass is the enemy of jump
                      height-to-power ratio; every gram argued for
  SURFACE CONTACT    Four elastomer feet, v.0 — passive, non-actuated.
                      (v.2 replaces two of the four with actuated
                      traction pads for horizontal locomotion)
  CHARGE INTERFACE    Wireless (Qi-class inductive) through the base
                      face. The charging pad IS the "table" referenced
                      in the brief — a single LOT® object that is both
                      power source and the flat surface the cube hops
                      and eventually swings across.
  INDICATOR           Single low-power LED ring, base face — used for
                      pairing/charge state only. The cube's primary
                      notification language is MOTION, not light. Light
                      is secondary and utilitarian; this preserves the
                      anti-feed thesis — a blinking light is a screen
                      substitute, a moving object is not.

--------------------------------------------------------------------------------
03 // ACTUATION — THE CONTROLLED HOP (v.0 CORE DELIVERABLE)
--------------------------------------------------------------------------------

  MECHANISM
    A single vertical linear actuator (voice-coil or solenoid class,
    v.0 candidate: voice-coil for controllability and quiet operation)
    drives a spring-loaded internal reaction mass downward against the
    base face. Newton's third law does the rest — the shell leaps. A
    piezoelectric bimorph strip, angle-mounted, fires a millisecond
    after actuator release to bias the leap 5-15° off vertical, giving
    the hop a forward component without a second motor.

  WHY THIS ARCHITECTURE
    - One actuator, one moving mass — v.0 must be mechanically boring.
      The jump/swing/levitation roadmap only survives if the first
      actuator is reliable enough to build three more capability tiers
      on top of.
    - The piezoelectric bias element is not new — it is the exact
      component class already named in the LOT Institute corpus
      ("piezoelectric mechanics" — LOT_QI46_ENGINE.md line 110,
      "piezoelectric" — CQGS-WHITE-PAPER-SNAPSHOT.md line 32). v.0
      reuses Institute-named technology rather than inventing new
      material science.

  LANDING RECOVERY
    6-axis IMU (accelerometer + gyroscope) at the geometric center.
    Post-hop, if the cube lands off-axis (tips past 25°), a corrective
    micro-pulse from the same actuator rights it. This is the sensing
    stack the entire roadmap depends on — it is also, not coincidentally,
    the same telemetry class QI·46 already expects back from the cube
    as an input signal (LOT_QI46_ENGINE.md line 757: "Haptic preference
    — pressure, duration, cadence").

  SAFETY — EDGE DETECTION
    Time-of-flight sensor, base face, forward-facing. If a hop would
    carry the cube within 20mm of a detected surface edge, the actuator
    is inhibited and a lower-amplitude "in-place" gesture (a shudder,
    not a hop) substitutes. A physical object that leaps unattended on a
    desk MUST refuse to leap itself onto the floor. This is a hard gate,
    not a nice-to-have — no v.0 unit ships without it passing 100/100
    edge-approach trials.

--------------------------------------------------------------------------------
04 // THE HAPTIC NOTIFICATION LANGUAGE
--------------------------------------------------------------------------------

Every motion the cube performs corresponds to exactly one signal class
from the operator's Index of Systems (docs/corporate/LOT-CUBIQ-OPERATOR.md,
Section 03). v.0 ships four gestures, all built from the single hop
primitive in Section 03:

  GESTURE           MOTION                              TRIGGER SIGNAL
  ───────           ──────                              ──────────────
  THE NUDGE         Sub-threshold actuator pulse,        Memory question
                    no liftoff — a tremor felt through    ready
                    the desk, not seen
  THE HOP           Single controlled vertical hop,       Badge unlocked
                    <10mm rise, lands in place             (common/uncommon)
  THE LEAP          Full-amplitude hop with forward        Badge unlocked
                    bias, ~40mm displacement                (rare and above)
  THE SETTLE        Actuator holds a light standing        Assembly phase
                    pressure for 2s, no visible motion       advanced
                    — presence without spectacle

  THE PRINCIPLE
    A notification you feel through the desk, in your peripheral vision,
    from an object that is not a screen, is the physical expression of
    the same anti-feed thesis that governs the software cubic
    (LOT-CUBIQ-VISION.md, Section 01: "LOT® invests attention and
    returns structure"). The cube does not compete for foreground
    attention the way a phone notification does. It exists at the edge
    of awareness until the operator chooses to look.

--------------------------------------------------------------------------------
05 // SIGNAL INTEGRATION WITH QI·46
--------------------------------------------------------------------------------

LOT_QI46_ENGINE.md already specifies the cube as a Month-12 milestone
INPUT device (line 750-764). v.0 hardware adds the OUTPUT half of that
loop:

    QI·46 CALIBRATION LOOP  ─┐
                              ├──▶ Index of Systems (signal fires)
    Operator behavior  ──────┘         │
                                        ▼
                          CUBIQ HARDWARE DRIVER (v.0)
                          maps signal → gesture (Section 04)
                                        │
                                        ▼
                            Cube performs gesture
                                        │
                                        ▼
                    IMU + timing telemetry (Section 03)
                                        │
                                        ▼
                    fed back as "haptic preference" signal
                    (pressure, duration, cadence — QI46 line 757)

The loop closes. The cube is not a peripheral bolted onto the platform —
it is the same Calibration Loop LOT_QI46_ENGINE.md already describes,
with a physical actuator standing where a passive sensor used to be
assumed.

--------------------------------------------------------------------------------
06 // ROADMAP — v.0 → v.1 → v.2 → v.3
--------------------------------------------------------------------------------

  v.0 — CONTROLLED HOP (THIS DOCUMENT)
    Single actuator, single axis, in-place hop + landing recovery +
    edge-detection safety gate. Four-gesture notification vocabulary.
    GATE: 500/500 hop-and-recover cycles with zero off-table landings
    and zero actuator failures before v.0 is declared closed.

  v.1 — THE LONG JUMP
    Same actuator architecture, re-tuned: longer coil stroke, lighter
    shell (target <90g), refined piezoelectric bias timing. Deliverable:
    single-bound displacement >150mm on a flat surface, operator-safe
    landing accuracy within a 60mm target zone.
    GATE: displacement + accuracy targets hit in 9/10 trials across
    three surface materials (wood, glass, laminate).

  v.2 — HORIZONTAL SURFACE SWINGS / TABLE-WALKING
    Adds a second actuation axis: two of the four elastomer feet become
    actuated traction pads, driven out of phase with the vertical
    actuator to produce a directed "swing-hop" — a controlled lateral
    walk across the table surface toward or away from the operator
    (e.g., Section 04's THE LEAP gesture gains directionality — the cube
    can close distance to the operator's hand, not just hop in place).
    Requires: friction/traction model per surface type, closed-loop
    path correction from the IMU, and a revised edge-detection cone
    (multi-directional, not just forward-facing).
    GATE: cube completes a 200mm directed traverse on three surface
    types with <15mm cross-track error, 50/50 trials, zero edge
    incidents.

  v.3 — LEVITATION (RESEARCH TRACK, NOT A BUILD MILESTONE)
    Named in the original brief as the eventual horizon. This document
    opens the research question rather than committing to a mechanism.
    Two candidate directions for LOT® Institute research, not yet
    scoped as engineering work:
      (a) Acoustic levitation — the charging/table surface (Section 02)
          becomes a phased ultrasonic array; the cube shell is
          redesigned as an acoustically reflective standing-wave node.
      (b) Diamagnetic / active magnetic levitation — the table surface
          embeds a servo-controlled electromagnet array; the cube gains
          a permanent-magnet or superconducting element.
    v.3 has no gate criteria yet. It is not scheduled. It is recorded so
    that v.0-v.2 mechanical and electronic choices (shell material,
    mass budget, table-as-power-surface architecture) are made with a
    levitating future in mind rather than foreclosing it.

--------------------------------------------------------------------------------
07 // CONSUMER USE CASES
--------------------------------------------------------------------------------

This section accumulates one new consumer use case per development
cycle. Each entry is dated and numbered. Future sessions read this
document first (per the reading log in Section 00) and append the next
entry — never editing or removing a prior one.

  USE CASE 01 — THE DESK MIGRATION                          2026-07-28
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, Archetype "Clarity Architect,"
  90+ day sustained engagement, works from a home desk with the CUBIQ
  charging pad positioned at the desk's far edge, screen closed for
  deep work.

  The Memory Engine has a question ready — chosen from the operator's
  psychological depth profile (LOT-CUBIQ-OPERATOR.md, Section 02,
  MINUTE 1-3). Under the current software-only cubic, this would wait,
  invisible, until the operator next opens lot-systems.com. There is no
  interruption, but there is also no invitation.

  With CUBIQ hardware v.0 present: the moment the question is ready,
  the cube performs THE NUDGE (Section 04) — a sub-threshold tremor felt
  through the desk surface, not seen, not heard as a chime. The operator,
  deep in unrelated work, feels it in the wood grain under their palm.
  They do not stop what they are doing. Ten minutes later, task
  complete, they glance at the cube. It is exactly where it was. No
  screen lit up. No notification badge accumulated. The question is
  simply there, waiting, the way a closed door waits — present, not
  demanding.

  When they do sit down to open the cubic, the cube performs THE LEAP
  once the session begins, closing 40mm of desk distance toward their
  keyboard — a small, deliberate physical greeting that a push
  notification could never produce. The operator later self-reports (via
  the Section 05 telemetry loop) that this was the first notification
  system in years that made them feel accompanied rather than tracked.

  This is the use case v.0's single-hop primitive was built to serve:
  presence without spectacle, felt before it is seen, physical before it
  is digital.

  USE CASE 02 — THE BEDSIDE SETTLE                          2026-11-10
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, evening routine in the Index of
  Systems, phone charged in another room. CUBIQ pad on a ~100 mm
  nightstand. Too narrow for THE LEAP (R02 degradation ladder), so the
  cube's whole vocabulary is THE SETTLE (21:30 wind-down, felt as 2s
  standing pressure, no light, no sound) and THE NUDGE (06:50 Memory
  question). Quiet hours forbid all ballistic gestures overnight.
  Proves the cube is as valuable when it refuses to jump as when it
  jumps. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md, Section 10.

  USE CASE 03 — THE PRACTICE PIANO                          2026-11-11
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, adult returning to piano, 40-minute
  evening practice, phone in a drawer. CUBIQ pad on the upright's top
  lid. The cube's surface resonance probe (R03 §06) classifies the lid
  RESONANT: NUDGE would sound as a faint note through the soundboard, and
  a landing would sound like a drum. So the cube downgrades to THE SETTLE,
  fires once at the end of the practice block, never repeats, and holds
  the waiting Memory question until the operator lifts the cube. Proves
  the cube must listen to the furniture before it speaks through it.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R03.md, Section 09.

  USE CASE 04 — THE HOTEL DESK                              2026-11-13
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, frequent traveller, ~10 hotel nights a
  month. The cube travels in a pocket with no pad: off-pad endurance is
  months (R04 §04). On each new desk it runs the unknown-surface
  placement routine (resonance probe, four-ToF edge map, level check)
  before it allows any ballistic gesture. Here that means NUDGE, SETTLE,
  and HOP, but not LEAP. At 22:40 local, when the phone and the feed are
  most tempting, it NUDGEs the Memory question. The operator puts the
  phone down and picks up the cube. Quiet hours follow the operator's
  local time. Proves the cube's value isn't tied to one desk: it measures
  each new surface before it moves on it.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R04.md, Section 09.

  USE CASE 05 — THE SILENT HOUSEHOLD                        2026-11-14
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, Deaf, a native signer, architectural
  drafter in a home studio, hearing partner. The home already uses
  flashing lights for the doorbell and smoke alarm and a bed shaker for
  waking. For this operator both the phone and the cube are touch
  channels, so the cube's job is to be told apart from the phone: THE
  NUDGE becomes a two-beat push signature that a hand on the desk can't
  mistake for a phone's buzz (R05 §07). The LED ring never blinks, so it
  never competes with alert lights. During a live signed call, gestures
  drop to SETTLE, because motion next to a signer pulls the eye off the
  conversation. Quiet hours still apply for the sleeping partner.
  Proves that a motion-first, sound-free cube suits Deaf operators
  especially well, and that they belong on the design panel from the
  start. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R05.md, Section 09.

  USE CASE 06 — THE MAKER'S BENCH                           2026-11-15
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, studio potter in a garage studio,
  900 mm plywood bench, concrete floor, phone bagged away from clay and
  dust. In the workshop, the felt channel and the touch ack both fail:
  the bench is pounded during wedging and hands are wet with clay. When
  the shared surface vibrates, the cube DEFERS (G9). It never escalates.
  Instead, the operator chooses to raise memory_ready one rung to HOP
  (an operator-set ceiling that QI·46 can lower but never set) and acks
  by approach. The LEAP spring is cocked only on intent, so when a
  sleeve knocks the cube onto concrete, nothing fires. SAFE-HOLD,
  placement and a self-test follow (G8). Dusty ToF windows fail quiet to
  SETTLE. Proves that hands-busy makers need the visible channel, that
  drops are routine rather than an edge case, and that only the operator
  may make the cube louder. Full narrative:
  LOT-CUBIQ-QUANTUM-CUBE-v0-R06.md, Section 10.

  USE CASE 07 — THE READING ROOM                            2026-11-20
  ─────────────────────────────────────────────────────────────────
  Operator profile: R&D tier, part-time doctoral student reading in a
  university library on long shared oak tables (~35 dB room, next seat
  1.2 m away). The phone sits face-down and still gets turned over every
  twelve minutes. In a public quiet room the cube's sound reaches
  strangers, and no ballistic gesture is quiet enough: even a HOP on a
  damped desk lands ~10 dB over the room at the next seat (R07 §02). The
  operator double-taps the top face to set HUSH (G10). One felt SETTLE
  pulse confirms it. A badge that would LEAP at home arrives as a NUDGE
  at the wrist, and the neighbour reads on. Only the operator clears
  HUSH, never a timer or coming home. No microphone is involved. Proves
  that the operator, not a sensor, should decide that a room is quiet,
  and that a private felt signal can replace the habit of checking the
  phone. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R07.md, Section 11.

  USE CASE 08 — THE CLASSROOM                               2026-11-21
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, primary-school teacher, 27 pupils,
  phone locked away during lessons, desk of ringing laminate on steel.
  The cube sits in the recess of its home pad. Qi ID plus an orientation
  key give a 0.1 s placement, and the pad certifies the surface but never
  the airspace (R08 §04). HUSH is on through lessons. A rare badge
  arrives as a NUDGE: the pad keeps it a NUDGE where the bare steel desk
  would force SETTLE. Pupils see nothing. At break a pupil double-taps
  it. HUSH-LOCK means a tap can make the cube quieter but never louder
  (R08 F60). Another pupil drops it from desk height: the spring was
  never cocked, the cam can't fire, and it goes to SAFE-HOLD. At lunch,
  in an empty room, the teacher clears HUSH in the app. The Memory
  question HOPs on the 590 g isolated deck, and the knock never reaches
  the steel frame. Proves that a cube with no "make it jump" input is
  safe among children, that a tap is not proof of the operator, and that
  the pad's mass, not firmware, gives the cube back its full vocabulary
  on a bad surface. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R08.md,
  Section 11.

  USE CASE 09 — THE COFFEE TABLE                            2026-11-22
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 81, living alone. Daughter and
  grandson are in their LOT® cohort. The phone stays in a drawer because
  every buzz might be bad news. The table is glass on chrome: resonant
  and slippery. On its home pad the cube knows its deck in 0.43 s
  (R09 §04). The Memory question HOPs, raised one rung by the operator,
  and the platform asked for exactly that much and no more (R09 §03). The
  daughter's cohort ping can never exceed NUDGE. It arrives while the
  cube is in the operator's hands, so it is a SETTLE, a slow push in the
  palm. She sees "sent", never "felt", "off its pad" or "fall": device
  events are operator-private (R09 F74). A drop on the rug goes to
  SAFE-HOLD, and only the operator is told. An epic achievement LEAPs
  across the deck. The pad's feet grip the glass (μ ≥ 0.6 spec, R09 §05).
  Proves that the people who send to a cube cannot turn it up, that a
  notification object must not report on its owner, and that the hand
  is a surface. CUBIQ is not a care or fall-alarm device and is never
  sold as one. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R09.md,
  Section 10.

  USE CASE 10 — THE MOORING                                 2026-11-23
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 38, a translator living aboard a
  narrowboat that must move every fourteen days. Solar and 12 V power,
  signal that drops out in the cuttings, and a ply-on-steel dinette
  table that sits on water. A passing boat's wash rocks the deck ±1.5°.
  R05's "still for ≥ 2 s" check would have made the cube unplaced, so
  SETTLE would be its only gesture. Placement v0.3 sees the table moving
  WITH the cube and classes the motion GENTLE, and the morning Memory
  HOP lands 0.8 mm off (R10 §05). Under way, the engine (G9) and then
  ±4° of roll (G11 ROUGH) defer an epic achievement. A cohort ping
  reaches the phone 30 minutes late and expires on its 15-minute TTL,
  so it is never performed late. Back at a mooring, a tea towel covers
  the pad's deck edge. edge_seen is false, so there is no pad credit,
  and the deferred LEAP falls through to a SETTLE. The queued uplink
  tells only the operator to clear the deck (R10 F78, F79). Proves
  that a moving surface is not an unsafe one, that on-device decisions
  plus per-class TTLs need no network to stay correct, and that a pad's
  claim must be checked against what the cube can see. Full narrative:
  LOT-CUBIQ-QUANTUM-CUBE-v0-R10.md, Section 10.

  USE CASE 11 — THE GARDEN STUDIO                           2026-11-25
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 51, an illustrator working from an
  unheated-overnight garden studio that is 3 °C at a January dawn. The
  cube charges on its pad at reduced current in the cold (R11 F90) and
  HOPs the morning Memory question by the brush jar. An epic achievement
  LEAPs 40 mm with a 6.9× tip-over margin. Carried into a 23 °C kitchen
  at dusk, the cold cube fogs its ToF window for about half an hour. That
  is G7, so a cohort ping arrives as a SETTLE, and the uplink says
  "window fogged" to the operator only. After a nine-day trip the cell
  is flat and the clock is lost. The firmware decides nothing until the
  phone sets the time (R11 F86). Then the TTLs expire the badges and
  pings, and one NUDGE remains. Proves that temperature is an ordinary
  operating condition, that fog is covered by an existing guard, that a
  device without a readable clock must not act, and that coming home
  should be quiet. Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R11.md,
  Section 09.

  USE CASE 12 — THE JIGSAW TABLE                            2026-11-27
  ─────────────────────────────────────────────────────────────────
  Operator profile: Legacy tier, 68, a retired land surveyor living
  alone with a 2.2 m oak table and a 2,000-piece jigsaw on it for six
  weeks at a time. The cube is a v.1 on its home pad at the far end.
  Five ordinary LEAPs in the first week measure its own thrust line in
  flight (G12, R12 §02) and clear it for 200 mm. A COSMIC codex badge
  (assuming D64) JUMPs it 200 mm across the oak in 266 ms. That flight
  is longer than the 150 ms fall confirmation, and the FSM knows the
  flight is part of the plan (R12 F97). A grandchild's knock bends the
  plunger guide without a fall. The next LEAP reads 0.95°, and the
  max-of-five rule (R12 F93) pauses the long jump at once, where R11's
  median would have allowed a 200 mm JUMP that topples. On the last
  piece, a hand at the re-check turns the armed JUMP into a LEAP by
  partial decock, 2 s sooner than starting over. Proves that a JUMP is
  safe per unit and the unit can show it, that unseen damage is caught
  on the next flight, and that backing down should be cheap. Full
  narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R12.md, Section 08.

  USE CASE 13 — THE PROOFING SHELF                          2026-11-29
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 34, runs a cottage micro-bakery from
  a home kitchen. The day starts at 04:00 with floury hands, and the
  phone is unusable in an apron pocket. The cube is a v.0 on its home pad
  on a granite counter beside the stand mixer. The cohort is six market
  bakers. At 04:12 the Memory question NUDGEs inside quiet hours. While
  the mixer runs, a cohort ping and a badge are DEFERRED (G9). The ping's
  15-minute TTL ends under the hum and it expires, so it is never
  replayed. The badge HOPs once the counter is still. A logged bake
  unlocks three codex entries at once. R04's rules as written would give
  the epic the smallest gesture. The R13 loop gathers the burst, orders
  it by worth, LEAPs for the epic, HOPs 5 s later for one common badge
  and coalesces the other (R13 F104-F106). Nine market-morning pings
  become one SETTLE, and BLE re-sends near the oven door are duplicates
  that cannot move the cube. Proves that a notification object needs a
  policy for many signals, not one rule per signal; that waiting beats
  shrinking; and that a moment gets one gesture. Full narrative:
  LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md, Section 09.

  USE CASE 14 — THE FAST CLOCK                              2026-12-01
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 41, parent of two, school run at
  08:05. The household has kept every clock ten minutes fast for a
  generation, the phone included (automatic time off). The cube is a v.0
  on its home pad on the kitchen counter by the lunchboxes. The cohort
  is a four-parent carpool. If the cube takes its clock from the phone,
  the scheduled Memory question NUDGEs 10 min early, a Sunday "fix" of
  the phone delays the queue by 10 min, and on Monday re-setting the
  phone fast expires a 15-minute carpool ping ("can you take ours?")
  that was waiting behind the dishwasher. It never reaches the counter
  (R14 s12). Under R14's proposal the app syncs the cube with SERVER time
  (D73). The step never reaches the cube, the ping SETTLEs when the
  dishwasher stops, and the household's habit becomes an honest "lead
  time" setting that moves scheduled signals earlier and never live ones
  (D76). Proves that a notification object's timing is only as good as
  its clock source, that a fast clock is a preference and not a time,
  and that the short-TTL signal is the first one a clock error kills.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R14.md, Section 08.

  USE CASE 15 — THE MOUNTAIN HUT                            2026-12-02
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 52, summer warden of a 40-bed hut at
  2,800 m. One geostationary satellite link, shared with the guests and
  choked by their photo uploads every evening. No mobile signal. The
  phone sleeps from 22:00 to 04:30. The cube is a v.0 on its home pad at
  the end of the long common-room table. The cohort is four other
  wardens on the massif. A storm cuts the link for three days. With the
  obvious app code (last response, half the round trip), an offline
  session after two nights of a paused monotonic clock writes a time
  13 h behind to the cube, and at reconnection a proxy's cached response
  (Date 50 min old) sets the cube 50 min slow: the neighbour's
  "helicopter at 07:00, add your gas order" ping (TTL 15 min) expires
  unplayed and the 14:00 Memory question lands at 14:50. With R15's
  ServerClock (D78) the guard drops the pre-sleep samples, the app
  refuses to sync with nothing to vouch for the time, the cube keeps its
  own RTC through the storm, and at reconnection three agreeing samples
  outvote the cached one: the ping SETTLEs at 13:40 and the Memory
  question NUDGEs at 14:00. Proves that old data that looks fresh is
  more dangerous than no data, that the right sync is sometimes none,
  that one sample is never enough to set a clock, and that a shared
  link is asymmetric exactly when the room is busiest.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R15.md, Section 08.

  USE CASE 16 — THE CORNER DESK                             2026-12-04
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 38, freelance illustrator at an
  L-shaped corner desk: monitor and keyboard on the left arm, a drafting
  board on the right arm at 90°. A v.2 cube on its home pad in the inside
  corner. The work moves in seasons: weeks at the board for a commission,
  then a week of admin at the screen. The app knows which arm is in use
  from the device the session runs on (desktop vs the board's tablet).
  Without a wheel, landing slip walks the cube's heading off by ~10°
  (p95 31.7°) in a month. The greeting LEAP aims at the lamp and the
  runway re-check downgrades it to a HOP. During a commission the cube
  faces the empty chair 90° away. With R16's FSM v0.5 (reaction wheel,
  turns only in the air), every flight the cube was going to make anyway
  carries a small correction (heading within 3.9° p95). When the board
  has been the active station for 48 h, the cube comes round 90° at
  ≤ 3° per flight: 30 flights, about four days, 670 mJ. Too little per
  flight to notice, like a houseplant turning toward a window. JUMPs
  still fly straight (F139). Proves that facing is part of the message,
  that the cube should follow where you have been working rather than
  where you are this minute, that a turn is free only in the air, and
  that slow turns are also the cheap ones (energy ∝ ψ²).
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md, Section 08.

  USE CASE 17 — THE REACH                                   2026-12-07
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 61, retired geography teacher. After
  a stroke, reduced reach on the left side. Uses a wheelchair indoors,
  and lives at the kitchen table. A carer wipes the table twice a day
  and puts the cube back by eye. Without a wheel, the greeting LEAP's
  40 mm go wherever the cube happens to face: across the table, or
  toward the side the operator cannot reach. With R17 (v.2 wheel in the
  main loop) the operator sets "face my right hand" once (D93). After
  each lift the cube re-aims at ≤ 3° per flight and never snaps round
  right after a hand has set it down (F149). Between wipes it holds its
  heading within about 5° (F151). The LEAP lands inside the right
  hand's reach. Each flight's turn report shows the household's routine
  and stays operator-private (D90). Proves that the heading can come
  from the operator's body, that most re-aims are caused by other
  people, and that 40 mm toward the good hand can be a reason to buy.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md, Section 08.

  USE CASE 18 — THE QUILTING TABLE                          2026-12-08
  ─────────────────────────────────────────────────────────────────
  Operator profile: Usership tier, 47, runs a small quilt-pattern
  business from a dining table that is also the cutting table, with a
  sewing machine clamped at the far end. The phone lives in another room
  because fabric keeps burying it. A v.2 cube on its home pad at the
  near corner, set to face the chair (D93). Under R17, fabric dragged
  across the table slides the cube 20-30° without lifting it. G7 sees
  no hand, and the next HOP snaps round 11.56° beside a rotary cutter.
  The machine's vibration makes every fix noisier, and the wheel chases
  the noise. With R18 (blended heading estimate, gain 0.4, and a 12°
  shove gate), a fabric drag is recognised as a shove. The cube comes
  back 3° per flight and faces the chair again within about a day, and
  nobody sees it move. Noisy fixes are averaged, not obeyed: the heading
  holds to 6.5-7.4° at a fix σ of 2-3°, with 3-9× less wheel energy.
  The NUDGE reaches the forearms through the table while a seam is being
  pressed. Proves that objects move the cube, not only people, that a
  noisy look should be averaged rather than obeyed, that patience is
  cheap, and that a working surface is a valid home.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R18.md, Section 08.

  USE CASE 19 — THE LONG SILL                               2026-12-09
  ─────────────────────────────────────────────────────────────────
  A translator, 58, Usership tier, in a top-floor flat. One deep stone
  windowsill, 1.1 m long, crowded with herbs, orchids and a pothos; the
  desk at its left end, the reading chair at its right. Mornings start
  with watering. The phone stays in a drawer until noon. A v.2 cube
  lives on its pad in the middle of the sill and walks 200 mm toward
  whichever end the operator is at (D86). Until R19 the walk was
  planned on R10's traverse model, which applied each aim to the hop it was
  computed for. A wheel that turns only in flight cannot do that: the
  real path is 11 mm at p98, too wide by the orchids. One walk in ten
  stopped halfway on a noisy look. A pot pushed back during watering
  slid the cube 25° round; without a pivot the walk drifted 8-10 mm a
  hop toward the pots or the edge ladder (93 % of shoved walks passed
  the 15 mm gate with R18's patient re-aim). With R19 (planner in C, each hop aimed from where the last
  will land, position blend 0.3, pivot when one flight cannot fix the
  heading), the path holds to 8 mm at p98. A shove costs two in-place
  HOPs and about four seconds, and the cube arrives at the desk end to
  NUDGE and LEAP as before. Proves that the cube's space can be a path,
  that a hop must be aimed before it leaves the table, that patience is
  right at rest and wrong while walking, and that the operator's own
  care can move the cube without their having to notice.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md, Section 09.

  USE CASE 20 — THE HALLWAY CONSOLE                         2026-12-10
  ─────────────────────────────────────────────────────────────────
  A hospital pharmacist, 36, Usership tier, on an early rotation, out of
  the door at 05:40 while a partner sleeps behind the hall wall. A
  900 mm console by the front door holds a lamp, a key bowl and the post.
  The phone charges in the kitchen. A v.2 cube lives on its pad at the
  near end. Its goal is the spot in front of the key bowl, 200 mm away,
  with the rim 15 mm beyond. Under R19 the walk ends where the stride
  count happens to leave it: ±13 mm at p98 on 20 mm strides, and ±21 mm
  on 40 mm strides (18 mm past the goal). That puts the cube in the bowl
  about one morning in fifty. Eleven landings on a hollow console carry
  into the bedroom. With R20, the stride is a cam level, not a new
  gesture. At the measured σ 1.5° the cube walks on LEAP-length strides,
  with only 5-6 landings, and re-spaces the last two to fit what is
  left. It stops within 11 mm of the spot at p98, clear of the bowl. It
  waits until the hall light says someone is up, and NUDGEs once when
  the keys are picked up. In the evening it walks back on 20 mm strides.
  Proves that where the cube stops is a design input, that the number of
  landings is a choice, that the stride can depend on the hour, and that
  waiting for someone to be there is part of the walk.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md, Section 09.

  USE CASE 21 — THE BALCONY TABLE                           2026-12-11
  ─────────────────────────────────────────────────────────────────
  A freelance translator, 44, Usership tier, who works the first two
  hours of each summer day at a 60 cm round bistro table on a
  fourth-floor balcony, with the phone left indoors on purpose. A v.2
  cube's pad sits at the wall side of the table. On a table this small
  nearly every walk ends near the rim. With the R20 FSM every stride
  needs the LEAP's 125 mm of table ahead, so a walk to the cup stalls
  19.5 mm short with a HOP in place, which looks like a fault. In R21
  the stride is in the state machine, and the runway follows the stride
  (105 mm for 20 mm, 93 mm for the 8 mm floor, with the R01 margin
  intact). The cube arrives beside the cup in nine soft landings and
  NUDGEs once. If a landing slides long, the FSM shortens the next
  stride to what fits rather than cancelling it. In afternoon sun the
  ToF under-reads, and the cube does less rather than more. An 8 mm
  stride that goes over the rim is declared a fall at 79 ms rather than
  177 ms. Proves that the edge sets the step, that shortening beats
  cancelling, and that outdoors a sensor that under-reads fails safe
  but visibly.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R21.md, Section 10.

  USE CASE 22 — THE BOOKSHOP COUNTER                        2026-12-12
  ─────────────────────────────────────────────────────────────────
  The owner of a small second-hand bookshop, 58, Usership tier, alone
  behind a 1,200 × 450 mm oak counter most weekdays, who cannot look at
  a phone while serving. A v.2 cube's pad sits at the back-left; the
  operator works at the right-hand end with the stock ledger; the till
  sits in the middle, 60 mm from the customer side. The walk to the
  ledger must bend about 9° just past the till, where the front edge is
  close. Under R21, a stride that meets a short re-check is shortened
  to what fits (12 mm), which can only turn 5.9°, so the bend is missed
  and the walk risks a corridor stop beside the till. In R22 the FSM
  knows the turn floor (18.3 mm for 9°) and pivots instead, which turns
  the full 9°. On the straight, a 40 mm stride that meets a book slid
  across the counter now shortens to 15 mm instead of thumping in place.
  The cube waits for the customer to leave, walks, and NUDGEs once by
  the pencil. Proves that a walk turning near an edge needs a floor,
  that a 40 mm walk stride must be as shortenable as any other, and
  that in a shop where the cube stops is public.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R22.md, Section 10.

  USE CASE 23 — THE WATCHMAKER'S MAT                        2026-12-14
  An independent watch repairer, 46, Usership tier, working at a beech
  bench with a rubber mat, parts trays and a timegrapher, loupe in one
  eye, phone in another room. Here a thump in place is not noise but
  damage: a HOP on beech can shift a hairspring on the mat. The v.2 cube
  walks only the strip behind the mat, round the timegrapher, with a
  185 mm apron at the bend (R23 D123) so it never arrives facing an
  obstacle closer than its HOP runway, where it could not turn at all
  (R23 F198). When a parts tray blocks the strip, the walk shortens one
  stride and then stops (WALK_STOP_BLOCKED) and NUDGEs once, where R21
  and R22 would thump 43-45 times. The cube books where it actually is
  (read-back), so it never ends on the mat. Proves that a gesture in
  place is not always harmless, that where a cube may turn is planned
  by the platform before the walk, and that in-place gestures per walk
  are a product metric. Adds a per-surface "no thump" setting and
  "hands busy" from instrument sessions (D125).
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md, Section 10.

  USE CASE 24 — THE PERFUME ORGAN                           2026-12-16
  An independent perfumer, 38, Usership tier, composing at a tiered
  desk of about 300 glass vials, with a 0.001 g scale on the work
  surface; works through the nose and will not put down a pipette for a
  phone. Nothing ever sits on the cube's path here: the 120 mm lane
  along the front edge is lined by vials behind and the edge in front.
  R24 found that what stands beside a walk matters as much as what
  stands on it: on 20 mm strides the cube's heading weaves (sd 3.9°,
  12.7-13.5° at p99.9), and when it swings toward the glass its ToF
  sees a vial inside the 85 mm HOP runway and the walk is blocked
  (R24 F205). The platform checks every walk before sending it
  (checkWalk, 25 mm side gap, D126) and, where the room does not allow
  it, NUDGEs on the pad instead of sending a walk that may stop halfway
  (D128). Proves that side clearance is a steering property, not a
  contact distance, and that a signal that starts and silently stops is
  worse than a NUDGE on the pad.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R24.md, Section 10.

  USE CASE 25 — THE BONSAI BENCH                            2026-12-17
  A retired surveyor, 61, Legacy tier, wintering a dozen bonsai on a
  1.8 m bench in a sunroom; hands in soil and wire for an hour at a
  time, phone left in the kitchen on purpose. The only way from the
  cube's pad to the turntable is an 88 mm lane between two rows of pots.
  R25 found that the cube's heading weave on short strides is caused by
  its own aim law (steering per hop, so half the stride asks for twice
  the heading, F209) and that steering per 40 mm travelled removes it
  (sd 3.9° → 2.6°, F210). That cuts the side gap a walk needs from 25 to
  21 mm (D130), so the lane needs 87 mm instead of 95: refused under
  R24, open under R25. Pivots (in-place HOPs beside living trees) fall
  2.5×. Proves that how a cube steers decides which places it can reach
  at all, and that a cube taking shorter steps near fragile things must
  not, for that reason, wobble more near them.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R25.md, Section 10.

  USE CASE 26 — THE CALLIGRAPHY DESK                        2026-12-18
  A lettering artist, 38, Usership tier, doing hand commissions at a
  felt-covered desk: ink and water on the left, finished sheets drying
  along the back, phone in a drawer because a buzz mid-stroke ends the
  sheet. The cube's way to the near edge is an 87 mm lane between two
  drying sheets, and while ink is wet the desk is "no thump". R26
  measured the side gap per stride: under the fixed 40 mm aim 19-21 mm
  at 10-30 mm strides, so one 21 mm rule covers them all (D132); under
  the default per-hop aim no gap up to 25 mm makes 10 or 15 mm strides
  safe, and a 10 mm walk takes ~54 flights with ~18 pivots (in-place
  taps) against ~38 and ~2.4 (F216, F217). The platform now refuses
  those strides under per hop (D133). The gentle 10 mm walk down the
  lane exists only under the fixed aim. Proves that the stride is a
  precondition on a walk, not only the side gap, and that small steps
  near fragile things need a controller that corrects per distance.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R26.md, Section 10.

  USE CASE 27 — THE LISTENING DESK                          2026-12-19
  A record collector and part-time mastering engineer, 52, Usership
  tier, at a dark walnut desk with a turntable on an isolation plinth at
  one end. One side of one album each evening, no phone; a knock on the
  desk skips the stylus. The cube's walk to the listening seat ends
  beside the plinth, the same geometry as the counter's card reader. R27
  traced R26's residual stuck walks: a 7-10 mm position-estimate error
  makes the aim law turn the cube 9-13° toward the neighbour, its face is
  then inside the 85 mm HOP runway, the stride becomes a NUDGE and the
  walk stops (0 contacts). Apron and aim clip do not remove it; halving
  the ToF position noise (5 → 2.5 mm, EST) does: 7 → 0 stuck per 1.2 M
  at 21 mm, 95 → 4 at 17 mm (F223). The platform keys the side gap to the
  measured ToF σ (D134), and on a dark surface ends walks outside the
  plinth's cone, never during a side. Proves that a lane's rule depends
  on the surface through the cube's sensor, and that walks should end
  short of fragile neighbours, not beside them.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R27.md, Section 11.

  USE CASE 28 — THE GLAZE BENCH                             2026-12-21
  A studio potter and glaze mixer, 44, Usership tier, at a black epoxy
  lab bench with a 0.01 g scale under a draft shield at one end; wet,
  powdered hands, phone in a drawer. A knock on the bench makes the last
  digit wander and the weighing starts again. R28 measured the side gap
  against the ToF position-fix σ at five points: 2.5 → 17, 3.5 → 21,
  5 → 21, 6-7 → 25 mm, refuse above 7 (D134 extended); above 5 mm about
  1 walk in 2,800 (at 7 mm) also never starts, because one noisy fix puts
  the cube outside its corridor (F229, D137 proposes averaging fixes at
  rest). The scale is marked fragile, so walks toward it end at
  fragileEndMm(), before any pose from which a refused stride could
  leave the cube tapping beside it (D136; every one of 1,470 blocked
  stops in 24 M simulated walks lies beyond that end). Proves that
  "fragile" includes instruments that measure, and that a surface can
  move the rule from walk, to walk wider, to do not walk.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R28.md, Section 11.

  USE CASE 29 — THE LIGHT TABLE                             2026-12-22
  A film-photography archivist and printer, 61, Usership tier, sorting
  negatives on a backlit glass table with a loupe on one side and loose
  strips laid out in order; cotton gloves, room dark, phone face down in
  another room. Glass and backlight may shift every position fix the
  same way (a hypothesis, to be measured). R29 shows why that matters:
  averaging four fixes removes random error (the walks that never start
  go from 434 to 0 per 1.2 M at 7 mm) but not an error that lasts the
  whole walk, and with one the cube can touch a neighbour at the 21 mm
  side gap that looked safe. Until the table is measured against a
  ruler, the cube stays on its pad beside the glass and nudges there.
  Proves that a steady reading is not a true one, and that a cube which
  cannot check itself should stay put.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R29.md, Section 09.

  USE CASE 30 — THE TEA TABLE                               2026-12-23
  A translator, 38, Usership tier, who ends the working day with loose-
  leaf tea on a glass table: a small pot, a row of thin cups, short
  timed infusions, wet hands, phone in another room. The cube marks each
  infusion with one HOP on its pad. It walks only on the empty half of
  the table, and only after checking itself: the pad's place is measured
  once with a ruler, and before each walk the cube compares what it reads
  there with where it knows it is. R30 shows this removes an error that
  repeats across the table, does nothing for one that changes within
  about 250 mm, and that walks toward something hot or fragile must stop
  shorter than R28 said. Proves that a known starting point is worth more
  than more readings, and that near hot water the pad is the right place.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R30.md, Section 09.

  USE CASE 31 — THE LIFE-DRAWING ROOM                       2026-12-24
  An illustrator, 52, Usership tier, who hosts a weekly life-drawing
  evening: poses of 1 to 20 minutes, charcoal hands, a quiet room. The
  cube sits on the wooden platform beside the person posing, who cannot
  look at a clock. One HOP ends a pose; one NUDGE two minutes before the
  end of a long one is felt only by the model. R31 shows why the HOP must
  be a single clean tap: if the coil lets go after the stroke, the moving
  mass falls back and knocks again up to 26 ms after landing. Proves that
  the person who most needs the time may be the one who cannot look.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R31.md, Section 08.

  USE CASE 32 — THE DARK FIELD                              2026-12-25
  A nurse, 45, Usership tier, who photographs the night sky from a dark
  field. One look at a phone undoes twenty minutes of night vision, so
  the cube on the folding table marks the end of a 45-minute exposure
  series with one HOP, its light ring off. Later the table is wet with
  dew. R32 shows why that matters: when the tip slips, a LEAP does not
  just fall short, the cube tumbles. A small test stride tells grip from
  slip, and the cube gives a NUDGE instead. Proves that a notification
  can be useful exactly where light and sound are not allowed, and that
  a cube should test the ground before it jumps.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R32.md, Section 09.

  USE CASE 33 — THE ROW COUNT                               2026-12-26
  A bus driver, 58, Usership tier, who knits in the evening with both
  hands full. A tap on the side table counts a row; every eighth row a
  NUDGE through the wood says the cables cross next. A Memory question
  waits for the end of a row. Wool sheds, which is why R33 matters here:
  feet may slide a little, the tip that pushes off must not. Proves that
  a notification can keep count for people whose hands and eyes are both
  taken. The tap-to-count signal does not exist yet.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R33.md, Section 10.

  USE CASE 34 — THE BRANCH LINE                             2026-12-27
  ─────────────────────────────────────────────────────────────────
  A retired signaller, 61, Usership tier, with a model railway along one
  wall. Both hands and both eyes are on the train. A NUDGE through the
  board says the next one is due; a short walk to the other station says
  where. The cube must stop at the platform and never on the rails, which
  is why R34 matters here: it checks how far strides miss, and lets the
  cube correct its own spring. Proves that where the cube stands can be the
  whole message. The timed walk signal does not exist yet.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R34.md, Section 10.

  USE CASE 35 — THE BINDERY                                 2026-12-28
  ─────────────────────────────────────────────────────────────────
  A translator, 38, Usership tier, who binds books at the kitchen table on
  Sundays. Both hands are covered in paste and the work is a chain of
  waits. One HOP through the table says the paste is ready. Waxed paper
  left on the table is a very slippery floor, which is why R35 matters
  here: the cube must not learn a wrong strength from a bad start. Proves
  that the cube can time a craft no phone may touch. The user-started list
  of waits does not exist yet.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R35.md, Section 09.

  USE CASE 36 — THE PROOF PRINT                             2026-12-29
  ─────────────────────────────────────────────────────────────────
  A school cook, 44, Usership tier, who makes linocut prints on Saturday
  mornings. Ink on both hands, and two clocks at once: ink stiffening on
  the slab, sheets drying on the line. A NUDGE under the forearm for one,
  a HOP for the other. Hands cross the cube's path all morning, which is
  why R36 matters here: the cube must tell a sleeve that brushes it in the
  air from the table it lands on. Proves that a notification which moves
  among people has to feel what touches it. Two user-started reminders
  side by side do not exist yet.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R36.md, Section 10.

  USE CASE 37 — THE TYING BENCH                             2026-12-30
  ─────────────────────────────────────────────────────────────────
  A paramedic, 52, Usership tier, who ties fishing flies on free evenings.
  The thread must stay tight, so neither hand can let go, and the eyes are
  behind a magnifier. One HOP through the wood says the varnish on the
  last fly is dry. The clamped vice rocks the table with every pull, which
  is why R37 matters here: the cube now feels its own HOP land, and takes
  its zero only while the table is still. Proves that a notification can
  wait for a free hand. The signal "my hands are free" does not exist yet.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R37.md, Section 08.

  USE CASE 38 — THE LOOM                                    2026-12-31
  ─────────────────────────────────────────────────────────────────
  A bus driver, 47, Usership tier, who weaves scarves on a table loom
  before the late shift. Weaving is a rhythm, and every beat shakes the
  table the cube stands on. For a rare moment the cube winds its spring,
  feels the beat, waits, and jumps in the pause after it. That is why R38
  matters here: the cube now knows by itself when it is still, and if no
  pause comes the message still arrives, as a NUDGE. Proves that a
  notification can keep time with the person. Nothing checks yet whether a
  NUDGE was felt.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R38.md, Section 08.

  USE CASE 39 — THE WASH DAY                                2027-01-01
  ─────────────────────────────────────────────────────────────────
  A retired postal worker, 63, Usership tier, who washes and mends clothes
  for the neighbours. The folding table stands over the washing machine and
  shakes for most of the morning. A rare moment arrives while the drum
  turns: the cube does nothing and keeps its spring relaxed, and jumps when
  the drum stops to change direction. That is why R39 matters here: before
  it, the cube gave up after 10 s. Proves that a notification can wait
  without anyone noticing that it waits. A NUDGE on a shaking table is
  probably not felt, and the cube still books it as done.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R39.md, Section 08.

  USE CASE 40 — THE LEATHER TABLE                           2027-01-02
  ─────────────────────────────────────────────────────────────────
  A nurse, 35, Usership tier, who makes belts and wallets at the dining
  table on days off. Punching holes with a mallet takes five minutes, the
  seam takes an hour. A rare moment arrives between two blows: the cube does
  nothing, and jumps two minutes after the mallet is put away. That is why
  R40 matters here: before it, the cube took the pause between two blows for
  a calm table. Proves that a cube can share a table with a tool. A signal
  that expires during the work is lost without a trace, so rare moments must
  live for hours.
  Full narrative: LOT-CUBIQ-QUANTUM-CUBE-v0-R40.md, Section 09.

--------------------------------------------------------------------------------
08 // BRAND
--------------------------------------------------------------------------------

LOT® Quantum Cube             The object
CUBIQ™                        The experience — software and hardware,
                               one name, one system
LOT®† CUBIQ®                  The combined mark

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0
================================================================================
