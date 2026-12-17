#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R25 verification: the 20 mm weave (R24 D129) and the fixed-length aim law.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R25.md

    python3 -I scripts/cubiq-r25-weave.py [--quick]

Parts:
  0. BUILD + SAME  the R23 harness with the R25 knobs, gcc and clang -Werror; with no knob set (and with
                   R25_REF_UM=0) every counter/equiv output is byte-identical to the R24 tree (git show of
                   R24_COMMIT built side by side). firmware/cubiq diff vs R24 touches only cubiq_nav.{c,h}
                   and the harness.
  1. WEAVE         heading sd, cross-track sd and walk-max swing on leg 2 vs stride {10..40} mm, aim law
                   per hop (ref 0, R05-R24) and per 40 mm (ref 40,000 um, F210), sigma 1.5; and sigma 1 / 2
                   at 20 mm. The weave is the aim law, not the surface (F209).
  2. SIDE          side gap {8, 11.08, 14, 17, 20, 21, 25} mm x sigma {1, 1.5, 2} x ref {0, 40 mm}, 100,000 walks
                   per cell, apron 185 (R24 part 1 geometry). Smallest gap with <= 2 stuck per 100,000 and
                   0 contacts in every cell at that gap and wider: ref 0 -> 25 (R24 D126), ref 40 -> 21 (D130).
  3. REF SWEEP     ref {0, 30, 40, 50, 60, 80} mm at gaps 8 / 11.08 / 17, sigma 1.5: stuck falls, contacts
                   at narrow gaps rise past 40 mm (the trade, F212).
  4. OTHER WALKS   R23 default counter (apron 97.5, gap 11.08) with and without the book; ref 0 vs 40.
  5. PLATFORM      node src/shared/cubiq/walk-apron.ts (adds coneSideGapMm and the fixed-aim profile).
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
R24_COMMIT = "fff53fd6f"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c", "cubiq_r23_test.c"]
QUICK = "--quick" in sys.argv
N = 10000 if QUICK else 100000
NW = 300 if QUICK else 3000
GAPS = [8, 11.08, 14, 17, 20, 21, 25]
SIGMAS = [1000, 1500, 2000]
REF = 40000
FAIL = []
CPU = os.cpu_count() or 4

