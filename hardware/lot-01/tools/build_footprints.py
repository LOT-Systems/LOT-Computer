#!/usr/bin/env python3
"""LOT-01 Rev A: build LOT01.pretty from KiCad 8 stock footprints (Session 06).

Rule (pcb/lib/footprint-status.md): no pad geometry is drawn by hand. A stock footprint is copied byte for byte,
except two things:
  1. the footprint name becomes the name used in the netlist (pcb/lot-01-rev-a.net, "LOT01:<name>"), and
  2. pad numbers become the LOGICAL pin names used by the symbols (lot01.kicad_sym), so netlist pins land on pads.

The stock library lives in the official kicad/kicad:8.0 image (/usr/share/kicad/footprints); CI copies the
needed .pretty folders out and runs this script. Pass --check to also verify the committed LOT01.pretty matches.

Usage
  python3 tools/build_footprints.py --kicad-fp-dir <dir with Sensor.pretty, ...> [--out pcb/lib/LOT01.pretty] [--check]
"""
import argparse, difflib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SYM = ROOT / "pcb" / "lib" / "lot01.kicad_sym"

# netlist footprint name → (stock library, glob for the stock file, {stock pad → logical pin}, source note)
# An empty map keeps the stock pad numbers (they already are the logical names, e.g. "1"/"2").
FOOTPRINTS = {
    # Bosch BME680/688 LGA-8: 1 GND · 2 CSB · 3 SDI · 4 SCK · 5 SDO · 6 VDDIO · 7 GND · 8 VDD (BME688 datasheet §pinout)
    "LGA8_3x3": ("Package_LGA", "Bosch_LGA-8_3x3mm_P0.8mm_ClockwisePinNumbering.kicad_mod",
                 {"1": "GND", "2": "CSB", "3": "SDI", "4": "SCK", "5": "SDO", "6": "VDDIO", "7": "GND", "8": "VDD"},
                 "U2 BME688"),
    # BAT54C (common cathode): 1 A1 · 2 A2 · 3 K (Nexperia/onsemi SOT-523 pinout)
    "SOT-523": ("Package_TO_SOT_SMD", "SOT-523.kicad_mod", {"1": "A1", "2": "A2", "3": "K"}, "D1 EXTCOMIN diode-OR"),
    # TPD1E10B06 (bidirectional TVS, 0402): pad 1 IO · pad 2 GND (TI DPY package; symmetric part)
    "0402": ("Diode_SMD", "D_0402_1005Metric.kicad_mod", {"1": "IO", "2": "GND"}, "D2 COPY-line ESD"),
    # 0806 (2016 metric) power inductors L1/L2: KiCad 8 has no generic L_0806_2016Metric (CI, Session 06), so the part
    # is fixed to the Murata DFE201610P series (2.0 × 1.6 × 1.0 mm), which has a stock footprint. Pads stay 1/2.
    "0806": ("Inductor_SMD", "L_Murata_DFE201610P.kicad_mod", {}, "L1 TPS62840, L2 BQ25120A (Murata DFE201610P)"),
    # Session 09. Pinouts: RV-3028-C7 from the KiCad symbol + Micro Crystal manual; DRV2603 from TI SLOS754C.
    "C7_3.2x1.5": ("Package_SON", "MicroCrystal_C7_SON-8_1.5x3.2mm_P0.9mm.kicad_mod",
                   {"1": "CLKOUT", "2": "INT_N", "3": "SCL", "4": "SDA", "5": "VSS", "6": "VBACKUP", "7": "VDD", "8": "EVI"},
                   "U6 RV-3028-C7"),
    "QFN10_2x2": ("Package_DFN_QFN", "Texas_RUN0010A_WQFN-10_2x2mm_P0.5mm.kicad_mod",
                  {"1": "EN", "2": "PWM", "3": "LRA_ERM", "4": "NC", "5": "GND", "6": "OUTN", "7": "VDD", "8": "GND",
                   "9": "OUTP", "10": "GND"}, "U7 DRV2603RUN"),
    # Same TI package code (YBG) and 0.4 mm ball grid as the TPS62840YBG. C1 = EN is by elimination: confirm.
    "DSBGA6": ("Package_BGA", "Texas_DSBGA-6_0.95x1.488mm_Layout2x3_P0.4mm.kicad_mod",
               {"A1": "GND", "A2": "VOS", "B1": "VIN", "B2": "SW", "C1": "EN", "C2": "VSET"}, "U8 TPS62840YBG"),
    # Test pads TP1–TP10.
    "TP_1.0mm": ("TestPoint", "TestPoint_Pad_D1.0mm.kicad_mod", {}, "TP1–TP10"),
}
STOCK_LIBS = sorted({v[0] for v in FOOTPRINTS.values()})

