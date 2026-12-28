#!/usr/bin/env python3
"""LOT-01 Rev A schematic, generated from the netlist (Session 10).

gen_netlist.py stays the single source of truth. Each part is drawn with its symbol from lib/lot01.kicad_sym, and each
pin carries a net label instead of a wire. KiCad can then run its own electrical check, and the netlist KiCad reads
back from the drawing must equal lot-01-rev-a.net (tools/check_kicad.py does both).

  python3 gen_schematic.py           write pcb/lot-01-rev-a.kicad_sch
  python3 gen_schematic.py --check   exit 1 if the committed file is stale
"""
import re, sys, uuid
import gen_netlist as N, gen_kicad_sym as K

OUT = N.PCB / "lot-01-rev-a.kicad_sch"
G = 2.54
SHEET = (594.0, 420.0)            # A2
GROUPS = [  # (title, x of the column, y, active parts, passives)
    ("1  Wireless charging and battery", 40, 30, ["ANT2", "U5", "U4", "BT1", "L2"], ["C13", "C5", "C12", "C6", "C7", "R4", "R5", "R8", "R9", "R10", "R11", "R13", "R14"]),
    ("2  3.3 V supply", 165, 30, ["U8", "L1"], ["C14", "C1", "C2", "C4", "R12"]),
    ("3  Weather, motion, clock", 165, 135, ["U2", "U3", "U6"], ["C8", "C9", "C10", "R2", "R3", "R16"]),
    ("4  Processor and antenna", 290, 30, ["U1", "ANT1"], ["C15", "C3", "R7"]),
    ("5  Screen", 415, 30, ["DS1"], ["C16", "R6", "R15"]),
    ("6  Camera", 415, 150, ["CAM1", "D1"], ["C17"]),
    ("7  Copy key and motor", 415, 225, ["SW1", "D2", "U7", "M1"], ["R1", "R17", "C11"]),
    ("8  Test pads", 290, 310, [], [f"TP{i}" for i in range(1, 11)]),
]
FLAGS = ["VBAT", "3V3", "GND"]     # fed by passive pins (cell, inductor), so KiCad needs a power flag


def uid(s): return uuid.uuid5(uuid.NAMESPACE_URL, "lot-01/sch/" + s)
ROOT = uid("root")
def snap(v): return round(v / G) * G


def pin_table(lib):
    """symbol name -> [(pin, x, y, angle)] read back from the library text."""
    out = {}
    for block in re.split(r'\n  \(symbol "', lib)[1:]:
        out[block.split('"')[0]] = [(n, float(x), float(y), int(a)) for x, y, a, n in
            re.findall(r'\(pin \w+ line \(at (\S+) (\S+) (\d+)\).*?\(number "([^"]+)"', block)]
    return out


def lib_symbols(lib):
    body = lib.split("\n", 1)[1].rsplit("\n)", 1)[0]
    return re.sub(r'(^|\n)  \(symbol "', r'\1  (symbol "lot01:', body)



