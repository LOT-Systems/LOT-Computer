#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R36: lift-off and landing from the motion sensor (firmware/cubiq/cubiq_air.*), on simulated samples.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R36.md

    python3 -I scripts/cubiq-r36-air.py [part ...]     parts: fw old time board zero slip touch ends learn (default: all)

  fw     cubiq_air against an independent reference (fuzz), FSM scenarios, mutants, sanitizers, gcc = clang
  old    detector off: every earlier driver on R35's code and on this code
  time   flight time and spin, measured against true, for strides, LEAP and JUMP
  board  how stiffly the circuit board must be mounted; sample rate
  zero   a gyroscope that does not read zero at rest: which cubes the self-check then allows to jump
  slip   a slipping tip must still be seen as one
  touch  a finger in the flight path      ends   the table's edge, and a push too weak to leave the table
  learn  the self-correction of R35 fed by the FSM as it was, by cubiq_air, and by the true flight time
The launch model is R33's, with a sensor added (cubiq-r36-imu.h). Parts do not depend on each other and may run side by
side. Needs numpy, gcc, clang. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import os
import random
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
s_ = importlib.util.spec_from_file_location("r35", os.path.join(HERE, "cubiq-r35-trim.py"))
r35 = importlib.util.module_from_spec(s_)
s_.loader.exec_module(r35)
r34, r33, FW = r35.r34, r35.r33, r35.FW
RATE, FLIGHT, XEND = r35.RATE, r35.FLIGHT, r35.XEND
check, FAIL = r35.check, r35.FAIL
R35_COMMIT = "f13c9646f"
PHASE, D_US, D_RATE, SAT, CONTACT, RAW, DECIDED, PEAK, LAG = range(9)
BEST = "1600:16:600:0.03:400:8000"

HOOKS = (("int main(void) {", "int main(int argc, char **argv) {\n    imu_setup(argc, argv);"),
         ("&e, &tend) == 13) {", "&e, &tend) == 13) {\n        if (!imu_launch()) return 1;"),
         ("double N = tz < 0 && !gone ?", "int over = toff >= 0 && x > table_end;\n            double N = tz < 0 && !gone && !over ?"),
         ("Nf = zz < 0 ?", "Nf = zz < 0 && !over ?"),
         ("double mm = gone ? M : mb;", "double mm = gone ? M : mb, tau = t - toff - t_touch;\n            if (toff >= 0 && t_touch > 0 && tau > 0 && tau < 6e-3) {\n"
          "                double u = M_PI / 12e-3 * sin(M_PI * tau / 6e-3);\n                FX += impx * u; FZ += impz * u; T += 0.0225 * impx * u - offx * impz * u;\n            }"),
         ("w += DT * T / I;", "w += DT * T / I;\n            imu_step(t, DT, FX / mm, FZ / mm, T / I, w, c, s);"),
         ("if (quiet > 2500) break;", "(void)quiet;"),
         ('%.6f %.6f\\n"', '%.6f %.6f"'),
         ("drift, x * 1e3);", "drift, x * 1e3);\n        imu_print();\n        puts(\"\");"))


def build(tmp):
    src = open(os.path.join(HERE, "cubiq-r33-launch.c")).read()
    for a, b in HOOKS:
        assert src.count(a) == 1, a
        src = src.replace(a, b)
    src = src.replace("int main(int", '#include "cubiq-r36-imu.h"\nint main(int')
    c, exe = os.path.join(tmp, "flight.c"), os.path.join(tmp, "flight")
    open(c, "w").write(src)
    subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-I", HERE, "-I", FW, "-o", exe, c, os.path.join(FW, "cubiq_air.c"), "-lm"], check=True)
    return exe


