#!/usr/bin/env python3
"""First component placement for Rev A (Session 09): does every netlist part fit on the board, inside the body?

Rectangular courtyards on the outline of enclosure.py. Big parts are fixed by hand (FIXED); the rest are placed greedily
near the parts they connect to. The result is checked by code that does not trust the placer. Axes as in enclosure.py,
seen from the face. This is a feasibility check and a starting point for layout, not a finished layout.

  python3 placement.py            write ../pcb/placement.csv, placement-report.md and img/placement.png
  python3 placement.py --check    re-check the committed CSV, exit 1 on any error or stale report (CI)
"""
import csv, math, re, sys
from shapely.geometry import box
from shapely.ops import unary_union
import enclosure as E
import pcb_outline as O
sys.path.insert(0, str(E.HERE.parent / "tools"))
import gen_netlist as N  # noqa: E402

CSV, REP, PNG = E.HERE.parent / "pcb" / "placement.csv", E.HERE / "placement-report.md", E.HERE / "img" / "placement.png"
EDGE = 0.20                       # courtyard to board edge
FLOOR_GAP = 0.15                  # part to steel floor (insulating film)
# courtyard w, h; part height; source: K = KiCad 8 stock courtyard, B = package body + 0.25 mm per side, A = assumed
SIZE = {   # DS1: Hirose FH34SRJ-10S-0.5SH, 7.0 x 3.8 x 1.0 mm (S13)
    "U1": (7.5, 7.5, 1.11, "B"), "U2": (3.5, 3.5, 0.93, "K"), "U3": (2.5, 2.5, 0.74, "K"), "U4": (3.0, 3.0, 0.63, "K"),
    "U5": (2.28, 2.28, 0.50, "B"), "U6": (2.76, 3.70, 0.80, "K"), "U7": (3.26, 3.26, 0.80, "K"), "U8": (2.96, 3.50, 0.50, "K"),
    "DS1": (4.5, 7.5, 1.00, "B"), "CAM1": (10.0, 5.0, 1.00, "A"), "ANT1": (0.8, 1.6, 0.65, "B"), "SW1": (5.0, 5.0, 0.30, "B"),
    "D1": (2.3, 2.1, 0.90, "K"), "D2": (1.86, 0.94, 0.55, "K"), "L1": (2.5, 2.1, 1.00, "K"), "L2": (2.5, 2.1, 1.00, "K"),
    "M1": (3.0, 2.0, 0.10, "A"), "BT1": (4.0, 2.0, 0.10, "A"), "ANT2": (3.0, 2.0, 0.10, "A"),
}
BIG_C, CAP0603 = N.CAP0805, N.CAP0603        # every other R and C is 0402
for _r in N.PASSIVES:
    SIZE[_r] = ((3.4, 1.96, 1.35, "K") if _r in BIG_C else (2.96, 1.46, 0.90, "K") if _r in CAP0603 else (1.86, 0.94, 0.55, "K"))
