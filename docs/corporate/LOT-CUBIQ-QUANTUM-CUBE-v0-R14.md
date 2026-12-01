================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R14
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R14
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-01
VERSION:  0.14 — WHOSE CLOCK · THE BOUNDED PASS
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R13.md (2026-11-10 … 2026-11-29)
================================================================================

R14 is the fourteenth development cycle of the v.0 actuated haptic
notification device. D41 (first spend) and D64 (which class earns a JUMP)
are still unanswered, so R14 takes the first two items on R13 §11's "if
not" list. The first is the clock-step question R13 left open (F111,
D71). The second is the scheduler split R13 asked for (D70): a queue pass
that never puts more than k decisions into one 1 ms tick.

The clock work did not end where R13 expected. R13 asked which of two
step rules the cube should use. R14 built both, plus R13's rule, and ran
them against a model in which the server's clock is true and the phone's
clock is wrong in four realistic ways. All three rules make nearly the
same number of timing errors. The step rule is not the fix. The errors
come from the cube taking its time from the phone, while every
not_before it obeys was written on the server's clock. When the app
syncs the cube with server time, every error in the experiment goes to
zero. There are eleven results.

  1. TWO STUDY POLICIES FOR CLOCK STEPS, IN C (firmware/cubiq/cubiq_loop.c).
     SHIFT: each queued signal is decided against the latest clock it has
     seen, so a step back can never delay it. CONFIRM: a step larger than
     2 min waits for a second sync that agrees within 2 s. NAIVE (R13) is
     still the default, and with it the loop is R13 exactly (F114).
  2. SHIFT, DEFINED SO IT CANNOT INVENT TIME (F115). A step back adds to a
     slot's skew, and a step forward uses the skew up first. Without that
     second half, back-forward-back steps push a slot's clock past any
     time the phone ever gave. New fuzz invariant L9 checks the bound.
  3. CORRECTION TO THIS CYCLE'S FIRST DRAFT (F116). Under SHIFT, the class
     window must open at the time the signal was decided against, not at
     the cube's clock. Opened at the cube's clock, it can close before
     the signal's own expiry, and a BLE re-send that the dedupe table has
     forgotten performs a second time. With the table cut to 2 entries
     the draft did this in 3 of 1,000 fuzz runs. After the fix the count
     is 0 under all three policies, so R13's guarantee (F108) holds again.
  4. CONFIRM SAVES ONE CASE AND COSTS ANOTHER (F117). It keeps a wrong
     10-minute jump forward from expiring a queued cohort ping (s12). It
     also delays every real correction by one sync interval, and a phone
     that stays wrong gets through on the next sync anyway.
  5. THE CLOCK-TRUTH EXPERIMENT (F118). 200 runs × 6 h × 4 error profiles
     × 3 policies, against a zero-error reference. Across the three
     policies the error count varies by 3-5 % (38 % on one profile, where
     CONFIRM is the worst). Signals play up to 600 s before their
     not_before, and up to 3,600 s after they have expired. With server
     time there are 0 early, 0 late, 0 lost and 0 shifted.
  6. A NEW SIGNAL AFTER A WRONG STEP WAITS UNDER EVERY POLICY (s11). A step
     rule can only protect what is already queued. A Memory question
     stamped by the server 15 min after a 1 h step back NUDGEs 1 h late
     under NAIVE, SHIFT and CONFIRM alike.
  7. THE BOUNDED PASS (F119). pass_k = k decisions per tick, with the
     pass's progress held in the loop rather than on the stack. Each
     decision reads the clock, the environment and the FSM at that
     moment. R13's burst and overflow scenarios give the same gestures at
     the same millisecond for k = 1, 2 and 4. Reports arrive at most
     ⌈16/k⌉ ms later. New fuzz invariant L10: no tick ever exceeds k.
  8. THE TICK BUDGET (F120). With k = 4 and R13's EST of 64-130 µs per
     decide() on a 64 MHz Cortex-M4F, a tick carries at most 520 µs of
     queue work, and a full 16-slot pass spans 4 ms. That is within the
     1 ms tick (B53 confirms it) and costs nothing against a 200 ms
     gather. RAM 25,984 B (+720).
  9. TWO HARNESS BUGS, NO FIRMWARE BUGS (F121). The event-driven host
     harness did not wake on `dirty`, and the fuzz miscounted a re-send
     that was legitimately re-admitted 16 h later. Both are rules for B23.
 10. DST IS NOT A CLOCK STEP (F122). The wall clock is UTC, which has no
     DST. Any step in B51 data that lines up with a DST change is an app
     bug (local time sent as UTC). This is now a pass criterion.
 11. Use Case 14 — THE FAST CLOCK: a school-run household that has kept
     every clock ten minutes fast for a generation. The first use case
     about whose clock the cube should trust.