class Sensor:
    """Launches with a motion sensor on board. Returns (launch model rows, detector array [set-up, cube, column])."""
    def __init__(self, exe):
        self.exe, self.seed = exe, 1

    def __call__(self, setups, E, stroke, zero=0.0, gain=1.0, touch=(0, 0, 0, 0), edge=9.0, **kw):
        p = {**r33.NOM, "t": 0.18, **kw}
        cols = [E, stroke, p["axis"], p["mu"], -np.asarray(p["ahead"], float) * 1e-3, p["M"], p["mub"], p["f0"], p["feet"], p["ktip"], p["I"], p["e"], p["t"],
                0, zero, gain, *touch, edge]
        A = np.column_stack([np.array(c, float) for c in np.broadcast_arrays(*[np.atleast_1d(np.asarray(v, float)) for v in cols])])
        A[:, 13] = self.seed + np.arange(len(A))
        self.seed += len(A)

        def one(ix):
            txt = "\n".join(" ".join(repr(float(v)) for v in A[i]) for i in ix) + "\n"
            return np.array([l.split() for l in subprocess.run([self.exe, *setups], input=txt, capture_output=True, text=True, check=True).stdout.splitlines()], float)
        out = np.empty((len(A), 10 + 9 * len(setups)))
        parts = [i for i in np.array_split(np.arange(len(A)), 4) if len(i)]
        with ThreadPoolExecutor(4) as ex:
            for ix, r in zip(parts, ex.map(one, parts)):
                out[ix] = r
        return out[:, :10], out[:, 10:].reshape(len(A), len(setups), 9).transpose(1, 0, 2)


def cubes(seed, n, lo=0.2, hi=0.8, mu=(0.6, 1.0)):
    r, u, s = r34.pop(seed, n, lo, hi)
    return r, s, dict(feet=r.uniform(0.3, 0.4, n), mu=r.uniform(*mu, n), e=r.uniform(0.1, 0.25, n), **u)


def err(o, x):
    """Detected minus true, for the flights the detector finished: flight ms, spin deg/s."""
    ok = x[:, PHASE] == 4
    return x[ok, D_US] / 1e3 - o[ok, FLIGHT], x[ok, D_RATE] / 1e3 - o[ok, RATE], ok


