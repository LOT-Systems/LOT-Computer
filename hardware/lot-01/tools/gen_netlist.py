#!/usr/bin/env python3
"""LOT-01 Rev A logical netlist generator + electrical rule check (Session 04).

Source of truth for MCU pins: hardware/lot-01/pcb/rev-a-pinmap.csv (same file check_pinmap.py reads).
Everything else (power tree, peripherals' own pins, passives) is declared in PARTS / WIRES below.

Outputs
  pcb/lot-01-rev-a.net      KiCad netlist (S-expression, "E" format). Pins are LOGICAL names
                            (datasheet pin names). Schematic capture maps them to footprint pads.
  pcb/lot-01-rev-a-nets.md  Human-readable net list + ERC report (goes into doc 03).

Usage
  python3 hardware/lot-01/tools/gen_netlist.py           write outputs, print report
  python3 hardware/lot-01/tools/gen_netlist.py --check   also exit 1 on any ERC error (CI)
"""
import csv, math, pathlib, re, sys
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parents[1]
PCB = ROOT / "pcb"

# ---------------------------------------------------------------- parts
# ref: (value, footprint hint, {pin: role})  role ∈ pwr_in, pwr_out, gnd, io, in, out, od (open-drain), passive, nc
P = "passive"
PARTS = {
    "U1":  ("ESP32-S3-PICO-1-N8R8", "LGA56_7x7", {**{f"IO{g}": "io" for g in list(range(0, 22)) + list(range(38, 49))},
             "3V3": "pwr_in", "GND": "gnd", "EN": "in", "LNA_IN": P}),
    "U2":  ("BME688", "LGA8_3x3", {"VDD": "pwr_in", "VDDIO": "pwr_in", "GND": "gnd", "SDI": "io", "SCK": "in", "SDO": "in", "CSB": "in"}),
    "U3":  ("LIS2DUX12", "LGA12_2x2", {"VDD": "pwr_in", "VDD_IO": "pwr_in", "GND": "gnd", "SDA": "io", "SCL": "in",
             "SA0": "in", "CS": "in", "INT1": "out", "INT2": "nc", "NC": "nc", "RES": "in"}),
    "U4":  ("BQ25120A", "DSBGA25", {"IN": "pwr_in", "BAT": P, "SYS": "pwr_out", "SW": P, "PMID": P, "VINLS": "pwr_in",
             "LSLDO": "pwr_out", "LSCTRL": "in", "TS": "in", "CD_N": "in", "INT_N": "od", "PG_N": "nc", "RESET_N": "nc", "MR_N": "nc",
             "SDA": "io", "SCL": "in", "ISET": P, "ILIM": P, "IPRETERM": P, "GND": "gnd"}),
    "U5":  ("PTX30W", "WLCSP", {"ANT_P": P, "ANT_N": P, "VOUT": "pwr_out", "VDDIO": "pwr_in", "SDA": "io", "SCL": "in",
             "IRQ": "od", "TEST": P, "GND": "gnd"}),
    "U6":  ("RV-3028-C7", "C7_3.2x1.5", {"VDD": "pwr_in", "VSS": "gnd", "SDA": "io", "SCL": "in", "INT_N": "nc",
             "CLKOUT": "out", "EVI": "in", "VBACKUP": P}),
    "U7":  ("DRV2603", "QFN10_2x2", {"VDD": "pwr_in", "GND": "gnd", "EN": "in", "PWM": "in", "LRA_ERM": "in", "OUTP": "out", "OUTN": "out", "NC": "nc"}),
    "U8":  ("TPS62840", "DSBGA6", {"VIN": "pwr_in", "SW": P, "VOS": P, "EN": "in", "VSET": P, "GND": "gnd"}),
    "DS1": ("LS013B7DH03", "FPC10_0.5", {"SCLK": "in", "SI": "in", "SCS": "in", "EXTCOMIN": "in", "DISP": "in",
             "VDDA": "pwr_in", "VDD": "pwr_in", "EXTMODE": "in", "VSS": "gnd", "VSSA": "gnd"}),
    "CAM1": ("HM01B0-MNA-01", "FPC_module", {**{f"D{i}": "out" for i in range(8)}, "PCLK": "out", "VSYNC": "out", "HSYNC": "out",
             "MCLK": "in", "SDA": "io", "SCL": "in", "TRIG": "in", "AVDD": "pwr_in", "IOVDD": "pwr_in", "GND": "gnd"}),
    "SW1": ("GX04200", "DOME_4MM", {"1": P, "2": P}),            # metal dome, S08: KMR2 is too tall for the body
    "M1":  ("LRA_VG0832012", "pads", {"+": P, "-": P}),
    "BT1": ("LiPo_2mm_50mAh", "pads", {"+": P, "-": P, "NTC": P}),
    "ANT1": ("2450AT14A0100", "0603", {"FEED": P, "NC": "nc"}),     # S11: terminal 2 is NC, a solder anchor, not ground
    "ANT2": ("NFC_loop_FPC", "FPC", {"A": P, "B": P}),
    "D1":  ("BAT54C", "SOT-523", {"A1": P, "A2": P, "K": "pwr_out"}),     # S12: drops 3V3 to the camera IO supply (was the EXTCOMIN diode-OR)
    "D2":  ("TPD1E10B06", "0402", {"IO": P, "GND": "gnd"}),         # ESD on the Copy key line
    "L1":  ("2.2uH", "0806", {"1": P, "2": P}),                     # U8 buck: TI range 1.5-2.9 uH (S09, was 0.47)
    "L2":  ("2.2uH", "0806", {"1": P, "2": P}),                     # U4 buck
}
# passives: ref → (value, net_a, net_b)
PASSIVES = {
    "R1": ("100k", "COPY_N", "3V3"), "R2": ("2.2k", "I2C_SDA", "3V3"), "R3": ("2.2k", "I2C_SCL", "3V3"),
    "R4": ("10k", "CHG_INT_N", "3V3"), "R5": ("10k", "NFC_IRQ", "3V3"), "R6": ("1M", "LCD_EXTCOMIN", "GND"),
    "R7": ("10k", "EN", "3V3"), "R8": ("4.99k", "U4_ISET", "GND"), "R9": ("1k1", "U4_ILIM", "GND"),
    "R10": ("5k6", "U4_IPRETERM", "GND"), "R11": ("100k", "CHG_CD", "GND"),  # /CD defaults LOW (charge) if MCU is dead
    "R12": ("267k", "U8_VSET", "GND"),     # TPS62840 VSET: 267k 1 % = 3.3 V. 0 R would give 1.8 V (S09)
    # U4 battery temperature (S11): divider from the charger input, NTC in parallel with R14. TI values for a 10k NTC
    "R13": ("14k", "VRECT", "BAT_NTC"), "R14": ("14.3k", "BAT_NTC", "GND"),
    # S12: GPIO8 reaches the screen clock through R15, so it cannot fight the RTC output. R16: Micro Crystal asks for 10k
    "R15": ("10k", "EXTCOMIN_MCU", "LCD_EXTCOMIN"), "R16": ("10k", "U6_VBACKUP", "GND"),
    "R17": ("100k", "HAPTIC_EN", "GND"),          # S13: motor stays off while the ESP32 is in reset or being flashed
    "C1": ("100u", "VBAT", "GND"), "C2": ("100u", "VBAT", "GND"), "C3": ("1u", "EN", "GND"),
    "C4": ("22u", "3V3", "GND"), "C5": ("4.7u", "VRECT", "GND"), "C6": ("10u", "V1P8", "GND"),
    "C7": ("1u", "V2P8", "GND"), "C8": ("100n", "3V3", "GND"), "C9": ("100n", "3V3", "GND"),
    "C10": ("100n", "3V3", "GND"), "C11": ("100n", "3V3", "GND"), "C12": ("10u", "U4_PMID", "GND"),
    "C13": ("NFC tune", "NFC_ANT_P", "NFC_ANT_N"),
    "C14": ("10u", "VBAT", "GND"), "C15": ("1u", "3V3", "GND"), "C16": ("1u", "3V3", "GND"),   # U8 input, U1, DS1 (S09)
    "C17": ("1u", "VCAM_IO", "GND"),       # camera IO supply behind D1 (S12)
}
CAP0805, CAP0603 = {"C1", "C2"}, {"C4", "C12", "C14"}      # 100 uF X5R; 22 uF and 10 uF. All other R and C are 0402
for r, (v, a, b) in PASSIVES.items():             # KiCad stock footprints
    size = "0805_2012" if r in CAP0805 else "0603_1608" if r in CAP0603 else "0402_1005"
    PARTS[r] = (v, f"{'Resistor' if r[0] == 'R' else 'Capacitor'}_SMD:{r[0]}_{size}Metric", {"1": P, "2": P})

