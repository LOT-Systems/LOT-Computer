#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R27 verification: the walk tail that no side gap removes (R26 §02 / §12).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R27.md

    python3 -I scripts/cubiq-r27-tail.py [--quick] [--json OUT]

R26 left a flat floor of 1-2 stuck walks at 30 mm strides, sigma 1 deg, fixed aim, from 17 to 21 mm side gap.
R27 traces those walks, names the cause, and measures the two knobs that act on it.

Parts:
  0. BUILD + SAME  firmware/cubiq unchanged since R26 (git diff); the R23 harness and an instrumented copy
                   (scratch only: dumps the flights of stuck walks, adds an aim-clip knob) both build with gcc
                   and clang -Werror; the copy gives the same counters as the original on two cells.
  1. TRACE         30 mm, sigma 1, fixed aim, gaps 17..21: every stuck walk, last flights, heading and position
                   estimate against truth, free distance ahead at the stop.
  2. APRON         fixed aim, side gap 21, apron {185, 200, 215, 230} x stride {10, 15, 20, 30} x sigma {1, 1.5, 2};
                   per hop (side 25) at the strides D133 allows (20, 30). D123 under both laws.
  3. CLIP          fixed aim, apron 185, side 21, aim clip {9900, 7000, 5000} mdeg, every stride and sigma.
  4. TOF           fixed aim, apron 185: the ToF position-fix noise (harness SIG_TOF_MM, EST 5 mm) at 5 and 2.5 mm,
                   side gaps 17 and 21, every stride and sigma. Is the floor the position estimate?
  5. PLATFORM      node src/shared/cubiq/walk-apron.ts.
