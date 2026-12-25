#!/usr/bin/env python3
"""LOT-01 Rev A board: outline + placed footprints + nets (Session 10). Runs inside KiCad 8 (needs pcbnew).

Reads  pcb/lot-01-rev-a-outline.kicad_pcb (from the body CAD), pcb/placement.csv, pcb/lot-01-rev-a.net, lib/LOT01.pretty.
Writes pcb/lot-01-rev-a.kicad_pcb, the file that gets routed. Parts whose land pattern is not sourced yet are placed as
an outline without pads and marked "NO FOOTPRINT YET", so nobody can order this board by accident.

  gen_board.py           create the board. Refuses if the committed board already has tracks
  gen_board.py --check   the committed board must have the same parts, places, sides and pad nets. Tracks may differ
"""
import csv, os, pathlib, re, sys, uuid
import pcbnew as K

ROOT = pathlib.Path(__file__).resolve().parents[1]
PCB, STOCK = ROOT / "pcb", pathlib.Path("/usr/share/kicad/footprints")
OUTLINE, OUT = PCB / "lot-01-rev-a-outline.kicad_pcb", PCB / "lot-01-rev-a.kicad_pcb"
PLACE = {r["ref"]: r for r in csv.DictReader(open(PCB / "placement.csv"))}
mm = K.FromMM


def netlist():
    t = (PCB / "lot-01-rev-a.net").read_text()
    comps = {r: (v, f) for r, v, f in re.findall(r'\(comp \(ref "([^"]+)"\) \(value "([^"]*)"\) \(footprint "([^"]*)"\)\)', t)}
    nets = {n: re.findall(r'\(node \(ref "([^"]+)"\) \(pin "([^"]+)"\)\)', body) for n, body in re.findall(r'\(net \(code "\d+"\) \(name "([^"]+)"\) (.*)\)\n', t)}
    return comps, nets


def load(fpid):
    lib, name = fpid.split(":")
    d = PCB / "lib" / "LOT01.pretty" if lib == "LOT01" else STOCK / f"{lib}.pretty"
    return K.FootprintLoad(str(d), name) if (d / f"{name}.kicad_mod").exists() else None


def placeholder(board, ref):
    fp = K.FOOTPRINT(board)
    w, h = float(PLACE[ref]["w"]), float(PLACE[ref]["h"])
    for layer, width in ((K.F_CrtYd, 0.05), (K.F_Fab, 0.1)):
        s = K.PCB_SHAPE(fp, K.SHAPE_T_RECT)
        s.SetStart(K.VECTOR2I(mm(-w / 2), mm(-h / 2))); s.SetEnd(K.VECTOR2I(mm(w / 2), mm(h / 2)))
        s.SetLayer(layer); s.SetWidth(mm(width)); fp.Add(s)
    fp.SetLibDescription("NO FOOTPRINT YET: see pcb/lib/footprint-status.md")
    fp.SetExcludedFromPosFiles(True)
    return fp


def build():
    board = K.LoadBoard(str(OUTLINE))
    comps, nets = netlist()
    codes, err, todo = {}, [], []
    for n in nets:
        item = K.NETINFO_ITEM(board, n); board.Add(item); codes[n] = item
    net = {(r, p): n for n, nodes in nets.items() for r, p in nodes}
    for ref, (value, fpid) in comps.items():
        fp = load(fpid)
        if fp is None:
            fp = placeholder(board, ref); todo.append(ref)
        fp.SetFPID(K.LIB_ID(*fpid.split(":")))
        fp.SetReference(ref); fp.SetValue(value)
        fp.SetPath(K.KIID_PATH(f"/{uuid.uuid5(uuid.NAMESPACE_URL, 'lot-01/sch/' + ref)}"))     # same id as in gen_schematic.py
        for t in (fp.Reference(), fp.Value()): t.SetTextSize(K.VECTOR2I(mm(0.5), mm(0.5))); t.SetTextThickness(mm(0.08))
        fp.Reference().SetLayer(K.F_Fab); fp.Reference().SetPosition(fp.GetPosition()); fp.Value().SetVisible(False)
        w = PLACE[ref]
        pos = K.VECTOR2I(mm(100 + float(w["x"])), mm(100 - float(w["y"])))
        board.Add(fp); fp.SetPosition(pos)
        if w["side"] == "B": fp.Flip(pos, True)
        fp.SetOrientationDegrees(float(w["rot"]))
        pads = {p.GetNumber() for p in fp.Pads() if p.GetNumber()}
        for p in fp.Pads():
            n = net.get((ref, p.GetNumber()))
            if n and len(set(nets[n])) > 1: p.SetNet(codes[n])
        lost = {p for r, p in net if r == ref} - pads
        if pads and lost: err.append(f"{ref}: netlist pins {sorted(lost)} have no pad")
    return board, err, todo


def signature(b):
    r = lambda v: round(K.ToMM(v), 3)
    return {f.GetReference(): (f.GetFPID().GetUniStringLibId(), f.GetValue(), r(f.GetPosition().x), r(f.GetPosition().y), round(f.GetOrientationDegrees()) % 360, f.IsFlipped(),
            tuple(sorted((p.GetNumber(), p.GetNetname(), r(p.GetPosition().x), r(p.GetPosition().y), r(p.GetSize().x), r(p.GetSize().y)) for p in f.Pads()))) for f in b.GetFootprints()}


def edges(b):
    return sorted(tuple(round(K.ToMM(v), 3) for v in (d.GetStart().x, d.GetStart().y, d.GetEnd().x, d.GetEnd().y))
                  for d in b.GetDrawings() if d.GetLayer() == K.Edge_Cuts)


if __name__ == "__main__":
    board, err, todo = build()
    if "--check" in sys.argv:
        old = K.LoadBoard(str(OUT)); a, b = signature(old), signature(board)
        err += [f"{r}: differs from placement or netlist" for r in sorted(set(a) | set(b)) if a.get(r) != b.get(r)]
        if edges(old) != edges(board): err.append("outline differs from the body CAD")
    elif OUT.exists() and len(K.LoadBoard(str(OUT)).GetTracks()):
        err.append(f"{OUT.name} already has tracks: not overwritten")
    elif not err:
        K.SaveBoard(str(OUT), board, True)
    pads = sum(len(f.Pads()) for f in board.GetFootprints())
    for e in err: print("ERROR", e)
    print(f"{OUT.name}: {len(board.GetFootprints())} parts, {pads} pads, {len(todo)} without a footprint ({', '.join(sorted(todo))}), {len(err)} errors")
    sys.stdout.flush(); os._exit(1 if err else 0)          # pcbnew can crash while Python shuts down
