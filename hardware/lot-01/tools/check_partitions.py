#!/usr/bin/env python3
"""Check firmware/partitions_lot01.csv (FW-14) and, optionally, a built firmware.bin against the app slot.

  python3 hardware/lot-01/tools/check_partitions.py                     table only
  python3 hardware/lot-01/tools/check_partitions.py --bin <firmware.bin> also: image ≤ 85 % of the app slot
Exit 1 on any error (CI)."""
import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
FLASH = 8 * 1024 * 1024          # PICO-1-N8R8
FIRST = 0x9000                   # bootloader 0x0 + partition table 0x8000 come first
HEADROOM = 0.85                  # keep 15 % of each app slot free for growth (BSEC2, quirc, TLS)


def load(path):
    rows = []
    for line in path.read_text().splitlines():
        line = line.split("#", 1)[0].strip()
        if not line:
            continue
        name, typ, sub, off, size = [c.strip() for c in line.split(",")[:5]]
        rows.append((name, typ, sub, int(off, 0), int(size, 0)))
    return rows


def check(rows):
    err, end = [], FIRST
    for name, typ, sub, off, size in rows:
        align = 0x10000 if typ == "app" else 0x1000
        if off % align: err.append(f"{name}: offset 0x{off:X} not aligned to 0x{align:X}")
        if off < end: err.append(f"{name}: offset 0x{off:X} overlaps the previous partition (ends 0x{end:X})")
        end = off + size
    if end > FLASH: err.append(f"table ends at 0x{end:X}, beyond 8 MB (0x{FLASH:X})")
    apps = [r for r in rows if r[1] == "app"]
    if [r[2] for r in apps] != ["ota_0", "ota_1"]: err.append("need exactly ota_0 + ota_1 app slots (A/B OTA)")
    if len({r[4] for r in apps}) != 1: err.append("OTA slots must be the same size")
    if not any(r[1:3] == ("data", "ota") for r in rows): err.append("missing otadata")
    if not any(r[1:3] == ("data", "nvs") for r in rows): err.append("missing nvs (token + Wi-Fi live there)")
    return err, end, (apps[0][4] if apps else 0)


if __name__ == "__main__":
    rows = load(ROOT / "firmware/partitions_lot01.csv")
    err, end, slot = check(rows)
    for r in rows: print(f"  {r[0]:<9} {r[1]:<5} {r[2]:<9} 0x{r[3]:06X} {r[4] / 1048576:5.2f} MB")
    print(f"used 0x{end:X} of 0x{FLASH:X} ({100 * end / FLASH:.1f} %), app slot {slot / 1048576:.2f} MB")
    if "--bin" in sys.argv:
        b = pathlib.Path(sys.argv[sys.argv.index("--bin") + 1]).stat().st_size
        print(f"firmware.bin {b:,} B = {100 * b / slot:.1f} % of the app slot (limit {HEADROOM:.0%})")
        if b > HEADROOM * slot: err.append(f"firmware.bin {b} B exceeds {HEADROOM:.0%} of the {slot} B app slot")
    for e in err: print("ERROR", e)
    sys.exit(1 if err else 0)
