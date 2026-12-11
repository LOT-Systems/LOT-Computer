#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R21 verification: the stride in the FSM (v0.6, D106 FSM half, F176-F181).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R21.md

    python3 -I scripts/cubiq-r21-fsm-stride.py [--no-regress]

Parts:
  0. build cubiq_r21_test (FSM v0.6 + G12 + yaw + loop + nav + stride) under gcc and clang
     (-std=c99 -Wall -Wextra -Wpedantic -Werror); scenarios t1-t12 identical across compilers and as specified
  1. levels: FSM clock == planner clock (cubiq_stride_flight_us, LEAP config) for every um in 1..40,000;
     level / flight / runway table; 40 mm row equals the R02/R08 tables
  2. fuzz: 1,000,000 random gestures with random strides and inputs, invariants K1-K8, gcc and clang
  3. DIFFERENTIAL (replaces the R16-R20 "cubiq_fsm unchanged" gate): stride 0 is the R20 FSM exactly
       a. the R21 driver's diff mode, 1,000,000 runs, built against the R20 FSM and the R21 FSM: equal hash
       b. every earlier C driver (R12, R13, R14, R16, R17, R18, R19, R20) built twice, with the R20 FSM and
          the R21 FSM: identical output (sizeof_loop excepted: the FSM struct grew by 8 B)
  4. independent model of the level / flight / runway formulas (float, written from R21 §02)
  5. mutations: M16 fixed flight, M17 fixed runway, M18 no shortening, M19 fixed cam level: 4 of 4 caught
  6. gcc ASan + UBSan on scenarios and 100,000 fuzz runs; identical to the plain build
  7. regression: the R20 script, run unmodified in a git worktree at R20 (ddf2cc7), PASS; together with 3b
     this carries the R13-R20 chain onto the R21 FSM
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
R20_COMMIT = "ddf2cc7"
ALL = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c"]
FAIL = []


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


def tree(tmp, name, fsm_from_commit=None, defines=()):
    """a copy of firmware/cubiq; with fsm_from_commit, cubiq_fsm.[ch] come from that commit"""
    d = os.path.join(tmp, name)
    shutil.copytree(FW, d)
    if fsm_from_commit:
        for f in ("cubiq_fsm.c", "cubiq_fsm.h"):
            src = subprocess.run(["git", "-C", ROOT, "show", f"{fsm_from_commit}:firmware/cubiq/{f}"],
                                 capture_output=True, text=True, check=True).stdout
            open(os.path.join(d, f), "w").write(src)
    return d


