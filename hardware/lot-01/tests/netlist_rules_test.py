#!/usr/bin/env python3
"""The netlist check must reject the charger and antenna faults found in Session 11, and the screen clock, RTC and camera faults from Session 12,
the motor faults from Session 13 and the boot pin faults from Session 15."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools"))
import gen_netlist as N


def errors(passives=None, drop=(), move=None):
    keep = dict(N.PASSIVES)
    try:
        N.PASSIVES.update(passives or {})
        for r in drop: del N.PASSIVES[r]
        _, nets, err = N.build()
        for pin, net in (move or {}).items():
            for ps in nets.values():
                if pin in ps: ps.remove(pin)
            if net: nets[net].append(pin)
        return err + N.straps(nets)
    finally:
        N.PASSIVES.clear(); N.PASSIVES.update(keep)


CASES = [
    ("200 mA charge current (R8 = 1k)", dict(passives={"R8": ("1k", "U4_ISET", "GND")}), "above 1C"),
    ("no resistor on ISET", dict(drop=["R8"]), "no resistor"),
    ("no divider on the temperature pin", dict(drop=["R13", "R14"]), "never charges"),
    ("wrong divider (37k / 50k switches the check off)", dict(passives={"R13": ("37k", "VRECT", "BAT_NTC"), "R14": ("50k", "BAT_NTC", "GND")}), "limit at"),
    ("1 uF on PMID", dict(passives={"C12": ("1u", "U4_PMID", "GND")}), "PMID"),
    ("LSCTRL left open", dict(move={"U4.LSCTRL": None}), "LSCTRL"),
    ("antenna terminal 2 grounded", dict(move={"ANT1.NC": "GND"}), "stay open"),
    ("screen clock behind a diode (S12)", dict(move={"U6.CLKOUT": "EXTCOMIN_MCU"}), "a diode loses more"),
    ("GPIO8 straight on the screen clock", dict(move={"U1.IO8": "LCD_EXTCOMIN"}), "fight the RTC"),
    ("100k pull-down on the screen clock", dict(passives={"R6": ("100k", "LCD_EXTCOMIN", "GND")}), "use 1M"),
    ("RTC backup pin without its resistor", dict(move={"U6.VBACKUP": "GND"}), "VBACKUP needs 10k"),
    ("camera IO supply on 3V3", dict(move={"CAM1.IOVDD": "3V3"}), "rated 3.0 V"),
    ("motor driver PWM tied high (S13)", dict(move={"U7.PWM": "3V3"}), "overdrives the motor"),
    ("Copy key on the boot strapping pin (S15)", dict(move={"SW1.1": "LCD_DISP"}), "ROM loader"),
    ("pull-down on the boot strapping pin", dict(passives={"R17": ("100k", "LCD_DISP", "GND")}), "high at power-up"),
    ("boot test pad on another net", dict(move={"TP5.1": "COPY_N"}), "TP5"),
    ("motor enable without a pull-down", dict(drop=["R17"]), "needs a pull-down"),
]
fail = [n for n, kw, want in CASES if not any(want in e for e in errors(**kw))]
if errors(): fail.append(f"the real netlist has errors: {errors()}")
for name, share, _ in N.TS_LIMITS: print(f"{name:5s} limit {N.ts_trip(share, N.ohms('14k'), N.ohms('14.3k')):5.1f} C")
for v, want in (("1k1", 1100), ("5k6", 5600), ("4.99k", 4990), ("267k", 267000), ("1M", 1e6)):
    if abs(N.ohms(v) - want) > 1e-6: fail.append(f"ohms({v}) = {N.ohms(v)}")
for n in fail: print("FAIL", n)
print(f"{len(CASES) + 6 - len(fail)} of {len(CASES) + 6} netlist rule checks behave")
sys.exit(1 if fail else 0)