_spec = importlib.util.spec_from_file_location("r24", os.path.join(HERE, "cubiq-r24-side-clearance.py"))
r24 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r24)
reader_env = r24.reader_env
TH = math.atan2(-47.5, 300)
LEG_DEG = math.degrees(TH)


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, src_dir, out):
    subprocess.run([cc, "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src_dir, "-o", out]
                   + [os.path.join(src_dir, s) for s in SRC] + ["-lm"], check=True)
    return out


def run(exe, args, env=None):
    return subprocess.run([exe] + args, capture_output=True, text=True, env=dict(os.environ, **(env or {}))).stdout


def counter(exe, gap, sigma, ref=0, apron=185, n=N, book=0, extra=None, raw_env=None):
    env = dict(raw_env) if raw_env is not None else dict(reader_env(gap, apron)[0])
    if ref:
        env["R25_REF_UM"] = str(ref)
    env.update(extra or {})
    out = run(exe, ["counter", str(n), "24", str(sigma), str(book), "3"], env)
    return json.loads([l for l in out.splitlines() if l.startswith("{")][0])


def xtrack(x, y):
    dx, dy = x - 600, y - 330
    return -dx * math.sin(TH) + dy * math.cos(TH)


def weave(exe, stride_um, ref, sigma, nw=NW):
    env = dict(reader_env(30, 185)[0])
    env["R25_LEG2_UM"] = str(stride_um)
    if ref:
        env["R25_REF_UM"] = str(ref)
    hs, ys, wm, flights, piv = [], [], [], 0, 0
    for sd in range(1, nw + 1):
        out = run(exe, ["trace", str(sigma), "0", "3", str(sd)], env)
        fl = [json.loads(l) for l in out.splitlines() if l.startswith('{"name":"flight"')]
        flights += sum(1 for f in fl if f["leg"] == 1)
        piv += sum(1 for f in fl if f["leg"] == 1 and f["cmd"] == "pivot")
        d = [(f["h"] - LEG_DEG, xtrack(f["x"], f["y"])) for f in fl if f["leg"] == 1 and 660 < f["x"] < 870]
        if d:
            hs += [a for a, _ in d]
            ys += [b for _, b in d]
            wm.append(max(a for a, _ in d))
    sdv = lambda a: math.sqrt(sum(x * x for x in a) / len(a) - (sum(a) / len(a)) ** 2)
    wm.sort()
    q = lambda p: wm[min(len(wm) - 1, int(p * len(wm)))]
    return {"hsd": sdv(hs), "ysd": sdv(ys), "p99": q(0.99), "p999": q(0.999), "max": wm[-1],
            "leg2_flights": flights / nw, "leg2_pivots": piv / nw}


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r25-")
    print("0. BUILD + SAME")
    gcc = build("gcc", FW, os.path.join(tmp, "r25_gcc"))
    clang = build("clang", FW, os.path.join(tmp, "r25_clang"))
    old_dir = os.path.join(tmp, "r24src")
    os.makedirs(old_dir)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            blob = subprocess.run(["git", "-C", ROOT, "show", "%s:firmware/cubiq/%s" % (R24_COMMIT, f)],
                                  capture_output=True)
            if blob.returncode == 0:
                open(os.path.join(old_dir, f), "wb").write(blob.stdout)
    old = build("gcc", old_dir, os.path.join(tmp, "r24_gcc"))
    print("   gcc + clang -Werror: OK; R24 tree (%s) built alongside" % R24_COMMIT)
    same = 0
    for args in (["counter", str(N // 5), "24", "1500", "0", "3"], ["counter", str(N // 5), "24", "1000", "1", "3"],
                 ["counter", str(N // 5), "24", "2000", "1", "0"], ["counter", str(N // 5), "7", "1500", "0", "2"],
                 ["equiv", str(N // 5), "7"]):
        a = run(old, args)
        for env in ({}, {"R25_REF_UM": "0"}):
            b = run(gcc, args, env)
            same += check(bool(a) and a == b, "R24 == R25 %s %s" % (" ".join(args), env))
    print("   byte-identical to R24 with the knobs unset or ref 0: %d / 10 runs" % same)
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R24_COMMIT, "--", "firmware/cubiq"],
                       capture_output=True, text=True).stdout.split()
    print("   firmware/cubiq changed since R24:", ", ".join(sorted(d)) or "nothing")
    check(set(d) <= {"firmware/cubiq/cubiq_nav.c", "firmware/cubiq/cubiq_nav.h", "firmware/cubiq/cubiq_r23_test.c"},
          "only nav and the harness changed")
    a = counter(gcc, 11.08, 1500, REF, n=N // 5)
    b = counter(clang, 11.08, 1500, REF, n=N // 5)
    check(a == b, "gcc == clang with ref 40 mm")
    print("   gcc == clang at 11.08 mm, ref 40 mm: %s" % ("OK" if a == b else "DIFFER"))

    print("1. WEAVE (leg 2, %d traced walks per row)" % NW)
    rows = [(L, r, 1500) for L in (10000, 15000, 20000, 30000, 40000) for r in (0, REF)]
    rows += [(20000, r, s) for s in (1000, 2000) for r in (0, REF)]
    with ThreadPoolExecutor(CPU) as ex:
        wv = dict(zip(rows, ex.map(lambda j: weave(gcc, *j), rows)))
    print("   stride  aim law     sigma  heading sd  cross-track sd  walk-max swing p99 p99.9 max   flights pivots  cone gap")
    for k in rows:
        w = wv[k]
        print("   %4d mm  %-10s  %4.1f    %5.2f deg   %5.2f mm        %5.2f %5.2f %5.2f deg   %5.1f  %5.2f   %5.1f mm" %
              (k[0] / 1000, "per hop" if not k[1] else "per 40 mm", k[2] / 1000, w["hsd"], w["ysd"], w["p99"],
               w["p999"], w["max"], w["leg2_flights"], w["leg2_pivots"], 107.5 * math.sin(math.radians(w["p999"]))))
    with open(os.path.join(tmp, "weave.json"), "w") as f:
        json.dump({"%d/%d/%d" % k: v for k, v in wv.items()}, f)
    for s in SIGMAS:
        check(wv[(20000, REF, s)]["hsd"] < 0.8 * wv[(20000, 0, s)]["hsd"], "ref 40 cuts the 20 mm weave by > 20 %% s%d" % s)
        check(wv[(20000, REF, s)]["p999"] < wv[(20000, 0, s)]["p999"], "ref 40 lowers the p99.9 swing s%d" % s)
    hs40 = wv[(40000, 0, 1500)]["hsd"]
    check(all(wv[(L, REF, 1500)]["hsd"] <= 1.05 * hs40 for L in (10000, 15000, 20000, 30000)),
          "with ref 40 every stride weaves no more than 40 mm strides (+5 %)")
    # 40 mm strides: the aim length equals the stride except on the re-spaced last two strides (R20 F172)
    check(abs(wv[(40000, REF, 1500)]["hsd"] - hs40) < 0.03 * hs40, "40 mm strides: ref 40 ~= per hop (within 3 %)")

    print("2. SIDE GAP (apron 185, %d walks per cell)" % N)
    jobs = [(g, s, r) for g in GAPS for s in SIGMAS for r in (0, REF)]
    with ThreadPoolExecutor(CPU) as ex:
        res = dict(zip(jobs, ex.map(lambda j: counter(gcc, j[0], j[1], j[2]), jobs)))
    print("   gap mm | stuck per %d: per hop s1.0 s1.5 s2.0 | per 40 mm s1.0 s1.5 s2.0 | contacts (per hop / per 40 mm, max over s)" % N)
    for g in GAPS:
        st = lambda s, r: res[(g, s, r)]["blocked"] + res[(g, s, r)]["timeout"]
        print("   %6.2f |          %6d %6d %6d |           %6d %6d %6d | %4d / %4d" %
              (g, *(st(s, 0) for s in SIGMAS), *(st(s, REF) for s in SIGMAS),
               max(res[(g, s, 0)]["contact"] for s in SIGMAS), max(res[(g, s, REF)]["contact"] for s in SIGMAS)))
    print("   p98 arrival, pivots per walk, flights per walk at 25 mm (s1.5): per hop %.2f mm %.2f %.2f | per 40 mm %.2f mm %.2f %.2f" %
          (res[(25, 1500, 0)]["p98_arrival_mm"], res[(25, 1500, 0)]["pivots_per_run"], res[(25, 1500, 0)]["flights_per_run"],
           res[(25, 1500, REF)]["p98_arrival_mm"], res[(25, 1500, REF)]["pivots_per_run"], res[(25, 1500, REF)]["flights_per_run"]))
    for k, r in res.items():
        check(r["inv"] == [0, 0, 0, 0] and r["fell"] == 0, "invariants/falls %s" % (k,))
    lim = 2 * N // 100000 or 1

    def minimum(ref):
        for g in GAPS:
            if all(res[(g2, s, ref)]["blocked"] + res[(g2, s, ref)]["timeout"] <= lim and res[(g2, s, ref)]["contact"] == 0
                   for g2 in GAPS if g2 >= g for s in SIGMAS):
                return g
    m0, m1 = minimum(0), minimum(REF)
    print("   smallest gap with <= %d stuck and 0 contacts there and wider, every sigma: per hop %s mm, per 40 mm %s mm" % (lim, m0, m1))
    check(m0 == 25, "per hop reproduces R24 D126 (25 mm)")
    check(m1 is not None and m1 < m0, "per 40 mm needs a smaller side gap")
    if not QUICK:
        check(m1 == 21, "per 40 mm minimum side gap = 21 mm (D130)")
    for g in GAPS:  # F212: what the fixed aim costs. Contacts only below 17 mm, never at the D126/D130 gaps.
        if g >= 17:
            check(all(res[(g, s, r)]["contact"] == 0 for s in SIGMAS for r in (0, REF)), "0 contacts at %s mm" % g)
    for g in GAPS:
        for s in SIGMAS:
            a = res[(g, s, 0)]["blocked"] + res[(g, s, 0)]["timeout"]
            b = res[(g, s, REF)]["blocked"] + res[(g, s, REF)]["timeout"]
            check(b <= a, "per 40 mm never more stuck: gap %s s%d" % (g, s))
    with open(os.path.join(tmp, "side.json"), "w") as f:
        json.dump({"%s/%d/%d" % k: v for k, v in res.items()}, f)

    print("3. REF SWEEP (sigma 1.5, %d walks per cell)" % N)
    refs = [0, 30000, 40000, 50000, 60000, 80000]
    sj = [(g, r) for g in (8, 11.08, 17) for r in refs]
    with ThreadPoolExecutor(CPU) as ex:
        sw = dict(zip(sj, ex.map(lambda j: counter(gcc, j[0], 1500, j[1]), sj)))
    print("   ref mm | gap 8: stuck contact | gap 11.08: stuck contact | gap 17: stuck | pivots  p98 mm")
    for r in refs:
        a, b, c = sw[(8, r)], sw[(11.08, r)], sw[(17, r)]
        print("   %4s   |   %6d  %6d      |   %6d  %6d          |  %6d     | %5.2f  %5.2f" %
              (r // 1000 or "hop", a["blocked"] + a["timeout"], a["contact"], b["blocked"] + b["timeout"], b["contact"],
               c["blocked"] + c["timeout"], c["pivots_per_run"], c["p98_arrival_mm"]))
    check(sw[(8, 80000)]["contact"] > sw[(8, 40000)]["contact"] > sw[(8, 0)]["contact"],
          "a longer aim length trades stops for contacts at a narrow gap")
    check(sw[(11.08, 40000)]["contact"] >= sw[(11.08, 0)]["contact"], "F212: the fixed aim adds contacts at 11.08 mm (reported, not hidden)")
    check(sw[(17, 40000)]["blocked"] + sw[(17, 40000)]["timeout"] < (sw[(17, 0)]["blocked"] + sw[(17, 0)]["timeout"]) / 10,
          "ref 40: at 17 mm at least 10x fewer stuck walks")

    print("4. OTHER WALKS (R23 default counter: apron 97.5, gap 11.08; %d walks)" % N)
    for book in (0, 1):
        for s in (1000, 2000):
            a = counter(gcc, 0, s, 0, n=N, book=book, raw_env={})
            b = counter(gcc, 0, s, REF, n=N, book=book, raw_env={})
            sa, sb = a["blocked"] + a["timeout"], b["blocked"] + b["timeout"]
            print("   book %d s%.1f: stuck %6d -> %6d, thumps/walk %.3f -> %.3f, pivots %.2f -> %.2f, contacts %d -> %d, p98 %.2f -> %.2f" %
                  (book, s / 1000, sa, sb, a["thumps_per_run"], b["thumps_per_run"], a["pivots_per_run"], b["pivots_per_run"],
                   a["contact"], b["contact"], a["p98_arrival_mm"], b["p98_arrival_mm"]))
            ok = (sb < sa) if not book else (sa == sb == N)  # the book blocks every walk by design (UC22)
            check(ok and b["inv"] == [0, 0, 0, 0] and b["fell"] == 0, "R23 counter book %d s%d" % (book, s))

    print("5. PLATFORM (walk-apron.ts)")
    p = subprocess.run(["node", os.path.join(ROOT, "src", "shared", "cubiq", "walk-apron.ts")], capture_output=True, text=True)
    print("  ", p.stdout.strip().replace("\n", "\n   "))
    check(p.returncode == 0, "walk-apron.ts self-test")

    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
