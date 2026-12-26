#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R33: G12 for both directions of spin, slippery feet, and a steeper plunger.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R33.md

    python3 -I scripts/cubiq-r33-two-sided.py            everything (about 90 s on 4 cores)
    python3 -I scripts/cubiq-r33-two-sided.py --derive   parts 1-3 only, prints the windows for cubiq_g12.c

  1 the C launch model equals R32's Python model     2 what the feet do to a JUMP
  3 the spin windows, from a simulated population    4 old rule and new rule on a population neither has seen
  5 plunger angle: grip, JUMP and layout             6 firmware: vectors, fuzz, FSM, mutants, sanitizers, and every
                                                       earlier driver built on the old and the new code
Needs numpy and gcc. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import json
import math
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
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
VEC = os.path.join(ROOT, "docs", "corporate", "cubiq", "g12-v0.2-draft-vectors.json")
R32_COMMIT = "dd06081"
FAIL = []
K_V1 = 2 * 0.132 / 0.010 ** 2                     # one v.1 spring: 132 mJ at 10 mm, armed less for shorter flights
E_LEAP, E_150, E_200 = 0.028, 0.100, 0.132        # J: 41, 151, 200 mm with a centred thrust line
AIM = 0.5                                         # mm ahead of the CoM, proposed (D150 revised)
RATE, FLIGHT, TRAVEL, PITCH, TILT, END, WEND, SPEED, DRIFT, XEND = range(10)
OVER = 45.0
NOM = dict(axis=30.0, mu=0.9, ahead=0.0, M=0.1087, mub=0.15, f0=0.15, feet=0.3, ktip=6e4, I=38.8e-6, e=0.2, t=1.4)


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("   CHECK FAILED:", msg)
    return ok


def load(name, fname):
    s = importlib.util.spec_from_file_location(name, os.path.join(HERE, fname))
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


def arm(E):
    return np.sqrt(2 * np.asarray(E, float) / K_V1)


class Model:
    def __init__(self, exe):
        self.exe = exe

    def __call__(self, E, stroke, **kw):
        p = {**NOM, **kw}
        cols = np.broadcast_arrays(*[np.atleast_1d(np.asarray(v, float)) for v in (
            E, stroke, p["axis"], p["mu"], -np.asarray(p["ahead"], float) * 1e-3, p["M"], p["mub"], p["f0"], p["feet"], p["ktip"], p["I"], p["e"], p["t"])])
        A = np.column_stack(cols)
        parts = [i for i in np.array_split(np.random.default_rng(0).permutation(len(A)), min(len(A), 16)) if len(i)]

        def one(ix):
            txt = "\n".join(" ".join(repr(float(v)) for v in A[i]) for i in ix) + "\n"
            r = subprocess.run([self.exe], input=txt, capture_output=True, text=True, check=True).stdout
            return np.array([l.split() for l in r.splitlines()], float)
        out = np.empty((len(A), 10))
        with ThreadPoolExecutor(4) as ex:
            for ix, r in zip(parts, ex.map(one, parts)):
                out[ix] = r
        check(out[:, DRIFT].max() < 0.003, "free flight is free flight")
        if p["t"] >= 1.4:                            # a tilt is a result only once the cube is at rest
            check(np.abs(out[:, WEND]).max() < 20, "every cube has come to rest")
        else:                                        # flight only: stop after the landing, use spin and flight time
            out[:, [TILT, END, WEND]] = np.nan
            check(out[:, FLIGHT].min() > 0, "every cube has landed")
        return out


def population(seed, n, lo=-1.5, hi=3.5):
    r = np.random.default_rng(seed)
    z = np.clip(r.standard_normal((6, n)), -2.5, 2.5)
    return r, dict(ahead=r.uniform(lo, hi, n), M=0.1087 + 1.5e-3 * z[0], I=38.8e-6 * (1 + 0.07 * z[1]), mub=np.clip(0.15 + 0.05 * z[2], 0, None),
                   f0=np.clip(0.15 + 0.1 * z[3], 0, None), ktip=6e4 * np.exp(0.5 * np.clip(z[4], -2, 2))), 1 + 0.05 * z[5]


