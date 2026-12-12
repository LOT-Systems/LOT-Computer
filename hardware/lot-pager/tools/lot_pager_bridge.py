#!/usr/bin/env python3
"""
LOT·PAGER bridge — host software that connects the firmware to the LOT API.

  pair       Issue a device token from your logged-in LOT session  (POST /api/device/pair)
  provision  Write Wi-Fi + token into the pager over USB serial     (firmware NVS)
  info       Ask the pager for its status over USB serial
  simulate   Act as a virtual pager against the API (no hardware)   (inbox / copy / telemetry)
  notify     Push a pager notification from the site               (POST /api/device/notify)

Secrets come from environment variables, never from argv history:
  LOT_SESSION_COOKIE  value of the site session cookie (pair / notify)
  LOT_DEVICE_TOKEN    device bearer token (simulate / provision)
  LOT_WIFI_PASS       Wi-Fi password (provision)

Requires: Python 3.9+, `pip install pyserial` (only for provision / info).
Spec: docs/hardware/LOT-PAGER-04-API-CONNECTOR.md
"""
import argparse
import json
import os
import sys
import time
import urllib.request

DEFAULT_API = "https://lot-systems.com/api/device"
COOKIE_NAME = os.environ.get("LOT_COOKIE_NAME", "auth_token")


def http(method, url, body=None, bearer=None, cookie=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "lot-pager-bridge/0.1")
    if bearer:
        req.add_header("Authorization", f"Bearer {bearer}")
    if cookie:
        req.add_header("Cookie", f"{COOKIE_NAME}={cookie}")
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode() or "{}")


def need_env(name):
    v = os.environ.get(name)
    if not v:
        sys.exit(f"error: set {name} in the environment")
    return v


def cmd_pair(a):
    res = http("POST", f"{a.api}/pair", {"name": a.name}, cookie=need_env("LOT_SESSION_COOKIE"))
    print(f"device {res['deviceId']} paired as {res['name']}")
    print("token (shown once — store it, then run provision):")
    print(res["token"])


def open_serial(port):
    try:
        import serial  # type: ignore
    except ImportError:
        sys.exit("error: pip install pyserial")
    s = serial.Serial(port, 115200, timeout=2)
    time.sleep(0.3)
    return s


def send(s, line):
    s.write((line + "\n").encode())
    reply = s.readline().decode(errors="replace").strip()
    print(f"> {line.split(' ')[0]} {line.split(' ')[1] if line.startswith('SET') else ''} -> {reply}")
    return reply


def cmd_provision(a):
    s = open_serial(a.port)
    send(s, f"SET ssid {a.ssid}")
    send(s, f"SET pass {need_env('LOT_WIFI_PASS')}")
    send(s, f"SET token {need_env('LOT_DEVICE_TOKEN')}")
    send(s, f"SET api {a.api}")
    send(s, "INFO")
    send(s, "REBOOT")


def cmd_info(a):
    s = open_serial(a.port)
    send(s, "INFO")


def cmd_simulate(a):
    tok = need_env("LOT_DEVICE_TOKEN")
    since = None
    last = None
    for i in range(a.cycles):
        q = f"?since={since}" if since else ""
        inbox = http("GET", f"{a.api}/inbox{q}", bearer=tok)
        since = inbox.get("now")
        items = inbox.get("items", [])
        if items and items[0]["id"] != (last or {}).get("id"):
            last = items[0]
            print(f"[screen] LOT | {last['text']}")
        else:
            print("[screen] (unchanged)")
        if a.copy and last:
            r = http("POST", f"{a.api}/copy", {"text": last["text"], "notificationId": last["id"]}, bearer=tok)
            print(f"[copy]   → Log tab entry {r.get('id')}")
        http("POST", f"{a.api}/telemetry",
             {"tempC": 22.4, "humidity": 41, "pressureHpa": 1013.2, "batteryPct": 88, "fw": "sim-0.1"},
             bearer=tok)
        if i + 1 < a.cycles:
            time.sleep(a.interval)


def cmd_notify(a):
    res = http("POST", f"{a.api}/notify", {"text": a.text}, cookie=need_env("LOT_SESSION_COOKIE"))
    print(f"queued: {res.get('text')}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--api", default=os.environ.get("LOT_API", DEFAULT_API))
    sub = p.add_subparsers(dest="cmd", required=True)
    sp = sub.add_parser("pair"); sp.add_argument("--name", default="LOT·PAGER"); sp.set_defaults(f=cmd_pair)
    sp = sub.add_parser("provision"); sp.add_argument("--port", required=True); sp.add_argument("--ssid", required=True); sp.set_defaults(f=cmd_provision)
    sp = sub.add_parser("info"); sp.add_argument("--port", required=True); sp.set_defaults(f=cmd_info)
    sp = sub.add_parser("simulate"); sp.add_argument("--cycles", type=int, default=1); sp.add_argument("--interval", type=int, default=30); sp.add_argument("--copy", action="store_true"); sp.set_defaults(f=cmd_simulate)
    sp = sub.add_parser("notify"); sp.add_argument("text"); sp.set_defaults(f=cmd_notify)
    a = p.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
