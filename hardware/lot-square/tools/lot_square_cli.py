#!/usr/bin/env python3
"""lot-square-cli: factory / bench tool for LOT Square (LS-01).

Session 1 skeleton. `simulate` speaks the Device API v1 contract
(docs/hardware/lot-square/06-LOT-DEVICE-API.md). The server side of that API
lands in Session 2. `flash` wraps esptool; serial commands need firmware from S3.
"""
import argparse, json, subprocess, sys, time, urllib.request


def cmd_flash(a):
    subprocess.check_call([sys.executable, "-m", "esptool", "--chip", "esp32s3", "-p", a.port,
                           "write_flash", "0x20000", a.fw])


def _serial(port, line):
    import serial  # pip install pyserial
    with serial.Serial(port, 115200, timeout=5) as s:
        s.write((line + "\n").encode())
        return s.readline().decode().strip()


def cmd_identity(a):
    print(_serial(a.port, f"SETID {a.serial} {a.hw}"))


def cmd_selftest(a):
    res = json.loads(_serial(a.port, "SELFTEST"))
    ok = all(v is True or isinstance(v, (int, float)) for v in res.values())
    print(json.dumps(res, indent=2)); print("PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


def _req(base, token, method, path, body=None):
    req = urllib.request.Request(base.rstrip("/") + path, method=method,
                                 data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": f"Bearer {token}",
                                          "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read() or b"{}")


def cmd_simulate(a):
    env = _req(a.base, a.token, "GET", "/api/device/v1/inbox")
    now = int(time.time())
    due = [i for i in env.get("items", []) if i["f"] <= now]
    print(f"inbox: {len(env.get('items', []))} items, {len(due)} due, next_sync {env.get('next_sync_s')}s")
    if due:
        item = due[-1]
        print(f"[LCD] {item['t']}  [haptic] tap-tap")
        r = _req(a.base, a.token, "POST", "/api/device/v1/copy",
                 {"i": item["i"], "t": item["t"], "at": now,
                  "s": {"t": 21.0, "rh": 40, "p": 1013.0, "iaq": 30}, "b": 80})
        print("copy ->", r)


def main():
    p = argparse.ArgumentParser(prog="lot-square-cli")
    sp = p.add_subparsers(dest="cmd", required=True)
    f = sp.add_parser("flash"); f.add_argument("--port", required=True); f.add_argument("--fw", required=True); f.set_defaults(fn=cmd_flash)
    i = sp.add_parser("identity"); i.add_argument("--port", required=True); i.add_argument("--serial", required=True); i.add_argument("--hw", default="EVT1"); i.set_defaults(fn=cmd_identity)
    s = sp.add_parser("selftest"); s.add_argument("--port", required=True); s.set_defaults(fn=cmd_selftest)
    m = sp.add_parser("simulate"); m.add_argument("--base", required=True); m.add_argument("--token", required=True); m.set_defaults(fn=cmd_simulate)
    a = p.parse_args(); a.fn(a)


if __name__ == "__main__":
    main()
