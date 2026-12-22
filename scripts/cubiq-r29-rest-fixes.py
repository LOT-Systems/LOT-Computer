#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R29 verification: fixes at rest, and the error they cannot remove (R28 D137).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R29.md

    python3 -I scripts/cubiq-r29-rest-fixes.py [--quick] [--json OUT]

Parts:
  0. BUILD + SAME  the R29 firmware (rest_start = rest_look = 0) against the R28 tree (git archive): identical R23
                   harness counters. The scratch harness carries two exact speed-ups (FSM flights memoised, ToF ray
                   sphere-traced); its counters equal the plain harness, gcc and clang.
  1. PROPERTIES    cubiq_r29_test props: off = one fix; mean, count, no mixing across poses, cap. Mutants M26, M27
                   are caught. ASan + UBSan clean.
  2. START         corridor refusals at the start pose, 1/2/4/8 fixes, against 2*Phi(-25/(sigma/sqrt N)).
  3. WALKS         the R24-R28 counter, fixed aim, apron 185, 12 cells (4 strides x 3 heading sigmas) per row.
                     one   1 fix everywhere (R28)          start  4 fixes at the start only
                     every 4 fixes before every flight     bias   every, but a share rho of the error VARIANCE
                                                                  is one offset that lasts the whole walk
  4. LINE          one fix, 3.5 mm, gaps 17-21 filled in (R28 left 18-20 unmeasured).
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
R28_COMMIT = "3e534e1"
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
STRIDES = [10000, 15000, 20000, 30000]
SIGMAS = [1000, 1500, 2000]
CELLS = [(L, s) for L in STRIDES for s in SIGMAS]
CPU = os.cpu_count() or 4
FAIL = []
MODS = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
        "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c"]

_spec = importlib.util.spec_from_file_location("r27", os.path.join(HERE, "cubiq-r27-tail.py"))
r27 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r27)


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, src, out, driver="cubiq_r23_test.c", extra=()):
    subprocess.run([cc, "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", *extra, "-I", src, "-o", out]
                   + [os.path.join(src, s) for s in MODS + [driver]] + ["-lm"], check=True)
    return out


MEMO = r"""
/* R29 scratch: the FSM flight is a pure function of (variant, act, stride, floor, free). It compares free with a
 * runway of at most 125 mm and reads the floor only below it, so free is capped at 200 and floor dropped there. */
#define MEMO_N 65536
static struct { int used, variant, act; int32_t stride, floor, fr; fres r; } memo[MEMO_N];
static fres fly(int variant, const cubiq_walk_cmd *o, int32_t free_mm) {
    int32_t fr = free_mm > 200 ? 200 : free_mm, fl = fr == 200 ? 0 : o->floor_um;
    uint32_t k = ((uint32_t)o->stride_um * 2654435761u) ^ ((uint32_t)fl * 40503u) ^ ((uint32_t)fr * 7919u) ^ (uint32_t)o->act;
    k = (k ^ (k >> 16)) % MEMO_N;
    if (memo[k].used && memo[k].variant == variant && memo[k].act == (int)o->act && memo[k].stride == o->stride_um &&
        memo[k].floor == fl && memo[k].fr == fr)
        return memo[k].r;
    cubiq_walk_cmd q = *o;
    q.floor_um = fl;
    fres r = fly_slow(variant, &q, fr);
    memo[k].used = 1; memo[k].variant = variant; memo[k].act = (int)o->act; memo[k].stride = o->stride_um;
    memo[k].floor = fl; memo[k].fr = fr; memo[k].r = r;
    return r;
}
"""
RAY = r"""
/* R29 scratch: distance to the nearest blocked point (0 inside), so a ray can skip steps that cannot hit. */
static double gap_to(double x, double y) {
    const rect *o[3] = {&TILL, &READER, &BOOK};
    double m = fmin(fmin(x, CX - x), fmin(y, CY - y));
    for (int i = 0; i < 3; i++) {
        if (i == 2 && !book_on) continue;
        double dx = fmax(fmax(o[i]->x0 - x, x - o[i]->x1), 0), dy = fmax(fmax(o[i]->y0 - y, y - o[i]->y1), 0);
        m = fmin(m, sqrt(dx * dx + dy * dy));
    }
    return m;
}
static int32_t free_ahead(double x, double y, double h) {
    double c = cos(h * M_PI / 180), s = sin(h * M_PI / 180);
    int best = 400;
    for (int z = -2; z <= 2; z++) {
        double lat = z * CUBE_H / 2;
        for (int d = 0; d < best;) {
            double px = x + (CUBE_H + d) * c - lat * s, py = y + (CUBE_H + d) * s + lat * c;
            if (blocked_pt(px, py)) { best = d; break; }
            int skip = (int)(gap_to(px, py) - 0.01);
            d += skip > 1 ? skip : 1;
        }
    }
    return best;
}
"""


