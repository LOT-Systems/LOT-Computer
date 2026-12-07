#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R14 verification: clock steps (F114-F118) and the bounded pass (F119-F120).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R14.md

    python3 -I scripts/cubiq-r14-clock-pass.py [FUZZ_RUNS]      (default 2000)

Parts:
  0. build with gcc and clang, -std=c99 -Wall -Wextra -Wpedantic -Werror; scenario output identical
  1. R13 regression: scripts/cubiq-r13-loop.py passes unchanged (NAIVE + atomic pass = R13 exactly)
  2. scenarios s11 (step back 1 h), s12 (fast clock forward 10 min), s13 (bounded pass, k = 0/1/2/4)
  3. the clock-truth experiment: 4 phone-clock error profiles x 3 step policies, and server time
  4. invariant fuzz L1-L10 (random step policy and pass_k, steps of up to +/-2 h, 1 ms ticks mid-pass)
  5. F116: dedupe table cut to 2 entries, per step policy, and the R14 first draft (window at wall)
  6. F119/F120: worst decisions in one tick and longest pass, per pass_k; RAM
  7. ASan + UBSan: scenarios + fuzz + truth
Exits 0 only if everything passes.
"""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c", "cubiq_r14_test.c"]  # R17: the loop links the wheel region
FAIL = []


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, extra=()):
    exe = os.path.join(out, name)
    subprocess.run([cc, "-std=c99", "-O1" if any("sanitize" in e for e in extra) else "-O2", "-Wall", "-Wextra",
                    "-Wpedantic", "-Werror", "-I", FW, *extra, "-o", exe] + [os.path.join(FW, s) for s in SRC],
                   check=True)
    return exe


def run(exe, *args):
    return subprocess.run([exe, *map(str, args)], capture_output=True, text=True)


def perf(r):
    return [(o[0], o[2], o[3]) for o in r["out"] if o[1] == "performed"]


def kinds(r, k):
    return [o for o in r["out"] if o[1] == k]


def main():
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
    with tempfile.TemporaryDirectory() as out:
        print("0. BUILD")
        g = build("gcc", out, "r14_gcc")
        c = build("clang", out, "r14_clang")
        sg, sc = run(g, "scen"), run(c, "scen")
        check(sg.returncode == 0 and sg.stdout == sc.stdout, "gcc and clang scenario output identical")
        print("   gcc + clang -Werror clean; scenario output identical:", sg.stdout == sc.stdout)

        print("1. R13 REGRESSION (NAIVE + atomic pass must be R13 exactly)")
        r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r13-loop.py"), "300"],
                           capture_output=True, text=True)
        check(r.returncode == 0 and "RESULT: PASS" in r.stdout, "scripts/cubiq-r13-loop.py 300 passes")
        line = [l for l in r.stdout.splitlines() if "runs x 48 h" in l]
        print("   cubiq-r13-loop.py 300:", "PASS" if r.returncode == 0 else "FAIL", "|", line[0].strip() if line else "")

        print("2. SCENARIOS")
        S = {(x["name"], x["policy"]): x for x in map(json.loads, sg.stdout.splitlines())}
        for x in S.values():
            check(x["faults"] == 0 and x["illegal"] == 0 and x["out_dropped"] == 0, f"{x['name']}/{x['policy']} clean")
        n, s, cf = (S[("s11_step_back_1h", p)] for p in ("naive", "shift", "confirm"))
        check(perf(n)[1] == (3600000, "sig_common", "hop"), "s11 naive: the queued badge HOPs 1 h late (R13 F111)")
        check(perf(s)[1] == (5200, "sig_common", "hop"), "s11 shift: the queued badge HOPs on time")
        check(perf(cf)[1] == (5200, "sig_common", "hop"), "s11 confirm: the queued badge HOPs on time")
        for p, x in (("naive", n), ("shift", s), ("confirm", cf)):
            check(perf(x)[-1] == (4500000, "sig_after", "nudge"),
                  f"s11 {p}: a NEW signal stamped after the step still waits 1 h (no step policy helps)")
        check([o[4] for o in kinds(cf, "clock")] == ["step_held", "step_confirmed"], "s11 confirm: held, then confirmed")
        for p, x in (("naive", n), ("shift", s), ("confirm", cf)):
            print(f"   s11 {p:8s}", "  ".join(f"{t/1000:.1f}s {i[4:]} {gg}" for t, i, gg in perf(x)),
                  " coalesced " + ",".join(o[2][4:] for o in kinds(x, "coalesced")) if kinds(x, "coalesced") else "")
        n, s, cf = (S[("s12_fast_clock_forward_10min", p)] for p in ("naive", "shift", "confirm"))
        for p, x in (("naive", n), ("shift", s)):
            check([o[2] for o in kinds(x, "expired")] == ["sig_ping"] and kinds(x, "expired")[0][0] == 360000,
                  f"s12 {p}: the 15-min ping expires at 6 min (true time)")
            check(perf(x)[-1] == (600000, "sig_memory", "nudge"), f"s12 {p}: the memory question NUDGEs 10 min early")
        check(perf(cf) == [(360001, "sig_ping", "settle"), (1200000, "sig_memory", "nudge")],
              "s12 confirm: the ping SETTLEs when the dishwasher stops; the memory question NUDGEs on time")
        for p, x in (("naive", n), ("shift", s), ("confirm", cf)):
            print(f"   s12 {p:8s} performed", [(t / 1000, i[4:], gg) for t, i, gg in perf(x)],
                  "expired", [(o[0] / 1000, o[2][4:]) for o in kinds(x, "expired")])
        LAG = {}
        for nm in ("s13a_burst", "s13b_overflow"):
            base = S[(nm, "k0")]
            for k in (1, 2, 4):
                x = S[(nm, f"k{k}")]
                check(perf(x) == perf(base), f"{nm} k={k}: same gestures at the same times as the atomic pass")
                ra = [o for o in base["out"] if o[1] != "performed"]
                rb = [o for o in x["out"] if o[1] != "performed"]
                lag = max((ob[0] - oa[0] for oa, ob in zip(ra, rb)), default=0)
                check([o[1:4] for o in ra] == [o[1:4] for o in rb] and 0 <= lag <= -(-16 // k),
                      f"{nm} k={k}: same reports in the same order, none more than ceil(16/k) ms later (lag {lag} ms)")
                LAG[(nm, k)] = lag
                check(x["max_tick_decides"] <= k, f"{nm} k={k}: <= k decisions per tick")
            print(f"   {nm}: k=1,2,4 same gestures at the same ms; report lag (ms)", [LAG[(nm, k)] for k in (1, 2, 4)],
                  "; max decisions/tick", [S[(nm, f'k{k}')]["max_tick_decides"] for k in (0, 1, 2, 4)],
                  "longest pass (ms)", [S[(nm, f'k{k}')]["max_pass_span_us"] / 1000 for k in (0, 1, 2, 4)])

        print("3. CLOCK-TRUTH EXPERIMENT (phone clock vs server time; 200 x 6 h per row)")
        T = [json.loads(l) for l in run(g, "truth", 1, 200).stdout.splitlines()]
        print(f"   {'profile':24s}{'step':9s}{'ref':>6s}{'perf':>6s}{'early':>7s}{'late':>6s}{'lost':>6s}{'shift>5s':>9s}"
              f"{'worst late':>11s}{'worst early':>12s}")
        for t in T:
            print(f"   {t['profile']:24s}{t['step']:9s}{t['ref_performed']:6d}{t['performed']:6d}{t['early']:7d}{t['late']:6d}"
                  f"{t['lost']:6d}{t['shifted']:9d}{t['worst_late_s']:10d}s{t['worst_early_s']:11d}s")
        srv = [t for t in T if t["profile"] == "SRV_server_time"][0]
        check(srv["early"] == srv["late"] == srv["lost"] == srv["shifted"] == 0, "server time: no early, late, lost or shifted")
        for prof in ("E1_correction_back", "E2_error_back", "E3_error_forward", "E4_correction_forward"):
            rows = [t for t in T if t["profile"] == prof]
            bad = [t["early"] + t["late"] + t["lost"] for t in rows]
            check(min(bad) > 0, f"{prof}: every step policy still has errors (the step policy is not the fix)")
            spread = (max(bad) - min(bad)) / max(1, max(bad))
            print(f"   {prof}: errors per policy {dict(zip([t['step'] for t in rows], bad))} spread {spread:.0%}")

        print("4. INVARIANT FUZZ L1-L10")
        r = run(g, "fuzz", 1, runs)
        f = json.loads(r.stdout)
        check(r.returncode == 0 and f["failed"] == 0, f"fuzz: {r.stderr.strip()}")
        print(f"   {runs} runs x 48 h: {f['signals']:,} signals, {f['performed']:,} performed, {f['decides']:,} decisions, "
              f"{f['syncs']:,} syncs ({f['shifted_steps']:,} shifted steps), {f['failed']} invariant failures")

        print("5. F116 — dedupe table of 2 entries")
        s2 = build("gcc", out, "r14_seen2", ("-DCUBIQ_SEEN_N=2",))
        w2 = build("gcc", out, "r14_seen2_wall", ("-DCUBIQ_SEEN_N=2", "-DCUBIQ_R14_WINDOW_AT_WALL"))
        for st, nm in enumerate(("NAIVE", "SHIFT", "CONFIRM")):
            f = json.loads(run(s2, "fuzz", 1, 1000, st).stdout)
            check(f["twice"] == 0 and f["failed"] == 0, f"seen=2 {nm}: never twice")
            print(f"   {nm:8s} window at now   : {f['twice']} / 1,000 runs perform a signal twice")
        f = json.loads(run(w2, "fuzz", 1, 1000, 1).stdout)
        check(f["twice"] > 0, "seen=2 SHIFT with the window at the cube clock (first draft) does perform twice")
        print(f"   SHIFT    window at wall  : {f['twice']} / 1,000 runs perform a signal twice   <- R14 first draft")

        print("6. BOUNDED PASS — 16 deferred signals, a forced pass every 100 ms for 10 s")
        for l in run(g, "bench").stdout.splitlines():
            b = json.loads(l)
            check(b["k"] == 0 or b["max_tick_decides"] <= b["k"], f"bench k={b['k']}")
            print(f"   k={b['k']}: at most {b['max_tick_decides']:2d} decisions in a tick, longest pass "
                  f"{b['max_pass_span_us'] / 1000:.0f} ms")
        print(f"   RAM: one cubiq_loop = {b['bytes_loop']:,} bytes (R13: 25,264)")

        print("7. ASan + UBSan")
        a = build("gcc", out, "r14_san", ("-fsanitize=address,undefined", "-fno-omit-frame-pointer",
                                          "-fno-sanitize-recover=all"))
        ok = run(a, "scen").returncode == 0 and run(a, "fuzz", 7, 200).returncode == 0 and run(a, "truth", 3, 5).returncode == 0
        check(ok, "sanitizers")
        print("   scenarios + 200 fuzz runs + 5 truth runs:", "0 reports" if ok else "REPORTS")

    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