class Ref:
    """cubiq_air again, written from the text of cubiq_air.h, on whole lists instead of sample by sample state."""
    def __init__(self, c):
        self.c, self.p, self.s, self.rest = c, 0, [], []
        self.res = (0, 0, 0)

    def feed(self, smp):
        c = self.c
        if self.p == 0:
            self.rest.append(smp[4])
        elif self.p != 4:
            self.s.append(smp)
            self.think()

    def arm(self):
        self.p, self.s, self.pushed, self.mark, self.spin, self.sat, self.con, self.t0, self.hit = 1, [], False, None, [], False, False, None, None

    def think(self):
        c, s = self.c, self.s
        n = c["avg_n"]
        if len(s) < n:
            return
        w = s[-n:]
        m = sum(sum(v[k] for v in w) ** 2 for k in (1, 2, 3))
        if self.p == 1 and not self.pushed:
            self.pushed = m > (c["push_mg"] * n) ** 2
            return
        old, now = w[0], w[-1]
        big = lambda v: v[1] ** 2 + v[2] ** 2 + v[3] ** 2
        if m < (c["free_mg"] * n) ** 2:
            if self.mark is None:
                self.mark = old[0]
                if self.p == 1:
                    self.spin, self.sat = [], False
            if self.p in (1, 2) and old[0] - self.mark >= c["settle_us"]:
                self.spin.append(old[4])
                self.sat |= abs(old[4]) >= c["gyro_max_mdps"]
            if self.p == 1 and now[0] - self.mark >= c["confirm_us"]:
                self.p, self.t0 = 2, self.mark
        else:
            self.mark = None
            if self.p == 2:
                self.p, self.hit, self.peak = 3, now[0], max(map(big, w))
        if self.p == 3:
            self.peak = max(self.peak, big(now))
            if now[0] - self.hit >= c["land_us"]:
                hard = self.peak >= c["land_mg"] ** 2
                self.con |= not hard or (len(self.spin) > 0 and max(self.spin) - min(self.spin) > c["kick_mdps"])
                self.p = 4 if hard else 2

    def q(self):
        tr = lambda a, b: int(a / b) if abs(a) < 2 ** 50 else (abs(a) // b) * (1 if a > 0 else -1)
        if self.p == 0:
            return None
        rate = tr(sum(self.spin), len(self.spin)) - (tr(sum(self.rest), len(self.rest)) if self.rest else 0) if self.spin else 0
        return "%d %d %d %d %d %d" % (self.p, self.p == 2, self.hit - self.t0 - self.c["early_us"] if self.p == 4 else 0, rate, self.sat, self.con)


def draft():
    """CUBIQ_AIR_DRAFT read out of the sources, by field name."""
    import re
    h = open(os.path.join(FW, "cubiq_air.h")).read()
    body = re.sub(r"/\*.*?\*/", "", h[h.index("typedef struct {\n    int32_t avg_n"):h.index("} cubiq_air_cfg;")], flags=re.S)
    names = [n.strip() for l in re.findall(r"int32_t ([^;]+);", body) for n in l.split(",")]
    vals = re.search(r"CUBIQ_AIR_DRAFT = \{([^}]*)\}", open(os.path.join(FW, "cubiq_air.c")).read()).group(1)
    return dict(zip(names, map(int, vals.split(","))))


def streams(n, c):
    """Random throws, clean and absurd, as driver commands and as the reference's answers."""
    rnd, cmds, want = random.Random(36), [], []
    for _ in range(n):
        f = Ref(c)
        cmds += ["i", "e"]
        t, dt = rnd.randint(0, 10 ** 9), rnd.choice([625, 625, 625, 312, 1250, rnd.randint(200, 3000)])
        z = rnd.randint(-9000, 9000)
        plan = [(0, rnd.randint(0, 20), (0, 0, 1000), 0)]
        plan += [(1, rnd.randint(0, 40), (0, 0, 1000), 0), (1, rnd.randint(4, 24), (rnd.randint(-3000, 3000), 0, rnd.randint(1000, 9000)), 0)]
        spin = rnd.choice([30000, rnd.randint(-10 ** 5, 10 ** 5), rnd.randint(-2 * 10 ** 6, 2 * 10 ** 6)])
        for _ in range(rnd.randint(1, 4)):
            plan.append((1, rnd.randint(4, 260), (rnd.randint(-350, 350), 0, rnd.randint(-250, 250)), spin))
            hard = rnd.choice([rnd.randint(500, 7900), rnd.randint(8000, 16000), 8000, 7999])
            plan.append((1, rnd.randint(1, 14), (0, 0, hard), spin + rnd.choice([0, 0, rnd.randint(-20000, 20000)])))
        noise = rnd.choice([0, 5, 60, 900])
        for i, (ph, k, a, g) in enumerate(plan):
            if i == 1:
                cmds.append("a")
                f.arm()
            for _ in range(k):
                v = (t, *[x + rnd.randint(-noise, noise) for x in a], max(-2 * 10 ** 6, min(2 * 10 ** 6, g + z + rnd.randint(-noise, noise))))
                t += dt
                cmds.append("s %d %d %d %d %d" % v)
                f.feed(v)
                if i > 1 and rnd.random() < 0.1:
                    cmds.append("q")
                    want.append(f.q())
        cmds.append("q")
        want.append(f.q())
    return cmds, want


def talk(exe, cmds):
    r = subprocess.run([exe, "air"], input="\n".join(cmds) + "\n", capture_output=True, text=True)
    return r.stdout.splitlines() if r.returncode == 0 else ["exit %d %s" % (r.returncode, r.stderr[-300:])]


SRC = ["cubiq_g12.c", "cubiq_fsm.c", "cubiq_air.c", "cubiq_r36_test.c"]
NSCEN = 18


def part_fw(tmp, S, E):
    print("FW. cubiq_air AND ITS PLACE IN THE STATE MACHINE")
    cmds, want = streams(3000, draft())
    ends = [w.split()[0] for w in want]
    exe = r33.cc(tmp, "gcc36", SRC)
    clang = os.path.join(tmp, "clang36")
    subprocess.run(["clang", "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", FW, "-o", clang] + [os.path.join(FW, f) for f in SRC] + ["-lm"], check=True)
    san = r33.cc(tmp, "san36", SRC, extra=("-fsanitize=address,undefined", "-fno-sanitize-recover=all", "-g"))
    print("   %d samples, %d questions; answers by phase PUSH/FLY/HIT/DONE: %s" % (sum(c[0] == "s" for c in cmds), len(want), "/".join(str(ends.count(k)) for k in "1234")))
    check(min(ends.count(k) for k in "1234") > 100, "the fuzz reaches every phase")
    for nm, e in (("gcc", exe), ("clang", clang), ("ASan + UBSan", san)):
        f = subprocess.run([e, "fsm"], capture_output=True, text=True)
        a = check(talk(e, cmds) == want, "fuzz " + nm)
        check(f.returncode == 0 and f.stdout.count("ok   ") == NSCEN, "FSM scenarios %s:\n%s" % (nm, f.stdout))
        print("   %-13s fuzz %s the reference; FSM scenarios %d/%d" % (nm, "equals" if a else "DIFFERS FROM", f.stdout.count("ok   "), NSCEN))
    A, F, H = "cubiq_air.c", "cubiq_fsm.c", "cubiq_air.h"
    muts = (("lift-off at the newest sample", A, "a->free_t = old->t_us;", "a->free_t = s->t_us;"),
            ("no push needed", A, "a->pushed = m2 > sq((int64_t)c->push_mg * c->avg_n);", "a->pushed = 1;"),
            ("every touch is a landing", A, "a->peak2 >= sq(a->hop ? c->hop_land_mg : c->land_mg)", "a->peak2 >= 0"),
            ("touch not marked", A, "            a->contact = 1;\n            a->phase = AIR_FLY;", "            a->phase = AIR_FLY;"),
            ("spin from the end of the push", A, " && old->t_us - a->free_t >= c->settle_us", ""),
            ("saturation missed", A, "a->saturated = 1;", ""),
            ("kick missed", A, "if (a->n > 0 && (int64_t)a->hi - a->lo > c->kick_mdps) a->contact = 1;", ""),
            ("zero error kept", H, " - (a->rest_n > 0 ? a->rest_sum / a->rest_n : 0)", ""),
            ("bias kept", H, " - a->cfg.early_us", ""),
            ("spin still from the inputs", F, "m.pitch_rate_mdps = cubiq_air_rate_mdps(f->air);", ""),
            ("touch still from the inputs", F, "m.contact = f->air->contact;", ""),
            ("touched, so not a fall", F, "f->air->phase == AIR_FLY && f->air->free_t >= 0", "f->air->phase == AIR_FLY && !f->air->contact"),
            ("no deadline for a silent sensor", F, "f->air->phase == AIR_HIT && !f->overrun", "f->air->phase == AIR_HIT"),
            ("fall not latched", F, "                f->fall_latch = 1;\n                clear_g12(f);\n                f->reason = \"flight_overrun\";\n                go(f, S_SAFE_HOLD, -1);\n            } else { /*",
             "                go(f, S_SAFE_HOLD, -1);\n            } else { /*"),
            ("HOP timed too", F, "(f->gesture == G_HOP && cubiq_air_covers_hop(f->air))", "f->gesture == G_HOP"))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}

    def mutant(job):
        i, (nm, file, a, b) = job
        d = os.path.join(tmp, "mut%d" % i)
        os.mkdir(d)
        for k, v in src.items():
            open(os.path.join(d, k), "w").write(v.replace(a, b) if k == file else v)
        try:
            m = r33.cc(d, "t", SRC, inc=d)
            return nm, src[file].count(a) == 1, subprocess.run([m, "fsm"], capture_output=True, timeout=20).returncode != 0 or talk(m, cmds) != want
        except subprocess.TimeoutExpired:
            return nm, True, True
        except subprocess.CalledProcessError as e:
            return nm, False, "does not build: " + e.stderr[-200:]
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(mutant, enumerate(muts)))
    for nm, found, hit in got:
        check(found, "mutant text found: %s %s" % (nm, hit))
        check(hit is True, "mutant caught: " + nm)
    print("   mutants caught: %d/%d" % (sum(h is True for _, _, h in got), len(muts)))


