#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R23 verification: the WALK driver (firmware/cubiq/cubiq_walk.*) and Use Case 22
(the bookshop counter) as a scripted scenario. Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md

    python3 -I scripts/cubiq-r23-walk-driver.py [--no-regress] [--quick]

Parts:
  0. BUILD       cubiq_r23_test under gcc and clang (-std=c99 -Wall -Wextra -Wpedantic -Werror)
  1. EQUIV       1,000,000 random single-leg states: cubiq_walk_next on a +x leg == cubiq_stride_plan
                 exactly; on a rotated + translated leg: same act and stride, target within 200 mdeg
  2. COUNTER     sigma {1, 1.5, 2} deg x book {0, 1} x variant {R21, R22, R22+read-back, R23}, 20,000 walks
                 each, gcc == clang, invariants V1-V4 all 0; R23 stops every book walk (no timeout) and
                 thumps less than R21 in every cell; read-back cuts the estimate error after a changed stride
  3. APRON       free space ahead of the bend {97.5 .. 200} mm, R21 and R23, 20,000 each: 0 stuck at >= 185
  4. MUTATIONS   M23 read-back ignored, M24 blocked stop removed, M25 draft frame (>> 30): each caught
  5. SANITIZERS  gcc ASan + UBSan on equiv and a counter cell: identical output, clean
  6. UNCHANGED   every file that existed at R22 (firmware/cubiq, src/) is byte-identical to R22
  7. REGRESSION  scripts/cubiq-r22-walk-floor.py (which runs R21 -> R13 in worktrees)
