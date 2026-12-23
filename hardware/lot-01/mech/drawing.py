#!/usr/bin/env python3
"""2D drawing of the three steel parts for the PCBWay quote (Session 08). python3 drawing.py -> drawing/LOT01-body-drawing.pdf

Views are projected from the solids of enclosure.py and every number is read from its parameters. STEP files carry the
full shape; the sheet carries what STEP cannot: tolerances, threads, finish. Three A3 pages."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
import cadquery as cq
import enclosure as E

P = E.build()
OUT = E.HERE / "drawing"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 8, "pdf.fonttype": 42})
K, DIM = "#111", "#1f4e9c"


def edges(ax, solid, u, v, lw=0.8):
    for e in solid.val().Edges():
        n = 2 if e.geomType() == "LINE" else 40
        pts = [e.positionAt(i / (n - 1)) for i in range(n)]
        ax.plot([getattr(p, u) for p in pts], [getattr(p, v) for p in pts], color=K, lw=lw, solid_capstyle="round")


def section(ax, solid, axis, at):
    """Hatched cut through x = at or y = at."""
    big = 100
    cut = cq.Workplane("XY").box(0.002 if axis == "x" else big, big if axis == "x" else 0.002, big)
    cut = cut.translate((at, 0, 0) if axis == "x" else (0, at, 0))
    u = "y" if axis == "x" else "x"
    for s in solid.intersect(cut).solids().vals():
        f = max(s.Faces(), key=lambda f: f.Area())
        w = f.outerWire(); n = 1600
        pts = [w.positionAt(i / n) for i in range(n)]
        ax.fill([getattr(p, u) for p in pts], [p.z for p in pts], fc="#e4e7ec", ec=K, lw=0.7, hatch="////")


def hdim(ax, x0, x1, y, text, ref=None):
    for x in (x0, x1): ax.plot([x, x], [ref if ref is not None else y, y], color=DIM, lw=0.4)
    ax.annotate("", (x0, y), (x1, y), arrowprops=dict(arrowstyle="<->", color=DIM, lw=0.6, shrinkA=0, shrinkB=0))
    ax.text((x0 + x1) / 2, y, text, color=DIM, ha="center", va="center", bbox=dict(fc="white", ec="none", pad=0.8))


def vdim(ax, y0, y1, x, text, ref=None):
    for y in (y0, y1): ax.plot([ref if ref is not None else x, x], [y, y], color=DIM, lw=0.4)
    ax.annotate("", (x, y0), (x, y1), arrowprops=dict(arrowstyle="<->", color=DIM, lw=0.6, shrinkA=0, shrinkB=0))
    ax.text(x, (y0 + y1) / 2, text, color=DIM, ha="center", va="center", rotation=90, bbox=dict(fc="white", ec="none", pad=0.8))


def note(ax, xy, txt, to):
    ax.annotate(txt, xy, to, color=DIM, ha="center", va="center", bbox=dict(fc="white", ec="none", pad=0.8),
                arrowprops=dict(arrowstyle="-|>", color=DIM, lw=0.6, shrinkB=0))


def sheet(title, code, n, notes):
    f = plt.figure(figsize=(16.54, 11.69))
    f.text(0.04, 0.955, f"LOT-01 · {title}", fontsize=17, weight="bold", color=K)
    f.text(0.04, 0.93, f"{code} · Rev M2 · AISI 316L · mm · quantity 10 sets, then 110 · sheet {n} of 3 · QUOTE AND DFM ONLY, not released for production", color=K, fontsize=9)
    f.text(0.70, 0.86, "Notes", fontsize=11, weight="bold", color=K)
    f.text(0.70, 0.84, "\n".join(notes), va="top", fontsize=9, color=K, linespacing=1.65)
    return f


def view(f, box, xl, yl, title):
    ax = f.add_axes(box); ax.set_xlim(*xl); ax.set_ylim(*yl); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(title, fontsize=9, loc="left", color=K)
    return ax


COMMON = ["General tolerance ±0.05", "Break sharp edges 0.05 to 0.10 where not shown",
          "Shape: the STEP file of the same name governs", "Hidden edges are drawn as visible edges"]
MAIN, SEC = (0.03, 0.27, 0.62, 0.62), (0.03, 0.03, 0.94, 0.20)
S2 = E.S / 2


def page_h1():
    f = sheet("H1 back shell", "LOT01-H1-back-shell.step", 1, [
        "Outside faces: mirror polish, Ra 0.05 µm or better.", "No tool marks, no engraving, no openings on the back.",
        "Inside: as machined.", "", f"Cavity depth {E.JOIN - E.FLOOR:.2f} ±0.05 from the rim.",
        f"Floor {E.FLOOR:.2f} (after polishing). Wall {E.WALL:.2f}.", "Rim flat within 0.03.",
        "2 × M1.0 × 0.25 thread in the bosses, 2.0 deep,", "from Ø0.80 drill. Do not break through the back.",
        "Groove in the top wall leaves 0.40 of steel:", "please confirm it can be machined.",
        "Vent hole Ø0.80 through the right wall.", "", *COMMON])
    ax = view(f, MAIN, (-33, 29), (-29, 27), "Seen from the open side")
    edges(ax, P["H1"], "x", "y")
    hdim(ax, -S2, S2, 24, "40.00 ±0.05", S2); vdim(ax, -S2, S2, -29, "40.00 ±0.05", -S2)
    hdim(ax, -E.IN, E.IN, -23, f"{2 * E.IN:.2f} ±0.05", 0); vdim(ax, -E.IN, E.IN, -24.5, f"{2 * E.IN:.2f} ±0.05", 0)
    hdim(ax, -E.BOSS[0], E.BOSS[0], -26.5, f"{2 * E.BOSS[0]:.2f} ±0.05", E.BOSS[1])
    vdim(ax, E.BOSS[1], 0, 25, f"{-E.BOSS[1]:.2f} ±0.05", E.BOSS[0])
    note(ax, (S2 - 1.76, S2 - 1.76), f"R{E.R:.1f}\ninside R{E.PR:.1f}", (25, 22))
    note(ax, (-E.BOSS[0] + 1.25, E.BOSS[1]), "2 × boss Ø2.50\nM1.0 × 0.25", (-8, -10))
    note(ax, (6, E.IN + 0.4), "groove 20.20 × 0.35 high\n× 0.40 deep", (3, 12)); note(ax, (E.IN, -5), "Ø0.80 vent,\n1.60 from the back", (11, -3))
    ax = view(f, SEC, (-34, 34), (-4, 8), "Section through a boss (x = 16.5); left = bottom edge of the device")
    section(ax, P["H1"], "x", E.BOSS[0])
    vdim(ax, 0, E.JOIN, -24, f"{E.JOIN:.2f}", -S2); vdim(ax, 0, E.FLOOR, 23, f"{E.FLOOR:.2f}", S2)
    vdim(ax, 1.5, E.JOIN, -11, "2.50", E.BOSS[1]); note(ax, (S2 - .15, .15), "0.30 × 45°", (29, -2))
    return f


def page_h2():
    f = sheet("H2 front plate", "LOT01-H2-front-plate.step", 2, [
        "Outside face and rim: fine bead blast, #220 glass bead.", "Seats and bore: as machined, no blasting.", "",
        f"Glass pocket {E.GLASS_T:.2f} ±0.02 deep, ledge {E.LEDGE:.2f} wide.",
        f"The ledge is {E.LEDGE_Z - E.JOIN:.2f} thick: please confirm it can be", "machined without bending.",
        f"Glass opening {E.OPEN[1] - E.OPEN[0]:.2f} × {E.OPEN[3] - E.OPEN[2]:.2f}.", f"Key bore Ø{E.BORE:.2f} ±0.02 through.",
        "Lens seat Ø4.00 ±0.02 × 0.50, then Ø2.40 through.", "2 × screw hole Ø1.10, counterbore Ø1.90 × 0.50.",
        f"Underside: camera relief 8.80 × 8.50 × {E.CAM_RELIEF:.2f} ±0.05, R0.5.", "Tongue at the top edge hooks into H1.",
        "Plate flat within 0.05.", "", *COMMON])
    ax = view(f, MAIN, (-33, 29), (-29, 27), "Face")
    edges(ax, P["H2"], "x", "y")
    G = E.GL
    hdim(ax, -S2, S2, 24, "40.00 ±0.05", S2); vdim(ax, -S2, S2, -29, "40.00 ±0.05", -S2)
    hdim(ax, G[0], G[1], 8, f"glass pocket {G[1] - G[0]:.2f} ±0.02"); vdim(ax, G[2], G[3], -8, f"{G[3] - G[2]:.2f} ±0.02")
    hdim(ax, -S2, G[0], 13, f"{G[0] + S2:.2f}"); vdim(ax, -S2, G[2], -24.5, f"{G[2] + S2:.2f}", G[0])
    hdim(ax, 0, E.CAM_X, -23, f"{E.CAM_X:.2f} ±0.02", E.STRIP_Y); hdim(ax, 0, E.BOSS[0], -26.5, f"{E.BOSS[0]:.2f} ±0.05", E.BOSS[1])
    vdim(ax, E.STRIP_Y, 0, 25, f"{-E.STRIP_Y:.2f} ±0.02", E.CAM_X); vdim(ax, E.BOSS[1], 0, 28, f"{-E.BOSS[1]:.2f} ±0.05", E.BOSS[0])
    note(ax, (-1.84, E.STRIP_Y + 1.84), f"Ø{E.BORE:.2f} ±0.02", (-7, -5)); note(ax, (E.CAM_X - 1.4, E.STRIP_Y + 1.4), "lens seat Ø4.00", (7, -4))
    note(ax, (-E.BOSS[0], E.BOSS[1] + .95), "2 × Ø1.10\nc'bore Ø1.90", (-13, -7)); note(ax, (17.75, 16.75), "R3.60", (12, 14))
    ax = view(f, SEC, (-34, 34), (-1, 10), "Section beside the camera axis (x = 9.9); left = bottom edge of the device")
    section(ax, P["H2"], "x", E.CAM_X - 0.6)
    vdim(ax, E.JOIN, E.H, -24, f"{E.PLATE:.2f} ±0.02", -S2); vdim(ax, E.LEDGE_Z, E.H, 5, f"{E.GLASS_T:.2f}", G[2])
    note(ax, (E.STRIP_Y - 2.5, E.JOIN + E.CAM_RELIEF), f"relief {E.CAM_RELIEF:.2f}", (E.STRIP_Y - 2.5, 2)); note(ax, (19.3, 3.6), "tongue", (24, 2))
    note(ax, (G[2] + .5, E.JOIN), f"ledge {E.LEDGE_Z - E.JOIN:.2f}", (-6, 2))
    return f


def page_h3():
    f = sheet("H3 Copy key", "LOT01-H3-copy-key.step", 3, [
        "Top face: polished.", f"Ø{E.CAP:.2f} ±0.02 slides in the Ø{E.BORE:.2f} ±0.02 bore of H2.", f"Flange Ø{E.CAP_FLANGE:.2f}, 0.20 ±0.02 thick.",
        f"Total height {E.H - E.JOIN + 0.2:.2f} ±0.02.", "Top edge: break 0.05 maximum.", "", *COMMON])
    ax = view(f, (0.03, 0.35, 0.3, 0.5), (-6, 6), (-6, 6), "Top"); edges(ax, P["H3"].translate((0, -E.STRIP_Y, 0)), "x", "y")
    hdim(ax, -E.CAP / 2, E.CAP / 2, 4.4, f"Ø{E.CAP:.2f} ±0.02", 0); hdim(ax, -E.CAP_FLANGE / 2, E.CAP_FLANGE / 2, -4.4, f"Ø{E.CAP_FLANGE:.2f}", 0)
    ax = view(f, (0.35, 0.35, 0.33, 0.5), (-6, 6), (-1, 9), "Section"); section(ax, P["H3"].translate((0, -E.STRIP_Y, 0)), "y", 0)
    vdim(ax, E.JOIN - 0.2, E.H, -4.6, f"{E.PLATE + 0.2:.2f} ±0.02", -E.CAP_FLANGE / 2); vdim(ax, E.JOIN - 0.2, E.JOIN, 4.2, "0.20", E.CAP_FLANGE / 2)
    return f


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    with PdfPages(OUT / "LOT01-body-drawing.pdf", metadata={"Title": "LOT-01 body drawing, Rev M2", "CreationDate": None}) as pdf:
        for i, page in enumerate((page_h1, page_h2, page_h3), 1):
            f = page(); pdf.savefig(f); plt.close(f)
    print("drawing/LOT01-body-drawing.pdf: 3 sheets")
