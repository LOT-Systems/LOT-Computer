#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R37: the motion sensor in the main loop (cubiq_air for HOP, wheel, gyroscope zero).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R37.md

    python3 -I scripts/cubiq-r37-loop.py [part ...]     parts: fw mut old hop wheel zero (default: all, about two minutes)
    Parts do not depend on each other and may run side by side; the longest takes about 40 s on 4 cores.

  fw     cubiq_air's new rules against an independent reference; main-loop scenarios and random gestures; gcc, clang, sanitizers
  mut    faults planted on purpose must be found
  old    sensor off: every earlier driver on R32's code, R36's code and this code, WHOLE output (R37 F278)
  hop    HOPs of R31's model with a sensor: is the landing found?
  wheel  which turns are lost to a late release or late samples, with R36's signal for the wheel and with R37's
  zero   the gyroscope's zero after the table was rocked
Needs numpy, gcc, clang. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import os
import random
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT, FW = os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "firmware", "cubiq")
LOOP = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_yaw.c", "cubiq_air.c", "cubiq_fsm.c", "cubiq_loop.c", "cubiq_r37_test.c"]
R32, R36 = "dd06081f6", "2260fbe93"
NSCEN = 22
FAIL = []


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("   CHECK FAILED:", msg)
    return bool(ok)


def load(name, fname):
    s = importlib.util.spec_from_file_location(name, os.path.join(HERE, fname))
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


def cc(out, files, inc=FW, cmp="gcc", extra=()):
    r = subprocess.run([cmp, "-std=c99", "-O1", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", inc, *extra, "-o", out] + [os.path.join(inc, f) for f in files] + ["-lm"],
                       capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-600:])
    return out


def run(exe, *a, stdin=None, timeout=100):
    return subprocess.run([exe, *map(str, a)], input=stdin, capture_output=True, text=True, timeout=timeout)


# ---- an independent reading of the rules in cubiq_air.h: whole lists, no running state
def weightless(smp):
    """For every sample: is the average of it and the 15 before it below 0.4 g? None while there are not 16."""
    c = np.cumsum(np.vstack([np.zeros(3, int), np.array([v[1:4] for v in smp], int).reshape(-1, 3)]), axis=0)
    m = ((c[16:] - c[:-16]) ** 2).sum(axis=1) < (400 * 16) ** 2
    return [None] * min(15, len(smp)) + m.tolist()


def judge(rest, smp, hop_t, free):
    """rest: gyro readings in REST; smp: (t, ax, ay, az, g) after arming; hop_t: start of the stroke. -> the driver's 'q' line."""
    nb = len(rest) // 16
    blocks = [rest[16 * i:16 * i + 16] for i in range(max(0, nb - 4), nb)]
    flat = [g for b in blocks for g in b]
    z = int(sum(flat) / len(flat)) if flat else 0
    start = next((i for i, v in enumerate(smp) if free[i] and v[0] - hop_t >= 70000), None)
    if start is None:
        return "0 1 0 0 -1 %d" % z
    i, touched = start + 1, 0
    big = lambda v: v[1] ** 2 + v[2] ** 2 + v[3] ** 2
    while i < len(smp):
        if free[i]:
            i += 1
            continue
        end = next((j for j in range(i, len(smp)) if smp[j][0] - smp[i][0] >= 5000), None)
        if end is None:
            return "0 0 1 %d -1 %d" % (touched, z)
        if max(map(big, smp[i - 15:end + 1])) >= 4000 ** 2:
            return "1 0 1 %d %d %d" % (touched, smp[i][0], z)
        touched, i = 1, end + 1
    return "0 1 1 %d -1 %d" % (touched, z)