def main():
    regress = "--no-regress" not in sys.argv
    tmp = tempfile.mkdtemp(prefix="cubiq-r21-")
    new = tree(tmp, "new")
    old = tree(tmp, "old", R20_COMMIT)
    have_clang = shutil.which("clang") is not None

    print("0. BUILD + SCENARIOS")
    g = build("gcc", new, os.path.join(tmp, "r21_gcc"), "cubiq_r21_test.c")
    c = build("clang", new, os.path.join(tmp, "r21_clang"), "cubiq_r21_test.c") if have_clang else g
    _, sg = run(g, "scen")
    _, sc = run(c, "scen")
    check(sg == sc, "scenarios differ between gcc and clang")
    S = {d["name"]: d for d in jl(sg)}
    for d in jl(sg):
        extra = {k: v for k, v in d.items() if k not in ("name", "trace", "end", "t_us", "illegal")}
        print(f"   {d['name']:28s} {d['end']:10s} {d['trace']}")
        print(f"   {'':28s} {json.dumps(extra)}")
    LV0 = 1100000
    check(S["t1_stride20"]["fire_cam"] == LV0 // 2 and S["t1_stride20"]["flight_nom"] == 83257, "t1 level/flight")
    check(S["t2_stride40_is_leap"]["same_as_leap"] == 1, "t2: a 40 mm stride is not the LEAP")
    check(S["t3_stride8_no_touchdown"]["end"] == "SAFE_HOLD"
          and S["t3_stride8_no_touchdown"]["fall_called_after_liftoff_us"] <= 80000, "t3: fall not at 1.5x stride nominal")
    t4 = S["t4_shorten_30_to_15"]
    check(t4["reason"] == "G1_stride_shortened" and t4["stride_um"] == 15000 and t4["fire_cam"] == t4["level15"]
          and "UNLOCK DECOCK LOCK ARMED FIRE" in t4["trace"], "t4: F179 shortening")
    check("HOP_STROKE" in S["t5_too_short_hop"]["trace"] and S["t5_too_short_hop"]["reason"] == "G1_recheck",
          "t5: below the floor must become a HOP")
    check("FIRE" in S["t6_pad_stride20_fits"]["trace"], "t6: pad stride runway")
    t7 = S["t7_fall_in_arm"]
    check(t7["end"] == "SAFE_HOLD" and t7["cam"] == 0 and 0 < t7["held_cam"] <= t7["level20"], "t7: fall in ARM")
    check(S["t8_fall_in_partial_decock"]["end"] == "SAFE_HOLD" and S["t8_fall_in_partial_decock"]["cam"] == 0,
          "t8: fall in a partial decock must decock fully")
    check(S["t9_jump_ignores_stride"]["stride_um"] == 0 and S["t9_jump_ignores_stride"]["flight_nom"] == 265752,
          "t9: JUMP must ignore a stride")
    check(S["t10_clamped_to_floor"]["stride_um"] == 8000, "t10: clamp to floor")
    check(S["t11_g12_20mm"]["g12"] == 1 and S["t11_g12_29mm"]["g12"] == 1 and S["t11_g12_30mm"]["g12"] == 0
          and S["t11_g12_40mm"]["g12"] == 0, "t11: G12 window")
    check(S["t12_yaw_window_8mm"]["yaw_end_us"] < S["t12_yaw_window_8mm"]["touchdown_us"], "t12: yaw window")
    check(all(d["illegal"] == 0 for d in S.values()), "illegal edge in a scenario")

    print("\n1. LEVELS")
    rc, lo = run(g, "levels")
    L = jl(lo)
    clk = L[0]
    print(f"   FSM clock vs planner clock (LEAP config), um 1..40,000: {clk['mismatch']} mismatches")
    print(f"   20 mm: FSM {clk['fsm_20']} us, R20 swing config {clk['swing_cfg_20']} us "
          f"({(clk['swing_cfg_20'] / clk['fsm_20'] - 1) * 100:+.2f} %)")
    print(f"   LEAP: FSM {clk['fsm_leap']} us (17 mm rise), G12 {clk['g12_leap']} us (40 mm at 60 deg: 17.32 mm), "
          f"{(clk['fsm_leap'] / clk['g12_leap'] - 1) * 100:+.2f} %")
    check(rc == 0 and clk["mismatch"] == 0, "FSM and planner clocks differ")
    print("     stride  arm v0   arm v1   flight   fall at  yaw end  runway off/pad  yaw lim  E lim  E lim (F148 HOP)")
    for d in L[1:-1]:
        print(f"     {d['um'] / 1000:4.0f} mm {d['arm_v0_us'] / 1e6:6.3f} s {d['arm_v1_us'] / 1e6:6.3f} s "
              f"{d['flight_us'] / 1000:6.2f} ms {d['fall_after_us'] / 1000:6.1f} ms {d['yaw_end_us'] / 1000:6.1f} ms"
              f"   {d['runway_off']:3d} / {d['runway_pad']:3d} mm   {d['yaw_limit_mdeg'] / 1000:6.3f}° "
              f"{d['energy_limit_mdeg'] / 1000:6.3f}° {d['energy_limit_hop_mdeg'] / 1000:6.3f}°")
    last = L[-2]
    check(last["um"] == 40000 and last["arm_v0_us"] == 1100000 and last["arm_v1_us"] == 1000000
          and last["flight_us"] == 117743 and last["runway_off"] == 125 and last["runway_pad"] == 60,
          "40 mm row must equal the LEAP tables")
    fl = L[-1]
    print(f"   F181: shortest flight a stride LEAP can become: {fl['min_stride_flight_us']} us (8 mm) < HOP "
          f"{fl['hop_flight_us']} us; F148's HOP floor allows {fl['energy_hop_floor_mdeg'] / 1000:.3f}°, the 8 mm "
          f"flight {fl['energy_min_stride_mdeg'] / 1000:.3f}°; the same turn costs {fl['cost_ratio_x1000'] / 1000:.2f}x")

    print("\n2. FUZZ (1,000,000)")
    for cc, exe in (("gcc", g), ("clang", c)):
        rc, out = run(exe, "fuzz", 1, 1000000)
        d = json.loads(out)
        bad = {k: v for k, v in d.items() if k.startswith("K") and v}
        print(f"   {cc:5s} runs {d['runs']:,}  fired {d['fired']:,}  stride plans {d['stride_plans']:,}  "
              f"shortened {d['shortened_last']:,}  violations {bad or 0}")
        check(rc == 0 and not bad, f"fuzz invariants ({cc})")

    print("\n3. DIFFERENTIAL — stride 0 is the R20 FSM")
    # the R20 header has no stride: the driver's diff mode compiles against it with only the base sources
    subprocess.run(["gcc", "-std=c99", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", old, "-o",
                    os.path.join(tmp, "r21_old")] + [os.path.join(old, s) for s in
                   ("cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_r21_test.c")],
                   check=True)
    go = os.path.join(tmp, "r21_old")
    _, a = run(go, "diff", 7, 1000000)
    _, b = run(g, "diff", 7, 1000000)
    print(f"   a. R21 driver diff mode, 1,000,000 runs: R20 FSM {json.loads(a)['hash']}  R21 FSM {json.loads(b)['hash']}")
    check(a == b, "stride-0 FSM differs from R20")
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
                                     ("trav", 2000, 20, 2000, 40000, 1, 1, 200, 100000, 8000)]),
    ]
    strip = re.compile(r'"sizeof_loop":\s*\d+')
    for name, drv, cmds in drivers:
        eo = build("gcc", old, os.path.join(tmp, f"{name}_old"), drv)
        en = build("gcc", new, os.path.join(tmp, f"{name}_new"), drv)
        res = []
        for args in cmds:
            ro, oo = run(eo, *args)
            rn, on = run(en, *args)
            same = ro == rn and strip.sub("", oo) == strip.sub("", on) and len(oo) > 0
            res.append(f"{args[0]} {'=' if same else 'DIFFERENT'} ({len(oo.splitlines())} lines)")
            check(same, f"{name} {args[0]} differs between the R20 and R21 FSM")
        print(f"   b. {name}: " + ", ".join(res))

    print("\n4. INDEPENDENT MODEL (float, from R21 §02)")
    worst_f = worst_l = 0
    bad_r = 0
    rc, lo = run(g, "levels")
    for d in jl(lo)[1:-1]:
        um = d["um"]
        f = 117743 * math.sqrt(um / 40000)
        lv = 1100000 * um / 40000
        r_off = min(85 + math.ceil(um / 1000), 125)
        r_pad = min(20 + math.ceil(um / 1000), 60)
        worst_l = max(worst_l, abs(d["arm_v0_us"] - lv))
        worst_f = max(worst_f, abs(d["flight_us"] - f))
        bad_r += (d["runway_off"] != r_off) + (d["runway_pad"] != r_pad)
        fall = 1.5 * f
        check(abs(d["fall_after_us"] - fall) <= 2, f"fall time {um}")
    print(f"   flight within {worst_f:.2f} us of 117,743 * sqrt(L / 40 mm); level within {worst_l:.2f} us; "
          f"runway mismatches {bad_r}")
    check(worst_f <= 1.0 and worst_l <= 0.5 and bad_r == 0, "independent model")
    h40 = 40 * math.tan(math.radians(60)) / 4
    t40 = 2 * math.sqrt(2 * h40 / 1000 / 9.80665) * 1e6
    print(f"   physics, 40 mm at 60°: apex {h40:.2f} mm, flight {t40:,.0f} us (G12 118,848; FSM 117,743 from a "
          f"17 mm rise: {117743 / t40 * 100 - 100:+.2f} %)")

    print("\n5. MUTATIONS")
    muts = [("M16", "CUBIQ_R21_MUT_FIXED_FLIGHT"), ("M17", "CUBIQ_R21_MUT_FIXED_RUNWAY"),
            ("M18", "CUBIQ_R21_MUT_NO_SHORTEN"), ("M19", "CUBIQ_R21_MUT_FIXED_LEVEL")]
    caught = 0
    for mname, macro in muts:
        exe = build("gcc", new, os.path.join(tmp, mname), "cubiq_r21_test.c", (f"-D{macro}",))
        _, so = run(exe, "scen")
        rc, fo = run(exe, "fuzz", 1, 100000)
        diff_s = [d["name"] for d in jl(so) if d != S.get(d["name"])]
        fz = json.loads(fo)
        kv = {k: v for k, v in fz.items() if k.startswith("K") and v}
        hit = bool(diff_s) or rc != 0
        caught += hit
        print(f"   {mname} {macro:28s} {'caught' if hit else 'MISSED'}: scenarios changed {diff_s[:4]}"
              f"{'…' if len(diff_s) > 4 else ''}; fuzz {kv or 'clean'}")
    print(f"   {caught} of {len(muts)}")
    check(caught == len(muts), "a mutation survived")

    print("\n6. SANITIZERS")
    san = build("gcc", new, os.path.join(tmp, "r21_san"), "cubiq_r21_test.c",
                ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"))
    env = dict(os.environ, ASAN_OPTIONS="detect_leaks=0")
    r1, s1 = run(san, "scen", env=env)
    r2, f1 = run(san, "fuzz", 1, 100000, env=env)
    _, f0 = run(g, "fuzz", 1, 100000)
    ok = r1 == 0 and r2 == 0 and s1 == sg and f1 == f0
    print(f"   ASan + UBSan: scenarios and 100,000 fuzz runs {'identical, clean' if ok else 'DIFFERENT or failed'}")
    check(ok, "sanitizers")

    print("\n7. REGRESSION")
    if regress:
        wt = os.path.join(tmp, "wt-r20")
        subprocess.run(["git", "-C", ROOT, "worktree", "add", "--detach", wt, R20_COMMIT], check=True,
                       capture_output=True)
        try:
            p = subprocess.run([sys.executable, "-I", os.path.join(wt, "scripts", "cubiq-r20-stride.py")],
                               capture_output=True, text=True)
            tail = [l for l in p.stdout.splitlines() if "RESULT" in l][-1:] or ["(no result line)"]
            print(f"   R20 script at {R20_COMMIT} (and through it R19 -> R13): rc {p.returncode} {tail[0].strip()}")
            check(p.returncode == 0, "R20 chain")
        finally:
            subprocess.run(["git", "-C", ROOT, "worktree", "remove", "--force", wt], capture_output=True)
        unchanged = subprocess.run(["git", "-C", ROOT, "diff", "--quiet", R20_COMMIT, "--",
                                    *[f"firmware/cubiq/{f}" for f in ALL if f != "cubiq_fsm.c"],
                                    "firmware/cubiq/cubiq_loop.h", "firmware/cubiq/cubiq_yaw.h",
                                    "firmware/cubiq/cubiq_g12.h", "firmware/cubiq/cubiq_nav.h",
                                    "firmware/cubiq/cubiq_stride.h", "firmware/cubiq/cubiq_contract.h",
                                    "src"]).returncode == 0
        print(f"   every file but cubiq_fsm.[ch] unchanged since R20 (loop, yaw, G12, nav, stride, contract, src/): "
              f"{'yes' if unchanged else 'NO'}")
        check(unchanged, "a non-FSM file changed")
    else:
        print("   skipped (--no-regress)")

    shutil.rmtree(tmp, ignore_errors=True)
    print("\nRESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)}): " + "; ".join(FAIL))
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
