#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R18 verification: the heading estimator (F154-F160).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R18.md

    python3 -I scripts/cubiq-r18-heading.py [FUZZ_RUNS]        (default 5000)

Parts:
  0. build cubiq_loop.c + cubiq_r18_test.c with gcc and clang (-std=c99 -Werror); scenarios e1-e6 agree across
     compilers and meet their expectations
  1. F158 both new settings 0 = R17: the R17 driver built against the R17 tree (git d857e003) and the same
     driver inside the R18 binary print identical output (scenarios except sizeof, fuzz, hold)
  2. heading_fix alone, 1,000,000 random cases: range, contraction toward the fix, float reference (E1-E3)
  3. F155 hold: fix noise x gain through the C loop; the steady-state Kalman gain from an independent formula
     must land at (or next to) the best gain the loop finds
  4. independent Python model of the same closed loop: heading p95 and energy within tolerance of the C loop
  5. F156/F157 unseen shoves: snaps, time back, energy, gate false-fires
  6. mutation checks: M10 innovation not wrapped, M11 shove gate removed
  7. fuzz: the R17 W1-W7 invariants with a random gain and gate per run
  8. ASan + UBSan
  9. regression: scripts/cubiq-r17-wheel-loop.py (which runs R16 -> R14 -> R13 and the TypeScript checks);
     FSM, yaw, G12, contract and app code unchanged since R17