Everything here is analysis or reference code. No hardware exists, and no
part has been bought. Inputs marked EST are placeholders until they are
measured on the bench.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md   read in full. §02 the
    loop API and F112 cost, §03 F104-F111 (F111 is the open clock step),
    §04 F103, §07 B49-B51, §10 D66-D72, §11 the R14 scope this report
    follows.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R11.md   §02 F86 ("no readable
    clock, no decision") and Use Case 11 (nine days without a clock, then
    a step forward that correctly expires everything).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R09.md   §03 the encoder:
    not_before is written by the platform, in whole seconds, on the
    platform's clock (encodeSignal). R14 F118 rests on this fact.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R04.md   §03 G4b, as R13
    amended it (D69): the class window that R14 F116 corrects under SHIFT.
  firmware/cubiq/* (R11-R13), src/shared/cubiq/signal-contract.ts, and
  scripts/cubiq-r13-loop.py. Before writing, all 20 earlier CUBIQ Python
  scripts, the R13 loop script and both TypeScript checks were re-run.
  All passed, and they still do after R14 (§04).

Parallel CUBIQ work (other branches, read this cycle):
  One new CUBIQ document since R13: `claude/tender-turing-y6c14o`
  (2026-11-30, "Cycle 02 · launch physics, revised actuation, Use Case 02
  THE BEDSIDE"). It is another restart from `master`, which still holds
  only R01. It does not touch the signal path or the clock. The theme
  "bedside" was already used several times across branches.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". A gesture at
                                          the wrong time is attention spent
                                          on nothing. A cohort ping that
                                          plays after it has expired is
                                          noise in the shape of a
                                          notification (F118, "late").
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §02 the 5-11 minute session runs
                                          on the operator's day. §04 the
                                          AI decides WHEN. WHEN is only
                                          meaningful on one clock, and the
                                          platform's clock is the one that
                                          decided it.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 Calibration Loop
                                          (cadence, duration). The uplink
                                          now carries a "clock" report for
                                          every large step (OUT_CLOCK), so
                                          the loop can tell a cadence
                                          change from a clock error.
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". Time is part
                                          of that field. A cube that runs
                                          ten minutes fast is out of step
                                          with the room.

PROCESS NOTE — CONTINUITY, S-2 (twelfth time)
  This run started on `claude/tender-turing-4xtwd3`, cut from `master`.
  The R01→R13 chain on `claude/tender-turing-1m6j5c` was fast-forwarded
  onto it, so this branch holds R01→R14 in order. D0 is still the fix.
  D41 and D64 are still unanswered. Scheduled runs have no live input, so
  nothing is spent and no product decision is assumed. Use-case themes
  were checked across every CUBIQ document on all remote branches (162
  distinct use-case headings). "fast clock", "minutes fast", "school run"
  and "time-blind" appear in none of them.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R14
--------------------------------------------------------------------------------

  F114 cubiq_policy gains `step` (NAIVE/SHIFT/CONFIRM) and `pass_k`. The
       defaults are NAIVE and 0, which give R13 exactly: the R13 script's
       totals are byte-identical (24,621 performed, 1,836,113 decisions
       in 300 runs).                                                    §02
  F115 SHIFT: per slot, now = max(the clock since the slot arrived). Step
       back → skew += |Δ|. Step forward → skew = max(0, skew − Δ).     §02
  F116 CORRECTION (R14 draft): the class window opens at the decision's
       `now`, not at the cube's clock. Table of 2 under SHIFT: 3/1,000
       runs performed a signal twice → 0.                               §02
  F117 CONFIRM: a step > 2 min applies only when a second sync agrees
       within 2 s. A step of 2 min or less is drift, applied at once.  §02
  F118 Clock-truth experiment. The step policy is not the fix. The time
       source is.                                                       §02
  F119 Bounded pass: k decisions per tick, with no stale snapshot.     §03
  F120 k = 4 recommended. ≤ 4 decisions per tick, a pass spans ≤ 4 ms.  §03
  F121 Harness rules: wake on dirty; count a re-admission as pending.  §04
  F122 DST cannot step a UTC clock. B51 criterion.                     §06
  F123 The fast-clock habit becomes a setting, "lead time" (D76).       §08
  F124 Use Case 14 — THE FAST CLOCK.                                   §08

  FILES  EDIT cubiq_loop.{h,c} (policy fields, clock hold and skew, the
         resumable pass, OUT_CLOCK, now_us). EDIT cubiq_r13_test.c: only
         its policy initialisers gain the two new fields (0, 0), so it
         still compiles under -Werror. Its behaviour is unchanged. NEW
         cubiq_r14_test.c and scripts/cubiq-r14-clock-pass.py. decide(),
         the FSM and G12 are byte-for-byte unchanged.

  OUT_CLOCK is a new uplink report. It is sent for step_shifted,
  step_held and step_confirmed, and never under NAIVE, so R13's output
  is unchanged. cubiq_out gains now_us, the `now` a PERFORMED signal was
  decided against. For OUT_CLOCK, now_us holds the step itself.

  Reproduce every number in this report with:
      python3 -I scripts/cubiq-r14-clock-pass.py 2000
  The script builds with gcc and clang under -Werror and checks that
  their outputs are identical. It re-runs the R13 script as a
  regression, checks the scenarios against expectations written from the
  rule text, then runs the truth experiment, the fuzz, the table-of-2
  test (including this cycle's first draft, built with
  -DCUBIQ_R14_WINDOW_AT_WALL), the pass bench and an ASan/UBSan build.
  It exits 0 only if all of them pass.

--------------------------------------------------------------------------------
02 // WHOSE CLOCK — F114-F118
--------------------------------------------------------------------------------

  THE QUESTION R13 LEFT (F111, D71)
    The phone sets the cube's clock back 1 h. A badge already queued is
    now 1 h early, so decide() holds it, and it HOPs an hour late. R13
    proposed two rules: (a) confirm a large step before using it, and
    (b) shift queued signals by the step. R14 built both.

  F115 — SHIFT, AND WHY IT HAS TWO HALVES
    The obvious version adds |Δ| to every queued signal when the clock
    steps back. It goes wrong when steps go back and forth. Say the
    phone gives A, then A − 60 min, then A − 60 + 50 min, then steps back
    another 30 min. The naive skew is 90 min, so the slot's clock reads
    A + 50 min, which is later than any time the phone has ever given.
    The cube would then be deciding on a time that does not exist. The
    rule as built:
      step back by Δ     every queued slot: skew += Δ
      step forward by Δ  every queued slot: skew = max(0, skew − Δ)
    So each slot sees `now = max(clock since it arrived)`. That is a
    clock that never runs backwards, and it is never later than a time
    the phone once gave. Fuzz invariant L9 checks both bounds on every
    performance: now ≥ the cube's clock, and now ≤ the latest clock any
    sync has given since the last loss. A lost clock clears all skew,
    because nothing survives to be measured against.

  F116 — CORRECTION: THE CLASS WINDOW UNDER SHIFT
    R13 proved that coalescing, not the dedupe table, is what stops a
    signal performing twice (F108). The proof uses one fact: the class
    window opens at or after the signal's not_before, so it lasts past
    the signal's expiry. This cycle's first draft opened the window at
    the cube's clock. Under SHIFT, a slot can perform while the cube's
    clock is still behind its not_before (that is the point of SHIFT).
    The window then closes before the signal expires. A re-send arriving
    in the gap is not coalesced and not expired, and if the table has
    forgotten the id, it performs a second time.
      table of 2, 1,000 runs, SHIFT, window at the cube's clock  3 runs twice
      table of 2, 1,000 runs, any policy, window at `now`         0 runs twice
    The window now opens at the `now` the signal was decided against.
    Under NAIVE and CONFIRM that is the cube's clock, so nothing changes
    there. The cost is that under SHIFT a class window can run longer by
    the skew, which means more coalescing. That is the safe direction.

  F117 — CONFIRM
    A step of 2 min or less is drift and is applied at once. A larger
    step is held (OUT_CLOCK "step_held"), and the cube keeps its own
    clock until the next sync. If that sync agrees with the held one
    within 2 s, the step is applied ("step_confirmed"). Otherwise the
    new sync replaces the held one.
      s12 (a wrong +10 min forward step, a ping queued behind a running
          dishwasher, which counts as machine vibration under G9)
        NAIVE / SHIFT   the 15-min ping EXPIRES at once (it is 6 min old)
                        and the Memory question NUDGEs 10 min early
        CONFIRM         the ping SETTLEs when the dishwasher stops, and
                        the Memory question is on time
    CONFIRM helps here only because the phone was wrong once and the next
    sync came after the ping had played. If the phone stays wrong, the
    next sync confirms it. If the step was a correction, the cube runs on
    the wrong clock for one more interval.

  F118 — THE CLOCK-TRUTH EXPERIMENT
    Model: the server stamps not_before on true time T. The phone reads
    T + err(t) and syncs the cube every 15 min (EST, B51). The stream is
    one signal about every 3 min for 6 h, all five classes, a quarter of
    them scheduled 1-30 min ahead. The cube is on a clear desk with
    k = 4. The same stream with err = 0 is the reference. 200 runs per
    row, measured in TRUE time:
      early  played > 1 s before its not_before
      late   played after its expiry
      lost   played in the reference, not here
      shift  played > 5 s away from the reference time

      profile (err)                  step     early  late  lost  shift  worst
      E1 was +10 min, corrected 2 h  naive     444     0   823   295  600 s early
                                     shift     457     0   838   302  600 s early
                                     confirm   486     0   822   322  600 s early
      E2 −60 min from 2 h to 4 h     naive       0   131  1659   411  3600 s late
                                     shift       0   133  1669   402  3600 s late
                                     confirm     0   132  1614   475  3600 s late
      E3 +10 min from 2 h to 4 h     naive     468     0   811   311  601 s early
                                     shift     488     0   827   320  601 s early
                                     confirm   483     0   769   313  601 s early
      E4 was −10 min, corrected 2 h  naive       0     0    55  1986  600 s late
                                     shift       0     0    55  1986  600 s late
                                     confirm     0     0    89  2122  600 s late
      SRV server time (±300 ms)      naive       0     0     0     0  0
      reference: 4,805 performances in 200 runs.
      "lost" includes swaps: when one signal is shifted, a different
      signal of the same class can take its class window. The net loss is
      the reference total minus the "perf" column the script prints (E2
      NAIVE: 4,805 → 3,825).

    What the table says:
      · Across the three step policies the errors differ by 3-5 % on E1,
        E2 and E3. On E4 (a slow phone that gets corrected), CONFIRM is
        38 % worse, because it delays the correction.
      · The errors are not caused by the step. They come from the whole
        time the phone's clock is wrong. A queue of 16 holds a few
        minutes of signals, while an offset lasts for hours.
      · Every second of phone error becomes a second of gesture error.
        Early: a scheduled Memory question NUDGEs up to 10 min before
        its time. Late: on E2, 131 signals PLAY AFTER THEY EXPIRED, and
        the worst plays 3,600 s later than it did in the reference. A
        cohort ping that plays after its moment has passed is exactly
        the stale attention VISION §01 rules out.
      · s11 shows the other half. A new signal stamped after a wrong
        step back waits the whole step under every policy, because a
        step rule only protects what is already queued.
    The root cause is a mismatch of clocks. The platform writes
    not_before on its own clock (R09 encodeSignal), and the cube compares
    it with the phone's clock. Remove the mismatch and the step policy
    stops mattering. The app knows the server's time from every API
    response it already makes. It can sync the cube with server time
    (phone clock + measured offset) instead of its own OS clock. In the
    SRV row the cube's clock is within ±300 ms of the server's and
    nothing goes wrong. This needs no contract change, no firmware
    change and no new state on the cube. D73.

  WHAT HAPPENS TO SHIFT AND CONFIRM
    Kept in the code as study policies, like R13's P0-P4, so the script
    can always show what each one does. Not proposed for shipping (D74).
    With server time, a large step is a correction, and for a correction
    NAIVE is right. SHIFT would keep a queued signal on the old, wrong
    clock, and CONFIRM would wait one interval for the right one. The
    "clock" report stays useful under NAIVE as a diagnostic. D74 proposes
    sending it for any step above 2 min, so the platform can see an app
    that is not syncing server time.

--------------------------------------------------------------------------------
03 // THE BOUNDED PASS — F119-F120 (R13 D70 IN CODE)
--------------------------------------------------------------------------------

  WHY
    R13 measured 1.6 µs per decide() on the host and estimated 64-130 µs
    on a 64 MHz Cortex-M4F. A full pass of 16 slots is then 1-2 ms,
    longer than one tick of the 1 kHz FSM loop. R13's rule (D70) was to
    run the pass at a lower priority than the FSM. That depends on an
    RTOS. A bare-metal superloop has no priorities, and a pass written
    as one function call cannot be split.

  WHAT CHANGED
    The pass's progress (the visited-slot mask, "a gesture has started",
    the earliest ready time of a waiting better signal, the start time)
    now lives in the loop, not on the stack. pass_begin() opens a pass,
    and pass_step(k) visits up to k slots, best first. The tick always
    polls the FSM first. Then, if a pass is open, it takes one step.
    cubiq_loop_pass_open() tells the driver to keep ticking at 1 kHz
    until the pass closes.
    The rule that makes this safe: every decision reads the state as it
    is AT THAT MOMENT. That means the clock, the environment, and
    whether the FSM is idle. R13 read "idle" once at the start of the
    pass. R14 reads it at each candidate. A signal that arrives or an
    environment change during a pass sets dirty, and another pass
    follows. Nothing is decided against a snapshot that has gone stale.

  F119 — EQUIVALENCE
    s13 re-runs R13's burst (s01) and overflow (s03) with k = 0
    (atomic), 1, 2 and 4:
      burst      LEAP 0.26 s · HOP 5.26 s · 1 coalesced    same for every k
      overflow   ping00 evicted · rare LEAP 360 s           same for every k
      report lag (overflow, the "deferred" of the newest ping): 15 / 7 / 3 ms
                 for k = 1 / 2 / 4. The best slot is visited first, so a
                 new arrival that is not the best is reached last.
    The best signal is always visited in the first step of a pass, so
    the bounded pass adds no delay to the gesture that matters. A lower-
    ranked overtake (a SETTLE or NUDGE that fits before a waiting LEAP)
    can start up to ⌈16/k⌉ − 1 ms later. Its slack is 200 ms or more.
    Fuzz (2,000 runs × 48 h, random k ∈ {0, 1, 2, 4}, 1 ms ticks while a
    pass is open, with events landing on those ticks so passes really
    are interrupted): 0 failures of L1-L10.

  F120 — CHOOSING k
    bench: 16 deferred signals, a forced pass every 100 ms, 10 s
      k     most decisions in one tick   longest pass
      0     16                            0 ms (all in one tick)
      1      1                           16 ms
      2      2                            8 ms
      4      4                            4 ms
      8      8                            2 ms
    Tick budget at k = 4, with EST figures:
      FSM poll + G12             ≤ 50 µs (EST; B49 measures it)
      4 × decide()               256-520 µs
      the rest of the tick       ≥ 430 µs of the 1,000 µs
    k = 4 fits on a superloop and leaves margin, and with an RTOS it is
    harmless. A 4 ms pass is 2 % of the 200 ms gather window. k = 8
    would not fit at the high end of the estimate. D75 proposes k = 4,
    with B53 confirming it on the target.
    RAM: sizeof(cubiq_loop) = 25,984 B (+720 B: the pass state, the clock
    hold, the slot skew and now_us in the outbox).

--------------------------------------------------------------------------------
04 // VERIFICATION — scripts/cubiq-r14-clock-pass.py 2000
--------------------------------------------------------------------------------

  0. BUILD          gcc and clang, -std=c99 -Wall -Wextra -Wpedantic -Werror:
                    clean. Scenario output identical across the two.
  1. R13            scripts/cubiq-r13-loop.py 300: PASS, and its fuzz
                    totals are byte-identical to before R14 (24,621
                    performed, 1,836,113 decisions).
  2. SCENARIOS      s11 × 3 policies, s12 × 3, s13 × 4 k × 2: every
                    expectation met. 0 faults, 0 illegal FSM edges, 0
                    outbox drops.
  3. TRUTH          13 rows × 200 runs × 6 h (§02 table). SRV: 0/0/0/0.
                    Every step policy has errors on every error profile.
  4. FUZZ           2,000 runs × 48 h, random order/pace/class/hold/gather
                    as in R13, plus a random step policy and k. Clock
                    events: drift of ±2 s, steps of up to ±2 h, repeats
                    of the same offset (so CONFIRM really confirms), and
                    clock loss.
                    800,000 signals · 99,044 performed · 8.1 M decisions
                    · 420,392 syncs · 24,177 shifted steps
                    0 invariant failures across R13's L1-L8, plus:
                    L2' the `now` of every performance is in [not_before,
                        expiry] (the slot's clock under SHIFT)
                    L9  `now` is ≥ the cube's clock and ≤ the latest clock
                        given since the last loss
                    L10 no tick carries more than k decisions (k > 0)
  5. F116           table of 2, 1,000 runs per policy: 0 / 0 / 0 twice.
                    The first draft (window at wall), SHIFT: 3 twice.
  6. PASS BENCH     §03 table. RAM 25,984 B.
  7. SANITIZERS     ASan + UBSan (gcc): scenarios, 200 fuzz runs, 5 truth
                    runs. 0 reports.
  RESULT: PASS.
  Also re-run unchanged and passing: all 20 earlier CUBIQ Python scripts
  (R02-R12), plus scripts/cubiq-r09-contract-check.ts (42/42) and
  scripts/cubiq-r10-contract-check.ts (72/72 + 59/59 + 42/42) on Node 22.
  The contract and decide() are unchanged: v0.5, every vector file
  passes.

  F121 — TWO HARNESS BUGS (rules for B23)
    (1) The event-driven scenario harness skipped ahead to the next known
        deadline. It ignored `dirty`, so an environment change made
        without a tick was not noticed until the next expiry. The first
        s12 run under CONFIRM showed it: the ping expired at 15 min
        instead of playing at 6. A real driver ticks every 1 ms, so the
        firmware was never wrong. The harness now ticks within 1 ms of
        anything that sets dirty. Rule: a simulation harness must honour
        every wake source the firmware has, not just the timed ones.
    (2) The fuzz flagged L6 (more queued than pending) in 1 of 2,000
        runs. A signal had been evicted, its id aged out of the 64-entry
        table, and a re-send 16 h later was re-admitted. That is correct
        behaviour, and R13 counted it as a "readmit". The harness now
        marks a re-admitted copy as pending again. Rule: a test oracle
        must model every legal path back into the queue.

--------------------------------------------------------------------------------
05 // MASS BUDGET — UNCHANGED (v0.9)
--------------------------------------------------------------------------------

    R14 is code and analysis only. v.0 108.7 g (margin 11.3 g). v.2 116.2 g
    (margin 3.8 g). +720 B RAM (F120). Flash is measured on the target in
    B49.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R13 §07
--------------------------------------------------------------------------------

  B23  REVISED  CI adds scripts/cubiq-r14-clock-pass.py with ≥ 1,000 fuzz
                runs. Rules added (F121): simulation harnesses honour
                every wake source, and oracles model every legal re-entry.
  B49  REVISED  On target, also measure the FSM poll + G12 time per tick
                (the "≤ 50 µs" EST in F120).
  B51  REVISED  Log, on 10 phones over 30 days, not only steps but the
                phone clock's OFFSET from server time at every sync.
                F122 PASS criterion: no step coincides with a DST change.
                If one does, the app is sending local time as UTC, and
                that is a bug.
  B52  NEW      Server-time sync (D73). The app syncs the cube with the
                server's time, estimated from API responses with the
                round trip halved. 10 phones, 30 days, including manual
                time settings, airplane mode, roaming and time-zone
                travel. PASS: |cube clock − server| ≤ 1 s at 99 % of
                syncs, and ≤ 5 s at all of them.
  B53  NEW      Tick budget at k = 4 on the target: the FSM poll plus 4
                decide() calls, worst case over 10⁶ ticks with 16 slots
                deferred. PASS: < 800 µs per tick, so the 1 ms FSM
                deadline is never missed.
  MULE allocation unchanged. B52 needs only the app and phones, and B53
  needs only a dev board, so 50 of 54 B-items now run before any custom
  part. The four that need one are still B8, B17, B19 and B26.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R14 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Helped. The cube's sense of WHEN is now settled at the
                  source, and the queue pass fits a superloop. One
                  correction to this cycle's own draft (F116) protects
                  R13's guarantee.
  v.1 LONG JUMP   Neutral to helped. The best signal is visited in the
                  first step of a pass, so the JUMP's 40 ms latency
                  margin (R13 F104b) is untouched by k. A COSMIC badge
                  (if D64) that is scheduled ("the 100th session at
                  09:00") now lands on the platform's 09:00, not the
                  phone's.
  v.2 SWINGS      Neutral. A swing towards the operator is a gesture with
                  a heading. Nothing in R14 changes the plan or the FSM.
  v.3 LEVITATION  Clarified. A hover is long and continuous. With a
                  bounded pass the queue keeps deciding while the FSM
                  holds a long state (expiries keep being reported),
                  which R13 §08 named as a v.3 requirement.
  PLATFORM        D73 is a change to the app, not to the contract. D77
                  (sent_at in contract v0.7) would let the cube check the
                  app's clock on every signal. It is a candidate to
                  bundle with D64 and D68.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 14 — THE FAST CLOCK
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 41, parent of two (7 and 11). School
  run at 08:05, five days a week. The household has kept every clock ten
  minutes fast for a generation: the oven, the hallway clock, the
  operator's watch and, with automatic time switched off, the phone. "It
  gets us out of the door." The cube is a v.0 on its home pad on the
  kitchen counter, next to the lunchboxes. The cohort is four school-run
  parents who share a carpool and ping each other when a plan changes.
  From 07:15 to 08:05 the operator's hands are in sandwiches, hair and
  shoelaces.

  AS R13 WOULD SHIP IT (the cube takes its clock from the phone)
    The Memory question is scheduled for 07:30 on the platform. The cube
    reads the phone's clock, which is ten minutes fast, so it NUDGEs at
    07:20. Nobody notices, because everything in the house is ten
    minutes early.
    On Sunday the 11-year-old "fixes" the phone and turns automatic time
    back on. That is a step back of 10 min. The weekly assembly-phase
    signal already in the queue waits 10 minutes more. Nobody notices
    that either.
    On Monday at 07:46 the operator sets the phone fast again, which is a
    step forward of 10 min. At that moment a carpool ping is waiting in
    the queue: "Can't drive today, can you take ours?", sent at 07:40
    with a 15-minute TTL. It was deferred because the dishwasher is
    running on the counter (G9). The step makes it 16 minutes old on the
    cube's clock, and it EXPIRES at once, before the dishwasher stops
    (s12, NAIVE). The counter never moves. At 08:05 the operator is at
    the door with their own two children, and two others are waiting
    at the end of their road.

  AS R14 PROPOSES (D73 server time, D76 lead time)
    The app syncs the cube with the platform's clock, whatever the phone
    says. The Monday step never reaches the cube. The carpool ping
    SETTLEs on the counter the moment the dishwasher stops at 07:47.
    That is one two-second push next to the lunchboxes: "your people are
    talking". The operator wipes their hands and reads the app.
    The household keeps its fast clocks. The cube keeps true time and
    honours the habit honestly. The operator sets "lead time: 10 min" in
    the app, and the platform writes every SCHEDULED signal (the Memory
    question, the assembly phase) ten minutes earlier. LIVE signals
    (badges, cohort pings) are already "now", and nobody wants them
    early. The Memory question still NUDGEs at 07:20, and the carpool
    ping is on time.

  What Use Case 14 proves that 01-13 did not:
    · A notification object's timing is only as good as its clock
      source. Most phone clocks are right, and the ones that are not
      are wrong for days, not seconds.
    · A person's fast clock is a preference, not a time, and it belongs
      in a setting. Lead time applies to scheduled signals, never to
      live ones.
    · The signal a clock error kills first is the short-TTL one. On a
      school morning that is the carpool change, the one that mattered
      most.
    · The cube cannot be the judge of a clock step. The platform wrote
      the times, so the platform's clock is the one the cube should run
      on.

  Consumer market: school-run households and carpools, the first market
  segment in this series made of whole families on a shared deadline.
  More widely, anyone whose phone clock is set by hand: people who keep
  clocks fast, travellers who switch off automatic time zones, and
  households where a carer has set up the devices for an older relative.
  And any group whose plans change at short notice in a narrow window:
  carpools, sports-club lifts, shift handovers between parents.

--------------------------------------------------------------------------------
09 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R14) to master, or
      point the routine at a single long-lived branch. (Twelfth time.)
  D41 FIRST SPEND: still open from R08. B52 and B53 now join B49-B51 as
      measurements that need only phones and a dev board.
  D71 CLOSED by D73 if D73 is adopted. Neither (a) nor (b): the cube
      keeps R13's NAIVE step.
  D73 (app) Sync the cube with SERVER time, the phone's clock plus the
      offset the app measures from API responses, never the phone's OS
      clock. No contract or firmware change (F118, B52).
  D74 Keep SHIFT and CONFIRM in the reference code as study policies, not
      for shipping. Under NAIVE, send OUT_CLOCK for any step above 2 min
      as a diagnostic, so an app that is not syncing server time shows
      up on the uplink.
  D75 Bounded pass with k = 4 (F119, F120). This refines D70, and it
      works with or without an RTOS.
  D76 (product) "Lead time" setting, 0-30 min, applied by the platform
      to the not_before of SCHEDULED classes only (memory_ready,
      assembly_phase). Never applied to badges or cohort pings
      (Use Case 14).
  D77 (contract v0.7 candidate) A `sent_at` server timestamp on every
      signal. The cube could then detect an offset above 2 min by itself
      and report it. It is a cross-check for D73, not a replacement.
      Bundle it with D64 and D68 if v0.7 opens.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72.

--------------------------------------------------------------------------------
10 // NEXT CYCLE (R15) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10. Then B49 + B53
    on a dev board with the whole loop at k = 4, and B50-B52 with real
    phones.
  · If not:
      – FSM v0.5: the v.2 reaction-wheel states (SPIN-UP, BRAKE) and the
        turn-hop, carried since R12 §10. This is now the oldest open item
        on the roadmap toward horizontal surface swings.
      – The D73 server-time sync written in src/shared/cubiq/ as a
        reference (offset estimate, RTT halving, rejection of outliers),
        with a simulated-network test against B52's pass criterion.
      – If D64 is approved: contract v0.7-draft with badge_cosmic, and
        sent_at (D77) if S-2 bundles it, with the JUMP plan running end
        to end through the loop.
  · Use Case 15, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R14
================================================================================