for _i in range(1, 11): SIZE[f"TP{_i}"] = (2.0, 2.0, 0.0, "K")
# hand-placed: ref: (x, y, rotation, side)
FIXED = {
    "U1": (-2.05, -5.65, 0, "B"), "U2": (17.1, -5.0, 0, "B"), "DS1": (-14.9, -5.6, 0, "B"), "CAM1": (8.0, -7.45, 0, "B"),
    # 3.3 V supply in the strip between the cell and the camera connector (S10)
    "R12": (2.20, -2.95, 90, "B"), "C14": (3.42, -2.95, 90, "B"), "U8": (5.65, -2.95, 0, "B"), "L1": (8.42, -2.15, 0, "B"),
    "C4": (8.65, -4.10, 0, "B"), "C1": (11.12, -2.95, 90, "B"), "C2": (13.10, -3.15, 90, "B"), "U4": (14.5, 0.25, 0, "B"),
    "ANT1": (15.85, 6.8, 0, "T"), "SW1": (0.0, E.STRIP_Y, 0, "T"),
    **{f"TP{i}": (-4.0 + 2.0 * ((i - 1) % 5), -17.75 + 2.0 * ((i - 1) // 5), 0, "B") for i in range(1, 11)},
}
FLEX_NOTCH = E.FLEX_NOTCH          # cut in the outline since Session 10
# ref: (must be near, max courtyard-to-courtyard gap in mm)
NEAR = {"L1": ("U8", 1.0), "C14": ("U8", 1.0), "C4": ("L1", 1.0), "R12": ("U8", 2.0), "L2": ("U4", 1.5), "C6": ("L2", 1.5),
        "C12": ("U4", 1.5), "C5": ("U4", 2.0), "C8": ("U2", 1.0), "C9": ("U3", 1.0), "C10": ("U6", 1.0), "C11": ("U7", 1.0),
        "C15": ("U1", 1.0), "C16": ("DS1", 1.5), "C13": ("U5", 1.5), "C7": ("CAM1", 2.5), "C17": ("CAM1", 2.5), "D1": ("CAM1", 4.0), "R16": ("U6", 4.0), "D2": ("SW1", 6.0), "C3": ("U1", 4.0),
        "C1": ("U8", 6.0), "C2": ("U8", 6.0)}
ORDER = ["C8", "C15", "C16", "L2", "C12", "C6", "C5", "U5", "C13", "U7", "C11",
         "U6", "C10", "U3", "C9", "C7", "C17", "D1", "ANT2", "BT1", "M1", "D2"]
START = {"U5": (16.0, 0.0), "U6": (-9.0, -4.0), "U7": (-4.0, -12.5), "U3": (4.0, -12.5),
         "BT1": (14.0, 10.0), "M1": (-4.5, -14.0), "ANT2": (16.0, 13.0), "D2": (4.0, -16.0)}


def rect(ref, x, y, rot):
    w, h = SIZE[ref][:2]
    if rot % 180: w, h = h, w
    return box(x - w / 2, y - h / 2, x + w / 2, y + h / 2)


def courtyard(ref):
    """Real courtyard (w, h) from the footprint file, or None while the part has no footprint in LOT01.pretty."""
    f = E.HERE.parent / "pcb" / "lib" / "LOT01.pretty" / f"{N.PARTS[ref][1]}.kicad_mod"
    if ":" in N.PARTS[ref][1] or not f.exists(): return None
    X, Y = [], []
    for b in re.split(r"\n\t\((?=fp_|pad|model|property)", f.read_text()):
        if not b.startswith("fp_") or "CrtYd" not in b: continue
        P = [(float(x), float(y)) for x, y in re.findall(r"\((?:start|end|mid|center|xy) (\S+) ([^\s)]+)\)", b)]
        if b.startswith("fp_circle"):
            (cx, cy), r = P[0], math.dist(*P)
            P = [(cx - r, cy - r), (cx + r, cy + r)]
        X += [p[0] for p in P]; Y += [p[1] for p in P]
    return round(max(X) - min(X), 3), round(max(Y) - min(Y), 3)


def areas(parts):
    """Allowed area per side. Bottom: beside the cell. Top: only beside the LCD, or the dome on the tongue."""
    board = O.polygon(parts["PCB"]).buffer(-EDGE)
    def bb(k, m=0.0):
        b = parts[k].val().BoundingBox(); return box(b.xmin - m, b.ymin - m, b.xmax + m, b.ymax + m)
    x0, x1, y0, y1 = O.KEEPOUT
    keep = box(x0, y0, x1, y1)
    nx0, nx1, ny0, ny1 = FLEX_NOTCH
    bottom = board.difference(unary_union([bb("BT1", 0.2), keep, box(nx0, ny0, nx1, ny1)]))
    top = board.difference(bb("LCD", 0.2))
    return bottom, top, keep


def netmap():
    _, nets, _ = N.build()
    return {n: {p.split(".")[0] for p in ps} for n, ps in nets.items() if n not in ("GND", "3V3")}


def place(parts):
    bottom, _, _ = areas(parts)
    pos, used = dict(FIXED), []
    for r, (x, y, rot, side) in pos.items():
        if side == "B": used.append(rect(r, x, y, rot))
    nets = netmap()
    order = ORDER + [r for r in SIZE if r not in FIXED and r not in ORDER]
    failed = []
    for r in order:
        mates = [m for ps in nets.values() if r in ps and len(ps) < 8 for m in ps if m != r and m in pos]
        if r in NEAR and NEAR[r][0] in pos: tx, ty = pos[NEAR[r][0]][:2]
        elif r in START: tx, ty = START[r]
        elif mates: tx, ty = (sum(pos[m][k] for m in mates) / len(mates) for k in (0, 1))
        else: tx, ty = 0.0, -6.0
        best, busy = None, unary_union(used)
        free = bottom.difference(busy.buffer(0.02))         # touching courtyards count as overlap in KiCad
        for rot in (0, 90):
            for i in range(-75, 76):
                for j in range(-75, 72):
                    x, y = i * 0.25, j * 0.25
                    d = math.hypot(x - tx, y - ty)
                    if best and d >= best[0]: continue
                    c = rect(r, x, y, rot)
                    if free.contains(c): best = (d, x, y, rot, c)
        if not best: failed.append(r); continue
        pos[r] = (best[1], best[2], best[3], "B"); used.append(best[4])
    return pos, failed


def check(parts, pos):
    err = []
    bottom, top, keep = areas(parts)
    miss, extra = set(N.PARTS) - set(pos), set(pos) - set(N.PARTS)
    if miss: err.append(f"not placed: {sorted(miss)}")
    if extra: err.append(f"placed but not in the netlist: {sorted(extra)}")
    room = E.PCB_Z - E.FLOOR - FLOOR_GAP
    R = {r: rect(r, *p[:3]) for r, p in pos.items() if r in SIZE}
    for r, c in R.items():
        side = pos[r][3]
        if not (bottom if side == "B" else top).buffer(1e-4).contains(c): err.append(f"{r} ({side}) is outside its allowed area")
        if side == "B" and SIZE[r][2] > room: err.append(f"{r} is {SIZE[r][2]} mm high, only {room:.2f} mm available")
    for r in R:                                # S09 used sizes smaller than the real ones for U8 and the test pads
        c = courtyard(r) if r in N.PARTS else None
        if c and max(abs(c[0] - SIZE[r][0]), abs(c[1] - SIZE[r][1])) > 0.01: err.append(f"{r}: size {SIZE[r][:2]} but its footprint needs {c}")
    refs = sorted(R)
    for i, a in enumerate(refs):
        for b in refs[i + 1:]:
            if pos[a][3] == pos[b][3] and R[a].intersection(R[b]).area > 1e-3: err.append(f"{a} and {b} overlap")
    for r in ("U1", "U2", "U4", "ANT1"):       # the body CAD must have the part where the board has it
        b = parts[r].val().BoundingBox()
        d = math.hypot((b.xmin + b.xmax) / 2 - pos[r][0], (b.ymin + b.ymax) / 2 - pos[r][1]) if r in pos else 0
        if d > 0.05: err.append(f"{r} is {d:.2f} mm away from its place in enclosure.py")
    gaps = {}
    for r, (m, lim) in NEAR.items():
        if r in R and m in R:
            gaps[r] = R[r].distance(R[m])
            if gaps[r] > lim + 1e-6: err.append(f"{r} is {gaps[r]:.2f} mm from {m}, limit {lim}")
    return err, gaps, R, bottom


def report(err, gaps, R, bottom, pos):
    used = sum(R[r].area for r in R if pos[r][3] == "B")
    rf = R["U1"].distance(R["ANT1"])
    assumed = sorted(r for r in SIZE if SIZE[r][3] == "A")
    L = ["# LOT-01 placement report (generated)", "", "Generated by `hardware/lot-01/mech/placement.py`. Do not edit by hand.", "",
         f"**Parts placed:** {len(R)} of {len(N.PARTS)} · **Errors:** {len(err)}", "", "| Number | Value |", "|---|---|",
         f"| Free board area on the bottom side, beside the cell | {bottom.area:.0f} mm2 |",
         f"| Taken by part courtyards | {used:.0f} mm2 ({100 * used / bottom.area:.0f} %) |",
         f"| Height available under the board | {E.PCB_Z - E.FLOOR - FLOOR_GAP:.2f} mm |",
         f"| ESP32 to Wi-Fi antenna, straight line | {rf:.1f} mm |",
         f"| ESP32 to BME688 (heat) | {R['U1'].distance(R['U2']):.1f} mm |", "",
         f"Assumed sizes, no vendor drawing yet: {', '.join(assumed)}.", "",
         "## Parts that must sit close together", "", "| Part | Next to | Gap (mm) | Limit |", "|---|---|---|---|"]
    L += [f"| {r} | {NEAR[r][0]} | {g:.2f} | {NEAR[r][1]} |" for r, g in sorted(gaps.items())]
    L += ["", "## Errors", ""] + ([f"- {e}" for e in err] or ["None."])
    return "\n".join(L) + "\n"


def picture(parts, R, bottom, pos):
    import matplotlib; matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import Polygon as MP, Rectangle
    fig, ax = plt.subplots(figsize=(9, 9))
    ax.add_patch(MP(list(O.polygon(parts["PCB"]).exterior.coords), fc="#eef0f1", ec="#222", lw=1.4))
    def r(x0, y0, x1, y1, **k): ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, **k))
    b = parts["BT1"].val().BoundingBox()
    r(b.xmin, b.ymin, b.xmax, b.ymax, fc="#d5d9dc", ec="#777"); ax.text((b.xmin + b.xmax) / 2, (b.ymin + b.ymax) / 2, "Battery", ha="center", va="center")
    x0, x1, y0, y1 = O.KEEPOUT; r(x0, y0, x1, y1, fc="none", ec="#b00", hatch="///", lw=0.8)
    x0, x1, y0, y1 = FLEX_NOTCH; r(x0, y0, x1, y1, fc="#fff", ec="#b00", ls="--")
    for ref, g in R.items():
        side = pos[ref][3]; x0, y0, x1, y1 = g.bounds
        r(x0, y0, x1, y1, fc="#fff" if side == "B" else "none", ec="#1b4f8a" if side == "B" else "#b06000", lw=1.0, ls="-" if side == "B" else "--")
        ax.text((x0 + x1) / 2, (y0 + y1) / 2, ref, ha="center", va="center", fontsize=9 if g.area > 5 else 5.5, rotation=90 if y1 - y0 > 1.5 * (x1 - x0) else 0)
    ax.set_xlim(-20, 20); ax.set_ylim(-20, 20); ax.set_aspect("equal"); ax.set_xlabel("mm, seen from the face (through the board)")
    ax.set_title("LOT-01 Rev A placement. Blue: underside. Orange dashed: face side. Red: keep clear", fontsize=10)
    fig.tight_layout(); fig.savefig(PNG, dpi=130, metadata={"Software": None})


if __name__ == "__main__":
    parts = E.build()
    if "--check" in sys.argv:
        pos = {r["ref"]: (float(r["x"]), float(r["y"]), int(r["rot"]), r["side"]) for r in csv.DictReader(open(CSV))}
        stale = [r["ref"] for r in csv.DictReader(open(CSV)) if (float(r["w"]), float(r["h"])) != SIZE[r["ref"]][:2]]
    else:
        pos, failed = place(parts)
        with open(CSV, "w", newline="") as f:
            w = csv.writer(f, lineterminator="\n"); w.writerow(["ref", "x", "y", "rot", "side", "w", "h"])     # w, h before rotation
            for r in sorted(pos): w.writerow([r, *pos[r], *SIZE[r][:2]])
    err, gaps, R, bottom = check(parts, pos)
    if "--check" in sys.argv and stale: err.append(f"placement.csv has old sizes for {stale}")
    text = report(err, gaps, R, bottom, pos)
    if "--check" in sys.argv:
        if not REP.exists() or REP.read_text() != text: err.append("placement-report.md is stale: run placement.py and commit")
    else:
        REP.write_text(text); picture(parts, R, bottom, pos)
    print(text)
    for e in err: print("ERROR", e)
    sys.exit(1 if err else 0)