def build():
    lib, _, _ = K.build()
    pins = pin_table(lib)
    _, nets, err = N.build()
    net = {p: n for n, ps in nets.items() for p in ps}
    size = {n: len(set(ps)) for n, ps in nets.items()}
    L, placed = [], []
    font = '(effects (font (size 1.27 1.27))'

    def label(n, x, y, a):
        just = {0: "left", 90: "left", 180: "right", 270: "right"}[a]
        L.append(f'  (global_label "{n}" (shape passive) (at {x:.2f} {y:.2f} {a}) {font} (justify {just})) (uuid "{uid(f"l{n}{x}{y}")}")\n'
                 f'    (property "Intersheetrefs" "${{INTERSHEET_REFS}}" (at 0 0 0) {font} hide)))')

    def put(ref, sym, value, fp, x, y, vis=(0, 0), just=""):
        dx, dy = vis
        bom, brd = "no" if ref.startswith(("#", "TP")) else "yes", "no" if ref[0] == "#" else "yes"
        L.append(f'  (symbol (lib_id "lot01:{sym}") (at {x:.2f} {y:.2f} 0) (unit 1) (in_bom {bom}) (on_board {brd}) (dnp no) (uuid "{uid(ref)}")\n'
                 f'    (property "Reference" "{ref}" (at {x + dx:.2f} {y - dy:.2f} 0) {font}{just}{" hide" if ref[0] == "#" else ""}))\n'
                 f'    (property "Value" "{value}" (at {x + dx:.2f} {y - dy + 2.54:.2f} 0) {font}{just}))\n'
                 f'    (property "Footprint" "{fp}" (at {x:.2f} {y:.2f} 0) {font} hide)) (property "Datasheet" "" (at {x:.2f} {y:.2f} 0) {font} hide))\n'
                 f'    (instances (project "lot-01-rev-a" (path "/{ROOT}" (reference "{ref}") (unit 1)))))')
        for p, px, py, a in pins.get(sym, []):
            wx, wy, n = x + px, y - py, net.get(f"{ref}.{p}")
            if n is None or size[n] < 2:
                if ref in N.PARTS and N.PARTS[ref][2][p] != "nc": L.append(f'  (no_connect (at {wx:.2f} {wy:.2f}) (uuid "{uid(f"nc{ref}{p}")}"))')
                continue
            label(n, wx, wy, (a + 180) % 360)
        placed.append(ref)

    for title, gx, gy, actives, small in GROUPS:
        L.append(f'  (text "{title}" (exclude_from_sim no) (at {snap(gx - 20):.2f} {snap(gy - 8):.2f} 0) (effects (font (size 3 3) (thickness 0.5) bold) (justify left)) (uuid "{uid(title)}"))')
        y = gy
        for ref in actives:
            v, _, pd = N.PARTS[ref]
            ys = [p[2] for p in pins[K.sym_name(v)]]
            left, right = max(ys), min(ys)
            cy = snap(y + left + 2 * G)
            put(ref, K.sym_name(v), v, N.fp_id(ref), snap(gx + 20), cy, (0, left + 2 * G + 1.27))
            y = cy - right + (6 * G if "gnd" in pd.values() else 3 * G)
        y += 4 * G if actives else 0
        for i, ref in enumerate(small):
            tp = ref.startswith("TP")
            put(ref, "TestPad" if tp else ref[0], N.PARTS[ref][0], N.fp_id(ref), snap(gx - 10 + 15.24 * (i % 6)), snap(y + 38.1 * (i // 6)) + 6 * G, (3.0, 1.27), " (justify left)")
    for i, n in enumerate(FLAGS):
        x, y = snap(290 + 20 * i), snap(395)
        put(f"#FLG{i + 1}", "PWR_FLAG", "PWR_FLAG", "", x, y, (0, 5.08)); label(n, x, y, 270)
    missing = set(N.PARTS) - set(placed)
    if missing: err.append(f"not drawn: {sorted(missing)}")
    if len(placed) != len(set(placed)): err.append("a part is drawn twice")
    head = (f'(kicad_sch (version 20231120) (generator "lot01_gen_schematic") (generator_version "8.0") (uuid "{ROOT}") (paper "A2")\n'
            '  (title_block (title "LOT-01 main board") (rev "A") (company "LOT Systems") (comment 1 "Generated by tools/gen_schematic.py from the netlist. Do not edit by hand"))\n')
    return head + "  (lib_symbols\n" + lib_symbols(lib) + "\n  )\n" + "\n".join(L) + '\n  (sheet_instances (path "/" (page "1")))\n)\n', err


if __name__ == "__main__":
    text, err = build()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text() != text: err.append(f"{OUT.name} is stale: run gen_schematic.py and commit")
    else:
        OUT.write_text(text)
    for e in err: print("ERROR", e)
    print(f"{OUT.name}: {len(N.PARTS)} parts drawn, {len(err)} errors")
    sys.exit(1 if err else 0)