def fly(model, r, unit, spring, E, feet=(0.2, 0.4), e=(0.1, 0.25), mu=(0.6, 1.0), t=1.4, idx=None):
    n = len(spring)
    idx = np.arange(n) if idx is None else idx
    kw = dict(mu=r.uniform(*mu, n), feet=r.uniform(*feet, n), e=r.uniform(*e, n))
    jit = 1 + 0.01 * r.standard_normal(n)
    if not len(idx):
        return np.zeros((0, 10))
    return model((E * spring * jit)[idx], arm(E), t=t, **{k: v[idx] for k, v in {**unit, **kw}.items()})


def part1(model):
    print("1. THE C MODEL AGAINST R32's PYTHON MODEL")
    r32 = load("r32", "cubiq-r32-first-leap.py")
    ahead = np.array([2.5, 1.6, 0.0, 0.0, 0.0])
    mu = np.array([0.9, 0.9, 0.9, 0.4, 0.9])
    E = np.array([28, 28, 28, 28, 43]) * 1e-3
    a = r32.leap(E=E, d=-ahead * 1e-3, mu=mu, t_end=0.16)
    b = model(E, 6e-3, ahead=ahead, mu=mu, feet=0.5, t=1.4)
    w = [np.abs(a["rate"] - b[:, RATE]).max(), np.abs(a["foot"] - a["off"] - b[:, FLIGHT]).max(), np.abs(a["x_foot"] - b[:, TRAVEL]).max()]
    print("   5 LEAPs, largest difference: %.1e deg/s, %.1e ms, %.1e mm" % tuple(w))
    check(max(w) < 1e-3, "C model = R32 model")
    j = model(0.104, 10e-3, ahead=[2.5, 2.0, 1.6, 1.0, 0.5, 0.0], feet=0.5)
    pub = [(-79.0, 181.1), (-50.1, 41.6), (-26.2, 8.3), (10.4, 16.2), (40.6, 16.3), (70.4, 16.3)]
    check(all(abs(x[RATE] - p) < 0.06 and abs(x[TILT] - q) < 0.06 for x, (p, q) in zip(j, pub)), "R32's published JUMP table reproduced")
    print("   R32's published 104 mJ JUMP table: reproduced to the last printed digit")


def part2(model):
    print("2. FEET: share of JUMPs that roll over, thrust line 0 to 1 mm ahead of the CoM (17 aims)")
    aims = np.linspace(0, 1, 17)
    F, R = (0.2, 0.3, 0.4, 0.5, 0.6, 0.7), (0.1, 0.2, 0.3, 0.4)
    out = {}
    for nm, E in (("150 mm", E_150), ("200 mm", E_200)):
        g = np.array([(a, f, e) for f in F for e in R for a in aims])
        o = model(E, arm(E), ahead=g[:, 0], feet=g[:, 1], e=g[:, 2])
        s = (o[:, TILT] > OVER).reshape(len(F), len(R), -1).mean(2) * 100
        out[nm] = s
        print("   JUMP %s   bounce e: " % nm + "".join("%7.1f" % e for e in R))
        for f, row in zip(F, s):
            print("      foot grip %.1f       " % f + "".join("%6.0f%%" % v for v in row))
    print("   where the cube stops, mm from the start (largest of the 17 aims and bounce 0.1-0.25 that stay up)")
    print("      foot grip        " + "".join("%7.1f" % f for f in F[:4]))
    for nm, E in (("LEAP 40", E_LEAP), ("JUMP 150", E_150), ("JUMP 200", E_200)):
        g = np.array([(a, f, e) for f in F[:4] for e in (0.1, 0.25) for a in aims])
        o = model(E, arm(E), ahead=g[:, 0], feet=g[:, 1], e=g[:, 2])
        stop = np.where(o[:, TILT] > OVER, 0, o[:, XEND]).reshape(4, -1).max(1)
        print("      %-9s        " % nm + "".join("%7.0f" % v for v in stop))
    check(all(out[k][:2, :2].max() == 0 for k in out), "slippery, dead feet: none rolls")
    check(out["200 mm"][4:].mean() > 20, "gripping feet: many roll")


def rolled(o):
    return o[:, TILT] > OVER


