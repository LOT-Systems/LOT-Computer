#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R19 verification: the v.2 traverse planner and the heading tune (F161-F168).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md

    python3 -I scripts/cubiq-r19-traverse.py [--no-regress]

Parts:
  0. build cubiq_nav.c + cubiq_r19_test.c (and the R18 loop it links) with gcc and clang (-std=c99 -Werror);
     planner scenarios t1-t11 and the tune table agree across compilers and meet their expectations
  1. unit: 1,000,000 random cases — CORDIC sin/cos and atan2 against libm, planner invariants P1-P6,
     the integer tune against the double formula
  2. F162/F163 the lag and the look: R10 replica, lag without prediction, lag with prediction, R17 / R18
     heading estimators, position blend, corridor
  3. F164 the shove in a traverse: estimator x D87 step x pivot
  4. F165 the tuned gain and gate through the traverse
  5. an independent Python model of the closed loop (written from the R19 text, not from the C)
  6. mutation checks: M12 prediction sign flipped, M13 atan2 quadrant handling removed
  7. gcc ASan + UBSan on scenarios, unit and two traverse grids; gcc = clang on a traverse row
  8. regression: scripts/cubiq-r18-heading.py 5000 (and through it R17 -> R16 -> R14 -> R13 and the
     TypeScript checks); cubiq_loop, FSM, yaw, G12, contract and app code unchanged since R18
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
R18_COMMIT = "60e123f"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_r19_test.c"]
FAIL = []
N = 20000


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, extra=()):
    exe = os.path.join(out, name)
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", FW, *extra,
                    "-o", exe] + [os.path.join(FW, s) for s in SRC] + ["-lm"], check=True)
    return exe


def run(exe, *args):
    p = subprocess.run([exe, *map(str, args)], capture_output=True, text=True)
    return p.returncode, p.stdout


def lines(out):
    return [json.loads(l) for l in out.splitlines() if l.strip()]


def trav(exe, sigma, gain, gate, predict, pivot, lag, step, shove, pos, corridor, n=N, seed=19):
    rc, out = run(exe, "trav", n, seed, sigma, gain, gate, predict, pivot, lag, step, shove, pos, corridor)
    assert rc == 0, out
    return json.loads(out)


def row(label, d):
    stop = d["stopped"] + d["timeout"]
    print(f"    {label:44s} {d['arrived']:6d} {stop:6d}  {d['p98_final_mm']:6.2f}  {d['p98_worst_mm']:6.2f}  "
          f"{d['over15']:6d}   {d['flights_p50']:3.0f}/{d['flights_p98']:<3.0f}  {d['pivots_per_run']:5.2f}  "
          f"{d['mj_per_run']:7.0f}")


HDR = ("    configuration                                arrived stopped p98 fin p98 wst >=15 mm  flights  pivots"
       "  mJ/trav")


def tune_ref(sig_deg, slip=1.044):
    q, r = slip * slip, sig_deg * sig_deg
    P = (q + math.sqrt(q * q + 4 * q * r)) / 2
    return P / (P + r), 4 * math.sqrt(P + r)


