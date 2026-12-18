#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R26 verification: the side gap per stride (R25 D132).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R26.md

    python3 -I scripts/cubiq-r26-stride-side.py [--quick] [--json OUT]

R25 measured the side gap only on 20 mm strides (per hop 25 mm, per 40 mm 21 mm). Its cone line predicted
16-19 mm for per-40 mm strides from 10 to 30 mm. R26 measures it.

Parts:
  0. BUILD + SAME  the R23 harness, gcc and clang -Werror. firmware/cubiq is unchanged since R25 (git diff);
                   gcc == clang on a 10 mm cell.
  1. SWEEP         leg-2 stride {10, 15, 20, 30} mm x side gap GAPS x sigma {1, 1.5, 2} x aim law {per hop,
                   per 40 mm}, 100,000 walks per cell, apron 185 (R24/R25 geometry, R25_LEG2_UM knob).
  2. MINIMUM       per stride and law: the smallest gap with <= 2 stuck per 100,000 and 0 contacts at that
                   gap and every wider one, at every sigma (R24 rule). 20 mm must reproduce R25 (25 / 21).
  3. BUDGET        why per hop has no minimum at 10 mm: a copy of the harness with MAX_FLIGHTS 120 (scratch
                   only; firmware untouched) finishes every walk that the 60-flight budget timed out.
  4. PLATFORM      node src/shared/cubiq/walk-apron.ts (adds the per-stride side-gap table).