Exits 0 only if everything passes. Deterministic.
"""
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R22_COMMIT = "1ffd554"
SRC = ["cubiq_json.c", "cubiq_contract.c", "cubiq_g12.c", "cubiq_fsm.c", "cubiq_yaw.c", "cubiq_loop.c",
       "cubiq_nav.c", "cubiq_stride.c", "cubiq_walk.c", "cubiq_r23_test.c"]
NEW = {"firmware/cubiq/cubiq_walk.c", "firmware/cubiq/cubiq_walk.h", "firmware/cubiq/cubiq_r23_test.c"}
QUICK = "--quick" in sys.argv
N = 2000 if QUICK else 20000
FAIL = []
VNAMES = ["R21", "R22", "R22+rb", "R23"]


def check(ok, what):
    if not ok:
        FAIL.append(what)
        print("   FAIL:", what)
    return ok


def build(cc, out, extra=()):
    opt = "-O1" if any("sanitize" in e for e in extra) else "-O2"
    werr = [] if any(e.startswith("-DCUBIQ_R23_MUT") for e in extra) else ["-Werror"]
    subprocess.run([cc, "-std=c99", opt, "-Wall", "-Wextra", "-Wpedantic", *werr, "-I", FW, *extra, "-o", out]
                   + [os.path.join(FW, s) for s in SRC] + ["-lm"], check=True)
    return out


def run(exe, *args, env=None):
    e = dict(os.environ)
    e.update(env or {})
    p = subprocess.run([exe, *map(str, args)], capture_output=True, text=True, env=e)
    return p.returncode, p.stdout


def js(out):
    return [json.loads(l) for l in out.splitlines() if l.startswith("{")]


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r23-")
    print("0. BUILD")
    gcc = build("gcc", os.path.join(tmp, "r23_gcc"))
    clang = build("clang", os.path.join(tmp, "r23_clang"))
    print("   gcc + clang, -Werror: OK")

    print("1. EQUIV")
    ne = 100000 if QUICK else 1000000
    rg, og = run(gcc, "equiv", ne, 1)
    rc, oc = run(clang, "equiv", ne, 1)
    e = js(og)[0]
    print("  ", og.strip())
    check(rg == 0 and og == oc, "equiv: gcc == clang and exit 0")
    check(e["identity_mismatch"] == 0 and e["rot_act_mismatch"] == 0 and e["rot_stride_mismatch"] == 0
          and e["rot_target_worst_mdeg"] <= 200, "equiv: R19/R20 planner unchanged under the walk frame")

    print("2. COUNTER (Use Case 22)")
    cells = [(s, b, v) for s in (1000, 1500, 2000) for b in (0, 1) for v in (0, 1, 2, 3)]

    def cell(arg):
        s, b, v = arg
        r1, o1 = run(gcc, "counter", N, 7, s, b, v)
        r2, o2 = run(clang, "counter", N, 7, s, b, v)
        return arg, r1, o1, r2, o2

    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        res = list(ex.map(cell, cells))
    grid = {}
    print("   sig  book variant  done  stuck(timeout/blocked)  thumps  pivots  floored  bend-short  flights"
          "  p98 arr  est err after change  p50 s  corridor")
    for (s, b, v), r1, o1, r2, o2 in res:
        d = js(o1)[0]
        grid[(s, b, v)] = d
        check(r1 == 0 and o1 == o2, f"counter {s}/{b}/{v}: gcc == clang, invariants V1-V4 = {d['inv']}")
        print(f"   {s/1000:.1f}  {b}    {VNAMES[v]:7s} {d['done']:6d}  {d['timeout']:6d}/{d['blocked']:<6d}"
              f"          {d['thumps_per_run']:6.3f}  {d['pivots_per_run']:6.3f}  {d['floored_per_run']:6.3f}"
              f"   {d['bend_shortened_per_run']:6.3f}   {d['flights_per_run']:6.2f}  {d['p98_arrival_mm']:6.2f}"
              f"   {d['est_err_after_change_mm']:6.2f} ({d['changed']})   {d['p50_secs']:5.1f}  {d['corridor']}")
    for s in (1000, 1500, 2000):
        for b in (0, 1):
            g0, g1, g2, g3 = (grid[(s, b, v)] for v in range(4))
            check(g3["timeout"] == 0, f"R23 never times out (sigma {s}, book {b})")
            check(g3["thumps_per_run"] < g0["thumps_per_run"], f"R23 thumps < R21 (sigma {s}, book {b})")
            check(g2["est_err_after_change_mm"] < g1["est_err_after_change_mm"],
                  f"read-back cuts the estimate error (sigma {s}, book {b})")
            if b:
                check(g3["blocked"] + g3["corridor"] == N and g0["timeout"] == N,
                      f"book: R21 all time out, R23 all stop (blocked or corridor) ({s})")
            check(g3["contact"] <= max(2, N // 5000), f"contacts R23 sigma {s} book {b}: {g3['contact']}")

    print("3. APRON (free space ahead of the bend)")
    aprons = [97.5, 110, 125, 140, 155, 170, 185, 200]

    def ap(arg):
        a, v = arg
        return arg, run(gcc, "counter", N, 11, 1500, 0, v, env={"R23_APRON_MM": str(a)})

    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        ar = list(ex.map(ap, [(a, v) for a in aprons for v in (0, 3)]))
    rows = {}
    for (a, v), (rc_, o) in ar:
        rows[(a, v)] = js(o)[0]
    print("   apron mm   R21 stuck  R21 thumps   R23 stuck  R23 thumps")
    for a in aprons:
        r0, r3 = rows[(a, 0)], rows[(a, 3)]
        print(f"   {a:6.1f}   {r0['timeout']:8d}   {r0['thumps_per_run']:8.3f}   {r3['blocked']:8d}   "
              f"{r3['thumps_per_run']:8.3f}")
    check(all(rows[(a, 3)]["blocked"] == 0 and rows[(a, 0)]["timeout"] == 0 for a in aprons if a >= 185),
          "apron >= 185 mm: no stuck walks")

    print("4. MUTATIONS")
    m23 = build("gcc", os.path.join(tmp, "m23"), ["-DCUBIQ_R23_MUT_NO_READBACK"])
    m24 = build("gcc", os.path.join(tmp, "m24"), ["-DCUBIQ_R23_MUT_NO_BLOCKED"])
    m25 = build("gcc", os.path.join(tmp, "m25"), ["-DCUBIQ_R23_MUT_FLOOR_SHIFT"])
    c23 = js(run(m23, "counter", 2000, 7, 1500, 0, 3)[1])[0]["inv"][3] > 0
    c24 = js(run(m24, "counter", 2000, 7, 1500, 1, 3)[1])[0]["timeout"] > 0
    c25 = js(run(m25, "equiv", 200000, 1)[1])[0]["identity_mismatch"] > 0
    print(f"   M23 read-back ignored: {'caught' if c23 else 'MISSED'}; M24 no blocked stop: "
          f"{'caught' if c24 else 'MISSED'}; M25 draft frame: {'caught' if c25 else 'MISSED'}")
    check(c23 and c24 and c25, "mutations 3/3")

    print("5. SANITIZERS")
    san = build("gcc", os.path.join(tmp, "san"), ["-fsanitize=address,undefined", "-fno-sanitize-recover=all"])
    a1 = run(san, "equiv", 100000, 1)
    b1 = run(gcc, "equiv", 100000, 1)
    a2 = run(san, "counter", 1000, 7, 1500, 1, 3)
    b2 = run(gcc, "counter", 1000, 7, 1500, 1, 3)
    check(a1 == b1 and a2 == b2, "ASan + UBSan: identical and clean")
    print("   ASan + UBSan: identical and clean" if a1 == b1 and a2 == b2 else "   ASan + UBSan: DIFFER")

    print("6. UNCHANGED SINCE R22")
    p = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R22_COMMIT, "--", "firmware/cubiq", "src"],
                       capture_output=True, text=True, check=True)
    u = subprocess.run(["git", "-C", ROOT, "ls-files", "--others", "--exclude-standard", "firmware/cubiq", "src"],
                       capture_output=True, text=True, check=True)
    changed = set(p.stdout.split()) | set(u.stdout.split())
    extra = sorted(changed - NEW)
    print("   changed since R22:", sorted(changed & NEW), "other:", extra or "none")
    check(not extra, "only the new R23 files differ from R22")

    if "--no-regress" not in sys.argv:
        print("7. REGRESSION (R22 script, and through it R21 -> R13)")
        r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "cubiq-r22-walk-floor.py")],
                           capture_output=True, text=True)
        tail = r.stdout.strip().splitlines()[-1:] or ["(no output)"]
        print("  ", tail[0])
        check(r.returncode == 0, "R22 regression chain")

    print("RESULT:", "PASS" if not FAIL else f"FAIL ({len(FAIL)})")
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