def part_old(tmp, S, E):
    print("OLD. DETECTOR OFF: EVERY EARLIER DRIVER ON R35's CODE AND ON THIS CODE")
    r33.R32_COMMIT = R35_COMMIT
    r33.MODES["r33"] = [(["fsm"], None), (["consts"], None), (["g12s"], "r 0 45000 112000 0 0\n" * 5 + "q\nd\nq\n")]
    r33.MODES["r35"] = [(["fsm"], None), (["consts"], None), (["trim"], "r 1000000 30000 112000 0 0\n" * 5 + "q\nd\nq\n")]
    t = r33.cc(tmp, "c33", r33.CORE + ["cubiq_r33_test.c"])
    H = [tuple(map(int, l.split())) for l in subprocess.run([t, "consts"], capture_output=True, text=True, check=True).stdout.splitlines()]
    r33.part6(tmp, H)
    print("   (the line above says R32; here it is R35, and R33's and R35's own drivers are included)")


def part_time(tmp, S, E):
    print("TIME. DETECTED AGAINST TRUE (1000 cubes each, board resonance 600 Hz)")
    print("   flight        true, median   time error: median    sd    worst     spin error, worst    known after landing")
    model = S.model
    for mm in (8, 10, 20, 40, 150, 200):
        r, s, kw = cubes(3600 + mm, 1000)
        e0 = E[40] * mm / 40 if mm < 40 else E[mm]
        o, (x,) = S([BEST], e0 * s, r33.arm(e0), t=0.18 if mm <= 40 else 0.36, **kw)
        if mm == 40:
            check(np.abs(o[:, :3] - model(e0 * s, r33.arm(e0), t=0.18, **kw)[:, :3]).max() == 0, "the sensor does not change the flight")
        dt, dr, ok = err(o, x)
        far = np.sort(np.abs(dt))
        print("   %3d mm          %5.1f ms        %+5.2f ms       %4.2f   %5.2f ms     %5.2f deg/s          %2.0f ms%s" % (
            mm, np.median(o[:, FLIGHT]), np.median(dt), dt.std(), far[-1], np.abs(dr).max(), np.median(x[ok, LAG]) / 1e3,
            "" if far[-1] < 5 else "   (%d of 1000 off by more than 5 ms)" % (far > 5).sum()))
        if mm >= 40:
            check(ok.all() and far[-1] < 2 and np.abs(dr).max() < 0.5 and x[:, CONTACT].sum() == 0, "%d mm: every flight timed within 2 ms, spin within 0.5 deg/s, none called touched" % mm)