# ---------------------------------------------------------------- wiring (non-MCU)
WIRES = [  # (net, [ref.pin, ...])
    ("GND", ["U1.GND", "U2.GND", "U2.SDO", "U3.GND", "U3.SA0", "U3.RES", "U4.GND", "U4.LSCTRL", "U5.GND", "U6.VSS", "U7.GND",
             "U8.GND", "DS1.VSS", "DS1.VSSA", "CAM1.GND", "BT1.-", "D2.GND", "SW1.2", "TP2.1"]),
    ("VBAT", ["BT1.+", "U4.BAT", "U4.VINLS", "U8.VIN", "TP3.1"]),
    ("VRECT", ["U5.VOUT", "U4.IN"]),
    ("3V3", ["U8.VOS", "L1.2", "U1.3V3", "U2.VDD", "U2.VDDIO", "U2.CSB", "U3.VDD", "U3.VDD_IO", "U3.CS", "U5.VDDIO",
             "U6.VDD", "U6.EVI", "U7.VDD", "U7.LRA_ERM", "DS1.VDD", "DS1.VDDA", "DS1.EXTMODE", "D1.A1", "D1.A2", "TP1.1"]),
    ("V1P8", ["U4.SYS", "L2.2", "U8.EN"]),           # enables U8, so BQ25120A ship mode really cuts 3V3 (S09)
    ("V2P8", ["U4.LSLDO", "CAM1.AVDD"]),             # camera analog rail
    ("U8_SW", ["U8.SW", "L1.1"]), ("U4_SW", ["U4.SW", "L2.1"]), ("U8_VSET", ["U8.VSET"]), 
    ("U4_ISET", ["U4.ISET"]), ("U4_ILIM", ["U4.ILIM"]), ("U4_IPRETERM", ["U4.IPRETERM"]), ("U4_PMID", ["U4.PMID"]),
    ("BAT_NTC", ["BT1.NTC", "U4.TS"]),
    ("NFC_ANT_P", ["ANT2.A", "U5.ANT_P"]), ("NFC_ANT_N", ["ANT2.B", "U5.ANT_N"]), ("NFC_TEST", ["U5.TEST", "TP10.1"]),
    ("WIFI_RF", ["U1.LNA_IN", "ANT1.FEED"]),
    ("EN", ["U1.EN", "TP4.1"]),
    # U4 /MR and /RESET stay open (S10): /MR has a 120k pull-up to BAT inside. Tied together, /RESET could hold /MR low.
    ("HAPTIC_P", ["U7.OUTP", "M1.+"]), ("HAPTIC_N", ["U7.OUTN", "M1.-"]),
    ("U3_INT2", ["U3.INT2"]), ("U6_INT", ["U6.INT_N"]),
    ("VCAM_IO", ["D1.K", "CAM1.IOVDD"]), ("U6_VBACKUP", ["U6.VBACKUP"]), ("EXTCOMIN_MCU", []),
]
# peer pins for each MCU-side net from the pin map (net name → peer pins)
PEERS = {
    "COPY_N": ["SW1.1", "D2.IO"], "HAPTIC_EN": ["U7.EN"], "HAPTIC_PWM": ["U7.PWM"],
    "I2C_SDA": ["U2.SDI", "U3.SDA", "U4.SDA", "U5.SDA", "U6.SDA", "CAM1.SDA"],
    "I2C_SCL": ["U2.SCK", "U3.SCL", "U4.SCL", "U5.SCL", "U6.SCL", "CAM1.SCL"],
    "LCD_SCK": ["DS1.SCLK"], "LCD_SI": ["DS1.SI"], "LCD_SCS": ["DS1.SCS"], "LCD_DISP": ["DS1.DISP", "TP5.1"],
    "LCD_EXTCOMIN": ["U6.CLKOUT", "DS1.EXTCOMIN"], "CHG_INT_N": ["U4.INT_N"], "CAM_TRIG": ["CAM1.TRIG"],
    "ACC_INT1": ["U3.INT1"], **{f"CAM_D{i}": [f"CAM1.D{i}"] for i in range(8)},
    "CAM_PCLK": ["CAM1.PCLK"], "CAM_VSYNC": ["CAM1.VSYNC"], "CAM_HSYNC": ["CAM1.HSYNC"], "CAM_MCLK": ["CAM1.MCLK"],
    "NFC_IRQ": ["U5.IRQ"], "U0TXD": ["TP6.1"], "U0RXD": ["TP7.1"], "USB_DN": ["TP8.1"], "USB_DP": ["TP9.1"],
    "CHG_CD": ["U4.CD_N"],
}
# GPIO8 sits behind R15 (net EXTCOMIN_MCU), not on the screen clock directly.
MCU_NET_OVERRIDE = {"LCD_EXTCOMIN": "EXTCOMIN_MCU"}
for i in range(1, 11):
    PARTS[f"TP{i}"] = ("TestPad", "TP_1.0mm", {"1": P})