PAD_RE = re.compile(r'\(pad "([^"]*)"')
NAME_RE = re.compile(r'^\((footprint|module) "[^"]*"', re.M)


def convert(src_text: str, name: str, pad_map: dict) -> tuple[str, list]:
    text, n = NAME_RE.subn(f'(footprint "{name}"', src_text, count=1)
    if n != 1:
        raise ValueError("no (footprint \"…\") header")
    seen = []

    def sub(m):
        num = m.group(1)
        seen.append(num)
        return f'(pad "{pad_map.get(num, num)}"'

    text = PAD_RE.sub(sub, text)
    missing = [p for p in pad_map if p not in seen]
    if missing:
        raise ValueError(f"stock pads {missing} not found (has {sorted(set(seen))})")
    pads = sorted({pad_map.get(p, p) for p in seen if p})
    return text, pads


def symbol_pins() -> dict:
    """footprint name → set of pin numbers of the symbol(s) that use it (from lot01.kicad_sym)."""
    out = {}
    if not SYM.exists():
        return out
    sym_text = SYM.read_text()
    for block in re.split(r'\n  \(symbol "', sym_text)[1:]:
        fp = re.search(r'\(property "Footprint" "LOT01:([^"]+)"', block)
        if not fp:
            continue
        pins = set(re.findall(r'\(number "([^"]+)"', block))
        out.setdefault(fp.group(1), set()).update(pins)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kicad-fp-dir", required=True, type=pathlib.Path)
    ap.add_argument("--out", type=pathlib.Path, default=ROOT / "pcb" / "lib" / "LOT01.pretty")
    ap.add_argument("--check", action="store_true", help="fail if the committed library differs or pins do not match")
    a = ap.parse_args()

    a.out.mkdir(parents=True, exist_ok=True)
    sym = symbol_pins()
    errors, report = [], []
    for name, (lib, pattern, pad_map, note) in FOOTPRINTS.items():
        hits = sorted((a.kicad_fp_dir / f"{lib}.pretty").glob(pattern))
        if not hits:
            avail = [p.name for p in (a.kicad_fp_dir / f"{lib}.pretty").glob("*.kicad_mod")]
            close = difflib.get_close_matches(pattern.replace("*", ""), avail, n=5, cutoff=0.4)
            errors.append(f"{name}: no stock match for {lib}/{pattern}. Closest: {', '.join(close) or '-'}")
            continue
        src = hits[0]
        try:
            text, pads = convert(src.read_text(), name, pad_map)
        except ValueError as e:
            errors.append(f"{name}: {src.name}: {e}")
            continue
        header = f'\t(descr "LOT-01 {note}. Generated by tools/build_footprints.py from KiCad 8 stock {lib}:{src.stem}")\n'
        text = re.sub(r'\t\(descr "[^"]*"\)\n', header, text, count=1) if re.search(r'\t\(descr "', text) else text
        dst = a.out / f"{name}.kicad_mod"
        if a.check and dst.exists() and dst.read_text() != text:
            errors.append(f"{name}: committed {dst.name} differs from a fresh build")
        dst.write_text(text)
        want = sym.get(name)
        if want is not None and set(pads) != want:
            errors.append(f"{name}: pads {pads} ≠ symbol pins {sorted(want)}")
        report.append(f"  {name:10s} ← {lib}:{src.stem:55s} pads {','.join(pads)}"
                      + ("  ✓ symbol" if want is not None and set(pads) == want else ""))

    print(f"LOT01.pretty → {a.out}")
    print("\n".join(report))
    for e in errors:
        print("ERROR", e)
    print(f"{len(report)} footprints built, {len(errors)} errors")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
