#!/usr/bin/env python3
"""
LOT-01 device simulator + mock LOT Device API server (stdlib only).

Implements the protocol in docs/hardware/07-LOT-API-CONNECTOR.md:
  claim/start -> claim/confirm -> claim/poll -> notifications -> ack -> copy -> /logs

Usage:
  python3 lot_device_sim.py serve [--port 8787]
  python3 lot_device_sim.py device --base http://127.0.0.1:8787 [--serial LOT01-000001]
  python3 lot_device_sim.py selftest
"""
import argparse
import hashlib
import json
import secrets
import sys
import threading
import time
import uuid
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib import request as urlreq
from urllib.error import HTTPError

MAX_TEXT = 64
LINE_W = 16


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def wrap(text, width=LINE_W, max_lines=3):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) <= width:
            cur = f"{cur} {w}" if cur else w
        else:
            lines.append(cur)
            cur = w[:width]
    if cur:
        lines.append(cur)
    return lines[:max_lines]


# ---------------------------------------------------------------- mock server
class State:
    def __init__(self):
        self.lock = threading.RLock()
        self.user_id = str(uuid.uuid4())
        self.claims = {}         # code -> {serial, nonce, confirmed, token}
        self.devices = {}        # tokenHash -> {id, serial, userId, revoked}
        self.notifications = []  # dicts
        self.logs = []           # Log rows as the Log tab would see them

    def enqueue(self, text, priority=0, source="manual"):
        text = text.strip()[:MAX_TEXT]
        n = {"id": str(uuid.uuid4()), "userId": self.user_id, "text": text,
             "lines": wrap(text), "priority": priority, "source": source,
             "ts": now_iso(), "deliveredAt": None, "copiedAt": None}
        with self.lock:
            self.notifications.append(n)
        return n


