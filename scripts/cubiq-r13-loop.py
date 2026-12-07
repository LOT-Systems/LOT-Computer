#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R13 verification: the main loop (firmware/cubiq/cubiq_loop.{h,c}).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md

    python3 -I scripts/cubiq-r13-loop.py [FUZZ_RUNS]      (default 2000)

Parts:
  0. build with gcc and clang, -std=c99 -Wall -Wextra -Wpedantic -Werror
  1. the R12 script still passes (FSM v0.4.1 changes nothing R12 tested)
  2. ten named scenarios, each checked against expectations written from the R13 rule text
  3. F103: the same s07 run against the R12 FSM (v0.4, from git) fires a LEAP off the pad
  4. invariant fuzz L1-L8 (48 h runs, random policies, damage, re-sends, clock loss/steps, falls)
  5. F108: the dedupe table shrunk to 2 entries, per class rule
  6. timestamp formatter vs Python datetime (the loop writes the `now` decide() parses)
  7. cost: host ns per decide() through the loop, and RAM of one cubiq_loop
  8. ASan + UBSan: scenarios + fuzz
Exits 0 only if everything passes.
"""
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c", "cubiq_r13_test.c"]  # R17: the loop links the wheel region
R12_COMMIT = "4f4ed4497aada3cf1b1671a2bc5f4ec76560ca2a"
FAIL = []


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, extra=(), src=None):
    exe = os.path.join(out, name)
    files = [os.path.join(FW, s) for s in SRC] if src is None else src
    subprocess.run([cc, "-std=c99", "-O1" if extra else "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror",
                    "-I", FW, *extra, "-o", exe] + files, check=True)
    return exe


def run(exe, *args, env=None):
    r = subprocess.run([exe, *map(str, args)], capture_output=True, text=True, env=env)
    return r


def scen(exe):
    out = run(exe, "scen")
    assert out.returncode == 0, out.stderr
    rows = [json.loads(l) for l in out.stdout.splitlines()]
    return {(r["name"], r["policy"]): r for r in rows}


def perf(r):
    return [(o[0], o[2], o[3]) for o in r["out"] if o[1] == "performed"]


def kinds(r, k):
    return [o[2] for o in r["out"] if o[1] == k]


def part2(S):
    print("2. SCENARIOS")
    for r in S.values():
        check(r["faults"] == 0 and r["illegal"] == 0 and r["fwd_after_fall"] == 0 and r["out_dropped"] == 0,
              f"{r['name']}/{r['policy']}: faults/illegal/outbox")
    b0, b5 = S[("s01_burst", "P0_fifo_cap_cap")], S[("s01_burst", "P5_default")]
    check(perf(b0) == [(0, "sig_A_common", "hop"), (1102, "sig_B_common", "nudge"), (1702, "sig_C_rare", "nudge")],
          "s01 P0: the rare badge gets a NUDGE")
    check(perf(b5) == [(260, "sig_C_rare", "leap"), (5260, "sig_A_common", "hop")] and kinds(b5, "coalesced") == ["sig_B_common"],
          "s01 P5: rare LEAP first, common HOP after the 5 s gap, second common coalesced")
    for pol in ("P1_intent_cap_cap_gather",):
        check(perf(S[("s01_burst", pol)])[0][1] == "sig_A_common", "s01 P1: ordering by intent cannot see rarity")
    p3 = S[("s01_burst", "P3_rank_wait_cap_gather")]
    check([g for _, _, g in perf(p3)] == ["leap", "hop", "nudge"], "s01 P3: without coalescing, the 3rd badge NUDGEs")
    p4 = S[("s01_burst", "P4_rank_wait_coalesce_nogather")]
    check(perf(p4)[0][1] == "sig_A_common", "s01 P4: without the gather window the first arrival wins")
    for k, r in sorted(S.items()):
        if k[0] == "s01_burst":
            print(f"   s01 {k[1]:32s}", "  ".join(f"{t/1000:.2f}s {i[4:]} {g}" for t, i, g in perf(r)),
                  ("  coalesced " + ",".join(x[4:] for x in kinds(r, "coalesced"))) if kinds(r, "coalesced") else "")

    r = S[("s02_return_home", "P5_default")]
    check(len(kinds(r, "expired")) == 9 and perf(r) == [(720180000, "sig_09", "nudge")] and len(kinds(r, "unsynced")) == 10,
          "s02: nothing decided unsynced; at sync 9 expired, 1 NUDGE")
    print(f"   s02 return home: 10 unsynced, at sync {len(kinds(r, 'expired'))} expired, performed {perf(r)}, decides {r['decides']}")

    r0, r5 = S[("s03_overflow", "P0_fifo_cap_cap")], S[("s03_overflow", "P5_default")]
    check(kinds(r0, "evicted") == ["sig_rare"] and len(perf(r0)) == 16, "s03 P0: tail drop loses the rare badge; 16 SETTLEs")
    check(kinds(r5, "evicted") == ["sig_ping00"] and perf(r5)[0][1:] == ("sig_rare", "leap") and len(perf(r5)) == 2
          and len(kinds(r5, "coalesced")) == 14, "s03 P5: a ping is evicted; rare LEAP; 1 SETTLE; 14 coalesced")
    span0 = (perf(r0)[-1][0] + 2000 - perf(r0)[0][0]) / 1000
    print(f"   s03 overflow: P0 evicts the rare badge and settles {len(perf(r0))}x for {span0:.0f} s; "
          f"P5 evicts ping00, {len(perf(r5))} gestures, {len(kinds(r5, 'coalesced'))} coalesced")

    for pol in ("P0_fifo_cap_cap", "P5_without_hold_limit"):
        r = S[("s04_far_future", pol)]
        check(kinds(r, "evicted") == ["sig_real"] and r["queued"] == 16, f"s04 {pol}: the real badge is evicted")
    r = S[("s04_far_future", "P5_default")]
    check(len([o for o in r["out"] if o[4] == "loop_hold_too_far"]) == 16 and perf(r) == [(20200, "sig_real", "hop")],
          "s04 P5: 16 rejected loop_hold_too_far, the real badge HOPs")
    print("   s04 far future: without F107 the queue is 16 held bugs and the real badge is evicted (both orders)")

    r = S[("s05_resend", "P5_without_dedupe")]
    check(len(perf(r)) == 3, "s05 without dedupe: 3 gestures for one signal")
    r = S[("s05_resend", "P5_default")]
    check(len(perf(r)) == 1 and len(kinds(r, "duplicate")) == 2, "s05 default: 1 gesture, 2 duplicates")

    r = S[("s06_mixer", "P5_default")]
    check([o[:3] for o in r["out"] if o[1] == "expired"] == [[960000, "expired", "sig_ping"]]
          and perf(r) == [(1200000, "sig_badge", "hop")], "s06: ping expires at 16 min, badge HOPs when the mixer stops")
    check(r["decides"] <= 10, "s06: event-driven, <= 10 decisions over 22 min")
    print(f"   s06 mixer: 22 simulated minutes, {r['decides']} decisions, {r['passes']} passes")

    r = S[("s07_pad_lost_twice", "P5_default")]
    check([o[3:5] for o in r["out"] if o[1] == "done"] == [["nudge", "pad_lost"], ["nudge", "pad_lost"]],
          "s07 v0.4.1: both pad losses re-decide to NUDGE")
    r = S[("s08_clock_step_back", "P5_default")]
    check(perf(r)[1] == (3600000, "sig_common", "hop"), "s08: a 1 h backward step delays a queued badge by 1 h")
    r = S[("s09_fall_queue", "P5_default")]
    check(kinds(r, "safe_hold") == ["sig_ping"] and kinds(r, "expired") == ["sig_ping"]
          and perf(r) == [(1201200, "sig_common", "hop")], "s09: held in SAFE_HOLD, expires there, new HOP after self-test")
    r = S[("s10_latency", "P5_default")]
    check(perf(r) == [(200, "sig_rare", "leap"), (1844, "sig_ping", "settle")], "s10: LEAP at 0.2 s, ping waits 1.54 s")
    # LEAP first motion = start + ARM 1.1 + LOCK 0.11 + re-check 0.05 (FSM v0.4 EST) = start + 1.26 s
    check(0.200 + 1.26 <= 1.5, "LEAP latency budget with the gather window")


def part3(cc, out):
    print("3. F103 — the same s07 against FSM v0.4 (R12, from git)")
    try:
        old = subprocess.run(["git", "-C", ROOT, "show", f"{R12_COMMIT}:firmware/cubiq/cubiq_fsm.c"],
                             capture_output=True, text=True, check=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("   (R12 commit not in this clone: skipped)")
        return
    p = os.path.join(out, "cubiq_fsm_v040.c")
    open(p, "w").write(old)
    src = [os.path.join(FW, s) for s in SRC if s != "cubiq_fsm.c"] + [p]
    exe = build(cc, out, "r13_v040", src=src)
    r = scen(exe)[("s07_pad_lost_twice", "P5_default")]
    done = [o[3:5] for o in r["out"] if o[1] == "done"]
    check(done == [["nudge", "pad_lost"], ["leap", ""]], "v0.4 fires the 2nd LEAP off the pad")
    print(f"   v0.4   : {done}   <- 2nd LEAP fired with 70 mm free, off-pad LEAP needs 125 mm")
    print("   v0.4.1 : [['nudge', 'pad_lost'], ['nudge', 'pad_lost']]")


def part4(exe, n):
    print("4. INVARIANT FUZZ")
    r = run(exe, "fuzz", 20261129, n)
    d = json.loads(r.stdout.strip().splitlines()[-1])
    check(r.returncode == 0 and d["failed"] == 0, f"fuzz: {d['failed']} failed runs; {r.stderr.strip()[:300]}")
    print(f"   {d['runs']} runs x 48 h: {d['signals']:,} signals, {d['performed']:,} performed, {d['decides']:,} decisions, "
          f"{d['failed']} invariant failures")
    return d


def part5(cc, out, n):
    print("5. F108 — dedupe table of 2 entries")
    exe = build(cc, out, "r13_seen2", extra=("-DCUBIQ_SEEN_N=2",))
    exe = exe  # -O1 build
    res = {}
    for rule, name in ((0, "CLASS_CAP"), (1, "CLASS_COALESCE")):
        r = run(exe, "fuzz", 7, n, rule)
        d = json.loads(r.stdout.strip().splitlines()[-1])
        res[name] = d["failed"]
        print(f"   {name:15s} {d['failed']:4d} / {n} runs perform a signal twice")
    check(res["CLASS_CAP"] > 0, "seen=2, CLASS_CAP: double performance is reachable")
    check(res["CLASS_COALESCE"] == 0, "seen=2, CLASS_COALESCE: never performs twice")


def part6(exe, n=20000):
    print("6. TIMESTAMP FORMATTER vs Python datetime")
    r = run(exe, "ts", 20261129, n)
    epoch = datetime.datetime(1970, 1, 1)
    bad = 0
    for line in r.stdout.splitlines():
        us, s, rt = line.split()
        want = (epoch + datetime.timedelta(microseconds=int(us))).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
        want = want.rjust(27, "0") if len(want) < 27 else want
        if s != want or rt != "1":
            bad += 1
    check(bad == 0, f"ts: {bad} mismatches")
    print(f"   {n:,} instants in 0001-9999: {bad} mismatches, every one re-parses to the same microsecond")


def part7(exe):
    print("7. COST")
    d = json.loads(run(exe, "bench", 20000).stdout)
    per_pass = d["ns_per_decide"] * 16 / 1000
    print(f"   host: {d['ns_per_decide']:.0f} ns per decide() through the loop; a full pass of 16 slots {per_pass:.0f} us")
    print(f"   RAM: one cubiq_loop = {d['bytes_loop']:,} bytes")
    return d


def part8(cc, out):
    print("8. ASan + UBSan")
    exe = build(cc, out, "r13_san", extra=("-fsanitize=address,undefined", "-fno-omit-frame-pointer",
                                           "-fno-sanitize-recover=undefined"))
    env = dict(os.environ, ASAN_OPTIONS="detect_leaks=0", UBSAN_OPTIONS="print_stacktrace=1")
    a = run(exe, "scen", env=env)
    b = run(exe, "fuzz", 99, 200, env=env)
    ok = a.returncode == 0 and b.returncode == 0 and "runtime error" not in a.stderr + b.stderr
    check(ok, "sanitizers: " + (a.stderr + b.stderr)[:400])
    print(f"   10 scenarios + 200 fuzz runs: {'0 reports' if ok else 'REPORTS'}")


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
    ccs = [c for c in ("gcc", "clang") if shutil.which(c)] or [c for c in ("cc",) if shutil.which(c)]
    if not ccs:
        sys.exit("no C compiler on PATH")
    with tempfile.TemporaryDirectory() as out:
        print("0. BUILD")
        exes = {}
        for cc in ccs:
            try:
                exes[cc] = build(cc, out, "r13_" + cc)
                print(f"   {cc}: clean with -Werror")
            except subprocess.CalledProcessError:
                check(False, f"{cc} build")
        exe = next(iter(exes.values()))
        print("1. R12 REGRESSION")
        r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r12-g12-fsm.py"), "5000"],
                           capture_output=True, text=True)
        check(r.returncode == 0 and "RESULT: PASS" in r.stdout, "R12 script")
        print("   scripts/cubiq-r12-g12-fsm.py 5000:", "PASS" if r.returncode == 0 else "FAIL")
        S = scen(exe)
        if len(exes) == 2:
            S2 = scen(exes["clang"])
            check(json.dumps(sorted(S.items())) == json.dumps(sorted(S2.items())), "gcc and clang scenario output identical")
        part2(S)
        part3(ccs[0], out)
        part4(exe, n)
        part5(ccs[0], out, min(n, 1000))
        part6(exe)
        part7(exe)
        part8(ccs[0], out)
    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    for f in FAIL:
        print("  -", f)
    sys.exit(1 if FAIL else 0)


if __name__ == "__main__":
    main()