def instrument(dst):
    """R27's scratch harness + rest fixes, walk-long bias, and two exact speed-ups. Repository sources untouched."""
    r27.instrument(dst)
    p = os.path.join(dst, "cubiq_r23_test.c")
    t = open(p).read()
    a = t.index("static int32_t free_ahead(")
    b = t.index("\n}\n", a) + 3
    t = t[:a] + RAY + t[b:]
    look = t.index("            int32_t xf = (int32_t)llround(")
    look_end = t.index("\n", look) + 1
    old = t[look:look_end]
    new = old.replace("int32_t xf", "xf").replace(", yf =", "; yf =").replace("(x + gauss()", "(x + bx_ + gauss()").replace("(y + gauss()", "(y + by_ + gauss()")
    t = t[:look] + "            int32_t xf, yf;\n" + new + t[look_end:]
    # the heading fix is drawn before the extra position fixes, so one fix keeps R28's random stream
    edits = [
        ("static fres fly(int variant,", "static fres fly_slow(int variant,"),
        ("static int cmp_d(const void *a", MEMO + "\nstatic int cmp_d(const void *a"),
        ("            cubiq_walk_fix(&w, &c, xf, yf);\n",
         "            while (cubiq_walk_look(&w, &c, xf, yf)) {\n                " + new.strip() + "\n            }\n"),
        ("        cubiq_walk w;\n        cubiq_walk_init(&w);\n        cubiq_walk_act end",
         "        double bx_ = 0, by_ = 0;\n        if (sig_bias_mm > 0) { bx_ = gauss() * sig_bias_mm; by_ = gauss() * sig_bias_mm; }\n"
         "        cubiq_walk w;\n        cubiq_walk_init(&w);\n        cubiq_walk_act end"),
        ("static cubiq_loop L;\n", "static cubiq_loop L;\nstatic double sig_bias_mm;\n"),
        ("    stuck_dump = getenv(", '    if (getenv("R29_BIAS_MM")) sig_bias_mm = atof(getenv("R29_BIAS_MM"));\n    stuck_dump = getenv('),
        ('    if (getenv("R25_LEG2_UM")) {',
         '    if (getenv("R29_START")) c.rest_start = (uint8_t)atoi(getenv("R29_START"));\n'
         '    if (getenv("R29_LOOK")) c.rest_look = (uint8_t)atoi(getenv("R29_LOOK"));\n    if (getenv("R25_LEG2_UM")) {'),
    ]
    for x, y in edits:
        check(t.count(x) == 1, "instrument edit applies once: %s" % x.strip()[:50])
        t = t.replace(x, y, 1)
    open(p, "w").write(t)
    return dst


def run(exe, stride, sigma, gap, tof=None, start=0, look=0, bias=0.0, n=None):
    env = dict(os.environ, **r27.reader_env(gap, 185)[0], R25_LEG2_UM=str(stride), R25_REF_UM="40000")
    if tof is not None:
        env.update(R27_TOF_MM=repr(tof), R29_START=str(start), R29_LOOK=str(look), R29_BIAS_MM=repr(bias))
    p = subprocess.run([exe, "counter", str(n or N), "24", str(sigma), "0", "3"], capture_output=True, text=True, env=env)
    return json.loads(p.stdout.splitlines()[-1])


def stuck(r):
    return r["blocked"] + r["timeout"]