STATE = State()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):  # quiet
        pass

    def _json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def _device(self):
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return None
        h = hashlib.sha256(auth[7:].encode()).hexdigest()
        d = STATE.devices.get(h)
        return d if d and not d["revoked"] else None

    def do_GET(self):
        path, _, _q = self.path.partition("?")
        if path == "/api/logs":  # what the Log tab reads (cookie user in prod)
            return self._json(200, STATE.logs)
        if path == "/api/device/notifications":
            d = self._device()
            if not d:
                return self._json(401, {"error": "unpaired"})
            items = [{k: n[k] for k in ("id", "text", "lines", "priority", "ts")}
                     for n in STATE.notifications if n["deliveredAt"] is None]
            return self._json(200, {"items": items, "next_poll_s": 600})
        if path == "/api/device/config":
            if not self._device():
                return self._json(401, {"error": "unpaired"})
            return self._json(200, {"poll_s": 600, "dnd": {"from": "22:00", "to": "07:00"},
                                    "camera_enabled": False, "ota": None})
        return self._json(404, {"error": "not found"})

    def do_POST(self):
        path = self.path.partition("?")[0]
        b = self._body()
        with STATE.lock:
            if path == "/api/device/claim/start":
                code = f"{secrets.token_hex(2).upper()[:3]}-{secrets.token_hex(2).upper()[:3]}"
                nonce = secrets.token_hex(8)
                STATE.claims[code] = {"serial": b["serial"], "nonce": nonce,
                                      "confirmed": False, "token": None}
                return self._json(200, {"claimCode": code, "nonce": nonce, "expiresIn": 600})
            if path == "/api/device/claim/confirm":  # cookie-auth user action in prod
                c = STATE.claims.get(b.get("claimCode"))
                if not c:
                    return self._json(404, {"error": "bad code"})
                token = "lot01_dt_" + secrets.token_hex(32)
                dev = {"id": str(uuid.uuid4()), "serial": c["serial"],
                       "userId": STATE.user_id, "revoked": False}
                STATE.devices[hashlib.sha256(token.encode()).hexdigest()] = dev
                c.update(confirmed=True, token=token)
                STATE.logs.append({"id": str(uuid.uuid4()), "event": "device_paired",
                                   "text": f"{c['serial']} paired.", "createdAt": now_iso()})
                return self._json(200, {"ok": True})
            if path == "/api/device/claim/poll":
                for code, c in STATE.claims.items():
                    if c["serial"] == b.get("serial") and c["nonce"] == b.get("nonce"):
                        if c["confirmed"] and c["token"]:
                            tok, c["token"] = c["token"], None  # deliver once
                            return self._json(200, {"deviceToken": tok})
                        return self._json(202, {"pending": True})
                return self._json(404, {"error": "unknown claim"})
            if path == "/api/notify":  # site-side enqueue (AI composer / manual)
                n = STATE.enqueue(b.get("text", ""), b.get("priority", 0), b.get("source", "manual"))
                return self._json(201, n)

        d = self._device()
        if path.startswith("/api/device/") and not d:
            return self._json(401, {"error": "unpaired"})
        if path.startswith("/api/device/notifications/") and path.endswith("/ack"):
            nid = path.split("/")[4]
            for n in STATE.notifications:
                if n["id"] == nid:
                    n["deliveredAt"] = now_iso()
                    return self._json(200, {"ok": True})
            return self._json(404, {"error": "no such notification"})
        if path == "/api/device/copy":
            n = next((x for x in STATE.notifications if x["id"] == b.get("nid")), None)
            if n:
                n["copiedAt"] = now_iso()
            row = {"id": str(uuid.uuid4()), "event": "device_copy",
                   "text": n["text"] if n else "Copy",
                   "metadata": {"deviceId": d["id"], "notificationId": b.get("nid"),
                                "env": b.get("env"), "batt": b.get("batt")},
                   "context": {"source": "lot-01", "fw": self.headers.get("X-LOT-FW")},
                   "createdAt": now_iso()}
            STATE.logs.append(row)
            return self._json(201, {"logId": row["id"]})
        if path == "/api/device/telemetry":
            s = (b.get("samples") or [None])[-1]
            if s:
                STATE.logs.append({"id": str(uuid.uuid4()), "event": "weather_update",
                                   "text": f"{s['t']}°C {s['rh']}% {s['p']}hPa",
                                   "metadata": {"source": "lot-01", **s}, "createdAt": now_iso()})
            return self._json(202, {"ok": True})
        return self._json(404, {"error": "not found"})


def serve(port, block=True):
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    if block:
        print(f"LOT mock Device API on http://127.0.0.1:{port}")
        srv.serve_forever()
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv


# ---------------------------------------------------------------- device sim
class Device:
    FW = "0.1.0+sim"

    def __init__(self, base, serial):
        self.base, self.serial, self.token = base.rstrip("/"), serial, None
        self.screen = []

    def call(self, method, path, body=None, auth=True):
        data = json.dumps(body).encode() if body is not None else None
        req = urlreq.Request(self.base + path, data=data, method=method)
        req.add_header("Content-Type", "application/json")
        req.add_header("X-LOT-FW", self.FW)
        if auth and self.token:
            req.add_header("Authorization", f"Bearer {self.token}")
        try:
            with urlreq.urlopen(req, timeout=30) as r:
                return r.status, json.loads(r.read() or b"{}")
        except HTTPError as e:
            return e.code, json.loads(e.read() or b"{}")

    def draw(self, lines):
        self.screen = lines
        bar = "+" + "-" * LINE_W + "+"
        print(bar)
        for ln in (lines + ["", "", ""])[:3]:
            print("|" + ln.ljust(LINE_W) + "|")
        print(bar)

    def claim(self, confirm_cb=None, timeout=30):
        _, r = self.call("POST", "/api/device/claim/start", {"serial": self.serial, "fw": self.FW}, auth=False)
        self.draw(["Pair", r["claimCode"]])
        if confirm_cb:
            confirm_cb(r["claimCode"])
        t0 = time.time()
        while time.time() - t0 < timeout:
            code, p = self.call("POST", "/api/device/claim/poll",
                                {"serial": self.serial, "nonce": r["nonce"]}, auth=False)
            if code == 200:
                self.token = p["deviceToken"]
                self.draw(["Hello."])
                return True
            time.sleep(1)
        return False

    def poll(self):
        code, r = self.call("GET", "/api/device/notifications")
        if code != 200:
            self.draw(["Unpaired."])
            return []
        for n in r["items"]:
            self.draw(n["lines"])
            print("  *tick*" if n["priority"] == 0 else "  *tick* *tick*")
            self.call("POST", f"/api/device/notifications/{n['id']}/ack", {})
        return r["items"]

    def press_copy(self, nid=None):
        self.draw(["Copied."])
        env = {"t": 21.4, "rh": 44, "p": 1012.6, "iaq": 38}
        return self.call("POST", "/api/device/copy", {"nid": nid, "ts": now_iso(), "env": env, "batt": 71})

    def telemetry(self):
        s = {"ts": now_iso(), "t": 21.4, "rh": 44, "p": 1012.6, "iaq": 38, "lux": 120, "batt": 71}
        return self.call("POST", "/api/device/telemetry", {"samples": [s]})