def streams(n):
    rnd, cmds, want = random.Random(37), [], []
    for _ in range(n):
        z, t = rnd.randint(-9000, 9000), rnd.randint(0, 10 ** 9)
        rest = [z + rnd.randint(-300, 300) + (rnd.randint(-9000, 9000) if rnd.random() < 0.02 else 0) for _ in range(rnd.randint(0, 150))]
        cmds += ["i", "e"] + ["s %d 0 0 1000 %d" % (t + 625 * i, g) for i, g in enumerate(rest)]
        t += 625 * len(rest)
        cmds.append("h %d" % t)
        smp, ask, h = [], [], t
        plan = [(rnd.randint(8, 40), (0, 0, 1000)), (2, (0, 0, 12000))]
        for _ in range(rnd.randint(1, 5)):
            plan += [(rnd.randint(4, 120), (rnd.randint(-250, 250), 0, rnd.randint(-250, 250))), (rnd.randint(1, 9), (0, 0, rnd.choice([1500, 3000, 3999, 4000, 4001, 9000, rnd.randint(500, 16000)])))]
        plan.append((rnd.randint(0, 40), (0, 0, 1000)))
        noise = rnd.choice([0, 0, 5, 60, 600])
        for k, a in plan:
            for _ in range(k):
                v = (t, *[x + rnd.randint(-noise, noise) for x in a], z)
                smp.append(v)
                cmds.append("s %d %d %d %d %d" % v)
                t += 625
                if rnd.random() < 0.02:
                    cmds.append("q")
                    ask.append(len(smp))
        cmds.append("q")
        free = weightless(smp)
        want += [judge(rest, smp[:k], h, free) for k in ask + [len(smp)]]
    return cmds, want