def part3(model, n=3000):
    print("3. SPIN WINDOWS (%d simulated cubes, aim 1.5 mm behind to 3.5 mm ahead, feet grip 0.2-0.4, bounce 0.1-0.25)" % n)
    r, u, s = population(33, n)
    L = fly(model, r, u, s, E_LEAP, t=0.16)
    J = {150: fly(model, r, u, s, E_150), 200: fly(model, r, u, s, E_200)}
    print("   flight ms, 0.1 / 50 / 99.9 %%: LEAP %.0f / %.0f / %.0f, 150 mm %.0f / %.0f / %.0f, 200 mm %.0f / %.0f / %.0f" % tuple(
        v for o in (L, J[150], J[200]) for v in np.percentile(o[:, FLIGHT], [0.1, 50, 99.9])))
    f = np.polyfit(u["ahead"], L[:, RATE], 1)
    print("   LEAP spin = %.1f %+.1f deg/s per mm the line passes ahead" % (f[1], f[0]))
    out = {}
    print("   flown      supports   cubes roll at or below / at or above    window with 1.5x margin")
    for k, o in enumerate((L, J[150], J[200])):
        for i, mm in enumerate((150, 200)):
            bad, x = rolled(J[mm]), o[:, RATE]
            c = np.median(x[~bad])
            lo, hi = x[bad & (x < c)].max(), x[bad & (x > c)].min()
            m, h = (lo + hi) / 2, (hi - lo) / 2 / 1.5
            w = (math.ceil(m - h), math.floor(m + h))
            out[k, i] = w
            print("   %-9s  %d mm        %6.1f / %6.1f deg/s                    %4d to %3d" % (("LEAP", "JUMP 150", "JUMP 200")[k], mm, lo, hi, *w))
    return out, f


def allowed(rates, flights, H, kind=0):
    """Vectorised two-sided rule over the columns (5 samples per cube)."""
    lo1, hi1, lo2, hi2, t0, t1 = H[kind]
    x = rates * 1e3
    mm = np.where((x >= lo2) & (x <= hi2), 200, np.where((x >= lo1) & (x <= hi1), 150, 0))
    odd = (flights * 1e3 < t0) | (flights * 1e3 > t1)
    seen = ~(odd & (mm > 0))
    return np.where(seen.all(0), mm.min(0), 0)          # a refused flight: not yet five samples


def allowed_v1(rates, flights):
    q = np.abs(rates) * 118.848 / flights
    seen = (flights >= 118.848 * 0.85) & (flights <= 118.848 * 1.15)
    w = np.where(seen, q, 0).max(0)
    return np.where(seen.sum(0) == 0, 0, np.where(w <= 25.355, 200, np.where(w <= 34.964, 150, 0)))


