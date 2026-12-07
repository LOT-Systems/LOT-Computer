#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R17 verification: the v.2 reaction wheel wired into the main loop (F145-F152).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md

    python3 -I scripts/cubiq-r17-wheel-loop.py [FUZZ_RUNS]        (default 5000)

Parts:
  0. build cubiq_loop.c + cubiq_yaw.c + cubiq_r17_test.c with gcc and clang (-std=c99 -Werror); scenarios
     w1-w8 must agree across compilers and meet their expectations
  1. F145 wheel off = R16: the R13 and R14 drivers built against the R16 loop (git a31db4c) and against
     this loop must print byte-identical output (scenarios, fuzz, truth experiment)
  2. F147/F148 energy: the integer energy limit against the float formula, and the turn budget that the
     HOP stroke leaves in the supercap, per coil km (R04) and wheel Km (R16 D84)
  3. F151 heading hold through the real loop: fix noise x dead band -> worst heading error and energy/day
  4. mutation checks: four deliberate bugs (compile-time switches in cubiq_loop.c) must each be caught
  5. fuzz: random runs, invariants W1-W7 on every 1 ms tick
  6. ASan + UBSan: scenarios, fuzz, hold
  7. regression: scripts/cubiq-r16-yaw.py (which runs R14 -> R13 and the TypeScript checks)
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
R16_COMMIT = "a31db4c"
BASE = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c"]
FAIL = []

I_B = 38800e-9
T_MAX = 6e-3
FLIGHT_HOP = 90305e-6
FLIGHT_LEAP = 117743e-6
WIN = 0.80


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, src, src_dir=FW, extra=()):
    exe = os.path.join(out, name)
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src_dir, *extra,
                    "-o", exe] + [os.path.join(src_dir, s) for s in src] + ["-lm"], check=True)
    return exe


def run(exe, *args):
    return subprocess.run([exe, *map(str, args)], capture_output=True, text=True)


def jl(text):
    return [json.loads(x) for x in text.splitlines() if x.strip()]


def elimit_float(budget_uj, km_unm, flight_s):
    tau = flight_s * WIN
    t = math.sqrt(budget_uj * 1e-6 * (km_unm * 1e-6) ** 2 / tau)
    t = min(t, T_MAX)
    return math.degrees(t * tau * tau / (4 * I_B))