def jlines(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.returncode, [json.loads(l) for l in p.stdout.splitlines() if l.startswith("{")], p.stderr


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r29-")
    j = lambda *a: os.path.join(tmp, *a)
    pool = ThreadPoolExecutor(CPU)
    print("0. BUILD + SAME")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R28_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.split()
    print("   tracked firmware changed since R28 (%s): %s" % (R28_COMMIT, ", ".join(os.path.basename(x) for x in d)))
    check(all(os.path.basename(x) in ("cubiq_walk.c", "cubiq_walk.h", "cubiq_r29_test.c") for x in d), "only cubiq_walk.* changed")
    os.makedirs(j("r28"))
    tar = subprocess.run(["git", "-C", ROOT, "archive", R28_COMMIT, "firmware/cubiq"], capture_output=True, check=True).stdout
    subprocess.run(["tar", "-x", "-C", j("r28")], input=tar, check=True)
    ins = instrument(j("ins"))
    check(not r27.FAIL, "R27 instrumentation applies")
    fut = [pool.submit(build, *a) for a in (("gcc", j("r28", "firmware", "cubiq"), j("old")), ("gcc", FW, j("new")),
                                            ("gcc", ins, j("fast"), "cubiq_r23_test.c", ("-O3", "-flto")), ("clang", ins, j("fast_c")), ("clang", FW, j("new_c")))]
    old, new, fast, fast_c, _ = [f.result() for f in fut]
    same = [(30000, 1000, 21), (10000, 2000, 17), (20000, 1500, 11.5), (15000, 2000, 25)]
    m = 2000
    res = list(pool.map(lambda a: run(a[0], *a[1], n=m, **a[2]), [(e, c, {}) for c in same for e in (old, new)] +
                        [(e, c, {"tof": 5.0}) for c in same for e in (fast, fast_c)]))
    ok = all(res[2 * i] == res[2 * i + 1] == res[8 + 2 * i] == res[9 + 2 * i] for i in range(4))
    check(ok, "R28 tree == R29 off == fast harness (gcc, clang)")
    print("   R28 tree == R29 off == fast harness (gcc, clang), 4 cells x %d walks: %s" % (m, "OK" if ok else "DIFFER"))

    print("1. PROPERTIES")
    T = "cubiq_r29_test.c"
    np = 20000 if QUICK else 200000
    kinds = [("gcc", ()), ("clang", ()), ("gcc", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all")),
             ("gcc", ("-DCUBIQ_R29_MUT_START_ONE",)), ("gcc", ("-DCUBIQ_R29_MUT_KEEP_REST",))]
    names = ["gcc", "clang", "gcc ASan+UBSan", "M26 start one", "M27 keep rest"]
    ex = list(pool.map(lambda a: build(a[1][0], FW, j("t%d" % a[0]), T, a[1][1]), enumerate(kinds)))
    pr = list(pool.map(lambda e: jlines([e, "props", str(np), "29"]), ex))
    for nm, (rc, l, err) in zip(names, pr):
        mut = nm.startswith("M2")
        print("   %-15s %s %s" % (nm, {k: v for k, v in l[0].items() if k != "name"} if l else err[:200], "caught" if mut and rc else ""))
        check(bool(l) and (rc != 0) == mut, "properties %s" % nm)

    print("2. START (corridor refusals per 1.2 M starts; expected 1.2 M x 2 Phi(-25 sqrt(N) / sigma))")
    ns = 120000 if QUICK else 1200000
    st = {}
    for tof, (_, l, _) in zip((6, 7, 8, 10), pool.map(lambda t: jlines([ex[0], "start", str(ns), "29", str(t)]), (6, 7, 8, 10))):
        row = []
        for r in l:
            e = ns * math.erfc(25 * math.sqrt(r["fixes"]) / tof / math.sqrt(2))
            st[(tof, r["fixes"])] = r["corridor"]
            check(abs(r["corridor"] - e) <= 5 * math.sqrt(e) + 3, "start %s mm x%d: %d vs %.1f" % (tof, r["fixes"], r["corridor"], e))
            row.append("x%d %6d (%.1f)" % (r["fixes"], r["corridor"], e))
        print("   %4.1f mm | " % tof + " | ".join(row))

    # name: (sigma total, start, look, bias variance share, gaps)
    rows = [("one 7", 7.0, 0, 0, 0.0, (17, 21, 25)), ("start 7", 7.0, 4, 0, 0.0, (17, 21, 25)),
            ("every 7", 7.0, 4, 4, 0.0, (17,)), ("every 10", 10.0, 4, 4, 0.0, (17, 21)),
            ("bias.25 7", 7.0, 4, 4, 0.25, (17, 21, 25)), ("bias.5 7", 7.0, 4, 4, 0.5, (21, 25, 29)),
            ("bias1 5", 5.0, 4, 4, 1.0, (21, 25, 29)), ("bias1 7", 7.0, 4, 4, 1.0, (25, 29, 33)),
            ("line 3.5", 3.5, 0, 0, 0.0, (17, 18, 19, 20))]
    jobs = [(nm, g, L, s) for nm, *_, gaps in rows for g in gaps for L, s in CELLS]
    par = {r[0]: r for r in rows}

    def one(k, n=N):
        _, tof, a, b, rho, _ = par[k[0]]
        return run(fast, k[2], k[3], k[1], tof=tof * math.sqrt(1 - rho), start=a, look=b, bias=tof * math.sqrt(rho), n=n)

    jobs.sort(key=lambda k: k[2])
    # The first 10,000 walks of a cell are a prefix of its 100,000 (same stream). A row whose prefix already breaks
    # the R24 rule (a contact, or > 2 stuck in a cell) and holds >= 20 events cannot pass at full N: it stops there.
    n0 = 10000
    print("3-4. WALKS + LINE (%d cells; %d walks per cell, %d where the first %d already decide)" % (len(jobs), N, n0, n0))
    sys.stdout.flush()
    R = dict(zip(jobs, pool.map(lambda k: one(k, n0), jobs)))
    used = {(nm, g): n0 for nm, *_, gaps in rows for g in gaps}
    if N > n0:
        for rg in used:
            rr = [R[(*rg, L, s)] for L, s in CELLS]
            broken = any(r["contact"] or stuck(r) > 2 for r in rr)
            if not (broken and sum(stuck(r) + r["contact"] for r in rr) >= 20):
                used[rg] = N
        todo = [k for k in jobs if used[k[:2]] == N]
        R.update(zip(todo, pool.map(one, todo)))
    for k, r in R.items():
        check(r["inv"] == [0, 0, 0, 0], "invariants %s" % (k,))
    lim = 2 if N > n0 else 1
    tab = {}
    print("   pooled over 12 cells: walks | stuck / worst cell | contact | corridor | fell | p98 arrival worst mm | pivots 10 mm s1.5 | R24 rule")
    for nm, tof, a, b, rho, gaps in rows:
        for g in gaps:
            rr = [R[(nm, g, L, s)] for L, s in CELLS]
            e = {"stuck": sum(map(stuck, rr)), "worst": max(map(stuck, rr)), "contact": sum(r["contact"] for r in rr),
                 "corridor": sum(r["corridor"] for r in rr), "fell": sum(r["fell"] for r in rr),
                 "p98": max(r["p98_arrival_mm"] for r in rr), "piv": R[(nm, g, 10000, 1500)]["pivots_per_run"],
                 "flights": R[(nm, g, 20000, 1500)]["flights_per_run"]}
            e["pass"] = e["worst"] <= lim and e["contact"] == 0
            tab[(nm, g)] = e
            e["walks"] = 12 * used[(nm, g)]
            print("   %-10s gap %d | %7d | %5d / %4d | %4d | %5d | %d | %5.2f | %4.2f | %s" %
                  (nm, g, e["walks"], e["stuck"], e["worst"], e["contact"], e["corridor"], e["fell"], e["p98"], e["piv"], "pass" if e["pass"] else "FAIL"))
    check(all(e["fell"] == 0 for e in tab.values()), "no falls")
    check(tab[("start 7", 17)]["corridor"] == 0, "4 fixes at the start remove the corridor refusals")
    if not QUICK:
        check([tab[("one 7", g)]["stuck"] for g in (21, 25)] == [38, 1], "R28 7 mm row reproduced (38 / 1)")
        check(tab[("line 3.5", 17)]["stuck"] == 12, "R28 3.5 mm at 17 mm reproduced (12)")
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as f:
            json.dump({"rows": {"%s/%s" % k: v for k, v in tab.items()}, "cells": {"/".join(map(str, k)): v for k, v in R.items()}}, f)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