def part4(model, H, n=4000):
    print("4. OLD RULE (v0.1) AND NEW RULE (v0.2 DRAFT) ON %d NEW CUBES, 5 LEAPs each, then the longest JUMP allowed" % n)
    cases = (("slippery feet, any aim", {}, (-1.5, 3.5), 1), ("slippery feet, aim 0.5 +- 0.3 mm", {}, (AIM - 0.3, AIM + 0.3), 1),
             ("gripping feet (0.4-0.65), any aim", dict(feet=(0.4, 0.65)), (-1.5, 3.5), 1),
             ("gyro mounted the wrong way round", {}, (-1.5, 3.5), -1), ("tip slips (grip 0.35-0.45)", dict(mu=(0.35, 0.45)), (-1.5, 3.5), 1))
    print("   %-36s rule   cleared for 200 / 150 mm   of those, rolled" % "")
    res = {}
    for j, (nm, kw, band, sign) in enumerate(cases):
        m = n if j < 2 else n // 2
        r, u, s = population(1000 + j, m, *band)
        P = [fly(model, r, u, s, E_LEAP, t=0.16, **kw) for _ in range(5)]
        x, t = np.array([p[:, RATE] for p in P]) * sign, np.array([p[:, FLIGHT] for p in P])
        a1, a2 = allowed_v1(x, t), allowed(x, t, H)
        need2, need1 = np.nonzero((a1 == 200) | (a2 == 200))[0], np.nonzero((a1 == 150) | (a2 == 150))[0]
        bad = {200: np.zeros(m, bool), 150: np.zeros(m, bool)}
        bad[200][need2] = rolled(fly(model, r, u, s, E_200, idx=need2, **kw))
        bad[150][need1] = rolled(fly(model, r, u, s, E_150, idx=need1, **kw))
        for lab, a in (("old", a1), ("new", a2)):
            c2, c1 = a == 200, a == 150
            f2, f1 = int(bad[200][c2].sum()), int(bad[150][c1].sum())
            res[j, lab] = (int(c2.sum()), int(c1.sum()), f2, f1, m)
            tot = c2.sum() + c1.sum()
            print("   %-36s %s    %5.1f %% / %4.1f %%            %4d of %4d  (%.1f %%)" %
                  (nm if lab == "old" else "", lab, 100 * c2.mean(), 100 * c1.mean(), f2 + f1, tot, 100 * (f2 + f1) / max(tot, 1)))
    a, b = res[0, "new"], res[1, "new"]
    clr, fell = a[0] + a[1] + b[0] + b[1], a[2] + a[3] + b[2] + b[3]
    print("   slippery feet, both rows: %d rolled of %d cleared; 95 %% upper limit %.2f %%" % (fell, clr, 100 * (3.0 / clr if fell == 0 else 1)))
    check(fell == 0, "new rule clears no cube that rolls (slippery feet)")
    check(res[0, "old"][2] + res[0, "old"][3] > 50, "old rule clears cubes that roll")
    check((b[0] + b[1]) / b[4] > 0.9, "a well aimed cube is not refused")
    return res


def part5(model):
    print("5. PLUNGER ANGLE (6 mm stroke, spring set for a 40 mm LEAP; JUMP with a 10 mm stroke set for 150 mm)")
    lay = load("r08", "cubiq-r08-layout-pad.py")
    mus = np.arange(0.16, 0.62, 0.02)

    def tune(ax, stroke, goal, hi):
        lo = 0.015
        for _ in range(11):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if model(m, stroke, axis=ax, ahead=AIM)[0, TRAVEL] < goal else (lo, m)
        return (lo + hi) / 2

    def layout(ax, E, dw, corner):
        """As R08 part A (same CoM budget), plus the upper corner of the tilted sleeve, which R08 left out."""
        a, D = math.radians(ax), lay.D_MEAN
        k = 2 * E / 0.006 ** 2 / 1000
        n = lay.G_SHEAR * dw ** 4 / (8 * D ** 3 * k)
        free = (n + 2) * dw + 6 + 1
        C = D / dw
        tau = 8 * k * 6 * D / (math.pi * dw ** 3) * ((4 * C - 1) / (4 * C - 4) + 0.615 / C)
        z = 22.5 + 1 - 12.0
        while (lay.TIP + free + lay.CAP + lay.CLEAR) * math.cos(a) + corner * math.sin(a) > z:
            z += 0.05
        h = lay.com(z)
        edge = -h * math.tan(a) + 3.4 * math.tan(a) + 4 / math.cos(a)
        return free, tau, z, h, lay.HALF_IN - edge - 1.0
    f, tau, z, h, coil = layout(30, 0.043, 0.7, 0)
    f2, _, z2, h2, _ = layout(30, 0.043, 0.7, 4.0)
    print("   R08 layout reproduced: spring %.1f mm free, stator from %.1f mm, CoM %.2f mm; with the sleeve's corner %.1f mm (%.1f mm more)" % (f, z, h, z2, z2 - z))
    check(abs(z - 14.4) < 0.1 and abs(h - 20.56) < 0.05, "R08 layout reproduced")
    print("   angle  spring   least tip grip   flight  | spring wire  stress   stator from  largest coil | JUMP 150: spring  safe aim, mm ahead   width")
    out = {}
    aims = np.arange(-1.5, 3.01, 0.1)
    for ax in (20.0, 25.0, 30.0):
        E = tune(ax, 6e-3, 40.0, 0.09)
        o = model(E, 6e-3, axis=ax, ahead=AIM, mu=mus)
        b = np.nonzero(rolled(o))[0]
        grip = mus[b[-1] + 1] if len(b) else mus[0]
        fr, tau, z, h, coil = layout(ax, E, 0.6, 4.0)
        EJ = tune(ax, 10e-3, 150.0, 0.30)
        g = np.array([(q, f_, e) for f_ in (0.2, 0.3, 0.4) for e in (0.1, 0.25) for q in aims])
        safe = ~rolled(model(EJ, 10e-3, axis=ax, ahead=g[:, 0], feet=g[:, 1], e=g[:, 2])).reshape(6, -1).any(0)
        i = int(np.argmin(np.abs(aims - AIM)))
        lo = hi = i
        while lo > 0 and safe[lo - 1]:
            lo -= 1
        while hi < len(aims) - 1 and safe[hi + 1]:
            hi += 1
        out[ax] = (E, grip, coil, aims[hi] - aims[lo])
        print("   %2.0f     %4.1f mJ     %.2f          %3.0f ms  |  0.6 mm    %4.0f MPa   %4.1f mm     %4.1f mm     |  %3.0f mJ     %4.1f to %4.1f         %.1f mm" %
              (ax, E * 1e3, grip, model(E, 6e-3, axis=ax, ahead=AIM)[0, FLIGHT], tau, z, coil, EJ * 1e3, aims[lo], aims[hi], aims[hi] - aims[lo]))
        check(z + 24 < lay.Z_CEIL - 2, "stator fits under the top face at %.0f deg" % ax)
    check(out[20.0][2] < 24 <= out[25.0][2] and out[20.0][2] > 22, "24 mm coil fits at 25 deg, 22 mm at 20 deg")
    return out


