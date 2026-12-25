#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R32: the first LEAP on a bench. Planar launch model, slip and tumble map, bench reader.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R32.md

    python3 -I scripts/cubiq-r32-first-leap.py                     model + checks (exits 0 only if all pass)
    python3 -I scripts/cubiq-r32-first-leap.py --analyse FILE.csv  read a real bench session
         columns: surface,setting,trial,click_ms,land_ms,travel_mm,pitch_deg
         click = plunger end stop, land = spent tip back on the table, travel and pitch = from the video at that moment

Model: rigid body in the launch plane (x forward, z up, pitch) plus the plunger as a point mass on a stiff guide.
Tip and two foot lines on elastic, damped contacts with Coulomb friction (stick and slip). Needs numpy. Deterministic.
"""
import csv
import math
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

G = 9.80665
FAIL = []
M_CUBE, H, I_CUBE = 0.1087, 0.02056, 38.8e-6   # R11: total mass, CoM height, pitch inertia
I_RIG = 31.6e-6                                # hardware/cubiq/leap-rig.py
B = 0.020                                      # half foot pitch, R05
STROKE = 6e-3                                  # R03
E_NOM = 43e-3                                  # R06/R07 v.0 LEAP spring
MP = 1.2e-3                                    # EST plunger + a third of the spring
MU_B, F0, OVER = 0.15, 0.15, 2.0               # EST bushing friction; constant drag N; load factor 1 + 2a/b
K_FOOT, E_FOOT, MU_FOOT = 3.6e4, 0.2, 0.5      # R07 / R04 F19 (EST)
K_TIP, K_LAT, K_STOP = 6e4, 2e5, 2e5           # EST
TARGET, TOL = 40.0, 10.0                       # B4, mm


def check(ok, msg):
    if not ok:
        FAIL.append(msg)
        print("   CHECK FAILED:", msg)


def leap(E=E_NOM, stroke=STROKE, preload=0.0, axis=30.0, mu=0.9, d=0.0, M=M_CUBE, mu_b=MU_B, f0=F0, mu_foot=MU_FOOT,
         k_tip=K_TIP, k_lat=K_LAT, grav=1.0, inertia=I_CUBE,
         sleeve=True, dt=4e-6, t_end=0.16):
    """All arguments broadcast. E: spring energy released over the stroke, J. preload: spring compression left at the end
    of the stroke / stroke. d: thrust line passes this far behind (+) or ahead (-) of the CoM, m.
    sleeve True: product, the spent tip gives way at landing (floating sleeve, R07). False: bench rig, the tip stays out."""
    E, stroke, preload, axis, mu, d, M, mu_b, f0, mu_foot, k_tip, k_lat, grav, inertia = [a.astype(float) for a in np.broadcast_arrays(
        *[np.atleast_1d(np.asarray(a, float)) for a in (E, stroke, preload, axis, mu, d, M, mu_b, f0, mu_foot, k_tip, k_lat, grav, inertia)])]
    n = E.shape
    k = 2 * E / (stroke ** 2 * ((1 + preload) ** 2 - preload ** 2))
    mb, a = M - MP, np.radians(axis)
    ux, uz = np.sin(a), np.cos(a)                    # body-frame thrust direction, tip -> body
    nx, nz = np.cos(a), -np.sin(a)
    # tip, body frame, retracted; the line passes the CoM at distance d on the side of -n (behind)
    px, pz = -H * np.tan(a) - d / np.cos(a), np.full(n, -H)
    kf = K_FOOT / 2
    cf = 2 * 0.456 * np.sqrt(kf * M / 2)             # damping ratio for e = 0.2
    ct, cl = 2 * 0.3 * np.sqrt(k_tip * MP), 2 * 0.3 * np.sqrt(k_lat * MP)
    g = G * grav                                     # grav 0: gravity off during the push only, for the cause test
    cs = 2 * 0.36 * math.sqrt(K_STOP * MP)
    x, z, th = np.zeros(n), H - M * G / K_FOOT, np.zeros(n)
    vx, vz, w = np.zeros(n), np.zeros(n), np.zeros(n)
    tx, tz = x + px, z + pz
    tvx, tvz = np.zeros(n), np.zeros(n)
    q = [np.zeros(n) for _ in range(3)]              # tangential stick deflection: tip, rear foot, front foot
    nan = lambda: np.full(n, np.nan)
    t_click, t_off, t_first, t_foot = nan(), nan(), nan(), nan()
    rec = {c: nan() for c in ("vx", "vz", "w", "x_first", "th_first", "x_foot", "th_foot")}
    slip, e_fr, thmax = np.zeros(n), np.zeros(n), np.zeros(n)
    drift = np.zeros(n)                              # worst departure from free flight, m/s
    r0x, r0z, r0t, was_gone = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n, bool)
    touched = np.zeros(n, bool)                      # any contact after take-off
    down = np.zeros(n, bool)                         # tip released by the sleeve after the flight
    for j in range(int(t_end / dt)):
        t = j * dt
        c, s = np.cos(th), np.sin(th)                # th > 0: nose down (clockwise)
        # body -> world: (X, Z) = (bx c + bz s, -bx s + bz c)
        UX, UZ = ux * c + uz * s, -ux * s + uz * c
        NX, NZ = nx * c + nz * s, -nx * s + nz * c
        rx, rz = tx - x, tz - z
        bx, bz = rx * c - rz * s, rx * s + rz * c
        ext = -((bx - px) * ux + (bz - pz) * uz)     # plunger extension
        lat = (bx - px) * nx + (bz - pz) * nz
        # relative velocity of the tip against the body point under it (clockwise w: v = w * (rz, -rx))
        dvx, dvz = tvx - (vx + w * rz), tvz - (vz - w * rx)
        vext, vlat = -(dvx * UX + dvz * UZ), dvx * NX + dvz * NZ
        gone = down & sleeve
        on = 1.0 - gone                                   # a released plunger pushes on nothing
        fs = on * k * np.clip(stroke * (1 + preload) - ext, 0, None)
        fl = -on * (k_lat * lat + cl * vlat)
        fb = on * (f0 + mu_b * OVER * np.abs(fl)) * np.tanh(vext / 0.01)
        stop = np.where(ext > stroke, np.maximum(K_STOP * (ext - stroke) + cs * vext, 0), 0)
        solid = np.where(ext < 0, np.maximum(-K_STOP * ext - cs * vext, 0), 0)
        fa = fs - fb - on * stop + on * solid                  # along -U on the tip
        fx, fz = -fa * UX + fl * NX, -fa * UZ + fl * NZ
        FX, FZ, T = -fx, -fz, -(rz * fx - rx * fz)   # on the body; T clockwise
        # table on the tip
        N = np.where((tz < 0) & ~gone, np.maximum(-k_tip * tz - ct * tvz, 0), 0)
        q[0] = np.where(N > 0, q[0] + tvx * dt, 0)
        ft = -(k_tip * q[0] + ct * tvx)
        lim = mu * N
        sl = (np.abs(ft) > lim) & (N > 0)
        ft = np.clip(ft, -lim, lim)
        q[0] = np.where(sl, -ft / k_tip, q[0])
        push = np.isnan(t_off)
        gg = np.where(push, g, G)
        slip += dt * np.where(sl & push & (N > 0.2), np.abs(tvx), 0)
        e_fr += dt * np.where(push, fb * vext + np.where(sl, np.abs(ft * tvx), 0), 0)
        feet = np.zeros(n)
        for i, side in ((1, -1), (2, 1)):
            gx, gz = side * B * c - H * s, -side * B * s - H * c
            zz, vfx, vfz = z + gz, vx + w * gz, vz - w * gx
            Nf = np.where(zz < 0, np.maximum(-kf * zz - cf * vfz, 0), 0)
            q[i] = np.where(Nf > 0, q[i] + vfx * dt, 0)
            ff = -(kf * q[i] + cf * vfx)
            cl_ = mu_foot * Nf
            ff2 = np.clip(ff, -cl_, cl_)
            q[i] = np.where(np.abs(ff) > cl_, -ff2 / kf, q[i])
            FX, FZ, T = FX + ff2, FZ + Nf, T + gz * ff2 - gx * Nf
            feet += Nf
        mm = np.where(gone, M, mb)
        vx, vz, w = vx + dt * FX / mm, vz + dt * (FZ / mm - gg), w + dt * T / inertia
        tvx = np.where(gone, vx + w * rz, tvx + dt * (fx + ft) / MP)
        tvz = np.where(gone, vz - w * rx, tvz + dt * ((fz + N) / MP - gg))
        x, z, th = x + dt * vx, z + dt * vz, th + dt * w
        tx, tz = tx + dt * tvx, tz + dt * tvz
        click = np.isnan(t_click) & (ext >= stroke)
        t_click = np.where(click, t, t_click)
        off = push & ~np.isnan(t_click) & (N <= 0) & (feet <= 0) & (t - t_click > 1e-3)
        t_off = np.where(off, t, t_off)
        Vx, Vz = (mb * vx + MP * tvx) / M, (mb * vz + MP * tvz) / M
        for key, v in (("vx", Vx), ("vz", Vz), ("w", w)):
            rec[key] = np.where(off, v, rec[key])
        air = ~np.isnan(t_off) & np.isnan(t_foot) & (feet <= 0) & (N <= 0) & ~touched
        # free flight, before the sleeve lets go (cube and plunger together) and after it (the released cube alone)
        cx, cz = np.where(gone, vx, Vx), np.where(gone, vz, Vz)
        new = off | (gone & ~was_gone)
        r0x, r0z, r0t, was_gone = np.where(new, cx, r0x), np.where(new, cz, r0z), np.where(new, t, r0t), gone
        drift = np.where(air, np.maximum(drift, np.abs(cx - r0x) + np.abs(cz - r0z + G * (t - r0t))), drift)
        touched |= ~np.isnan(t_off) & ~off & ((feet > 0) | (N > 0))
        down |= ~np.isnan(t_off) & (Vz < 0)
        fly = ~np.isnan(t_off) & (t - t_off > 5e-3)
        f_ = fly & np.isnan(t_first) & ((N > 0) | (feet > 0))
        t_first = np.where(f_, t, t_first)
        rec["x_first"], rec["th_first"] = np.where(f_, x, rec["x_first"]), np.where(f_, th, rec["th_first"])
        b_ = fly & np.isnan(t_foot) & (feet > 0)
        t_foot = np.where(b_, t, t_foot)
        rec["x_foot"], rec["th_foot"] = np.where(b_, x, rec["x_foot"]), np.where(b_, th, rec["th_foot"])
        thmax = np.maximum(thmax, np.abs(th))
    deg = np.degrees
    v2 = rec["vx"] ** 2 + rec["vz"] ** 2
    return dict(click=t_click * 1e3, off=t_off * 1e3, first=t_first * 1e3, foot=t_foot * 1e3, speed=np.sqrt(v2),
                elev=deg(np.arctan2(rec["vz"], rec["vx"])), rate=deg(rec["w"]), x_first=rec["x_first"] * 1e3,
                x_foot=rec["x_foot"] * 1e3, p_first=deg(rec["th_first"]), p_foot=deg(rec["th_foot"]), slip=slip * 1e3,
                eff=0.5 * M * v2 / E, x_end=x * 1e3, th_end=deg(th), thmax=deg(thmax), w_end=np.abs(deg(w)), z_end=z * 1e3, e_fr=e_fr * 1e3,
                drift=drift, rise=rec["vz"] ** 2 / 2 / G * 1e3)


def _job(kw):
    return leap(**kw)


def product_travel(v, elev, stroke=STROKE, axis=30.0):
    """Travel at the moment the feet of the product touch, landing level, from take-off speed and elevation."""
    a, e = math.radians(axis), np.radians(elev)
    vx, vz = v * np.cos(e), v * np.sin(e)
    return stroke * math.sin(a) * 1e3 + vx * (vz + np.sqrt(vz * vz + 2 * G * stroke * math.cos(a))) / G * 1e3


def hand(E, M=M_CUBE, stroke=STROKE, axis=30.0):
    """Independent check: energy minus lifting work and constant drag, plunger picked up at the stop, no rotation."""
    a = math.radians(axis)
    v = math.sqrt(2 * (E - M * G * stroke * math.cos(a) - F0 * stroke) / (M - MP)) * (M - MP) / M
    return float(product_travel(v, 90 - axis, stroke, axis))


def read_flight(click_ms, land_ms, travel_mm, pitch_deg, stroke=STROKE, axis=30.0):
    """What the bench reads. The spent tip stays out on the rig, so the first point to touch may be the tip or a foot; the
    pitch at that moment says how high the CoM is. travel is that of a dot at CoM height. Returns speed, elevation, deg/s."""
    t = (np.asarray(land_ms, float) - np.asarray(click_ms, float)) * 1e-3
    th, a = np.radians(np.asarray(pitch_deg, float)), math.radians(axis)
    c, s = np.cos(th), np.sin(th)
    tip = (-H * math.tan(a) - stroke * math.sin(a), -H - stroke * math.cos(a))
    low = np.max([bx * s - bz * c for bx, bz in ((-B, -H), (B, -H), tip)], axis=0)   # CoM height at first touch
    vz = (G * t * t / 2 + low - (H + stroke * math.cos(a))) / t
    vx = (np.asarray(travel_mm, float) * 1e-3 - stroke * math.sin(a)) / t
    return np.hypot(vx, vz), np.degrees(np.arctan2(vz, vx)), np.asarray(pitch_deg, float) / t


def analyse(rows, axis=30.0, out=print):
    """Bench reader for B4. PASS: 3 surfaces, at least 20 shots each, one setting, every shot worth 30-50 mm on the product
    and pitched less than 15 deg at first touch."""
    by, ok = {}, True
    for r in rows:
        by.setdefault((r["surface"].strip(), r["setting"].strip()), []).append(r)
    out("   surface      setting   n   speed m/s  elev deg  pitch rate   travel on the product: mean  min  max   inside")
    for (s, v), rs in sorted(by.items()):
        col = lambda k: [float(r[k]) for r in rs]
        sp, el, w = read_flight(col("click_ms"), col("land_ms"), col("travel_mm"), col("pitch_deg"), axis=axis)
        x, p = product_travel(sp, el, axis=axis), np.abs(col("pitch_deg"))
        k = int(np.sum((np.abs(x - TARGET) <= TOL) & (p < 15)))
        note = "  <- tip slipping?" if el.mean() > 90 - axis + 2 and w.mean() > 150 else ""
        out("   %-12s %-7s %3d     %5.3f     %5.1f     %6.0f                        %5.1f %5.1f %5.1f  %3d/%-3d%s" %
            (s, v, len(rs), sp.mean(), el.mean(), w.mean(), x.mean(), x.min(), x.max(), k, len(rs), note))
        ok &= k == len(rs) and len(rs) >= 20
    if len({s for s, _ in by}) < 3 or len({v for _, v in by}) != 1:
        out("   B4 needs 3 surfaces and one setting"); ok = False
    out("   B4: %s" % ("PASS" if ok else "NOT PASSED"))
    return ok


def main():
    pool = ProcessPoolExecutor(4)
    go = lambda **kw: pool.submit(_job, kw)
    mm = 1e-3
    k_spring = 2 * E_NOM / STROKE ** 2
    ES = np.array([24, 26, 28, 30, 36, 43]) * mm
    CAM = np.array([2.0, 3.0, 4.0, 4.84, 6.0]) * mm
    AX, MU = (15.0, 20.0, 30.0), (0.2, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.9)
    AIM = np.array([-2.5, -2.0, -1.6, -1.0, -0.5, 0.0]) * mm
    rng = np.random.default_rng(32)
    N = 400
    z = rng.standard_normal((7, 2 * N))
    mc = dict(E=np.repeat([28 * mm, E_NOM], N) * (1 + 0.05 * z[0]), M=M_CUBE + 1.5e-3 * z[1], d=0.3 * mm * np.clip(z[2], -3, 3),
              f0=np.clip(F0 + 0.1 * z[3], 0, None), mu_b=np.clip(MU_B + 0.05 * z[4], 0, None), mu=np.clip(0.9 + 0.1 * z[5], 0.6, None),
              k_tip=K_TIP * np.exp(0.5 * np.clip(z[6], -2, 2)))
    e20 = 36 * mm
    f = dict(
        jump=go(E=np.repeat([137 * mm, 104 * mm], len(AIM)), stroke=10 * mm, d=np.tile(AIM, 2), t_end=1.2),
        slip=go(E=np.repeat([28 * mm] * 3 + [e20], len(MU)), axis=np.repeat(AX + (20.0,), len(MU)), mu=np.tile(MU, 4), t_end=0.70),
        cam=go(E=np.tile(0.5 * k_spring * CAM ** 2, 3), stroke=np.tile(CAM, 3), mu=np.repeat([0.9, 0.4, 0.2], len(CAM)), t_end=0.60),
        E=go(E=ES), dt=go(E=28 * mm, dt=2e-6, t_end=0.14), aim=go(E=np.repeat([28 * mm, E_NOM], len(AIM)), d=np.tile(AIM, 2)),
        grav=go(E=28 * mm, grav=[1.0, 0.0]), mc=go(t_end=0.18, **mc),
        sens=go(E=28 * mm, k_tip=[1e4, 1.2e5] + [K_TIP] * 6, k_lat=[K_LAT] * 2 + [5e4, 3e5] + [K_LAT] * 4,
                f0=[F0] * 4 + [0.0, 0.6] + [F0] * 2, preload=[0.0] * 6 + [0.3, 1.0]),
        rig=go(E=np.array([28, 28, 28, 24, 32, 28]) * mm, d=np.array([0, -1.6, 1.6, 0, 0, 0]) * mm, mu=[.9, .9, .9, .9, .9, .4],
               sleeve=False, inertia=I_RIG, t_end=0.30),
        s20=go(E=np.array([33, 36, 39, 43]) * mm, axis=20.0, t_end=0.18))
    R = {k: v.result() for k, v in f.items()}
    for k, r in R.items():
        check(np.nanmax(r["drift"]) < 0.003, "free flight is free flight (%s)" % k)

    for k in ("jump", "slip", "cam"):                 # a tilt is a result only once the cube has stopped moving
        check(np.max(R[k]["w_end"]) < 20 and np.all((np.abs(R[k]["th_end"]) < 5) | (np.abs(R[k]["th_end"]) > 85)),
              "at rest on a face when the run ends (%s)" % k)

    r = R["E"]
    print("1. RANGE AGAINST SPRING ENERGY (30 deg axis, 6 mm stroke, thrust line through the CoM, good grip)")
    print("   spring mJ   push ms   speed m/s   take-off deg   share to motion   travel at first foot mm   hand check mm   pitch deg")
    for i, e in enumerate(ES):
        h = hand(e)
        print("     %4.0f       %4.1f      %5.3f         %4.1f            %2.0f %%                 %5.1f               %5.1f        %4.1f" %
              (e * 1e3, r["click"][i], r["speed"][i], r["elev"][i], 100 * r["eff"][i], r["x_foot"][i], h, r["p_foot"][i]))
        check(abs(h - r["x_foot"][i]) < 2.5, "hand check within 2.5 mm at %.0f mJ" % (e * 1e3))
    lift = M_CUBE * G * STROKE * math.cos(math.radians(30)) * 1e3
    print("   where 28 mJ goes: motion %.1f, lifting the cube %.1f, sliding friction %.1f, rest (stop, spin, tip) %.1f mJ" %
          (28 * r["eff"][2], lift, r["e_fr"][2], 28 - 28 * r["eff"][2] - lift - r["e_fr"][2]))
    print("   step 4 -> 2 us: travel %.2f -> %.2f mm, pitch rate %.1f -> %.1f deg/s" %
          (r["x_foot"][2], R["dt"]["x_foot"][0], r["rate"][2], R["dt"]["rate"][0]))
    check(abs(r["x_foot"][2] - R["dt"]["x_foot"][0]) < 0.1 and abs(r["rate"][2] - R["dt"]["rate"][0]) < 1, "time step converged")
    check(r["x_foot"][5] > 50 and 30 < r["x_foot"][2] < 50, "43 mJ is outside B4, 28 mJ inside")

    r = R["sens"]
    print("   28 mJ, unknowns one at a time: soft tip %.1f, hard tip %.1f, loose guide %.1f, stiff guide %.1f, no drag %.1f, drag 0.6 N %.1f, preload 0.3 / 1.0: %.1f / %.1f mm" % tuple(r["x_foot"]))
    print("                      pitch rate: " + " ".join("%.0f" % v for v in r["rate"]) + " deg/s")
    r = R["mc"]
    for i, e in enumerate((28, 43)):
        x = r["x_foot"][i * N:(i + 1) * N]
        print("   spread of %d simulated LEAPs at %d mJ: mean %.1f, sd %.1f mm, inside 30-50 mm %.0f %%, peak tilt up to %.0f deg" %
              (N, e, x.mean(), x.std(), 100 * np.mean(np.abs(x - 40) <= 10), r["thmax"][i * N:(i + 1) * N].max()))

    print("2. WHEN THE TIP SLIPS (peak tilt after launch; * = went over)")
    print("   axis  spring   " + "".join("   mu %.2f" % m for m in MU))
    th, xe, xf, w = (R["slip"][k].reshape(4, -1) for k in ("thmax", "x_end", "x_foot", "rate"))
    for i, (a, e) in enumerate(zip(AX + (20.0,), (28, 28, 28, 36))):
        print("   %2.0f    %2d mJ tilt" % (a, e) + "".join("  %6.0f%s" % (v, "*" if v > 60 else " ") for v in th[i]))
        print("               moved" + "".join("  %6.0f " % v for v in xe[i]))
        print("               rate " + "".join("  %6.0f " % v for v in w[i]))
        print("          first foot" + "".join("  %6.1f " % v for v in xf[i]))
    j4, j6 = MU.index(0.4), MU.index(0.6)
    check(th[2, j4] > 60 and th[2, j6] < 20, "30 deg: tumbles at mu 0.4, not at 0.6")
    check(th[3, j4] < 20, "20 deg at 36 mJ: stays up at mu 0.4")
    r = R["s20"]
    print("   20 deg axis, 33 / 36 / 39 / 43 mJ: travel " + " / ".join("%.1f" % v for v in r["x_foot"]) + " mm, body rise after take-off " +
          " / ".join("%.0f" % v for v in r["rise"]) + " mm")

    r = R["cam"]
    print("3. A SMALL TEST STRIDE (same spring, armed less)")
    print("   armed mm  spring mJ |  grip 0.9: travel  rate  tilt |  mu 0.4: travel  rate  tilt |  mu 0.2: travel  rate  tilt")
    q = {k: r[k].reshape(3, -1) for k in ("x_foot", "rate", "thmax")}
    for i, c in enumerate(CAM):
        print("     %4.2f     %5.1f    " % (c * 1e3, 0.5 * k_spring * c * c * 1e3) + "".join(
            "|          %5.1f  %4.0f  %4.0f  " % (q["x_foot"][j, i], q["rate"][j, i], q["thmax"][j, i]) for j in range(3)))
    check(q["thmax"][1:, 1].max() < 45 and q["rate"][1:, 1].min() > 1.5 * q["rate"][0, 1], "3 mm test stride stays up and tells grip from slip")

    r = R["grav"]
    L = H / math.cos(math.radians(30)) + STROKE / 2
    hand_w = math.degrees(M_CUBE * G * L * 0.5 / (I_CUBE + M_CUBE * L * L) * r["click"][0] / 1e3)
    print("4. PITCH WITH A PERFECT AIM")
    print("   28 mJ: %.0f deg/s with gravity, %.0f without gravity during the push; hand estimate of the gravity part %.0f" %
          (r["rate"][0], r["rate"][1], hand_w))
    check(abs((r["rate"][0] - r["rate"][1]) - hand_w) < 0.35 * hand_w, "gravity explains the pitch")
    a, jv = R["aim"], R["jump"]
    n = len(AIM)
    print("   line passes ahead of CoM by  |" + "".join("%7.1f" % (-v * 1e3) for v in AIM) + " mm")
    for lab, rr, o in (("LEAP 28 mJ", a, 0), ("LEAP 43 mJ", a, n), ("JUMP 137 mJ", jv, 0), ("JUMP 104 mJ", jv, n)):
        for key, nm in (("rate", "deg/s"), ("p_foot", "pitch at landing"), ("thmax", "peak tilt"), ("x_foot", "travel mm")):
            print("   %-11s %-16s |" % (lab, nm) + "".join("%7.1f" % v for v in rr[key][o:o + n]))
    q_ = np.abs(a["rate"][:n]) * 118.848 / (a["foot"][:n] - a["off"][:n])
    print("   G12 reads (q_eq, LEAP 28 mJ) |" + "".join("%7.1f" % v for v in q_) + "   limit for 150 mm: 34.96")
    # what G12 assumes for the JUMP: same thrust-line error, rate scaled by speed
    pred = a["rate"][:n] * jv["speed"][n:] / a["speed"][:n]
    print("   JUMP rate G12 implies        |" + "".join("%7.1f" % v for v in pred))
    check(q_[-1] > 34.964, "a perfectly aimed cube fails G12")

    print("5. WHAT THE RIG SHOWS (spent tip stays out) AND WHAT THE READER MAKES OF IT")
    r = R["rig"]
    sp, el, w_ = read_flight(r["click"], r["first"], r["x_first"], r["p_first"])
    print("   case                    click ms  first touch ms  travel mm  pitch deg | read: m/s  elev  deg/s | true: m/s  elev  deg/s | product mm")
    for i, nm in enumerate(("28 mJ, line through CoM", "28 mJ, 1.6 mm ahead", "28 mJ, 1.6 mm behind", "24 mJ", "32 mJ", "28 mJ, mu 0.4")):
        print("   %-24s %5.1f       %6.1f       %5.1f      %5.1f   |     %5.3f  %4.1f  %5.0f |     %5.3f  %4.1f  %5.0f |   %5.1f" %
              (nm, r["click"][i], r["first"][i], r["x_first"][i], r["p_first"][i], sp[i], el[i], w_[i], r["speed"][i], r["elev"][i], r["rate"][i],
               product_travel(sp, el)[i]))
        if i < 5:
            check(abs(sp[i] - r["speed"][i]) < 0.03 and abs(el[i] - r["elev"][i]) < 2, "reader recovers speed and angle (%s)" % nm)

    print("6. SPRING PRELOAD for 28 mJ over a 6 mm stroke (p = E/(k S) - S/2)")
    for k in (0.6, 0.8, 1.0, 1.2, 1.5):
        p = 28 / (k * 6) - 3
        print("   %.1f N/mm: compress %.2f mm before the stroke, force %.1f N ready, %.1f N at the end" % (k, p, k * (p + 6), k * p))
        check(abs(0.5 * k * ((p + 6) ** 2 - p ** 2) - 28) < 1e-9, "preload formula")

    print("7. BENCH READER on made-up files (the reader is tested, not the cube)")
    def fake(v=0.62, e=57.0, sd=0.015, n=20, surfaces=("oak", "glass", "laminate"), setting="S", pitch=5.0):
        rows = []
        for s in surfaces:
            for vv in rng.normal(v, sd, n):
                er, a_ = math.radians(e), math.radians(30)
                vx, vz = vv * math.cos(er), vv * math.sin(er)
                th_ = math.radians(pitch)
                tip = (-H * math.tan(a_) - STROKE * math.sin(a_), -H - STROKE * math.cos(a_))
                low = max(bx * math.sin(th_) - bz * math.cos(th_) for bx, bz in ((-B, -H), (B, -H), tip))
                t = (vz + math.sqrt(vz * vz - 2 * G * (low - H - STROKE * math.cos(a_)))) / G
                rows.append(dict(surface=s, setting=setting, trial="0", click_ms="50", land_ms=float(50 + t * 1e3),
                                 travel_mm=float(1e3 * (STROKE * 0.5 + vx * t)), pitch_deg=pitch))
        return rows
    quiet = lambda *a: None
    check(analyse(fake()), "good file passes")
    for nm, bad in (("strong spring", fake(v=0.79)), ("few shots", fake(n=10)), ("two surfaces", fake(surfaces=("oak", "glass"))),
                    ("wide", fake(sd=0.08)), ("tumbling", fake(pitch=40.0)),
                    ("mixed settings", fake(surfaces=("oak", "glass")) + fake(surfaces=("laminate",), setting="T"))):
        check(not analyse(bad, out=quiet), "bad file is rejected: " + nm)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    if "--analyse" in sys.argv:
        with open(sys.argv[sys.argv.index("--analyse") + 1], newline="") as fh:
            sys.exit(0 if analyse(list(csv.DictReader(fh))) else 1)
    sys.exit(main())