def part_board(tmp, S, E):
    print("BOARD. HOW STIFFLY THE CIRCUIT BOARD MUST SIT (1000 cubes, damping 3 %)")
    print("   resonance    LEAP: off by > 3 ms   called touched     JUMP 200: off by > 3 ms   called touched")
    f = (100, 150, 200, 250, 300, 400, 500, 600, 800, 1200, 0)
    su = ["1600:16:%d:0.03:400:8000" % v for v in f]
    rows = np.zeros((len(f), 4), int)
    for j, mm in enumerate((40, 200)):
        r, s, kw = cubes(3610 + j, 1000)
        o, d = S(su, E[mm] * s, r33.arm(E[mm]), t=0.18 if mm == 40 else 0.36, **kw)
        for i, x in enumerate(d):
            dt, _, ok = err(o, x)
            rows[i, 2 * j:2 * j + 2] = (~ok).sum() + (np.abs(dt) > 3).sum(), x[:, CONTACT].sum()
    for v, w in zip(f, rows):
        print("   %-10s      %4d of 1000         %4d                %4d of 1000            %4d" % ("%d Hz" % v if v else "rigid", *w))
    check(rows[7:].sum() == 0, "600 Hz and above: nothing lost")
    check(rows[:4].max() > 200, "a loose board blinds the detector")
    print("   one sample instead of an average of 16, and slower sensors (LEAP, 600 Hz board)")
    su = ["1600:1:600:0.03:400:8000", "1600:4:600:0.03:400:8000", "1600:16:600:0.03:400:8000", "800:8:600:0.03:400:8000", "400:4:600:0.03:400:8000"]
    r, s, kw = cubes(3612, 1000)
    o, d = S(su, E[40] * s, r33.arm(E[40]), t=0.18, **kw)
    for v, x in zip(su, d):
        dt, _, ok = err(o, x)
        print("      %4s per second, average of %2s: median %+6.2f ms, sd %5.2f, worst %6.2f, called touched %d" % (*v.split(":")[:2], np.median(dt), dt.std(), np.abs(dt).max(), x[:, CONTACT].sum()))


