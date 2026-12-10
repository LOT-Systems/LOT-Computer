#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R20 verification: stride length and the finish (F169-F175).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md

    python3 -I scripts/cubiq-r20-stride.py [--no-regress]

Parts:
  0. build cubiq_stride.c + cubiq_r20_test.c (with the R19 planner and R18 loop) under gcc and clang
     (-std=c99 -Wall -Wextra -Wpedantic -Werror); scenarios s1-s12 identical and as expected
  1. unit: 1,000,000 random cases, invariants S1-S9, integer flight time against sqrt
  2. F169/F170 stride x finish x shove x fix sigma: 24 rows x 20,000 closed-loop traverses
  3. F171/F172 sensitivity: shortest stride, hop-length scatter, goal distance
  4. an independent Python model of the finish arithmetic (noise-free walk, written from §03)
  5. mutation checks: M14 finish zone removed (re-space every stride), M15 LEAP cap removed
  6. gcc ASan + UBSan on scenarios, unit and two traverse rows; gcc = clang on a traverse row
  7. regression: every R19 file unchanged; scripts/cubiq-r19-traverse.py (and through it R18 -> R13)
Exits 0 only if everything passes. Deterministic.
"""
import json
import math
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R19_COMMIT = "342e0fb"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_r20_test.c"]
FAIL = []
N = 20000


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, extra=(), src_dir=FW):
    exe = os.path.join(out, name)
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src_dir, "-I", FW,
                    *extra, "-o", exe] + [os.path.join(src_dir if s == "cubiq_stride.c" else FW, s) for s in SRC]
                   + ["-lm"], check=True)
    return exe


def run(exe, *args):
    p = subprocess.run([exe, *map(str, args)], capture_output=True, text=True)
    return p.returncode, p.stdout


def lines(out):
    return [json.loads(l) for l in out.splitlines() if l.strip()]


def trav(exe, sigma, stride, finish, shove, goal=200, rng=100000, mn=8000, n=N, seed=20):
    rc, out = run(exe, "trav", n, seed, sigma, stride, finish, shove, goal, rng, mn)
    assert rc == 0, out
    return json.loads(out)


HDR = ("    sigma stride finish shove   arrived p98 path >=15  p50 along p98 along p98 over  flights pivots"
       "  short   mJ   arm s")


def row(sig, stride, fin, sh, d):
    print(f"    {sig / 1000:3.0f}°  {stride:4d}   {'on ' if fin else 'R19'}    {'yes' if sh else 'no '}   "
          f"{d['arrived']:6d}  {d['p98_path_mm']:6.2f}  {d['over15']:4d}   {d['p50_along_mm']:6.2f}    "
          f"{d['p98_along_mm']:6.2f}   {d['p98_overshoot_mm']:6.2f}   {d['flights_p50']:3.0f}/{d['flights_p98']:<3.0f}"
          f" {d['pivots_per_run']:5.2f}  {d['short_per_run']:5.2f} {d['mj_per_run']:6.0f}  {d['arm_s_p50']:5.2f}")


# ------------------------------------------------------------------ independent model of the finish (part 4)
def py_finish(goal_mm, stride_mm, min_mm, finish):
    """Noise-free walk from x = 0 along the track, written from R20 §03 (not from the C)."""
    x, strides = 0.0, []
    for _ in range(100):
        r = goal_mm - x
        if not finish:
            if r < stride_mm / 2:
                break
            L = stride_mm
        else:
            if r < min_mm / 2:
                break
            if r < 2 * stride_mm:
                n = math.ceil(r / stride_mm)
                L = min(stride_mm, max(min_mm, r / n))
            else:
                L = stride_mm
        strides.append(L)
        x += L
    return x - goal_mm, strides


def main():
    regress = "--no-regress" not in sys.argv
    tmp = tempfile.mkdtemp(prefix="cubiq-r20-")
    print("CUBIQ R20 — stride length and the finish")

    print("\n0. BUILD + SCENARIOS")
    g = build("gcc", tmp, "r20_gcc")
    c = build("clang", tmp, "r20_clang")
    _, sg = run(g, "scen")
    _, sc = run(c, "scen")
    check(sg == sc, "scenarios differ between gcc and clang")
    S = {d["scen"]: d for d in lines(sg) if "scen" in d}
    lim = [d for d in lines(sg) if "limits" in d][0]["limits"]
    for k, d in S.items():
        print(f"    {k:32s} {d['act']:14s} stride {d['stride']:6d}  flight {d['flight']:6d} us  limit {d['limit']:6d}"
              f"  turn {d['turn']}")
    print("    limits:", lim)
    exp = {"s1_swing_start": ("swing", 20000), "s2_leap_start": ("swing", 40000),
           "s3_swing_191mm_r19_arrives": ("arrived", 0), "s4_swing_191mm_finish_hops_9": ("swing", 9000),
           "s5_leap_181mm_r19_arrives": ("arrived", 0), "s6_leap_181mm_finish_19": ("swing", 19000),
           "s7_leap_150mm_finish_2x25": ("swing", 25000), "s8_finish_197mm_arrived": ("arrived", 0),
           "s9_finish_past_goal_arrived": ("arrived", 0), "s10_finish_corridor_first": ("stop_corridor", 0),
           "s11_leap_shoved_15deg_pivot": ("pivot", 0), "s12_finish_195mm_min_stride": ("swing", 8000)}
    for k, (act, st) in exp.items():
        check(S[k]["act"] == act and S[k]["stride"] == st, f"scenario {k}: {S[k]['act']} {S[k]['stride']}")
    check(lim["swing20"] == 10002 and lim["hop"] == 11560, "R19 flight limits not reproduced")
    check(lim["leap40"] == 9900 and lim["leap_physics"] == 19653, "LEAP limit: R16 cap 9.9° over physics 19.653°")
    check(S["s2_leap_start"]["flight"] == 117743, "LEAP flight != T_FLIGHT_LEAP_US")

    print("\n1. UNIT")
    rc, out = run(g, "unit", 1000000)
    u = lines(out)[-1]
    print("   ", u)
    check(rc == 0 and u["fails"] == 0, "unit invariants S1-S9")
    check(u["max_flight_err_us"] <= 1.0, "integer flight time within 1 us of sqrt")

    print("\n2. STRIDE x FINISH (200 mm, position blend 0.3, pivot, prediction, tuned gain, gate <= 12°)")
    print(HDR)
    R = {}
    for sig in (1000, 2000, 3000):
        for stride in (20, 40):
            for fin in (0, 1):
                for sh in (0, 1):
                    d = trav(g, sig, stride, fin, sh)
                    R[(sig, stride, fin, sh)] = d
                    row(sig, stride, fin, sh, d)
    for k, d in R.items():
        check(d["arrived"] == N, f"{k}: not all arrived")
    for sig in (1000, 2000, 3000):
        for sh in (0, 1):
            for stride in (20, 40):
                a, b = R[(sig, stride, 0, sh)], R[(sig, stride, 1, sh)]
                check(b["p98_along_mm"] < 0.65 * a["p98_along_mm"], f"finish p98 along {sig} {stride} {sh}")
                check(b["p98_overshoot_mm"] < 0.65 * a["p98_overshoot_mm"], f"finish overshoot {sig} {stride} {sh}")
                check(b["flights_p50"] <= a["flights_p50"] + 1, f"finish costs > 1 flight {sig} {stride} {sh}")
            sw = R[(sig, 20, 1, sh)]
            check(sw["over15"] == 0 and sw["p98_path_mm"] < 9.0, f"swing + finish path {sig} {sh}")
            lp = R[(sig, 40, 1, sh)]
            check(lp["p98_path_mm"] < 12.0, f"LEAP stride p98 path {sig} {sh}")
            if sig <= 2000:
                check(lp["over15"] <= 5, f"LEAP stride >= 15 mm at sigma {sig} {sh}")
            check(R[(sig, 40, 0, 0)]["mj_per_run"] < 0.2 * R[(sig, 20, 0, 0)]["mj_per_run"], "LEAP energy")
    check(R[(3000, 40, 0, 1)]["over15"] > 50, "LEAP at sigma 3 + shove expected to break the 0-run line")

    print("\n3. SENSITIVITY (sigma 2°, no shove)")
    for mn in (6000, 8000, 12000):
        for stride in (20, 40):
            d = trav(g, 2000, stride, 1, 0, mn=mn)
            print(f"    min stride {mn / 1000:4.0f} mm  stride {stride}: p98 along {d['p98_along_mm']:5.2f}  "
                  f"over {d['p98_overshoot_mm']:5.2f}  path {d['p98_path_mm']:5.2f}  >=15 {d['over15']}")
            check(d["p98_along_mm"] < 12.5, f"min {mn} stride {stride}")
    for rng in (50000, 100000, 150000):
        a, b = trav(g, 2000, 20, 0, 0, rng=rng), trav(g, 2000, 20, 1, 0, rng=rng)
        print(f"    hop scatter {rng / 1e4:4.0f} %: p98 along R19 {a['p98_along_mm']:5.2f} -> finish "
              f"{b['p98_along_mm']:5.2f}   overshoot {a['p98_overshoot_mm']:5.2f} -> {b['p98_overshoot_mm']:5.2f}")
        check(b["p98_along_mm"] < a["p98_along_mm"], f"finish helps at scatter {rng}")
    for goal in (140, 150, 190, 210, 500):
        a, b = trav(g, 2000, 20, 0, 0, goal=goal), trav(g, 2000, 20, 1, 0, goal=goal)
        print(f"    goal {goal:3d} mm: p98 along R19 {a['p98_along_mm']:5.2f} -> finish {b['p98_along_mm']:5.2f}"
              f"   mean R19 {a['mean_along_mm']:+6.2f} -> {b['mean_along_mm']:+6.2f}   flights "
              f"{a['flights_p50']:.0f} -> {b['flights_p50']:.0f}")
        check(b["p98_along_mm"] < 8.0, f"finish p98 along at goal {goal}")
        check(abs(b["mean_along_mm"]) < 1.0, f"finish unbiased at goal {goal}")

    print("\n4. INDEPENDENT MODEL (noise-free arithmetic of §03)")
    for goal in (140, 150, 190, 195, 200, 205, 210, 230, 500):
        for stride, fin in ((20, 0), (20, 1), (40, 0), (40, 1)):
            err, st = py_finish(goal, stride, 8, fin)
            if fin:
                check(abs(err) <= 4.0 + 1e-9, f"py finish error goal {goal} stride {stride}: {err}")
            else:
                check(abs(err) <= stride / 2 + 1e-9, f"py R19 error goal {goal} stride {stride}: {err}")
        e19, _ = py_finish(150, 40, 8, 0)
        efin, sfin = py_finish(150, 40, 8, 1)
    print(f"    goal 150, LEAP stride: R19 ends {e19:+.1f} mm; finish ends {efin:+.1f} mm via {sfin}")
    check(abs(e19) == 10 and abs(efin) < 1e-9, "goal 150 LEAP example")
    # the C agrees with the model on the stride the planner picks at each noise-free point
    for goal_mm, x_mm, stride, want in ((200, 191, 20, 9), (200, 181, 40, 19), (200, 150, 40, 25), (200, 195, 20, 8)):
        _, st = py_finish(goal_mm - x_mm, stride, 8, 1)
        check(abs(st[0] - want) < 1e-9, f"py first stride {goal_mm - x_mm} -> {st[0]} (C scenario {want})")

    print("\n5. MUTATIONS")
    src = open(os.path.join(FW, "cubiq_stride.c")).read()
    muts = {
        "M14 finish zone removed": ("int64_t n = r < 2 * (int64_t)s->stride_um ? (r + s->stride_um - 1) / s->stride_um : 0;",
                                    "int64_t n = (r + s->stride_um - 1) / s->stride_um;"),
        "M15 LEAP cap ignored": ("if (s->cap_mdeg > 0 && s->cap_mdeg < l) l = s->cap_mdeg;", ""),
    }
    caught = 0
    for name, (a, b) in muts.items():
        assert a in src, name
        md = os.path.join(tmp, name.split()[0])
        os.makedirs(md, exist_ok=True)
        open(os.path.join(md, "cubiq_stride.c"), "w").write(src.replace(a, b))
        exe = build("gcc", md, "mut", src_dir=md)
        rc, out = run(exe, "unit", 200000)
        _, so = run(exe, "scen")
        hit = rc != 0 or so != sg
        caught += hit
        print(f"    {name}: {'caught' if hit else 'MISSED'}")
    check(caught == len(muts), "mutation not caught")

    print("\n6. SANITIZERS")
    a = build("gcc", tmp, "r20_asan", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"))
    ok = run(a, "scen")[1] == sg and run(a, "unit", 100000)[0] == 0
    ok &= trav(a, 2000, 20, 1, 1, n=2000) == trav(g, 2000, 20, 1, 1, n=2000)
    ok &= trav(a, 3000, 40, 1, 1, n=2000) == trav(g, 3000, 40, 1, 1, n=2000)
    check(ok, "sanitizer build differs or fails")
    check(trav(c, 2000, 40, 1, 1) == R[(2000, 40, 1, 1)], "gcc != clang on a traverse row")
    print("    ASan + UBSan clean; gcc = clang:", "PASS" if ok else "FAIL")

    print("\n7. REGRESSION")
    unchanged = subprocess.run(["git", "-C", ROOT, "diff", "--quiet", R19_COMMIT, "--",
                                "firmware/cubiq/cubiq_nav.c", "firmware/cubiq/cubiq_nav.h",
                                "firmware/cubiq/cubiq_loop.c", "firmware/cubiq/cubiq_loop.h",
                                "firmware/cubiq/cubiq_fsm.c", "firmware/cubiq/cubiq_fsm.h",
                                "firmware/cubiq/cubiq_yaw.c", "firmware/cubiq/cubiq_yaw.h",
                                "firmware/cubiq/cubiq_g12.c", "firmware/cubiq/cubiq_contract.c",
                                "src"]).returncode == 0
    check(unchanged, "an R19 file changed")
    print("    R19 planner, loop, FSM, yaw, G12, contract, app code vs", R19_COMMIT, ":",
          "unchanged" if unchanged else "CHANGED")
    if regress:
        rc = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r19-traverse.py")],
                            capture_output=True, text=True)
        tail = rc.stdout.strip().splitlines()[-1:] if rc.stdout else []
        print("    cubiq-r19-traverse.py:", "PASS" if rc.returncode == 0 else "FAIL", *tail)
        check(rc.returncode == 0, "R19 regression chain")
    else:
        print("    (skipped: --no-regress)")

    print("\nRESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    for f in FAIL:
        print("  -", f)
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
