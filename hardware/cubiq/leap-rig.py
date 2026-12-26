#!/usr/bin/env python3
"""CUBIQ(tm) — printable frame for the first LEAP bench rig (R32; 25 deg added in R33). Writes STL and a section drawing, and checks the design.
    pip install manifold3d ; python3 hardware/cubiq/leap-rig.py
Units mm, g. Origin under the centre of the cube, z = 0 is the table. All masses are from the drawing, not from a scale."""
import math
import os
import struct

import numpy as np
from manifold3d import CrossSection, Manifold

HERE = os.path.dirname(os.path.abspath(__file__))
A, WALL, FOOT = 45.0, 1.6, 1.5
H, M_TARGET, I_TARGET = 20.56, 108.7, 38.8e3        # R11: CoM height mm, mass g, pitch inertia g mm2
STROKE, TIP = 6.0, 2.0
ROD_D, ROD_HOLE, BORE, BOSS = 4.0, 4.3, 9.0, 12.5
GUIDE0, GUIDE1, COLLAR = 7.0, 13.0, 3.0             # along the thrust axis from the table contact point
PIN_CAP, TOP = 40.0, 47.0                           # cross pin that holds the spring cap; end of the boss
BAR_D, SLIDE = 10.0, 5.0                            # steel ballast bars; how far they can move front to back
RHO_P, RHO_S, RHO_AL, RHO_R = 1.24e-3, 7.85e-3, 2.70e-3, 1.1e-3   # PLA, steel, aluminium, elastomer; g/mm3
SEG = 64
FAIL = []


def check(ok, msg):
    print("   %-68s %s" % (msg, "ok" if ok else "FAILED"))
    if not ok:
        FAIL.append(msg)


def box(x0, x1, y0, y1, z0, z1):
    return Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))


def on_axis(d, a0, a1, deg):
    """Cylinder on the thrust axis, from a0 to a1 mm above the table contact point."""
    x0 = -H * math.tan(math.radians(deg))
    return Manifold.cylinder(a1 - a0, d / 2, d / 2, SEG).translate((0, 0, a0)).rotate((0, deg, 0)).translate((x0, 0, 0))


def props(m, rho):
    """Mass, centre, inertia about the y axis through the origin, by signed tetrahedra."""
    me = m.to_mesh()
    v = np.asarray(me.vert_properties)[:, :3].astype(float)
    t = v[np.asarray(me.tri_verts)]
    vol = np.einsum("ij,ij->i", t[:, 0], np.cross(t[:, 1], t[:, 2])) / 6
    s = t.sum(1)
    c = (vol[:, None] * s / 4).sum(0)
    q = (vol[:, None] * ((t ** 2).sum(1) + s ** 2) / 20).sum(0)
    return rho * vol.sum(), rho * c, rho * (q[0] + q[2])


def bars(length, z0, shift):
    r, y = BAR_D / 2, A / 2 - WALL - BAR_D / 2 - 0.2
    xc = A / 2 - WALL - r - SLIDE / 2 - 0.2
    return [Manifold.cylinder(length, r, r, SEG).translate((sx * xc + shift, sy * y, z0)) for sx in (-1, 1) for sy in (-1, 1)]


def frame(deg, z_bar, length):
    half = A / 2
    f = box(-half, half, -half, half, FOOT, FOOT + 3.0)
    y1, y0 = half, half - 2 * WALL - BAR_D - 0.4
    top = z_bar + length * 0.6
    for sx in (-1, 1):
        for sy in (-1, 1):
            xs, ys = sorted((sx * half, sx * (half - 2 * WALL - BAR_D - SLIDE - 0.4))), sorted((sy * y1, sy * y0))
            f += box(xs[0], xs[1], ys[0], ys[1], FOOT, top)
    f += on_axis(BOSS, 0, TOP, deg)
    x_hi = -H * math.tan(math.radians(deg)) + 30 * math.sin(math.radians(deg))
    f += box(-half + 8, x_hi, -1.5, 1.5, FOOT, 26) ^ on_axis(40, 0, 32, deg)      # web under and behind the boss
    f ^= box(-half, half, -half, half, FOOT, A)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r, y = BAR_D / 2 + 0.2, sy * (half - WALL - BAR_D / 2 - 0.2)
            xc = sx * (half - WALL - BAR_D / 2 - SLIDE / 2 - 0.2)
            c = Manifold.cylinder(60, r, r, SEG).translate((0, y, z_bar))
            f -= (c.translate((xc - SLIDE / 2, 0, 0)) + c.translate((xc + SLIDE / 2, 0, 0))).hull()
    f -= on_axis(ROD_HOLE, -5, GUIDE1 + 1, deg)
    f -= on_axis(ROD_D + 2.5, -5, GUIDE0, deg)
    f -= on_axis(BORE, GUIDE1, TOP + 30, deg)
    x0 = -H * math.tan(math.radians(deg))
    for a in (PIN_CAP, TOP - 3):                                                 # 2 mm cross pins: cap stop, thread post
        s, c = math.sin(math.radians(deg)), math.cos(math.radians(deg))
        f -= Manifold.cylinder(40, 1.1, 1.1, 24, True).rotate((90, 0, 0)).translate((x0 + a * s, 0, a * c))
    return f


