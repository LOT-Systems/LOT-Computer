#!/usr/bin/env python3
"""
LOT Pager — device simulator. Exercises the real LOT Device API exactly as
the firmware does, so the site side can be developed/tested without hardware.

  python3 lot_pager_sim.py --base https://lot-systems.com --token lotd_... hello
  python3 lot_pager_sim.py --token lotd_... next
  python3 lot_pager_sim.py --token lotd_... copy            # copies current message → Log tab
  python3 lot_pager_sim.py --token lotd_... telemetry --t 21.5 --h 40 --p 1013 --b 88
  python3 lot_pager_sim.py --token lotd_... loop --every 30 # pager loop with simulated screen

Standard library only.
"""
import argparse
import json
import sys
import time
import urllib.error
import urllib.request

FW = "0.1.0-sim"


class Api:
    def __init__(self, base: str, token: str):
        self.base = base.rstrip("/") + "/api/device/v1"
        self.token = token

    def call(self, method: str, path: str, body: dict | None = None) -> tuple[int, dict]:
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, method=method)
        req.add_header("Authorization", f"Bearer {self.token}")
        req.add_header("X-LOT-Firmware", FW)
        if data is not None:
            req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                return r.status, json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            try:
                return e.code, json.loads(e.read() or b"{}")
            except ValueError:
                return e.code, {}


def screen(text: str, footer: str = "[COPY] to Log") -> None:
    width = 22
    words, lines, line = text.split(), [], ""
    for w in words:
        if len(line) + len(w) + (1 if line else 0) > width:
            lines.append(line)
            line = w
        else:
            line = f"{line} {w}".strip()
    if line:
        lines.append(line)
    print("+" + "-" * (width + 2) + "+")
    for l in (lines + [""] * 5)[:5]:
        print(f"| {l:<{width}} |")
    print(f"| {footer:<{width}} |")
    print("+" + "-" * (width + 2) + "+")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", default="https://lot-systems.com")
    ap.add_argument("--token", required=True)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("hello")
    sub.add_parser("next")
    sub.add_parser("copy")
    t = sub.add_parser("telemetry")
    for k in ("t", "h", "p", "b"):
        t.add_argument(f"--{k}", type=float)
    lp = sub.add_parser("loop")
    lp.add_argument("--every", type=int, default=30)
    a = ap.parse_args()
    api = Api(a.base, a.token)

    if a.cmd == "hello":
        print(api.call("GET", "/hello"))
    elif a.cmd == "next":
        code, r = api.call("GET", "/next")
        print(code, r)
        if r.get("m"):
            screen(r["m"]["t"])
    elif a.cmd == "copy":
        code, r = api.call("GET", "/next")
        m = r.get("m")
        if not m:
            sys.exit("no message on screen")
        print(api.call("POST", "/copy", {"i": m["i"], "t": m["t"]}))
        print(api.call("POST", "/ack", {"i": m["i"]}))
    elif a.cmd == "telemetry":
        body = {k: getattr(a, k) for k in ("t", "h", "p", "b") if getattr(a, k) is not None}
        print(api.call("POST", "/telemetry", body))
    elif a.cmd == "loop":
        shown = None
        while True:
            code, r = api.call("GET", "/next")
            m = r.get("m") if code == 200 else None
            if m and m["i"] != shown:
                shown = m["i"]
                print("\a", end="")  # "haptic"
                screen(m["t"])
            time.sleep(a.every)


if __name__ == "__main__":
    main()