def selftest():
    port = 18787
    srv = serve(port, block=False)
    base = f"http://127.0.0.1:{port}"
    dev = Device(base, "LOT01-000001")
    site = Device(base, "site")  # plays the role of the logged-in user / AI composer

    ok = dev.claim(confirm_cb=lambda code: site.call("POST", "/api/device/claim/confirm",
                                                       {"claimCode": code}, auth=False))
    assert ok, "claim failed"
    code, n = site.call("POST", "/api/notify", {"text": "Coffee time.", "source": "scheduled_job"}, auth=False)
    assert code == 201
    items = dev.poll()
    assert items and items[0]["text"] == "Coffee time.", items
    assert dev.poll() == [], "ack did not clear queue"
    code, r = dev.press_copy(items[0]["id"])
    assert code == 201 and r["logId"], r
    assert dev.telemetry()[0] == 202
    # long-text wrap + 64-char cap
    site.call("POST", "/api/notify", {"text": "Rain at four. Take the coat and the umbrella before you go out today please"}, auth=False)
    long = dev.poll()[0]
    assert len(long["text"]) <= MAX_TEXT and all(len(l) <= LINE_W for l in long["lines"]), long
    # revoked / unauthenticated
    bad = Device(base, "x")
    bad.token = "lot01_dt_bogus"
    assert bad.call("POST", "/api/device/copy", {})[0] == 401
    _, logs = site.call("GET", "/api/logs", auth=False)
    events = [l["event"] for l in logs]
    assert events == ["device_paired", "device_copy", "weather_update"], events
    copy_row = logs[1]
    print("\nLog tab row:", f"Copied from LOT-01 · {copy_row['text']} · "
          f"{copy_row['metadata']['env']['t']}°C {copy_row['metadata']['env']['rh']}%")
    srv.shutdown()
    print("SELFTEST PASS (claim, notify, poll, ack, copy->log, telemetry, wrap, 401)")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("serve")
    s.add_argument("--port", type=int, default=8787)
    d = sub.add_parser("device")
    d.add_argument("--base", default="http://127.0.0.1:8787")
    d.add_argument("--serial", default="LOT01-000001")
    d.add_argument("--interval", type=int, default=10)
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "serve":
        serve(a.port)
    elif a.cmd == "selftest":
        selftest()
    else:
        dev = Device(a.base, a.serial)
        if not dev.claim(timeout=600):
            sys.exit("claim timed out")
        while True:
            items = dev.poll()
            if items:
                input("Press Enter to Copy > ")
                print(dev.press_copy(items[-1]["id"]))
            time.sleep(a.interval)


if __name__ == "__main__":
    main()