def part_fw(tmp):
    print("FW. THE NEW RULES, AND THE MAIN LOOP")
    cmds, want = streams(1500)
    kinds = [sum(w.startswith(p) for w in want) for p in ("0 1 0", "0 1 1", "0 0 1", "1 0 1")]
    print("   %d samples, %d questions; answers waiting/flying/hit/landed: %s" % (sum(c[0] == "s" for c in cmds), len(want), "/".join(map(str, kinds))))
    check(min(kinds) > 50, "the fuzz reaches every state")

    def one(j):
        nm, cmp, extra = j
        e = cc(os.path.join(tmp, "fw_" + cmp + str(len(extra))), LOOP, cmp=cmp, extra=extra)
        n = 4000 if extra else 20000
        return nm, run(e, "air", stdin="\n".join(cmds) + "\n"), run(e, "loop"), [run(e, "fuzz", s, n) for s in (1, 2)]
    with ThreadPoolExecutor(3) as ex:
        for nm, a, l, fz in ex.map(one, (("gcc", "gcc", ()), ("clang", "clang", ()), ("ASan + UBSan", "gcc", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all")))):
            eq = check(a.returncode == 0 and a.stdout.splitlines() == want, "reference " + nm)
            k = l.stdout.count("ok   ")
            check(l.returncode == 0 and k == NSCEN, "scenarios %s\n%s%s" % (nm, l.stdout, l.stderr[-500:]))
            check(all(f.returncode == 0 for f in fz), "random gestures %s: %s" % (nm, [f.stdout + f.stderr[-300:] for f in fz]))
            print("   %-13s %s the reference; scenarios %d/%d; %s" % (nm, "equals" if eq else "DIFFERS FROM", k, NSCEN, fz[0].stdout.strip()))


def part_mut(tmp):
    print("MUT. PLANTED FAULTS")
    A, H, F, L = "cubiq_air.c", "cubiq_air.h", "cubiq_fsm.c", "cubiq_loop.c"
    muts = (("HOP: no waiting time", A, "is_free && s->t_us - a->liftoff_us >= c->hop_blank_us", "is_free"),
            ("HOP: free fall not required", A, "a->clear = is_free && ", "a->clear = "),
            ("HOP: hardness ignored", A, "a->hop ? c->hop_land_mg : c->land_mg", "0"),
            ("HOP: LEAP's hardness", A, "a->hop ? c->hop_land_mg : c->land_mg", "c->land_mg"),
            ("zero: newest block only", A, "for (int k = 0; k < a->blk_n; k++) a->rest_sum += a->blk[k];", "a->rest_sum = a->blk[i] * a->blk_n;"),
            ("zero: blocks never forgotten", A, "a->blk_i = (uint8_t)((i + 1) % CUBIQ_AIR_BLOCKS);", "a->blk_i = (uint8_t)(i < 3 ? i + 1 : 3);"),
            ("zero: rocking accepted", H, "a->blk_n == 0 || (int64_t)hi - lo > a->cfg.still_mdps", "a->blk_n == 0"),
            ("HOP refused for rocking", H, "    a->contact = 0; /* a HOP uses no gyroscope */\n", ""),
            ("HOP: gyroscope counted", A, "if (!a->hop && (a->phase", "if ((a->phase"),
            ("HOP not armed", F, "    if (f->air && nxt == S_HOP_STROKE && cubiq_air_covers_hop(f->air)) cubiq_air_arm_hop(f->air, f->t); /* R37 */\n", ""),
            ("HOP still from the inputs", F, " || (f->gesture == G_HOP && cubiq_air_covers_hop(f->air))", ""),
            ("HOP: no deadline", F, "uses_air(f) ? T_FLIGHT_HOP_US + T_FLIGHT_HOP_US / 2 + T_AIR_MARGIN_US : f->flight_true", "f->flight_true"),
            ("R36's configuration covers HOP", H, "return a->cfg.hop_blank_us > 0;", "(void)a; return 1;"),
            ("wheel: R36's signal", L, "cubiq_air_untouched(L->fsm.air) : in->airborne", "cubiq_air_airborne(L->fsm.air) : in->airborne"),
            ("wheel: old input", L, "L->fsm.air ? cubiq_air_untouched(L->fsm.air) : in->airborne", "in->airborne"),
            ("wheel: never told of a touch", L, "cubiq_air_untouched(L->fsm.air) : in->airborne", "1 : in->airborne"),
            ("turn booked on the table", L, "&& !cubiq_air_left(L->fsm.air)", "&& 0"))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}
    cmds, want = streams(400)

    def one(job):
        i, (nm, file, a, b) = job
        d = os.path.join(tmp, "mut%d" % i)
        os.mkdir(d)
        for k, v in src.items():
            open(os.path.join(d, k), "w").write(v.replace(a, b) if k == file else v)
        if src[file].count(a) != 1:
            return nm, "text not found"
        try:
            e = cc(os.path.join(d, "t"), LOOP, inc=d)
        except RuntimeError as x:
            return nm, "does not build: " + str(x)
        by = [k for k, bad in (("scenarios", lambda: run(e, "loop").returncode != 0), ("random", lambda: run(e, "fuzz", 1, 3000).returncode != 0),
                               ("reference", lambda: run(e, "air", stdin="\n".join(cmds) + "\n").stdout.splitlines() != want)) if bad()]
        return nm, by
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(one, enumerate(muts)))
    for nm, by in got:
        check(isinstance(by, list) and by, "found: %s (%s)" % (nm, by))
        print("   %-34s %s" % (nm, ", ".join(by) if isinstance(by, list) else by))
    print("   found: %d/%d" % (sum(isinstance(b, list) and len(b) > 0 for _, b in got), len(muts)))


def part_old(tmp):
    print("OLD. SENSOR OFF: EVERY EARLIER DRIVER ON OLD AND NEW CODE")
    modes = dict(load("r33", "cubiq-r33-two-sided.py").MODES)
    late = {"r33": [(["fsm"], None), (["consts"], None), (["g12s"], "r 0 45000 112000 0 0\n" * 5 + "q\nd\nq\n")],
            "r35": [(["fsm"], None), (["consts"], None), (["trim"], "r 1000000 30000 112000 0 0\n" * 5 + "q\nd\nq\n")],
            "r36": [(["fsm"], None), (["old", "112000", "5000"], None),
                    (["air"], "i\ne\n" + "".join("s %d 0 0 1000 900\n" % (625 * i) for i in range(40)) + "a\n" + "".join(
                        "s %d 0 0 %d %d\nq\n" % (625 * i, 6000 if i < 60 else 0 if i < 260 else 15000 if i < 265 else 1000, 30900 if 60 <= i < 260 else 900) for i in range(40, 300)))]}
    keep = lambda s: re.sub(r'(sizeof\w*"?\s*[:=]?\s*)\d+', r"\1N", s)
    blank = lambda s: re.sub(r".*sizeof.*", "", s)
    trees = {}
    for tag, commit in (("R32", R32), ("R36", R36)):
        d = trees[tag] = os.path.join(tmp, "old" + tag)
        os.mkdir(d)
        for f in run("git", "-C", ROOT, "ls-tree", "--name-only", commit + ":firmware/cubiq").stdout.split():
            open(os.path.join(d, f), "w").write(run("git", "-C", ROOT, "show", commit + ":firmware/cubiq/" + f).stdout)
    lib = lambda d: [f for f in sorted(os.listdir(d)) if f.endswith(".c") and not f.endswith("_test.c")]
    jobs = [(t, k) for t in trees for k in ({**modes, **late} if t == "R36" else modes)]
    names = sorted({k for _, k in jobs})
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda j: cc(os.path.join(tmp, "o_%s_%s" % j), lib(trees[j[0]]) + ["cubiq_%s_test.c" % j[1]], inc=trees[j[0]]), jobs))
        list(ex.map(lambda k: cc(os.path.join(tmp, "n_" + k), lib(FW) + ["cubiq_%s_test.c" % k]), names))
        todo = [(t, k, a, s) for t, k in jobs for a, s in {**modes, **late}[k]]

        uniq = {(k, i): (k, a, s) for k in names for i, (a, s) in enumerate({**modes, **late}[k])}
        new = {(k, tuple(a)): r for (k, a, s), r in zip(uniq.values(), ex.map(lambda u: run(os.path.join(tmp, "n_" + u[0]), *u[1], stdin=u[2]), uniq.values()))}

        def both(j):
            t, k, a, s = j
            return j, run(os.path.join(tmp, "o_%s_%s" % (t, k)), *a, stdin=s), new[k, tuple(a)]
        n, hidden = {"R32": 0, "R36": 0}, 0
        for (t, k, a, s), x, y in ex.map(both, todo):
            n[t] += check(keep(x.stdout) == keep(y.stdout) and x.returncode == y.returncode == 0 and len(x.stdout) > 0, "%s: driver %s %s prints the same" % (t, k, a))
            if t == "R32":
                h = sum(1 for l in x.stdout.splitlines() if l and not blank(l))
                hidden += h
                if h:
                    print("   driver %s %s: %d of %d lines were left out of the comparisons of R33 to R36; now compared" % (k, a[0], h, len(x.stdout.splitlines())))
    for t in n:
        print("   identical to %s: %d/%d runs" % (t, n[t], sum(j[0] == t for j in todo)))
    check(hidden > 0, "F278 is what this script says it is")


