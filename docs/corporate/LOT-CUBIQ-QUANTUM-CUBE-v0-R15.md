================================================================================
LOT SYSTEMS CORPORATION
DOCUMENT: LOT-CUBIQ-QUANTUM-CUBE-v0-R15
TITLE:    LOT® Quantum Cube (CUBIQ™) — v.0 Development Report R15
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-12-02
VERSION:  0.15 — THE SERVER'S SECOND
STATUS:   v.0 — PRE-HARDWARE · FIRST SPEND (D41) STILL OPEN
PREDECESSORS: LOT-CUBIQ-QUANTUM-CUBE-v0.md     (R01, 2026-07-28)
              LOT-CUBIQ-QUANTUM-CUBE-v0-R02.md … -R14.md (2026-11-10 … 2026-12-01)
================================================================================

R15 is the fifteenth development cycle of the v.0 actuated haptic
notification device: the desk object that NUDGEs, HOPs and LEAPs today,
and is being built toward the long jump (v.1), horizontal surface swings
across a table (v.2) and, as a research horizon, levitation (v.3).

D41 (first spend) and D64 (which class earns a JUMP) are still
unanswered, so R15 works from R14 §10's "if not" list. R14 found that
every timing error in its clock experiment came from one cause: the
cube took its time from the phone, while every not_before it obeys was
written on the server's clock. R14 proposed the fix (D73: sync the cube
with SERVER time) but wrote no code for it. R15 writes it, tests it
against a simulated network, and finds two ways the obvious design
fails before it ships. There are eleven results.

  1. AN INTERVAL, NOT A POINT (F125). Each request the app already makes
     gives a guaranteed interval for (server − phone) time, read from the
     HTTP Date header that every response carries. No "half the round
     trip" assumption is needed, so an asymmetric link cannot bias it.
  2. MARZULLO OVER THE INTERVALS (F126). Intervals from many requests are
     combined by taking the region the most of them cover. A stale Date
     from a cache or a captive portal is out-voted. A cache that serves
     the SAME Date again and again never agrees with itself.
  3. ANCHORED TO THE MONOTONIC CLOCK (F127). A phone set ten minutes fast
     (Use Case 14) or stepped by hand makes no difference: S2 and S3 pass
     with 100.00 % of syncs within 1 s.
  4. THE ANCHOR GUARD (F128). On some platforms the monotonic clock stops
     while the phone sleeps. Without a guard the estimate is then wrong
     by the length of the sleep: 46.52 % of syncs within 1 s, worst
     4,314 min (S6, ablation M'). With it: 100.00 %, worst 498 ms.
  5. NO ESTIMATE, NO SYNC (F129). The app writes the cube's clock only
     when two samples agree and the error bound is ≤ 1 s. Otherwise the
     cube keeps its own RTC. Across 30 days with 40 % of sessions offline,
     the worst the cube drifted between syncs was 4.8 s.
  6. CORRECTION TO THIS CYCLE'S FIRST DRAFT (F130). The draft ran the
     guard only when a new response arrived. An offline session after a
     sleep never trips it, so pre-sleep samples look fresh. S8: 71.33 %
     within 1 s, worst 4,208 min, 3,351 syncs outside the stated bound.
     The guard now also runs when the estimate is read. S8 → 100.00 %,
     worst 462 ms, 0 outside the bound.
  7. SECOND CORRECTION: THE GUARD'S TOLERANCE (F131). At 2 s, a sleep that
     paused the clock and a manual wall-clock step can cancel each other
     to within 2 s and slip past. S7: 2 syncs outside the bound, worst
     1.9 s. At 500 ms: 0 outside the bound, worst 481 ms.
  8. THE COMPARISON (F132). Eight network and phone profiles, 100 phones
     × 30 days each, 5 time sources. The phone's clock (R13/R14 as
     shipped) fails 4 of 8 rows. The obvious app code (last response,
     half round trip) fails 3 of 8. R15's estimator passes all 8 and is
     never outside its own stated bound.
  9. A MILLISECOND HEADER WOULD BE SIX TIMES BETTER, BUT IS NOT NEEDED
     (F133). The same estimator fed a millisecond server time cuts the
     p99 error from 329-468 ms to 54-203 ms. That is one line in the
     server, and it is offered as an option (D79), not a requirement.
 10. WHAT THE CURRENT SERVER ALREADY GIVES (F134). The platform runs on
     Fastify over Node's http module, which sends a Date header on every
     response by default. The only no-store hook (src/server/server.ts:132)
     covers HTML, not the JSON API. Whether the production edge passes
     Date through unchanged is not known from the repository. B54
     measures it.
 11. Use Case 15 — THE MOUNTAIN HUT: a hut warden on a satellite link, a
     storm that cuts it for three days, and a phone that sleeps through
     the nights. The first use case where the right thing for the cube
     to do is to refuse a sync.

