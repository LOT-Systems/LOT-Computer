#!/usr/bin/env python3
"""
lotctl — host software that connects a LOT-01 device (firmware) to lot-systems.com.

  pair       Pair a device to your LOT account (needs your browser session cookie)
  provision  Write Wi-Fi + device token into the device over USB serial
  snap       Save one camera picture from the device over USB serial (bench)
  sim        Act as a device without hardware: pull / copy / telemetry / fw
  notify     Queue a pager note for your devices ("Coffee time!")
  list       List paired devices

Only the stdlib is required, except `provision` and `snap`, which need pyserial (pip install pyserial).

Env:
  LOT_BASE     default https://lot-systems.com
  LOT_SESSION  value of your logged-in session cookie (for pair / notify / list)
  LOT_COOKIE   cookie name (default: the server's config.jwt.cookieKey; pass explicitly)
  LOT_TOKEN    device token lot1_... (for sim)

Spec: docs/hardware/05-LOT-API-CONNECTOR.md
"""
import argparse
import json
import os
import sys
import time
import urllib.request
import urllib.error

BASE = os.environ.get("LOT_BASE", "https://lot-systems.com").rstrip("/")


def http(method, path, body=None, token=None, cookie=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("User-Agent", "lotctl/0.1")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    if cookie:
        req.add_header("Cookie", cookie)
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode(errors="replace")[:200]}


def session_cookie():
    val = os.environ.get("LOT_SESSION")
    name = os.environ.get("LOT_COOKIE")
    if not val or not name:
        sys.exit("Set LOT_SESSION (cookie value) and LOT_COOKIE (cookie name) from your logged-in browser.")
    return f"{name}={val}"


def cmd_pair(a):
    code, res = http("POST", "/api/devices/pair", {"name": a.name}, cookie=session_cookie())
    print(code, json.dumps(res, indent=2))
    if code == 200:
        print("\nStore this token now — it is shown once. Next:  lotctl provision --token", res["token"])


def cmd_list(a):
    print(*http("GET", "/api/devices", cookie=session_cookie()))


def cmd_notify(a):
    print(*http("POST", "/api/devices/notify", {"t": a.text, "ttl": a.ttl, "p": a.priority}, cookie=session_cookie()))


def cmd_provision(a):
    try:
        import serial  # type: ignore
    except ImportError:
        sys.exit("pip install pyserial")
    with serial.Serial(a.port, 115200, timeout=2) as s:
        time.sleep(0.5)
        for line in ([f"wifi {a.ssid} {a.password}"] if a.ssid else []) + ([f"token {a.token}"] if a.token else []) + ["status"]:
            s.write((line + "\n").encode())
            time.sleep(0.3)
            print(">", line.split(" ")[0], "→", s.read_all().decode(errors="replace").strip())


def parse_dump(lines):
    """Text of the firmware's `camdump` -> (width, height, bytes). Raises ValueError if a row is damaged or missing."""
    it = iter(lines)
    for line in it:
        if line.startswith("ERR cam"):
            raise ValueError(line.strip())
        if line.startswith("PGM "):
            w, h = map(int, line.split()[1:3])
            rows = [bytes.fromhex(next(it, "").strip()) for _ in range(h)]
            if any(len(r) != w for r in rows):
                raise ValueError("incomplete picture, try again")
            return w, h, b"".join(rows)
    raise ValueError("no picture received")


def cmd_snap(a):
    try:
        import serial  # type: ignore
    except ImportError:
        sys.exit("pip install pyserial")
    with serial.Serial(a.port, 115200, timeout=5) as s:
        time.sleep(0.5)
        s.reset_input_buffer()
        s.write(b"camdump\n")
        lines = []
        while not lines or not lines[-1].startswith(("OK camdump", "ERR cam")):
            line = s.readline().decode(errors="replace")
            if not line:
                break
            lines.append(line)
    try:
        w, h, px = parse_dump(lines)
    except ValueError as e:
        sys.exit(str(e))
    with open(a.out, "wb") as f:
        f.write(b"P5\n%d %d\n255\n" % (w, h) + px)
    print(f"{a.out}: {w} x {h}")


def cmd_sim(a):
    token = a.token or os.environ.get("LOT_TOKEN")
    if not token:
        sys.exit("Need --token or LOT_TOKEN")
    if a.action == "pull":
        print(*http("GET", "/api/device/v1/pull" + ("?ai=1" if a.ai else ""), token=token))
    elif a.action == "fw":
        print(*http("GET", "/api/device/v1/fw", token=token))
    elif a.action == "copy":
        print(*http("POST", "/api/device/v1/copy", {"id": "sim", "t": a.text or "Coffee time!"}, token=token))
    elif a.action == "telemetry":
        print(*http("POST", "/api/device/v1/telemetry", {"t": 22.4, "h": 41, "p": 1013.2, "iaq": 48, "b": 87, "fw": "sim"}, token=token))


def main():
    p = argparse.ArgumentParser(prog="lotctl", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = p.add_subparsers(dest="cmd", required=True)
    x = sp.add_parser("pair"); x.add_argument("--name", default="LOT-01"); x.set_defaults(f=cmd_pair)
    x = sp.add_parser("list"); x.set_defaults(f=cmd_list)
    x = sp.add_parser("notify"); x.add_argument("text"); x.add_argument("--ttl", type=int, default=3600); x.add_argument("--priority", type=int, default=1); x.set_defaults(f=cmd_notify)
    x = sp.add_parser("provision"); x.add_argument("--port", required=True); x.add_argument("--ssid"); x.add_argument("--password", default=""); x.add_argument("--token"); x.set_defaults(f=cmd_provision)
    x = sp.add_parser("snap"); x.add_argument("--port", required=True); x.add_argument("--out", default="lot01.pgm"); x.set_defaults(f=cmd_snap)
    x = sp.add_parser("sim"); x.add_argument("action", choices=["pull", "copy", "telemetry", "fw"]); x.add_argument("--token"); x.add_argument("--text"); x.add_argument("--ai", action="store_true"); x.set_defaults(f=cmd_sim)
    a = p.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