Exits 0 only if everything passes. Deterministic.
"""
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R26_COMMIT = "262cc41"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c", "cubiq_r23_test.c"]
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
STRIDES = [10000, 15000, 20000, 30000]
SIGMAS = [1000, 1500, 2000]
APRONS = [185, 200, 215, 230]
CLIPS = [9900, 7000, 5000]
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


def instrument(dst):
    """Copy firmware/cubiq to dst and instrument the harness only (firmware sources untouched)."""
    os.makedirs(dst)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            shutil.copy(os.path.join(FW, f), dst)
    p = os.path.join(dst, "cubiq_r23_test.c")
    t = open(p).read()
    edits = [
        ("static cubiq_loop L;",
         "static cubiq_loop L;\nstatic char tb[1 << 16];\nstatic size_t tbn;\nstatic int stuck_dump;"),
        ('            if (trace)\n                printf("{\\"name\\":\\"flight\\"',
         '            if (trace || stuck_dump)\n                tbn += (size_t)snprintf(tb + tbn, sizeof tb - tbn, "{\\"name\\":\\"flight\\"'),
        ('\\"book\\":%d}\\n",', '\\"book\\":%d,\\"hest\\":%d}\\n",'),
        ("w.est.y_um / 1000.0, book_on);",
         "w.est.y_um / 1000.0, book_on, launch);\n            if (tbn > sizeof tb - 1024) tbn = sizeof tb - 1024;"),
        ("        cubiq_walk_act end = WALK_STOP_CONFIG;\n        for (;;) {",
         "        cubiq_walk_act end = WALK_STOP_CONFIG;\n        tbn = 0;\n        tb[0] = 0;\n        for (;;) {"),
        ('        if (trace)\n            printf("{\\"name\\":\\"end\\"',
         '        if (trace || (stuck_dump && end != WALK_DONE)) {\n'
         '            fputs(tb, stdout);\n'
         '            printf("{\\"name\\":\\"run\\",\\"run\\":%ld,\\"fa_end\\":%d,\\"leg\\":%d}\\n", run, free_ahead(x, y, h), w.leg);\n'
         '        }\n'
         '        if (trace || (stuck_dump && end != WALK_DONE))\n            printf("{\\"name\\":\\"end\\"'),
        ('    if (getenv("R25_LEG2_UM")) {',
         '    if (getenv("R27_CLIP_MDEG")) c.trav.clip_mdeg = atoi(getenv("R27_CLIP_MDEG"));\n    if (getenv("R25_LEG2_UM")) {'),
        ("int main(int argc, char **argv) {", 'int main(int argc, char **argv) {\n    stuck_dump = getenv("R27_STUCK") != NULL;\n'
         '    if (getenv("R27_TOF_MM")) sig_tof_mm = atof(getenv("R27_TOF_MM"));'),
        ("#define SIG_TOF_MM 5.0\n", "static double sig_tof_mm = 5.0;\n#define SIG_TOF_MM sig_tof_mm\n"),
    ]
    for a, b in edits:
        check(t.count(a) == 1, "instrument edit applies once: %s" % a[:40])
        t = t.replace(a, b, 1)
    open(p, "w").write(t)
    return dst


def build(cc, src, out):
    subprocess.run([cc, "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src, "-o", out]
                   + [os.path.join(src, s) for s in SRC] + ["-lm"], check=True)
    return out


def run(exe, stride, gap, sigma, ref, apron=185, clip=None, n=N, dump=False, tof=None):
    env = dict(os.environ, **reader_env(gap, apron)[0])
    if tof is not None:
        env["R27_TOF_MM"] = str(tof)
    env["R25_LEG2_UM"] = str(stride)
    if ref:
        env["R25_REF_UM"] = str(ref)
    if clip is not None:
        env["R27_CLIP_MDEG"] = str(clip)
    if dump:
        env["R27_STUCK"] = "1"
    out = subprocess.run([exe, "counter", str(n), "24", str(sigma), "0", "3"], capture_output=True, text=True,
                         env=env).stdout
    lines = [json.loads(l) for l in out.splitlines() if l.startswith("{")]
    return lines[-1], lines[:-1]


def stuck(r):
    return r["blocked"] + r["timeout"]


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r27-")
    print("0. BUILD + SAME")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R26_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.split()
    print("   firmware/cubiq changed since R26 (%s): %s" % (R26_COMMIT, ", ".join(d) or "nothing"))
    check(not d, "firmware unchanged since R26")
    orig = build("gcc", FW, os.path.join(tmp, "r23_gcc"))
    build("clang", FW, os.path.join(tmp, "r23_clang"))
    ins = instrument(os.path.join(tmp, "ins"))
    exe = build("gcc", ins, os.path.join(tmp, "r27_gcc"))
    exe_c = build("clang", ins, os.path.join(tmp, "r27_clang"))
    print("   original + instrumented harness, gcc + clang -Werror: OK")
    for cellargs in ((30000, 21, 1000, 40000), (20000, 25, 1500, 0)):
        a = run(orig, *cellargs, n=N // 10)[0]
        b = run(exe, *cellargs, n=N // 10, dump=True)[0]
        c = run(exe_c, *cellargs, n=N // 10, clip=9900)[0]
        check(a == b == c, "instrumented == original %s" % (cellargs,))
        print("   instrumented == original, gcc and clang, clip 9900 explicit %s: %s" % (cellargs, "OK" if a == b == c else "DIFFER"))

    print("1. TRACE (30 mm, sigma 1, fixed aim, apron 185)")
    trace = {}
    for g in (17, 18, 19, 20, 21):
        r, ev = run(exe, 30000, g, 1000, 40000, dump=True)
        walks, cur = [], []
        for e in ev:
            if e["name"] == "flight":
                cur.append(e)
            elif e["name"] == "run":
                walks.append({"run": e["run"], "fa_end": e["fa_end"], "leg": e["leg"], "flights": cur})
            elif e["name"] == "end":
                walks[-1]["end"] = e
                cur = []
        trace[g] = walks
        print("   gap %d mm: stuck %d (blocked %d, timeout %d)" % (g, stuck(r), r["blocked"], r["timeout"]))
        for w in walks:
            last, prev = w["flights"][-1], w["flights"][-2]
            leg_h = -9.0  # atan2(-47.5, 300)
            # the turn that put the cube off the leg, its estimate error, and what it faced at the stop
            print("     walk %d: %s after %d flights at (%.1f, %.1f); free ahead %d mm; heading %.2f deg (leg %.1f);"
                  % (w["run"], w["end"]["act"], len(w["flights"]), w["end"]["x"], w["end"]["y"], w["fa_end"],
                     last["h"], leg_h))
            print("       flight %d: turn %+.2f deg from heading est %.2f (true %.2f); est y %.1f vs true %.1f"
                  % (prev["k"], prev["turn_made"] / 1000, prev["hest"] / 1000,
                     w["flights"][-3]["h"], prev["est_y"], prev["y"]))
            print("       flight %d: asked %s %d um, turn %+.2f; free %d -> flew %s, turn made %+.2f"
                  % (last["k"], last["cmd"], last["stride"], last["turn"] / 1000, last["free"],
                     {2: "NUDGE", 3: "HOP", 4: "LEAP"}.get(last["flew"], last["flew"]), last["turn_made"] / 1000))
            check(w["end"]["act"] == "stop_blocked" and w["end"]["contact"] == 0, "tail walk is a blocked stop, no contact")
            check(w["fa_end"] < 115, "tail walk stops facing < HOP runway + stride")
    if not QUICK:
        runs = {g: sorted(w["run"] for w in trace[g]) for g in trace}
        print("   stuck walks per gap: %s" % runs)
        check(all(len(trace[g]) >= 1 for g in trace), "the tail exists at every gap 17..21 (R26)")

    print("2. APRON (fixed aim side 21; per hop side 25 at 20/30 mm)")
    jobs = [(L, 21, s, 40000, a, None) for a in APRONS for L in STRIDES for s in SIGMAS]
    jobs += [(L, 25, s, 0, a, None) for a in APRONS for L in (20000, 30000) for s in SIGMAS]
    print("3. CLIP (fixed aim, apron 185, side 21) — queued with part 2")
    jobs += [(L, 21, s, 40000, 185, c) for c in CLIPS[1:] for L in STRIDES for s in SIGMAS]
    jobs.sort(key=lambda j: j[0])
    with ThreadPoolExecutor(CPU) as ex:
        res = dict(zip(jobs, ex.map(lambda j: run(exe, *j)[0], jobs)))
    for k, r in res.items():
        check(r["inv"] == [0, 0, 0, 0] and r["fell"] == 0, "invariants/falls %s" % (k,))
    lim = 2 * N // 100000 or 1
    print("   APRON stuck per %d (s1 s1.5 s2), contacts max, flights/walk s1.5" % N)
    for law, side, strides in ((40000, 21, STRIDES), (0, 25, (20000, 30000))):
        print("   %s, side %d mm" % ("fixed aim" if law else "per hop", side))
        for L in strides:
            row = []
            for a in APRONS:
                rr = [res[(L, side, s, law, a, None)] for s in SIGMAS]
                row.append("%3d %3d %3d c%d" % (*(stuck(x) for x in rr), max(x["contact"] for x in rr)))
            print("     %2d mm | " % (L // 1000) + " | ".join("a%d: %s" % (a, x) for a, x in zip(APRONS, row)))
    amin = {}
    for law, side, strides in ((40000, 21, STRIDES), (0, 25, (20000, 30000))):
        for L in strides:
            amin[(L, law)] = next((a for a in APRONS if all(
                stuck(res[(L, side, s, law, a2, None)]) <= lim and res[(L, side, s, law, a2, None)]["contact"] == 0
                for a2 in APRONS if a2 >= a for s in SIGMAS)), None)
    print("   minimum apron (<= %d stuck, 0 contacts, there and longer, every sigma):" % lim)
    for (L, law), a in sorted(amin.items()):
        print("     %2d mm %-9s: %s" % (L // 1000, "fixed aim" if law else "per hop", a))
    print("   CLIP (fixed aim, apron 185, side 21): stuck s1 s1.5 s2 | contacts | p98 arrival s1.5 | flights s1.5 | pivots s1.5")
    for L in STRIDES:
        for c in CLIPS:
            key = lambda s: (L, 21, s, 40000, 185, None if c == 9900 else c)
            rr = [res[key(s)] for s in SIGMAS]
            m = rr[1]
            print("     %2d mm clip %5d | %4d %4d %4d | %d | %5.2f mm | %5.2f | %4.2f" %
                  (L // 1000, c, *(stuck(x) for x in rr), max(x["contact"] for x in rr), m["p98_arrival_mm"],
                   m["flights_per_run"], m["pivots_per_run"]))
    if not QUICK:
        r26 = {10000: (1, 0, 1), 15000: (0, 0, 2), 20000: (0, 0, 2), 30000: (1, 0, 0)}
        for L, want in r26.items():
            got = tuple(stuck(res[(L, 21, s, 40000, 185, None)]) for s in SIGMAS)
            check(got == want, "apron 185 side 21 fixed aim reproduces R26 at %d mm %s" % (L, got))
    print("4. TOF (fixed aim, apron 185): stuck s1 s1.5 s2 | contacts | p98 est err s1.5 | p98 arrival s1.5 | pivots s1.5")
    tj = [(L, g, s, 40000, 185, None, tof) for tof in (5.0, 2.5) for g in (17, 21) for L in STRIDES for s in SIGMAS]
    tj.sort(key=lambda j: j[0])
    with ThreadPoolExecutor(CPU) as ex:
        tres = dict(zip(tj, ex.map(lambda j: run(exe, *j[:6], tof=j[6])[0], tj)))
    pooled = {}
    for g in (17, 21):
        for tof in (5.0, 2.5):
            tot = 0
            for L in STRIDES:
                rr = [tres[(L, g, s, 40000, 185, None, tof)] for s in SIGMAS]
                tot += sum(stuck(x) for x in rr)
                check(all(x["inv"] == [0, 0, 0, 0] and x["fell"] == 0 for x in rr), "invariants/falls tof %s" % tof)
                print("     gap %d tof %.1f %2d mm | %4d %4d %4d | %d | %5.2f mm | %5.2f mm | %4.2f" %
                      (g, tof, L // 1000, *(stuck(x) for x in rr), max(x["contact"] for x in rr), rr[1]["p98_est_err_mm"],
                       rr[1]["p98_arrival_mm"], rr[1]["pivots_per_run"]))
            pooled[(g, tof)] = tot
            print("     gap %d tof %.1f pooled stuck: %d in %d walks" % (g, tof, tot, 12 * N))
    if not QUICK:
        check(tres[(30000, 21, 1000, 40000, 185, None, 5.0)] == res[(30000, 21, 1000, 40000, 185, None)],
              "tof 5.0 explicit == default")
        check(pooled[(17, 2.5)] < pooled[(17, 5.0)], "halving the position-fix noise lowers the pooled tail at 17 mm")
    out = {"n": N, "tof": {"%d/%s" % k: v for k, v in pooled.items()}, "amin": {"%d/%d" % k: v for k, v in amin.items()},
           "cells": {"/".join(str(x) for x in k): v for k, v in res.items()},
           "trace": {str(g): [{"run": w["run"], "fa_end": w["fa_end"], "end": w["end"]} for w in trace[g]] for g in trace}}
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as f:
            json.dump(out, f)

    print("5. PLATFORM (walk-apron.ts)")
    p = subprocess.run(["node", os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts")], capture_output=True, text=True)
    print("  ", p.stdout.strip().replace("\n", "\n   "))
    check(p.returncode == 0, "walk-apron.ts self-test")

    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
