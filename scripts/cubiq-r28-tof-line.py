#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R28 verification: where the 21 mm rule breaks, and where a walk may end (R27 §13).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R28.md

    python3 -I scripts/cubiq-r28-tof-line.py [--quick] [--json OUT]

R27 measured the fixed-aim side gap at two ToF position-fix σ (2.5 and 5 mm, both EST) and refused everything
above 5 mm. R28 measures the line: side gap vs ToF σ at five points, and records where every blocked stop
happens so the platform can end walks short of fragile neighbours (Use Case 27, D136).

Parts:
  0. BUILD + SAME  firmware/cubiq unchanged since R27 (git diff); original and R27-instrumented harness, gcc
                   and clang -Werror; instrumented == original on one cell.
  1. TOF LINE      fixed aim, apron 185: ToF σ {2.5, 3.5, 5, 6, 7} mm x side gap {17, 21, 25, 29} mm x stride
                   {10, 15, 20, 30} mm x heading σ {1, 1.5, 2}°. Minimum side gap per ToF σ under the R24 rule
                   (<= 2 stuck per 100,000 and 0 contacts in every cell, at that gap and every wider one).
                   2.5 and 5 mm at 17/21 reproduce R27 cell for cell.
  2. STOP MAP      every stuck walk of part 1: where along leg 2 it stopped, its heading off the leg, the free
                   distance ahead. Checked against the walk-apron.ts fragile-cone geometry (part 3): a walk
                   ended at fragileEndMm() never reaches a pose where a blocked stop faced the neighbour.
  3. PLATFORM      node src/shared/cubiq/walk-apron.ts (R24-R28 self-test), and the fragile-cone end for the
                   R24 counter at each gap, compared with the stop map.
