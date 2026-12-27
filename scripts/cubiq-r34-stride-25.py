#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R34: aim, G12 windows, stopping distance and v.2 strides, all at a 25 degree plunger.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R34.md

    python3 -I scripts/cubiq-r34-stride-25.py [part ...]     parts: law aim trim slip walk (default: all, about 2 min on 4 cores)
    python3 -I scripts/cubiq-r34-stride-25.py --full aim trim       the larger samples quoted in the report (about 3 min)

  law   one v.1 spring; does energy proportional to stride give the stride? flight time against the firmware clock
  aim   G12 windows at 25 degrees from one population, the rule on another, tolerance of the aim
  trim  where approved cubes come to rest against the free table, before and after the cube corrects its own arming
        by (usual LEAP flight time / its own)^2
  slip  a slipping tip with the R33 feet: the test stride (R32 D149) as a guard
  walk  the R23-R30 counter, unchanged firmware, with strides that are wrong by the same share all walk long
Uses the R33 launch model and the R29 walk harness as they are. No firmware is changed. Needs numpy and gcc.
Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import json
import math
import os
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FAIL = []
FULL = "--full" in sys.argv
STRIDES = np.array([8, 10, 15, 20, 25, 30, 35, 40.0])
AIM = 0.5
FREE = {150: 201, 200: 251}                       # mm of free table before a JUMP (contract; + 50 in the FSM at 200 mm)


def load(name, fname):
    s = importlib.util.spec_from_file_location(name, os.path.join(HERE, fname))
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


r33 = load("r33", "cubiq-r33-two-sided.py")
RATE, FLIGHT, TRAVEL, TILT, XEND = r33.RATE, r33.FLIGHT, r33.TRAVEL, r33.TILT, r33.XEND


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("   CHECK FAILED:", msg)
    return ok


def springs(model, axis):
    """One spring: 10 mm of arming lands a 200 mm JUMP; less arming for the others. First touch, feet 0.3, aim 0.5."""
    def tune(goal, K, lo=0.004, hi=0.3):
        for _ in range(18):
            E = (lo + hi) / 2
            st = math.sqrt(2 * E / K) if K else 0.010
            lo, hi = (E, hi) if model(E, st, axis=axis, ahead=AIM)[0, TRAVEL] < goal else (lo, E)
        return (lo + hi) / 2
    e200 = tune(200, None)
    K = 2 * e200 / 0.010 ** 2
    return {40: tune(40, K), 150: tune(150, K), 200: e200}, K


def setup(model, axis=25.0):
    E, K = springs(model, axis)
    r33.K_V1 = K                                  # r33.arm() turns an energy into an arming depth of this spring
    return E


def pop(seed, n, lo, hi, axis=25.0):
    r, u, s = r33.population(seed, n, lo, hi)
    u["axis"] = np.full(n, axis)
    return r, u, s


