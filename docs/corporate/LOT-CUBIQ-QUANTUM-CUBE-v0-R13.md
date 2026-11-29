================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R13
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R13
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-11-29
VERSION:  0.13 — THE MAIN LOOP · cubiq_tick() IN C · FSM v0.4.1
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R12.md (2026-11-10 … 2026-11-27)
================================================================================

R13 is the thirteenth development cycle of the v.0 actuated haptic
notification device. D41 (first spend) and D64 (which class earns a JUMP)
are both still unanswered, so R13 takes the third item on R12 §10's "if
not" list: the main loop. decide(), G12, the FSM and the TTL queue now run
as one loop in C, which is everything the cube does except its drivers.

Earlier cycles tested each part alone, so each test started from a clean
part with one signal. A loop has state that lasts from one signal to the
next, and it receives signals in bursts, twice over, early, late and while
it is busy. Running the parts together turned up one safety bug in R12's
code and eight places where the written rules give the wrong behaviour.
There are eleven results.

  1. THE MAIN LOOP IN C (firmware/cubiq/cubiq_loop.{h,c}). It has no
     malloc and no floating point, and it is event-driven. It holds 16
     queue slots and passes the wire bytes to decide() exactly as they
     arrived. It owns the clock, the environment, G4b cadence, the FSM, G12
     and an uplink outbox. decide() is unchanged and still the only
     authority on what a signal earns.
  2. SAFETY BUG IN FSM v0.4 (F103). Per-gesture flags carried over from one
     gesture to the next. After the cube was lifted off its pad once, every
     later loss of the pad during ARM was ignored. Run against R12's FSM,
     the second LEAP FIRES off the pad with 70 mm of runway, where the
     off-pad rule needs 125 mm. FSM v0.4.1 resets the flags at start. All
     of R12's results are unchanged.
  3. THE RAREST BADGE GOT THE SMALLEST GESTURE (F104). Suppose one action
     unlocks two common badges and one rare one, as the badge codex does.
     Under R04's rules as written, the rare badge NUDGEs. The encoder gives
     every signal priority 2, and the intent is always "default + 1 rung",
     so neither field can rank signals. The queue now orders by what a
     class is worth (its default ceiling).
  4. A BURST ARRIVES ONE MESSAGE AT A TIME (F104b). BLE delivers a
     three-badge burst over about 60 ms, so the first arrival had already
     started before the rare one landed. Ballistic gestures now wait for a
     200 ms gather window. That uses 40 ms or less of every latency budget,
     and SETTLE and NUDGE never wait.
  5. CADENCE IS A DELAY, NOT A DOWNGRADE (F105). The 5 s gap between
     ballistic gestures now makes the next one wait. In the burst, the
     common badge gets its HOP 5 s later instead of a NUDGE at 1.9 s.
  6. "ONE GESTURE PER CLASS PER TTL" MUST MEAN ONE (F106). Implemented as a
     cap, the rule still moved the cube for every extra signal. Sixteen
     cohort pings gave 32 s of continuous SETTLE. Coalesced, they give one
     SETTLE, and the uplink records the other fourteen.
  7. COALESCING IS WHAT ACTUALLY PREVENTS DOUBLE PERFORMANCE (F108). A BLE
     re-send without dedupe performs a second time (3 gestures in s05).
     Any dedupe table has a size limit. With the table cut to 2 entries,
     the CAP rule performs a signal twice in 566 of 1,000 fuzz runs. The
     COALESCE rule does so in 0, and it can be shown that it never can.
  8. A FAR-FUTURE not_before CAN FILL THE QUEUE (F107). Sixteen mis-encoded
     signals held 30 days ahead fill all 16 slots. Then the real badge is
     evicted under both eviction orders. New admission rule: a not_before
     more than 24 h past the device clock is rejected.
  9. A CLOCK SET BACK DELAYS WHAT IS QUEUED (F111). The phone sets the time
     back 1 h, and a queued badge HOPs an hour late. R13 does not fix this
     in code, because the right fix depends on the phone (D71, B51).
 10. COST (F112). On the host, one decide() through the loop takes 1.6 µs,
     so a full pass of 16 slots takes 25 µs. On a 64 MHz Cortex-M4 that is
     an estimated 1-2 ms, longer than one tick of the 1 kHz FSM loop, so
     the queue pass must run below the FSM in priority. One cubiq_loop uses
     25.3 kB of RAM.
 11. Use Case 13 — THE PROOFING SHELF: a home micro-bakery at 04:00, with
     floury hands, a stand mixer and six market bakers in one cohort. This
     is the first use case about what the cube does with many signals at
     once.

