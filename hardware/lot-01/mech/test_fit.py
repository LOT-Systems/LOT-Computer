#!/usr/bin/env python3
"""The fit check must fail on dimensions that do not fit. Cases 1-3 are what docs 02/03/06 said up to Session 06."""
import sys
import enclosure as E

B = E.build()
def clash(name, solid, want):
    err, *_ = E.check({**B, name: solid})
    hit = [e for e in err if want in e and "overlap" in e]
    print("ok  " if hit else "FAIL", f"{name}: {hit[0] if hit else err}")
    return bool(hit)

top = E.PCB_Z + E.PCB_T
r = [
    clash("SW1_DOME", E.slab(-2.1, 2.1, E.STRIP_Y - 1.4, E.STRIP_Y + 1.4, top, top + 1.9), "H3"),       # KMR2 key switch, 1.9 mm
    clash("PCB", E.slab(-20, 20, -20, 20, E.PCB_Z, top, 2.0), "H1"),                                     # 40.0 mm board, R2
    clash("GL1", E.slab(-17, 17, -17, 17, E.LEDGE_Z, E.H), "H3"),                                        # 34 x 34 mm window
    clash("LRA", E.cyl(E.LRA_X, E.STRIP_Y, 8, E.FLOOR + 1, E.FLOOR + 4.2), "H2"),                        # motor lifted 1 mm
    clash("BT1", E.slab(-17.2, 12.8, -0.8, 17.2, E.FLOOR, E.FLOOR + 2.5), "PCB"),                        # swollen cell
]
base, *_ = E.check(B)
print("ok  " if not base else "FAIL", "current design has no errors", base)
sys.exit(0 if all(r) and not base else 1)