def part_law(model):
    print("LAW. ENERGY PROPORTIONAL TO STRIDE (the firmware's rule since R21), one v.1 spring")
    clock = 117.743 * np.sqrt(STRIDES / 40)
    for ax in (30.0, 25.0):
        E = setup(model, ax)
        print("   %2.0f deg: LEAP %.1f mJ armed %.1f mm, JUMP 150 %.0f mJ %.1f mm, JUMP 200 %.0f mJ 10.0 mm" % (
            ax, E[40] * 1e3, r33.arm(E[40]) * 1e3, E[150] * 1e3, r33.arm(E[150]) * 1e3, E[200] * 1e3))
        e = E[40] * STRIDES / 40
        print("      stride asked        " + "".join("%7.0f" % v for v in STRIDES) + "  mm")
        rows = {}
        for f in (0.2, 0.3, 0.4, 0.5):
            o = model(e, r33.arm(e), axis=ax, ahead=AIM, feet=f)
            rows[f] = o[:, XEND]
            print("      stops, foot grip %.1f" % f + "".join("%7.1f" % v for v in o[:, XEND]))
            check(o[:, TILT].max() < 15, "strides stay upright")
        ratio = o[:, FLIGHT] / clock
        print("      flight / FSM clock  " + "".join("%7.2f" % v for v in ratio))
        dev = max(np.abs(rows[f] / STRIDES - 1).max() for f in (0.3, 0.4))
        print("      feet 0.3-0.4: worst difference from the stride asked %.0f %%; flight no shorter than %.0f %% of the clock" % (dev * 100, ratio.min() * 100))
        if ax == 25.0:
            check(dev < 0.07, "25 deg: the straight-line rule holds within 7 %")
            check(ratio.min() > 0.85, "25 deg: no stride lands before the turn is over (R16: 85 %)")
        else:
            check(ratio.min() < 0.85, "30 deg: short strides land before the turn is over")
    E = setup(model)
    # spread: what differs between cubes and tables lasts a whole walk; what differs between two strides does not
    n, k = 300, 6
    r, u, s = pop(341, n, AIM - 0.3, AIM + 0.3)
    foot, tip = r.uniform(0.3, 0.4, n), r.uniform(0.6, 1.0, n)
    for st in (10, 20, 40):
        e0 = E[40] * st / 40
        x = []
        for _ in range(k):
            jit = 1 + 0.01 * r.standard_normal(n)
            x.append(model(e0 * s * jit, r33.arm(e0), feet=foot + r.uniform(-0.03, 0.03, n), e=r.uniform(0.1, 0.25, n), mu=tip, **u)[:, XEND])
        x = np.array(x) / st - 1
        m = x.mean(0)
        print("   stride %2d mm, 300 cubes on 300 tables: lasting error mean %+.1f %%, sd %.1f %%, range %+.0f to %+.0f %%; stride to stride sd %.1f %%" % (
            st, m.mean() * 100, m.std() * 100, m.min() * 100, m.max() * 100, x.std(0, ddof=1).mean() * 100))
        check(np.abs(m).max() < 0.25, "lasting stride error inside the range the walk part covers")


def derive(model, E, n=3000):
    r, u, s = pop(34, n, -2.5, 4.0)
    L = r33.fly(model, r, u, s, E[40], t=0.18)
    J = {mm: r33.fly(model, r, u, s, E[mm]) for mm in (150, 200)}
    fit = np.polyfit(u["ahead"], L[:, RATE], 1)
    lims, H = {}, []
    for k, o in (("LEAP", L), ("JUMP 150", J[150]), ("JUMP 200", J[200])):
        row = []
        for mm in (150, 200):
            bad, x = r33.rolled(J[mm]), o[:, RATE]
            c = np.median(x[~bad])
            lo, hi = x[bad & (x < c)].max(), x[bad & (x > c)].min()
            m, h = (lo + hi) / 2, (hi - lo) / 2 / 1.5
            lims[k, mm] = (lo, hi, math.ceil(m - h), math.floor(m + h))
            row += [1000 * math.ceil(m - h), 1000 * math.floor(m + h)]
        t = np.percentile(o[:, FLIGHT], [0.1, 99.9]) * 1000
        H.append((*row, int(t[0] * 0.97), int(t[1] * 1.03)))
    return fit, lims, H


def approve(model, r, u, s, E, H, **kw):
    P = [r33.fly(model, r, u, s, E[40], t=0.18, **kw) for _ in range(5)]
    return r33.allowed(np.array([p[:, RATE] for p in P]), np.array([p[:, FLIGHT] for p in P]), H)


def judge(model, r, u, s, E, a, **kw):
    """Fly each approved cube once at its longest approved JUMP; returns per range (cubes, rolled, stops)."""
    out = {}
    for mm in (150, 200):
        ix = np.nonzero(a == mm)[0]                # each rolling cube is printed: they are the ones to learn from
        o = r33.fly(model, r, u, s, E[mm], idx=ix, **kw)
        bad = r33.rolled(o) if len(ix) else np.zeros(0, bool)
        for i, q in zip(ix[bad], o[bad]) if not kw else ():
            print("      rolled: JUMP %d, aim %+.2f mm, spring x%.3f, friction %.2f, spin %.0f deg/s, pitch at landing %.0f deg" % (
                mm, u["ahead"][i], s[i], u["mub"][i], q[RATE], q[r33.PITCH]))
        out[mm] = (len(ix), int(bad.sum()), o[~bad][:, XEND])
    return out