I2C_ADDR = {"U2": 0x76, "U3": 0x18, "U4": 0x6A, "U6": 0x52, "CAM1": 0x24, "U5": None}   # None = not yet confirmed
# rail: (regulator, max mA) and peak loads (mA) per part on that rail
RAILS = {"3V3": ("U8 TPS62840", 750), "V2P8": ("U4 LS/LDO", 100), "V1P8": ("U4 SYS buck", 300)}
PEAK_MA = {"U1": 355, "U2": 13, "U3": 1, "U5": 5, "U6": 1, "U7": 110, "DS1": 1, "CAM1": 4}
PACKAGE_PINS = {"U3": 12, "U4": 25, "U5": 16, "U6": 8, "U7": 10, "U8": 6}    # a part cannot have more pins than balls
SINGLE_OK = {"U8_VSET", "U4_ISET", "U4_ILIM", "U4_IPRETERM", "U4_PMID", "U3_INT2", "U6_INT", "V1P8", "NFC_TEST",
             "USB_DN", "USB_DP", "U0TXD", "U0RXD"}  # nets that are legitimately 1-pin + a passive or a test pad
NEEDS_PULLUP = {"I2C_SDA", "I2C_SCL", "CHG_INT_N", "NFC_IRQ", "COPY_N"}
WARNINGS_OPEN = [
    "U5 PTX30W: pin names and I²C address are placeholders until the Renesas datasheet/EVK pinout is confirmed (Q6).",
    "CAM1 HM01B0: D1 brings IOVDD to about 3.0 V while the camera runs and about 3.1 V in standby (Himax recommends 3.0 V at most, "
    "absolute maximum 4.0 V). Its standby current is unclear (3 to 142 uA in different copies). Measure both on the dev kit (S12).",
    "DS1: Sharp recommends 3.3 V at most on VDD, and 3V3 is 3.3 V nominal. Measure the rail, or pick a lower TPS62840 step (S12).",
    "BT1: R8 and R13/R14 assume a cell of 45 mAh or more that accepts 1C, with a 10k NTC, B about 3380. Confirm with the cell vendor.",
]


