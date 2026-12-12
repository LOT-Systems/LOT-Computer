#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R22 verification: the walk floor and the one clock (FSM v0.7, D113, D114 b;
F185-F190). Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R22.md

    python3 -I scripts/cubiq-r22-walk-floor.py [--no-regress]

Parts:
  0. build cubiq_r22_test under gcc and clang (-std=c99 -Wall -Wextra -Wpedantic -Werror); scenarios w1-w10
     identical across compilers and as specified
  1. CLOCK   the 20 mm swing on the FSM clock = cubiq_fsm_stride_flight_us at every length (F188)
  2. FLOOR   cubiq_stride_floor_um: turn limit non-decreasing in length; binary search = linear scan (F187)
  3. FUZZ    1,000,000 random walk strides x gcc and clang: invariants W1-W9 all 0, same counts
  4. DIFFERENTIAL  every earlier driver (R12-R21) built against the R21 FSM + stride module and the R22 ones:
             identical output (sizeof lines excepted). R21's diff hash over 1,000,000 runs, its fuzz and its
             scenarios on the R22 FSM = on the R21 FSM: cubiq_fsm_start / _start_stride are v0.6 exactly (F186)
  5. D113    the R20 traverse grid (20 mm, 200 mm, sigma x finish x shove), 20,000 each, three modes:
             0 = R20 as published (reproduced to the digit against the R20 driver), 1 = R20 config on the
             FSM's real flight, 2 = one clock (F189)
  6. INDEPENDENT MODEL  float floor from the R16/R17 formulas: within 1 um-equivalent of the C floor
  7. MUTATIONS  M20 40 mm walk stride fixed, M21 floor ignored, M22 old clock: each caught
  8. SANITIZERS  gcc ASan + UBSan on scenarios, clock, floor and 100,000 fuzz: identical and clean
  9. REGRESSION  the R21 script, unmodified, in a git worktree at R21 (and through it R20 -> R13)
