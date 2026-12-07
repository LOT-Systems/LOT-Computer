#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R16 verification: FSM v0.5, the reaction-wheel turn-hop (F136-F143).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md

    python3 -I scripts/cubiq-r16-yaw.py [FUZZ_RUNS]        (default 20000)

Parts:
  0. build firmware/cubiq/cubiq_yaw.c + cubiq_r16_test.c with gcc and clang (-std=c99 -Werror), run
     limits, scenarios s1-s11 and the invariant fuzz (Y1-Y6, F141); outputs must agree across compilers
  1. integer limits vs the float formula (R10 §04): turn = T*tau^2/(4*I_b), speed cap
  2. independent rigid-body check (float RK4 gyrostat): the body turn equals the C plan, and a tumble
     present at liftoff stays fixed in space while the body yaws under it (F139)
  3. the window trade: turn limit vs early-touchdown exposure and table scuff (F140)
  4. energy per turn: E = T^2 tau / Km^2 = 16 I^2 psi^2 / (Km^2 tau^3) (F142), EST motor constants
  5. heading: v.0 random walk vs v.2 heading hold, and the 90 degree re-aim of Use Case 16 (F143)
  6. mutation checks: five deliberate bugs in a copy of cubiq_yaw.c must each be caught
  7. ASan + UBSan: scenarios + fuzz
  8. regression: R14 pass script, R10 + R15 TypeScript checks; cubiq_fsm.c unchanged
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
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_r16_test.c"]
FAIL = []

I_B = 38800e-9      # kg m^2 (R10 §04, EST)
I_W = 544e-9
T_MAX = 6e-3        # N m (EST)
T_FRIC = 10e-3      # N m (R10, EST)
W_MAX = 12000 * 2 * math.pi / 60
RATIO = (I_B + I_W) / I_W
FLIGHT_HOP = 90305e-6
FLIGHT_LEAP = 117743e-6


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, name, src_dir=FW, extra=()):
    exe = os.path.join(out, name)
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-I", src_dir, *extra,
                    "-o", exe] + [os.path.join(src_dir, s) for s in SRC], check=True)
    return exe


def run(exe, *args):
    return subprocess.run([exe, *map(str, args)], capture_output=True, text=True)


def jl(text):
    return [json.loads(x) for x in text.splitlines() if x.strip()]


def limit_float(flight_s, win=(0.10, 0.90)):
    tau = flight_s * (win[1] - win[0])
    th_t = T_MAX * tau * tau / (4 * I_B)
    th_w = W_MAX * tau / 2 / RATIO
    return math.degrees(min(th_t, th_w))


# ---------------------------------------------------------------- part 2: gyrostat
def quat_mul(a, b):
    w1, x1, y1, z1 = a
    w2, x2, y2, z2 = b
    return (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2, w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
            w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2)


def rotate(q, v):
    w, x, y, z = q
    p = quat_mul(quat_mul(q, (0.0, *v)), (w, -x, -y, -z))
    return p[1:]