RIGS = {"PAPER": (0.04, 0.1137), "RIG A": (0.04, 0.127), "RIG B": (0.064, 0.109)}


def part_hop(tmp):
    print("HOP. R31's MODEL WITH A SENSOR")
    exe = os.path.join(tmp, "hop")
    subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-I", FW, "-o", exe, os.path.join(HERE, "cubiq-r37-hop.c"), os.path.join(FW, "cubiq_air.c"), "-lm"], check=True)
    r31 = load("r31", "cubiq-r31-first-hop.py")
    volt = {}

    def port(nm):
        mr, M = RIGS[nm]
        v = r31.solve_v(mr, M)
        r = r31.hop(mr, M, v)
        o = [float(x) for x in run(exe, "r37", 600, stdin="1 %g %g %.12g 0.008 0.3 0.2 3.1 3.4 3.6e4 0.2 1 1 0 0\n" % (mr, M, v)).stdout.split()]
        return nm, v, r["rise"][0], o[0], r["flight"][0], (o[3] - o[2]) / 1e3
    with ThreadPoolExecutor(3) as ex:
        for nm, v, a, b, fa, fb in ex.map(port, RIGS):
            volt[nm] = v
            print("   %-6s %.2f V: rise %.2f mm in R31's Python, %.2f here; flight %.2f, %.2f ms" % (nm, v, a, b, fa, fb))
            check(abs(a - b) < 0.06 and abs(fa - fb) < 0.2, "the C model is R31's")
    N = 500

    def cell(j):
        k, nm, det, board, e, scale, table, foot, tap = j
        r = np.random.default_rng(3700 + k)
        z = lambda: r.standard_normal(N)
        mr, M = RIGS[nm]
        cols = [3700000 + 1000 * k + np.arange(N), np.full(N, mr), np.full(N, M), volt[nm] * scale * (1 + 0.02 * z()), 0.008 + 1e-4 * z(), np.clip(e + 0.05 * z(), 0.05, 0.9),
                np.clip(0.2 + 0.05 * z(), 0, None), 3.1 * (1 + 0.03 * z()), 3.4 * (1 + 0.04 * z()), foot * 3.6e4 * (1 + 0.2 * np.clip(z(), -3, 3)), r.uniform(0.1, 0.25, N),
                np.ones(N), np.full(N, table), np.full(N, tap[0]), np.full(N, tap[1])]
        o = np.array([l.split() for l in run(exe, det, board, stdin="\n".join(" ".join("%.10g" % v for v in row) for row in zip(*cols)) + "\n").stdout.splitlines()], float)
        return o
    base = dict(det="r37", board=600, e=0.3, scale=1.0, table=1, foot=1.0, tap=(0, 0))
    rows = [("R36's rule for a LEAP", dict(det="r36"))] + [("board %s" % (("%d Hz" % b) if b else "rigid"), dict(board=b)) for b in (300, 600, 1200, 0)] + \
           [("stop rebound %.1f" % e, dict(e=e)) for e in (0.1, 0.5, 0.6, 0.7)] + [("%d %% of the voltage" % (100 * s), dict(scale=s)) for s in (0.8, 0.6, 0.45, 0.3)] + \
           [("feet or table %d x softer" % f, dict(foot=1 / f)) for f in (4, 10, 30)] + [("the table is gone", dict(table=0)), ("tap 10 mN s at 45 ms", dict(tap=(0.045, 0.01)))]
    jobs = [(k, nm, *[{**base, **kw}[x] for x in ("det", "board", "e", "scale", "table", "foot", "tap")]) for k, (nm, kw) in enumerate((nm, kw) for _, kw in rows for nm in RIGS)]
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(cell, jobs))
    print("   3 rigs x %d HOPs       rise, mm       landing found within 3 ms   found at a wrong moment   not found   of those still up   worst delay" % N)
    out = {}
    avg = [np.inf, 0]
    for i, (lab, kw) in enumerate(rows):
        o = np.concatenate(res[3 * i:3 * i + 3])
        done = o[:, 4] == 4
        d = (o[:, 9] - o[:, 3]) / 1e3
        good = done & (o[:, 3] > 0) & (np.abs(d) < 3)
        fall = ~done & (o[:, 3] < 0)
        out[lab] = (good.sum(), (done & ~good).sum(), (~done).sum(), fall.sum())
        print("   %-24s %4.1f to %4.1f         %4d of %d                 %4d                 %4d            %4d            %s" % (
            lab, o[:, 0].min(), o[:, 0].max(), out[lab][0], 3 * N, *out[lab][1:], "%.1f ms" % d[good].max() if good.any() else "-"))
        if lab.startswith("board"):
            avg = [min(avg[0], o[:, 13].min()), max(avg[1], o[:, 12].max())]
        if i == 0:
            print("      it calls %.0f ms after lift-off (median) a landing; true flight %.0f ms" % (np.median((o[done, 9] - o[done, 2]) / 1e3), np.median((o[:, 3] - o[:, 2]) / 1e3)))
    check(out[rows[0][0]][1] > N, "R36's rule takes the mass for the table in at least a third of HOPs")
    for lab in out:
        if lab.startswith("board") or lab in ("stop rebound 0.1", "stop rebound 0.5", "80 % of the voltage"):
            check(out[lab][0] == 3 * N, "every landing found: " + lab)
    check(out["the table is gone"][1] == 0, "a fall is never called a landing")
    print("   16-sample average: up to %.2f g before the click, from %.2f g after it: one limit cannot separate them" % (avg[1] / 1e3, avg[0] / 1e3))
    check(avg[0] < avg[1], "lift-off cannot be read from one limit")