class Ref:
    """Independent reference of the two-sided record, written from the text in R33 section 04."""
    def __init__(self, H):
        self.H, self.s = H, []

    def run(self, cmd):
        p = cmd.split()
        if p[0] == "d":
            self.s = []
            return "reset"
        if p[0] == "q":
            last = self.s[-5:]
            if len(last) < 5:
                return "q 0 G12_pitch_unverified"
            return "q %d %s" % (min(last), "-" if min(last) else "G12_pitch_outside_window")
        k, x, t, sat, con = map(int, p[1:])
        if k not in (0, 1, 2) or t <= 0:
            return "rec 3"
        if con:
            return "rec 2"
        a, b, c, d, t0, t1 = self.H[k]
        mm = 0 if sat else 200 if c <= x <= d and a <= x <= b else 150 if a <= x <= b else 0
        if mm and not t0 <= t <= t1:
            return "rec 1"
        self.s.append(mm)
        return "rec 0"


def cc(out, name, files, inc=FW, extra=()):
    exe = os.path.join(out, name)
    subprocess.run(["gcc", "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", inc, *extra, "-o", exe] +
                   [os.path.join(inc, f) for f in files] + ["-lm"], check=True, capture_output=True, text=True)
    return exe


def talk(exe, cmds, env=None):
    r = subprocess.run([exe, "g12s"], input="\n".join(cmds) + "\n", capture_output=True, text=True, env=env)
    return r.stdout.splitlines() if r.returncode == 0 else ["exit %d" % r.returncode]


CORE = ["cubiq_g12.c", "cubiq_fsm.c"]