def write_stl(m, path):
    me = m.to_mesh()
    v = np.asarray(me.vert_properties)[:, :3].astype(np.float32)
    t = v[np.asarray(me.tri_verts)]
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    with open(path, "wb") as f:
        f.write(b"CUBIQ LEAP rig frame R32, mm".ljust(80, b" ") + struct.pack("<I", len(t)))
        for nn, tt in zip(n, t):
            f.write(struct.pack("<12fH", *nn, *tt.reshape(-1), 0))


def section(m, y):
    """Outline of the cut at height y, as an SVG path in x, z."""
    cs = m.rotate((-90, 0, 0)).slice(y)              # (x, y, z) -> (x, z, -y); all callers cut at y = 0
    return " ".join("M" + " L".join("%.2f,%.2f" % (p[0], p[1]) for p in poly) + "Z" for poly in cs.to_polygons())


def build(deg):
    print("THRUST AXIS %d deg off vertical" % deg)
    z_bar = FOOT + 3.0
    rod = on_axis(ROD_D, TIP, GUIDE1 + STROKE + COLLAR, deg)
    collar = on_axis(8.0, GUIDE1 + STROKE, GUIDE1 + STROKE + COLLAR, deg)
    tip = on_axis(ROD_D, 0, TIP, deg)
    cap = on_axis(8.6, PIN_CAP - 4, PIN_CAP - 1.1, deg)
    half = A / 2
    feet = [Manifold.cylinder(FOOT, 3, 3, 32).translate((sx * 20 * 0.99, sy * 19, 0)) for sx in (-1, 1) for sy in (-1, 1)]

    def total(length, z0, shift=0.0):
        fr = frame(deg, z0, length)
        ps = [props(fr, RHO_P), props(rod + collar, RHO_AL), props(tip, RHO_R), props(cap, RHO_P)]
        ps += [props(x, RHO_R) for x in feet] + [props(b, RHO_S) for b in bars(length, z0, shift)]
        ps.append((1.0, np.array([0.0, 0, 30.0]), 900.0))                         # spring, pins, thread: 1 g EST at z 30
        m = sum(p[0] for p in ps)
        c = sum(p[1] for p in ps) / m
        return fr, m, c, sum(p[2] for p in ps) - m * (c[0] ** 2 + c[2] ** 2), ps[0][0]

    # bar length sets the mass, bar height sets the CoM height
    L, z0 = 25.0, z_bar
    for _ in range(12):
        fr, m, c, i, mf = total(L, z0)
        L += (M_TARGET - m) / (4 * math.pi * (BAR_D / 2) ** 2 * RHO_S)
        z0 = max(FOOT + 1.2, z0 + (H - c[2]) * m / (4 * math.pi * 25 * L * RHO_S))
    L, z0 = round(L * 2) / 2, round(z0, 1)
    fr, m, c, i, mf = total(L, z0)
    lo, hi = total(L, z0, -SLIDE / 2)[2][0], total(L, z0, SLIDE / 2)[2][0]
    cosd = math.cos(math.radians(deg))
    print("   steel bars 4 x 10 mm dia x %.1f mm, bottom of slot at z %.1f; print %.1f g" % (L, z0, mf))
    print("   total %.1f g, CoM x %+.2f z %.2f mm, pitch inertia %.1f (product %.1f) g cm2" % (m, c[0], c[2], i / 100, I_TARGET / 100))
    miss = lambda x: (0 - x) * cosd                                               # line at CoM height is at x = 0
    print("   sliding the bars %.1f mm back / forward: thrust line %.2f mm ahead / %.2f mm behind the CoM" % (SLIDE / 2, miss(lo), -miss(hi)))
    check(fr.status().name == "NoError" and fr.volume() > 0 and len(fr.decompose()) == 1, "frame is one closed solid")
    check(abs(m - M_TARGET) < 1.0 and abs(c[2] - H) < 0.3, "mass within 1 g and CoM height within 0.3 mm of the product")
    moving = []
    for e in (0.0, STROKE / 2, STROKE):
        dx, dz = -e * math.sin(math.radians(deg)), -e * cosd
        moving.append((rod + collar).translate((dx, 0, dz)) + (tip.translate((dx, 0, dz))))
    # the collar rests on the guide at full stroke: shrink by a hair to ignore the touching faces
    hit = max((fr ^ x).volume() for x in moving)
    check(hit < 0.05, "plunger clears the frame at 0, 3 and 6 mm of stroke (overlap %.3f mm3)" % hit)
    check(max((fr ^ b).volume() for s in (-SLIDE / 2, 0, SLIDE / 2) for b in bars(L, z0 + 0.01, s)) < 0.05, "ballast bars fit over the whole slide")
    coil = on_axis(8.0, GUIDE1 + COLLAR, PIN_CAP - 4, deg)
    check((fr ^ coil).volume() < 0.05 and (coil ^ sum(bars(L, z0, 0), Manifold())).volume() < 0.05, "8 mm spring fits; clear of the bars")
    room = PIN_CAP - 4 - GUIDE1 - COLLAR
    print("   room for the spring: %.0f mm with the plunger out, %.0f mm cocked" % (room, room - STROKE))
    bb = fr.bounding_box()
    check(max(bb[3] - bb[0], bb[4] - bb[1]) <= A + 1e-3 and bb[5] <= A + 1e-3, "inside the 45 mm cube")
    write_stl(fr, os.path.join(HERE, "leap-rig-frame-%ddeg.stl" % deg))
    return fr, dict(rod=rod + collar, tip=tip, cap=cap, coil=coil, bar=bars(L, z0, 0)[1], L=L, z0=z0)