# ------------------------------------------------------------------ independent Python model (part 5)
def py_model(n, sigma_deg, gain, gate_deg, shove, pos_gain, seed=7):
    """Written from R19 §02-§04: look -> R18 blend/gate -> position blend -> plan (predict, pivot) -> fly."""
    rnd = random.Random(seed)
    I_B, KM = 38800e-9, 2800e-6
    LIM_SW, LIM_HOP, CLIP = 10.002, 11.560, 9.9
    T_SW, T_HOP = 0.084, 0.090305
    wrap = lambda a: (a + 180.0) % 360.0 - 180.0
    worst, flights_l, energy, arrived = [], [], 0.0, 0
    for _ in range(n):
        x = y = 0.0
        h = rnd.gauss(0, 1.044)
        he = 0.0
        xe = ye = None
        peak, fl = 0.0, 0
        shove_at = 2 + int(rnd.random() * 6) if shove else -1
        while fl < 40:
            if fl == shove_at:
                h = wrap(h + (15 + rnd.random() * 25) * (1 if rnd.random() < 0.5 else -1))
            xf, yf = x + rnd.gauss(0, 5), y + rnd.gauss(0, 5)
            f = h + rnd.gauss(0, sigma_deg)
            v = wrap(f - he)
            if gate_deg > 0 and abs(v) > gate_deg:
                he = wrap(f)
            elif 0 < gain < 1:
                he = wrap(he + gain * v)
            else:
                he = wrap(f)
            if xe is None or not (0 < pos_gain < 1):
                xe, ye = xf, yf
            else:
                xe, ye = xe + pos_gain * (xf - xe), ye + pos_gain * (yf - ye)
            if abs(ye) > 25:
                break
            if 200 - xe < 10:
                arrived += 1
                break
            py = ye + 20 * math.sin(math.radians(he))
            aim = max(-CLIP, min(CLIP, math.degrees(math.atan2(-0.8 * py, 20))))
            e = wrap(aim - he)
            pivot = abs(e) > LIM_SW or abs(py) > 25
            if pivot:
                aim = max(-CLIP, min(CLIP, math.degrees(math.atan2(-0.8 * ye, 20))))
                e = wrap(aim - he)
            lim, tf = (LIM_HOP, T_HOP) if pivot else (LIM_SW, T_SW)
            u = 0.0 if abs(e) <= 0.5 else max(-lim, min(lim, e))
            if not pivot:
                d = 20 * (1 + rnd.gauss(0, 0.10))
                x += d * math.cos(math.radians(h)) + rnd.gauss(0, 0.5)
                y += d * math.sin(math.radians(h)) + rnd.gauss(0, 0.5)
                xe += 20 * math.cos(math.radians(he))
                ye += 20 * math.sin(math.radians(he))
            else:
                x += rnd.gauss(0, 0.5)
                y += rnd.gauss(0, 0.5)
            h = wrap(h + u * (1 + rnd.gauss(0, 0.03)) + rnd.gauss(0, 1.044))
            he = wrap(he + u)
            tau = 0.8 * tf
            T = 4 * I_B * math.radians(abs(u)) / tau ** 2
            energy += T * T * tau / KM ** 2
            fl += 1
            peak = max(peak, abs(y))
        worst.append(peak)
        flights_l.append(fl)
    worst.sort()
    flights_l.sort()
    return {"p98_worst_mm": worst[int(0.98 * n)], "flights_p50": flights_l[n // 2], "mj_per_run": energy / n * 1e3,
            "arrived": arrived}


def main():
    regress = "--no-regress" not in sys.argv
    out = tempfile.mkdtemp(prefix="cubiq-r19-")

    print("== 0. BUILD + SCENARIOS ==")
    g = build("gcc", out, "r19_gcc")
    c = build("clang", out, "r19_clang")
    _, sg = run(g, "scen")
    _, sc = run(c, "scen")
    check(sg == sc, "scenarios differ between gcc and clang")
    S = {d["scen"]: d for d in lines(sg) if "scen" in d}
    lim = [d["limits"] for d in lines(sg) if "limits" in d][0]
    T = {d["tune"]["sigma"]: d["tune"] for d in lines(sg) if "tune" in d}
    for name, d in S.items():
        print(f"    {name:30s} {d['act']:14s} target {d['target']:8d}  turn {d['turn']:8d}  pred ({d['px']}, {d['py']}) um")
    exp = {"t1_on_track": ("swing", 0), "t2_left_5mm": ("swing", -9900), "t4_heading_5deg_no_predict": ("swing", 0),
           "t5_shoved_30deg_pivot": ("pivot", None), "t6_backwards_pivot": ("pivot", 0), "t7_arrived": ("arrived", None),
           "t8_corridor": ("stop_corridor", None), "t9_unknown": ("stop_heading", None),
           "t10_edge_of_corridor_pivot": ("pivot", None), "t11_bad_config": ("stop_config", None)}
    for k, (act, tgt) in exp.items():
        check(S[k]["act"] == act and (tgt is None or S[k]["target"] == tgt), f"scenario {k}")
    t3 = S["t3_heading_5deg_predicted"]
    ref_py = 20000 * math.sin(math.radians(5))
    ref_aim = math.degrees(math.atan2(-0.8 * ref_py, 20000)) * 1000
    check(t3["act"] == "swing" and abs(t3["py"] - ref_py) < 3 and abs(t3["target"] - ref_aim) < 3,
          "t3: predicted landing and aim")
    print(f"    flight turn limits: swing-hop {lim['swing_mdeg']} mdeg, HOP {lim['hop_mdeg']} mdeg (energy limits "
          f"{lim['swing_energy_mdeg']} / {lim['hop_energy_mdeg']} at 466 mJ)")
    print("    tune (slip 1.044 deg):  sigma   gain     gate")
    for s, t in sorted(T.items()):
        K, G = tune_ref(s / 1000)
        print(f"                            {s/1000:4.2f}°  {t['gain_ppm']/1e6:5.3f}  {t['gate_mdeg']/1000:6.2f}°")
        check(abs(t["gain_ppm"] / 1e6 - K) < 2e-6 and abs(t["gate_mdeg"] - G * 1000) <= 4.5, f"tune sigma {s}")
    for s, k in ((500, 0.84), (1000, 0.63), (2000, 0.40), (3000, 0.29)):  # R18 §03 Kalman column
        check(abs(T[s]["gain_ppm"] / 1e6 - k) < 0.006, f"tune sigma {s} vs R18 Kalman column {k}")

    print("== 1. UNIT ==")
    rc, u = run(g, "unit", 1000000)
    d = lines(u)[-1]
    print(f"    {d['unit']} cases: planner failures {d['fails']}; sin/cos max error {d['max_sincos_err']:.2e}; "
          f"atan2 max error {d['max_atan_err_mdeg']:.3f} mdeg; tune gain {d['tune_gain_err']:.1e}, "
          f"gate {d['tune_gate_err_mdeg']:.1f} mdeg")
    check(rc == 0 and d["fails"] == 0, "unit planner invariants")
    check(d["max_sincos_err"] < 2e-7 and d["max_atan_err_mdeg"] <= 2.0, "unit trig accuracy")

    print("== 2. THE LAG AND THE LOOK (no shove; 20 mm swing-hops, 200 mm, ToF 5 mm) ==")
    print(HDR)
    R = {}
    R["v0_15"] = trav(g, 0, 0, 0, 0, 0, 0, 0, 0, 0, 15000)
    row("R10 replica (aim this hop, heading known), 15", R["v0_15"])
    R["v0"] = trav(g, 0, 0, 0, 0, 0, 0, 0, 0, 0, 25000)
    row("R10 replica, planner corridor 25 mm", R["v0"])
    R["lag_np"] = trav(g, 0, 0, 0, 0, 0, 1, 0, 0, 0, 25000)
    row("lag, no prediction, heading fix exact", R["lag_np"])
    R["lag_p"] = trav(g, 0, 0, 0, 1, 0, 1, 0, 0, 0, 25000)
    row("lag, prediction (F162), heading fix exact", R["lag_p"])
    for s in (1000, 2000, 3000):
        R[f"r17_np_{s}"] = trav(g, s, 0, 0, 0, 0, 1, 0, 0, 0, 25000)
        row(f"σ {s/1000:.0f}°  R17 estimator, no prediction", R[f"r17_np_{s}"])
        R[f"r17_{s}"] = trav(g, s, 0, 0, 1, 0, 1, 0, 0, 0, 25000)
        row(f"σ {s/1000:.0f}°  R17 estimator, prediction", R[f"r17_{s}"])
        R[f"r18_{s}"] = trav(g, s, 400000, 12000, 1, 0, 1, 0, 0, 0, 25000)
        row(f"σ {s/1000:.0f}°  R18 blend 0.4 + gate 12°", R[f"r18_{s}"])
        for pg in (500000, 300000, 200000):
            R[f"pos{pg}_{s}"] = trav(g, s, 400000, 12000, 1, 0, 1, 0, 0, pg, 25000)
            row(f"σ {s/1000:.0f}°  R18 + position blend {pg/1e6:.1f} (F163)", R[f"pos{pg}_{s}"])
        R[f"rec_{s}"] = trav(g, s, 400000, 12000, 1, 1, 1, 0, 0, 300000, 25000)
        row(f"σ {s/1000:.0f}°  R19 proposal (+ pivot)", R[f"rec_{s}"])
    check(R["v0"]["p98_worst_mm"] < 9.5 and R["v0"]["over15"] == 0, "R10 replica within R10's 8.9 mm (± MC)")
    check(R["v0_15"]["stopped"] > 10 * max(1, R["v0"]["stopped"]), "15 mm corridor on a raw look false-stops")
    check(R["lag_np"]["p98_worst_mm"] > R["lag_p"]["p98_worst_mm"] + 0.5, "F162: prediction recovers the lag")
    for s in (1000, 2000, 3000):
        check(R[f"r17_np_{s}"]["p98_worst_mm"] > R[f"r17_{s}"]["p98_worst_mm"], f"prediction helps at σ {s}")
        check(R[f"pos300000_{s}"]["mj_per_run"] < 0.6 * R[f"r18_{s}"]["mj_per_run"], f"F163 energy at σ {s}")
        check(R[f"pos300000_{s}"]["p98_worst_mm"] <= R[f"r18_{s}"]["p98_worst_mm"], f"F163 accuracy at σ {s}")
        rec = R[f"rec_{s}"]
        check(rec["arrived"] == N and rec["over15"] == 0 and rec["p98_worst_mm"] < 10, f"R19 proposal gate at σ {s}")

    print("== 3. THE SHOVE IN A TRAVERSE (15-40°, unseen, before a random flight 2-7) ==")
    print(HDR)
    for s in (1000, 2000, 3000):
        R[f"sa_{s}"] = trav(g, s, 0, 0, 1, 0, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  R17 estimator, no pivot", R[f"sa_{s}"])
        R[f"sb_{s}"] = trav(g, s, 400000, 12000, 1, 0, 1, 3000, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  blend + gate, D87 3° steps, no pivot", R[f"sb_{s}"])
        R[f"sc_{s}"] = trav(g, s, 400000, 12000, 1, 0, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  blend + gate, no steps, no pivot", R[f"sc_{s}"])
        R[f"se_{s}"] = trav(g, s, 400000, 0, 1, 1, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  blend, no gate, pivot", R[f"se_{s}"])
        R[f"sf_{s}"] = trav(g, s, 0, 0, 1, 1, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  R17 estimator, pivot", R[f"sf_{s}"])
        R[f"sd_{s}"] = trav(g, s, 400000, 12000, 1, 1, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  R19 proposal: blend + gate, no steps, pivot", R[f"sd_{s}"])
        check(R[f"sa_{s}"]["over15"] > N // 2, f"without pivot a shove breaks the gate (σ {s})")
        check(R[f"sb_{s}"]["over15"] > R[f"sc_{s}"]["over15"], f"D87 steps make a traverse shove worse (σ {s})")
        d = R[f"sd_{s}"]
        check(d["arrived"] == N and d["over15"] <= 2 and d["p98_worst_mm"] < 9, f"F164 proposal under shove (σ {s})")
        check(R[f"se_{s}"]["over15"] > d["over15"], f"the gate matters under shove (σ {s})")
        check(R[f"sf_{s}"]["flights_p98"] >= d["flights_p98"], f"R17 estimator costs flights (σ {s})")

    print("== 4. THE TUNED GAIN AND GATE IN A TRAVERSE (F165) ==")
    print(HDR)
    for s in (1000, 2000, 3000):
        t = T[s]
        for sh in (0, 1):
            R[f"tu{sh}_{s}"] = trav(g, s, t["gain_ppm"], t["gate_mdeg"], 1, 1, 1, 0, sh, 300000, 25000)
            row(f"σ {s/1000:.0f}°  tuned g {t['gain_ppm']/1e6:.2f} gate {t['gate_mdeg']/1000:.1f}°"
                f"{', shove' if sh else ''}", R[f"tu{sh}_{s}"])
        gm = min(t["gate_mdeg"], 12000)
        R[f"tm_{s}"] = trav(g, s, t["gain_ppm"], gm, 1, 1, 1, 0, 1, 300000, 25000)
        row(f"σ {s/1000:.0f}°  tuned g, gate min(tuned, 12°), shove", R[f"tm_{s}"])
        check(R[f"tu0_{s}"]["over15"] == 0, f"tuned, no shove (σ {s})")
        check(R[f"tm_{s}"]["over15"] <= 2, f"tuned + capped gate under shove (σ {s})")

    print("== 5. INDEPENDENT PYTHON MODEL (5,000 runs each) ==")
    for label, s, sh in (("σ 2°, no shove", 2.0, 0), ("σ 2°, shove", 2.0, 1), ("σ 3°, shove", 3.0, 1)):
        p = py_model(5000, s, 0.4, 12.0, sh, 0.3)
        cr = R[f"{'sd' if sh else 'rec'}_{int(s*1000)}"]
        dw = p["p98_worst_mm"] / cr["p98_worst_mm"] - 1
        de = p["mj_per_run"] / cr["mj_per_run"] - 1
        print(f"    {label:16s} p98 worst  C {cr['p98_worst_mm']:5.2f}  Py {p['p98_worst_mm']:5.2f} ({dw:+.1%})   "
              f"flights p50  C {cr['flights_p50']:.0f}  Py {p['flights_p50']}   mJ  C {cr['mj_per_run']:5.0f}  "
              f"Py {p['mj_per_run']:5.0f} ({de:+.1%})")
        check(abs(dw) < 0.12 and abs(de) < 0.15 and abs(p["flights_p50"] - cr["flights_p50"]) <= 1,
              f"Python model agreement ({label})")

    print("== 6. MUTATIONS ==")
    m12 = build("gcc", out, "m12", ("-DCUBIQ_R19_MUT_PREDICT_SIGN",))
    _, o = run(m12, "scen")
    t3m = [d for d in lines(o) if d.get("scen") == "t3_heading_5deg_predicted"][0]
    caught12 = abs(t3m["target"] - ref_aim) >= 3
    print(f"    M12 prediction sign flipped: t3 target {t3m['target']} (expected ≈ {ref_aim:.0f}) -> "
          f"{'caught' if caught12 else 'MISSED'}")
    m13 = build("gcc", out, "m13", ("-DCUBIQ_R19_MUT_ATAN_QUADRANT",))
    _, o = run(m13, "unit", 100000)
    caught13 = lines(o)[-1]["max_atan_err_mdeg"] > 2.0
    print(f"    M13 atan2 quadrant handling removed: unit atan2 error {lines(o)[-1]['max_atan_err_mdeg']:.0f} mdeg -> "
          f"{'caught' if caught13 else 'MISSED'}")
    check(caught12 and caught13, "mutations")

    print("== 7. SANITIZERS + COMPILERS ==")
    a = build("gcc", out, "asan", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"))
    ok = run(a, "scen")[0] == 0 and run(a, "unit", 100000)[0] == 0
    ok = ok and trav(a, 2000, 400000, 12000, 1, 1, 1, 0, 1, 300000, 25000, n=2000)["n"] == 2000
    ok = ok and trav(a, 3000, 0, 0, 0, 0, 1, 3000, 1, 0, 15000, n=2000)["n"] == 2000
    print(f"    ASan + UBSan: {'PASS' if ok else 'FAIL'}")
    check(ok, "sanitizers")
    same = trav(g, 2000, 400000, 12000, 1, 1, 1, 0, 1, 300000, 25000) == \
        trav(c, 2000, 400000, 12000, 1, 1, 1, 0, 1, 300000, 25000)
    print(f"    gcc = clang on the σ 2° shove row: {'yes' if same else 'NO'}")
    check(same, "gcc = clang traverse")

    print("== 8. REGRESSION ==")
    unchanged = subprocess.run(["git", "-C", ROOT, "diff", "--quiet", R18_COMMIT, "--",
                                "firmware/cubiq/cubiq_loop.c", "firmware/cubiq/cubiq_loop.h",
                                "firmware/cubiq/cubiq_fsm.c", "firmware/cubiq/cubiq_fsm.h",
                                "firmware/cubiq/cubiq_yaw.c", "firmware/cubiq/cubiq_yaw.h",
                                "firmware/cubiq/cubiq_g12.c", "firmware/cubiq/cubiq_g12.h",
                                "firmware/cubiq/cubiq_contract.c", "firmware/cubiq/cubiq_contract.h",
                                "src/shared/cubiq", "src/server", "src/client"]).returncode == 0
    print(f"    cubiq_loop, FSM, yaw, G12, contract, src/shared/cubiq, server, client unchanged since R18: "
          f"{'yes' if unchanged else 'NO'}")
    check(unchanged, "R18 code unchanged")
    if regress:
        p = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r18-heading.py"), "5000"],
                           capture_output=True, text=True)
        tail = [l for l in p.stdout.splitlines() if l.strip()][-1:] or ["(no output)"]
        print(f"    cubiq-r18-heading.py 5000 (R17 -> R16 -> R14 -> R13, TypeScript checks): "
              f"{'PASS' if p.returncode == 0 else 'FAIL'} [{tail[0].strip()}]")
        check(p.returncode == 0, "R18 regression")
    else:
        print("    (skipped: --no-regress)")

    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)}): " + "; ".join(FAIL))
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