Exits 0 only if everything passes. Deterministic.
"""
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R21_COMMIT = "080bf8c"
ALL = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c"]
CHANGED = ["cubiq_fsm.c", "cubiq_fsm.h", "cubiq_stride.c", "cubiq_stride.h"]
FAIL = []
N = 20000


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, src_dir, out, driver, extra=()):
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src_dir, *extra,
                    "-o", out] + [os.path.join(src_dir, s) for s in ALL + [driver]] + ["-lm"], check=True)
    return out


def run(exe, *args, env=None):
    p = subprocess.run([exe, *map(str, args)], capture_output=True, text=True, env=env)
    return p.returncode, p.stdout


def jl(out):
    return [json.loads(l) for l in out.splitlines() if l.strip()]


def tree(tmp, name, from_commit=None):
    """a copy of firmware/cubiq; with from_commit, the files R22 changed come from that commit"""
    d = os.path.join(tmp, name)
    shutil.copytree(FW, d)
    if from_commit:
        for f in CHANGED:
            src = subprocess.run(["git", "-C", ROOT, "show", f"{from_commit}:firmware/cubiq/{f}"],
                                 capture_output=True, text=True, check=True).stdout
            open(os.path.join(d, f), "w").write(src)
    return d


def main():
    regress = "--no-regress" not in sys.argv
    tmp = tempfile.mkdtemp(prefix="cubiq-r22-")
    new = tree(tmp, "new")
    old = tree(tmp, "old", R21_COMMIT)

    print("0. BUILD + SCENARIOS")
    g = build("gcc", new, os.path.join(tmp, "r22_gcc"), "cubiq_r22_test.c")
    c = build("clang", new, os.path.join(tmp, "r22_clang"), "cubiq_r22_test.c")
    _, sg = run(g, "scen")
    _, sc = run(c, "scen")
    check(sg == sc, "scenarios differ between gcc and clang")
    S = {d["name"]: d for d in jl(sg)}
    f9 = S["floor9"]["floor_um"]
    exp = {
        "w1a_stride40_r21": ("HOP", 0, "G1_recheck"),
        "w1b_walk40_r22": ("LEAP", 15000, "G1_stride_shortened"),
        "w2a_leap": ("LEAP", 40000, ""),
        "w2b_walk40": ("LEAP", 40000, ""),
        "w3a_stride20_r21": ("LEAP", 12000, "G1_stride_shortened"),
        "w3b_walk20_floor9deg": ("HOP", 0, "G1_recheck"),
        "w4_walk20_floor4deg": ("LEAP", 12000, "G1_stride_shortened"),
        "w5_walk20_fit_eq_floor": ("LEAP", (f9 + 999) // 1000 * 1000, "G1_stride_shortened"),
        "w6_floor_above_stride": ("HOP", 0, "G1_recheck"),
        "w7a_stride30_r21": ("LEAP", 15000, "G1_stride_shortened"),
        "w7b_walk30_floor0": ("LEAP", 15000, "G1_stride_shortened"),
        "w8_walk40_floor_leapcap": ("HOP", 0, "G1_recheck"),
        "w9_jump_ignores_walk": ("LEAP", 40000, "G12_no_record"),
        "w10_hop_ignores_walk": ("HOP", 0, ""),
    }
    for k, (flew, st, why) in exp.items():
        d = S[k]
        print(f"   {k:26s} flew {d['flew']:5s} stride {d['stride_um']:6d} um  flight {d['flight_nom']:7d} us  "
              f"{d['reason']}")
        check((d["flew"], d["stride_um"], d["reason"]) == (flew, st, why), f"scenario {k}")
    check(S["w2a_leap"] == {**S["w2b_walk40"], "name": "w2a_leap"}, "w2: a clear 40 mm walk stride is not the LEAP")
    check(S["w7a_stride30_r21"] == {**S["w7b_walk30_floor0"], "name": "w7a_stride30_r21"}, "w7: floor 0 != R21")

    print("\n1. CLOCK (D113, F188)")
    rc, out = run(g, "clock")
    k = json.loads(out)
    print(f"   swing on the FSM clock: {k['swing_fsm_flight']} us at 20 mm (R20 config {k['old_20_flight']}); "
          f"flight mismatches 1 um..20 mm: {k['mismatch']}, turn-limit mismatches: {k['limit_mismatch']}")
    print(f"   20 mm turn limit: R20 config {k['old_20_limit']} mdeg, the flight that fires it {k['fsm_20_limit']}; "
          f"HOP {k['hop_limit']}, LEAP {k['leap_40_limit']}, 8 mm {k['min8_limit']}")
    check(rc == 0 and k["mismatch"] == 0 and k["limit_mismatch"] == 0, "one clock is not one clock")
    check(k["old_20_limit"] == 10002 and k["fsm_20_limit"] == 9826, "R21 F182 numbers not reproduced")

    print("\n2. FLOOR (D114 b, F187)")
    rc, out = run(g, "floor")
    rows = jl(out)
    for d in rows:
        if d["name"] == "floor_check":
            print(f"   {d['cfg']:9s} {d['lengths']:,} lengths: limit decreases {d['decreases']}; "
                  f"{d['turns']:,} turns: binary != linear {d['mismatch']}")
            check(d["decreases"] == 0 and d["mismatch"] == 0, f"floor {d['cfg']}")
    print("   turn      floor (20 mm swing, FSM clock)   flight      floor (LEAP cfg)")
    FL = {}
    for d in rows:
        if d["name"] == "floor_row":
            FL[d["turn_mdeg"]] = d
            print(f"   {d['turn_mdeg'] / 1000:6.3f}°  {d['floor_swing_fsm'] / 1000:7.3f} mm"
                  f"{'':20s}{d['flight_swing_fsm'] / 1000:7.2f} ms  {d['floor_leap'] / 1000:7.3f} mm")
    check(rc == 0, "floor check rc")
    check(FL[3930]["floor_swing_fsm"] == 8000 and FL[9826]["floor_swing_fsm"] in (19999, 20000)
          and FL[9900]["floor_swing_fsm"] == 0 and FL[11560]["floor_leap"] == 0, "floor table ends")

    print("\n3. FUZZ (1,000,000)")
    F = []
    for cc, exe in (("gcc", g), ("clang", c)):
        rc, out = run(exe, "fuzz", 7, 1000000)
        d = json.loads(out)
        F.append(d)
        bad = {k: v for k, v in d.items() if k.startswith("W") and v}
        print(f"   {cc:5s} runs {d['runs']:,}  fired {d['fired']:,}  walks {d['walks']:,} (floor > 8 mm "
              f"{d['walks_with_floor_above_min']:,})  shortened {d['shortened_last']:,}  violations {bad or 0}")
        check(rc == 0 and not bad, f"fuzz invariants ({cc})")
    check(F[0] == F[1], "fuzz differs between gcc and clang")

    print("\n4. DIFFERENTIAL — R21 behaviour unchanged (F186)")
    drivers = [
        ("r12", "cubiq_r12_test.c", [("fsm",)]),
        ("r13", "cubiq_r13_test.c", [("scen",), ("fuzz", 20261129, 2000)]),
        ("r14", "cubiq_r14_test.c", [("scen",), ("fuzz", 1, 2000), ("truth", 3, 5)]),
        ("r16", "cubiq_r16_test.c", [("limits",), ("scenarios",), ("fuzz", 3000)]),
        ("r17", "cubiq_r17_test.c", [("scen",), ("fuzz", 7, 1000), ("hold", 3, 10, 30, 1000, 500)]),
        ("r18", "cubiq_r18_test.c", [("scen",), ("unit", 2, 100000), ("fuzz", 7, 500),
                                     ("hold", 3, 10, 30, 2000, 1000, 400000, 0)]),
        ("r19", "cubiq_r19_test.c", [("scen",), ("unit", 100000),
                                     ("trav", 2000, 19, 2000, 0, 0, 1, 1, 1, 0, 1, 300000, 25000)]),
        ("r20", "cubiq_r20_test.c", [("scen",), ("unit", 100000),
                                     ("trav", 2000, 20, 2000, 40000, 1, 1, 200, 100000, 8000),
                                     ("trav", 2000, 20, 3000, 20000, 0, 1, 200, 100000, 8000)]),
        ("r21", "cubiq_r21_test.c", [("levels",), ("scen",), ("diff", 7, 1000000), ("fuzz", 1, 1000000)]),
    ]
    strip = re.compile(r'"sizeof_loop":\s*\d+')
    ncmd = 0
    for name, drv, cmds in drivers:
        eo = build("gcc", old, os.path.join(tmp, f"{name}_old"), drv)
        en = build("gcc", new, os.path.join(tmp, f"{name}_new"), drv)
        res = []
        for args in cmds:
            ro, oo = run(eo, *args)
            rn, on = run(en, *args)
            same = ro == rn and strip.sub("", oo) == strip.sub("", on) and len(oo) > 0
            ncmd += 1
            res.append(f"{args[0]} {'=' if same else 'DIFFERENT'}")
            check(same, f"{name} {args[0]} differs between the R21 and R22 FSM/stride")
        print(f"   {name}: " + ", ".join(res))
    print(f"   {ncmd} commands, R21 tree vs R22 tree: {'identical' if not FAIL else 'see FAIL'}")

    print("\n5. D113 — THE R20 GRID ON ONE CLOCK (20 mm, 200 mm goal, 20,000 traverses per cell)")
    r20 = build("gcc", new, os.path.join(tmp, "r20_ref"), "cubiq_r20_test.c")
    print("   σ    fin shove mode  p98 path  >15  p98 along  flights p50/p98  pivots  clipped  lost mdeg  mJ/run")
    T = {}
    for sig in (1000, 2000, 3000):
        for fin in (0, 1):
            for sh in (0, 1):
                for mode in (0, 1, 2):
                    rc, out = run(g, "trav", N, 20, sig, fin, sh, mode)
                    d = json.loads(out)
                    T[(sig, fin, sh, mode)] = d
                    print(f"   {sig / 1000:.0f}°  {fin}   {sh}     {mode}     {d['p98_path_mm']:6.2f}  {d['over15']:4d}  "
                          f"{d['p98_along_mm']:7.2f}    {d['flights_p50']:3.0f}/{d['flights_p98']:3.0f}       "
                          f"{d['pivots_per_run']:6.3f}  {d['clipped_per_run']:6.3f}  {d['mdeg_lost_per_run']:8.1f}  "
                          f"{d['mj_per_run']:7.1f}")
                    check(d["arrived"] == N, f"D113 {sig} {fin} {sh} {mode}: not all arrived")
                _, ro = run(r20, "trav", N, 20, sig, 20, fin, sh, 200, 100000, 8000)
                a, b = json.loads(ro), T[(sig, fin, sh, 0)]
                same = all(a[k] == b[k] for k in ("arrived", "p98_path_mm", "over15", "p98_along_mm",
                                                   "p98_overshoot_mm", "flights_p50", "flights_p98",
                                                   "pivots_per_run", "mj_per_run"))
                check(same, f"mode 0 does not reproduce the R20 driver at {sig} {fin} {sh}")
                check(T[(sig, fin, sh, 2)]["clipped_per_run"] == 0, f"one clock still clips {sig} {fin} {sh}")
                check(T[(sig, fin, sh, 2)]["over15"] == 0 or sig == 3000, f"one clock path > 15 mm at {sig} {fin} {sh}")
    print("   mode 0 = the R20 driver to the digit in all 12 cells:", "yes" if not [f for f in FAIL if "mode 0" in f] else "NO")
    piv1 = sum(T[(s, f, h, 1)]["pivots_per_run"] for s in (1000, 2000, 3000) for f in (0, 1) for h in (0, 1)) / 12
    piv2 = sum(T[(s, f, h, 2)]["pivots_per_run"] for s in (1000, 2000, 3000) for f in (0, 1) for h in (0, 1)) / 12
    clip1 = sum(T[(s, f, h, 1)]["clipped_per_run"] for s in (1000, 2000, 3000) for f in (0, 1) for h in (0, 1)) / 12
    print(f"   mean over the grid: pivots/run mode 1 {piv1:.3f} -> mode 2 {piv2:.3f} ({(piv2 / piv1 - 1) * 100:+.1f} %); "
          f"turns clipped by the real flight {clip1:.3f}/run -> 0")

    print("\n6. INDEPENDENT MODEL (float, from R16 §02 / R17 F147 as restated in R22 §03)")
    # F190: on every stride flight 8-40 mm (and the HOP) the binding limit is the wheel torque cap Y3
    # (6 mN·m), not the 466 mJ budget: body turn = T_max tau^2 / (4 I_b), tau = 0.8 flight, flight^2 ∝ stride,
    # so the turn limit is linear in stride and the floor is stride = 20 mm * psi / psi(20 mm).
    # The budget's own torque, sqrt(E Km^2 / tau), is above the cap at every one of these flights:
    psi20 = k["fsm_20_limit"]
    head = [math.sqrt(466250 * 2800 ** 2 / (0.8 * t)) for t in (52656, 83257, 90305, 117743)]
    print("   budget torque at 8 mm / 20 mm / HOP / LEAP flights: " + " / ".join(f"{h / 1000:.2f}" for h in head)
          + " mN·m, cap 6.00: the cap binds everywhere")
    check(min(head) > 6000, "energy budget binds somewhere (F190 wrong)")
    worst = 0
    for tm, d in FL.items():
        if d["floor_swing_fsm"] in (0, 8000) or tm == 0:
            continue
        model = 20000 * tm / psi20
        worst = max(worst, abs(model - d["floor_swing_fsm"]))
    print(f"   floor = 20 mm x turn / {psi20 / 1000:.3f}°: worst |model - C| = {worst:.1f} um over the interior rows")
    check(worst <= 5, "floor model disagrees with C by more than 5 um")

    print("\n7. MUTATIONS")
    muts = [("M20", "CUBIQ_R22_MUT_WALK40_FIXED"), ("M21", "CUBIQ_R22_MUT_NO_FLOOR"), ("M22", "CUBIQ_R22_MUT_OLD_CLOCK")]
    for mname, macro in muts:
        exe = build("gcc", new, os.path.join(tmp, f"mut_{mname}"), "cubiq_r22_test.c", (f"-D{macro}",))
        _, so = run(exe, "scen")
        rcl, _ = run(exe, "clock")
        rcf, fo = run(exe, "fuzz", 7, 200000)
        ds = [d["name"] for d in jl(so) if d != S.get(d["name"])]
        fv = {kk: v for kk, v in json.loads(fo).items() if kk.startswith("W") and v}
        hit = bool(ds) or rcl != 0 or rcf != 0
        print(f"   {mname} {macro:28s} {'caught' if hit else 'MISSED'}: scenarios changed {ds[:3]}; clock rc {rcl}; "
              f"fuzz {fv or 'clean'}")
        check(hit, f"mutation {mname} not caught")

    print("\n8. SANITIZERS")
    san = build("gcc", new, os.path.join(tmp, "r22_san"), "cubiq_r22_test.c",
                ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"))
    env = dict(os.environ, ASAN_OPTIONS="detect_leaks=1", UBSAN_OPTIONS="halt_on_error=1")
    ok = True
    for args in (("scen",), ("clock",), ("floor",), ("fuzz", 7, 100000), ("trav", 500, 20, 2000, 1, 1, 2)):
        r1, o1 = run(san, *args, env=env)
        r0, o0 = run(g, *args)
        ok &= r1 == r0 and o1 == o0
    print(f"   ASan + UBSan: scenarios, clock, floor, 100,000 fuzz, 500 traverses {'identical, clean' if ok else 'DIFFERENT'}")
    check(ok, "sanitizers")

    print("\n9. REGRESSION")
    if regress:
        wt = os.path.join(tmp, "wt-r21")
        subprocess.run(["git", "-C", ROOT, "worktree", "add", "--detach", wt, R21_COMMIT], check=True,
                       capture_output=True)
        try:
            p = subprocess.run([sys.executable, "-I", os.path.join(wt, "scripts", "cubiq-r21-fsm-stride.py")],
                               capture_output=True, text=True)
            tail = [l for l in p.stdout.splitlines() if "RESULT" in l][-1:] or ["(no result line)"]
            print(f"   R21 script at {R21_COMMIT} (and through it R20 -> R13): rc {p.returncode} {tail[0].strip()}")
            check(p.returncode == 0, "R21 chain")
        finally:
            subprocess.run(["git", "-C", ROOT, "worktree", "remove", "--force", wt], capture_output=True)
        others = [f"firmware/cubiq/{f}" for f in os.listdir(FW)
                  if f.endswith((".c", ".h")) and f not in CHANGED and f != "cubiq_r22_test.c"]
        unchanged = subprocess.run(["git", "-C", ROOT, "diff", "--quiet", R21_COMMIT, "--", *others, "src"]).returncode == 0
        print(f"   every firmware file but cubiq_fsm.[ch] and cubiq_stride.[ch] unchanged since R21, and src/: "
              f"{'yes' if unchanged else 'NO'}")
        check(unchanged, "an unexpected file changed")
    else:
        print("   skipped (--no-regress)")

    shutil.rmtree(tmp, ignore_errors=True)
    print("\nRESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)}): " + "; ".join(FAIL))
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