def part_aim(model):
    print("AIM. G12 WINDOWS AT 25 DEG, 3000 simulated cubes, aim 2.5 mm behind to 4 mm ahead")
    E = setup(model)
    fit, lims, H = derive(model, E)
    print("   LEAP spin = %.1f %+.1f deg/s per mm the line passes ahead" % (fit[1], fit[0]))
    for (k, mm), v in lims.items():
        print("   %-8s supports %d mm: rolls at or below %6.1f / at or above %6.1f deg/s; window with 1.5x margin %4d to %3d" % (k, mm, *v))
    mid = (sum(lims["LEAP", 200][:2]) / 2 - fit[1]) / fit[0]
    print("   middle of the 200 mm window: %.2f mm ahead" % mid)
    check(abs(mid - AIM) < 0.3, "0.5 mm ahead is still the middle")
    clr = fell = 0
    r, u, s = pop(1034, 4000 if FULL else 2000, -2.0, 3.5)
    j = judge(model, r, u, s, E, approve(model, r, u, s, E, H))
    clr += j[150][0] + j[200][0]
    fell += j[150][1] + j[200][1]
    print("   new cubes, any aim:            %4d of %d approved, %d rolled" % (clr, len(s), fell))
    print("   aim 0.5 mm ahead, tolerance    refused   150 mm   200 mm   rolled")
    n = 3000 if FULL else 1000
    for tol in (0.3, 0.5, 0.7):
        r, u, s = pop(1035, n, AIM - tol, AIM + tol)
        a = approve(model, r, u, s, E, H)
        j = judge(model, r, u, s, E, a)
        clr += j[150][0] + j[200][0]
        fell += j[150][1] + j[200][1]
        ref = (a == 0).mean() * 100
        print("      +- %.1f mm                    %4.1f %%   %4.1f %%   %4.1f %%   %d of %d" % (tol, ref, *[100 * j[m][0] / n for m in (150, 200)], j[150][1] + j[200][1], j[150][0] + j[200][0]))
        if tol == 0.3:
            check(ref < 5, "a well aimed cube is not refused")
    print("   all rows: %d rolled of %d approved" % (fell, clr))
    check(fell <= clr / 1000, "the rule approves fewer than 1 in 1000 cubes that roll")
    r, u, s = pop(1036, 2000 if FULL else 1000, -2.0, 3.5)
    a = approve(model, r, u, s, E, H, feet=(0.4, 0.65))
    j = judge(model, r, u, s, E, a, feet=(0.4, 0.65))
    print("   gripping feet (0.4 to 0.65), any aim: %d of %d approved cubes roll" % (j[150][1] + j[200][1], j[150][0] + j[200][0]))


def part_trim(model):
    print("TRIM. WHERE CUBES COME TO REST AT 25 DEG, mm from the start (aim 0.5 +- 0.3 mm, bounce 0.1-0.25)")
    print("      arming energy x (usual / own LEAP flight time)^2, from 5 LEAPs, each timed to 1 ms; never above the 10 mm stroke")
    E = setup(model)
    n = 2000 if FULL else 700

    def go(r, u, s, c, e0, foot, tip, t=1.4):
        e = e0 * c
        return model(e * s * (1 + 0.01 * r.standard_normal(len(s))), r33.arm(e), feet=foot, mu=tip, e=r.uniform(0.1, 0.25, len(s)), t=t, **u)
    r, u, s = pop(2033, 1000, AIM - 0.3, AIM + 0.3)
    usual = np.median(go(r, u, s, np.ones(1000), E[40], r.uniform(0.3, 0.4, 1000), r.uniform(0.6, 1, 1000), 0.18)[:, FLIGHT])
    print("   usual LEAP flight: %.1f ms" % usual)
    print("   foot grip   trim   LEAP error sd, range        JUMP 150 median, farthest, past 201    JUMP 200 median, farthest, past 251   rolled")
    for i, (lo, hi) in enumerate(((0.2, 0.3), (0.3, 0.4))):
        r, u, s = pop(2034 + i, n, AIM - 0.3, AIM + 0.3)
        foot, tip = r.uniform(lo, hi, n), r.uniform(0.6, 1.0, n)
        T = np.mean([go(r, u, s, np.ones(n), E[40], foot, tip, 0.18)[:, FLIGHT] + r.standard_normal(n) for _ in range(5)], 0)
        far = {}
        for nm, c, less in (("no", np.ones(n), 1.0), ("yes", (usual / T) ** 2, 1.0), ("yes*", (usual / T) ** 2, 0.93)):
            x = go(r, u, s, c, E[40], foot, tip)[:, XEND] / 40 - 1
            row, rolls = [x.std() * 100, x.min() * 100, x.max() * 100], 0
            for mm in (150, 200):
                o = go(r, u, s, np.minimum(c * less, 1) if mm == 200 else c, E[mm], foot, tip)
                b = r33.rolled(o)
                rolls += int(b.sum())
                y = o[~b][:, XEND]
                far[nm, mm] = int((y > FREE[mm]).sum())
                row += [np.median(y), y.max(), far[nm, mm]]
            far[nm] = row[0]
            print("   %.1f-%.1f     %-4s   %4.1f %%, %+.0f to %+.0f %%      %8.0f %9.0f %7d of %d      %8.0f %9.0f %7d of %d    %d" % (
                lo, hi, nm, *row[:6], n, *row[6:], n, rolls))
            check(rolls <= 2 * n / 500, "trimming does not make cubes roll")
        check(far["yes"] < 0.7 * far["no"], "the correction shrinks the lasting error")
        check(far["yes", 200] <= far["no", 200] / 3, "the correction removes most overruns")
        if lo == 0.3:
            check(far["yes*", 200] == 0 and far["yes*", 150] == 0, "feet 0.3-0.4, corrected, 7 % less energy for a JUMP 200: no overrun")
    print("   yes* = corrected, and 7 % less energy for the JUMP 200 only")