def gyrostat(turn_deg, tau, q0_dps, steps=4000):
    """Isotropic body I_B (cube) + wheel I_W about body z. Bang-bang wheel torque for a body turn
    turn_deg in time tau; initial body rate (0, q0, 0). Returns body yaw (deg, from the attitude),
    final wheel relative speed, and the angle between the inertial tumble axis and the body y axis."""
    T = -4 * I_B * math.radians(turn_deg) / tau ** 2   # wheel torque opposite to the wanted body turn
    w = [0.0, math.radians(q0_dps), 0.0]     # body rates (body frame)
    Om = 0.0                                 # wheel speed relative to the body
    q = (1.0, 0.0, 0.0, 0.0)
    dt = tau / steps

    def deriv(w, Om, tw):
        # tw: torque on the wheel about body z, constant over a step (the switch is on a step boundary)
        h = I_W * (Om + w[2])                # wheel absolute spin momentum about z
        # body (excluding wheel spin): I_B wdot = -w x (I_B w + h e_z) - tw e_z ; wheel: I_W (Om_dot + wz_dot) = tw
        L = (I_B * w[0], I_B * w[1], I_B * w[2] + h)
        c = (w[1] * L[2] - w[2] * L[1], w[2] * L[0] - w[0] * L[2], w[0] * L[1] - w[1] * L[0])
        wd = [-c[0] / I_B, -c[1] / I_B, (-c[2] - tw) / I_B]
        Omd = tw / I_W - wd[2]
        return wd, Omd

    for k in range(steps):
        tw = T if k < steps // 2 else -T
        k1w, k1o = deriv(w, Om, tw)
        w2 = [w[i] + k1w[i] * dt / 2 for i in range(3)]
        k2w, k2o = deriv(w2, Om + k1o * dt / 2, tw)
        w3 = [w[i] + k2w[i] * dt / 2 for i in range(3)]
        k3w, k3o = deriv(w3, Om + k2o * dt / 2, tw)
        w4 = [w[i] + k3w[i] * dt for i in range(3)]
        k4w, k4o = deriv(w4, Om + k3o * dt, tw)
        wn = [w[i] + dt / 6 * (k1w[i] + 2 * k2w[i] + 2 * k3w[i] + k4w[i]) for i in range(3)]
        Om += dt / 6 * (k1o + 2 * k2o + 2 * k3o + k4o)
        wm = [(w[i] + wn[i]) / 2 for i in range(3)]
        mag = math.sqrt(sum(c * c for c in wm))
        if mag > 0:
            a = mag * dt / 2
            dq = (math.cos(a), *(c / mag * math.sin(a) for c in wm))
            q = quat_mul(q, dq)
        w = wn
    x_b = rotate(q, (1.0, 0.0, 0.0))
    yaw = math.degrees(math.atan2(x_b[1], x_b[0]))
    w_in = rotate(q, tuple(w))               # body rate in the inertial frame
    y_b = rotate(q, (0.0, 1.0, 0.0))
    ang = 0.0
    nw = math.sqrt(sum(c * c for c in w_in))
    if nw > 1e-12:
        cosang = abs(sum(w_in[i] * y_b[i] for i in range(3))) / nw
        ang = math.degrees(math.acos(min(1.0, cosang)))
    return yaw, Om, w_in, ang