def part_wheel(tmp):
    print("WHEEL. A 3 DEGREE TURN IN A LEAP: DEGREES TURNED")
    d = os.path.join(tmp, "w36")
    os.mkdir(d)
    for f in os.listdir(FW):
        s = open(os.path.join(FW, f)).read()
        open(os.path.join(d, f), "w").write(s.replace("cubiq_air_untouched(L->fsm.air) : in->airborne", "cubiq_air_airborne(L->fsm.air) : in->airborne") if f == "cubiq_loop.c" else s)
    new, old = cc(os.path.join(tmp, "wn"), LOOP), cc(os.path.join(tmp, "wo"), LOOP, inc=d)
    lags = (0, 2000, 4000, 8000)
    print("   release late by      R36's signal, samples late by 0/2/4/8 ms        R37's")
    lost = [0, 0]
    for late in (-2000, 0, 2000, 4000, 6000):
        t = [[float(run(e, "turn", "leap", late, g).stdout.split()[1]) / 1e3 for g in lags] for e in (old, new)]
        lost = [a + sum(x < 2.9 for x in b) for a, b in zip(lost, t)]
        print("   %+3d ms               %s                       %s" % (late / 1e3, " ".join("%4.1f" % x for x in t[0]), " ".join("%4.1f" % x for x in t[1])))
    print("   turns lost: %d and %d of 20" % tuple(lost))
    check(lost[1] == 0 and lost[0] > 5, "R37's signal loses no turn, R36's does")
    for g in ("hop",):
        check(all(run(new, "turn", g, l, k).stdout.startswith("done") for l in (-2000, 0, 6000) for k in lags), "HOP turns too")