def part_zero(tmp, S, E):
    print("ZERO. A GYROSCOPE OFF ZERO (3000 cubes, aim 2.5 mm behind to 4 mm ahead, 5 LEAPs each, R34 windows)")
    n = 3000
    r, s, kw = cubes(3620, n, -2.5, 4.0)
    z = r.choice([-1.0, 1.0], n) * r.uniform(2, 8, n)
    T, F, raw, cor = [], [], [], []
    for _ in range(5):
        o, (x,) = S([BEST], E[40] * s * (1 + 0.01 * r.standard_normal(n)), r33.arm(E[40]), zero=z, gain=1 + 0.01 * r.standard_normal(n), t=0.18, **kw)
        T.append(o[:, RATE]); F.append(o[:, FLIGHT]); raw.append(x[:, RAW] / 1e3); cor.append(x[:, D_RATE] / 1e3)
    F = np.array(F)
    ref = r33.allowed(np.array(T), F, r35.H25)
    out = []
    for nm, v in (("as read", raw), ("zero error removed", cor)):
        a = r33.allowed(np.array(v), F, r35.H25)
        out.append((int((a > ref).sum()), int((a < ref).sum())))
        print("   off by 2 to 8 deg/s, %-20s allowed too far: %4d    held back needlessly: %4d    of %d" % (nm, *out[-1], n))
    check(out[1][0] * 10 < out[0][0], "removing the zero error matters")


def part_slip(tmp, S, E):
    print("SLIP. A SLIPPING TIP (1000 LEAPs each)")
    print("   grip            true spin, median   timed within 2 ms    spin right within 2 %    called touched")
    for i, mu in enumerate(((0.6, 1.0), (0.4, 0.45), (0.35, 0.4), (0.3, 0.35), (0.2, 0.3), (0.1, 0.2))):
        r, s, kw = cubes(3630 + i, 1000, mu=mu)
        o, (x,) = S([BEST], E[40] * s, r33.arm(E[40]), t=0.18, **kw)
        dt, dr, ok = err(o, x)
        good = np.abs(dr) < 0.5 + 0.02 * np.abs(o[ok, RATE])
        sound = ok & (x[:, CONTACT] == 0) & (x[:, D_RATE] >= 7000) & (x[:, D_RATE] <= 49000) & (x[:, D_US] >= 98854) & (x[:, D_US] <= 143034)
        wrong = sound & (o[:, RATE] > 51)
        print("   %.2f - %.2f        %4.0f deg/s             %4d                 %4d                   %3d       taken for a sound LEAP by mistake: %d" % (
            *mu, np.median(o[:, RATE]), (np.abs(dt) < 2).sum(), good.sum(), x[:, CONTACT].sum(), wrong.sum()))
        check(wrong.sum() == 0, "no slipping start is taken for a sound one")
        if mu[0] >= 0.3:
            check(ok.all() and x[:, CONTACT].sum() == 0, "a slip is not mistaken for a touch")