def main():
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
    out = tempfile.mkdtemp(prefix="cubiq-r16-")

    print("== 0. build + C tests ==")
    exes = {cc: build(cc, out, "r16_" + cc) for cc in ("gcc", "clang")}
    res = {}
    for cc, exe in exes.items():
        r_l, r_s, r_f = run(exe, "limits"), run(exe, "scenarios"), run(exe, "fuzz", runs)
        check(r_l.returncode == 0 and r_s.returncode == 0 and r_f.returncode == 0,
              f"{cc}: C tests exit {r_l.returncode}/{r_s.returncode}/{r_f.returncode}: {r_s.stderr[:400]}{r_f.stderr[:400]}")
        res[cc] = (r_l.stdout, r_s.stdout, r_f.stdout)
    check(res["gcc"] == res["clang"], "gcc and clang outputs differ")
    limits = jl(res["gcc"][0])
    scen = {s["s"]: s for s in jl(res["gcc"][1])}
    fz = json.loads(res["gcc"][2])
    for s in scen.values():
        print(f"   {s['s']:34s} flown {s['flown']:2d} req {s['req']:6d} plan {s['plan']:6d} achieved "
              f"{s['achieved']:6d} mdeg  {s['reason']:11s} T {s['torque']:5d} uN·m  peak {s['peak_rpm']:5d} rpm  "
              f"td {s['td_rate_mdps'] / 1000:7.1f} dps  end {s['state']}")
    print(f"   fuzz {fz['runs']} gestures: done {fz['done']} clipped {fz['clipped']} short {fz['short']} "
          f"abort {fz['abort']} policy_zero {fz['policy_zero']} no_flight {fz['no_flight']} stale {fz['stale']} "
          f"fails {fz['fails']}")

    print("== 1. limits: integer C vs float formula ==")
    print("   flight                 us      C mdeg   float deg   R10 §04")
    r10 = {"hop_10mm": 11.4, "swing_20mm_60deg": 9.9, "swing_40mm_60deg": 19.7}
    for l in limits:
        f = limit_float(l["us"] * 1e-6)
        check(abs(l["limit_mdeg"] / 1000 - f) < 0.005, f"limit {l['flight']} C {l['limit_mdeg']} vs {f:.4f}")
        print(f"   {l['flight']:18s} {l['us']:7d} {l['limit_mdeg']:9d}   {f:9.3f}   {r10.get(l['flight'], '')}")
    print("   (R10 printed 11.4 deg for the HOP from a rounded 72 ms window; the exact 80 % of 90.305 ms is "
          "72.24 ms -> 11.56 deg. Same model, rounding only.)")

    print("== 2. rigid body (float gyrostat, independent of the C) ==")
    for name in ("s1_hop_5deg", "s2_hop_30deg_clipped", "s3_hop_minus8", "s4_leap_15_capped"):
        s = scen[name]
        tau = (s["t_end"] - s["t_start"]) * 1e-6
        yaw, Om, _, _ = gyrostat(s["plan"] / 1000, tau, 0.0)
        check(abs(yaw - s["achieved"] / 1000) < 0.02, f"{name}: gyrostat {yaw:.4f} vs C {s['achieved']}")
        check(abs(Om) < 1e-6 * W_MAX, f"{name}: wheel not at rest in the float model ({Om})")
        print(f"   {name:24s} C {s['achieved'] / 1000:8.3f} deg   float {yaw:8.3f} deg   wheel at end {Om:.2e} rad/s")
    print("   F139 tumble axis: q0 = pitch rate at liftoff, the turn psi done in the LEAP window")
    print("      q0 dps   psi deg   body yaw   |w| before   |w| after   tumble-axis vs body-y   roll share sin(psi)")
    tau_leap = FLIGHT_LEAP * 0.8
    for q0 in (10.0, 35.0):
        for psi in (5.0, 9.9, 20.0):
            yaw, Om, w_in, ang = gyrostat(psi, tau_leap, q0)
            mag = math.degrees(math.sqrt(sum(c * c for c in w_in)))
            check(abs(mag - q0) < 1e-3 * q0, f"tumble magnitude changed {mag} vs {q0}")
            check(abs(ang - abs(yaw)) < 0.05, f"tumble axis angle {ang:.3f} != body yaw {yaw:.3f}")
            print(f"      {q0:6.1f}   {psi:6.1f}   {yaw:8.3f}   {q0:10.3f}   {mag:9.3f}   {ang:12.3f} deg"
                  f"            {math.sin(math.radians(psi)) * 100:5.1f} %")

    print("== 3. window trade (HOP, flight-time spread EST) ==")
    print("   window        HOP limit  P(td before end) s=3%  s=6%   turn kept @-15%   scuff @-15%   scuff worst")
    rows = []
    for win in ((0.05, 0.95), (0.10, 0.90), (0.10, 0.80), (0.05, 0.75), (0.15, 0.85)):
        lim = limit_float(FLIGHT_HOP, win)
        tau = FLIGHT_HOP * (win[1] - win[0])
        psi = min(10.0, lim)
        T = 4 * I_B * math.radians(psi) / tau ** 2
        a_rel = T * (1 / I_W + 1 / I_B)

        def at(frac):
            t = FLIGHT_HOP * frac - FLIGHT_HOP * win[0]
            if t <= 0:
                return 0.0, 0.0
            h = tau / 2
            if t >= tau:
                return 0.0, a_rel * h * h
            if t <= h:
                return a_rel * t, 0.5 * a_rel * t * t
            return a_rel * (tau - t), a_rel * h * h - 0.5 * a_rel * (tau - t) ** 2

        def scuff(w_rel):
            wb = w_rel / RATIO
            return math.degrees(wb * wb * I_B / (2 * (T_FRIC + T_MAX)))

        p3 = 0.5 * math.erfc((1 - win[1]) / 0.03 / math.sqrt(2))
        p6 = 0.5 * math.erfc((1 - win[1]) / 0.06 / math.sqrt(2))
        w85, th85 = at(0.85)
        worst = max(scuff(at(f / 1000)[0]) for f in range(int(win[0] * 1000), int(win[1] * 1000) + 1))
        kept = math.degrees(th85 / RATIO) / psi * 100
        rows.append((win, lim, p3, p6, kept, scuff(w85), worst))
        print(f"   {int(win[0] * 100):2d}-{int(win[1] * 100):2d} %       {lim:6.2f}°     {p3:9.2e}  {p6:9.2e}   "
              f"{kept:7.1f} %         {scuff(w85):6.3f}°        {worst:6.3f}°  (10° turn)")
    check(rows[1][1] > 11.0 and rows[1][5] < 0.1, "window 10-90 trade out of bounds")

    print("== 4. energy per turn (copper loss; H-bridge braking returns the kinetic energy) ==")
    print("   E = T^2 tau / Km^2 = 16 I_b^2 psi^2 / (Km^2 tau^3). Km = Kt/sqrt(R), EST.")
    print("   Km mN·m/sqrt(W)    HOP 2°     HOP 5°     HOP 11.6°   LEAP 5°    LEAP 9.9°   supercap window 640 mJ")
    for km in (2.0, 2.8, 4.0):
        Km = km * 1e-3
        cells = []
        for fl, psi in ((FLIGHT_HOP, 2), (FLIGHT_HOP, 5), (FLIGHT_HOP, limit_float(FLIGHT_HOP)),
                        (FLIGHT_LEAP, 5), (FLIGHT_LEAP, 9.9)):
            tau = fl * 0.8
            e = 16 * I_B ** 2 * math.radians(psi) ** 2 / (Km ** 2 * tau ** 3)
            cells.append(f"{e * 1e3:7.1f} mJ")
        print(f"   {km:4.1f}               " + "  ".join(cells))
    tau_h, tau_l = FLIGHT_HOP * 0.8, FLIGHT_LEAP * 0.8
    print(f"   tau^3 rule: the same turn on a LEAP costs {(tau_h / tau_l) ** 3 * 100:.0f} % of it on a HOP.")
    Kt, R = 2.0e-3, 0.5
    s2 = scen["s2_hop_30deg_clipped"]
    w_pk = s2["peak_rpm"] * 2 * math.pi / 60
    v_need = (T_MAX / Kt) * R + Kt * w_pk
    print(f"   supply check (Kt 2.0 mN·m/A, R 0.5 Ω EST, max HOP turn): {T_MAX / Kt:.1f} A, "
          f"IR {T_MAX / Kt * R:.2f} V + back-EMF {Kt * w_pk:.2f} V = {v_need:.2f} V vs supercap floor 3.0 V")
    check(v_need < 3.0, "supply headroom")

    print("== 5. heading ==")
    rng = random.Random(16)
    slip = math.hypot(1.0, 0.3)   # R10: landing slip 1.0 deg + trim 0.3 deg (EST)
    per_day = 8                   # flights per day (Use Case 16 operator, EST)
    v0 = []
    for _ in range(2000):
        h = 0.0
        for _ in range(per_day * 30):
            h += rng.gauss(0, slip)
        v0.append(abs(h))
    v0.sort()
    hold = []
    for _ in range(2000):
        h, worst = 0.0, 0.0
        for _ in range(per_day * 30):
            cmd = max(-limit_float(FLIGHT_HOP), min(limit_float(FLIGHT_HOP), -h))
            h += cmd + rng.gauss(0, slip)
            worst = max(worst, abs(h))
        hold.append(worst)
    hold.sort()
    print(f"   v.0 (no wheel), {per_day} flights/day, 30 days: |heading| p50 {v0[1000]:.1f}°, p95 {v0[1900]:.1f}°")
    print(f"   v.2 heading hold (one correction per flight): worst over 30 days p50 {hold[1000]:.1f}°, "
          f"p95 {hold[1900]:.1f}°")
    check(hold[1900] < 6.0, "heading hold p95 too large")
    for cap in (limit_float(FLIGHT_HOP), 6.0, 3.0):
        n = math.ceil(90 / cap)
        e = n * 16 * I_B ** 2 * math.radians(90 / n) ** 2 / ((2.8e-3) ** 2 * (FLIGHT_HOP * 0.8) ** 3)
        print(f"   90° re-aim at ≤ {cap:5.2f}° per HOP: {n:2d} flights, {e * 1e3:6.0f} mJ total (Km 2.8 EST), "
              f"{n / per_day:4.1f} days at {per_day} flights/day")

    print("== 6. mutation checks (each must be caught) ==")
    src = open(os.path.join(FW, "cubiq_yaw.c")).read()
    mutants = {
        "M1 request survives a gesture that never flew (F141 off)":
            ("        if (y->phase == Y_PLANNED) finish(y, YAW_R_NO_FLIGHT);", "        ;"),
        "M2 JUMP turns like a LEAP (F139 off)":
            ("    case G_JUMP: return YAW_JUMP_CAP_MDEG;", "    case G_JUMP: return YAW_LEAP_CAP_MDEG;"),
        "M3 plan on the decided gesture, not the flown one (F138 off)":
            ("    int32_t cap = cubiq_yaw_cap_mdeg(f->gesture);", "    int32_t cap = cubiq_yaw_cap_mdeg(f->plan.gesture);"),
        "M4 touchdown ignored (no LAND hook, no airborne check)":
            ("        if (active && f->t < y->t_end) leave_profile(y, f->t, 1);", "        ;"),
        "M5 SAFE_HOLD keeps a pending request":
            ("        else if (y->phase == Y_PLANNED) { y->aborts++; finish(y, YAW_R_ABORT); } /* Y4: drop it */", "        ;"),
    }
    # M4 also needs the poll-side touchdown removed
    # touchdown has three independent paths (F140): the LAND hook, the airborne flag, and "FSM left FLIGHT".
    # M4 removes all three; removing any one alone is (correctly) not detectable.
    m4_extra = (("            else if (!airborne) leave_profile(y, now, 1);", "            else if (!airborne && 0) leave_profile(y, now, 1);"),
                ("            if (f->state != S_FLIGHT) leave_profile(", "            if (f->state != S_FLIGHT && f->state != S_LAND && f->state != S_IDLE && f->state != S_RESET\n                && f->state != S_RECOVER) leave_profile("))
    for name, (a, b) in mutants.items():
        check(src.count(a) == 1, f"mutation anchor missing: {name}")
        d = tempfile.mkdtemp(prefix="m", dir=out)
        for s in SRC:
            if s != "cubiq_yaw.c":
                os.symlink(os.path.join(FW, s), os.path.join(d, s))
        for h in os.listdir(FW):
            if h.endswith(".h"):
                os.symlink(os.path.join(FW, h), os.path.join(d, h))
        m = src.replace(a, b)
        if name.startswith("M4"):
            for x in m4_extra:
                check(m.count(x[0]) == 1, "M4 anchor")
                m = m.replace(*x)
        open(os.path.join(d, "cubiq_yaw.c"), "w").write(m)
        try:
            exe = build("gcc", d, "mut", src_dir=d)
        except subprocess.CalledProcessError:
            check(False, f"mutant did not build: {name}")
            continue
        caught = run(exe, "scenarios").returncode != 0 or run(exe, "fuzz", 3000).returncode != 0
        check(caught, f"mutant NOT caught: {name}")
        print(f"   {'caught ' if caught else 'MISSED '} {name}")

    print("== 7. ASan + UBSan ==")
    san = build("gcc", out, "r16_san", extra=("-fsanitize=address,undefined", "-fno-omit-frame-pointer",
                                               "-fno-sanitize-recover=all"))
    ok = True
    for args in (("limits",), ("scenarios",), ("fuzz", 3000, 99)):
        r = run(san, *args)
        ok &= check(r.returncode == 0, f"sanitizer {args}: {r.stderr[:400]}")
    print("   limits, scenarios, fuzz 3000:", "PASS" if ok else "FAIL")

    print("== 8. regression ==")
    r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r14-clock-pass.py"), "300"],
                       capture_output=True, text=True)
    check(r.returncode == 0, "R14 pass script: " + r.stdout[-600:])
    print("   cubiq-r14-clock-pass.py 300:", "PASS" if r.returncode == 0 else "FAIL")
    for ts, args in (("cubiq-r10-contract-check.ts", ()), ("cubiq-r09-contract-check.ts", ()),
                     ("cubiq-r15-server-clock.ts", ("100", "30"))):
        r = subprocess.run(["node", os.path.join(HERE, ts), *args], capture_output=True, text=True, cwd=ROOT)
        check(r.returncode == 0, f"{ts}: {r.stdout[-400:]}{r.stderr[-400:]}")
        print(f"   {ts} {' '.join(args)}:", "PASS" if r.returncode == 0 else "FAIL")
    # R17 wired the wheel into cubiq_loop.c (D82). scripts/cubiq-r17-wheel-loop.py proves that a loop with the
    # wheel off behaves byte-for-byte like the R16 loop, so this check now covers the FSM and the contract only.
    r = subprocess.run(["git", "diff", "--quiet", "519afa74f", "--", "firmware/cubiq/cubiq_fsm.c",
                        "firmware/cubiq/cubiq_fsm.h", "src/shared/cubiq"], cwd=ROOT)
    check(r.returncode == 0, "FSM / contract changed since R15")
    print("   cubiq_fsm.[ch], src/shared/cubiq unchanged since R15:", "yes" if r.returncode == 0 else "NO")

    print()
    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