def fp_id(ref):
    fp = PARTS[ref][1]
    return fp if ":" in fp else f"LOT01:{fp}"


def build():
    rows = list(csv.DictReader(open(PCB / "rev-a-pinmap.csv")))
    nets, err = defaultdict(list), []
    for net, pins in WIRES:
        nets[net] += pins
    for r in rows:
        g, net = int(r["gpio"]), r["net"]
        if not net:
            continue
        nets[MCU_NET_OVERRIDE.get(net, net)].append(f"U1.IO{g}")
        if net not in PEERS:
            err.append(f"pin map net {net} (GPIO{g}) has no peer wiring in gen_netlist.py")
            continue
        nets[net] += PEERS[net]
        # peer refdes named in the CSV must match the netlist
        for tok in r["peer"].replace("+", " ").replace("/", " ").replace("(", " ").replace(")", " ").split():
            if tok[:1] in "UDJCST" and any(ch.isdigit() for ch in tok) and tok.rstrip(",") not in PARTS and len(tok) <= 5:
                err.append(f"pin map peer '{tok}' (GPIO{g}) is not a part in the netlist")
    for net in PEERS:
        if net not in nets:
            err.append(f"peer net {net} not driven by any pin-map row")
    for r, (v, a, b) in PASSIVES.items():
        nets[a].append(f"{r}.1"); nets[b].append(f"{r}.2")
    return rows, nets, err