def part6(tmp, H):
    print("6. FIRMWARE")
    exe = cc(tmp, "r33", CORE + ["cubiq_r33_test.c"])
    vec = json.load(open(VEC))["vectors"]
    ok = [0, 0]
    for v in vec:
        cmds, want = [s[0] for s in v["steps"]], [s[1] for s in v["steps"]]
        r = Ref(H)
        ok[0] += check([r.run(c) for c in cmds] == want, "vector, reference: " + v["name"])
        ok[1] += check(talk(exe, cmds) == want, "vector, C: " + v["name"])
    print("   vectors: reference %d/%d, C %d/%d" % (ok[0], len(vec), ok[1], len(vec)))
    rnd, cmds = random.Random(20261226), []
    edges = [v for h in H for v in h[:4]]
    for _ in range(200000):
        q = rnd.random()
        k = rnd.choice([0, 0, 1, 2, rnd.randint(-2, 4)])
        t0, t1 = H[k][4:] if k in (0, 1, 2) else (1, 2)
        cmds.append("d" if q < 0.01 else "q" if q < 0.3 else "r %d %d %d %d %d" % (
            k, rnd.choice([rnd.randint(20000, 60000), rnd.choice(edges) + rnd.randint(-2, 2), rnd.randint(-2 ** 31, 2 ** 31 - 1)]),
            rnd.choice([(t0 + t1) // 2, (t0 + t1) // 2, t0 + rnd.randint(-2, 2), t1 + rnd.randint(-2, 2), rnd.randint(-5, 400000)]),
            rnd.random() < 0.01, rnd.random() < 0.02))
    r = Ref(H)
    want = [r.run(c) for c in cmds]
    check(talk(exe, cmds) == want, "fuzz")
    print("   fuzz: %d commands, C against the reference: %s; answers 0 / 150 / 200 mm: %d / %d / %d" % (
        len(cmds), "identical" if talk(exe, cmds) == want else "DIFFERENT", *[sum(w.startswith("q %d " % m) for w in want) for m in (0, 150, 200)]))
    f = subprocess.run([exe, "fsm"], capture_output=True, text=True)
    n = f.stdout.count("ok   ")
    check(f.returncode == 0 and n == 10, "FSM scenarios:\n" + f.stdout)
    print("   FSM scenarios: %d/10" % n)

    # mutants: each must be caught by the vectors or the scenarios
    src = {f_: open(os.path.join(FW, f_)).read() for f_ in os.listdir(FW) if f_.endswith((".c", ".h"))}
    muts = (("lower limit dropped", "cubiq_g12.c", "return v >= w.lo_mdps && v <= w.hi_mdps;", "return v <= w.hi_mdps + 0 * w.lo_mdps;"),
            ("direction ignored", "cubiq_g12.c", "{ return v >= w.lo_mdps", "{ if (v < 0 && v > -INT32_MAX) v = -v; return v >= w.lo_mdps"),
            ("slip refused, not counted", "cubiq_g12.c", "if (mm > 0) return G12_REFUSED_FLIGHT_TIME;", "return G12_REFUSED_FLIGHT_TIME;"),
            ("newest sample only", "cubiq_g12.c", "if (g->range_mm[i] < mm) mm = g->range_mm[i];", "mm = g->range_mm[i];"),
            ("stride counted as LEAP", "cubiq_fsm.c", "if (f->stride_um == 0) f->last_g12", "f->last_g12"),
            ("fall keeps the record", "cubiq_fsm.c", "if (f->g12s) cubiq_g12s_reset(f->g12s);", ""),
            ("rule never asked", "cubiq_fsm.c", "f->g12s ? cubiq_g12s_allowed_mm(f->g12s, &why) : ", ""))
    caught = 0
    for i, (nm, f_, a, b) in enumerate(muts):
        d = os.path.join(tmp, "m%d" % i)
        os.mkdir(d)
        for k, s in src.items():
            check(k != f_ or s.count(a) == 1, "mutant text found: " + nm)
            open(os.path.join(d, k), "w").write(s.replace(a, b) if k == f_ else s)
        m = cc(d, "t", CORE + ["cubiq_r33_test.c"], inc=d)
        hit = subprocess.run([m, "fsm"], capture_output=True).returncode != 0 or any(talk(m, [s[0] for s in v["steps"]]) != [s[1] for s in v["steps"]] for v in vec)
        caught += check(hit, "mutant caught: " + nm)
    print("   mutants caught: %d/%d" % (caught, len(muts)))
    san = cc(tmp, "san", CORE + ["cubiq_r33_test.c"], extra=("-fsanitize=address,undefined", "-fno-sanitize-recover=all", "-g"))
    check(talk(san, cmds[:50000]) == want[:50000] and subprocess.run([san, "fsm"], capture_output=True).returncode == 0, "sanitizers")
    print("   ASan + UBSan: clean" if not any("sanitizers" in x for x in FAIL) else "   ASan + UBSan: REPORTS")

    # every earlier driver, unmodified, on R32's code and on this code
    old = os.path.join(tmp, "old")
    os.mkdir(old)
    for f_ in subprocess.run(["git", "-C", ROOT, "ls-tree", "--name-only", R32_COMMIT + ":firmware/cubiq"], capture_output=True, text=True, check=True).stdout.split():
        open(os.path.join(old, f_), "w").write(subprocess.run(["git", "-C", ROOT, "show", R32_COMMIT + ":firmware/cubiq/" + f_], capture_output=True, text=True, check=True).stdout)
    lib = [f_ for f_ in sorted(os.listdir(old)) if f_.endswith(".c") and not f_.endswith("_test.c")]
    modes, builds = MODES, []
    n = 0

    def both(job):
        name, args, stdin = job
        o = []
        for tag in "on":
            e = os.path.join(tmp, name + tag)
            p = subprocess.run([e, *args], input=stdin, capture_output=True, text=True)
            o.append((p.returncode, re.sub(r'.*sizeof.*', "", p.stdout), p.stderr))
        return job, o
    for name in modes:
        for tag, inc in (("o", old), ("n", FW)):
            t = "cubiq_%s_test.c" % name          # each against its own headers
            check(open(os.path.join(old, t)).read() == open(os.path.join(FW, t)).read(), "driver unchanged: " + t)
            builds.append((name + tag, lib + [t], inc))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda b: cc(tmp, b[0], b[1], inc=b[2]), builds))
    todo = [(k, a, s) for k, v in modes.items() for a, s in v]
    with ThreadPoolExecutor(4) as ex:
        for (name, args, _), (a, b) in ex.map(both, todo):
            good = a == b and a[0] == 0 and len(a[1]) > 0
            check(good, "driver %s %s: same output on old and new code (exit %d, %d bytes)" % (name, args, a[0], len(a[1])))
            n += good
    print("   rule off = R32: %d/%d runs of %d earlier drivers give identical output on the old and the new code" % (n, len(todo), len(modes)))