Exits 0 only if everything passes. Deterministic.
"""
import importlib.util
import json
import math
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R27_COMMIT = "aec277d"
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
STRIDES = [10000, 15000, 20000, 30000]
SIGMAS = [1000, 1500, 2000]
TOFS = [2.5, 3.5, 5.0, 6.0, 7.0]
GAPS = [17, 21, 25, 29]
FAIL = []
CPU = os.cpu_count() or 4
LEG_A = (600.0, 330.0)
LEG_B = (900.0, 282.5)
LEG_H = math.degrees(math.atan2(LEG_B[1] - LEG_A[1], LEG_B[0] - LEG_A[0]))
LEG_L = math.hypot(LEG_B[0] - LEG_A[0], LEG_B[1] - LEG_A[1])


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


r27 = load("r27", "cubiq-r27-tail.py")
reader_env = r27.reader_env


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def run(exe, stride, gap, sigma, tof, n=N, dump=True):
    env = dict(os.environ, **reader_env(gap, 185)[0])
    env["R27_TOF_MM"] = str(tof)
    env["R25_LEG2_UM"] = str(stride)
    env["R25_REF_UM"] = "40000"
    if dump:
        env["R27_STUCK"] = "1"
    out = subprocess.run([exe, "counter", str(n), "24", str(sigma), "0", "3"], capture_output=True, text=True,
                         env=env).stdout
    lines = [json.loads(l) for l in out.splitlines() if l.startswith("{")]
    stops, cur, fa = [], [], None
    for e in lines[:-1]:
        if e["name"] == "flight":
            cur.append(e)
        elif e["name"] == "run":
            fa = e
        elif e["name"] == "end":
            # flight records carry the pose AFTER the flight and the free distance seen BEFORE it: the decision
            # that ended the walk is the last flight's `free` at the heading the previous flight left
            h = cur[-2]["h"] if len(cur) > 1 else float("nan")
            # along-leg position of the stop and heading off the leg (+ = toward the reader)
            dx, dy = e["x"] - LEG_A[0], e["y"] - LEG_A[1]
            ux, uy = (LEG_B[0] - LEG_A[0]) / LEG_L, (LEG_B[1] - LEG_A[1]) / LEG_L
            stops.append({"act": e["act"], "contact": e["contact"], "x": e["x"], "y": e["y"],
                          "s": dx * ux + dy * uy, "off": h - LEG_H, "fa": fa["fa_end"] if fa else None, "free": cur[-1]["free"] if cur else None,
                          "flights": len(cur),
                          "leg": fa["leg"] if fa else None})
            cur, fa = [], None
    return lines[-1], stops


def stuck(r):
    return r["blocked"] + r["timeout"]


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r28-")
    print("0. BUILD + SAME")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R27_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.split()
    print("   firmware/cubiq changed since R27 (%s): %s" % (R27_COMMIT, ", ".join(d) or "nothing"))
    check(not d, "firmware unchanged since R27")
    orig = r27.build("gcc", FW, os.path.join(tmp, "r23_gcc"))
    r27.build("clang", FW, os.path.join(tmp, "r23_clang"))
    ins = r27.instrument(os.path.join(tmp, "ins"))
    check(not r27.FAIL, "R27 instrumentation applies")
    exe = r27.build("gcc", ins, os.path.join(tmp, "r28_gcc"))
    exe_c = r27.build("clang", ins, os.path.join(tmp, "r28_clang"))
    a = r27.run(orig, 30000, 21, 1000, 40000, n=N // 10)[0]
    b = run(exe, 30000, 21, 1000, 5.0, n=N // 10)[0]
    c = run(exe_c, 30000, 21, 1000, 5.0, n=N // 10, dump=False)[0]
    check(a == b == c, "instrumented (tof 5.0 explicit, gcc/clang) == original")
    print("   original + instrumented, gcc + clang -Werror; instrumented == original: %s" % ("OK" if a == b == c else "DIFFER"))

    print("1. TOF LINE (fixed aim, apron 185, %d walks per cell, %d cells)" % (N, len(TOFS) * len(GAPS) * 12))
    jobs = [(L, g, s, t) for t in TOFS for g in GAPS for L in STRIDES for s in SIGMAS]
    jobs.sort(key=lambda j: j[0])  # slow (10 mm) cells first
    with ThreadPoolExecutor(CPU) as ex:
        res = dict(zip(jobs, ex.map(lambda j: run(exe, *j), jobs)))
    for k, (r, _) in res.items():
        check(r["inv"] == [0, 0, 0, 0] and r["fell"] == 0, "invariants/falls %s" % (k,))
    lim = 2 * N // 100000 or 1
    pooled, gmin = {}, {}
    print("   stuck per %d (s1 s1.5 s2) | contacts | p98 est err s1.5 | p98 arrival s1.5 | pivots s1.5" % N)
    for t in TOFS:
        for g in GAPS:
            tot = 0
            for L in STRIDES:
                rr = [res[(L, g, s, t)][0] for s in SIGMAS]
                tot += sum(stuck(x) for x in rr)
                print("     tof %.1f gap %d %2d mm | %4d %4d %4d | %d | %5.2f | %5.2f | %4.2f" %
                      (t, g, L // 1000, *(stuck(x) for x in rr), max(x["contact"] for x in rr),
                       rr[1]["p98_est_err_mm"], rr[1]["p98_arrival_mm"], rr[1]["pivots_per_run"]))
            pooled[(t, g)] = tot
        ok = {g: all(stuck(res[(L, g, s, t)][0]) <= lim and res[(L, g, s, t)][0]["contact"] == 0
                     for L in STRIDES for s in SIGMAS) for g in GAPS}
        gmin[t] = next((g for g in GAPS if all(ok[g2] for g2 in GAPS if g2 >= g)), None)
    print("   pooled stuck per %d walks (rows ToF σ, columns gap %s):" % (12 * N, GAPS))
    for t in TOFS:
        print("     %.1f mm | " % t + " ".join("%6d" % pooled[(t, g)] for g in GAPS) + "   min gap: %s" % gmin[t])
    if not QUICK:
        r27_17 = {(5.0, 10000): (2, 3, 20), (5.0, 15000): (4, 6, 20), (5.0, 20000): (1, 8, 16), (5.0, 30000): (2, 5, 8),
                  (2.5, 10000): (0, 0, 1), (2.5, 15000): (0, 0, 1), (2.5, 20000): (0, 0, 1), (2.5, 30000): (0, 1, 0)}
        for (t, L), want in r27_17.items():
            got = tuple(stuck(res[(L, 17, s, t)][0]) for s in SIGMAS)
            check(got == want, "R27 17 mm row reproduced tof %.1f %d mm %s" % (t, L, got))
        check(pooled[(5.0, 21)] == 7 and pooled[(2.5, 21)] == 0, "R27 21 mm pooled reproduced (7 / 0)")
        check(gmin[5.0] == 21 and gmin[2.5] == 17, "R27 rows (5 → 21, 2.5 → 17) hold")
        mono = [pooled[(t, 17)] for t in TOFS]
        check(all(x <= y for x, y in zip(mono, mono[1:])), "pooled tail at 17 mm grows with ToF σ")

    print("2. STOP MAP (every stuck walk in part 1)")
    stops = [dict(st, tof=k[3], gap=k[1], stride=k[0], sig=k[2]) for k, (_, ss) in res.items() for st in ss]
    blocked = [s for s in stops if s["act"] == "stop_blocked"]
    other = [s for s in stops if s["act"] != "stop_blocked"]
    print("   stuck walks %d: blocked %d, other %d; contacts in stuck walks %d" %
          (len(stops), len(blocked), len(other), sum(s["contact"] for s in stops)))
    acts = {}
    for s in stops:
        acts[s["act"]] = acts.get(s["act"], 0) + 1
    print("   stuck walks by end act: %s" % dict(sorted(acts.items())))
    legs = {}
    for s in blocked:
        legs[s["leg"]] = legs.get(s["leg"], 0) + 1
    print("   blocked stops by walk leg index: %s" % dict(sorted(legs.items())))
    leg2 = [s for s in blocked if s["leg"] == 1]
    if leg2:
        offs = sorted(s["off"] for s in leg2)
        ss = sorted(s["s"] for s in leg2)
        print("   on leg 2: %d; along-leg s %.0f..%.0f mm (leg %.0f); heading off leg %.1f..%.1f deg; "
              "p99 |off| %.1f deg; free ahead at the decision max %d mm" %
              (len(leg2), ss[0], ss[-1], LEG_L, offs[0], offs[-1],
               sorted(abs(o) for o in offs)[int(0.99 * (len(offs) - 1))], max(s["free"] for s in leg2)))
        check(all(s["free"] < 85 + s["stride"] / 1000 for s in leg2), "every leg-2 blocked stop decided on < runway + stride")
        away = [s for s in leg2 if s["off"] <= 0]
        print("   turned away from the reader at the decision: %d of %d (earliest s %.0f mm)" %
              (len(away), len(leg2), min(s["s"] for s in away) if away else float("nan")))
        print("   max |off| at the decision: %.1f deg (fragileEndMm cone: 13.5 deg)" % max(abs(o) for o in offs))
    else:
        print("   no blocked stops on leg 2")
    check(all(s["contact"] == 0 for s in stops), "no stuck walk touched anything")
    corr = [s for s in stops if s["act"] == "stop_corridor"]
    if corr:
        by = {}
        for s in corr:
            by[(s["tof"], s["gap"])] = by.get((s["tof"], s["gap"]), 0) + 1
        print("   corridor stops: %d, flights flown before them: max %d; per (ToF σ, gap): %s" %
              (len(corr), max(s["flights"] for s in corr), dict(sorted(by.items()))))
        check(all(s["tof"] > 5 for s in corr), "corridor stops only above the 5 mm EST")

    print("3. PLATFORM (walk-apron.ts)")
    p = subprocess.run(["node", os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts")], capture_output=True, text=True)
    print("  ", p.stdout.strip().replace("\n", "\n   "))
    check(p.returncode == 0, "walk-apron.ts self-test")
    # fragile-cone end for the harness counter at each gap/stride, compared with where blocked stops happened
    q = {"gaps": GAPS, "strides": [L // 1000 for L in STRIDES],
         "readers": {g: list(reader_env(g, 185)[1:]) for g in GAPS}}
    js = ("import {fragileEndMm} from '%s';" % os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts") +
          "const q=%s;const o={};for(const g of q.gaps)for(const L of q.strides){const [x0,y0]=q.readers[g];"
          "o[g+'/'+L]=fragileEndMm({x:600,y:330},{x:900,y:282.5},{x0,y0,x1:x0+70,y1:y0+60,name:'reader'},L)}"
          "console.log(JSON.stringify(o))" % json.dumps(q))
    f = os.path.join(tmp, "q.mts")
    open(f, "w").write(js)
    pe = subprocess.run(["node", f], capture_output=True, text=True)
    check(pe.returncode == 0, "fragileEndMm query runs")
    ends = json.loads(pe.stdout) if pe.returncode == 0 else {}
    print("   fragileEndMm along leg 2 (mm from the bend), per gap x stride; earliest leg-2 blocked stop there:")
    worst_margin = None
    for g in GAPS:
        row = []
        for L in STRIDES:
            e = ends.get("%d/%d" % (g, L // 1000))
            here = [s["s"] for s in leg2 if s["gap"] == g and s["stride"] == L]
            row.append("%3d mm: end %5.1f, first stop %s" % (L // 1000, e, "%5.1f" % min(here) if here else "  -  "))
            if here and e is not None:
                m = min(here) - e
                worst_margin = m if worst_margin is None else min(worst_margin, m)
                check(e < min(here), "fragile end %d/%d before every blocked stop" % (g, L // 1000))
        print("     gap %d | " % g + " | ".join(row))
    if worst_margin is not None:
        print("   smallest margin between the fragile end and a blocked stop: %.1f mm" % worst_margin)

    out = {"n": N, "pooled": {"%s/%d" % k: v for k, v in pooled.items()}, "gmin": {str(k): v for k, v in gmin.items()},
           "ends": ends, "cells": {"/".join(str(x) for x in k): v[0] for k, v in res.items()}, "stops": stops}
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as fo:
            json.dump(out, fo)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