ISET_K_MAX = 210.0                # A x ohm: TI K_ISET is 190 / 200 / 210
CELL_MIN_MAH = 45                 # smallest cell the buying list allows
NTC_R25, NTC_B = 10e3, 3380.0
TS_LIMITS = [("cold", 0.398, (-3, 3)), ("cool", 0.36, (7, 13)), ("warm", 0.205, (42, 48)), ("hot", 0.15, (57, 63))]    # share of IN, TI typical


def ohms(v):
    m = re.fullmatch(r"([\d.]+)k(\d*)|([\d.]+)(M?)", v)
    return None if not m else float(m[3]) * (1e6 if m[4] else 1) if m[3] else float(m[1] + ("." + m[2] if m[2] else "")) * 1e3


def ts_trip(share, hi, lo):
    """Cell temperature in C at which TS reaches this share of the charger input."""
    par = hi * share / (1 - share)                 # NTC in parallel with lo
    if par >= lo: return -273.0
    ntc = 1 / (1 / par - 1 / lo)
    return 1 / (math.log(ntc / NTC_R25) / NTC_B + 1 / 298.15) - 273.15


def farads(v):
    m = re.fullmatch(r"([\d.]+)([unp])", v)
    return float(m[1]) * {"u": 1e-6, "n": 1e-9, "p": 1e-12}[m[2]] if m else 0.0


