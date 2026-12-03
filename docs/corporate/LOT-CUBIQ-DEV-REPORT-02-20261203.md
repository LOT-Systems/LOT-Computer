================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-DEV-REPORT-02
TITLE:    LOT® Quantum Cube (CUBIQ™) v.0 — Development Cycle 02 Report
          Physics Audit · Split Actuation · Firmware · Platform Bridge
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-03
CYCLE:    02 (Cycle 01 = LOT-CUBIQ-QUANTUM-CUBE-v0.md, 2026-07-28)
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md
STATUS:   v.0 — DESIGN LOCK STILL PENDING · ONE ARCHITECTURE AMENDMENT
          PROPOSED (SECTION 03) · NO HARDWARE BUILT
================================================================================

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Read in full before writing, per the Cycle 01 doctrine ("future sessions
read this document first"):

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   (Cycle 01 — my own prior spec)
    The parent spec. Locked: 45mm cube, <120g, one voice-coil reaction
    mass + piezo bias bimorph, 6-axis IMU, ToF edge gate, Qi pad as
    "the table," four-gesture language (NUDGE / HOP / LEAP / SETTLE),
    roadmap v.0 hop → v.1 long jump → v.2 table swings → v.3 levitation
    research. One consumer use case on record (01 — The Desk Migration).

  docs/corporate/LOT-CUBIQ-VISION.md
    §04 "real parental loneliness" and §05 physical-products arc. Use
    Case 02 below is drawn directly from §04.

  docs/corporate/LOT-CUBIQ-OPERATOR.md
    §03 Index of Systems (15 signal sources, 80 patterns, P76/P79/P80
    Diurnal Arc). §04 AI-driven physical delivery. §05 Cohort Connect.

  docs/corporate/LOT_QI46_ENGINE.md
    L108-110 LOT® Institute corpus: "piezoelectric mechanics,
    nano-ceramic architecture, biofield theory, haptic feedback
    language." L750-764 Month-12 Quantum Cube sync: haptic preference
    (pressure, duration, cadence), usage frequency, biofield self-report.

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md (institute.lot-systems.com)
    Products row "Quantum Cube — bioelectric hardware, haptic feedback,
    nano-ceramic, piezoelectric." Tier row "$399/mo priority with
    Quantum Cube sync." Quantum Certified Factory: "a factory that can
    feel the raw material" → design register: the cube senses before it
    acts.

  CODE (read, not modified)
    src/server/routes/api.ts   GET /sync — per-user SSE channel; events
                               are filtered by `data.userId === req.user.id`
                               (see `settings_updated`), 15s ping loop.
    src/shared/types/index.ts  `SyncEvents`, `LogEvent` incl.
                               'emotional_checkin'; `EmotionalCheckInType`
                               = 'morning' | 'evening' | 'moment'.
    src/client/sync.ts         Typed EventEmitter<SyncEvents>.

  No other CUBIQ hardware document exists in the repo between Cycle 01
  and today. This is the second entry in the series.

--------------------------------------------------------------------------------
01 // CYCLE 02 SUMMARY (READ THIS IF NOTHING ELSE)
--------------------------------------------------------------------------------

  1. PHYSICS AUDIT of the Cycle 01 single-voice-coil design. Finding:
     a 30g internal reaction mass driven by a voice coil is sufficient
     for NUDGE, SETTLE, and the <10mm HOP, but is NOT sufficient for the
     ~40mm LEAP and is an order of magnitude short of the v.1 LONG JUMP.
     Cause: reaction-mass hopping loses ~75% of its energy in the
     internal collision at 30g/120g mass ratio, and the required coil
     force (~24 N) is beyond any voice coil that fits a 45mm cube.

  2. AMENDMENT PROPOSED — SPLIT ACTUATION. Keep the voice coil for
     NUDGE and SETTLE (the "haptic voice"). Add a second, slow-charge /
     fast-release SPRING-LATCH LEG through the base face for HOP and
     LEAP (the "jump muscle").
     This is an EXTENSION, not a replacement — consistent with the
     Cycle 01 rule "nothing in v.0 is thrown away."

  3. LANDING DOCTRINE REVISED. Active self-righting with a voice coil is
     not physically credible on a flat-faced cube. v.0 replaces
     "corrective micro-pulse" with PASSIVE UPRIGHT STABILITY (low centre
     of mass + amplitude gating). Active righting moves to v.2, where a
     reaction flywheel arrives anyway for table swings.

  4. FIRMWARE STATE MACHINE specified (Section 06), including the
     NOTIFICATION BUDGET — a hard cap on gestures per hour, enforced on
     the device, not only on the server.

  5. PLATFORM BRIDGE specified (Section 07) against the real `/sync` SSE
     channel already in production. One new event: `cubiq_gesture`.

  6. CONSUMER USE CASE 02 — THE DISTANT KITCHEN (Section 10). Appended
     to the parent spec §07 as well.

--------------------------------------------------------------------------------
02 // PHYSICS AUDIT — WHAT EACH GESTURE ACTUALLY COSTS
--------------------------------------------------------------------------------

Assumptions: total mass M = 0.120 kg, g = 9.81 m/s², ballistic flight,
no air drag (negligible at these speeds and sizes). "Bias angle" is
measured from vertical; Cycle 01 specified 5-15°.

  2.1 TAKEOFF REQUIREMENTS

  GESTURE        TARGET                   TAKEOFF v    KE AT TAKEOFF
  ───────        ──────                   ─────────    ─────────────
  NUDGE          no liftoff, felt only    0            ~0 (vibration)
  HOP            10mm rise, in place      0.44 m/s     0.012 J
  LEAP           40mm range @ 15° bias    0.89 m/s     0.047 J
                   (apex ≈ 37mm)
  LONG JUMP v.1  150mm range @ 15° bias   1.72 m/s     0.177 J
                   (apex ≈ 140mm — too high, see 2.3)
  LONG JUMP v.1  150mm range @ 45°        1.21 m/s     0.088 J
                   (apex ≈ 38mm — preferred)

  Range formula: R = v² · sin(2θ) / g, θ from horizontal.
  At 15° from vertical, sin(2θ) = sin 150° = 0.5 → half the range of a
  45° launch for the same energy. A near-vertical bias is ENERGY-
  EXPENSIVE for distance. Conclusion: the LEAP and the LONG JUMP need a
  shallower, controllable launch angle — which the piezo bias bimorph
  cannot deliver (piezo bimorph strokes are sub-millimetre; they can
  tilt a launch by a few degrees at most).

  2.2 WHY THE VOICE COIL ALONE FALLS SHORT

  Internal reaction-mass hopping: an internal mass m_r is accelerated
  upward relative to the shell, strikes a top stop, and the whole body
  leaves the ground with velocity v = (m_r / M) · v_r (perfectly
  inelastic stop). Fraction of the mass's kinetic energy that becomes
  body motion = m_r / M.

  With m_r = 30g (25% of mass budget), stroke s = 8mm:

  GESTURE   BODY v    MASS v_r    ACCEL (v_r²/2s)   COIL FORCE   VERDICT
  ───────   ──────    ────────    ───────────────   ──────────   ───────
  HOP       0.44      1.77 m/s    196 m/s²          5.9 N        MARGINAL — OK
  LEAP      0.89      3.54 m/s    783 m/s²          23.5 N       NO
  LONG J.   1.21      4.84 m/s    1464 m/s²         43.9 N       NO

  Voice-coil actuators that fit a ~30mm envelope deliver peak forces in
  the low single-digit to ~10 N range. 5.9 N for the HOP is achievable
  with a short overdrive pulse; 23.5 N is not. Energy efficiency is
  also poor: only 25% of the coil's mechanical output reaches the body.

  2.3 WHAT A SPRING-LATCH LEG BUYS

  A leg that pushes DIRECTLY on the table (instead of on an internal
  mass) has no internal collision loss. Realistic spring-to-body
  efficiency for small jumpers is in the 40-60% range (losses: leg mass,
  friction, latch, foot slip). Design figure: 50%.

    LEAP       0.047 J body → ~0.10 J stored
    LONG JUMP  0.088 J body → ~0.18 J stored (45° launch)

  0.18 J is a small, safe amount of stored energy (comparable to a
  ballpoint-pen click spring scaled up a few times). It is charged
  SLOWLY by a micro gear-motor (~0.2 W mechanical → <1 s wind time),
  released FAST by a latch. Small motor, big jump. This is the standard
  power-amplification principle used in jumping micro-robots and in
  nature (fleas, locusts), and it is the only route within the 120g /
  45mm budget to the v.1 brief.

  2.4 LANDING LOADS

  LEAP apex 37mm → impact velocity ≈ 0.85 m/s. Elastomer feet with
  ~2mm effective crush → peak deceleration ≈ 180 m/s² (~18 g), ~5 ms.
  Acceptable for a potted PCB, LiPo cell, and MEMS sensors.
  Acoustic target: impact < 35 dBA at 1 m on hardwood. A loud "clack"
  on a desk violates the "presence without spectacle" principle; foot
  durometer (Shore A 30-40) is a primary design variable, not cosmetic.

--------------------------------------------------------------------------------
03 // ARCHITECTURE AMENDMENT — SPLIT ACTUATION (PROPOSED, NEEDS S-2 SIGN-OFF)
--------------------------------------------------------------------------------

  CYCLE 01 (LOCKED)                     CYCLE 02 (PROPOSED)
  ─────────────────                     ───────────────────
  1 × voice coil + 30g reaction mass    1 × voice coil + 20g mass
    → all four gestures                   → NUDGE, SETTLE
                                            ("the haptic voice")
  1 × piezo bias bimorph                1 × piezo bimorph, re-purposed
    → tilt launch 5-15°                   → high-frequency texture layer
                                            for NUDGE (felt, not heard)
                                        + 1 × SPRING-LATCH LEG (NEW)
                                          torsion spring, ~0.2 J store,
                                          micro gear-motor wind, latch
                                          release, leg exits base face
                                          at an adjustable 30-60° angle
                                          → HOP at partial wind
                                            (~0.025 J stored),
                                            LEAP at full v.0 wind,
                                            LONG JUMP (v.1)
                                          ("the jump muscle")

  WHY THE HOP MOVES TO THE LEG
    Lightening the reaction mass to 20g (to pay for the leg's grams)
    raises the voice-coil HOP force from 5.9 N to ~8.7 N — no longer
    credible. One actuator for all jumps, one for all feelings, is the
    cleaner split anyway.

  WHY THE PIEZO STAYS
    The LOT® Institute corpus names piezoelectric mechanics as a core
    bioelectric material (QI46 L110; CQGS Products row). Cycle 02 does
    not remove it — it moves it to the job piezo is genuinely good at:
    fast, quiet, fine-grained vibration texture. The NUDGE becomes a
    two-layer signal: voice-coil thump (body) + piezo shimmer (grain).
    That texture IS the "haptic feedback language" the Institute names.

  WHY THIS DOES NOT FORECLOSE v.2 / v.3
    - v.2 table swings add a reaction FLYWHEEL (yaw torque + active
      righting, the same principle as academic self-balancing cubes).
      The spring leg and flywheel share the base volume; both are
      already budgeted in Section 04.
    - v.3 levitation research (acoustic or magnetic, Cycle 01 §06) is
      a property of the PAD, not the cube's actuators. Mass discipline
      today keeps that door open.

  DECISION REQUESTED FROM S-2
    Approve split actuation as the v.0 baseline, OR down-scope v.0 to
    NUDGE / HOP / SETTLE only (voice coil alone) and defer the LEAP to
    v.1. Both are honest. The amendment is recommended because the LEAP
    is the single gesture in Use Case 01 that creates the "physical
    greeting," and it is the gesture that makes CUBIQ™ not-a-vibrator.

--------------------------------------------------------------------------------
04 // MASS & VOLUME BUDGET (v.0 · 45mm CUBE · TARGET ≤120g)
--------------------------------------------------------------------------------

  SUBSYSTEM                         MASS (g)   POSITION        NOTES
  ─────────                         ────────   ────────        ─────
  Shell, nano-ceramic composite,
    ~1.2mm wall, 6 faces             38        envelope         largest
                                                                single item;
                                                                ceramic-filled
                                                                polymer, not
                                                                monolithic
                                                                ceramic (drop
                                                                tolerance)
  Voice coil + 20g reaction mass     28        centre axis
  Spring-latch leg + gear-motor      16        lower third
  Piezo bimorph + driver              3        base face
  LiPo cell, ~180 mAh                 5        lower third      low CoM
  Main PCB (MCU + BLE + IMU +
    power), potted                    8        mid
  ToF sensors × 2 (fwd + down-fwd)    2        base edge
  Qi receive coil + ferrite           6        base face
  Elastomer feet × 4                  2        base corners
  Fasteners, wiring, adhesive         5
  ───────────────────────────────── ────
  TOTAL                             113 g      margin 7g (6%)

  CENTRE OF MASS TARGET: ≤ 17mm above base (≤ 38% of height). Every
  heavy part (cell, leg, motor, coil base, Qi ferrite) sits in the lower
  half. This is what makes passive upright landing (Section 05) work.

  6% margin is thin. Rule for Cycle 03: any added part must displace an
  existing gram. The first candidate to cut is shell wall thickness.

--------------------------------------------------------------------------------
05 // LANDING & SAFETY DOCTRINE (REVISED)
--------------------------------------------------------------------------------

  5.1 PASSIVE UPRIGHT, NOT ACTIVE RIGHTING
    Cycle 01 specified "a corrective micro-pulse from the same actuator
    rights it" if the cube lands tilted >25°. Audit: a vertical voice
    coil produces vertical force; it cannot generate the roll torque to
    lift a 120g cube off its side face. That claim is withdrawn.

    v.0 replacement:
      (a) Low CoM (Section 04) — a cube resting on a face is already
          stable; a landing tilt resolves back onto the base face as
          long as the CoM stays inside the base footprint at contact.
      (b) Amplitude gating — LEAP is permitted only when the IMU
          confirms the cube is level (<3°) and the down-forward ToF
          confirms a flat landing zone.
      (c) If the cube still ends on a side face, it says so: the
          LED ring (pairing/state only, per Cycle 01 §02) shows a slow
          single pulse and the app shows "CUBIQ resting on side —
          return to pad." No motion is attempted. A cube that flails
          trying to right itself is worse than a cube that waits.
      (d) Active righting returns in v.2 with the reaction flywheel.

  5.2 EDGE GATE (CARRIED FROM CYCLE 01, TIGHTENED)
    - Two ToF sensors: forward, and 45° down-forward (detects the drop
      itself, not just obstacles).
    - LEAP requires ≥ 2 × predicted landing distance of clear, flat
      surface in the launch direction.
    - v.0 default operating zone = THE PAD. The cube knows it is on the
      pad by Qi coupling. Off-pad, only NUDGE and SETTLE are allowed.
      This one rule removes most real-world fall risk.
    - Gate: 100/100 edge-approach trials (Cycle 01) + 100/100 "off-pad
      LEAP refused" trials (new).

  5.3 CHILDREN & PETS
    A 45mm cube is above the small-parts choke threshold, but a jumping
    object invites play. v.0 is labelled 14+, the spring leg is
    mechanically shrouded (no pinch point when wound), and the spring
    auto-unwinds (motor back-drive) after 60 s if a LEAP is cancelled,
    so the cube never sits armed.

--------------------------------------------------------------------------------
06 // FIRMWARE — STATE MACHINE & NOTIFICATION BUDGET
--------------------------------------------------------------------------------

  6.1 STATES

    SLEEP ──(BLE gesture cmd)──▶ WAKE ──▶ PREFLIGHT ──fail──▶ DOWNGRADE
                                             │                    │
                                           pass            (LEAP→HOP→NUDGE,
                                             │              or REFUSE)
                                             ▼                    │
                                   ┌──── GESTURE ◀────────────────┘
                                   │   NUDGE / SETTLE: voice coil + piezo
                                   │   HOP / LEAP: WIND (≤1 s) → FIRE
                                   ▼
                                AIRBORNE (IMU free-fall < 0.3 g)
                                   ▼
                                LANDED (impact spike + settle < 300 ms)
                                   ▼
                                REPORT (telemetry packet → app)
                                   ▼
                                SLEEP

  6.2 PREFLIGHT CHECKS (all must pass for LEAP; first two for HOP)
    P1  Level: |tilt| < 3°
    P2  Battery > 15% (or on pad)
    P3  On pad (Qi coupling present)
    P4  Forward + down-forward ToF: clear zone ≥ 2 × predicted range
    P5  No motion in last 2 s (operator not holding / moving the cube)
    P6  Notification budget not exhausted (6.3)

  6.3 NOTIFICATION BUDGET — THE ANTI-FEED, IN SILICON
    The software cubic's thesis is "LOT® invests attention and returns
    structure." A device that can jump on your desk can also become the
    most intrusive notifier you own. So the limit lives in firmware,
    where no server bug or growth experiment can lift it:

      LEAP       max 3 / day
      HOP        max 2 / hour
      NUDGE      max 6 / hour
      SETTLE     unlimited (no visible motion)
      QUIET      operator-set window (default 22:00-07:00): NUDGE and
                 SETTLE only, amplitude halved
      BACKOFF    if the operator does not engage within 2 h of a
                 gesture, the next gesture of the same class is
                 downgraded one step. Unanswered presence gets quieter,
                 never louder.

    The server MAY request less. The firmware NEVER performs more.

  6.4 TELEMETRY PACKET (closes the QI·46 loop, QI46 L750-764)
    {
      gesture:        "LEAP" | "HOP" | "NUDGE" | "SETTLE",
      requested:      gesture requested by server,
      performed:      gesture actually performed (after downgrade),
      refusedReason:  null | "tilt" | "edge" | "offpad" | "budget" | ...,
      airtimeMs:      number | null,
      landingTiltDeg: number | null,
      engagedAfterS:  seconds until operator touched cube or opened
                      lot-systems.com (null if > 2 h),
      firmware:       "cubiq-fw-0.2.x"
    }
    `engagedAfterS` is the QI·46 "haptic preference — cadence" signal,
    measured rather than self-reported.

  6.5 SILICON CLASS (candidate, not locked)
    BLE 5.x SoC with integrated MCU, 6-axis IMU with free-fall interrupt,
    two small ToF ranging sensors, H-bridge for voice coil, low-side
    driver for gear-motor, piezo boost driver, Qi receive IC, LiPo
    charger + fuel gauge. All are mature, commodity component classes.

--------------------------------------------------------------------------------
07 // PLATFORM BRIDGE — HOW lot-systems.com TELLS THE CUBE TO MOVE
--------------------------------------------------------------------------------

  7.1 TRANSPORT (USES WHAT EXISTS)
    The cube speaks BLE only (no Wi-Fi in v.0 — power, cost, attack
    surface). A paired bridge relays:

      lot-systems.com  ──SSE GET /sync──▶  BRIDGE  ──BLE GATT──▶  CUBE
                       ◀──POST telemetry──         ◀──notify────

    v.0 bridge = the operator's LOT® web app tab via Web Bluetooth
    (Chromium-class browsers), or a small companion app. The existing
    `/sync` SSE endpoint (src/server/routes/api.ts) already delivers
    per-user events with userId filtering and a 15 s keep-alive ping —
    the bridge is one more listener, not new infrastructure.

  7.2 NEW SYNC EVENT (PROPOSED — NOT YET IMPLEMENTED)
    Added to `SyncEvents` in src/shared/types/index.ts:

      cubiq_gesture: {
        userId:   string
        gesture:  'NUDGE' | 'HOP' | 'LEAP' | 'SETTLE'
        signal:   'memory_ready' | 'badge_unlock' | 'assembly_advance'
                | 'kin_checkin'            // Use Case 02
        rarity?:  'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
                | 'mythic' | 'cosmic'
        issuedAt: number                   // ms epoch; cube ignores
                                           // commands > 10 min old
      }

    Handled in the `/sync` switch exactly like `settings_updated`:
    written only when `data.userId === req.user.id`. No other operator's
    events ever reach a cube.

  7.3 SIGNAL → GESTURE MAP (v.0)
    memory_ready          → NUDGE
    badge_unlock common/uncommon → HOP
    badge_unlock rare+    → LEAP
    assembly_advance      → SETTLE
    kin_checkin           → NUDGE (or HOP once/day — see Use Case 02)

    Implementation note for the code cycle: this PR has NOT touched
    src/. The type and handler are a spec. They land with the first
    bridge prototype so that no event is emitted to an audience with
    zero subscribers.

--------------------------------------------------------------------------------
08 // v.0 TEST PLAN & GATES (CONSOLIDATED)
--------------------------------------------------------------------------------

  ID    TEST                                   PASS CRITERION
  ──    ────                                   ──────────────
  T01   HOP cycle endurance                    500/500 hop + land upright
                                               (Cycle 01 gate, unchanged)
  T02   LEAP displacement                      40 ± 10mm, 45/50 trials,
                                               wood · glass · laminate
  T03   Edge approach                          100/100 refusals
  T04   Off-pad LEAP refusal (NEW)             100/100 refusals
  T05   Landing upright rate (NEW)             ≥ 98% upright on LEAP
  T06   Landing acoustic (NEW)                 < 35 dBA @ 1 m, hardwood
  T07   Budget enforcement (NEW)               firmware rejects the
                                               4th LEAP/day with server
                                               spoofing unlimited cmds
  T08   Stale command rejection (NEW)          commands > 10 min old
                                               ignored, 100/100
  T09   Spring auto-unwind (NEW)               armed → disarmed ≤ 60 s
                                               after cancel, 100/100
  T10   Drop                                   26 drops from 1 m onto
                                               plywood, functional after
  T11   End-to-end latency                     server emit → gesture
                                               start < 3 s (p95)

--------------------------------------------------------------------------------
09 // RISKS & OPEN QUESTIONS
--------------------------------------------------------------------------------

  R1  MASS MARGIN 6%. Highest-probability failure of the v.0 spec.
      Mitigation: shell-wall and leg-material trade study in Cycle 03.
  R2  SPRING-LEG SEAL. The leg exits the base face; dust and crumbs on
      a kitchen table will find that slot. Needs a self-wiping gasket.
  R3  WEB BLUETOOTH COVERAGE. Not available in all browsers (notably
      not in Safari/iOS). A companion app may be mandatory for v.0
      rather than optional. Decide before bridge prototyping.
  R4  "LEVITATION" LANGUAGE. Keep v.3 described as a research track in
      all consumer-facing copy. Promising levitation on a v.0 box is
      the fastest way to lose trust earned by the anti-feed thesis.
  R5  NOT A SAFETY DEVICE. Use Case 02 touches elder presence. CUBIQ™
      must never be marketed as fall detection, medical alert, or
      emergency notification. Absence of a gesture means nothing.
  Q1  Pad size: 120 × 120mm minimum gives LEAP ±40mm with safe margin;
      v.1 LONG JUMP (150mm) needs a 300mm+ pad or off-pad permission.
      Pad geometry should be decided together with v.1, not after.
  Q2  Does the cube face matter? With passive upright and one Qi face,
      yes. A six-face-symmetric cube (coil + feet on every face) would
      make "landing upright" meaningless — elegant, but heavy. Park.

--------------------------------------------------------------------------------
10 // CONSUMER USE CASE 02 — THE DISTANT KITCHEN                  2026-12-03
--------------------------------------------------------------------------------

  (Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07.)

  Operator profiles: two Usership operators, linked by mutual consent
  as KIN in Cohort Connect. One is a 74-year-old mother living alone in
  a different city. The other is her son, 41, a father of two himself.
  Each has a CUBIQ™ on its pad on the kitchen table.

  The source text is LOT-CUBIQ-VISION.md §04: "real parental
  loneliness ... real fathers and mothers feel of being needed." The
  software cubic already holds both of them. Neither phones the other
  every morning — he is getting children out the door, she does not
  want to be "a burden." So the daily question "is she alright?" lives
  as a low hum of guilt in him, and "does he think of me?" lives as a
  quiet ache in her.

  07:40, her kitchen. She opens lot-systems.com and completes her
  morning emotional check-in (EmotionalCheckInType 'morning'). Her
  answer — 'calm', a note about the garden — stays hers. LOT® sends
  nothing of its content anywhere.

  07:41, his kitchen, 600 km away. His cube performs THE NUDGE: a body
  thump and piezo shimmer felt through the table under the cereal
  bowls. No text, no mood, no screen. Only: she has passed through her
  cubic this morning. He touches the top face of the cube on his way
  out — a capacitive touch the firmware reports as `engagedAfterS: 340`.

  07:47, her kitchen. Because he touched it, her cube performs one HOP
  — the first visible motion of her day. Kin HOP is limited to once per
  day by the notification budget (Section 06.3), so it stays rare enough
  to mean something. She laughs, alone in her kitchen. That laugh is,
  literally, an entry in the CQGS Bioethics Index ("laughter, sleep,
  nutrition, biofield emission").

  What CUBIQ™ did NOT do, by design:
    - It did not send him her mood, her note, or her location.
    - It did not alarm him on a morning she did not check in. Silence
      is just silence (Risk R5). If she wants to rest, she rests.
    - It did not ask either of them to "reply." A touch is optional.

  Why only hardware can do this: a push notification saying "Mom
  checked in" is a status update — it reads as surveillance and gets
  muted within a week. A small object moving on the table where she
  used to feed him is a gesture. The cube carries no information beyond
  one bit — and that bit is the one that matters: "I'm here. You're
  here."

  New platform signal required: `kin_checkin` (Section 07.2), emitted
  only when both operators have opted in to a KIN link, revocable by
  either at any time with immediate effect.

  Commercial reading: this is the first use case that sells CUBIQ™ in
  PAIRS. One Usership operator gifting a cube + Usership seat to a
  parent is the natural acquisition path for the $399/mo "priority
  with Quantum Cube sync" tier named in the CQGS white paper.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (03) — WORK ORDER
--------------------------------------------------------------------------------

  1. S-2 decision on split actuation (Section 03).
  2. Mass trade study: shell wall 1.2 → 0.9mm, leg material; recover
     ≥ 10g margin.
  3. Bench rig spec for the spring-latch leg alone (no shell): measure
     stored-energy-to-range efficiency; replace the 50% design figure
     with a measured number.
  4. Bridge decision (R3): Web Bluetooth vs companion app.
  5. Pad geometry linked to v.1 range (Q1).
  6. Consumer Use Case 03.

--------------------------------------------------------------------------------
12 // CHANGE LOG
--------------------------------------------------------------------------------

  CYCLE  DATE        DOCUMENT                              CHANGE
  ─────  ────        ────────                              ──────
  01     2026-07-28  LOT-CUBIQ-QUANTUM-CUBE-v0.md          v.0 spec opened; UC 01
  02     2026-12-03  LOT-CUBIQ-DEV-REPORT-02-20261203.md   physics audit; split
                                                           actuation proposed;
                                                           righting claim withdrawn;
                                                           firmware + bridge spec;
                                                           UC 02
                     LOT-CUBIQ-QUANTUM-CUBE-v0.md          §07 UC 02 appended;
                                                           §09 cycle index added

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-DEV-REPORT-02
================================================================================