def main():
    parts = []
    for n, deg in enumerate((30, 25, 20)):
        fr, p = build(deg)
        ox = 60 + n * 105
        a = math.radians(deg)
        x0 = -H * math.tan(a)
        g = ['<g transform="translate(%d,70) scale(1.6,-1.6)">' % ox,
             '<path d="%s" fill="#c9c4b8" stroke="#222" stroke-width=".25" fill-rule="evenodd"/>' % section(fr, 0.0),
             '<path d="%s" fill="#e9e6de" stroke="#888" stroke-width=".2"/>' % section(p["coil"], 0.0),
             '<path d="%s" fill="#7d8790" stroke="#222" stroke-width=".2"/>' % section(p["rod"], 0.0),
             '<path d="%s" fill="#333"/>' % section(p["tip"], 0.0),
             '<path d="%s" fill="#a08c5a" stroke="#222" stroke-width=".2"/>' % section(p["cap"], 0.0),
             '<path d="M%.2f,0 L%.2f,%.2f" stroke="#b00" stroke-width=".25" stroke-dasharray="1.5 1"/>' % (x0, x0 + 52 * math.sin(a), 52 * math.cos(a)),
             '<circle cx="0" cy="%.2f" r=".9" fill="#b00"/>' % H,
             '<path d="M-27,0 L27,0" stroke="#222" stroke-width=".5"/></g>',
             '<text x="%d" y="86" font-size="4.2" text-anchor="middle">%d deg axis, cut through the middle</text>' % (ox, deg)]
        parts += g
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 330 116" font-family="monospace" fill="#222"><rect x="0" y="-14" width="330" height="116" fill="#fff"/>'
           '<text x="6" y="-6" font-size="5">CUBIQ LEAP rig frame, R33 (45 mm cube, mm)</text>' + "".join(parts) +
           '<text x="6" y="93" font-size="3.6">red dot: centre of mass    red line: thrust axis    black: silicone tip</text>'
           '<text x="6" y="98.5" font-size="3.6">grey: plunger, cocked      pale: spring space         tan: spring cap</text></svg>')
    with open(os.path.join(HERE, "leap-rig-section.svg"), "w") as f:
        f.write(svg + "\n")
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    raise SystemExit(main())