def part_touch(tmp, S, E):
    print("TOUCH. A 6 ms PUSH IN FLIGHT (1000 LEAPs each; share marked as touched, and share that would still be learned from)")
    fl = {}
    print("   push                 at 20 %          50 %          80 %          93 % of the flight")
    for i, (J, what) in enumerate(((1, "1 mN s, a brush"), (3, "3 mN s"), (10, "10 mN s, a finger"), (30, "30 mN s, a slap"))):
        for nm, dx, dz in (("side", -1, 0), ("top", 0, -1)):
            cells = []
            for f in (0.2, 0.5, 0.8, 0.93):
                r, s, kw = cubes(3640 + i, 1000)
                own = fl.setdefault(i, None)
                if own is None:
                    own = fl[i] = S.model(E[40] * s, r33.arm(E[40]), t=0.18, **kw)[:, FLIGHT] / 1e3
                o, (x,) = S([BEST], E[40] * s, r33.arm(E[40]), t=0.26, touch=(f * own, dx * J * 1e-3, dz * J * 1e-3, 0.01), **kw)
                ok = x[:, PHASE] == 4
                use = ok & (x[:, CONTACT] == 0) & (x[:, D_RATE] >= 7000) & (x[:, D_RATE] <= 49000) & (x[:, D_US] >= 98854) & (x[:, D_US] <= 143034)
                cells.append((100 * x[:, CONTACT].mean(), 100 * use.mean(), np.median((x[use, D_US] / 125200) ** 2) * 100 - 100 if use.any() else 0))
                if J <= 10 and f <= 0.8:
                    check(not use.any(), "a touch up to 10 mN s, before the last fifth, is never learned from")
            print("   %-18s %-4s" % (what, nm) + "".join("  %3.0f / %3.0f %s" % (a, b, "(%+3.0f %%)" % c if b else "       ") for a, b, c in cells))


def part_ends(tmp, S, E):
    print("ENDS. NO TABLE, NO FLIGHT (500 LEAPs each)")
    for i, ed in enumerate((0.01, 0.02, 0.03)):
        r, s, kw = cubes(3650 + i, 500)
        o, (x,) = S([BEST], E[40] * s, r33.arm(E[40]), t=0.4, edge=ed, **kw)
        n = int(((x[:, PHASE] == 2) & (x[:, CONTACT] == 0)).sum())
        print("   the table ends %2.0f mm ahead: still flying after 0.4 s, untouched: %d of 500" % (ed * 1e3, n))
        check(n == 500, "over the edge is never called a landing")
    for i, q in enumerate((0.02, 0.05, 0.1)):
        r, s, kw = cubes(3660 + i, 500)
        o, (x,) = S([BEST], E[40] * q * s, r33.arm(E[40] * q), t=0.18, **kw)
        use = (x[:, PHASE] == 4) & (x[:, D_US] >= 98854)
        print("   %2.0f %% of the energy: no lift-off seen %3d, short flight %3d, called a full LEAP %d" % (q * 100, (x[:, PHASE] == 1).sum(), (x[:, PHASE] == 4).sum(), use.sum()))
        check(not use.any(), "a weak push is not called a LEAP")


