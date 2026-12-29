#!/usr/bin/env python3
"""Make a signed LOT-01 firmware release (FW-06). Needs only Python and the openssl command. Doc 05 §8.

  keygen --out ~/lot01-release-key.pem      once, on your own computer. Prints the public key for firmware/src/ota_key.h
  sign   --bin firmware.bin --version 0.1.7 --key ~/lot01-release-key.pem [--pct 5]
                                            writes hardware/lot-01/release/{release.json,firmware.bin}
  pct    100                                change how many devices are offered the current release
  verify --pub key.pub.pem                  check the current release

The private key signs what 100 devices will run. Keep it off the server and out of this repository."""
import argparse, hashlib, json, os, pathlib, re, shutil, subprocess, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
SLOT = 0x300000   # app slot, partitions_lot01.csv


def ssl(*a, data=None):
    r = subprocess.run(["openssl", *a], input=data, capture_output=True)
    if r.returncode: sys.exit("openssl: " + r.stderr.decode(errors="replace").strip())
    return r.stdout


def message(v, size, sha):                    # must match ota::message() in firmware/src/ota.h
    return f"LOT-01 firmware\n{v}\n{size}\n{sha}\n".encode()


def keygen(a):
    out = pathlib.Path(a.out).expanduser().resolve()
    if REPO == out or REPO in out.parents: sys.exit("Refused: keep the private key outside this repository.")
    if out.exists(): sys.exit(f"Refused: {out} exists. A new key would cut off every device that trusts the old one.")
    pem = ssl("genpkey", "-algorithm", "EC", "-pkeyopt", "ec_paramgen_curve:P-256")
    with os.fdopen(os.open(out, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f: f.write(pem)
    pub = ssl("pkey", "-in", str(out), "-pubout").decode().strip().splitlines()
    print(f"Private key: {out} (back it up offline)\n\nPaste into firmware/src/ota_key.h:\n\nstatic const char OTA_PUBKEY[] =")
    print("\n".join(f'  "{l}\\n"' for l in pub) + ";")


def sign(a):
    b = pathlib.Path(a.bin).read_bytes()
    if not re.fullmatch(r"\d{1,3}\.\d{1,3}\.\d{1,3}", a.version): sys.exit("Version must be x.y.z")
    if b[:1] != b"\xe9": sys.exit("Not an ESP32 app image (first byte is not 0xE9)")
    if len(b) > SLOT: sys.exit(f"{len(b)} B does not fit the {SLOT} B app slot")
    # A wrong label would make every device install the same image again and again.
    if b"LOT-01/" + a.version.encode() + b"\0" not in b: sys.exit(f"This image does not call itself {a.version} (LOT_FW_VERSION)")
    sha = hashlib.sha256(b).hexdigest()
    with tempfile.NamedTemporaryFile() as m:
        m.write(message(a.version, len(b), sha)); m.flush()
        sig = ssl("dgst", "-sha256", "-sign", a.key, m.name).hex()
    d = pathlib.Path(a.dir); d.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(a.bin, d / "firmware.bin")
    (d / "release.json").write_text(json.dumps(dict(v=a.version, size=len(b), sha=sha, sig=sig, pct=a.pct), indent=1) + "\n")
    print(f"Release {a.version}, {len(b):,} B, offered to {a.pct} % of devices → {d}")


def pct(a):
    f = pathlib.Path(a.dir) / "release.json"; j = json.loads(f.read_text())
    j["pct"] = max(0, min(100, a.value)); f.write_text(json.dumps(j, indent=1) + "\n"); print(f"{j['v']}: {j['pct']} %")


def verify(a):
    d = pathlib.Path(a.dir); j = json.loads((d / "release.json").read_text()); b = (d / "firmware.bin").read_bytes()
    if j["size"] != len(b) or j["sha"] != hashlib.sha256(b).hexdigest(): sys.exit("release.json does not match firmware.bin")
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t); (t / "m").write_bytes(message(j["v"], j["size"], j["sha"])); (t / "s").write_bytes(bytes.fromhex(j["sig"]))
        ssl("dgst", "-sha256", "-verify", a.pub, "-signature", str(t / "s"), str(t / "m"))
    print(f"OK {j['v']}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--dir", default=str(ROOT / "release")); s = p.add_subparsers(dest="cmd", required=True)
    x = s.add_parser("keygen"); x.add_argument("--out", required=True); x.set_defaults(f=keygen)
    x = s.add_parser("sign"); x.add_argument("--bin", required=True); x.add_argument("--version", required=True); x.add_argument("--key", required=True)
    x.add_argument("--pct", type=int, default=5, choices=range(0, 101), metavar="0-100"); x.set_defaults(f=sign)
    x = s.add_parser("pct"); x.add_argument("value", type=int); x.set_defaults(f=pct)
    x = s.add_parser("verify"); x.add_argument("--pub", required=True); x.set_defaults(f=verify)
    a = p.parse_args(); a.f(a)
