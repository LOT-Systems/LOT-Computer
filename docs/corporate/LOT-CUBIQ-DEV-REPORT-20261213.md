================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-DEV-REPORT-20261213
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report, Cycle 02
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-13
VERSION:  0.2 — ACTUATOR PHYSICS, POWER, FIRMWARE, SIGNAL BRIDGE
STATUS:   v.0 — PRE-HARDWARE · DESIGN LOCK CANDIDATE (4 OF 7 ITEMS CLOSED ON PAPER)
PARENT:   docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md (v.0 spec, Cycle 01)
================================================================================

  CYCLE 01  2026-07-28   v.0 spec opened. Architecture, gestures, roadmap,
                          Use Case 01 (The Desk Migration).
  CYCLE 02  2026-12-13   THIS DOCUMENT. Numbers put under the architecture.
                          One physics correction. Power budget. Firmware
                          state machine. Server → cube signal bridge mapped
                          to real code. Test plan. Use Case 02.

--------------------------------------------------------------------------------
00 // READING LOG — WHAT WAS READ BEFORE THIS CYCLE
--------------------------------------------------------------------------------

  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md   (Cycle 01 — own prior work)
    Read in full. Every section of this report is a delta against it.
    Its Section 07 instruction is honored: Use Case 02 is appended there
    and expanded here. No prior use case is edited.

  docs/corporate/LOT-CUBIQ-VISION.md
    The anti-feed thesis. "LOT® invests attention and returns structure."
    Still the design register for every gesture decision below.

  docs/corporate/LOT-CUBIQ-OPERATOR.md
    The 5-11 minute session and its minute map (ARRIVAL → MEMORY →
    GLANCE → LOG). Self-Care practices: Breathe · Release · Ground ·
    Observe · Connect. Section 04/07 Phase 4: physical extension.

  docs/corporate/LOT_QI46_ENGINE.md
    LOT® Institute corpus line (L110): "piezoelectric mechanics,
    nano-ceramic architecture, biofield theory, haptic feedback
    language." Step 3.3 (L750-764): Quantum Cube Month-12 sync —
    haptic preference / usage frequency / biofield response signals.

  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md   (institute.lot-systems.com)
    Products row: "Quantum Cube — bioelectric hardware, haptic feedback,
    nano-ceramic, piezoelectric." Tier row: "$399/mo priority with
    Quantum Cube sync." Status row L180: "Quantum Cube Hardware —
    PLANNED." The CQGS definition names "hardware" as one of the five
    layers that must reach coherence. This cycle moves that layer from
    a word to a set of numbers.

  docs/benchmark/LOT-MANIFEST.md
    COSMO® Cube (Kuzya's hardware computer) remains a distinct object.
    No naming or BOM overlap introduced this cycle.

  CODE (read, not modified)
    src/server/routes/api.ts:325        GET /sync — the existing SSE
                                         stream (text/event-stream).
    src/server/scheduled-jobs.ts:1429   log event 'badge_unlock' — the
                                         first real trigger the cube
                                         will listen for.
    src/client/utils/sse.ts             listenSSE() with exponential
                                         backoff 1s → 16s. The cube hub
                                         reuses the same reconnect law.

--------------------------------------------------------------------------------
01 // CYCLE 02 SUMMARY — FOR S-2, IN SIX LINES
--------------------------------------------------------------------------------

  1. CORRECTION. The Cycle 01 hop mechanism ("mass driven DOWN against the
     base face") does not produce a clean liftoff. Re-specified: mass is
     launched UP and captured at a top stop. Table supplies the impulse.
     The cube can only jump while it is on a surface. That is a feature.
  2. NUMBERS. THE LEAP needs ~0.89 m/s takeoff, ~0.05 J into the shell,
     ~0.19 J into a 30 g reaction mass, ~0.6 J from the battery per leap.
     All inside small-actuator territory. v.0 is physically buildable.
  3. POWER. Supercapacitor buffer between battery and coil. One 400 mAh
     cell = ~40 days of normal notification use between charges, even
     off the pad.
  4. FIRMWARE. 8-state machine defined. Edge-detection gate sits BEFORE
     the ARM state, not inside it — the cube cannot be armed near an edge.
  5. SIGNAL BRIDGE. The cube never talks to the internet. A hub (the
     charging pad) subscribes to the existing /sync SSE stream and speaks
     BLE to the cube. Zero new server endpoints required for v.0 alpha.
  6. NEW GESTURE CANDIDATE: THE BREATH — a 6-per-minute sub-threshold
     pulse for the Self-Care "Breathe" practice. No new hardware. Use
     Case 02 is built on it.

--------------------------------------------------------------------------------
02 // PHYSICS — THE CORRECTION AND THE NUMBERS
--------------------------------------------------------------------------------

  02.1  WHY "PUSH DOWN" FAILS
  ───────────────────────────
  Cycle 01 Section 03 described a reaction mass driven downward against
  the base face. Walk the forces: the coil pushes the mass down and the
  shell up. But the mass is inside the shell and the shell is resting on
  the table. When the mass reaches the base it strikes the shell's own
  floor, which is backed by the table. The momentum goes into the table.
  Net result: a thud, a vibration, no reliable lift. Useful for THE
  NUDGE. Useless for THE HOP.

  02.2  THE RE-SPECIFIED MECHANISM — UP-LAUNCH, TOP-CAPTURE
  ─────────────────────────────────────────────────────────
     ┌───────────────┐   t0  mass at rest on bottom spring seat
     │  ▓ top stop ▓ │
     │       ▲       │   t1  coil fires. Mass accelerates UP.
     │      [m]      │       Coil reaction pushes shell DOWN into the
     │       │ coil  │       table. Table pushes back. The table is
     │   ═══════════ │       the true source of the jump's momentum.
     └──[ft]─────[ft]┘
                          t2  mass strikes top stop (elastomer, tuned).
                              Momentum m·v_r becomes whole-body
                              momentum M·v. Cube leaves the table.

                          t3  piezo bias strip fires (Cycle 01 element,
                              retained) — 5-15° tilt, forward component.

  Consequence worth stating plainly: the cube CANNOT re-launch in mid-
  air. With nothing below to push against, firing the coil only moves
  the mass inside the shell. A jumping desk object whose physics
  forbids a second jump before landing is the safest possible baseline.

  02.3  THE NUMBERS (g = 9.81 m/s², M = 120 g total, m = 30 g reaction mass)
  ───────────────────────────────────────────────────────────────────────

  GESTURE      TARGET             TAKEOFF v     SHELL KE   MASS v_r   MASS KE
  ───────      ──────             ─────────     ────────   ────────   ───────
  THE NUDGE    no liftoff         0             0          < 0.4 m/s  < 2 mJ
  THE HOP      10 mm rise         0.44 m/s      12 mJ      1.77 m/s   47 mJ
  THE LEAP     40 mm displacement 0.89 m/s      47 mJ      3.54 m/s   188 mJ
               @ 75° launch,
               apex ~37 mm

  Derivations
    HOP     v = √(2gh) = √(2·9.81·0.010) = 0.443 m/s
    LEAP    R = v²·sin(2θ)/g, θ = 75° → sin150° = 0.5
            v² = R·g/0.5 = 0.040·9.81/0.5 = 0.785 → v = 0.886 m/s
            apex = v²·sin²75°/(2g) = 0.785·0.933/19.62 = 0.037 m
    MOMENTUM  m·v_r = M·v → v_r = v·M/m = 4·v
    INELASTIC LOSS  Only m/M = 25% of the mass KE survives the capture.
                    188 mJ in the mass → 47 mJ in the shell.

  02.4  WHAT THE ACTUATOR MUST DO (THE LEAP, worst case)
  ──────────────────────────────────────────────────────
    Stroke available inside 45 mm cube        15 mm
    Required mass acceleration                 v_r²/(2s) = 418 m/s² (~43 g)
    Required coil force on 30 g                12.5 N peak
    Stroke time                                ~8.5 ms
    Mechanical power during stroke             ~22 W peak
    Electrical energy at ~30% coil efficiency  ~0.63 J per LEAP

  Small moving-magnet voice-coil actuators in the 10-20 N peak class
  exist as catalog parts at roughly this envelope. v.0 does not need a
  custom actuator. It needs a catalog actuator and a well-tuned top stop.

  02.5  THE MASS RATIO LEVER (feeds v.1 Long Jump directly)
  ────────────────────────────────────────────────────────
  Only m/M of the mass energy reaches the shell. Raising m from 30 g to
  45 g (same M) cuts v_r by a third and halves the coil energy for the
  same LEAP. v.1's ">150 mm long jump" is a mass-ratio problem before it
  is a stroke problem. Cycle 03 should trade shell grams for reaction-
  mass grams, not hunt for a stronger coil.

--------------------------------------------------------------------------------
03 // POWER ARCHITECTURE
--------------------------------------------------------------------------------

  BATTERY ──▶ boost (5 V) ──▶ SUPERCAP BANK ──▶ H-bridge ──▶ VOICE COIL
     │                            │
     └──▶ 1.8 V LDO ──▶ MCU / BLE / IMU / ToF

  WHY A SUPERCAP
    A 22 W, 8 ms pulse would sag a small LiPo cell, brown out the MCU
    and corrupt the IMU read exactly when landing recovery needs it.
    The supercap takes the hit; the battery refills it slowly.

  SIZING
    Usable energy, 5.0 V → 2.5 V:  ½·C·(5.0² − 2.5²) = 9.4·C joules
    One LEAP (0.63 J) + one correction pulse (~0.15 J) = ~0.8 J
    C ≥ 0.085 F. Specified: 0.33 F (≈ 3 LEAPs of margin, ~2 s refill).

  BUDGET (400 mAh · 3.7 V cell ≈ 5,300 J)
    Standby (BLE connected-idle + IMU low-power)
      ~1.5 mW × 86,400 s                                  ≈ 130 J/day
    Motion — typical day: 8 NUDGE, 3 HOP, 1 LEAP, 2 BREATH
      ≈ 8·0.01 + 3·0.16 + 0.8 + 2·1.5 (+ boost losses)    ≈ 6 J/day
    Total                                                 ≈ 136 J/day
    Days between charges off-pad: 5,300 / 136             ≈ 39

    Standby dominates. Motion is under 5% of the energy story — the
    jumping is cheap; staying connected is what costs.

  The cube lives on its pad. Off-pad endurance matters only for the
  moment the operator carries it to another room. 40 days is enough.

--------------------------------------------------------------------------------
04 // FIRMWARE — THE STATE MACHINE
--------------------------------------------------------------------------------

           ┌────────────┐
           │  SLEEP     │◀──────────────────────────────┐
           └─────┬──────┘                                │
         BLE cmd │                                       │
           ┌─────▼──────┐  edge <20mm or tilted >5°      │
           │  PREFLIGHT │──────────────▶ DOWNGRADE ──┐   │
           └─────┬──────┘   (LEAP/HOP → NUDGE)       │   │
          clear  │                                   │   │
           ┌─────▼──────┐  supercap < threshold      │   │
           │  CHARGE    │──── wait ≤ 3 s, else NACK ─┼───┤
           └─────┬──────┘                            │   │
           ┌─────▼──────┐◀───────────────────────────┘   │
           │  ARM       │  gesture profile loaded        │
           └─────┬──────┘                                │
           ┌─────▼──────┐                                │
           │  FIRE      │  coil pulse + piezo bias       │
           └─────┬──────┘                                │
           ┌─────▼──────┐  IMU: free-fall → impact       │
           │  FLIGHT    │  timeout 400 ms → FAULT        │
           └─────┬──────┘                                │
           ┌─────▼──────┐  tilt >25° → correction pulse  │
           │  RECOVER   │  (max 2 tries, then FAULT)     │
           └─────┬──────┘                                │
                 │ upright · report telemetry ───────────┘

  RULES
    R1  PREFLIGHT gates ARM. The edge check is not an interrupt inside a
        hop — it is a precondition for the hop to exist. A refused LEAP
        becomes a NUDGE, so the operator still receives the signal.
    R2  No queue of motions. If three signals arrive in one second, the
        cube performs the highest-ranked one and the hub drops the rest.
        A cube that hops three times in a row is a feed.
    R3  Quiet hours belong to the operator, not the cube. The hub holds
        a do-not-move window (default: local 22:00-07:00). Inside it,
        only THE SETTLE is permitted.
    R4  FAULT is terminal until the operator lifts and replaces the cube
        (IMU detects pick-up + set-down). No self-clearing faults on a
        moving object.
    R5  Every completed gesture emits one telemetry frame:
        { gesture, t_fire, t_air_ms, landing_tilt_deg, corrections,
          displacement_est_mm, operator_touch_within_60s }
        The last field is the haptic-preference signal QI·46 Step 3.3
        asks for. Touch within 60 s = the gesture landed. No touch =
        softer next time.

--------------------------------------------------------------------------------
05 // SIGNAL BRIDGE — FROM THE INDEX OF SYSTEMS TO THE DESK
--------------------------------------------------------------------------------

  lot-systems.com                  CUBIQ HUB (charging pad)          CUBE
  ───────────────                  ────────────────────────          ────
  log event 'badge_unlock'  ─┐
  memory question ready     ─┼─▶ GET /sync (SSE, existing) ──▶ map ──▶ BLE ──▶ gesture
  assembly phase advance    ─┘   reconnect: 1s → 16s backoff    │      GATT
                                  (same law as listenSSE)        │
                                                                 ▼
                                                       telemetry ──▶ POST (Cycle 03)

  DECISIONS
    D1  The cube has no Wi-Fi and no account. It is a BLE peripheral.
        The hub holds the operator's session. A cube found on the street
        knows nothing and can reveal nothing.
    D2  v.0 alpha reuses GET /sync (src/server/routes/api.ts:325). It
        already streams JSON frames over text/event-stream. Alpha adds
        three event types to that stream, per-operator:
          { "type": "cubiq", "signal": "badge_unlock", "rarity": "rare" }
          { "type": "cubiq", "signal": "memory_ready" }
          { "type": "cubiq", "signal": "selfcare", "practice": "breathe" }
        No new endpoint. No new auth surface. Code change is Cycle 03.
    D3  Mapping lives in the hub, not the server. The server says WHAT
        happened. The hub decides HOW the desk should feel it. That
        keeps gesture tuning a local, per-household setting.
    D4  Telemetry return path (POST) is deferred to Cycle 03, gated on a
        privacy review — IMU data from a home is home data.

  GESTURE MAP v0.2 (Cycle 01 four + one candidate)

    SIGNAL                         GESTURE      RANK
    ──────                         ───────      ────
    badge_unlock rare+             THE LEAP     1
    badge_unlock common/uncommon   THE HOP      2
    memory_ready                   THE NUDGE    3
    selfcare: breathe              THE BREATH   3   (NEW — candidate)
    assembly phase advance         THE SETTLE   4

--------------------------------------------------------------------------------
06 // NEW GESTURE CANDIDATE — THE BREATH
--------------------------------------------------------------------------------

  MOTION       Sub-threshold coil pulses shaped as a slow swell and
               release: 4 s rising amplitude, 6 s falling. 6 cycles per
               minute, 6 cycles total. Felt through the desk and the
               palm. Never lifts. Never audible above ~25 dBA.
  SOURCE       The Self-Care "Breathe" practice (LOT-CUBIQ-OPERATOR.md
               Section 02). 6 breaths/min is the slow paced-breathing
               rate used across the self-care corpus.
  HARDWARE     None new. It is THE NUDGE primitive, amplitude-modulated.
  ENERGY       ~1.5 J per 60 s session (mostly coil holding current).
  STOP RULE    Any touch on the cube (IMU tap) ends THE BREATH at once
               and logs "practice accepted." Lifting the cube logs
               "practice declined." Both are honest signals.
  STATUS       Candidate for v.0. Promoted if 8/10 alpha operators can
               follow it hands-on without looking (Section 08, T6).

  Why it matters: Cycle 01's four gestures all say "something happened."
  THE BREATH is the first gesture that says "do this with me." The cube
  stops being a notification and becomes a companion in the practice.

--------------------------------------------------------------------------------
07 // BILL OF MATERIALS — v.0 ALPHA (REFERENCE, NOT SOURCED)
--------------------------------------------------------------------------------

  SUBSYSTEM        PART CLASS                                 MASS (g)
  ─────────        ──────────                                 ────────
  Shell            Nano-ceramic composite, 1.6 mm wall, 45 mm  34
  Reaction mass    Tungsten-alloy slug (density ~17 g/cm³)     30
  Actuator         Moving-magnet VCA, 10-20 N peak, 15 mm     14
  Top stop         Tuned elastomer pad (Shore 40-60A)          1
  Bias element     Piezo bimorph strip (Cycle 01, retained)    2
  MCU + BLE        BLE 5.x SoC module                          2
  IMU              6-axis, ±16 g accel (impact headroom)       <1
  Edge sensor      ToF ranging, base-forward                   <1
  Power            400 mAh LiPo · boost · 0.33 F supercap     14
  Charging         Qi-class receive coil                       4
  Driver           H-bridge, current-sense                     1
  Feet + LED ring  Elastomer ×4, base LED ring                 3
  PCB + wiring     Rigid-flex folded into cube                 8
  ────────────────────────────────────────────────────────────────────
  TOTAL                                                       ~114 g
  Target (Cycle 01)                                           <120 g   PASS

  Tungsten is chosen so 30 g fits in ~1.8 cm³ — leaving room for the
  15 mm stroke inside a 45 mm cube. A steel slug of the same mass would
  eat the stroke.

--------------------------------------------------------------------------------
08 // TEST PLAN — v.0 GATE, BROKEN INTO TRIALS
--------------------------------------------------------------------------------

  Cycle 01 gate: 500/500 hop-and-recover cycles, zero off-table landings,
  zero actuator failures; edge-approach 100/100. Broken down:

  ID  TRIAL                                  PASS CRITERION
  ──  ─────                                  ──────────────
  T1  Bench coil: force vs current           ≥12.5 N at ≤ rated current
  T2  Top-stop capture (high-speed video)    no rebound > 2 mm
  T3  HOP repeatability, 3 surfaces          rise 8-12 mm, 95% of 100
  T4  LEAP landing zone, 3 surfaces          inside 40 ± 15 mm, 9/10
  T5  Edge approach                          100/100 downgrades to NUDGE
  T6  BREATH followability (alpha operators) 8/10 follow eyes-closed
  T7  Landing recovery                       tilt >25° righted ≤2 tries
  T8  Endurance                              500/500 cycles, 0 faults
  T9  Brown-out                              MCU never resets on LEAP
  T10 Mid-air re-fire attempt (forced)       0 additional lift (02.2)

  Surfaces: oiled oak, tempered glass, high-pressure laminate (Cycle 01
  v.1 surface set adopted early, so v.0 data carries into v.1).

--------------------------------------------------------------------------------
09 // ROADMAP DELTA — WHAT CYCLE 02 CHANGES DOWNSTREAM
--------------------------------------------------------------------------------

  v.1 LONG JUMP     Reframed as a mass-ratio program (02.5). Start by
                    moving grams from shell to slug.
  v.2 TABLE SWINGS  Cycle 01 proposed actuated traction pads. Cycle 02
                    adds a second option to evaluate: a small reaction
                    flywheel spun up and braked, producing a yaw kick or
                    a pivot over one edge. Momentum-wheel cubes that
                    pivot and jump this way are established in academic
                    modular-robotics research. Lower part count than
                    traction pads; harder on the power budget. Trade
                    study scheduled for Cycle 04.
  v.3 LEVITATION    No change in status — research track only. One
                    constraint recorded: the tungsten slug is non-
                    magnetic, so it does not foreclose the magnetic-
                    levitation direction. A steel slug would have.

--------------------------------------------------------------------------------
10 // RISK REGISTER
--------------------------------------------------------------------------------

  RISK                                LIKELIHOOD  MITIGATION
  ────                                ──────────  ──────────
  Top-stop impact noise reads as      HIGH        Elastomer tuning (T2);
    "a toy clacking," not a gesture               acoustic target <35 dBA
  Soft surfaces (desk mat, cloth)     HIGH        ToF + IMU surface check
    absorb the table impulse                       in PREFLIGHT; downgrade
  Coil heating on back-to-back LEAPs  MED         R2 (no motion queue);
                                                   thermistor cutoff
  Ceramic shell cracks on a fall      MED         Edge gate (T5); drop
                                                   test from 75 cm added
  Operator finds motion startling     MED         THE NUDGE as default;
                                                   LEAP opt-in per operator
  Home IMU data = privacy surface     MED         D4: telemetry deferred
                                                   pending review

--------------------------------------------------------------------------------
11 // CONSUMER USE CASE 02 — THE QUIET HOUSE                     2026-12-13
--------------------------------------------------------------------------------

  Operator profile: Usership tier ($399/mo priority with Quantum Cube
  sync, per CQGS snapshot), parent of a four-month-old, works part-time
  from the kitchen table during the baby's afternoon nap. Phone on
  silent and face-down, because a vibrating phone on wood is loud
  enough to wake a baby. Assembly phase: forming. Self-Care completion
  has fallen from daily to twice a week since the birth.

  The problem with every existing notification: it is either audible
  (wakes the baby) or visual (requires looking at a screen the operator
  has deliberately turned over). So the operator hears nothing from
  LOT® for the whole nap. The cubic waits. Self-care does not happen.
  The two hours of quiet are spent entirely on work and dishes.

  With CUBIQ v.0 on the kitchen table: 40 minutes into the nap, QI·46
  sees a long gap since the last Self-Care moment, low energy on the
  capacitor reading, and an afternoon circadian dip. The hub receives
  { "type": "cubiq", "signal": "selfcare", "practice": "breathe" }.
  It is inside the household's nap window, which the operator set as a
  quiet period, so LEAP and HOP are locked out by rule R3 — the only
  permitted motions are THE SETTLE and THE BREATH.

  The cube begins THE BREATH. No sound. No light. A slow swell under the
  operator's forearm, resting on the table next to the laptop: four
  seconds rising, six seconds falling. The operator notices on the
  second cycle. Without deciding to, they put their palm flat on the
  cube. Their breathing falls into its rhythm by the third cycle. The
  laptop stays open; they do not look away from it. Sixty seconds. Six
  breaths. The cube goes still.

  The touch ended nothing — the operator held on instead of tapping —
  so the hub logs "practice completed, hands-on, 6/6 cycles." The next
  time the operator opens lot-systems.com, the Self-Care widget already
  shows Breathe as done. A moment of self-care was recorded during a
  nap, in a silent house, without a screen ever being involved.

  Over the next month the telemetry loop learns: THE BREATH, offered
  between minutes 30 and 50 of a nap window, is accepted 80% of the time.
  Offered in the last ten minutes, it is declined — the operator is
  listening for the baby. QI·46 shifts the offer earlier. That is the
  haptic-preference signal LOT_QI46_ENGINE.md Step 3.3 described, doing
  exactly the job it was named for.

  What Use Case 02 proves that Use Case 01 did not:
    - The cube serves the operator's household, not just the operator.
      Silent motion is the only notification channel compatible with a
      sleeping infant.
    - The cube can lead a practice, not just announce a signal.
    - Quiet hours (R3) are not a limitation of the product. In this
      home they ARE the product.
    - It ties directly to the VISION corpus theme: "real fathers and
      mothers feel of being needed — the need to parent themselves."
      The cube, for one minute, parents the parent.

--------------------------------------------------------------------------------
12 // CYCLE 03 — NEXT ACTIONS
--------------------------------------------------------------------------------

  [ ] Add three 'cubiq' event types to the /sync SSE stream, per-operator,
      behind a feature flag. No hardware needed to ship this half.
  [ ] Browser-based "virtual cube" in the cubic: renders the gesture the
      hardware would perform. Lets the gesture map be tuned with real
      operators before a single coil is wound.
  [ ] Mass-ratio trade study (02.5) — first input to v.1.
  [ ] Privacy review for the telemetry return path (D4).
  [ ] Consumer Use Case 03.

  DESIGN LOCK STATUS (v.0)
    [x] Hop mechanism (corrected, 02.2)
    [x] Energy and force envelope (02.3-02.4)
    [x] Power architecture (03)
    [x] Firmware state machine (04)
    [ ] Actuator part selected and bench-tested (T1)
    [ ] Shell material sample and drop test
    [ ] Signal bridge running against production /sync

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-DEV-REPORT-20261213
================================================================================