# one deterministic run or more of every mode of every earlier driver that touches the FSM, the loop or G12
MODES = {
    "r12": [(["fsm"], None), (["g12"], "r 0 18000 118848 0 0\n" * 5 + "q\nr 1 30000 230148 0 0\nq\nr 0 40000 118848 0 0\nq\nd\nq\n")],
    "r13": [(["scen"], None)] + [(["fuzz", str(s), "400"], None) for s in (1, 2, 3)],
    "r14": [(["scen"], None)] + [(["fuzz", str(s), "300"], None) for s in (1, 2)],
    "r16": [(["limits"], None), (["scenarios"], None), (["fuzz", "2000", "7"], None)],
    "r17": [(["scen"], None)] + [(["fuzz", str(s), "300"], None) for s in (1, 2)],
    "r18": [(["scen"], None), (["fuzz", "1", "300"], None)],
    "r19": [(["scen"], None)],
    "r20": [(["scen"], None)],
    "r21": [(["levels"], None), (["scen"], None), (["fuzz", "1", "100000"], None), (["diff", "2", "100000"], None)],
    "r22": [(["clock"], None), (["floor"], None), (["scen"], None), (["fuzz", "1", "100000"], None)],
    "r23": [(["equiv", "2000", "1"], None)],
    "r29": [(["props", "2000", "1"], None)],
    "r30": [(["2000", "1"], None)],
}


def main():
    derive = "--derive" in sys.argv
    with tempfile.TemporaryDirectory(prefix="cubiq-r33-") as tmp:
        exe = os.path.join(tmp, "launch")
        subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-o", exe, os.path.join(HERE, "cubiq-r33-launch.c"), "-lm"], check=True)
        model = Model(exe)
        t = cc(tmp, "c", CORE + ["cubiq_r33_test.c"])
        H = [tuple(map(int, l.split())) for l in subprocess.run([t, "consts"], capture_output=True, text=True, check=True).stdout.splitlines()]
        t0 = time.time()
        lap = lambda: print("   [%.0f s]" % (time.time() - t0), file=sys.stderr)
        part1(model)
        part2(model)
        lap()
        win, _ = part3(model)
        lap()
        for (k, i), w in win.items():
            if not derive:
                check(H[k][2 * i] == w[0] * 1000 and H[k][2 * i + 1] == w[1] * 1000, "firmware window %d/%d is the derived one %s" % (k, i, w))
        if not derive:
            part4(model, H)
            lap()
            part5(model)
            lap()
            part6(tmp, H)
            lap()
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
