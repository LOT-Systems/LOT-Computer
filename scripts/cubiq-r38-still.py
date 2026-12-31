#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R38: is the cube still? Guard G2 (R03) from the motion sensor, and a NUDGE when it never is.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R38.md

    python3 -I scripts/cubiq-r38-still.py [part ...]     parts: fw mut old rock busy wait (default: all)
    Parts do not depend on each other and may run side by side.

  fw     cubiq_still against an independent reference; scenarios and random gestures in the main loop; gcc, clang, sanitizers
  mut    faults planted on purpose must be found
  old    switched off: every earlier driver prints what it printed on R32's, R36's and R37's code
  rock   tables that rock, lean and hang: which moments are let through, and how wrong is the gyroscope's zero then?
  busy   knocks, beats and hums: how often is there a still moment?
  wait   what the check costs a LEAP, and how much the cube's own motor may shake it
Needs numpy (through R37's script), gcc, clang. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import os
import random
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("r37", os.path.join(HERE, "cubiq-r37-loop.py"))
r37 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(r37)
check, cc, run, FAIL, FW, ROOT = r37.check, r37.cc, r37.run, r37.FAIL, r37.FW, r37.ROOT
LOOP = r37.LOOP[:-1] + ["cubiq_r38_test.c"]
R37 = "633db16d4"
NSCEN = 17


# ---- an independent reading of the rules in cubiq_air.h: a list of finished averages, exact fractions kept as sums
class Ref:
    W = [min(k + 1, 64 - k) for k in range(64)]

    def __init__(self):
        self.done, self.cur, self.last, self.own, self.click, self.differs, self.ok = [], [], None, None, None, False, False

    def forget(self):
        self.done, self.cur, self.differs, self.ok = [], [], False, False

    def step(self, t, v):
        if self.last and not 0 < t - self.last[0] <= 5000:
            self.forget()
        self.differs |= bool(self.last) and v != self.last[1]
        self.last = (t, v)
        if self.done:
            own = self.own is not None and t <= self.own
            far = max(abs(1056 * v[a] - self.done[-1][a]) for a in range(3)) > 1056 * (300 if own else 100)
            quiet = self.click is not None and t - self.click < 15000
            if quiet:
                return
            if far and own and (self.click is None or t - self.click >= 75000):
                self.click, self.cur = t, []
                return
            if far:
                self.forget()
                self.differs = False
        self.cur.append(v)
        if len(self.cur) < 64:
            return
        self.done.append([sum(w * x[a] for w, x in zip(self.W, self.cur)) for a in range(4)])
        win = self.done[-14:]
        spread = [max(b[a] for b in win) - min(b[a] for b in win) for a in range(4)]
        g2 = sum(x * x for x in win[-1][:3])
        self.ok = (len(win) == 14 and self.differs and (900 * 1056) ** 2 < g2 < (1100 * 1056) ** 2
                   and spread[0] <= 4 * 1056 and spread[1] <= 4 * 1056 and spread[3] <= 300 * 1056)
        self.cur, self.differs = [], False


def streams(n, seed=38):
    rnd, cmds, want = random.Random(seed), [], []
    for _ in range(n):
        ref = Ref()
        cmds.append("i")
        t, z = rnd.randint(0, 10 ** 9), rnd.randint(-9000, 9000)
        base = [rnd.randint(-200, 200), rnd.randint(-200, 200), rnd.choice([1000, 1000, 1000, 880, 1120, 0]), z]
        noise = rnd.choice([2, 4, 4, 8])
        for _ in range(rnd.randint(1, 7)):
            kind, k = rnd.randrange(9), rnd.choice([rnd.randint(1, 1100), 1000])
            drift = [rnd.uniform(-0.008, 0.008) if kind == 1 else 0, rnd.uniform(-0.008, 0.008) if kind == 1 else 0, 0, rnd.uniform(-0.6, 0.6) if kind == 2 else 0]
            if kind == 3:
                t += rnd.choice([0, 4000, 5000, 5001, 9000, -2000])
            if kind == 4:
                ref.own = t + rnd.randint(0, 200000)
                cmds.append("o %d" % ref.own)
            cur = [0.0] * 4
            for i in range(k):
                t += 625
                if kind != 5 or i == 0:
                    v = [int(b + c) + rnd.randint(-noise, noise) for b, c in zip(base, cur)]
                    v[3] += rnd.randint(-60, 60)
                cur = [c + d for c, d in zip(cur, drift)]
                x = list(v)
                if kind in (4, 6) and rnd.random() < 0.004:
                    x[rnd.randrange(3)] += rnd.choice([-1, 1]) * rnd.choice([95, 105, 290, 310, 2000])
                cmds.append("s %d %d %d %d %d" % (t, *x))
                ref.step(t, x)
                if rnd.random() < 0.05:
                    now = t + rnd.choice([0, 1000, 20000, 20001])
                    cmds.append("q %d" % now)
                    want.append(int(ref.ok and now - t <= 20000))
            base = [int(b + c) for b, c in zip(base, cur)]
    return cmds, want


def part_fw(tmp):
    print("FW. THE RULES, AND THE MAIN LOOP")
    cmds, want = streams(700)
    print("   %d samples, %d questions, answer yes %d" % (sum(c[0] == "s" for c in cmds), len(want), sum(want)))
    check(sum(want) > 2000 and len(want) - sum(want) > 2000, "both answers are common")

    def one(j):
        nm, cmp, extra = j
        e = cc(os.path.join(tmp, "fw_" + cmp + str(len(extra))), LOOP, cmp=cmp, extra=extra)
        a, l = run(e, "still", stdin="\n".join(cmds) + "\n"), run(e, "loop")
        n = 800 if extra else 5000
        with ThreadPoolExecutor(2) as ex2:
            return nm, a, l, list(ex2.map(lambda s: run(e, "fuzz", s, n), (11, 12)))
    with ThreadPoolExecutor(2) as ex:
        for nm, a, l, fz in ex.map(one, (("gcc", "gcc", ()), ("clang", "clang", ()), ("ASan + UBSan", "gcc", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all")))):
            eq = check(a.returncode == 0 and [int(x) for x in a.stdout.split()] == want, "reference " + nm)
            k = l.stdout.count("ok   ")
            check(l.returncode == 0 and k == NSCEN, "scenarios %s\n%s%s" % (nm, l.stdout, l.stderr[-500:]))
            check(all(f.returncode == 0 for f in fz), "random gestures %s: %s" % (nm, [f.stdout + f.stderr[-300:] for f in fz]))
            print("   %-13s %s the reference; scenarios %d/%d; %s" % (nm, "equals" if eq else "DIFFERS FROM", k, NSCEN, " | ".join(f.stdout.strip() for f in fz)))


def part_mut(tmp):
    print("MUT. PLANTED FAULTS")
    A, H, F, L, T = "cubiq_air.c", "cubiq_air.h", "cubiq_fsm.c", "cubiq_loop.c", "cubiq_loop.h"
    muts = (("gyroscope not looked at", A, "(a == 3 ? c->gyro_mdps : c->tilt_mg) * bn) ok = 0;", "(a == 3 ? 100000000 : c->tilt_mg) * bn) ok = 0;"),
            ("tilt not looked at", A, "(a == 3 ? c->gyro_mdps : c->tilt_mg) * bn) ok = 0;", "(a == 3 ? c->gyro_mdps : 1000000) * bn) ok = 0;"),
            ("knocks ignored", A, "} else still_restart(q);\n        }", "}\n        }"),
            ("plain average", A, "return 2 * k < c->block_n ? k + 1 : c->block_n - k;", "(void)c; (void)k; return 1;"),
            ("half the window", A, "int ok = q->n == c->blocks", "int ok = q->n >= c->blocks / 2"),
            ("dead sensor accepted", A, "&& q->alive && m2", "&& m2"),
            ("falling accepted", A, "m2 > sq(900 * bn) && ", ""),
            ("gaps in the samples accepted", A, "s->t_us <= q->last_us || s->t_us - q->last_us > c->gap_us", "s->t_us <= q->last_us"),
            ("old answer never expires", H, "q->ok && now - q->last_us <= q->cfg.stale_us", "q->ok && now >= 0"),
            ("any number of clicks", A, "(q->click_t == INT64_MIN || s->t_us - q->click_t >= 5 * (int64_t)c->click_us)", "1"),
            ("click left in the average", A, "                q->k = 0; /* its first, small samples are already in this average: begin it again */\n", ""),
            ("own motor counts as a knock", T, "if (own) L->still.own_until = s[i].t_us + 20000;", "(void)own;"),
            ("flag from outside still used", L, "        felt.imu_still = (uint8_t)cubiq_still_now(&L->still, mono);\n", ""),
            ("no NUDGE after 10 s", T, "    L->fsm.timeout_nudge = 1;\n", ""),
            ("NUDGE with the spring wound", F, "if (f->timeout_nudge) { f->downgrade = G_NUDGE; f->downgraded = 1; }", "if (f->timeout_nudge) { f->downgrade = G_LEAP; f->downgraded = 1; }"))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}
    cmds, want = streams(150)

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
        return nm, [k for k, bad in (("scenarios", lambda: run(e, "loop").returncode != 0), ("random", lambda: run(e, "fuzz", 1, 600).returncode != 0),
                                     ("reference", lambda: [int(x) for x in run(e, "still", stdin="\n".join(cmds) + "\n").stdout.split()] != want)) if bad()]
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(one, enumerate(muts)))
    for nm, by in got:
        check(isinstance(by, list) and by, "found: %s (%s)" % (nm, by))
        print("   %-34s %s" % (nm, ", ".join(by) if isinstance(by, list) else by))
    print("   found: %d/%d" % (sum(isinstance(b, list) and len(b) > 0 for _, b in got), len(muts)))


def part_old(tmp):
    r37.part_old(tmp)
    d = os.path.join(tmp, "oldR37")
    os.mkdir(d)
    for f in run("git", "-C", ROOT, "ls-tree", "--name-only", R37 + ":firmware/cubiq").stdout.split():
        open(os.path.join(d, f), "w").write(run("git", "-C", ROOT, "show", R37 + ":firmware/cubiq/" + f).stdout)
    a, b = cc(os.path.join(tmp, "o37"), r37.LOOP, inc=d), cc(os.path.join(tmp, "n37"), r37.LOOP)
    air = "\n".join(r37.streams(200)[0]) + "\n"
    jobs = [(("loop",), None), (("fuzz", 5, 5000), None), (("air",), air), (("zero", "r37", 5000, 0, 3000), None), (("turn", "leap", 2000, 4000), None), (("turn", "hop", 2000, 4000), None)]
    n = 0
    for args, sin in jobs:
        x, y = run(a, *args, stdin=sin), run(b, *args, stdin=sin)
        n += check(x.stdout == y.stdout and len(x.stdout) > 0 and x.returncode == y.returncode == 0, "R37's driver %s prints the same" % (args,))
    print("   identical to R37: %d/%d runs of R37's own driver" % (n, len(jobs)))


def part_rock(tmp):
    print("ROCK. MOMENTS LET THROUGH, 20,000 PER ROW, AND THE GYROSCOPE'S ZERO THEN")
    e = cc(os.path.join(tmp, "r"), LOOP, extra=("-O2",))
    N, off = 20000, 10 ** 8
    kinds = (("rocks on its feet", "feet", 0.1, 8), ("tilts about the cube", "hinge", 0.1, 8), ("someone leans on it", "lean", 0.3, 2), ("rocks sideways", "roll", 0.1, 8), ("hangs, 0.25 to 2 m", "hang", 0.35, 1))
    peaks = (300, 1000, 2000, 5000, 20000)
    jobs = [(k[1], p, k[2], k[3], N, 3800 + i) for i, (k, p) in enumerate((k, p) for k in kinds for p in peaks)]
    alt = [("only the gyroscope", (300, off, 14)), ("only the tilt", (off, 4, 14)), ("both, 0.2 s", (300, 4, 5)), ("both, 0.56 s", (300, 4, 14))]
    jobs2 = [(k, p, lo, hi, N, 3900, *a) for _, a in alt for k, p, lo, hi in (("feet", 1000, 0.1, 8), ("hang", 1000, 0.35, 1))]
    with ThreadPoolExecutor(4) as ex:
        res = [[float(x) for x in r.stdout.split()] for r in ex.map(lambda j: run(e, "rock", *j), jobs + jobs2)]
    print("   the table              peak       R37's rule alone: let through, zero off > 0.5, worst        with G2: let through, > 0.5, worst")
    bad = {}
    for j, r in zip(jobs, res):
        nm = next(k[0] for k in kinds if k[1] == j[0])
        print("   %-22s %4.1f deg/s     %6d  %6d  %5.2f                                   %6d  %6d  %5.2f" % (nm, j[1] / 1e3, r[0], r[1], r[3] / 1e3, r[4], r[5], r[7] / 1e3))
        a = bad.setdefault(j[0], [0, 0, 0, 0])
        for i, x in enumerate((r[1], r[5], r[7], r[4])):
            a[i] = max(a[i], x) if i == 2 else a[i] + x
        if j[0] in ("feet", "hinge", "lean", "roll"):
            check(r[5] <= N / 1000 and r[7] < 1000, "a standing table: at most 1 in 1000 off by more than 0.5, none by 1 (%s %s: %d, %.0f)" % (nm, j[1], r[5], r[7]))
    print("   what each half of the rule does (peak 1 deg/s): let through with the zero off by > 0.5 deg/s, of 20,000")
    for (nm, _), a, b in zip(alt, res[len(jobs)::2], res[len(jobs) + 1::2]):
        print("      %-20s standing %6d     hanging %6d" % (nm, a[5], b[5]))


def part_busy(tmp):
    print("BUSY. HOW OFTEN IS THERE A STILL MOMENT? (300 s each)")
    e = cc(os.path.join(tmp, "b"), LOOP, extra=("-O2",))
    rows = [("nothing", "hum", 0, 50)] + [("typing, 5 a second, %d mg" % m, "tap", m, 5) for m in (10, 20, 30, 50, 100)] + [("a knock every 2 s, 300 mg", "tap", 300, 0.5)] + \
           [("a beat, %d a minute, 300 mg" % b, "beat", 300, b) for b in (20, 40, 50, 60, 70, 80, 90)] + \
           [("a hum, %g Hz, %d mg" % (f, m), "hum", m, f) for f, m in ((50, 50), (50, 90), (20, 50), (10, 20))]
    with ThreadPoolExecutor(4) as ex:
        res = [[int(x) for x in r.stdout.split()] for r in ex.map(lambda j: run(e, "busy", j[1], j[2], j[3], 300, 38), rows)]
    print("                                    still, share of time     longest wait     LEAPs that find a moment within 10 s")
    for (nm, *_), r in zip(rows, res):
        print("   %-32s %5.1f %%                 %7.1f s         %5.1f %%" % (nm, r[0] / 1e4, r[1] / 1e3, r[2] / 10))
    check(res[0][0] == 1000000, "a quiet table is always still")


def part_wait(tmp):
    print("WAIT. FIRST MOTION OF A LEAP AFTER ITS START (budget 1.5 s, R08)")
    new = cc(os.path.join(tmp, "w"), LOOP)
    d = os.path.join(tmp, "wd")
    os.mkdir(d)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            s = open(os.path.join(FW, f)).read()
            if f == "cubiq_loop.h":
                assert s.count("if (own) L->still.own_until = s[i].t_us + 20000;") == 1
                s = s.replace("if (own) L->still.own_until = s[i].t_us + 20000;", "(void)own;")
            open(os.path.join(d, f), "w").write(s)
    naive = cc(os.path.join(tmp, "wn"), LOOP, inc=d)
    out = {}
    print("   motor shakes the cube by       own motor excused        own motor counted")
    for mg in (0, 50, 100, 150, 200, 250, 300, 400):
        a, b = ([int(x) for x in run(e, "wait", mg).stdout.split()] for e in (new, naive))
        out[mg] = (a, b)
        print("   %3d mg, click %4d mg             %.3f s                  %.3f s" % (mg, 10 * mg, a[1] / 1e6, b[1] / 1e6))
    check(all(out[m][0][1] <= 1330000 for m in (0, 50, 100, 150, 200)), "no extra wait up to 200 mg")
    check(out[150][1][1] > 1500000, "counting the own motor breaks the budget")


def main():
    P = dict(fw=part_fw, mut=part_mut, old=part_old, rock=part_rock, busy=part_busy, wait=part_wait)
    with tempfile.TemporaryDirectory(prefix="cubiq-r38-") as tmp:
        for nm in sys.argv[1:] or P:
            t0 = time.time()
            P[nm](tmp)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d): %s" % (len(FAIL), "; ".join(f[:80] for f in FAIL)))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