def part_slip(model):
    print("SLIP. A SLIPPING TIP AT 25 DEG WITH FEET 0.3-0.4 (aim 0.5)")
    E = setup(model)
    mu = np.round(np.arange(0.20, 0.61, 0.05), 2)
    print("   tip grip                     " + "".join("%7.2f" % m for m in mu))
    res = {}
    for st, nm in ((10, "test stride 10 mm"), (20, "stride 20 mm"), (40, "LEAP")):
        e = E[40] * st / 40
        g = [(m, f) for f in (0.3, 0.4) for m in mu]
        o = model(e, r33.arm(e), axis=25.0, ahead=AIM, mu=[x[0] for x in g], feet=[x[1] for x in g])
        tilt, rate = o[:, TILT].reshape(2, -1).max(0), o[:, RATE].reshape(2, -1).max(0)
        res[st] = (tilt, rate)
        print("   %-18s tilt deg  " % nm + "".join("   over" if t > 45 else "%7.0f" % t for t in tilt))
        if st == 10:
            print("   %-18s spin deg/s" % "" + "".join("%7.0f" % v for v in rate))
    over = res[40][0] > 45
    check(over.any() and not over.all() and res[20][0].max() < 45 and res[10][0].max() < 45, "only the LEAP rolls on a slipping tip")
    lo, hi = res[10][1][~over].max(), res[10][1][over].min()
    print("   test stride: spin %.0f deg/s where the LEAP stays up, %.0f where it rolls" % (lo, hi))
    ns = 1500 if FULL else 600
    r, u, s = pop(3034, ns, AIM - 0.3, AIM + 0.3)
    m = r.uniform(0.2, 0.6, ns)
    f = r.uniform(0.3, 0.4, ns)
    e = E[40] / 4
    t = model(e * s, r33.arm(e), feet=f, mu=m, t=0.18, **u)[:, RATE]
    leap = model(E[40] * s, r33.arm(E[40]), feet=f, mu=m, **u)[:, TILT] > 45
    for lim in (150, 100, 80):
        print("   %d cubes, limit %3d deg/s: %3d of %d rolling LEAPs missed, %4.1f %% of good LEAPs refused" % (
            ns, lim, (leap & (t <= lim)).sum(), leap.sum(), 100 * (t[~leap] > lim).mean()))
    check(leap.sum() > 50 and not (leap & (t <= 100)).any(), "a 100 deg/s limit misses no rolling LEAP")