Everything here is analysis or reference code. No hardware exists, and
no part has been bought. No server code was changed. Inputs marked EST
are placeholders until they are measured.

--------------------------------------------------------------------------------
00 // READING LOG
--------------------------------------------------------------------------------

Own prior work (read this cycle):
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R14.md   read in full. §02
    F118 (the clock-truth experiment: the step policy is not the fix,
    the time source is), D73 (server time), B52 (its pass criterion),
    §08 Use Case 14, §09 D73-D77, §10 the R15 scope this report follows.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md       R01, §00-§07 (the
    single-hop primitive, the four-gesture vocabulary, the roadmap, and
    Use Cases 01-14).
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md   §03 F111 (the clock
    step R14 closed) and §10.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R11.md   §02 F86 ("no readable
    clock, no decision"). R15's "no estimate, no sync" is the app-side
    twin of that rule.
  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R10.md   §04 the v.2 top-cap
    reaction wheel (D52), re-read for the FSM v0.5 item that R15 again
    defers (§07).
  src/shared/cubiq/signal-contract.ts, firmware/cubiq/*, and every
  earlier CUBIQ script. Before and after writing, scripts/cubiq-r14-
  clock-pass.py 300 (which re-runs R13 and builds the C under gcc, clang
  and ASan/UBSan) and both TypeScript contract checks were run. All
  passed (§04).

Parallel CUBIQ work (other branches, read this cycle):
  No new CUBIQ branch since R14 (`claude/tender-turing-4xtwd3`,
  2026-12-01). The newest restart from `master` is still
  `claude/tender-turing-y6c14o` (2026-11-30). This run started from
  `master` (which still holds only R01) and fast-forwarded onto
  `claude/tender-turing-4xtwd3`, so this branch holds R01 → R15 in order.
  Use-case themes were checked across every CUBIQ document on all 117
  remote tender-turing branches (151 distinct use-case headings).
  "mountain", "hut", "satellite" and "storm" appear in none of them.

LOT® Institute corpus (re-read in the cited sections):
  docs/corporate/LOT-CUBIQ-VISION.md      §01 "LOT® invests attention and
                                          returns structure". A sync the
                                          app is not sure of would spend
                                          the operator's attention at the
                                          wrong moment. Refusing it is the
                                          structured choice (F129).
  docs/corporate/LOT-CUBIQ-OPERATOR.md    §02 the 5-11 minute session. R15's
                                          simulated phones are built from
                                          it: one to six sessions a day of
                                          5-11 minutes, plus a 10 % share
                                          of longer desk sessions. §04 the
                                          AI decides WHEN, on the
                                          platform's clock.
  docs/corporate/LOT_QI46_ENGINE.md       Month-12 Calibration Loop
                                          (cadence, duration). D80 adds the
                                          age of the cube's last sync to
                                          the uplink, so the loop can tell
                                          "no gesture because offline"
                                          from "no gesture because quiet".
  docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md  "the object should feel the
                                          field it sits in". The field
                                          includes the network: a link
                                          that is slow one way and fast the
                                          other is part of the room the
                                          cube is in. F125 is built so
                                          that it does not matter.

PROCESS NOTE — CONTINUITY, S-2 (thirteenth time)
  Every scheduled run starts from `master`, which still holds only R01.
  D0 (merge one CUBIQ branch to master, or point the routine at one
  long-lived branch) is still the fix. D41 and D64 are still unanswered.
  Scheduled runs have no live input, so nothing is spent, no server code
  is changed, and no product decision is assumed.

--------------------------------------------------------------------------------
01 // WHAT CHANGED IN R15
--------------------------------------------------------------------------------

  F125 One request → one offset interval [D − t1, D + res − t0].       §02
  F126 Marzullo over the intervals. Outliers and frozen Dates lose.    §02
  F127 Anchored to the monotonic clock. Wall-clock changes are inert.  §02
  F128 Anchor guard: (wall − mono) moves → drop every sample.          §02
  F129 No estimate, no sync: ≥ 2 agree and bound ≤ 1 s.                §02
  F130 CORRECTION (R15 draft): the guard also runs at read time.       §03
  F131 CORRECTION (R15 draft): guard tolerance 2 s → 500 ms.           §03
  F132 The eight-row comparison. M passes all 8.                       §03
  F133 Millisecond header option: p99 ~6× lower. Not needed for B52.   §03
  F134 The Date header is already on every API response (Node http).  §05
  F135 Use Case 15 — THE MOUNTAIN HUT.                                 §08

  FILES  NEW src/shared/cubiq/server-clock.ts (201 lines; pure, no
         imports, no I/O). NEW scripts/cubiq-r15-server-clock.ts (unit
         checks + simulation). No change to the contract, decide(), the
         firmware, the FSM, or any server code.

  Reproduce every number in this report with:
      node scripts/cubiq-r15-server-clock.ts 100 30
  (Node 22, type stripping, no dependencies, about 6 s, deterministic.)
  The first draft's failure (F130) is reproduced with:
      node scripts/cubiq-r15-server-clock.ts --write-only-guard 100 30
  which exits 1 on purpose.

--------------------------------------------------------------------------------
02 // THE SERVER'S SECOND — F125-F129 (R14 D73 IN CODE)
--------------------------------------------------------------------------------

  WHERE SERVER TIME COMES FROM
    The app already talks to the platform many times a session. Every
    HTTP response carries a Date header (RFC 9110): the server's time in
    whole seconds, truncated. So the app has a server clock reading on
    every response, for free. It has two flaws: it is coarse (1 s), and
    it arrives one network trip late.

  F125 — ONE REQUEST, ONE INTERVAL
    The app reads its MONOTONIC clock just before it sends (t0) and just
    after the response headers arrive (t1). The server wrote the Date at
    some moment between those two readings. That moment, on the server's
    clock, is in [D, D + 1 s). So:
        offset = server − mono   lies in   [D − t1,  D + 1 s − t0]
    This is a fact, not an estimate. It holds whatever the split of the
    round trip between uplink and downlink. The obvious alternative,
    "D + 0.5 s + half the round trip", assumes the trip is symmetric.
    On a congested uplink it is not (S4), and that assumption is what
    makes the obvious code fail B52.

  F126 — MARZULLO
    Each interval is about (1 s + round trip) wide. Intervals from
    different requests fall at different sub-second phases of the
    server's clock, so their intersection is narrower than any one of
    them. R15 uses Marzullo's algorithm (the core of NTP's selection
    step): the region covered by the most intervals. Each interval is
    first widened by 50 ppm of its age, the allowance for the phone's
    monotonic clock drifting against the server's (EST; phone crystals
    are typically ±20-30 ppm).
      · A stale Date (a middlebox that served a cached response) gives
        an interval minutes away from the others. It is outvoted.
      · A cache that serves the SAME Date repeatedly gives intervals that
        move with t, about one second wide each. Requests 10 s apart
        never overlap, so they never agree (unit check 10).
      · The estimate is the middle of the region, and the bound is half
        its width. On every row without stale responses the true error
        was never outside the bound (0 of 89,943 syncs). On the stale
        row, also 0 (after F131).

  F127 — THE MONOTONIC ANCHOR
    t0 and t1 are monotonic readings, so the estimate is "server = mono +
    offset". The phone's wall clock (Date.now()) is never used to
    compute it. A phone ten minutes fast (S2) or stepped by up to an
    hour every few days (S3) has no effect: 100.00 % of syncs within 1 s
    on both rows, against 0.00 % and 45.75 % for the phone's own clock.

  F128 — THE ANCHOR GUARD
    The monotonic clock has one weakness. On some platforms it stops
    while the device sleeps (whether it does depends on the OS and the
    runtime; B54 measures it on the target phones). After a night of
    sleep with a paused monotonic clock, every old sample is wrong by
    the length of the night, while looking perfectly consistent.
    The guard: with every sample the app records (wall − mono). If that
    moves by more than the tolerance, either the wall clock stepped or
    the monotonic clock paused. The app cannot tell which, so it drops
    every sample and starts again. A wall step costs a few fresh
    samples, which arrive within a second at session open. A pause, if
    missed, costs hours. The asymmetry decides it.
      S6 (monotonic pauses in sleep)   without guard (M')  46.52 %, worst 4,314 min
                                       with guard (M)      100.00 %, worst 498 ms

  F129 — NO ESTIMATE, NO SYNC
    The app writes the cube's clock only when at least 2 samples agree
    (one sample could be the stale one) and the bound is ≤ 1 s. If not,
    it writes nothing, and the cube runs on its own RTC (±20 ppm EST,
    about 1.7 s a day). This is R11's "no readable clock, no decision"
    (F86) moved to the app: a cube that keeps slightly-drifted time is
    far better than a cube given a time nobody can vouch for.
      S8 (40 % of sessions offline, pausing monotonic clock):
        3,808 sessions with no sync. Worst cube drift before the next
        good sync: 4.8 s. Worst error at a sync: 462 ms.
    4.8 s is inside B52's 5 s ceiling, but only just, and only because
    no phone in S8 went more than about 3 days without a good session.
    D80 makes the cube report how old its last sync is.

  DEFAULTS (SERVER_CLOCK_DEFAULTS)
    maxAgeMs 2 h · maxRttMs 5 s · maxSamples 64 · driftPpm 50 ·
    anchorJumpMs 500 ms (F131) · minAgree 2 · maxBoundMs 1 s.
    A sample older than 2 h is dropped before the guard runs, so a guard
    reset counts only samples that would still have been used.

  WHAT THE APP DOES (reference flow, D78)
    on every API response:
        clock.add({ t0, t1, serverMs: Date.parse(res.headers.get('date')),
                    resMs: 1000, wallAtT1: Date.now() })
    when the cube is connected (session open, then every 15 min):
        const s = clock.serverNow(performance.now(), Date.now())
        if (s !== null) writeCubeClock(s)      // else: write nothing
    t0, t1 and the monotonic reading in serverNow() must come from the
    same monotonic clock (performance.now() in a web runtime).

--------------------------------------------------------------------------------
03 // THE COMPARISON — F130-F133
--------------------------------------------------------------------------------

  THE MODEL (scripts/cubiq-r15-server-clock.ts)
    Each simulated phone lives 30 days. It opens the app 1-6 times a day
    between 07:00 and 23:00. A session lasts 5-11 min (OPERATOR §02), or
    30-90 min for 10 % of them. At session open the app makes 4 requests
    within 0.8 s (widgets loading), then one every 15-40 s. The server
    stamps Date 5-60 ms after a request arrives. The app syncs the cube
    2 s after session open, retries every 30 s until a sync succeeds,
    then syncs every 15 min while the session lasts. The value reaches
    the cube 8-60 ms later (BLE write, EST). The phone's monotonic clock
    runs at ±30 ppm, the cube's RTC at ±20 ppm. The error is measured
    against TRUE server time at the moment the cube applies the value.

    Network (one-way delays):
      wifi   8 ms + exp(12 ms) each way
      LTE    20 ms + exp(45 ms) each way, 1 % uplink spikes of 0.3-1.5 s
      bloat  uplink 20 ms + exp(450 ms) (uploads queue behind a big
             transfer), downlink 15 ms + exp(20 ms)
      GEO    280 ms + exp(40 ms) up, 280 ms + exp(160 ms) down

    Rows:
      S1 wifi, auto time
      S2 LTE, phone kept 10 min fast (+1 s/day of drift)
      S3 LTE, manual steps of 1-60 min about every 3 days
      S4 bufferbloat uplink, auto time
      S5 GEO satellite, auto time
      S6 LTE, monotonic clock pauses in 70 % of sleeps
      S7 hostile: S3 + S6 + 2 % of responses with a Date 1-60 min old
      S8 S2 + S6, with 40 % of sessions offline

    Sources:
      P   the phone's OS clock (R13/R14 as shipped)
      L   the last response only: D + 0.5 s + half the round trip, no
          age limit, no guard (the obvious app code)
      M   ServerClock, Date header (R15 proposal)
      M'  M without the anchor guard (F128 ablation)
      X   ServerClock fed a millisecond server time (D79 option)

  F132 — RESULTS (100 phones × 30 days per row)
    B52 PASS = ≥ 99 % of syncs within 1 s AND none worse than 5 s.

      row  src   syncs  skipped  ≤ 1 s      p99       worst     B52
      S1   P     13521        0  100.00 %    60 ms     60 ms    pass
           L     13521        0  100.00 %   513 ms    556 ms    pass
           M     13521        0  100.00 %   329 ms    459 ms    pass
           X     13521        0  100.00 %    54 ms     60 ms    pass
      S2   P     13620        0    0.00 %   10 min    10 min    FAIL
           L     13620        0   99.92 %   584 ms     1.2 s    pass
           M     13620        0  100.00 %   342 ms    514 ms    pass
           X     13620        0  100.00 %    57 ms     94 ms    pass
      S3   P     13525        0   45.75 %   59 min    60 min    FAIL
           L     13525        0   99.89 %   588 ms     1.2 s    pass
           M     13525        0  100.00 %   340 ms    478 ms    pass
           X     13525        0  100.00 %    57 ms     86 ms    pass
      S4   P     13800        0  100.00 %    59 ms     60 ms    pass
           L     13800        0   97.77 %    1.1 s     2.2 s    FAIL
           M     13800        0  100.00 %   468 ms    634 ms    pass
           X     13800        0  100.00 %   203 ms    443 ms    pass
      S5   P     13538        0  100.00 %    59 ms     60 ms    pass
           L     13538        0   99.98 %   717 ms     1.1 s    pass
           M     13538        0  100.00 %   373 ms    589 ms    pass
           X     13538        0  100.00 %   104 ms    242 ms    pass
      S6   P     13603        0  100.00 %    59 ms     60 ms    pass
           L     13603        0   99.90 %   579 ms     1.2 s    pass
           M     13603        0  100.00 %   357 ms    498 ms    pass
           M'    13603        0   46.52 % 2214 min  4314 min    FAIL
           X     13603        0  100.00 %    57 ms     78 ms    pass
      S7   P     13549        0   43.81 %   59 min    60 min    FAIL
           L     13549        0   97.86 %   33 min    60 min    FAIL
           M     13549        0  100.00 %   359 ms    481 ms    pass
           M'    13549        0   46.87 % 2295 min  4381 min    FAIL
           X     13549        0  100.00 %    58 ms     87 ms    pass
      S8   P     13549        0    0.00 %   10 min    10 min    FAIL
           L     13454       69   66.69 % 2131 min  4762 min    FAIL
           M      8336     3808  100.00 %   352 ms    462 ms    pass
           M'    11687     1316   38.00 % 2953 min  5551 min    FAIL
           X      8336     3808  100.00 %    81 ms    208 ms    pass
      (M' equals M on S1-S5, where the monotonic clock never pauses; the
      script prints those rows too.)

    What the table says:
      · P passes exactly where the phone's clock is right (S1, S4, S5,
        S6). That is the R14 finding again: the phone is fine until it
        is not, and then it is wrong for days.
      · L, the code most apps would write, passes on symmetric links and
        fails on three rows: an asymmetric uplink pushes its error past
        1 s on 2.23 % of syncs (S4); a single stale Date, used alone,
        moves the cube by up to an hour (S7); and with no age limit or
        guard, an offline session after a sleep reuses yesterday's
        sample against a paused clock (S8).
      · M passes every row, with a worst of 634 ms. Its p99 sits at
        329-468 ms because most syncs happen 2 s after session open,
        when only the 4 opening requests have arrived. Their Date
        boundaries rarely split, so the region is still close to a
        second wide.
      · M skips 3,808 syncs on S8. Those are the offline sessions: the
        cube keeps its own time, and that is the right answer (F129).

  F130 — CORRECTION: THE GUARD MUST ALSO RUN AT READ TIME
    This cycle's first draft checked (wall − mono) only in add(), when a
    response arrived. In an offline session after a sleep that paused the
    monotonic clock, no response arrives. The pre-sleep samples are
    still within 2 h of monotonic age (the clock did not move), so they
    pass the age filter, agree with each other, and give a tight bound
    around the wrong answer.
      S8, guard in add() only     M 71.33 % ≤ 1 s, worst 4,208 min,
                                  3,351 syncs outside the stated bound
      S8, guard in add() and read M 100.00 %, worst 462 ms, 0 outside
    estimate() and serverNow() now take wallNow and run the same check.
    Unit check 13 covers it. Rule for B23: a guard that protects stored
    state must run where the state is read, not only where it is
    written. (This is R14 F121's "honour every wake source" in another
    form: the offline path has no wake source at all.)

  F131 — CORRECTION: THE GUARD'S TOLERANCE
    The first draft used 2 s. With it, S7 gave 2 syncs outside the
    stated bound and a worst of 1.9 s: a sleep that paused the monotonic
    clock by Δ, followed by a manual wall-clock step of about −Δ, leaves
    (wall − mono) within 2 s of where it was, and the guard cannot see
    it. The residual is bounded by the tolerance, so the fix is to make
    the tolerance small. What it must allow for is only honest drift
    between samples that are still in use: 50 ppm × 2 h = 360 ms. At
    500 ms, S7 has 0 syncs outside the bound and a worst of 481 ms. The
    cost is more resets (S1-S5: 0-56), each of which is repaired by the
    next requests.

  F133 — THE MILLISECOND OPTION
    If the server also sent its time in milliseconds (one header, e.g.
    `X-LOT-Server-Time`, added in the existing onSend hook), the same
    estimator gives a p99 of 54-203 ms instead of 329-468 ms. The worst
    is then set by link asymmetry (S4, 443 ms), which no estimator can
    remove. The cube's gestures have windows of minutes (TTL) and a
    G4b class window of seconds, so the Date header already meets every
    need on record. D79 keeps the header as an option for a later need
    (a v.2 swing synchronised across two cubes, for example).

--------------------------------------------------------------------------------
04 // VERIFICATION
--------------------------------------------------------------------------------

  1. UNIT           14 checks: sampleInterval; Marzullo (overlap, touching
                    ends, outlier vote, empty, inverted, non-finite); two
                    samples give an estimate, one does not; anchor jump on
                    add; RTT > 5 s, t1 < t0 and NaN rejected; frozen Date
                    never agrees; guard at read (F130). PASS.
  2. SIMULATION     8 rows × 100 phones × 30 days, 5 sources, about
                    100,000 syncs per source. M and X meet B52 on every
                    row. M is never outside its stated bound (0 of
                    103,492 syncs). PASS.
  3. DRAFT REPLAY   --write-only-guard: S8 fails as described in F130
                    (exit 1, as intended).
  4. REGRESSION     python3 -I scripts/cubiq-r14-clock-pass.py 300: PASS
                    (builds the R11-R14 C under gcc and clang with
                    -Werror, re-runs the R13 script, scenarios, truth
                    experiment, fuzz, table-of-2, pass bench, ASan/UBSan).
                    node scripts/cubiq-r10-contract-check.ts: PASS
                    (72/72 + 59/59 + 42/42). node scripts/cubiq-r09-
                    contract-check.ts: 42/42.
  RESULT: PASS. The contract (v0.5), decide(), the FSM, G12 and the loop
  are byte-for-byte unchanged.

--------------------------------------------------------------------------------
05 // WHAT THE PLATFORM ALREADY HAS — F134
--------------------------------------------------------------------------------

  · The server is Fastify on Node's http module (package.json). Node's
    http server sends a Date header on every response unless
    `sendDate` is turned off, and nothing in src/server turns it off.
    So D78 needs no server change.
  · The app is same-origin with the API, so a browser fetch can read
    the Date header (cross-origin it could not, because Date is not a
    CORS-safelisted response header). If the cube is ever synced from a
    different origin, the server must expose it (Access-Control-Expose-
    Headers: Date).
  · The only Cache-Control: no-store hook (src/server/server.ts:132-140)
    applies to text/html. JSON API responses carry no explicit cache
    directive. That is why F126's outlier vote matters: nothing on the
    path today forbids a middlebox from replaying an old response. D81
    proposes no-store on the API responses the clock samples come from.
  · Whether the production edge (any proxy or CDN in front of the
    server) passes the origin's Date through, or rewrites it with its
    own clock, is not visible in the repository. Either is acceptable if
    the edge's clock is NTP-synced. B54 measures it.

--------------------------------------------------------------------------------
06 // VALIDATION PLAN — DELTAS TO R14 §06
--------------------------------------------------------------------------------

  B23  REVISED  CI adds `node scripts/cubiq-r15-server-clock.ts 100 30`.
                Rule added (F130): a guard that protects stored state
                must run on the read path as well as the write path.
  B52  REVISED  Server-time sync on 10 phones over 30 days, now with the
                R15 estimator and its log: every sample (t0, t1, D,
                wall), every estimate (offset, bound, agree), every
                refusal, and every guard reset. Add two cases: (a) the
                phone asleep overnight then opened offline (F130), and
                (b) the phone asleep, then its wall clock stepped back by
                hand by about the sleep length (F131). PASS criterion
                unchanged (≤ 1 s at 99 % of syncs, ≤ 5 s at all), plus:
                the true error is never outside the stated bound.
  B54  NEW      Clock facts on the target phones and the production
                edge, before any custom part: (1) does the runtime's
                monotonic clock (performance.now() in the app's runtime)
                stop during device sleep, per OS version; (2) does the
                production edge pass the origin's Date header, and how
                far is it from a reference clock; (3) how often, on real
                mobile networks, a response's Date is more than 5 s from
                its neighbours. PASS: (1) and (2) are recorded per
                platform; (3) is under 2 % (the S7 rate), or S7 is re-run
                at the measured rate.
  MULE allocation unchanged. B54 needs only phones and the live site, so
  51 of 55 B-items now run before any custom part. The four that need
  one are still B8, B17, B19 and B26.

--------------------------------------------------------------------------------
07 // ROADMAP CHECK — DOES R15 HELP OR HURT v.1-v.3?
--------------------------------------------------------------------------------

  v.0             Helped. R14 said what the cube's clock should be. R15
                  says how the app gets it, when it must refuse, and
                  shows the two places the obvious design breaks. The
                  cube's firmware does not change.
  v.1 LONG JUMP   Neutral. A JUMP (if D64) is decided on the cube against
                  its own clock, which is now within about half a second
                  of the platform's.
  v.2 SWINGS      Helped, later. A swing that two cubes perform together
                  (a "pass" across a shared table) would need their clocks
                  to agree to tens of milliseconds. That is the need D79
                  keeps open. FSM v0.5 (SPIN-UP, BRAKE, the turn-hop on the
                  R10 reaction wheel) is NOT done this cycle. It has now
                  been deferred four times (R12-R15) and is the oldest
                  open item toward horizontal surface swings. R16 takes it
                  first unless D41 is approved.
  v.3 LEVITATION  Neutral. A hover held over the home pad (R07 research
                  track) is a long continuous state, and its start time
                  would come from the same clock.
  PLATFORM        No contract change. R14 D77 (sent_at in contract v0.7)
                  would let the cube check the app's sync on every signal.
                  R15 makes it less urgent: the app now states a bound,
                  and D80 reports the sync age.

--------------------------------------------------------------------------------
08 // CONSUMER USE CASE 15 — THE MOUNTAIN HUT
--------------------------------------------------------------------------------

(Also appended to LOT-CUBIQ-QUANTUM-CUBE-v0.md §07. Prior entries untouched.)

  Operator profile: Usership tier, 52, warden of a high mountain hut for
  the summer season (June to September, 2,800 m, about 40 beds). The hut
  has one internet link: a geostationary satellite terminal on the roof,
  shared by the warden and the guests. There is no mobile signal. The
  warden's phone sits on the shelf above the guest book, on wifi, and
  sleeps from 22:00 until the 04:30 alarm. The cube is a v.0 on its home
  pad on the end of the long common-room table, the only table in the
  hut that is not cleared for dinner. The cohort is the wardens of four
  other huts on the same massif, who ping each other about supplies,
  helicopter days and weather.

  The warden's day is upside down from the rest of this series. It
  starts at 04:30 with breakfast for the summit parties and ends after
  the last dinner shift. The scheduled Memory question is set for 14:00,
  the one quiet hour after the day walkers leave and before the evening
  arrivals. Evening is the worst hour for the link: forty guests upload
  their photos through one satellite terminal, and the uplink queue is
  seconds long while the downlink stays clear.

  AS R14 WOULD SHIP IT, WITH THE OBVIOUS APP CODE (source L)
    Most days nothing goes wrong. On the bad evenings, with the uplink
    queued, "half the round trip" is wrong by a second or two (S4). That
    is harmless for a Memory question.
    Then a storm sits on the massif for three days. The terminal is
    stowed and there is no link at all. The phone sleeps every night,
    and on this phone's runtime the monotonic clock stops while it
    sleeps. On the second morning the warden opens LOT® at 05:10 to log
    the night (a rescue call, a sick guest). The app has no new response,
    so it uses the last one it has, from before the storm, measured
    against a monotonic clock that has lost two nights (2 × 6.5 h). It
    writes a time to the cube that is 13 hours behind. The cube now
    believes it is 16:10 the afternoon before. Nothing new can arrive
    during the storm, so nobody notices. That is luck, not design.
    On the fourth day the terminal goes back on the roof at 13:40. The
    satellite provider runs a proxy that caches some HTTP responses, and
    the first response through it is a cached one whose Date is 50
    minutes old. The obvious code uses that one sample and sets the cube
    to 12:50. Two signals arrive in the same minute:
      · a cohort ping sent at 13:38 by the next hut's warden: "the
        helicopter flies tomorrow at 07:00, add your gas order now"
        (cohort_ping, TTL 15 min). On a clock reading 12:50 it is "not
        yet". At the next sync, 15 minutes later, the clock is corrected
        to 13:55, and the ping has expired (13:53). It never plays.
      · today's Memory question, not_before 14:00. It waits for the
        cube's 14:00, which is 14:50 in the hut, when the evening
        arrivals are coming through the door and the quiet hour is gone.
        (The 15-minute re-sync would have saved it; a sync interval only
        slightly longer would not.)
    The warden learns about the helicopter from the radio that evening,
    after the order list has closed.

  AS R15 PROPOSES (D78, the ServerClock)
    At 05:10 on the second morning the app reads the clock. (wall − mono)
    has moved by two nights since the last sample, so the guard drops
    every sample (F130). There is no new response to replace them. No
    estimate, no sync. The app writes nothing, and the cube keeps its
    own RTC, which has drifted by at most about 3 seconds since the storm
    began (±20 ppm EST).
    At 13:40 on the fourth day the app's first four requests come back.
    One carries the proxy's 50-minute-old Date. The other three agree
    with each other, and the cached one agrees with none of them. The
    cube is synced to within half a second (F126).
    The helicopter ping SETTLEs on the common-room table at 13:40: one
    two-second push at the end of the long table. The warden adds the
    gas order. The Memory question NUDGEs at 14:00, in the quiet hour.

  What Use Case 15 proves that 01-14 did not:
    · "No connection" is not the dangerous case. "Old data that looks
      fresh" is. The cube's worst day comes from a sample it should
      have thrown away.
    · The right thing for the app to do, with no way to vouch for the
      time, is nothing. The cube's own clock, drifting a second or two a
      day, is better than any guess.
    · A shared link is asymmetric when a room is busy. An estimate that
      assumes symmetry is wrong exactly when the most people are present.
    · Reconnection is a dangerous moment too: the first response after
      an outage is the one most likely to be stale. One sample is never
      enough to set a clock.
    · The cube's timing must survive days without the platform. Its
      worst drift in the simulation (4.8 s) is too small for anyone at
      the table to notice.

  Consumer market: people who live and work where the network is a
  resource, not a given: mountain huts and refuges, research stations,
  boats and yachts on satellite links, remote farms and cabins, and
  seasonal workers in places without a mobile signal. More widely,
  anyone whose phone sleeps through long offline stretches (travellers
  between connections, people who keep airplane mode on at night) and
  any household whose evening link is choked by uploads. It is the
  first segment in this series defined by the network rather than by
  the room or the person.

--------------------------------------------------------------------------------
09 // MASS BUDGET — UNCHANGED (v0.9)
--------------------------------------------------------------------------------

    R15 is app-side reference code and analysis only. v.0 108.7 g
    (margin 11.3 g). v.2 116.2 g (margin 3.8 g). Firmware RAM unchanged
    at 25,984 B.

--------------------------------------------------------------------------------
10 // DECISIONS FOR S-2
--------------------------------------------------------------------------------

  D0  PROCESS: merge one CUBIQ branch (this one, R01 → R15) to master, or
      point the routine at a single long-lived branch. (Thirteenth time.)
  D41 FIRST SPEND: still open from R08. B54 joins B49-B53 as work that
      needs only phones, a dev board and the live site.
  D78 (app) Adopt src/shared/cubiq/server-clock.ts as the app's clock
      source for the cube: Date header, Marzullo, monotonic anchor, guard
      on add and read (500 ms), ≥ 2 agreeing samples, bound ≤ 1 s, no
      sync otherwise. This is how D73 is met. No server change.
  D79 (server, optional) A millisecond server-time header on API
      responses. p99 ~6× lower (F133). Not needed for any gesture on
      record; keep for a v.2 two-cube swing.
  D80 (contract/uplink, minor) The cube reports the age of its last good
      sync with every OUT_CLOCK report and in the daily health report, so
      the Calibration Loop (QI·46) can tell "quiet" from "offline".
  D81 (server) Cache-Control: no-store on the JSON API responses that
      clock samples come from (F134). It reduces stale Dates at the
      source; F126 already survives them.
  Open and compatible: R05 D14, D16-D19; R06 D20, D21, D23-D28; R07
  D29-D35; R08 D36-D40; R09 D42-D49; R10 D50-D54; R11 D55-D57, D59, D60;
  R12 D61-D65 (D64 still gates any JUMP from decide()); R13 D66-D70, D72;
  R14 D73 (met by D78 if adopted), D74-D77.

--------------------------------------------------------------------------------
11 // NEXT CYCLE (R16) PROPOSED SCOPE
--------------------------------------------------------------------------------

  · If D41 is approved: MULE-0 and MULE-1 as in R12 §10. Then B49 + B53
    on a dev board with the whole loop at k = 4, and B50-B52 + B54 with
    real phones.
  · If not:
      – FSM v0.5 FIRST: the v.2 reaction-wheel states (SPIN-UP, BRAKE)
        and the turn-hop, with the R10 yaw numbers as vectors, in C next
        to cubiq_fsm.c. Deferred four times; it is the oldest open item
        on the road to horizontal surface swings.
      – The app-side "clock" path end to end: ServerClock → BLE clock
        write → cubiq_loop sync, in one host simulation that joins this
        cycle's script to R14's loop.
      – If D64 is approved: contract v0.7-draft with badge_cosmic, D77
        sent_at and D80 sync age if S-2 bundles them.
  · Use Case 16, chosen from themes not yet used across all branches.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-CUBIQ-QUANTUM-CUBE-v0-R15
================================================================================
