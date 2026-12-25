#!/usr/bin/env python3
"""The placement checker must reject placements that cannot be built (Session 09)."""
import csv, sys
import enclosure as E, placement as P
parts = E.build()
good = {r["ref"]: (float(r["x"]), float(r["y"]), int(r["rot"]), r["side"]) for r in csv.DictReader(open(P.CSV))}
bad = {
    "part missing": ({k: v for k, v in good.items() if k != "U3"}, "not placed"),
    "part under the battery": ({**good, "U4": (0.0, 8.0, 0, "B")}, "outside its allowed area"),
    "part in the antenna keep-out": ({**good, "R1": (17.0, 6.0, 0, "B")}, "outside its allowed area"),
    "part where the LCD flex passes": ({**good, "R1": (-18.0, -5.0, 90, "B")}, "outside its allowed area"),
    "part under the LCD": ({**good, "R1": (0.0, 0.0, 0, "T")}, "outside its allowed area"),
    "two parts overlap": ({**good, "U5": good["U1"]}, "overlap"),
    "regulator inductor far away": ({**good, "L1": good["U3"]}, "limit"),
}
fail = [n for n, (pos, want) in bad.items() if not any(want in e for e in P.check(parts, pos)[0])]
if P.check(parts, good)[0]: fail.append("the committed placement has errors")
h = P.SIZE["C1"]; P.SIZE["C1"] = (*h[:2], 2.5, h[3])
if not any("high" in e for e in P.check(parts, good)[0]): fail.append("too-tall part accepted")
P.SIZE["C1"] = h; h = P.SIZE["U8"]; P.SIZE["U8"] = (1.47, 1.97, *h[2:])
if not any("footprint needs" in e for e in P.check(parts, good)[0]): fail.append("size smaller than the footprint accepted")
for n in fail: print("FAIL", n)
print(f"{len(bad) + 3 - len(fail)} of {len(bad) + 3} placement checks behave")
sys.exit(1 if fail else 0)
