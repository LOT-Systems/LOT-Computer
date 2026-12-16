#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R24 verification: side clearance beside a leg (R23 D123's open number) and the
platform walk check (src/shared/cubiq/walk-apron.ts). Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R24.md

    python3 -I scripts/cubiq-r24-side-clearance.py [--quick]

Parts:
  0. BUILD       the UNCHANGED R23 harness (firmware/cubiq/cubiq_r23_test.c) under gcc and clang
  1. SIDE        Use Case 22 counter with a 185 mm apron (R23 D123, so no walk is stuck at the bend),
                 card reader moved sideways: clearance {4 .. 25} mm x sigma {1, 1.5, 2} deg x {R21, R23},
                 100,000 walks per cell (gcc). Contacts per cell. gcc == clang on the 11.08 mm cells.
  1b. DECOUPLE   each R23 part-3 apron row re-run as is and with the same side gap at a 185 mm apron:
                 the stuck rate follows the side gap, not the apron, from 110 mm up (F206)
  1c. WEAVE      heading deviation per landing on leg 1 (40 mm strides) and leg 2 (20 mm), and the largest
                 deviation toward the side per walk: the runway cone (85 + 22.5) sin(weave) (F205)
  2. PLATFORM    node src/shared/cubiq/walk-apron.ts self-test: the R23 counter geometry gives apron 97.5 mm
                 and side gap 11.08 mm (swept band; the harness label 11.5 was taken at the wrong x), the
                 D123/D126 counter passes at 25 mm and fails D126 only at 20 mm, every R23 apron row is classified as the R23 data say.
  3. UNCHANGED   git diff R23 (51cccce) -- firmware/cubiq: empty.
Exits 0 only if everything passes. Deterministic.
"""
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
R23_COMMIT = "51cccce"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c", "cubiq_r23_test.c"]
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
CLEAR = [4, 6, 8, 11.08, 14, 17, 20, 25, 30]
SIGMAS = [1000, 1500, 2000]
FAIL = []


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out):
    subprocess.run([cc, "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", FW, "-o", out]
                   + [os.path.join(FW, s) for s in SRC] + ["-lm"], check=True)
    return out


LEG_L = math.hypot(300.0, 47.5)   # leg 2: (600, 330) -> (900, 282.5)


def reader_env(gap, apron):
    """Place the card reader so that its near corner is `gap` mm from the swept band (45 mm wide) of a cube
    on leg 2, and `apron` mm ahead of the cube's front face at the bend (R23 harness knobs, unchanged)."""
    x0 = 600 + 22.5 + apron
    y0 = 330 + ((gap + 22.5) * LEG_L - (x0 - 600) * 47.5) / 300.0
    return {"R23_CLEAR_MM": "%.4f" % (y0 - 333.49), "R23_APRON_MM": "%.4f" % apron}, x0, y0


def axis_gap(x0, y0):
    """The harness footprint is an axis-aligned 45 mm square: its gap to the corner on the nominal path."""
    return y0 - (330 - 47.5 * (x0 - 22.5 - 600) / 300.0 + 22.5)