def part_walk(tmp):
    print("WALK. THE R23-R30 COUNTER WITH STRIDES WRONG BY THE SAME SHARE ALL WALK LONG")
    r29 = load("r29", "cubiq-r29-rest-fixes.py")
    src = r29.instrument(os.path.join(tmp, "walk"))
    p = os.path.join(src, "cubiq_r23_test.c")
    t = open(p).read()
    a = "d = len * (1 + gauss() * 0.1);"
    b = "static cubiq_loop L;\n"
    c = '    stuck_dump = getenv('
    for x in (a, b, c):
        check(t.count(x) == 1, "harness edit applies once: " + x.strip())
    t = t.replace(a, "d = len * (1 + r34_err) * (1 + gauss() * r34_sd);").replace(b, b + "static double r34_err = 0, r34_sd = 0.1;\n")
    t = t.replace(c, '    if (getenv("R34_ERR")) r34_err = atof(getenv("R34_ERR"));\n    if (getenv("R34_SD")) r34_sd = atof(getenv("R34_SD"));\n' + c)
    base = r29.build("gcc", r29.instrument(os.path.join(tmp, "base")), os.path.join(tmp, "b"), extra=("-O3",))
    open(p, "w").write(t)
    exe = r29.build("gcc", src, os.path.join(tmp, "w"), extra=("-O3",))
    n = 40000

    def cell(job, exe=exe, n=n):
        (err, sd, look), gap, (st, sg) = job
        env = dict(os.environ, **r29.r27.reader_env(gap, 185)[0], R25_LEG2_UM=str(st), R25_REF_UM="40000", R27_TOF_MM="5.0",
                   R29_LOOK=str(look), R29_START=str(look), R34_ERR=repr(err), R34_SD=repr(sd))
        q = subprocess.run([exe, "counter", str(n), "34", str(sg), "0", "3"], capture_output=True, text=True, env=env)
        return json.loads(q.stdout.splitlines()[-1])
    cells = [(st, sg) for st in (15000, 20000, 30000) for sg in (1000, 2000)]
    with ThreadPoolExecutor(4) as ex:
        same = list(ex.map(lambda e: cell(((0.0, 0.1, 0), 21, cells[3]), exe=e, n=5000), (base, exe)))
        check(same[0] == same[1], "no error = the R29 harness")
        print("   no error, 10 %% scatter = R29's harness: %s" % ("identical" if same[0] == same[1] else "DIFFERENT"))
        rows = [((err, sd, 4), 21) for err, sd in ((0.0, 0.1), (0.0, 0.03), (-0.25, 0.03), (-0.1, 0.03), (0.1, 0.03), (0.25, 0.03))]
        res = list(ex.map(cell, [(k, g, c) for k, g in rows for c in cells]))
    print("   4 fixes at rest, position error 5 mm random, side gap 21 mm; %d walks per row (3 strides x 2 heading errors)" % (n * len(cells)))
    print("   lasting error  scatter    done    stuck  contact  fell   arrival p98, worst cell   flights")
    for i, ((err, sd, _), gap) in enumerate(rows):
        q = res[i * len(cells):(i + 1) * len(cells)]
        S = lambda k: sum(x[k] for x in q)
        st = S("blocked") + S("timeout")
        print("   %+4.0f %%          %2.0f %%     %6d   %4d   %4d    %4d        %5.1f mm              %5.1f" % (
            err * 100, sd * 100, S("done"), st, S("contact"), S("fell"), max(x["p98_arrival_mm"] for x in q), S("flights_per_run") / len(q)))
        check(all(x["inv"] == [0, 0, 0, 0] for x in q), "walk invariants")
        check(max(x["blocked"] + x["timeout"] for x in q) <= 2 * n / 100000 + 1 and S("contact") == 0 and S("fell") == 0, "walk rule at error %+.2f" % err)


def main():
    want = [a for a in sys.argv[1:] if a != "--full"] or ["law", "aim", "trim", "slip", "walk"]
    t0 = time.time()
    with tempfile.TemporaryDirectory(prefix="cubiq-r34-") as tmp:
        exe = os.path.join(tmp, "launch")
        subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-o", exe, os.path.join(HERE, "cubiq-r33-launch.c"), "-lm"], check=True)
        model = r33.Model(exe)
        for nm, f in (("law", part_law), ("aim", part_aim), ("trim", part_trim), ("slip", part_slip)):
            if nm in want:
                f(model)
                print("   [%.0f s]" % (time.time() - t0), file=sys.stderr)
        if "walk" in want:
            part_walk(tmp)
            print("   [%.0f s]" % (time.time() - t0), file=sys.stderr)
    bad = FAIL + r33.FAIL
    print("RESULT:", "PASS" if not bad else "FAIL (%d): %s" % (len(bad), "; ".join(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