def straps(nets):
    """Configuration that connectivity alone cannot catch (Session 09: all four were wrong in Rev A)."""
    net = {p: n for n, ps in nets.items() for p in ps}
    err = [f"{r}: {len(PARTS[r][2])} logical pins but the package has {n}" for r, n in PACKAGE_PINS.items() if len(PARTS[r][2]) > n]
    vset = [v for v, a, b in PASSIVES.values() if {a, b} == {net.get("U8.VSET"), "GND"}]
    if vset != ["267k"]: err.append(f"U8 VSET resistor {vset}: 3.3 V needs 267k (0 R selects 1.8 V)")
    l1 = float(PARTS["L1"][0].replace("uH", ""))
    if not 1.5 <= l1 <= 2.9: err.append(f"L1 {l1} uH is outside the TPS62840 range 1.5-2.9 uH")
    cout = sum(farads(v) for v, a, b in PASSIVES.values() if {a, b} == {"3V3", "GND"})
    if not 6e-6 <= cout <= 40e-6: err.append(f"3V3 has {cout * 1e6:.1f} uF: the TPS62840 allows 3-40 uF effective")
    want = "3V3" if PARTS["M1"][0].startswith("LRA") else "GND"
    if net.get("U7.LRA_ERM") != want: err.append(f"U7 LRA_ERM is on {net.get('U7.LRA_ERM')}: motor {PARTS['M1'][0]} needs {want}")
    # Motor level (S13): PWM high all the time is 2.2 V RMS, the VG0832012 allows 1.85 V
    if not any(p.startswith("U1.IO") for p in nets.get(net.get("U7.PWM"), [])): err.append(f"U7 PWM is on {net.get('U7.PWM')}: it must come from a GPIO, a fixed high level overdrives the motor")
    if not any({a, b} == {net.get("U7.EN"), "GND"} for _, a, b in PASSIVES.values()): err.append("U7 EN needs a pull-down: it floats while the ESP32 is in reset")
    if net.get("U8.EN") != net.get("U4.SYS"): err.append("U8.EN is not on the BQ25120A SYS rail: ship mode would leave 3V3 on")
    if net.get("U4.MR_N"): err.append(f"U4 /MR is on {net['U4.MR_N']}: ship mode needs it high, leave it open")
    # Boot strapping pin (Session 15): low at power-up starts the ROM loader, and the device looks dead
    boot = net.get("U1.IO0")
    if net.get("SW1.1") == boot: err.append("the Copy key is on U1 IO0: held at power-up it starts the ROM loader")
    if any({a, b} == {boot, "GND"} for _, a, b in PASSIVES.values()): err.append("U1 IO0 has a part to GND: it must be high at power-up")
    if net.get("TP5.1") != boot: err.append("TP5 must reach U1 IO0: the factory jig needs it to force the ROM loader")
    # Charger (Session 11): these values decide how the lithium cell is treated
    def res(net_name, other):
        return next((ohms(v) for v, a, b in PASSIVES.values() if {a, b} == {net_name, other}), None)
    iset = res(net.get("U4.ISET"), "GND")
    if not iset: err.append("U4 ISET has no resistor")
    elif ISET_K_MAX / iset * 1000 > CELL_MIN_MAH: err.append(f"U4 ISET {iset:.0f} ohm charges at up to {ISET_K_MAX / iset * 1000:.0f} mA: above 1C for a {CELL_MIN_MAH} mAh cell")
    hi, lo = res(net.get("U4.IN"), net.get("U4.TS")), res(net.get("U4.TS"), "GND")
    if not (hi and lo): err.append("U4 TS needs a divider from IN to GND beside the NTC: without it the charger reads a hot cell and never charges")
    else:
        for name, want, (tmin, tmax) in TS_LIMITS:
            t = ts_trip(want, hi, lo)
            if not tmin <= t <= tmax: err.append(f"U4 TS: {name} limit at {t:.0f} C, wanted {tmin} to {tmax} C")
    pmid = sum(farads(v) for v, a, b in PASSIVES.values() if {a, b} == {net.get("U4.PMID"), "GND"})
    if pmid < 9e-6: err.append(f"U4 PMID has {pmid * 1e6:.1f} uF: TI asks for 3 uF after derating, use 10 uF")
    if net.get("U4.LSCTRL") != "GND": err.append("U4 LSCTRL must be on GND: floating, it can put battery voltage on the camera rail")
    if net.get("ANT1.NC"): err.append(f"ANT1 terminal 2 is on {net['ANT1.NC']}: it must stay open")
    # Screen clock, camera and RTC supplies (Session 12)
    com = net.get("DS1.EXTCOMIN")
    if com is None or com != net.get("U6.CLKOUT"): err.append("DS1 EXTCOMIN must be wired straight to U6 CLKOUT: Sharp needs a high level within 0.1 V of VDD, a diode loses more")
    if com == net.get("U1.IO8"): err.append("U1 IO8 is directly on EXTCOMIN: it can fight the RTC output, keep a resistor between them")
    pull = res(com, "GND")
    if not pull or pull < 1e6: err.append(f"EXTCOMIN pull-down {pull} ohm: use 1M, the RTC feeds it day and night")
    if (res(net.get("U6.VBACKUP"), "GND") or 0) != 10e3: err.append("U6 VBACKUP needs 10k to GND when no backup cell is used")
    if net.get("CAM1.IOVDD") in (None, "3V3", "VBAT"): err.append(f"CAM1 IOVDD is on {net.get('CAM1.IOVDD')}: the camera is rated 3.0 V, feed it through D1")
    return err


