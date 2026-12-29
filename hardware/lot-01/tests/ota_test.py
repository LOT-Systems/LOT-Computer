#!/usr/bin/env python3
"""fw_release.py → ota.h, end to end, with throw-away keys (FW-06). Needs g++, openssl, libmbedtls-dev (2.28, like the ESP32)."""
import json, pathlib, subprocess, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[1]
TOOL = [sys.executable, str(ROOT / "tools/fw_release.py")]


def run(*a, ok=True):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if (r.returncode == 0) != ok: sys.exit(f"FAIL {' '.join(map(str, a))}\n{r.stdout}{r.stderr}")
    return r.stdout + r.stderr


with tempfile.TemporaryDirectory() as t:
    t = pathlib.Path(t); img = t / "fw.bin"
    img.write_bytes(b"\xe9" + bytes(5000) + b"LOT-01/0.1.7\0" + bytes(range(256)) * 20)
    for k in "ab":
        run(*TOOL, "keygen", "--out", t / f"{k}.pem")
        run("openssl", "pkey", "-in", t / f"{k}.pem", "-pubout", "-out", t / f"{k}.pub")
    assert (t / "a.pem").stat().st_mode & 0o77 == 0, "private key is readable by others"
    run(*TOOL, "keygen", "--out", t / "a.pem", ok=False); run(*TOOL, "keygen", "--out", ROOT / "key.pem", ok=False)
    print("ok keygen never overwrites a key and never writes into the repository")
    d = ["--dir", t / "rel"]; sign = [*TOOL, *d, "sign", "--key", t / "a.pem"]
    run(*sign, "--bin", img, "--version", "0.1.8", ok=False)
    run(*sign, "--bin", t / "a.pub", "--version", "0.1.7", ok=False)
    print("ok sign refuses a wrong version label and a file that is not firmware")
    run(*sign, "--bin", img, "--version", "0.1.7")
    run(*TOOL, *d, "verify", "--pub", t / "a.pub"); run(*TOOL, *d, "verify", "--pub", t / "b.pub", ok=False)
    j = json.loads((t / "rel/release.json").read_text()); assert j["pct"] == 5
    run("g++", "-std=c++11", "-Wall", "-Wextra", "-Werror", "-fsanitize=address,undefined", "-I", ROOT / "firmware/src",
        ROOT / "tests/ota_test.cpp", "-o", t / "ota", "-lmbedcrypto")
    print(run(t / "ota", j["v"], j["size"], j["sha"], j["sig"], t / "a.pub", t / "b.pub"), end="")
