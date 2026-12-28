#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R35: the self-correction of R34 (D154) in the firmware, switched off, and what can fool it.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R35.md

    python3 -I scripts/cubiq-r35-trim.py [part ...]      parts: fw old guard one corner rolls stop (default: all)

  fw     cubiq_trim against an independent reference (fuzz), FSM scenarios, mutants, sanitizers, gcc = clang
  old    correction off: every earlier driver, and R33's whole firmware part, on R34's code and on this code
  guard  a slipping tip: what the cube learns with and without the check on spin, and what it does next
  one    the approved cube of R34 section 03 that rolled, flown 2000 times each way
  corner cubes built like that one: how many approved ones roll, as built, corrected, and with D155; G12 judged on the
         five LEAPs before the correction, or on five new ones after it
  rolls  the same for ordinary cubes near an edge of the G12 window (4000 made; 12000 with --full, as in the report)
  stop   where the JUMP 200 ends, with a badly timed flight
Every correction factor in guard to stop is computed by the C code. The launch model is R33's, unchanged.
Parts do not depend on each other and may run side by side. Needs numpy, gcc, clang. Deterministic.
Exits 0 only if all checks pass.
"""
import importlib.util
import math
import os
import random
import subprocess
import sys
import tempfile
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
R34_COMMIT = "ef76f1317"
s_ = importlib.util.spec_from_file_location("r34", os.path.join(HERE, "cubiq-r34-stride-25.py"))
r34 = importlib.util.module_from_spec(s_)
s_.loader.exec_module(r34)
r33, FW = r34.r33, r34.r33.FW
RATE, FLIGHT, XEND = r34.RATE, r34.FLIGHT, r34.XEND
SRC = ["cubiq_g12.c", "cubiq_fsm.c", "cubiq_r35_test.c"]
check, FAIL, FULL = r34.check, r34.FAIL, "--full" in sys.argv
# R34 F259, 25 degrees: LEAP window (150 lo, hi, 200 lo, hi), flight range. Not in the firmware yet (D148).
H25 = [(7000, 49000, 17000, 44000, 98854, 143034)]


def talk(exe, cmds):
    r = subprocess.run([exe, "trim"], input="\n".join(cmds) + "\n", capture_output=True, text=True)
    return r.stdout.splitlines() if r.returncode == 0 else ["exit %d %s" % (r.returncode, r.stderr[-300:])]


class Ref:
    """Independent reference in exact rationals-by-integers, from the text in cubiq_fsm.h."""
    def __init__(self, cfg):
        self.c, self.s = cfg, []

    def ppm(self):
        if len(self.s) < 5:
            return 1000000
        m = sorted(self.s[-5:])[2]
        return max(self.c[5], min(self.c[6], 10 ** 12 // m))

    def run(self, cmd):
        p = cmd.split()
        if p[0] == "d":
            self.s = []
            return "reset"
        if p[0] == "q":
            return "q %d" % self.ppm()
        used, rate, fl, sat, con = map(int, p[1:])
        ok = not sat and not con and used >= 100000 and self.c[1] <= fl <= self.c[2] and self.c[3] <= rate <= self.c[4]
        if ok:
            self.s.append(fl * fl * 10 ** 6 // self.c[0] ** 2 * 10 ** 6 // used)
        return "rec %d" % ok


def learn(exe, flights_ms, rates, used=None, prior=None):
    """The C correction after these LEAPs, one row per LEAP, one column per cube. NaN rate = guard bypassed (30 deg/s)."""
    n = flights_ms.shape[1]
    cmds = []
    for i in range(n):
        cmds.append("d")
        for k, (F, R, U) in enumerate(((prior or (None,) * 3), (flights_ms, rates, used))):
            if F is None:
                continue
            for j in range(len(F)):
                u = 1000000 if U is None else int(U[i])
                cmds.append("r %d %d %d 0 0" % (u, 30000 if R is None else round(R[j, i] * 1000), round(F[j, i] * 1000)))
        cmds.append("q")
    return np.array([int(l[2:]) for l in talk(exe, cmds) if l.startswith("q ")], float)


def fly(model, r, u, s, e0, c, t=1.4, feet=(0.3, 0.4), mu=(0.6, 1.0)):
    n = len(s)
    if not n:
        return np.zeros((0, 10))
    e = np.minimum(e0 * c, r34.E200)
    foot = feet if isinstance(feet, np.ndarray) else r.uniform(*feet, n)
    return model(e * s * (1 + 0.01 * r.standard_normal(n)), r33.arm(e), feet=foot, mu=r.uniform(*mu, n), e=r.uniform(0.1, 0.25, n), t=t, **u)


def take(u, ix):
    return {k: v[ix] for k, v in u.items()}


def part_fw(tmp, exe, model, E):
    print("FW. cubiq_trim AND ITS PLACE IN THE STATE MACHINE")
    cfg = tuple(map(int, subprocess.run([exe, "consts"], capture_output=True, text=True).stdout.split()))
    check(cfg[1:5] == (H25[0][4], H25[0][5], H25[0][0], H25[0][1]), "configuration = R34 F259 windows")
    rnd, cmds = random.Random(35), []
    for _ in range(200000):
        q = rnd.random()
        cmds.append("d" if q < 0.005 else "q" if q < 0.4 else "r %d %d %d %d %d" % (
            rnd.choice([1000000, rnd.randint(800000, 1200000), rnd.randint(-5, 2 ** 31 - 1), rnd.randint(99990, 100010)]) if q < 0.7 else 1000000,
            rnd.choice([30000, 30000, 7000 + rnd.randint(-1, 1), 49000 + rnd.randint(-1, 1), rnd.randint(-2 ** 31, 2 ** 31 - 1)]),
            rnd.choice([rnd.randint(98000, 144000), rnd.randint(98000, 144000), cfg[1] + rnd.randint(-1, 1), cfg[2] + rnd.randint(-1, 1), rnd.randint(-9, 2 ** 40)]),
            rnd.random() < 0.02, rnd.random() < 0.02))
    ref = Ref(cfg)
    want = [ref.run(c) for c in cmds]
    clang = os.path.join(tmp, "clang")
    subprocess.run(["clang", "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", FW, "-o", clang] + [os.path.join(FW, f) for f in SRC] + ["-lm"], check=True)
    san = r33.cc(tmp, "san", SRC, extra=("-fsanitize=address,undefined", "-fno-sanitize-recover=all", "-g"))
    for nm, e in (("gcc", exe), ("clang", clang), ("ASan + UBSan", san)):
        f = subprocess.run([e, "fsm"], capture_output=True, text=True)
        a = check(talk(e, cmds) == want, "fuzz " + nm)
        b = check(f.returncode == 0 and f.stdout.count("ok   ") == 18, "FSM scenarios %s:\n%s" % (nm, f.stdout))
        print("   %-13s fuzz of %d commands %s the reference; FSM scenarios %d/18" % (nm, len(cmds), "equals" if a else "DIFFERS FROM", f.stdout.count("ok   ") if b else -1))
    muts = (("spin not checked", "    if (rate_mdps < c->spin_lo_mdps || rate_mdps > c->spin_hi_mdps) return 0;", "    (void)rate_mdps;"),
            ("used correction forgotten", "s = s * CUBIQ_TRIM_ONE / used_ppm;", "(void)used_ppm;"),
            ("corrects the wrong way", "(int64_t)CUBIQ_TRIM_ONE * CUBIQ_TRIM_ONE / v[CUBIQ_TRIM_N / 2]", "v[CUBIQ_TRIM_N / 2]"),
            ("no limit", "p < m->cfg.lo_ppm ? m->cfg.lo_ppm : p > m->cfg.hi_ppm ? m->cfg.hi_ppm : (int32_t)p", "(int32_t)p"),
            ("past the cam", "return v < top ? v : top;", "return top ? v : top;"),
            ("stride counted", "f->gesture != G_LEAP || f->stride_um != 0) return;", "f->gesture != G_LEAP) return;"),
            ("fall forgotten", "if (f->trim) f->trim->count = f->trim->head = 0;", ""),
            ("strides not corrected", "return trimmed(f, g, cubiq_fsm_stride_level_us(full, f->stride_um));", "return cubiq_fsm_stride_level_us(full, f->stride_um);"),
            ("JUMP 200 not reduced", "v = v * f->trim->cfg.j200_ppm / CUBIQ_TRIM_ONE;", "v += 0;"))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}
    hit = 0
    for i, (nm, a, b) in enumerate(muts):
        d = os.path.join(tmp, "mut%d" % i)
        os.mkdir(d)
        check(src["cubiq_fsm.c"].count(a) == 1, "mutant text found: " + nm)
        for k, v in src.items():
            open(os.path.join(d, k), "w").write(v.replace(a, b) if k == "cubiq_fsm.c" else v)
        m = r33.cc(d, "t", SRC, inc=d)
        hit += check(subprocess.run([m, "fsm"], capture_output=True).returncode != 0 or talk(m, cmds) != want, "mutant caught: " + nm)
    print("   mutants caught: %d/%d" % (hit, len(muts)))


def part_old(tmp, exe, model, E):
    print("OLD. CORRECTION OFF: R33's FIRMWARE PART, COMPARING R34's CODE WITH THIS CODE")
    r33.R32_COMMIT = R34_COMMIT
    r33.MODES["r33"] = [(["fsm"], None), (["consts"], None), (["g12s"], "r 0 45000 112000 0 0\n" * 5 + "q\nd\nq\n")]
    t = r33.cc(tmp, "c33", r33.CORE + ["cubiq_r33_test.c"])
    H = [tuple(map(int, l.split())) for l in subprocess.run([t, "consts"], capture_output=True, text=True, check=True).stdout.splitlines()]
    r33.part6(tmp, H)
    print("   (the line above says R32; here it is R34, and R33's own driver is included)")


def part_guard(tmp, exe, model, E):
    print("GUARD. A TIP THAT SLIPS FOR FIVE LEAPS (oil, dust, wet wood), aim 0.5 +- 0.3 mm")
    print("   tip grip       LEAP flight   spin, median    correction learned: no spin check       with the check")
    n = 400
    keep = {}
    for mu in ((0.6, 1.0), (0.4, 0.45), (0.35, 0.4), (0.3, 0.35), (0.2, 0.3)):
        r, u, s = r34.pop(3501, n, 0.2, 0.8)
        L = [fly(model, r, u, s, E[40], 1.0, t=0.18, mu=mu) for _ in range(5)]
        F, R = np.array([o[:, FLIGHT] for o in L]), np.array([o[:, RATE] for o in L])
        a, b = learn(exe, F, None) / 1e6, learn(exe, F, R) / 1e6
        keep[mu] = (r, u, s, a, b)
        print("   %.2f - %.2f     %5.1f ms      %4.0f deg/s        median %+5.1f %%, most %+5.1f %%          median %+5.1f %%, most %+5.1f %%" % (
            *mu, np.median(F), np.median(R), *[100 * (v - 1) for w in (a, b) for v in (np.median(w), w.max())]))
        if mu[1] <= 0.4:
            check((b == 1).all(), "with the check, nothing is learned from a slipping tip")
    r, u, s, a, b = keep[(0.3, 0.35)]
    print("   then the tip is wiped clean: %d cubes that learned at grip 0.30-0.35" % n)
    res = {}
    for nm, c in (("no spin check", a), ("with the check", b)):
        row = []
        for mm in (40, 150):
            o = fly(model, r, u, s, E[mm], c)
            bad = r33.rolled(o)
            y = o[~bad][:, XEND]
            lim = {40: 60, 150: 201}[mm]
            row += [np.median(y), y.max(), int((y > lim).sum()) + int(bad.sum())]
        res[nm] = row
        print("      %-15s LEAP: median %3.0f, farthest %3.0f mm, past 60 mm or rolled %3d    JUMP 150: median %3.0f, farthest %3.0f mm, past 201 mm or rolled %3d" % (nm, *row))
    check(res["no spin check"][5] >= 10 and res["with the check"][5] == 0, "without the check the cube runs out of table")


def part_one(tmp, exe, model, E):
    print("ONE. THE APPROVED CUBE THAT ROLLED (R34 F263)")
    _, u, s = r34.pop(1035, 3000, 0.0, 1.0)
    i = int(np.argmin(abs(u["ahead"] - 0.791) + abs(s - 1.0652)))
    n = 2000
    U, S = {k: np.full(n, v[i]) for k, v in u.items()}, np.full(n, s[i])
    r = np.random.default_rng(351)
    L = [fly(model, r, U, S, E[40], 1.0, t=0.18, feet=(0.2, 0.4)) for _ in range(5)]
    c = learn(exe, np.array([o[:, FLIGHT] for o in L]), np.array([o[:, RATE] for o in L])) / 1e6
    print("   aim %+.2f mm, spring x%.3f; correction learned %.3f to %.3f" % (u["ahead"][i], s[i], c.min(), c.max()))
    out = []
    for nm, e in (("as built", 1.0), ("corrected", c), ("corrected, 7 % less", 0.93 * c)):
        o = fly(model, r, U, S, E[200], e, feet=(0.2, 0.4))
        out.append(int(r33.rolled(o).sum()))
        print("   JUMP 200, %-20s rolls %4d of %d; spin %.1f deg/s" % (nm, out[-1], n, np.median(o[:, RATE])))
    check(out[0] > 500 and out[1] < out[0] / 4 and out[2] == 0, "correction helps, the 7 % finish it")


def part_corner(tmp, exe, model, E):
    print("CORNER. CUBES MADE LIKE THE ONE THAT ROLLED: aim 0.55-1.05, spring +5 to +12.5 %, inertia +7 to +17 %, feet 0.2-0.4")
    n = 1500
    r, u, _ = r34.pop(3530, n, 0.55, 1.05)
    s = r.uniform(1.05, 1.125, n)
    u["I"] = 38.8e-6 * r.uniform(1.07, 1.175, n)
    followed(exe, model, E, r, u, s, None, 1)


def part_rolls(tmp, exe, model, E):
    print("ROLLS. CUBES NEAR THE EDGE OF THE SELF-CHECK (aim 1 mm behind to 2.5 mm ahead, feet 0.2-0.4)")
    n0 = 12000 if FULL else 4000
    r, u, s = r34.pop(3510, n0, -1.0, 2.5)
    L1 = fly(model, r, u, s, E[40], 1.0, t=0.18, feet=(0.2, 0.4))
    x = L1[:, RATE]
    ix = np.nonzero(((x > 3) & (x < 25)) | ((x > 37) & (x < 53)))[0]
    u, s, L1 = take(u, ix), s[ix], L1[ix]
    print("   %d of %d cubes have a first LEAP within 8 deg/s of an edge; only these are followed" % (len(s), n0))
    followed(exe, model, E, r, u, s, L1, 3)


def followed(exe, model, E, r, u, s, L1, k):
    n = len(s)
    if L1 is None:
        L1 = fly(model, r, u, s, E[40], 1.0, t=0.18, feet=(0.2, 0.4))
    A = [L1] + [fly(model, r, u, s, E[40], 1.0, t=0.18, feet=(0.2, 0.4)) for _ in range(4)]
    Fa, Ra = np.array([o[:, FLIGHT] for o in A]), np.array([o[:, RATE] for o in A])
    c1 = learn(exe, Fa, Ra)
    B = [fly(model, r, u, s, E[40], c1 / 1e6, t=0.18, feet=(0.2, 0.4)) for _ in range(5)]
    Fb, Rb = np.array([o[:, FLIGHT] for o in B]), np.array([o[:, RATE] for o in B])
    c2 = learn(exe, Fb, Rb, used=c1, prior=(Fa, Ra, None))
    okA, okB = r33.allowed(Ra, Fa, H25), r33.allowed(Rb, Fb, H25)
    print("   each approved cube makes %d JUMP%s at its longest approved range" % (k, "s" if k > 1 else ""))
    print("   correction   G12 judged on             JUMP 200    approved 150 / 200    cubes that roll at least once")
    out = {}
    for nm, a, c, g in (("off", okA, np.ones(n), "the five LEAPs"), ("on", okA, c1 / 1e6, "LEAPs before it"), ("on", okB, c2 / 1e6, "five LEAPs after it")):
        for less in ((1.0,) if nm == "off" else (1.0, 0.93)):
            bad = 0
            for mm in (150, 200):
                j = np.nonzero(a == mm)[0]
                m = np.zeros(len(j), bool)
                for _ in range(k):
                    m |= r33.rolled(fly(model, r, take(u, j), s[j], E[mm] * (less if mm == 200 else 1), c[j], feet=(0.2, 0.4)))
                bad += int(m.sum())
                if mm == 200:
                    b200 = int(m.sum())
            out[nm, g[:5], less] = bad
            print("   %-10s   %-24s  %-9s   %4d / %4d            %3d   (%d at 150 mm, %d at 200 mm)" % (
                nm, g, "7 % less" if less < 1 else "full", (a == 150).sum(), (a == 200).sum(), bad, bad - b200, b200))
    check(out["on", "LEAPs", 0.93] <= out["off", "the f", 1.0], "the correction does not add rolling cubes")


def part_stop(tmp, exe, model, E):
    print("STOP. JUMP 200, CORRECTED, 7 % LESS ENERGY, WITH A BADLY TIMED FLIGHT (aim 0.5 +- 0.3, feet 0.3-0.4, 1000 cubes)")
    n = 1000
    r, u, s = r34.pop(3520, n, 0.2, 0.8)
    foot = r.uniform(0.3, 0.4, n)
    L = [fly(model, r, u, s, E[40], 1.0, t=0.18, feet=foot) for _ in range(5)]
    F, R = np.array([o[:, FLIGHT] for o in L]), np.array([o[:, RATE] for o in L])
    z = r.standard_normal(F.shape)
    print("   timing error per flight            stops: sd    median   farthest   past 251 mm   rolled")
    rows = {}
    for nm, sd, bias in (("not corrected, full energy", None, 0), ("1 ms at random", 1, 0), ("4 ms at random", 4, 0), ("always 3 ms short", 1, -3), ("always 6 ms short", 1, -6), ("always 6 ms long", 1, 6)):
        c = np.ones(n) if sd is None else learn(exe, F + sd * z + bias, R) / 1e6
        q = np.random.default_rng(3521)
        o = fly(model, q, u, s, E[200] * (1 if sd is None else 0.93), c, feet=foot)
        bad = r33.rolled(o)
        y = o[~bad][:, XEND]
        rows[nm] = int((y > 251).sum())
        print("   %-32s   %4.1f mm    %4.0f      %4.0f        %4d        %d" % (nm, y.std(), np.median(y), y.max(), rows[nm], bad.sum()))
    check(rows["1 ms at random"] == 0, "a well timed cube stays inside the free table")


def main():
    P = dict(fw=part_fw, old=part_old, guard=part_guard, one=part_one, corner=part_corner, rolls=part_rolls, stop=part_stop)
    want = [a for a in sys.argv[1:] if a != "--full"] or list(P)
    with tempfile.TemporaryDirectory(prefix="cubiq-r35-") as tmp:
        launch = os.path.join(tmp, "launch")
        subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-o", launch, os.path.join(HERE, "cubiq-r33-launch.c"), "-lm"], check=True)
        exe = r33.cc(tmp, "r35", SRC)
        model = r33.Model(launch)
        E = r34.setup(model)
        r34.E200 = E[200]
        for nm in want:
            t0 = time.time()
            P[nm](tmp, exe, model, E)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    bad = FAIL + r33.FAIL
    print("RESULT:", "PASS" if not bad else "FAIL (%d): %s" % (len(bad), "; ".join(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