def main():
    fuzz_n = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    out = tempfile.mkdtemp(prefix="cubiq-r17-")
    src = BASE + ["cubiq_r17_test.c"]

    print("== 0. build + scenarios ==")
    g = build("gcc", out, "r17_gcc", src)
    c = build("clang", out, "r17_clang", src)
    sg, sc = run(g, "scen"), run(c, "scen")
    check(sg.returncode == 0 and sg.stdout == sc.stdout, "gcc and clang scenario outputs differ")
    S = {d["name"]: d for d in jl(sg.stdout)}
    w1, w2, w3, w4 = S["w1_hop_correction_5deg"], S["w2_leap_downgraded_budget_150mJ"], \
        S["w3_short_touchdown_then_nudge"], S["w4_heading_books_achieved"]
    w5, w6, w7, w8 = S["w5_reaim_90"], S["w6_lift_then_fix_40"], S["w7_v1_rare_badge_reaim"], S["w8_wheel_off"]
    d1 = w1["out"][-1]
    print(f"   w1 HOP, 5° correction: requested {d1[5]} mdeg, turned {d1[6]} mdeg ({d1[8]}), "
          f"{w1['e_max_uj'] / 1000:.1f} mJ, heading after {w1['heading']} mdeg")
    check(d1[1] == "done" and d1[3] == "hop" and abs(d1[6] - 5000) <= 5 and abs(w1["heading"]) <= 5, "w1")
    d2 = w2["out"][-1]
    print(f"   w2 LEAP→HOP (re-check 100 mm), budget 150 mJ: request clipped to {d2[5]} mdeg on the HOP flight "
          f"(F148), flown as {d2[3]}, turned {d2[6]} mdeg, energy {w2['e_max_uj'] / 1000:.1f} mJ ≤ 150")
    check(d2[3] == "hop" and d2[4] == "G1_recheck" and w2["energy_clipped"] == 1
          and w2["e_max_uj"] <= w2["budget_uj"], "w2 energy on the flown HOP")
    d3 = [o for o in w3["out"] if o[1] == "done"]
    print(f"   w3 short touchdown (55 %), then a cohort ping: HOP turned {d3[0][6]} of {d3[0][5]} mdeg ({d3[0][8]}), "
          f"{d3[0][7] / 1000:.0f} °/s at touchdown; the SETTLE started at {d3[1][0] - 2000} ms, torque ticks during "
          f"SETTLE/NUDGE: {w3['w3']}")
    check(d3[0][8] == "short" and w3["w3"] == 0, "w3 F146")
    print(f"   w4 FSM at rest {w4['rest_at']} ms, wheel at rest and DONE {w4['done_at']} ms "
          f"(+{w4['done_at'] - w4['rest_at']} ms, F146); heading booked {w4['heading']} mdeg "
          f"= −10,000 + achieved {w4['out'][-1][6]} (F150)")
    check(w4["done_at"] > w4["rest_at"] and w4["heading"] == -10000 + w4["out"][-1][6], "w4 F146/F150")
    e5 = w5["e_max_uj"] * w5["flights"] / 1000
    print(f"   w5 90° re-aim: {w5['flights']} HOPs, max {w5['max_turn']} mdeg per flight, heading {w5['heading']} mdeg, "
          f"≈{e5:.0f} mJ in total (R16 F143: 30 flights, 670 mJ)")
    check(w5["flights"] == 30 and w5["max_turn"] <= 3000 and w5["reaim"] == 0 and abs(w5["heading"] - 90000) <= 500,
          "w5 re-aim")
    print(f"   w6 lifted, put down 40° off: re-aim {w6['reaim']}, first turn {w6['first_turn']} mdeg (F149)")
    check(w6["reaim"] == 1 and 0 < w6["first_turn"] <= 3000, "w6 F149")
    d7 = w7["out"][-1]
    print(f"   w7 v.1 + wheel, rare badge: {d7[3]} (D64 still gates JUMP), re-aim step {d7[6]} mdeg")
    check(d7[3] == "leap" and abs(d7[6]) <= 3000, "w7")
    d8 = w8["out"][-1]
    print(f"   w8 wheel off: requested {w8['requested']}, max torque {w8['max_cmd']}, DONE fields {d8[5:9]}")
    check(w8["requested"] == 0 and w8["max_cmd"] == 0 and d8[8] == "none", "w8 wheel off")
    for d in S.values():
        for k in ("w1", "w2", "w3", "w5", "w6", "yv", "faults", "illegal", "lost"):
            if k in d:
                check(d[k] == 0, f"{d['name']}: {k}={d[k]}")
    print(f"   RAM: one cubiq_loop = {w1['sizeof_loop']:,} bytes (R16 estimate 26,120; host x86-64)")

    print("== 1. F145: wheel off behaves exactly like the R16 loop ==")
    old = os.path.join(out, "r16src")
    os.makedirs(old)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            r = subprocess.run(["git", "show", f"{R16_COMMIT}:firmware/cubiq/{f}"], cwd=ROOT, capture_output=True)
            if r.returncode == 0:
                open(os.path.join(old, f), "wb").write(r.stdout)
    old_src = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_loop.c"]
    allsame = True
    for drv, cases in (("cubiq_r13_test.c", (("scen",), ("fuzz", 1, 300))),
                       ("cubiq_r14_test.c", (("scen",), ("fuzz", 1, 300), ("truth", 1, 20)))):
        a = build("gcc", out, "old_" + drv[:-2], old_src + [drv], src_dir=old)
        b = build("gcc", out, "new_" + drv[:-2], BASE + [drv])
        for args in cases:
            ra, rb = run(a, *args), run(b, *args)
            same = ra.stdout == rb.stdout and ra.returncode == rb.returncode and len(ra.stdout) > 0
            allsame &= same
            print(f"   {drv[:-2]} {' '.join(map(str, args)):12s} {len(ra.stdout):8,d} bytes  "
                  f"{'identical' if same else 'DIFFERENT'}")
    check(allsame, "F145: wheel-off loop differs from R16")

    print("== 2. energy (F147, F148) ==")
    worst = 0.0
    for km in (2000, 2800, 4000):
        for b in (10000, 50000, 150000, 304000, 466250, 640000):
            for fl in (FLIGHT_HOP, FLIGHT_LEAP):
                ci = int(run(g, "elimit", km, b, int(round(fl * 1e6))).stdout)
                fv = elimit_float(b, km, fl) * 1000
                worst = max(worst, abs(ci - fv))
                check(ci <= fv + 1 and fv - ci < 10, f"elimit km {km} b {b} fl {fl}: C {ci} float {fv:.1f}")
    print(f"   integer limit vs float formula: 36 cases, worst |Δ| {worst:.1f} mdeg (C rounds down: never over budget)")
    print("   turn budget = 640 mJ supercap window − 1.25 × HOP pulse (R04 F14/F15); HOP turn limit by wheel Km:")
    print("     coil km   HOP pulse   budget    Km 2.0    Km 2.8    Km 4.0   (N/√W | mJ | mJ | ° on a HOP)")
    for kmc in (0.7, 1.0, 1.5, 2.0):
        pulse = 35 + (4.4 / kmc) ** 2 * 12.1
        budget = max(0.0, 640 - 1.25 * pulse)
        lims = [int(run(g, "elimit", km, int(budget * 1000), 90305).stdout) / 1000 for km in (2000, 2800, 4000)]
        print(f"     {kmc:5.1f}     {pulse:6.0f}     {budget:6.0f}    {lims[0]:6.2f}    {lims[1]:6.2f}    {lims[2]:6.2f}")
        if kmc == 1.5:
            check(abs(budget * 1000 - 466250) < 600, "default budget = coil km 1.5")
    ratio = (FLIGHT_LEAP / FLIGHT_HOP) ** 3
    print(f"   F148: one turn costs (τ_LEAP/τ_HOP)^3 = {ratio:.2f}× more on the HOP a LEAP can be downgraded to; "
          f"w2 shows a 9.9° LEAP-budgeted turn would have drawn 243 mJ of a 150 mJ budget (M7)")

    print("== 3. heading hold through the loop (F151) ==")
    print("     fix σ   band    worst p50   worst p95   end p95   turns/flight   mJ/day")
    H = {}
    for sf in (500, 1000, 2000, 3000):
        for band in (0, 500, 1000, 2000):
            r = run(g, "hold", 17, 200, 30, sf, band)
            d = json.loads(r.stdout)
            H[(sf, band)] = d
            check(d["bad"] == 0, f"hold {sf}/{band}: invariant breach")
            print(f"     {sf / 1000:4.1f}°  {band / 1000:4.1f}°   {d['worst_p50']:7.2f}°   {d['worst_p95']:7.2f}°  "
                  f"{d['end_p95']:6.2f}°      {d['turns'] / d['flights']:5.2f}      {d['mJ_per_day']:6.1f}")
    check(H[(1000, 500)]["worst_p95"] < 8.0, "hold at σ 1°, band 0.5° too loose")
    check(H[(1000, 1000)]["mJ_per_day"] < H[(1000, 0)]["mJ_per_day"], "band should save energy")

    print("== 4. mutation checks (each must be caught) ==")
    muts = {
        "M6 DONE before the wheel stops (F146 off)": ("DONE_EARLY", lambda s: s["w3_short_touchdown_then_nudge"]["w3"] > 0),
        "M7 budget on the decided gesture's flight (F148 off)": ("ENERGY_ON_DECIDED", lambda s: s["w2_leap_downgraded_budget_150mJ"]["e_max_uj"] > 150000),
        "M8 re-aim not stepped (D87 off)": ("NO_STEP", lambda s: s["w5_reaim_90"]["max_turn"] > 3000),
        "M9 heading booked from the plan (F150 off)": ("HEADING_PLAN", lambda s: s["w4_heading_books_achieved"]["heading"] != -10000 + s["w4_heading_books_achieved"]["out"][-1][6]),
    }
    for name, (flag, caught) in muts.items():
        m = build("gcc", out, "mut_" + flag, src, extra=(f"-DCUBIQ_R17_MUT_{flag}",))
        s = {d["name"]: d for d in jl(run(m, "scen").stdout)}
        fz = run(m, "fuzz", 1, 2000)
        ok = caught(s)
        check(ok, f"mutant not caught: {name}")
        print(f"   {'caught ' if ok else 'MISSED '} {name}   (fuzz alone: {'caught' if fz.returncode else 'not caught'})")

    print(f"== 5. fuzz ({fuzz_n} runs) ==")
    rg, rc = run(g, "fuzz", 1, fuzz_n), run(c, "fuzz", 1, fuzz_n)
    check(rg.returncode == 0 and rg.stdout == rc.stdout, f"fuzz: {rg.stderr[:400]}")
    print("  ", rg.stdout.strip(), "(gcc = clang)" if rg.stdout == rc.stdout else "(compilers DIFFER)")

    print("== 6. ASan + UBSan ==")
    san = build("gcc", out, "r17_san", src, extra=("-fsanitize=address,undefined", "-fno-omit-frame-pointer",
                                                   "-fno-sanitize-recover=all"))
    ok = True
    for args in (("scen",), ("fuzz", 7, 1000), ("hold", 3, 10, 30, 1000, 500)):
        r = run(san, *args)
        ok &= check(r.returncode == 0, f"sanitizer {args}: {r.stderr[:400]}")
    print("   scenarios, fuzz 1000, hold 10x30 days:", "PASS" if ok else "FAIL")

    print("== 7. regression ==")
    r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r16-yaw.py"), "5000"], capture_output=True, text=True)
    check(r.returncode == 0, "R16 script: " + r.stdout[-800:])
    print("   cubiq-r16-yaw.py 5000 (runs R14 → R13, the R09/R10/R15 TypeScript checks):",
          "PASS" if r.returncode == 0 else "FAIL")
    r = subprocess.run(["git", "diff", "--quiet", R16_COMMIT, "--", "firmware/cubiq/cubiq_fsm.c", "firmware/cubiq/cubiq_fsm.h",
                        "firmware/cubiq/cubiq_yaw.c", "firmware/cubiq/cubiq_yaw.h", "firmware/cubiq/cubiq_g12.c",
                        "src/shared/cubiq", "src/server", "src/client"], cwd=ROOT)
    check(r.returncode == 0, "FSM / yaw / G12 / contract / app changed since R16")
    print("   cubiq_fsm, cubiq_yaw, cubiq_g12, src/shared/cubiq, server, client unchanged since R16:",
          "yes" if r.returncode == 0 else "NO")

    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