Exits 0 only if everything passes. Deterministic.
"""
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R25_COMMIT = "3566bd4"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c", "cubiq_r23_test.c"]
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
STRIDES = [10000, 15000, 20000, 30000]
GAPS = [8, 11.08, 12, 14, 16, 17, 18, 19, 20, 21, 25]
SIGMAS = [1000, 1500, 2000]
LAWS = [0, 40000]
FAIL = []
CPU = os.cpu_count() or 4

_spec = importlib.util.spec_from_file_location("r24", os.path.join(HERE, "cubiq-r24-side-clearance.py"))
r24 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r24)
reader_env = r24.reader_env


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out):
    subprocess.run([cc, "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", FW, "-o", out]
                   + [os.path.join(FW, s) for s in SRC] + ["-lm"], check=True)
    return out


def cell(exe, stride, gap, sigma, ref, n=N):
    env = dict(os.environ, **reader_env(gap, 185)[0])
    env["R25_LEG2_UM"] = str(stride)
    if ref:
        env["R25_REF_UM"] = str(ref)
    out = subprocess.run([exe, "counter", str(n), "24", str(sigma), "0", "3"], capture_output=True, text=True,
                         env=env).stdout
    return json.loads([l for l in out.splitlines() if l.startswith("{")][0])


def stuck(r):
    return r["blocked"] + r["timeout"]


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r26-")
    print("0. BUILD + SAME")
    gcc = build("gcc", os.path.join(tmp, "r26_gcc"))
    clang = build("clang", os.path.join(tmp, "r26_clang"))
    print("   gcc + clang -Werror: OK")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R25_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.split()
    print("   firmware/cubiq changed since R25 (%s): %s" % (R25_COMMIT, ", ".join(d) or "nothing"))
    check(not d, "firmware unchanged since R25")
    a = cell(gcc, 10000, 14, 1500, 40000, n=N // 10)
    b = cell(clang, 10000, 14, 1500, 40000, n=N // 10)
    check(a == b, "gcc == clang, 10 mm stride, 14 mm gap, per 40 mm")
    print("   gcc == clang (10 mm stride, 14 mm gap, per 40 mm): %s" % ("OK" if a == b else "DIFFER"))

    print("1. SWEEP (apron 185, %d walks per cell)" % N)
    jobs = [(L, g, s, r) for L in STRIDES for g in GAPS for s in SIGMAS for r in LAWS]
    jobs.sort(key=lambda j: j[0])  # short strides (slowest) first
    with ThreadPoolExecutor(CPU) as ex:
        res = dict(zip(jobs, ex.map(lambda j: cell(gcc, *j), jobs)))
    for k, r in res.items():
        check(r["inv"] == [0, 0, 0, 0] and r["fell"] == 0, "invariants/falls %s" % (k,))
    lim = 2 * N // 100000 or 1
    mins = {}
    for L in STRIDES:
        print("   stride %d mm | stuck per %d: per hop s1.0 s1.5 s2.0 | per 40 mm s1.0 s1.5 s2.0 | contacts max hop/40" % (L // 1000, N))
        for g in GAPS:
            print("     %6.2f    |          %6d %6d %6d |           %6d %6d %6d | %4d / %4d" %
                  (g, *(stuck(res[(L, g, s, 0)]) for s in SIGMAS), *(stuck(res[(L, g, s, 40000)]) for s in SIGMAS),
                   max(res[(L, g, s, 0)]["contact"] for s in SIGMAS), max(res[(L, g, s, 40000)]["contact"] for s in SIGMAS)))
        for r in LAWS:
            r25 = res[(L, 25, 1500, r)]
            print("     at 25 mm s1.5 %-9s: pivots/walk %.2f, flights/walk %.2f, p98 arrival %.2f mm" %
                  ("per hop" if not r else "per 40 mm", r25["pivots_per_run"], r25["flights_per_run"], r25["p98_arrival_mm"]))
            for g in GAPS:
                if all(stuck(res[(L, g2, s, r)]) <= lim and res[(L, g2, s, r)]["contact"] == 0
                       for g2 in GAPS if g2 >= g for s in SIGMAS):
                    mins[(L, r)] = g
                    break
            else:
                mins[(L, r)] = None

    print("2. MINIMUM SIDE GAP (<= %d stuck, 0 contacts, there and wider, every sigma)" % lim)
    print("   stride   per hop   per 40 mm")
    for L in STRIDES:
        print("   %3d mm   %7s   %9s" % (L // 1000, mins[(L, 0)], mins[(L, 40000)]))
    if not QUICK:
        check(mins[(20000, 0)] == 25, "20 mm per hop reproduces R24 D126 (25 mm)")
        check(mins[(20000, 40000)] == 21, "20 mm per 40 mm reproduces R25 D130 (21 mm)")
    for L in STRIDES:
        check(mins[(L, 40000)] is not None and (mins[(L, 0)] is None or mins[(L, 40000)] <= mins[(L, 0)]),
              "per 40 mm never needs a wider gap than per hop at %d mm" % L)
        check(mins[(L, 40000)] is not None and mins[(L, 40000)] <= 21,
              "per 40 mm minimum at %d mm within the R25 profile (21 mm)" % L)
    out = {"n": N, "mins": {"%d/%d" % k: v for k, v in mins.items()},
           "cells": {"%d/%s/%d/%d" % k: v for k, v in res.items()}}
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as f:
            json.dump(out, f)

    print("3. BUDGET (10 mm per hop: stuck = timeouts, not stops)")
    for g in (21, 25):
        r = [res[(10000, g, s, 0)] for s in SIGMAS]
        print("   %d mm gap: blocked %s, timeout %s (of %d)" % (g, [x["blocked"] for x in r], [x["timeout"] for x in r], N))
    bdir = os.path.join(tmp, "budget120")
    os.makedirs(bdir)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            txt = open(os.path.join(FW, f)).read()
            if f == "cubiq_r23_test.c":
                check("#define MAX_FLIGHTS 60\n" in txt, "harness budget is 60 flights")
                txt = txt.replace("#define MAX_FLIGHTS 60\n", "#define MAX_FLIGHTS 120\n")
            open(os.path.join(bdir, f), "w").write(txt)
    big = os.path.join(tmp, "r26_budget120")
    subprocess.run(["gcc", "-std=c99", "-O2", "-I", bdir, "-o", big] + [os.path.join(bdir, s) for s in SRC] + ["-lm"], check=True)
    for ref in LAWS:
        r = cell(big, 10000, 25, 1500, ref, n=N // 5)
        print("   budget 120, 10 mm, 25 mm gap, s1.5, %-9s: done %d / %d, blocked %d, timeout %d, flights/walk %.2f, pivots/walk %.2f" %
              ("per hop" if not ref else "per 40 mm", r["done"], N // 5, r["blocked"], r["timeout"], r["flights_per_run"], r["pivots_per_run"]))
        check(r["done"] == N // 5 and r["contact"] == 0, "budget 120 finishes every 10 mm walk (ref %d)" % ref)
        if not ref:
            check(r["flights_per_run"] > 50 and r["pivots_per_run"] > 15, "10 mm per hop costs > 50 flights and > 15 pivots a walk")

    print("4. PLATFORM (walk-apron.ts)")
    p = subprocess.run(["node", os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts")], capture_output=True, text=True)
    print("  ", p.stdout.strip().replace("\n", "\n   "))
    check(p.returncode == 0, "walk-apron.ts self-test")

    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
