#!/usr/bin/env python3
"""
LOT Pager — USB provisioning tool (factory + support).

Writes Wi-Fi credentials and the device token (from lot-systems.com →
Settings → Devices → Pair) into the device's NVS over the USB-CDC port.

  pip install pyserial
  python3 lot_pager_provision.py --port /dev/ttyACM0 --ssid HomeWiFi --password '...' --token lotd_...
  python3 lot_pager_provision.py --port /dev/ttyACM0 --status

The device opens a 5-second provisioning window after a cold boot (or 60 s
when unpaired). Plug in / reset the device, then run this tool.
"""
import argparse
import sys
import time

try:
    import serial  # type: ignore
except ImportError:
    sys.exit("pyserial missing: pip install pyserial")


def send(port: "serial.Serial", line: str, expect: str | None = None, timeout: float = 3.0) -> str:
    port.write((line + "\n").encode())
    port.flush()
    deadline = time.time() + timeout
    buf = ""
    while time.time() < deadline:
        chunk = port.readline().decode(errors="replace").strip()
        if chunk:
            buf = chunk
            if expect is None or chunk.startswith(expect):
                return chunk
    raise TimeoutError(f"no reply to {line.split()[0]!r} (last: {buf!r})")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", required=True)
    ap.add_argument("--ssid")
    ap.add_argument("--password", default="")
    ap.add_argument("--token")
    ap.add_argument("--status", action="store_true")
    ap.add_argument("--reset", action="store_true", help="clear Wi-Fi + token")
    a = ap.parse_args()

    with serial.Serial(a.port, 115200, timeout=0.5) as port:
        time.sleep(0.3)
        if a.reset:
            print(send(port, "RESET", "OK"))
        if a.ssid:
            if "\t" in a.ssid or "\n" in a.ssid or "\n" in a.password:
                sys.exit("SSID/password may not contain tabs or newlines")
            print(send(port, f"WIFI {a.ssid}\t{a.password}", "OK"))
        if a.token:
            if not a.token.startswith("lotd_"):
                sys.exit("token must start with lotd_")
            print(send(port, f"TOKEN {a.token}", "OK"))
        print(send(port, "STATUS", "FW"))
        if a.ssid or a.token:
            print(send(port, "REBOOT", "OK"))


if __name__ == "__main__":
    main()
