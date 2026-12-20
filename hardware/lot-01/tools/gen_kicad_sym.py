#!/usr/bin/env python3
"""LOT-01 KiCad 8 symbol library generator (Session 05).

Reads the part list of tools/gen_netlist.py (single source of truth) and writes pcb/lib/lot01.kicad_sym with one
symbol per active part (U*, DS*, CAM*, ANT*, M*, BT*, SW*, D*). Pin *numbers* equal the logical pin names used in
pcb/lot-01-rev-a.net, so `File → Import → Netlist` in Pcbnew resolves every node. Pad numbers are assigned later
by footprints (pcb/lib/footprint-status.md) once each datasheet land pattern is confirmed; passives use KiCad's
stock Device:R / Device:C.

  python3 hardware/lot-01/tools/gen_kicad_sym.py          write the library
  python3 hardware/lot-01/tools/gen_kicad_sym.py --check  also verify it (balanced S-expression, every netlist
                                                          node has a symbol pin, no duplicate pins); exit 1 on error
"""
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import gen_netlist as N  # noqa: E402

OUT = N.PCB / "lib" / "lot01.kicad_sym"
ETYPE = {"pwr_in": "power_in", "pwr_out": "power_out", "gnd": "power_in", "io": "bidirectional", "in": "input",
         "out": "output", "od": "open_collector", "passive": "passive", "nc": "no_connect"}
REFPFX = {"U": "U", "DS": "DS", "CAM": "CAM", "ANT": "AE", "M": "M", "BT": "BT", "SW": "SW", "D": "D", "L": "L"}
G = 2.54
F = '(effects (font (size 1.27 1.27)))'


def sym_name(value):
    return re.sub(r"[^A-Za-z0-9_.\-]", "_", value)


def symbol(ref, value, fp, pins):
    pfx = re.match(r"[A-Z]+", ref).group(0)
    name = sym_name(value)
    # left: power + inputs, right: outputs + io, bottom: ground (one GND pin per part, stacked pads at footprint)
    left = [p for p, r in pins.items() if r in ("pwr_in", "pwr_out", "in") and r != "gnd"]
    right = [p for p, r in pins.items() if r in ("out", "io", "od", "passive", "nc")]
    gnd = [p for p, r in pins.items() if r == "gnd"]
    rows = max(len(left), len(right), 1)
    w = max(6, (max([len(p) for p in pins] + [4]) // 2 + 2)) * G   # body width from the longest pin name
    h = (rows + 1) * G
    top, x0, x1 = h / 2, -w / 2, w / 2
    L = [f'  (symbol "{name}" (pin_names (offset 1.016)) (in_bom yes) (on_board yes)',
         f'    (property "Reference" "{REFPFX.get(pfx, pfx)}" (at 0 {top + 1.27:.2f} 0) {F})',
         f'    (property "Value" "{value}" (at 0 {-top - (3.81 if gnd else 1.27):.2f} 0) {F})',
         f'    (property "Footprint" "LOT01:{fp}" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))',
         f'    (property "Datasheet" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))',
         f'    (property "Description" "LOT-01 Rev A · {ref}" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))',
         f'    (symbol "{name}_0_1" (rectangle (start {x0:.2f} {top:.2f}) (end {x1:.2f} {-top:.2f}) '
         f'(stroke (width 0.254) (type default)) (fill (type background))))',
         f'    (symbol "{name}_1_1"']
    def pin(p, x, y, ang):
        r = pins[p]
        L.append(f'      (pin {ETYPE[r]} line (at {x:.2f} {y:.2f} {ang}) (length 2.54) '
                 f'(name "{p}" {F}) (number "{p}" {F}))')
    for i, p in enumerate(left):  pin(p, x0 - G, top - G * (i + 1), 0)
    for i, p in enumerate(right): pin(p, x1 + G, top - G * (i + 1), 180)
    for i, p in enumerate(gnd):   pin(p, G * i, -top - G, 90)
    L.append("    )\n  )")
    return name, "\n".join(L)


def build():
    seen, out, refs = {}, ['(kicad_symbol_lib (version 20231120) (generator "lot01_gen_kicad_sym") (generator_version "8.0")'], {}
    for ref, (value, fp, pins) in N.PARTS.items():
        if ref in N.PASSIVES or ref.startswith("TP"):
            continue
        name, text = symbol(ref, value, fp, pins)
        refs[ref] = name
        if name not in seen:
            seen[name] = pins
            out.append(text)
    out.append(")")
    return "\n".join(out) + "\n", refs, seen


def check(text, refs, seen):
    err, depth = [], 0
    for ch in re.sub(r'"(?:[^"\\]|\\.)*"', '""', text):          # ignore parentheses inside strings
        depth += ch == "("; depth -= ch == ")"
        if depth < 0: err.append("unbalanced ')'"); break
    if depth: err.append(f"S-expression not closed (depth {depth})")
    for name, pins in seen.items():
        block = text.split(f'(symbol "{name}" ', 1)[1].split('\n  (symbol "', 1)[0]
        nums = re.findall(r'\(number "([^"]+)"', block)
        if len(nums) != len(set(nums)): err.append(f"{name}: duplicate pin numbers")
        missing = set(pins) - set(nums)
        if missing: err.append(f"{name}: missing pins {sorted(missing)}")
    _, nets, _ = N.build()
    for net, nodes in nets.items():
        for node in nodes:
            ref, pin = node.split(".", 1)
            if ref in refs and pin not in seen[refs[ref]]:
                err.append(f"net {net}: {ref}.{pin} has no symbol pin")
    return err


if __name__ == "__main__":
    text, refs, seen = build()
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text)
    err = check(text, refs, seen) if "--check" in sys.argv else []
    for e in err: print("ERROR", e)
    print(f"{OUT.relative_to(N.ROOT.parents[1])}: {len(seen)} symbols for {len(refs)} parts, "
          f"{sum(len(p) for p in seen.values())} pins, {len(err)} errors")
    sys.exit(1 if err else 0)
