#!/usr/bin/env python3
"""LOT-01 enclosure: parametric CAD + fit check (Session 07). Needs `pip install cadquery==2.8.0`.

Builds H1 (back shell), H2 (front plate), H3 (Copy key cap) and GL1 (glass) as solids, places an envelope for every
part that decides the fit, and checks the assembly. Axes: x right, y up seen from the face; z = 0 is the polished
back, z = 5.0 the face. All mm.

  python3 enclosure.py            write mech/step/*.step and mech/fit-report.md
  python3 enclosure.py --check    build + check only, exit 1 on any error or if fit-report.md is stale (CI)
"""
import itertools, pathlib, re, sys
import cadquery as cq

HERE = pathlib.Path(__file__).resolve().parent
# ------------------------------------------------------------------ parameters
S, H, R = 40.0, 5.0, 6.0                       # brief: 40 x 40 x 5, corner radius
WALL, FLOOR, PLATE = 0.80, 0.50, 1.00          # H1 wall / floor, H2 thickness
GLASS_T, GAP, LCD_T, FOAM, PCB_T = 0.55, 0.15, 0.75, 0.10, 0.60
JOIN = H - PLATE                               # z of the H1/H2 seam
LEDGE_Z = H - GLASS_T                          # glass rests here
LCD_Z = LEDGE_Z - GAP - LCD_T
PCB_Z = LCD_Z - FOAM - PCB_T
PR = R - WALL                                  # pocket corner radius
IN = S / 2 - WALL                              # pocket half width (19.2)
# main glass (x0, x1, y0, y1) and the opening under it; the ledge is the difference
OPEN, OPEN_RL, OPEN_RR = (-17.2, 18.2, -10.0, 17.2), 0.5, 3.0
LEDGE = 0.6
GL = (OPEN[0] - LEDGE, OPEN[1] + LEDGE, OPEN[2] - LEDGE, OPEN[3] + LEDGE)
LCD_W, LCD_H = 30.3, 26.6                      # LS013B7DH03 outline, long side along x (firmware rotates the image)
LCD_X, LCD_Y = -16.9, -9.7                     # lower-left corner
STRIP_Y = -14.6                                # centre line of LRA, key and camera
BORE, CAP, CAP_FLANGE = 5.2, 5.0, 6.2
BOSS = (16.5, -16.5)                           # mirrored in x: two M1 screws
CAM_X, LRA_X = 10.5, -10.5
CAM_RELIEF = 0.20                              # pocket in the underside of H2 over the camera (Session 08, tolerance.py)
# PCB (Session 08): one tongue under the key, open to the board edge on both sides for the motor and the camera.
# Closed holes there left 0.25 mm of board, too thin to route.
PCB_HALF, PCB_R = IN - 0.15, PR - 0.15
TONGUE, NOTCH_Y, NOTCH_R = 6.1, -10.2, 0.8     # half width; lower edge of the main area; inside corner radius
# LCD flex passes the board edge here (x0, x1, y0, y1). Provisional: exit side and width need the Sharp drawing (Session 10)
FLEX_NOTCH = (-PCB_HALF, -17.4, -9.1, -2.1)
DENS = {"H1": 7.99, "H2": 7.99, "H3": 7.99, "GL1": 2.45, "LENS": 2.45, "PCB": 1.9, "LCD": 2.4, "BT1": 2.2, "LRA": 5.5}


