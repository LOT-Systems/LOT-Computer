#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R31: the first HOP on a bench. Model, bench predictions and pass/fail reader.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R31.md

    python3 -I scripts/cubiq-r31-first-hop.py                     model + checks (exits 0 only if all pass)
    python3 -I scripts/cubiq-r31-first-hop.py --analyse FILE.csv  read a real bench session
         columns: surface,setting,trial,click_ms,land_ms[,video_mm]   (setting = pulse voltage, kept fixed for B2)

Model: shell and moving mass on one vertical axis; coil with R, L and back-EMF; elastic-damped stops at both ends of
the stroke; elastomer feet on a rigid table. Needs numpy. Deterministic.
"""
import csv
import math
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

G = 9.80665
FAIL = []
TARGET, TOL = 10.0, 3.0  # B2, mm

# Catalogue values as listed for Moticont LVCM-025-022-01 (reseller and maker listings, read through a search engine;
# to be confirmed on the maker's data sheet before ordering).
MOTOR = dict(K=3.1, R=3.4, L=1.5e-3)
COIL_G, BODY_G, F_CONT, F_PEAK, P_CONT = 20.0, 62.0, 4.7, 14.9, 8.0
FRAME_G = 25.0  # EST: printed 45 mm shell, linear guide, stops, feet
RIGS = {        # name: (moving mass g, total mass g)
    "PAPER  R03/R09 cube, 40 g moving": (40.0, 113.7),
    "RIG A  coil moves + 20 g ballast": (40.0, 40.0 + BODY_G + FRAME_G),
    "RIG B  magnet body moves": (BODY_G + 2.0, BODY_G + 2.0 + COIL_G + FRAME_G),
}
STROKE = 8e-3
K_FOOT, E_FOOT = 3.6e4, 0.2          # R07, R04 F19 (EST)
K_STOP, E_STOP, FRIC = 2.0e5, 0.3, 0.2  # EST


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("   CHECK FAILED:", msg)


def damper(k, m, e):
    """Viscous coefficient that gives rebound e for a mass m on a one-sided spring k."""
    ln = np.log(np.maximum(e, 1e-3))
    return 2 * (-ln / np.sqrt(math.pi ** 2 + ln ** 2)) * np.sqrt(k * m)


def hop(mr, M, V, mode="hold", T_pulse=None, dt=5e-6, t_end=0.22, stroke=STROKE, e_stop=E_STOP, fric=FRIC, K=None, R=None,
        k_foot=K_FOOT, v_hold=None, trace=False):
    """Vectorised over arrays. mode after the pulse: hold (small voltage up), short (coil shorted), open (no current).
    T_pulse None: the pulse ends when the mass first touches the top stop."""
    mr, M, V, stroke, e_stop, fric, k_foot = np.broadcast_arrays(*[np.atleast_1d(np.asarray(a, float)) for a in
                                                                    (mr, M, V, stroke, e_stop, fric, k_foot)])
    K = MOTOR["K"] if K is None else K
    R = MOTOR["R"] if R is None else R
    L = MOTOR["L"]
    n = mr.shape
    ms = M - mr
    cs, cf = damper(K_STOP, mr * ms / M, e_stop), damper(k_foot, M, E_FOOT)
    zs, zr = -M * G / k_foot, -mr * G / K_STOP      # shell height; mass position relative to shell, 0 .. stroke
    vs, vr, i = np.zeros(n), np.zeros(n), np.zeros(n)
    z0 = zs.copy()
    nan = lambda: np.full(n, np.nan)
    t_top, t_lift, t_land, t_rebot = nan(), nan(), nan(), nan()
    apex = np.zeros(n); v_hit = np.zeros(n); ipk = np.zeros(n); vlift = np.zeros(n)
    e_el, e_top, e_bot, e_ft, fpk2 = (np.zeros(n) for _ in range(5))
    n_air = np.zeros(n)
    done = np.zeros(n, bool)
    vh = (1.0 if v_hold is None else v_hold) * R / K * 1.0  # volts that give 1 N (or v_hold N) at standstill
    tr = []
    for k in range(int(t_end / dt)):
        t = k * dt
        done |= (~np.isnan(t_top)) if T_pulse is None else (t >= T_pulse)
        v = np.where(done, vh if mode == "hold" else 0.0, V)
        i = i + dt * (v - R * i - K * vr) / L
        if mode == "open":
            i = np.where(done, 0.0, i)
        fc = K * i                                                    # on the mass, up
        top = np.where(zr > stroke, np.maximum(K_STOP * (zr - stroke) + cs * vr, 0), 0)
        bot = np.where(zr < 0, np.maximum(-K_STOP * zr - cs * vr, 0), 0)
        fr = fric * np.tanh(vr / 5e-3)
        fm = fc - top + bot - fr
        ft = np.where(zs < 0, np.maximum(-k_foot * zs - cf * vs, 0), 0)
        am = fm / mr - G
        as_ = (-fm + ft) / ms - G
        vs = vs + dt * as_
        vr = vr + dt * (am - as_)
        hit = np.isnan(t_top) & (zr >= stroke)
        v_hit = np.where(hit, vr, v_hit); t_top = np.where(hit, t, t_top)
        zs, zr = zs + dt * vs, zr + dt * vr
        e_el += dt * np.where(done, 0, v * i)
        air = zs > 0
        e_top += dt * np.where(zr > stroke, np.maximum(cs * vr, -K_STOP * (zr - stroke)) * vr, 0)
        e_ft += dt * np.where(~air & ~np.isnan(t_lift), np.maximum(-cf * vs, k_foot * zs) * -vs, 0)
        up = np.isnan(t_lift) & air & ~np.isnan(t_top)
        t_lift = np.where(up, t, t_lift); vlift = np.where(up, vs, vlift)
        # the moving mass reaching the bottom stop, in the air (n_air) or after touchdown (t_rebot)
        b = (zr <= 0) & (zr - dt * vr > 0) & ~np.isnan(t_top)
        n_air += b & air & np.isnan(t_land)
        t_rebot = np.where(b & ~np.isnan(t_land) & np.isnan(t_rebot), t, t_rebot)
        apex = np.where(np.isnan(t_land), np.maximum(apex, zs - z0), apex)
        t_land = np.where(~np.isnan(t_lift) & np.isnan(t_land) & ~air & (t - t_lift > 5e-3), t, t_land)
        ipk = np.maximum(ipk, np.abs(i))
        if trace and k % 20 == 0:
            tr.append((t, zs[0], zr[0], i[0]))
    return dict(rise=apex * 1e3, v_hit=v_hit, t_top=t_top * 1e3, click=t_top * 1e3, land=t_land * 1e3,
                flight=(t_land - t_lift) * 1e3, n_air=n_air, second=(t_rebot - t_land) * 1e3, ipk=ipk, e_el=e_el * 1e3,
                e_top=e_top * 1e3, e_foot=e_ft * 1e3, trace=tr)


def rise_from_times(click_ms, land_ms):
    """What the bench reads: the end-stop click starts the flight, the knock ends it."""
    t = (np.asarray(land_ms) - np.asarray(click_ms)) * 1e-3
    return G * t * t / 8 * 1e3


def solve_v(mr, M, target=TARGET, mode="hold", **kw):
    v = np.linspace(2.0, 16.0, 281)             # one vectorised pass, then linear interpolation on 0.05 V
    r = hop(mr, M, v, mode, dt=1e-5, t_end=0.13, **kw)["rise"]
    j = int(np.argmax(r >= target))
    return float(v[j - 1] + (target - r[j - 1]) / (r[j] - r[j - 1]) * (v[j] - v[j - 1]))


def _job(a):
    """Pool worker: ("solve"|"hop", args, kwargs)."""
    return {"solve": solve_v, "hop": hop}[a[0]](*a[1], **a[2])


def zero_fail_bound(n, conf=0.95):
    """Lower bound on the true pass rate after n passes and no failure."""
    return (1 - conf) ** (1 / n)


def cp_lower(k, n, conf=0.95):
    """One-sided Clopper-Pearson lower bound on the pass rate, k passes of n."""
    if k == 0:
        return 0.0
    lo, hi = 0.0, 1.0
    for _ in range(60):
        p = (lo + hi) / 2
        tail = sum(math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))
        lo, hi = (p, hi) if tail < 1 - conf else (lo, p)
    return lo


def analyse(rows, bias=0.0, out=print):
    """Bench reader for B2. Returns True on PASS: at least 100 trials on each of 3 surfaces, one drive setting, all inside."""
    by, ok = {}, True
    for r in rows:
        by.setdefault((r["surface"].strip(), r["setting"].strip()), []).append(r)
    out("   surface      setting   n   mean mm    sd   min    max   inside   true rate at least (95 %)")
    for (s, v), rs in sorted(by.items()):
        h = rise_from_times([float(r["click_ms"]) for r in rs], [float(r["land_ms"]) for r in rs]) - bias
        k = int(np.sum(np.abs(h - TARGET) <= TOL))
        vid = [float(r["video_mm"]) - x for r, x in zip(rs, h) if (r.get("video_mm") or "").strip()]
        out("   %-12s %-7s %4d  %6.2f  %5.2f  %5.2f %6.2f  %3d/%-3d  %5.1f %%%s" %
            (s, v, len(h), h.mean(), h.std(ddof=1) if len(h) > 1 else 0, h.min(), h.max(), k, len(h), 100 * cp_lower(k, len(h)),
             "   video - sound %+.2f mm (n %d)" % (np.mean(vid), len(vid)) if vid else ""))
        ok &= k == len(h) and len(h) >= 100
    surfaces, settings = {s for s, _ in by}, {v for _, v in by}
    if len(surfaces) < 3:
        out("   B2 needs 3 surfaces, file has %d" % len(surfaces)); ok = False
    if len(settings) != 1:
        out("   B2 needs one drive setting on every surface, file has %d" % len(settings)); ok = False
    out("   B2: %s" % ("PASS" if ok else "NOT PASSED"))
    return ok


def main():
    km = MOTOR["K"] / math.sqrt(MOTOR["R"])
    print("1. CATALOGUE COIL")
    print("   km = %.2f N/sqrt(W) (target 1.5); listed continuous force implies %.1f W, listed %.1f W" % (km, (F_CONT / km) ** 2, P_CONT))
    check(km >= 1.5 and abs((F_CONT / km) ** 2 - P_CONT) < 0.5, "catalogue values agree with each other")

    pool = ProcessPoolExecutor(4)
    names = list(RIGS)
    kg = {nm: (RIGS[nm][0] / 1e3, RIGS[nm][1] / 1e3) for nm in names}
    V = dict(zip(names, pool.map(_job, [("solve", kg[nm], {}) for nm in names])))
    MODES, ES = ("hold", "short", "open"), (0.1, 0.3, 0.5)
    PULSE = (8, 10, 11, 12, 14, 16, 20, 25, 30, 40)
    f_base = {nm: pool.submit(_job, ("hop", (*kg[nm], V[nm]), {})) for nm in names}
    f_end = {(nm, m): pool.submit(_job, ("hop", (*kg[nm], V[nm], m), dict(e_stop=np.array(ES)))) for nm in names for m in MODES}
    f_dt = [pool.submit(_job, ("hop", (*kg[names[0]], V[names[0]]), dict(dt=d, t_end=0.13))) for d in (1e-5, 5e-6, 2.5e-6)]
    f_pulse = {(nm, p): pool.submit(_job, ("hop", (*kg[nm], V[nm]), dict(T_pulse=p / 1e3, dt=1e-5, t_end=0.16))) for nm in names for p in PULSE}
    rng = np.random.default_rng(31)
    N, f_mc = 4000, {}
    for nm in names:
        z = rng.standard_normal((7, N))
        kw = dict(stroke=STROKE + 1e-4 * z[0], e_stop=np.clip(0.3 + 0.05 * z[1], 0.05, 0.9), fric=np.clip(0.2 + 0.05 * z[2], 0, None),
                  K=MOTOR["K"] * (1 + 0.03 * z[3]), R=MOTOR["R"] * (1 + 0.04 * z[4]), k_foot=K_FOOT * (1 + 0.2 * np.clip(z[5], -3, 3)))
        f_mc[nm] = pool.submit(_job, ("hop", (*kg[nm], V[nm] * (1 + 0.02 * z[6])), dict(dt=1e-5, t_end=0.14, **kw)))

    print("2. HOP TO 10 mm, coil held up after the stroke")
    print("   rig                                 moving total | volts  peak A  peak N  stroke ms  hit m/s | elec mJ  stop mJ  landing mJ | flight ms")
    res = {}
    for nm, (mr, M) in RIGS.items():
        mr, M = kg[nm]
        r = res[nm] = {k: (v[0] if k != "trace" else v) for k, v in f_base[nm].result().items()}
        print("   %-35s %5.0f %5.1f | %5.2f   %5.2f   %5.2f     %5.1f     %5.2f | %6.0f   %6.1f     %6.1f    | %6.1f" %
              (nm, mr * 1e3, M * 1e3, V[nm], r["ipk"], r["ipk"] * MOTOR["K"], r["t_top"], r["v_hit"], r["e_el"], r["e_top"], r["e_foot"], r["flight"]))
        check(abs(r["rise"] - 10) < 0.1, "10 mm solved")
        check(r["ipk"] * MOTOR["K"] < F_PEAK, "within listed peak force")
        # independent hand check: momentum shared at the stop, then ballistic
        hand = (mr / M * r["v_hit"]) ** 2 / (2 * G) * 1e3
        print("      hand check, plastic stop, no feet, no hold: %.1f mm" % hand)
        res[nm]["hand"] = hand
    dt = [f.result()["rise"][0] for f in f_dt]
    print("   step size 10 / 5 / 2.5 us: %.3f / %.3f / %.3f mm" % tuple(dt))
    check(abs(dt[1] - dt[2]) < 0.03, "time step converged")

    print("3. WHAT THE MASS DOES AFTER THE CLICK (same pulse, three endings, three stops)")
    print("   rig  ending  stop e | rise mm  read mm  flight ms  hits bottom in air  second knock after landing ms")
    worst = 0
    for nm, (mr, M) in RIGS.items():
        for mode in MODES:
            r = f_end[nm, mode].result()
            rd = rise_from_times(r["click"], r["land"])
            for j, e in enumerate(ES):
                print("   %-6s %-5s  %.1f   | %6.2f  %6.2f   %6.1f          %d              %5.1f" %
                      (nm[:6], mode, e, r["rise"][j], rd[j], r["flight"][j], r["n_air"][j], r["second"][j]))
                if mode == "hold":
                    worst = max(worst, abs(rd[j] - r["rise"][j]))
    print("   sound method against true rise, hold ending: worst %.2f mm" % worst)

    print("3b. FIXED PULSE LENGTH, then hold (rise mm)")
    print("   pulse ms " + "".join("%7d" % p for p in PULSE))
    for nm in names:
        x = [f_pulse[nm, p].result()["rise"][0] for p in PULSE]
        print("   %-8s " % nm[:6] + "".join("%7.2f" % v for v in x))
        late = [v for v, p in zip(x, PULSE) if p > res[nm]["t_top"] + 0.5]
        check(max(late) - min(late) < 0.3, "a pulse longer than the stroke does not change the rise (%s)" % nm[:6])

    print("4. SPREAD: 4,000 hops per rig, fixed voltage, everything varying (sd)")
    print("   voltage 2 %, coil K 3 %, R 4 % (about 10 K), friction 0.05 N, stroke 0.1 mm, stop e 0.05, foot stiffness 20 %")
    for nm in names:
        r = f_mc[nm].result()
        ins = np.mean(np.abs(r["rise"] - TARGET) <= TOL)
        rd = rise_from_times(r["click"], r["land"])
        print("   %-6s mean %5.2f  sd %4.2f mm  inside 7-13 mm %6.2f %%   sound - true: mean %+.2f sd %.2f mm" %
              (nm[:6], r["rise"].mean(), r["rise"].std(), 100 * ins, np.mean(rd - r["rise"]), np.std(rd - r["rise"])))
        check(not np.isnan(rd).any(), "every simulated hop landed")

    print("5. SUPPLY VOLTAGE: the same motor rewound (turns x n: K x n, R x n^2, L x n^2)")
    nm = next(iter(RIGS))
    for v_end in (5.0, 4.0, 3.0):
        n = v_end / V[nm]
        print("   rail %.1f V during the pulse -> %.0f %% of the turns, peak %.1f A" % (v_end, 100 * n, res[nm]["ipk"] / n))

    print("6. HOW MANY TRIALS SAY WHAT (no failures, 95 % confidence)")
    for n in (20, 100, 300, 500):
        print("   %3d of %3d -> true pass rate at least %.1f %%" % (n, n, 100 * zero_fail_bound(n)))
    check(abs(cp_lower(100, 100) - zero_fail_bound(100)) < 1e-6, "two bounds agree")

    print("7. BENCH READER on made-up files (the reader is tested, not the cube)")
    def fake(sd, n, mean=10.0, surfaces=("oak", "glass", "laminate"), setting="S"):
        out = []
        for s in surfaces:
            for k, h in enumerate(rng.normal(mean, sd, n)):
                out.append(dict(surface=s, setting=setting, trial=str(k), click_ms="100", land_ms=repr(100 + 1e3 * math.sqrt(8 * max(h, .1) / 1e3 / G))))
        return out
    q = lambda *a: None
    check(analyse(fake(0.6, 100)), "good file passes")
    check(not analyse(fake(2.0, 100), out=q), "wide file fails")
    check(not analyse(fake(0.6, 20), out=q), "short file fails")
    check(not analyse(fake(0.6, 100, surfaces=("oak", "glass")), out=q), "two surfaces fail")
    check(not analyse(fake(0.6, 100, mean=14.0), out=q), "high file fails")
    check(not analyse(fake(0.6, 100, surfaces=("oak", "glass")) + fake(0.6, 100, surfaces=("laminate",), setting="T"), out=q), "mixed settings fail")
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    if "--analyse" in sys.argv:
        with open(sys.argv[sys.argv.index("--analyse") + 1], newline="") as f:
            sys.exit(0 if analyse(list(csv.DictReader(f))) else 1)
    sys.exit(main())
