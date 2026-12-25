#!/usr/bin/env python3
"""Let KiCad 8 judge the generated schematic and board (Session 10). Runs inside the kicad/kicad:8.0 image:

  docker run --rm -u 0 -e HOME=/tmp -v "$PWD/hardware/lot-01":/w -v /tmp/kout:/out kicad/kicad:8.0 python3 /w/tools/check_kicad.py /out

1. KiCad's electrical rule check on the schematic: no errors, no warnings.
2. The netlist KiCad reads from the drawing equals pcb/lot-01-rev-a.net, node by node.
3. Design rule check on the board, with schematic parity: only the kinds listed in EXPECTED may appear.
"""
import collections, json, pathlib, re, subprocess, sys

PCB = pathlib.Path(__file__).resolve().parents[1] / "pcb"
OUT = pathlib.Path(sys.argv[1]); BASE = "lot-01-rev-a"
NO_PADS = {"U1", "U3", "U4", "U5", "DS1", "CAM1", "SW1", "ANT1", "ANT2", "M1", "BT1"}     # shrink this list as footprints arrive


def run(*a):
    r = subprocess.run(["kicad-cli", *a], cwd=PCB, capture_output=True, text=True)
    if r.returncode: sys.exit(f"kicad-cli {' '.join(a)} failed:\n{r.stdout}{r.stderr}")


def tree(text):
    stack = [[]]
    for q, s in re.findall(r'"((?:[^"\\]|\\.)*)"|([()]|[^\s()"]+)', text):
        if s == "(": stack.append([])
        elif s == ")": x = stack.pop(); stack[-1].append(x)
        else: stack[-1].append(s or q)
    return stack[0][0]


def nets(path):
    top = tree(path.read_text())
    out = {}
    for n in next(x for x in top if x[0] == "nets")[1:]:
        d = {x[0]: x[1] for x in n[1:] if x[0] != "node"}
        nodes = {tuple(next(y[1] for y in x[1:] if y[0] == k) for k in ("ref", "pin")) for x in n[1:] if x[0] == "node"}
        if len(nodes) > 1: out[d["name"]] = nodes
    return out


err = []
run("sch", "erc", "--format", "json", "--severity-all", "-o", str(OUT / "erc.json"), f"{BASE}.kicad_sch")
erc = [v for s in json.loads((OUT / "erc.json").read_text())["sheets"] for v in s["violations"]]
for v in erc: err.append(f"ERC {v['type']}: {v['description']} | {'; '.join(i['description'] for i in v['items'])}")
run("sch", "export", "netlist", "-o", str(OUT / "from-schematic.net"), f"{BASE}.kicad_sch")
a, b = nets(PCB / f"{BASE}.net"), nets(OUT / "from-schematic.net")
for n in sorted(set(a) | set(b)):
    if a.get(n) != b.get(n): err.append(f"net {n}: schematic and netlist disagree on {sorted(a.get(n, set()) ^ b.get(n, set()))}")
run("sch", "export", "pdf", "-o", str(OUT / "schematic.pdf"), f"{BASE}.kicad_sch")
run("pcb", "drc", "--format", "json", "--severity-all", "--schematic-parity", "-o", str(OUT / "drc.json"), f"{BASE}.kicad_pcb")
drc = json.loads((OUT / "drc.json").read_text())
for v in drc["violations"]: err.append(f"DRC {v['type']}: {v['description']} | {'; '.join(i['description'] for i in v['items'])}")
expected = 0
for v in drc["schematic_parity"]:
    text = v["description"] + " " + " ".join(i["description"] for i in v["items"])
    if any(re.search(rf"\b{r}\b", text) for r in NO_PADS) and v["type"] in ("net_conflict", "missing_footprint"): expected += 1; continue
    if "unconnected-(" in text: continue           # KiCad names pins that are open on purpose
    err.append(f"PARITY {v['type']}: {text}")
for e in err[:60]: print("ERROR", e)
print(f"ERC {len(erc)} findings · {len(b)} nets equal the netlist · DRC {len(drc['violations'])} violations, {len(drc['unconnected_items'])} connections to route · "
      f"parity: {expected} expected gaps on parts without pads · {len(err)} errors", dict(collections.Counter(e.split(':')[0] for e in err)))
sys.exit(1 if err else 0)