def part_zero(tmp):
    print("ZERO. THE TABLE ROCKED AT 1 TO 8 Hz WHILE ARMED (10,000 each, 0.05 to 1 s armed)")
    e = cc(os.path.join(tmp, "z"), LOOP)
    print("   rocking     still before firing      R36: worst error, off by > 2 deg/s       R37: worst, > 2 deg/s, flight not counted")
    jobs = [(a, q, c) for a in (5000, 20000) for q in (0, 20000, 50000, 100000) for c in ("r36", "r37")]
    with ThreadPoolExecutor(4) as ex:
        r = dict(zip(jobs, ex.map(lambda j: [int(x) for x in run(e, "zero", j[2], j[0], j[1], 10000).stdout.split()], jobs)))
    for a in (5000, 20000):
        for q in (0, 20000, 50000, 100000):
            x, y = r[a, q, "r36"], r[a, q, "r37"]
            print("   %2d deg/s         %3d ms                   %5.1f deg/s   %5d                       %5.2f deg/s   %5d   %5d" % (a / 1e3, q / 1e3, x[1] / 1e3, x[2], y[1] / 1e3, y[2], 10000 - y[0]))
            if q >= 50000:
                check(y[0] == 10000 and y[1] < 200, "still for 50 ms: zero within 0.2 deg/s, every flight counts")
    check(r[20000, 50000, "r36"][2] > 1000, "R36's zero is spoilt by earlier rocking")


def main():
    P = dict(fw=part_fw, mut=part_mut, old=part_old, hop=part_hop, wheel=part_wheel, zero=part_zero)
    with tempfile.TemporaryDirectory(prefix="cubiq-r37-") as tmp:
        for nm in sys.argv[1:] or P:
            t0 = time.time()
            P[nm](tmp)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d): %s" % (len(FAIL), "; ".join(f[:80] for f in FAIL)))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