def part_learn(tmp, S, E):
    print("LEARN. R35's CORRECTION, FED THREE WAYS (1000 cubes, aim 0.5 +- 0.3; JUMP 200 with 7 % less energy)")
    exe36 = r33.cc(tmp, "old36", SRC)
    old = lambda fl_us, late: np.maximum(117743, fl_us + late)
    for fl in (105000, 112000, 118500, 125200, 133000):
        for late in (0, 5000):
            got = int(subprocess.run([exe36, "old", str(fl), str(late)], capture_output=True, text=True, check=True).stdout.split()[1])
            check(abs(np.sqrt(got / 1e6) * 125200 - old(fl, late)) < 1100, "the FSM of R35 on real inputs records max(planned, flight + delay): %d %d" % (fl, late))
    print("   the FSM of R35, given only what a sensor can know, records the longer of 117.7 ms and (flight + release delay): checked in C")
    n = 1000
    r, u, s = r34.pop(3670, n, 0.2, 0.8)
    foot = r.uniform(0.3, 0.4, n)
    kw = lambda: dict(feet=foot, mu=r.uniform(0.6, 1.0, n), e=r.uniform(0.1, 0.25, n), **u)
    Fo, Ro, Fd, Rd = [], [], [], []
    for _ in range(5):
        o, (x,) = S([BEST], E[40] * s * (1 + 0.01 * r.standard_normal(n)), r33.arm(E[40]), zero=r.uniform(-5, 5, n), t=0.18, **kw())
        Fo.append(o[:, FLIGHT]); Ro.append(o[:, RATE]); Fd.append(x[:, D_US] / 1e3); Rd.append(x[:, D_RATE] / 1e3)
    Fo, Ro, Fd, Rd = map(np.array, (Fo, Ro, Fd, Rd))
    exe35 = r33.cc(tmp, "r35", r35.SRC)
    truth = r35.learn(exe35, Fo, Ro) / 1e6
    print("   fed by                                 correction: off by, sd / worst    stops: median   farthest   past 251 mm   rolled")
    rows = {}
    for nm, F, R in (("the true flight time", Fo, Ro), ("cubiq_air (R36)", Fd, Rd), ("the FSM of R35, release on time", old(Fo * 1e3, 0) / 1e3, Ro), ("the FSM of R35, release 5 ms late", old(Fo * 1e3, 5000) / 1e3, Ro),
                     ("the FSM of R35, release 5 ms early", old(Fo * 1e3, -5000) / 1e3, Ro)):
        c = r35.learn(exe35, F, R) / 1e6
        o = r35.fly(S.model, np.random.default_rng(3671), u, s, E[200] * 0.93, c, feet=foot)
        bad = r33.rolled(o)
        y = o[~bad][:, XEND]
        rows[nm] = (np.abs(c - truth).max(), (y > 251).sum())
        d = 100 * (c - truth)
        print("   %-38s   %+5.1f %%  %4.1f / %4.1f %%                 %4.0f mm    %4.0f mm      %3d          %d" % (nm, np.median(d), d.std(), np.abs(d).max(), np.median(y), y.max(), rows[nm][1], bad.sum()))
    check(rows["cubiq_air (R36)"][0] < 0.03 and rows["cubiq_air (R36)"][1] == 0, "with cubiq_air the correction is within 3 % of the one from true times")


def main():
    P = dict(fw=part_fw, old=part_old, time=part_time, board=part_board, zero=part_zero, slip=part_slip, touch=part_touch, ends=part_ends, learn=part_learn)
    want = [a for a in sys.argv[1:]] or list(P)
    with tempfile.TemporaryDirectory(prefix="cubiq-r36-") as tmp:
        launch = os.path.join(tmp, "launch")
        subprocess.run(["gcc", "-O2", "-std=gnu99", "-Wall", "-Wextra", "-Werror", "-o", launch, os.path.join(HERE, "cubiq-r33-launch.c"), "-lm"], check=True)
        S = Sensor(build(tmp))
        S.model = r33.Model(launch)
        E = r34.setup(S.model)
        r34.E200 = E[200]
        for nm in want:
            t0 = time.time()
            S.seed = 1000003 * (1 + list(P).index(nm))      # a part gives the same numbers alone or with the others
            P[nm](tmp, S, E)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    bad = FAIL + r33.FAIL
    print("RESULT:", "PASS" if not bad else "FAIL (%d): %s" % (len(bad), "; ".join(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