Exits 0 only if everything passes. Deterministic.
"""
import json
import math
import os
import random
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R17_COMMIT = "d857e003"
BASE = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c"]
SRC = BASE + ["cubiq_r18_test.c"]
FAIL = []

I_B = 38800e-9          # body yaw inertia, kg m^2 (R16)
KM = 2800e-6            # wheel Km, N m / sqrt(W) (R16 D84, EST)
TAU = 90305e-6 * 0.80   # HOP flight x turn window (R16)
T_MAX = 6e-3
SLIP = 1.044            # deg per landing (R10, EST)
SCALE = 0.03            # turn scale error (B55, EST)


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


def kalman_gain(sigma_fix, q=SLIP):
    """Steady-state gain of a scalar random walk (q per flight) measured once per flight with noise r."""
    q2, r2 = q * q, sigma_fix * sigma_fix
    p = q2 / 2 + math.sqrt(q2 * q2 / 4 + q2 * r2)   # prior variance
    return p / (p + r2)


def turn_energy_mj(psi_deg):
    psi = math.radians(abs(psi_deg))
    t = min(4 * I_B * psi / TAU ** 2, T_MAX)
    return t * t * TAU / KM ** 2 * 1000


def py_model(sigma, gain, band=1.0, runs=1000, days=30, seed=5):
    """The same closed loop, written from the R17/R18 text, not from the C: fix -> blend -> HOP turn -> slip."""
    rng = random.Random(seed)
    lim = math.degrees(T_MAX * TAU ** 2 / (4 * I_B))
    worst, energy = [], 0.0
    for _ in range(runs):
        truth = est = 0.0
        w = 0.0
        for _ in range(days * 8):
            z = truth + rng.gauss(0, sigma)
            est = z if gain in (0, 1) else est + gain * (z - est)
            e = -est
            u = 0.0 if abs(e) <= band else max(-lim, min(lim, e))
            if u:
                energy += turn_energy_mj(u)
            est += u
            truth += u * (1 + SCALE * rng.gauss(0, 1)) + rng.gauss(0, SLIP)
            w = max(w, abs(truth))
        worst.append(w)
    worst.sort()
    return worst[len(worst) * 95 // 100], energy / runs / days


def main():
    fuzz_n = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    out = tempfile.mkdtemp(prefix="cubiq-r18-")

    print("== 0. build + scenarios ==")
    g = build("gcc", out, "r18_gcc", SRC)
    c = build("clang", out, "r18_clang", SRC)
    sg, sc = run(g, "scen"), run(c, "scen")
    check(sg.returncode == 0 and sg.stdout == sc.stdout, "gcc and clang scenario outputs differ")
    E = {d["name"]: d for d in jl(sg.stdout)}
    e1, e2, e3, e4, e5, e6 = (E[k] for k in ("e1_blend", "e2_lift_overwrites", "e3_wrap", "e4_shove_reaims",
                                             "e5_shove_r17", "e6_book_then_blend"))
    print(f"   e1 blend: estimate 0, fix +1.000°, gain 0.4 → {e1['heading']} mdeg")
    check(e1["heading"] == 400 and e1["blended"] == 1, "e1")
    print(f"   e2 first fix after a lift is taken whole: {e2['heading']} mdeg, re-aim {e2['reaim']} (F149 kept)")
    check(e2["heading"] == -40000 and e2["reaim"] == 1 and e2["blended"] == 0, "e2")
    print(f"   e3 wrap: estimate +179°, fix −179°, gain 0.5 → {e3['heading']} mdeg (innovation +2°, not −358°)")
    check(e3["heading"] == 180000, "e3 wrap")
    print(f"   e4 shove 30° unseen, gate 8°: shoves {e4['shoves']}, re-aim {e4['x']}, next HOP turned {e4['turn']} mdeg")
    check(e4["shoves"] == 1 and e4["x"] == 1 and abs(e4["turn"]) <= 3000, "e4 shove → re-aim")
    print(f"   e5 same shove, R17 estimator: next HOP turned {e5['turn']} mdeg (a snap)")
    check(abs(e5["turn"]) > 11000, "e5 R17 snaps")
    print(f"   e6 blended −2.000°, short touchdown turned {e6['turn']} mdeg → estimate {e6['heading']} mdeg (F150 kept)")
    check(e6["x"] == -2000 and e6["heading"] == -2000 + e6["turn"], "e6")

    print("== 1. F158: gain 0 and gate 0 = R17 ==")
    old = os.path.join(out, "r17src")
    os.makedirs(old)
    for f in os.listdir(FW):
        if f.endswith((".c", ".h")):
            r = subprocess.run(["git", "show", f"{R17_COMMIT}:firmware/cubiq/{f}"], cwd=ROOT, capture_output=True)
            if r.returncode == 0:
                open(os.path.join(old, f), "wb").write(r.stdout)
    a = build("gcc", out, "r17_old", BASE + ["cubiq_r17_test.c"], src_dir=old)
    same_all = True
    for args in (("scen",), ("fuzz", 1, 500), ("hold", 17, 40, 30, 1000, 500), ("hold", 3, 40, 30, 3000, 0)):
        ra, rb = run(a, *args), run(g, "r17", *args)
        sa = [{k: v for k, v in d.items() if k != "sizeof_loop"} for d in jl(ra.stdout)]
        sb = [{k: v for k, v in d.items() if k != "sizeof_loop"} for d in jl(rb.stdout)]
        same = sa == sb and ra.returncode == rb.returncode and len(sa) > 0
        same_all &= same
        print(f"   R17 driver {' '.join(map(str, args)):22s} {len(ra.stdout):7,d} bytes  "
              f"{'identical' if same else 'DIFFERENT'}{' (sizeof_loop excepted)' if args[0] == 'scen' else ''}")
    check(same_all, "F158: R18 loop with both settings 0 differs from R17")
    sz_old = jl(run(a, "scen").stdout)[0]["sizeof_loop"]
    sz_new = jl(run(g, "r17", "scen").stdout)[0]["sizeof_loop"]
    print(f"   RAM: one cubiq_loop {sz_old:,} → {sz_new:,} bytes (+{sz_new - sz_old}; host x86-64)")

    print("== 2. heading_fix alone (E1-E3) ==")
    r = run(g, "unit", 1, 1000000)
    check(r.returncode == 0 and json.loads(r.stdout)["bad"] == 0, f"unit: {r.stderr[:300]}")
    print("  ", r.stdout.strip(), "(range, contraction toward the fix, float reference ±1 mdeg)")

    print("== 3. F155: hold, fix noise × gain (band 1°, 200 cubes × 30 days × 8 HOPs) ==")
    gains = (0, 700000, 500000, 400000, 300000, 200000, 100000)
    print("     fix σ  Kalman K  " + "".join(f"  g {x / 1e6:.1f}{' (R17)' if x == 0 else '':6s}" for x in gains))
    HOLD = {}
    for sf in (500, 1000, 2000, 3000):
        for gn in gains:
            d = json.loads(run(g, "hold", 17, 200, 30, sf, 1000, gn, 0).stdout)
            check(d["bad"] == 0, f"hold {sf}/{gn}: invariant breach")
            HOLD[(sf, gn)] = d
        k = kalman_gain(sf / 1000)
        print(f"     {sf / 1000:4.1f}°   {k:5.2f}    " + "".join(
            f"  {HOLD[(sf, gn)]['worst_p95']:5.2f}° {HOLD[(sf, gn)]['mJ_per_day']:5.1f}mJ" for gn in gains))
        best = min(HOLD[(sf, gn)]["worst_p95"] for gn in gains)
        kg = min(gains, key=lambda x: abs((x / 1e6 if x else 1.0) - k))
        check(HOLD[(sf, kg)]["worst_p95"] <= best + 0.35,
              f"σ {sf}: the grid gain nearest Kalman ({kg}) is not near the best heading")
    print("     (cells: worst heading error p95 over 30 days, wheel energy per day)")
    for sf in (500, 1000, 2000, 3000):
        r17v, r18v = HOLD[(sf, 0)], HOLD[(sf, 400000)]
        print(f"     σ {sf / 1000:.1f}°: R17 {r17v['worst_p95']:5.2f}° {r17v['mJ_per_day']:6.1f} mJ/day  →  "
              f"g 0.4 {r18v['worst_p95']:5.2f}° {r18v['mJ_per_day']:5.1f} mJ/day  "
              f"(turns/flight {r17v['turns'] / r17v['flights']:.2f} → {r18v['turns'] / r18v['flights']:.2f})")
        check(r18v["mJ_per_day"] < r17v["mJ_per_day"] / 2, f"σ {sf}: g 0.4 should at least halve the energy")
    check(max(HOLD[(sf, 400000)]["worst_p95"] for sf in (500, 1000, 2000, 3000)) < 8.0, "g 0.4 minimax > 8°")
    check(HOLD[(3000, 400000)]["worst_p95"] < HOLD[(3000, 0)]["worst_p95"] - 3, "σ 3°: g 0.4 should beat R17 by 3°")

    print("== 4. independent Python model (1,000 cubes, own RNG) vs the C loop ==")
    for sf in (1000, 2000, 3000):
        for gn in (0, 400000):
            p95, mj = py_model(sf / 1000, gn / 1e6)
            cd = HOLD[(sf, gn)]
            dw, de = p95 / cd["worst_p95"] - 1, mj / cd["mJ_per_day"] - 1
            print(f"     σ {sf / 1000:.0f}° g {gn / 1e6:.1f}: Python {p95:5.2f}° {mj:6.1f} mJ/day · C {cd['worst_p95']:5.2f}° "
                  f"{cd['mJ_per_day']:6.1f} mJ/day · Δ {dw:+.0%} / {de:+.0%}")
            check(abs(dw) < 0.12 and abs(de) < 0.15, f"Python model disagrees with C at σ {sf} g {gn}")

    print("== 5. F156/F157: unseen shoves (15-40°, 0.5 per day, no lift seen) ==")
    print("     fix σ  estimator            hold p95   mJ/day   first-flight turns > 5°   flights back ≤ 5°   gate fires / real")
    for sf in (1000, 2000, 3000):
        for gn, gate, name in ((0, 0, "R17"), (400000, 0, "blend, no gate"), (400000, 8000, "blend, gate 8°"),
                               (400000, 12000, "blend, gate 12°")):
            d = json.loads(run(g, "shove", 23, 200, 30, sf, gn, gate, 500000).stdout)
            check(d["bad"] == 0, f"shove {sf}/{gn}/{gate}: invariant breach")
            print(f"     {sf / 1000:4.1f}°  {name:18s}  {d['worst_p95']:6.2f}°  {d['mJ_per_day']:7.1f}   "
                  f"{d['snaps5']:5d} of {d['real_shoves']:5d}            {d['flights_back']:5.1f}            "
                  f"{d['gate_shoves']:5d} / {d['real_shoves']}")
            if gate == 12000 and sf <= 2000:
                check(d["snaps5"] * 1000 <= d["real_shoves"], f"σ {sf}: gate 12° snaps on more than 0.1 % of shoves")
            if gate == 0 and gn == 0:
                check(d["snaps5"] > d["real_shoves"] * 0.9, "R17 should snap on nearly every shove")

    print("== 6. mutation checks ==")
    muts = {
        "M10 innovation not wrapped": ("NO_WRAP", lambda s, u: s["e3_wrap"]["heading"] != 180000),
        "M11 shove gate removed": ("NO_SHOVE", lambda s, u: s["e4_shove_reaims"]["shoves"] != 1),
    }
    for name, (flag, caught) in muts.items():
        m = build("gcc", out, "mut_" + flag, SRC, extra=(f"-DCUBIQ_R18_MUT_{flag}",))
        s = {d["name"]: d for d in jl(run(m, "scen").stdout)}
        u = run(m, "unit", 1, 200000)
        ok = caught(s, u)
        check(ok, f"mutant not caught: {name}")
        print(f"   {'caught ' if ok else 'MISSED '} {name}   (unit check alone: {'caught' if u.returncode else 'not caught'})")

    print(f"== 7. fuzz ({fuzz_n} runs, W1-W7, random gain and gate) ==")
    rg, rc = run(g, "fuzz", 1, fuzz_n), run(c, "fuzz", 1, fuzz_n)
    check(rg.returncode == 0 and rg.stdout == rc.stdout, f"fuzz: {rg.stderr[:400]}")
    print("  ", rg.stdout.strip(), "(gcc = clang)" if rg.stdout == rc.stdout else "(compilers DIFFER)")

    print("== 8. ASan + UBSan ==")
    san = build("gcc", out, "r18_san", SRC, extra=("-fsanitize=address,undefined", "-fno-omit-frame-pointer",
                                                   "-fno-sanitize-recover=all"))
    ok = True
    for args in (("scen",), ("unit", 2, 100000), ("fuzz", 7, 500), ("hold", 3, 10, 30, 2000, 1000, 400000, 0),
                 ("shove", 3, 10, 30, 2000, 400000, 12000, 500000)):
        r = run(san, *args)
        ok &= check(r.returncode == 0, f"sanitizer {args}: {r.stderr[:400]}")
    print("   scenarios, unit 100k, fuzz 500, hold, shove:", "PASS" if ok else "FAIL")

    print("== 9. regression ==")
    r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r17-wheel-loop.py"), "5000"],
                       capture_output=True, text=True)
    check(r.returncode == 0, "R17 script: " + r.stdout[-800:])
    print("   cubiq-r17-wheel-loop.py 5000 (R16 → R14 → R13, TypeScript checks):", "PASS" if r.returncode == 0 else "FAIL")
    r = subprocess.run(["git", "diff", "--quiet", R17_COMMIT, "--", "firmware/cubiq/cubiq_fsm.c", "firmware/cubiq/cubiq_fsm.h",
                        "firmware/cubiq/cubiq_yaw.c", "firmware/cubiq/cubiq_yaw.h", "firmware/cubiq/cubiq_g12.c",
                        "firmware/cubiq/cubiq_contract.c", "src/shared/cubiq", "src/server", "src/client"], cwd=ROOT)
    check(r.returncode == 0, "FSM / yaw / G12 / contract / app changed since R17")
    print("   cubiq_fsm, cubiq_yaw, cubiq_g12, contract, src/shared/cubiq, server, client unchanged since R17:",
          "yes" if r.returncode == 0 else "NO")

    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