def slab(x0, x1, y0, y1, z0, z1, r=0.0):
    b = cq.Workplane("XY").box(x1 - x0, y1 - y0, z1 - z0).translate(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    return b.edges("|Z").fillet(r) if r else b


def cyl(x, y, d, z0, z1):
    return cq.Workplane("XY").circle(d / 2).extrude(z1 - z0).translate((x, y, z0))


def window(box, z0, z1, rl, rr):
    b = slab(*box, z0, z1)
    return b.edges("|Z and <X").fillet(rl).edges("|Z and >X").fillet(rr)


def build():
    p = {}
    # H1 back shell: tub, 2 screw bosses, groove for the H2 tongue, vent beside the BME688
    h1 = slab(-S / 2, S / 2, -S / 2, S / 2, 0, JOIN, R).faces("<Z").edges().chamfer(0.3)
    h1 = h1.cut(slab(-IN, IN, -IN, IN, FLOOR, JOIN + 1, PR))
    for sx in (-1, 1):
        x, y = sx * BOSS[0], BOSS[1]
        h1 = h1.union(cyl(x, y, 2.5, FLOOR, JOIN)).cut(cyl(x, y, 0.8, 1.5, JOIN + 1))      # M1x0.25 tap drill
    h1 = h1.cut(slab(-10.1, 10.1, IN, IN + 0.40, 3.45, 3.80))
    h1 = h1.cut(cq.Workplane("YZ").circle(0.4).extrude(3).translate((IN - 1, -5.0, 1.60)))
    p["H1"] = h1
    # H2 front plate: glass pocket + opening, key bore, camera hole, screw counterbores, tongue
    h2 = slab(-S / 2, S / 2, -S / 2, S / 2, JOIN, H, R).faces(">Z").edges().chamfer(0.3)
    h2 = h2.cut(window(GL, LEDGE_Z, H + 1, 0.5 + 0.1, OPEN_RR + LEDGE)).cut(window(OPEN, JOIN - 1, H + 1, OPEN_RL, OPEN_RR))
    h2 = h2.cut(cyl(0, STRIP_Y, BORE, JOIN - 1, H + 1))
    h2 = h2.cut(cyl(CAM_X, STRIP_Y, 2.4, JOIN - 1, H + 1)).cut(cyl(CAM_X, STRIP_Y, 4.0, H - 0.5, H + 1))
    for sx in (-1, 1):
        h2 = h2.cut(cyl(sx * BOSS[0], BOSS[1], 1.1, JOIN - 1, H + 1)).cut(cyl(sx * BOSS[0], BOSS[1], 1.9, H - 0.5, H + 1))
    h2 = h2.cut(slab(CAM_X - 4.4, CAM_X + 4.4, STRIP_Y - 4.4, STRIP_Y + 4.1, JOIN - 1, JOIN + CAM_RELIEF, 0.5))
    h2 = h2.union(slab(-10, 10, 17.9, 19.1, 3.50, JOIN)).union(slab(-10, 10, 19.0, 19.55, 3.50, 3.75))
    p["H2"] = h2
    p["H3"] = cyl(0, STRIP_Y, CAP, JOIN - 0.2, H).union(cyl(0, STRIP_Y, CAP_FLANGE, JOIN - 0.2, JOIN))
    c = 0.05                                                                              # glass side clearance
    p["GL1"] = window((GL[0] + c, GL[1] - c, GL[2] + c, GL[3] - c), LEDGE_Z, H, 0.6, OPEN_RR + LEDGE - c)
    p["LENS"] = cyl(CAM_X, STRIP_Y, 3.9, H - 0.5, H)
    # component envelopes
    p["LCD"] = slab(LCD_X, LCD_X + LCD_W, LCD_Y, LCD_Y + LCD_H, LCD_Z, LCD_Z + LCD_T)
    pcb = slab(-PCB_HALF, PCB_HALF, -PCB_HALF, PCB_HALF, PCB_Z, PCB_Z + PCB_T, PCB_R)
    for sx in (-1, 1):
        n = slab(0, 30, -30, NOTCH_Y, 0, 9).edges("|Z and <X and >Y").fillet(NOTCH_R).translate((TONGUE, 0, 0))
        pcb = pcb.cut(n if sx > 0 else n.mirror("YZ"))
    for x, y in ((TONGUE, -PCB_HALF), (PCB_HALF, NOTCH_Y)):                                # round the outside corners too
        for sx in (-1, 1):
            pcb = pcb.edges(cq.selectors.BoxSelector((sx * x - .1, y - .1, 0), (sx * x + .1, y + .1, 9))).edges("|Z").fillet(0.6)
    x0, x1, y0, y1 = FLEX_NOTCH
    pcb = pcb.cut(slab(x0 - 1, x1, y0, y1, 0, 9).edges("|Z and >X").fillet(0.6))
    for y in (y0, y1):
        pcb = pcb.edges(cq.selectors.BoxSelector((x0 - .1, y - .1, 0), (x0 + .1, y + .1, 9))).edges("|Z").fillet(0.45)
    p["PCB"] = pcb
    p["SW1_DOME"] = cyl(0, STRIP_Y, 5.0, PCB_Z + PCB_T, PCB_Z + PCB_T + 0.30)
    p["LRA"] = cyl(LRA_X, STRIP_Y, 8.0, FLOOR + 0.05, FLOOR + 3.30)          # VG0832012, 3.25 mm (S13)
    p["CAM1"] = slab(CAM_X - 4, CAM_X + 4, STRIP_Y - 4, STRIP_Y + 4, FLOOR + 0.05, FLOOR + 3.44)
    p["BT1"] = slab(-17.2, 12.8, -0.8, 17.2, FLOOR + 0.05, FLOOR + 2.05)
    b = PCB_Z                                                                             # bottom-side parts hang here
    p["U1"] = slab(-5.55, 1.45, -9.15, -2.15, b - 1.11, b)          # U1, U2, U4 as in pcb/placement.csv (Session 09)
    p["U2"] = slab(15.6, 18.6, -6.5, -3.5, b - 0.93, b)
    p["U4"] = slab(13.25, 15.75, -1.0, 1.5, b - 0.63, b)
    p["ANT1"] = slab(15.45, 16.25, 6.0, 7.6, PCB_Z + PCB_T, PCB_Z + PCB_T + 0.65)
    return p


MAY_TOUCH = {("GL1", "H2"), ("H2", "LENS"), ("H1", "H2"), ("H2", "H3")}
MIN_GAP = 0.05                                  # every other pair must stay at least this far apart
NOMINAL_CONTACT = {("PCB", "U1"), ("PCB", "U2"), ("PCB", "U4"), ("ANT1", "PCB"), ("PCB", "SW1_DOME")}  # soldered


def check(p):
    s = {k: v.val() for k, v in p.items()}
    err, tight = [], []
    for k, v in p.items():
        if v.solids().size() != 1: err.append(f"{k}: {v.solids().size()} solids, expected 1")
        if not s[k].isValid(): err.append(f"{k}: invalid solid")
    for a, b in itertools.combinations(sorted(s), 2):
        vol = p[a].intersect(p[b]).val()
        vol = vol.Volume() if vol is not None and hasattr(vol, "Volume") else 0.0
        if vol > 1e-4: err.append(f"{a} and {b} overlap by {vol:.3f} mm3"); continue
        d = s[a].distance(s[b])
        if (a, b) in MAY_TOUCH or (a, b) in NOMINAL_CONTACT: continue
        if d < MIN_GAP - 1e-6: err.append(f"{a} and {b}: gap {d:.3f} mm < {MIN_GAP}")
        elif d < 0.30: tight.append((d, a, b))
    bb = cq.Compound.makeCompound([s["H1"], s["H2"], s["H3"], s["GL1"]]).BoundingBox()
    size = (bb.xlen, bb.ylen, bb.zlen)
    if any(abs(g - w) > 1e-3 for g, w in zip(size, (S, S, H))): err.append(f"outline {size} is not {S} x {S} x {H}")
    return err, sorted(tight), size, s


def report(err, tight, size, s):
    mass = {k: s[k].Volume() * d / 1000 for k, d in DENS.items()}
    steel = sum(mass[k] for k in ("H1", "H2", "H3"))
    ant = min(s["ANT1"].distance(s[k]) for k in ("H1", "H2"))
    z = [("Glass GL1", GLASS_T), ("Gap: OCA + NFC loop FPC", GAP), ("LCD DS1", LCD_T), ("Foam + PSA", FOAM), ("PCB", PCB_T),
         ("Bottom zone (2.00 cell + 0.05 PSA + swelling room)", PCB_Z - FLOOR), ("H1 floor", FLOOR)]
    if abs(sum(t for _, t in z) - H) > 1e-6: err.append("Z stack does not add up to the body height")
    L = ["# LOT-01 fit report (generated)", "", "Generated by `hardware/lot-01/mech/enclosure.py`. Do not edit by hand.", "",
         f"**Outline:** {size[0]:.2f} x {size[1]:.2f} x {size[2]:.2f} mm · **Parts:** {len(s)} · **Errors:** {len(err)}", "",
         "## Z stack at the display (front to back)", "", "| Layer | mm |", "|---|---|"]
    L += [f"| {n} | {t:.2f} |" for n, t in z] + [f"| **Total** | **{sum(t for _, t in z):.2f}** |", "",
         "## Key numbers", "", "| Check | Value |", "|---|---|",
         f"| Swelling room over a 2.00 mm cell | {s['PCB'].distance(s['BT1']):.2f} mm |",
         f"| Copy key: cap to dome / travel before the cap meets the PCB | {s['H3'].distance(s['SW1_DOME']):.2f} / {s['H3'].distance(s['PCB']):.2f} mm |",
         f"| Wi-Fi antenna to nearest steel (rule was 3 mm) | {ant:.2f} mm |",
         f"| Steel mass H1 / H2 / H3 | {mass['H1']:.1f} / {mass['H2']:.1f} / {mass['H3']:.2f} g |",
         f"| Mass of modelled parts (estimated densities) | {sum(mass.values()):.1f} g, of which steel {steel:.1f} g |", "",
         "## Gaps under 0.30 mm", "", "| Pair | Gap (mm) |", "|---|---|"]
    L += [f"| {a} / {b} | {d:.2f} |" for d, a, b in tight] + ["", "## Errors", ""] + ([f"- {e}" for e in err] or ["None."])
    return "\n".join(L) + "\n"


def export(p):
    out = HERE / "step"; out.mkdir(exist_ok=True)
    names = {"H1": "LOT01-H1-back-shell", "H2": "LOT01-H2-front-plate", "H3": "LOT01-H3-copy-key", "GL1": "LOT01-GL1-glass"}
    for k, n in names.items(): cq.exporters.export(p[k], str(out / f"{n}.step"))
    asm = cq.Assembly(name="LOT-01")
    for k, v in p.items(): asm.add(v, name=k)
    asm.export(str(out / "LOT01-assembly.step"))
    for f in out.glob("*.step"):               # fixed timestamp so an unchanged design gives an unchanged file
        f.write_text(re.sub(r"'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d'", "'2026-01-01T00:00:00'", f.read_text()))


if __name__ == "__main__":
    parts = build()
    err, tight, size, s = check(parts)
    text = report(err, tight, size, s)
    rp = HERE / "fit-report.md"
    if "--check" in sys.argv:
        if not rp.exists() or rp.read_text() != text: err.append("fit-report.md is stale: run enclosure.py and commit")
    else:
        rp.write_text(text); export(parts)
    print(text)
    for e in err: print("ERROR", e)
    sys.exit(1 if err else 0)