def cell(exe, clear, sigma, variant, n=N, apron=185):
    env = dict(os.environ, **reader_env(clear, apron)[0])
    p = subprocess.run([exe, "counter", str(n), "24", str(sigma), "0", str(variant)],
                       capture_output=True, text=True, env=env)
    return json.loads([l for l in p.stdout.splitlines() if l.startswith("{")][0])


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r24-")
    print("0. BUILD")
    gcc = build("gcc", os.path.join(tmp, "r23_gcc"))
    clang = build("clang", os.path.join(tmp, "r23_clang"))
    print("   gcc + clang, -Werror: OK (harness unchanged since R23)")

    e, x0, y0 = reader_env(11.0817, 97.5)
    print("   R23 default reader corner (720, 345): swept gap 11.08 mm, axis-aligned gap %.2f mm, "
          "R23 label 11.5 mm" % axis_gap(720, 345))
    check(abs(x0 - 720) < 1e-6 and abs(y0 - 345) < 1e-3, "reader_env reproduces the R23 default corner")
    print("1. SIDE CLEARANCE (apron 185 mm, %d walks per cell)" % N)
    jobs = [(c, s, v) for c in CLEAR for s in SIGMAS for v in (0, 3)]
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        res = dict(zip(jobs, ex.map(lambda j: cell(gcc, *j), jobs)))
    print("   swept gap = clearance as the platform measures it (walk-apron.ts); axis gap at apron 185 = "
          "swept - %.2f mm" % (CLEAR[0] - axis_gap(*reader_env(CLEAR[0], 185)[1:])))
    print("   clear mm | contacts per %d walks: R21 s1.0 s1.5 s2.0 | R23 s1.0 s1.5 s2.0 | R23 s2.0 arrive"
          % N)
    for c in CLEAR:
        r21 = [res[(c, s, 0)]["contact"] for s in SIGMAS]
        r23 = [res[(c, s, 3)]["contact"] for s in SIGMAS]
        print("   %7.1f  |      %5d %5d %5d     |     %5d %5d %5d   | %6d" %
              (c, *r21, *r23, res[(c, 2000, 3)]["done"]))
    for c in CLEAR:
        for s in SIGMAS:
            for v in (0, 3):
                r = res[(c, s, v)]
                check(r["inv"] == [0, 0, 0, 0], "invariants clear %s s%d v%d" % (c, s, v))
                check(r["fell"] == 0, "falls clear %s s%d v%d" % (c, s, v))
    first_zero = None
    for c in CLEAR:
        if all(res[(c2, s, v)]["contact"] == 0 for c2 in CLEAR if c2 >= c for s in SIGMAS for v in (0, 3)):
            first_zero = c
            break
    print("   smallest clearance with 0 contacts at it and every wider one, all cells:", first_zero)
    check(first_zero is not None, "some clearance gives 0 contacts")
    with open(os.path.join(tmp, "side.json"), "w") as f:
        json.dump({"%s/%d/%d" % k: v for k, v in res.items()}, f)
    # compiler agreement on the R23 default clearance
    for s in SIGMAS:
        a, b = cell(gcc, 11.08, s, 3, n=N // 5), cell(clang, 11.08, s, 3, n=N // 5)
        check(a == b, "gcc == clang at 11.08 mm s%d" % s)
    print("   gcc == clang at 11.08 mm: %s" % ("OK" if not FAIL else "see FAIL"))
    print("   (side.json in %s)" % tmp)

    print("1b. DECOUPLING R23 F199 (sigma 1.5, R23 variant, %d walks per cell)" % N)
    print("   R23 part 3 moved the reader along x with y0 fixed at 345: the side gap to leg 2 grew with the apron.")
    print("   Each R23 row is re-run as is ('orig') and with the SAME side gap at a 185 mm apron.")
    gap_of = lambda x0, y0: ((x0 - 600) * 47.5 + (y0 - 330) * 300) / LEG_L - 22.5
    rows = [(a, gap_of(622.5 + a, 345)) for a in (97.5, 110, 125, 140, 155, 170, 185)]

    def dec(j):
        a, g, which = j
        env = {"R23_APRON_MM": str(a)} if which == "orig" else reader_env(g, 185)[0]
        p = subprocess.run([gcc, "counter", str(N), "24", "1500", "0", "3"], capture_output=True, text=True,
                           env=dict(os.environ, **env))
        return json.loads([l for l in p.stdout.splitlines() if l.startswith("{")][0])
    djobs = [(a, g, w) for a, g in rows for w in ("orig", "a185")]
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        dres = dict(zip(djobs, ex.map(dec, djobs)))
    print("   R23 apron  side gap   stuck orig   stuck at apron 185 (same side gap)")
    for a, g in rows:
        so = dres[(a, g, "orig")]["blocked"] + dres[(a, g, "orig")]["timeout"]
        s1 = dres[(a, g, "a185")]["blocked"] + dres[(a, g, "a185")]["timeout"]
        print("   %7.1f   %7.2f   %9d   %9d" % (a, g, so, s1))
        if a >= 110:
            check(abs(so - s1) <= 4 * math.sqrt(max(so, s1, 1)) + 5,
                  "apron %s: stuck rate set by the side gap (orig vs apron 185 within 4 sigma)" % a)
    o, s1 = (dres[(97.5, rows[0][1], k)] for k in ("orig", "a185"))
    check(o["blocked"] > s1["blocked"], "at 97.5 mm the apron itself adds stuck walks")

    print("1c. HEADING WEAVE (trace mode, reader 30 mm beside leg 2, R23 variant, %d walks per sigma)" % (300 if QUICK else 3000))
    nw = 300 if QUICK else 3000

    def weave(sig):
        env = dict(os.environ, **reader_env(30, 185)[0])
        out = {0: [], 1: []}
        wmax = []
        for sd in range(1, nw + 1):
            p = subprocess.run([gcc, "trace", str(sig), "0", "3", str(sd)], capture_output=True, text=True, env=env)
            fl = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{"name":"flight"')]
            d0 = [f["h"] for f in fl if f["leg"] == 0 and 470 < f["x"] < 570]
            d1 = [f["h"] - math.degrees(math.atan2(-47.5, 300)) for f in fl if f["leg"] == 1 and 660 < f["x"] < 870]
            out[0] += d0
            out[1] += d1
            if d1:
                wmax.append(max(d1))
        sd_ = lambda a: math.sqrt(sum(x * x for x in a) / len(a) - (sum(a) / len(a)) ** 2)
        wmax.sort()
        return sd_(out[0]), sd_(out[1]), wmax[int(0.99 * len(wmax))], wmax[min(len(wmax) - 1, int(0.999 * len(wmax)))], wmax[-1]
    with ThreadPoolExecutor(max_workers=3) as ex:
        wv = dict(zip(SIGMAS, ex.map(weave, SIGMAS)))
    print("   sigma   leg-1 sd (40 mm)   leg-2 sd (20 mm)   leg-2 walk max toward the side: p99  p99.9  max (deg)")
    for sg in SIGMAS:
        a, b, p99, p999, mx = wv[sg]
        print("   %4.1f      %5.2f              %5.2f                        %5.2f  %5.2f  %5.2f" %
              (sg / 1000, a, b, p99, p999, mx))
        print("         runway-cone side gap (85 + 22.5) sin(p99.9) = %.1f mm" % (107.5 * math.sin(math.radians(p999))))
    check(all(wv[s][1] > wv[s][0] for s in SIGMAS), "20 mm strides weave more than 40 mm strides")

    print("2. PLATFORM CHECK (walk-apron.ts)")
    p = subprocess.run(["node", os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts")],
                       capture_output=True, text=True)
    print("  ", p.stdout.strip().replace("\n", "\n   "))
    check(p.returncode == 0, "walk-apron.ts self-test")

    print("3. UNCHANGED")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--stat", R23_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.strip()
    check(d == "", "firmware/cubiq unchanged since R23")
    print("   git diff %s -- firmware/cubiq: %s" % (R23_COMMIT, "empty" if not d else d))

    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