Everything here is analysis or reference code. No hardware exists, and no
part has been bought. Inputs marked EST are placeholders until they are
measured on the bench.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R12.md   read in full. §03 FSM
    v0.4 and its rules F96-F98, §04 F100/F101/D64, §09 D61-D65, and §10,
    the R13 scope this report follows.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R11.md   §02 the C reference
    and F86 ("no readable clock, no decision"). §09 Use Case 11: nine days
    of signals queued without a clock. That is the queue R13 builds.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R09.md   §03 the encoder rule
    (ask = default + 1, priority 0-3 used only for queue order, TTL per
    class), D44, and F74 (uplink events are operator-private).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R04.md   §03 the G4a/G4b split.
    G4b says: ≤ 1 ballistic gesture / 5 s, ≤ 12 LEAP / h, ≤ 1 gesture
    per signal class per TTL. R13 implements G4b as written and then
    corrects it (F105, F106).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R08.md   §05 R08 F57, which
    limits a substitute gesture to HOP or below. R13 F110 rests on this.
  firmware/cubiq/* (R11, R12) and src/shared/cubiq/signal-contract.ts
    (encodeSignal: priority ?? 2, intent = platformAsk(), whole-second
    not_before).
  Before writing, all 20 earlier CUBIQ Python scripts were re-run and
  exited 0, and both TypeScript checks passed. They still do after R13
  (§05).

Parallel CUBIQ work (other branches, read this cycle):
  No new CUBIQ document since R12. The 2026-11-28 routine runs on other
  branches covered the calendar, the Usership spec, QI·46 voice pairs, the
  QIE, the badge engine (v33) and a separate LOT DEVICE-01 hardware track
  (claude/brave-lamport-km2dwu). None of them touches the cube's signal
  path. Badge Engine v33 confirms that one platform action can unlock
  several codex entries at once. That is the burst in F104.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". A queue that
                                          plays back sixteen pings plays
                                          back attention. F106 coalesces.
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §03 the Index of Systems and the
                                          badge collection, and §04, the
                                          AI decides WHAT/WHEN/HOW. The
                                          loop is the cube's own WHEN.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 Calibration Loop. The
                                          uplink outbox (performed, done,
                                          coalesced, expired) is the record
                                          that loop learns from, and R13
                                          makes it complete: every signal
                                          gets exactly one outcome.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "feel the field it sits in".
                                          A cube on a counter beside a
                                          running mixer has to wait out the
                                          vibration before it can be felt
                                          (G9, Use Case 13).

PROCESS NOTE — CONTINUITY, S-2 (eleventh time)
  This run started on `claude/tender-turing-1m6j5c`, cut from `master`,
  and `master` still holds only R01. The R01→R12 chain is on
  `claude/tender-turing-vccu5e`. It was fast-forwarded onto this branch,
  which now holds R01→R13 in order. D0 is still the fix. D41 and D64 have
  no answer, and scheduled runs have no live input, so nothing is spent
  and no product decision is assumed. Use Case 13 makes no JUMP.
  Use-case themes were checked across every CUBIQ document on all
  routine branches (5,146 file-branch pairs). "sourdough", "bakery",
  "mixer" and "proofing" appear in none of them. "baker" appears only
  inside a list of market segments (R06).

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R13
--------------------------------------------------------------------------------

  F103 CORRECTION to R12 FSM v0.4: per-gesture flags (qi_handled,
       abort_to_idle, first_motion, fired, downgrade, pending, waiting)
       now reset in cubiq_fsm_start(). Under v0.4, the second LEAP fires
       off the pad.                                                      §04
  F104 Queue order: priority, then CLASS WORTH (default ceiling), then
       intent, not_before and arrival. Intent and the encoder's priority
       are the same for every badge.                                     §03
  F104b Gather window: no ballistic start until 200 ms after that
       signal arrived. A lower-ranked signal may start first only if it
       finishes before the better one is ready.                          §03
  F105 CORRECTION to R04 G4b: the 5 s ballistic gap DELAYS the next
       gesture. It no longer caps it to NUDGE.                           §03
  F106 CORRECTION to R04 G4b: "≤ 1 gesture per class per TTL" COALESCES.
       The extra signals get no gesture and are reported as "coalesced".
       The ≤ 12 LEAP/h rule still caps.                                  §03
  F107 Admission: not_before > device clock + 24 h → rejected
       "loop_hold_too_far". Re-checked at the first pass after a sync.   §03
  F108 Dedupe: re-sends with a known id → "duplicate". The table holds 64
       ids and forgets the earliest expiry first. Coalescing is what
       guarantees a signal never performs twice.                         §03
  F109 Eviction when full: an expired slot first, then lowest priority,
       then lowest worth, then earliest expiry. Tail drop is gone.       §03
  F110 Re-decide after a pad loss: the same signal against the state as it
       is now. A substitute never re-arms, so anything above HOP becomes
       HOP.                                                              §03
  F111 A clock step back of 1 h delays a queued signal by 1 h. Open
       (D71).                                                            §03
  F112 Cost and RAM: 1.6 µs per decide() on the host, an estimated 1-2 ms
       for a full pass on the MCU, so the pass must not run inside the
       FSM tick. 25.3 kB of RAM.                                         §02
  F113 Use Case 13 — THE PROOFING SHELF.                                 §09

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r13-loop.py 2000
  The script builds firmware/cubiq/ with gcc and clang under -Werror and
  checks that the two compilers produce identical scenario output. It
  re-runs the R12 script, checks the ten scenarios against expectations
  written from the rule text, and builds R12's FSM from git to show F103.
  It then runs the fuzz, the shrunken-table experiment, the timestamp
  cross-check against Python, the cost bench and an ASan/UBSan build. It
  exits 0 only if everything passes. decide() is still v0.5, and every
  contract vector file still passes unchanged.

--------------------------------------------------------------------------------
02 // THE MAIN LOOP — WHAT IS IN firmware/cubiq/
--------------------------------------------------------------------------------

  NEW   cubiq_loop.h (160 lines), cubiq_loop.c (535 lines),
        cubiq_r13_test.c (515 lines, host driver: scenarios, fuzz, ts, bench),
        scripts/cubiq-r13-loop.py (256 lines)
  EDIT  cubiq_contract.{h,c}: two read-only helpers are exposed, the
        runway table (cubiq_runway_mm) and the class default ceiling
        (cubiq_class_default), so the loop plans from the SAME tables
        decide() uses. decide() itself is byte-for-byte unchanged.
  EDIT  cubiq_fsm.c: v0.4.1, which resets the per-gesture flags (§04).

  THE API (the drivers call five things)
    cubiq_loop_rx(wire, len, mono)      a line from the phone
    cubiq_loop_set_env(env)             the sensors and settings changed
    cubiq_loop_set_clock(wall, mono)    the phone set the time
    cubiq_loop_tick(inputs, mono)       every 1 ms: the FSM poll, and a
                                        queue pass when one is due
    cubiq_loop_pop(&out)                the next uplink report
  plus cubiq_loop_clock_lost() on a brown-out and cubiq_loop_self_test()
  after a fall.

  HOW A SIGNAL IS DECIDED
    The loop stores the wire bytes VERBATIM. Each time a decision is due,
    it writes the device state as JSON and decides "[<wire>,<state>]".
    The loop never re-encodes a signal, so decide() always sees exactly
    what the platform sent (R09 F64). Validation stays with decide()
    too: on arrival the signal is decided against an empty state "{}". A
    valid signal gets as far as the clock check and returns
    "state_now", and an invalid one is rejected with the contract's own
    reason. The loop adds three storage rules of its own: wire ≤ 383 bytes,
    id 1-47 bytes with no NUL (ULIDs are 30), and F107.
    The `now` the loop writes is formatted by cubiq_format_ts(), which is
    written out like the parser. On 20,000 random instants from 0001 to
    9999 it matches Python's datetime exactly, and every string re-parses
    to the same microsecond (§05 part 6).

  WHEN A SIGNAL IS DECIDED (event-driven)
    A pass runs only when something has changed (a signal arrived, the
    env or the clock changed, the FSM came to rest, a self-test ran) or
    a known deadline has passed (a not_before, an expiry, a 5 s gap, the
    12/h window, a gather window). Between passes, a tick is one FSM poll.
      s06, 22 simulated minutes with a mixer running:  8 decisions, 6 passes
      fuzz, 2,000 × 48 h runs:  14.8 decisions per signal on average
    One pass decides every queued signal, so expiries are reported even
    while the cube is busy or in SAFE_HOLD. It starts at most one gesture,
    and only if the FSM is IDLE, no fall is latched and nothing is active.

  WHAT THE UPLINK GETS (R09 F74: the operator's app only)
    performed (gesture, reason) · done (what the FSM actually did, and
    why it differed) · expired · rejected · evicted · duplicate ·
    coalesced · and, once per change, held / deferred / safe_hold /
    unsynced. Every admitted signal ends with exactly one terminal
    outcome (fuzz invariant L3). The outbox holds 64 reports. If it
    overflows, the oldest is dropped and counted, because the cube never
    blocks on BLE.

  F112 — COST AND RAM
    Bench (part 7): 16 deferred signals and a forced pass every tick.
      host x86-64, -O2:      1,590 ns per decide(); 25 µs per 16-slot pass
      Cortex-M4F 64 MHz:     EST 40-80× slower → 64-130 µs per decide,
                             1.0-2.0 ms per full pass
    A full pass does not fit inside a 1 ms tick. The FSM poll is the
    hard-real-time part: it times the ARM, the lock and the flight. The
    queue pass is not, since its deadlines are in seconds and hours. The
    rule (D70): the FSM poll runs in the 1 kHz timer context, and the
    queue pass runs at a lower priority and may take several ticks. B49
    measures the real figure on the device.
    RAM, sizeof(cubiq_loop) = 25,264 bytes (x86-64 host layout):
      queue 16 × 472 B          7,552     outbox 64 × 72 B        4,608
      JSON arena 160 × 32 B     5,120     dedupe 64 ids + expiry  3,584
      FSM (96-entry trace)      1,760     pool, buffer, the rest  2,640
    On a 64 kB BLE part this is tight next to the radio stack, and on
    256 kB it is comfortable. The cheapest cuts, if needed, are an outbox
    of 16 (−3.5 kB) and dropping the FSM trace in release builds
    (−1.5 kB).

--------------------------------------------------------------------------------
03 // WHAT THE QUEUE TAUGHT — F104-F111
--------------------------------------------------------------------------------

  THE BURST (s01). One logged action unlocks three codex entries: two
  common, one epic (→ badge_rare). The platform sends them in codex
  order, 30 ms apart (one BLE connection interval each). The cube is on a
  clear damped desk, off its pad.

    policy                             what the cube does (time from first arrival)
    P0  R04 literal: FIFO, cap, cap    0.00 common HOP · 1.10 common NUDGE · 1.70 RARE NUDGE
    P1  order by intent, gather        0.20 common HOP · 1.30 common NUDGE · 1.90 RARE NUDGE
    P2  order by worth, gather         0.26 RARE LEAP · 1.90 common NUDGE · 2.50 common NUDGE
    P3  + gap as delay                 0.26 RARE LEAP · 5.26 common HOP · 6.36 common NUDGE
    P4  + coalesce, no gather          0.00 common HOP · 5.00 RARE LEAP · (common coalesced)
    P5  R13 default                    0.26 RARE LEAP · 5.26 common HOP · (common coalesced)

  F104 — WORTH, NOT INTENT, NOT PRIORITY
    The encoder sets intent = default + 1 rung (R09 D44), so a common
    badge and a rare one both ask for "leap". It sets priority 2 unless the
    event says otherwise (encodeSignal: `ev.priority ?? 2`), and no event
    does. Neither field can tell the two apart (P1). What a signal is
    WORTH is its class's default ceiling, which decide() applies anyway:
    memory_ready NUDGE · badge_common HOP · badge_rare LEAP ·
    assembly_phase and cohort_ping SETTLE. The order is priority (kept, so
    the platform can still override), then worth, then intent, then
    not_before, then arrival.

  F104b — THE GATHER WINDOW
    Ordering only helps if the signals are in the queue together. Without
    a gather window, the first common badge has already started its
    1-second HOP precharge when the rare one arrives 60 ms later (P4). R13
    holds ballistic starts (HOP and above) for 200 ms after THAT signal's
    arrival. It is not counted from the last arrival, so a stream of
    signals cannot hold the cube off forever. A lower-ranked signal may
    start first only if it ends before the better one is ready. A SETTLE
    (2 s) or NUDGE (0.6 s) cannot fit inside 200 ms, so nothing overtakes
    during a gather. An earlier draft let a cohort ping's SETTLE overtake,
    which pushed the rare LEAP's first motion to 3.56 s, against a 1.5 s
    budget.
      first motion, idle cube   v0.4    + gather   budget (R08, R12 D63)
      HOP                       1.00 s  1.20 s     1.5 s
      LEAP                      1.26 s  1.46 s     1.5 s
      JUMP 150                  3.26 s  3.46 s     3.5 s
      JUMP 200                  4.26 s  4.46 s     4.5 s
      SETTLE / NUDGE            0.00 s  0.00 s     0.1 s   (never gathered)
    The margins left are 40-300 ms, so the window cannot grow unless a
    budget does (D67). B50 measures how a real phone actually spaces a
    burst.

  F105 — THE 5 s GAP IS A DELAY (CORRECTION to R04 G4b)
    G4b as written ("ballistic gestures down to nudge") turns a HOP that
    comes too soon into a NUDGE. That was meant to stop a cube from
    hopping ten times in ten seconds. But the HOP's TTL is an hour, and
    waiting 5 s costs nothing. P2 → P3: the common badge gets its HOP at
    5.26 s instead of a NUDGE at 1.90 s. The ≤ 12 LEAP/h rule stays a cap,
    because an hour is longer than most TTLs. There, waiting would mean
    expiring, and a NUDGE is better than nothing.

  F106 — ONE PER CLASS PER TTL MEANS ONE (CORRECTION to R04 G4b)
    Implemented as a cap, G4b's third rule still moved the cube for every
    extra signal, just less. s03: a stand mixer runs (G9) while sixteen
    cohort pings arrive, followed by one rare badge.
      P0   the rare badge is EVICTED (tail drop); then 16 SETTLEs back to
           back, 32 s of continuous pushing on the counter
      P5   one ping is evicted (F109); rare LEAP; one SETTLE; 14 coalesced
    The anti-feed thesis (VISION §01) is not "smaller gestures, as many
    times as there are signals". It is one gesture per moment. A
    coalesced signal is reported to the app as "coalesced", so nothing is
    lost. It simply isn't played back on the desk.

  F107 — A HOLD MUST BE BOUNDED
    s04: an encoder bug writes not_before 30 days ahead (for example
    milliseconds read as seconds) on sixteen common badges, and then a
    real one arrives. Every one of the sixteen is valid, and decide()
    holds it. The queue is full of signals that cannot play for a month:
      P0 tail drop              → the real badge is evicted
      P5 without F107           → the real badge is evicted (it has the
                                  earliest expiry of 17 equals)
      P5 with F107              → 16 × rejected "loop_hold_too_far", the
                                  real badge HOPs at 0.2 s
    The limit is 24 h, the largest TTL the contract allows. A signal
    admitted while the clock is unsynced is checked at the first pass
    after the sync. This rule belongs to the loop, not the contract: it
    protects a 16-slot memory, not a meaning. D68 asks whether the
    contract should adopt it for v0.7.

  F108 — DEDUPE, AND WHY COALESCING IS THE REAL GUARANTEE
    s05: a BLE reconnect re-sends a signal 0.5 s after the first copy, and
    again after it has played. Without dedupe the cube moves three times
    (HOP, NUDGE, NUDGE). With dedupe it moves once and reports two
    "duplicate". The table cannot be unbounded. It keeps 64 ids with their
    expiries and forgets the earliest expiry first.
    The guarantee does not come from the table. Under COALESCE, a re-send
    of a signal that has already played is either inside its class window
    (coalesced) or past its own expiry (expired). The class window starts
    when the signal played, which is no earlier than its not_before, and
    lasts at least its own TTL. A later gesture of the same class only
    moves the window later. A clock step back keeps the re-send inside the
    window, and a step forward expires it. So the re-send cannot perform,
    whatever the table holds. Fuzz with the table cut to 2 entries
    (part 5):
      class rule CAP       566 / 1,000 runs perform some signal twice
      class rule COALESCE    0 / 1,000 runs
    With 64 entries, CAP also passed all 1,000 runs, but nothing
    guarantees it. D69 adopts COALESCE for this reason as well as F106.

  F109 — EVICTION
    Tail drop (refuse the newcomer) is what a plain ring does, and it lost
    the rare badge in s03. R13 evicts in this order: a slot that has
    already expired, then the lowest priority, then the lowest worth,
    then the earliest expiry. The newcomer is compared too, and it is
    refused if it is the worst. Every eviction is reported.

  F110 — THE RE-DECIDE NEVER RE-ARMS
    When the pad is lost during ARM, the FSM decocks and asks for a
    decision (R08). The loop decides the SAME wire signal again, against
    the state as it is now (no pad credit). The FSM only accepts a SETTLE,
    NUDGE or HOP substitute, because a substitute must not store spring
    energy again (R08 F57). The loop therefore caps the answer at HOP. In
    s07 the badge is a LEAP with 70 mm free. On the pad that is allowed
    (pad runway 60). Off it, a HOP needs 85, so the substitute is a NUDGE.
    It starts 0.6 s after the LEAP began and ends at 1.2 s.

  F111 — A CLOCK STEP BACK DELAYS THE QUEUE (OPEN)
    s08: a badge is queued behind a LEAP when the phone sets the cube's
    clock back 1 h (a time-zone bug, or a phone that is itself wrong). The
    badge is now 1 h early, so decide() HOLDS it. It HOPs 3,600 s later,
    an hour after the event. A step FORWARD expires everything, which is
    correct (Use Case 11). A step back is the harmful direction, and the
    cube cannot tell a correction from an error. Two candidate rules, not
    implemented (D71):
      (a) a step larger than 2 min, while the cube already has a clock, is
          accepted only after a second sync that agrees with it
      (b) when the clock steps back by Δ, queued signals have Δ taken off
          their not_before, so a step can never make a live signal early
    (b) keeps the cube honest about what it has already seen. (a) needs
    the phone's cooperation, and B51 measures how often real phones step.

--------------------------------------------------------------------------------
04 // F103 — FSM v0.4.1: A GESTURE STARTS CLEAN
--------------------------------------------------------------------------------

  THE BUG
    cubiq_fsm_start() reset plan, reason and downgraded, but not seven
    flags that belong to one gesture. qi_handled is set the first time
    the pad is lost during ARM, so that one loss is not handled twice.
    Nothing ever cleared it. Every R12 scenario built a fresh FSM per
    gesture, so none could see the problem. The main loop uses ONE FSM
    for the life of the cube.

  WHAT IT DOES (s07, part 3, both FSMs inside the same loop)
    A v.0 cube is on its home pad with 70 mm free ahead. A rare badge
    arrives, giving a LEAP with pad credit (runway 60). 0.3 s into the
    ARM, the pad is lifted away. Four hours later, the same thing happens
    again.
      FSM v0.4    1st: NUDGE (pad_lost) · 2nd: LEAP FIRED, done "leap"
      FSM v0.4.1  1st: NUDGE (pad_lost) · 2nd: NUDGE (pad_lost)
    On the second time, v0.4 skips the pad-loss path and re-checks
    against the plan's PAD runway: 70 ≥ 60, so it fires. The cube is no
    longer on the pad, and the off-pad LEAP needs 125 mm. The plan came
    from a decision that relied on a pad that is no longer there.

  THE FIX
    Seven flags now reset in cubiq_fsm_start(): qi_handled,
    abort_to_idle, fired, first_motion, downgrade, pending and waiting.
    abort_to_idle was a smaller version of the same bug: if a fall
    interrupted an aborted decock, it stayed set, and a later JUMP→LEAP
    partial decock decocked fully and dropped the LEAP. R12's 30
    scenarios, 54 v0.3 traces and sanitizer runs are unchanged (part 1),
    because each of them starts a single gesture on a fresh FSM.

  THE LESSON, AS A RULE FOR B23
    Any state machine that will run for the life of the device must be
    tested for the life of the device, not one call at a time. The R13
    fuzz runs one loop for 48 simulated hours and about 400 signals per
    run, and checks every invariant after every step.

--------------------------------------------------------------------------------
05 // VERIFICATION — scripts/cubiq-r13-loop.py 2000
--------------------------------------------------------------------------------

  0. BUILD         gcc and clang, -std=c99 -Wall -Wextra -Wpedantic -Werror:
                   clean. Scenario output identical across the two.
  1. R12           scripts/cubiq-r12-g12-fsm.py 5000: PASS with FSM v0.4.1.
  2. SCENARIOS     s01-s10, 19 runs across policies, every expectation met.
                   0 faults, 0 illegal FSM edges, 0 forward motor after a
                   fall, 0 outbox drops.
  3. F103          R12's FSM, built from git: 2nd LEAP fires. v0.4.1: NUDGE.
  4. FUZZ          2,000 runs × 48 h, random policy, v0 or v1, 400 signals
                   per run (classes, priorities, early and late not_before,
                   1 in 40 far-future, 1 in 30 byte-damaged, 1 in 10 a
                   re-send), random env flips, clock loss, clock steps
                   of ±1 h, falls, self-tests, pad loss and lifts.
                   800,000 signals · 163,423 performed · 11.8 M decisions
                   0 invariant failures:
                   L1 nothing performs while the clock is unsynced
                   L2 every performance lies within [not_before, expiry]
                      on the cube's clock
                   L3 no signal performs twice, and without a re-send no
                      signal gets two outcomes
                   L4 no illegal FSM edge, no forward motor after a fall
                   L5 ballistic starts ≥ 5 s apart, ≤ 12 LEAP+ in any hour
                   L6 the queue never holds more than the pending signals
                   L7 no state fault (the loop's JSON is always valid)
                   L8 never two gestures at once
  5. F108          table of 2: CAP 566/1,000 double performances,
                   COALESCE 0/1,000.
  6. TIMESTAMPS    20,000 instants, 0 mismatches against Python datetime.
  7. COST          1,590 ns/decide on the host · 25,264 B per loop.
  8. SANITIZERS    ASan + UBSan, 10 scenarios + 200 fuzz runs: 0 reports.
  RESULT: PASS.
  Also re-run unchanged and passing: all 20 earlier CUBIQ Python scripts
  (R02-R12), plus scripts/cubiq-r09-contract-check.ts (42/42) and
  scripts/cubiq-r10-contract-check.ts (72/72 + 59/59) on Node 22.

--------------------------------------------------------------------------------
06 // MASS BUDGET — UNCHANGED (v0.9)
--------------------------------------------------------------------------------

    R13 is code and analysis only. v.0 108.7 g (margin 11.3 g). v.2 116.2 g
    (margin 3.8 g). The loop costs flash and RAM, not grams: 25.3 kB of
    RAM (F112). Flash is measured on the target in B49.

--------------------------------------------------------------------------------
07 // VALIDATION PLAN — DELTAS TO R12 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds scripts/cubiq-r13-loop.py with ≥ 1,000 fuzz runs.
                Rule added: every long-lived state machine is fuzzed as
                ONE instance across many calls (F103).
  B49  REVISED  On target, also measure: decide() time per slot, full
                16-slot pass time, sizeof(cubiq_loop) and stack. PASS:
                the FSM poll's 1 ms deadline is never missed while a pass
                runs in the lower-priority context (D70).
  B50  NEW      Burst spacing, phone → cube BLE, iOS and Android: 100
                bursts of 3 signals from the platform. Record the
                inter-arrival times. PASS: the last signal of 99 % of
                bursts arrives within 200 ms of the first (F104b). If
                not, raise D67 (batch writes from the phone, or a
                longer window with new budgets).
  B51  NEW      Clock steps: log every time sync the phone app sends over
                30 days on 10 phones, including time-zone travel and DST.
                Record the size and sign of each step. Input to D71.
  MULE allocation unchanged. B50 and B51 need only a dev board and
  phones, so 48 of 52 B-items now run before any custom part. The four
  that need one are unchanged: B8, B17, B19, B26.

--------------------------------------------------------------------------------
08 // ROADMAP CHECK — DOES R13 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Helped the most. The cube now has a complete behaviour
                  in its own language. A safety bug that would have shipped
                  was found (F103), and five rules that read well on paper
                  but behave badly were corrected (F104-F107, F109).
  v.1 LONG JUMP   Helped. The JUMP's latency budgets survive the gather
                  window, but only by 40 ms (D67 keeps that visible). When
                  D64 is answered, a JUMP plan comes from decide() through
                  this loop with no new code path. cubiq_loop_init() already
                  wires G12 on a v.1.
  v.2 SWINGS      Neutral. A directed swing needs a heading in the plan,
                  and the plan struct is the place for it. The queue does
                  not care which way the cube moves.
  v.3 LEVITATION  Clarified. A hovering cube is "busy" for as long as it
                  hovers, so the queue would wait for the whole hover. Any
                  hover mode will need the queue to treat it as a resting
                  state, or signals will expire under it. That is a v.3
                  requirement R13 can now state.
  PLATFORM        Two encoder facts now matter on the device: priority is
                  always 2, and intent cannot rank. The cube no longer
                  relies on either (F104). D72 asks the encoder to set
                  priority by class anyway, so the platform's intent is
                  visible on the wire.

--------------------------------------------------------------------------------
09 // CONSUMER USE CASE 13 — THE PROOFING SHELF
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 34. Runs a cottage micro-bakery from
  a terraced-house kitchen: forty sourdough loaves for a Saturday market,
  plus pre-orders. The day starts at 04:00, and their quiet hours run
  22:00-06:00. The cube is a v.0 on its home pad on a granite counter,
  beside the proofing baskets and an arm's length from the stand mixer.
  Their cohort is six market bakers who ping each other when a starter
  peaks or a stall opens. Their hands are in flour or wet dough from
  04:00 to 09:00. The phone is in an apron pocket, and it is unusable.

  04:12. The evening's Memory question is still unanswered, and its
  window is open. NUDGE: inside quiet hours that is all it could earn,
  and it is also the most a Memory question ever earns. The baker feels
  it through the granite under a floury palm and thinks: later.

  05:30-05:45. The mixer develops the dough for fifteen minutes, and the
  counter hums. At 05:28 a cohort ping arrives ("starter's up, stall 4
  free"), and at 05:33 a common badge. The IMU reads the counter as
  machine vibration (G9), so both are DEFERRED. A gesture now would
  vanish into the hum. The ping's 15-minute TTL ends at 05:43, while the
  mixer is still running, and it EXPIRES. The baker's app shows the
  sender "sent", and shows the baker one line, "1 cohort ping expired
  while the counter was busy". It does not replay it at 05:45, because by
  then it is history. When the mixer stops at 05:45, the badge HOPs on the
  quiet counter.

  07:20. The thirtieth consecutive bake is logged. One action completes a
  streak and unlocks three codex entries at once, an epic and two common,
  sent 30 ms apart. Under R04's rules as written, the cube would HOP for
  the first common badge, then NUDGE twice, and the epic would be the
  quietest of the three (F104). R13's loop waits 200 ms for the rest of
  the burst and orders it by worth. The epic LEAPs first, 40 mm across
  the granite toward the baker at the oven with a peel in both hands.
  Five seconds later the first common badge HOPs (F105). The second
  common badge is coalesced (F106) and appears in the app, but not on
  the counter. Two gestures for three badges, biggest first.

  08:40, market morning. The six-baker cohort is busy: nine pings in ten
  minutes ("rain at the north end", "need change?", "stall 4 taken"). The
  first is a SETTLE. The other eight fall inside cohort_ping's 15-minute
  class window and are coalesced. One two-second push on the counter says
  "your people are talking", and the app has all nine when the baker's
  hands are clean. Meanwhile the phone keeps dropping its BLE link next
  to the steel oven door, and the app re-sends three of the pings when it
  reconnects. All three are reported as duplicates. The cube does not
  move for them, and it would not have moved even if the table had
  forgotten them (F108).

  What Use Case 13 proves that 01-12 did not:
    · A notification object needs a policy for MANY signals, not just
      for one. Before R13 the cube had none, only one rule per signal,
      and those rules applied in sequence gave the rarest badge the
      smallest gesture.
    · The order a queue plays in must come from what each signal is
      worth. Arrival order, the platform's ask and a default priority do
      not carry that.
    · Waiting is often kinder than shrinking. A HOP 5 s later is better
      than a NUDGE now.
    · One gesture per moment. Nine pings are one fact: the cohort is
      talking. The app holds the detail.
    · Busy hands make the cube the only notification that works, and
      busy machines (the mixer) are when it must stay still.

  Consumer market: cottage-food and micro-bakeries, home caterers, cake
  decorators, fermentation and preserving hobbyists, and anyone whose
  hands are in dough, clay or water for hours (a segment R06 listed but
  never followed). More widely, every kitchen with a stand mixer, a
  blender or a dishwasher on the counter, which is most of them. And
  small trading cohorts, such as market stallholders, craft-fair
  circuits and allotment groups, whose group chats come in bursts.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R13) to master, or
      point the routine at a single long-lived branch. (Eleventh time.)
  D41 FIRST SPEND: still open from R08. The paper work is now finished
      down to the main loop. Every remaining number in the loop (decide()
      cost, BLE burst spacing, clock steps) is a measurement (B49-B51).
  D66 Adopt FSM v0.4.1 (F103). This is a safety correction, and the
      recommendation is to adopt it independently of everything else
      here.
  D67 Adopt the 200 ms gather window for ballistic starts, measured from
      each signal's own arrival, with the no-overtake rule (F104b). Note
      that it leaves 40 ms of the LEAP and JUMP budgets.
  D68 Adopt the loop's admission rules: hold ≤ 24 h past the device clock
      (F107), id 1-47 bytes, wire ≤ 383 bytes, and ranked eviction (F109).
      Decide whether the hold limit also belongs in contract v0.7.
  D69 Amend R04 G4b (product rule): the 5 s ballistic gap DELAYS (F105),
      one gesture per class per TTL COALESCES (F106), and 12 LEAP/h still
      CAPS. Queue order: priority, worth, intent, not_before, arrival
      (F104).
  D70 Firmware structure: the FSM poll runs in the 1 kHz timer context,
      and the queue pass runs at a lower priority and may span ticks
      (F112).
  D71 Clock steps back (F111): choose (a) confirm-before-step or (b)
      shift queued not_before by the step. Gather B51 data before choosing.
  D72 (platform) The encoder sets priority by class (e.g. badge_rare 3,
      badge_common 2, cohort_ping 1) instead of a blanket 2. The cube no
      longer depends on it (F104), but the uplink and the app preview
      would then agree with the cube about what matters.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()).

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R14) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10, plus B49 on a dev
    board with the WHOLE loop (not just the vectors), and B50/B51 with real
    phones.
  · If not:
      – The scheduler split from D70 in code: a resumable pass (k decides
        per call) and a test that a 1 kHz FSM deadline is never missed
        while a 16-slot pass is running.
      – The F111 candidates (a) and (b) as policies in the loop, with the
        clock-step pool added to the fuzz.
      – FSM v0.5: the v.2 reaction-wheel states (SPIN-UP, BRAKE) and the
        turn-hop, carried over from R12 §10.
      – If D64 is approved: contract v0.7-draft with badge_cosmic, and the
        JUMP plan from decide() through the loop end to end.
  · Use Case 14, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R13
================================================================================
