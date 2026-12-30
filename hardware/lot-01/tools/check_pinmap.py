#!/usr/bin/env python3
"""Check the LOT-01 Rev A pin map against ESP32-S3-PICO-1 rules and firmware/src/config.h.
Run: python3 hardware/lot-01/tools/check_pinmap.py   (exit 1 on any error)"""
import csv, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
rows = list(csv.DictReader(open(ROOT / "pcb/rev-a-pinmap.csv")))
cfg = {m[1]: int(m[2]) for m in re.finditer(r"#define\s+PIN_(\w+)\s+(\d+)", (ROOT / "firmware/src/config.h").read_text())}
err = []
VALID = set(range(0, 22)) | set(range(26, 49))
FLASH_PSRAM = set(range(26, 38))            # in-package flash + octal PSRAM on PICO-1-N8R8
RTC = set(range(0, 22))                      # only RTC GPIOs can wake from deep sleep
seen = {}
for r in rows:
    g = int(r["gpio"])
    if g not in VALID: err.append(f"GPIO{g} does not exist on ESP32-S3")
    if g in FLASH_PSRAM: err.append(f"GPIO{g} ({r['signal']}) is used by in-package flash/PSRAM")
    if g in (45, 46): err.append(f"GPIO{g} is a strapping pin (VDD_SPI / boot): keep unconnected")
    if g == 0 and r["dir"] != "out": err.append(f"GPIO0 is the boot strapping pin: {r['signal']} can hold it low at power-up and start the ROM loader (Session 15)")
    if g in seen: err.append(f"GPIO{g} assigned twice: {seen[g]} and {r['signal']}")
    seen[g] = r["signal"]
    if r["wake"] and g not in RTC: err.append(f"{r['signal']} wakes from deep sleep but GPIO{g} is not an RTC GPIO")
    if g in (19, 20) and not r["signal"].startswith("USB"): err.append(f"GPIO{g} is USB D-/D+ (factory flash): {r['signal']}")
by_sig = {r["signal"]: int(r["gpio"]) for r in rows}
for name, g in cfg.items():
    if name not in by_sig: err.append(f"config.h PIN_{name}={g} is missing from rev-a-pinmap.csv")
    elif by_sig[name] != g: err.append(f"PIN_{name}: config.h says {g}, pin map says {by_sig[name]}")
for sig, g in by_sig.items():
    if sig.startswith(("SPARE", "USB", "U0")): continue
    if sig not in cfg: err.append(f"pin map {sig} (GPIO{g}) has no PIN_{sig} in config.h")
# Every pin the firmware names must be used by it, or be listed here with the reason (Session 08: LCD_DISP was
# defined since Session 01 and never driven, so the screen would have stayed white).
PENDING = {"NFC_IRQ": "FW-05", "CAM_HREF": "FW-07", "CAM_MCLK": "FW-07", "CAM_PCLK": "FW-07", "CAM_VSYNC": "FW-07",
           **{f"CAM_D{i}": "FW-07" for i in range(8)}}
src = "\n".join(re.sub(r"//.*", "", p.read_text()) for p in sorted((ROOT / "firmware/src").glob("*")) if p.name != "config.h")
for name in cfg:
    used = re.search(rf"\bPIN_{name}\b", src)
    if not used and name not in PENDING: err.append(f"PIN_{name} is defined but no firmware code uses it")
    if used and name in PENDING: err.append(f"PIN_{name} is in use now: remove it from PENDING")
pads = list(csv.DictReader(open(ROOT / "pcb/lib/u1-pads.csv")))         # physical pads of U1 (Session 11)
if [int(p["pad"]) for p in pads] != list(range(1, 58)): err.append("u1-pads.csv must list pads 1 to 57 once each")
for g in seen:
    hits = [p for p in pads if p["pin"] == f"IO{g}"]
    if len(hits) != 1 or hits[0]["note"]: err.append(f"GPIO{g} ({seen[g]}) has no usable pad in u1-pads.csv")
for e in err: print("ERROR", e)
print(f"{len(rows)} pins checked, {len(cfg)} config.h defines, {len(err)} errors")
sys.exit(1 if err else 0)