def erc(rows, nets, err):
    warn = list(WARNINGS_OPEN)
    used = defaultdict(list)
    for net, pins in nets.items():
        for p in pins:
            ref, pin = p.split(".", 1)
            if ref not in PARTS: err.append(f"{net}: unknown part {ref}"); continue
            if pin not in PARTS[ref][2]: err.append(f"{net}: {ref} has no pin {pin}"); continue
            used[p].append(net)
        if len(set(pins)) < 2 and net not in SINGLE_OK:
            err.append(f"net {net} has a single node {pins}")
    for p, ns in used.items():
        if len(ns) > 1: err.append(f"pin {p} is on {len(ns)} nets: {ns} (short)")
    for ref, (_, _, pins) in PARTS.items():
        for pin, role in pins.items():
            key = f"{ref}.{pin}"
            if key in used or role == "nc" or (ref == "U1" and pin.startswith("IO")): continue
            err.append(f"{key} ({role}) is unconnected")
        roles = set(pins.values())
        if "gnd" in roles and not any(f"{ref}.{p}" in used for p, r in pins.items() if r == "gnd"):
            err.append(f"{ref} has no ground")
    err += straps(nets)
    # pull-ups on open-drain / button nets
    for net in NEEDS_PULLUP:
        if not any(PASSIVES[p.split(".")[0]][0].endswith("k") and "3V3" in PASSIVES[p.split(".")[0]][1:]
                   for p in nets.get(net, []) if p.split(".")[0] in PASSIVES):
            err.append(f"net {net} needs a pull-up to 3V3")
    # I²C bus
    bus = [p.split(".")[0] for p in nets["I2C_SDA"] if not p.startswith(("U1.", "R"))]
    seen = {}
    for ref in bus:
        a = I2C_ADDR.get(ref, "missing")
        if a == "missing": err.append(f"{ref} is on I²C but has no address entry")
        elif a is None: continue
        elif a in seen: err.append(f"I²C address 0x{a:02X} used by {seen[a]} and {ref}")
        else: seen[a] = ref
    # rail budgets
    budget = {}
    for rail, (reg, cap) in RAILS.items():
        load = sum(PEAK_MA.get(p.split(".")[0], 0) for p in set(nets.get(rail, [])) if PARTS[p.split(".")[0]][2].get(p.split(".")[1]) == "pwr_in")
        budget[rail] = (reg, cap, load)
        if load > 0.8 * cap: err.append(f"rail {rail}: peak {load} mA > 80 % of {reg} {cap} mA")
    # wake pins must be RTC GPIOs and must reach the right peer
    for r in rows:
        if r["wake"] and int(r["gpio"]) > 21: err.append(f"{r['signal']} wakes but GPIO{r['gpio']} is not RTC")
    return err, warn, budget


def kicad(nets):
    out = ['(export (version "E")', f'  (design (source "gen_netlist.py") (tool "LOT-01 gen_netlist"))', "  (components"]
    for ref in sorted(PARTS, key=lambda r: (r.rstrip("0123456789"), int("0" + "".join(c for c in r if c.isdigit())))):
        v = PARTS[ref][0]
        out.append(f'    (comp (ref "{ref}") (value "{v}") (footprint "{fp_id(ref)}"))')
    out.append("  )\n  (nets")
    for code, net in enumerate(sorted(nets), 1):
        nodes = " ".join(f'(node (ref "{p.split(".")[0]}") (pin "{p.split(".", 1)[1]}"))' for p in sorted(set(nets[net])))
        out.append(f'    (net (code "{code}") (name "{net}") {nodes})')
    out.append("  )\n)")
    return "\n".join(out) + "\n"


def report(nets, err, warn, budget):
    L = ["# LOT-01 Rev A · generated net list + ERC", "",
         "Generated by `hardware/lot-01/tools/gen_netlist.py`. Do not edit by hand.", "",
         f"**Parts:** {len(PARTS)} · **Nets:** {len(nets)} · **ERC errors:** {len(err)} · **Open warnings:** {len(warn)}", "",
         "## Rail budget (peak)", "", "| Rail | Regulator | Limit | Peak load | Margin |", "|---|---|---|---|---|"]
    for rail, (reg, cap, load) in budget.items():
        L.append(f"| {rail} | {reg} | {cap} mA | {load} mA | {100 - 100 * load // cap} % |")
    L += ["", "## Errors", ""] + ([f"- {e}" for e in err] or ["None."])
    L += ["", "## Open warnings (resolve at schematic capture)", ""] + [f"- {w}" for w in warn]
    L += ["", "## Nets", "", "| Net | Nodes |", "|---|---|"]
    for net in sorted(nets):
        L.append(f"| `{net}` | {', '.join(sorted(set(nets[net])))} |")
    return "\n".join(L) + "\n"


if __name__ == "__main__":
    rows, nets, err = build()
    err, warn, budget = erc(rows, nets, err)
    (PCB / "lot-01-rev-a.net").write_text(kicad(nets))
    (PCB / "lot-01-rev-a-nets.md").write_text(report(nets, err, warn, budget))
    for e in err: print("ERROR", e)
    for w in warn: print("WARN ", w)
    for rail, (reg, cap, load) in budget.items(): print(f"RAIL  {rail}: {load}/{cap} mA ({reg})")
    print(f"{len(PARTS)} parts, {len(nets)} nets, {len(err)} errors, {len(warn)} open warnings")
    sys.exit(1 if err and "--check" in sys.argv else 0)
