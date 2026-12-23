#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R30 verification: the pad as a reference for the error that lasts (R29 F236).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R30.md

    python3 -I scripts/cubiq-r30-pad-reference.py [--quick] [--json OUT]

Parts:
  0. SAME         R30 firmware with pad_fixes = 0 against the R29 tree: identical R23 harness counters; the scratch
                  harness (R29's, plus the pad, the error field and the end point) equals both. gcc and clang.
  1. PROPERTIES   cubiq_r30_test under gcc, clang, ASan + UBSan; mutants M28, M29 caught.
  2. WALKS        R24-R29 counter, fixed aim, apron 185, 4 strides x 3 heading sigmas, 4 fixes before every flight.
                    random   sigma of one fix, fresh each time        lasting  sigma of the error that repeats
                    length   how far apart two places can be and still share that error (Gaussian correlation,
                             exp(-d^2 / 2 L^2)); inf = the same everywhere on the table (R29's case)
                    pad      fixes averaged on the pad (0 = no pad reference)
                    place    sigma between where the pad is and where the map says it is, per axis
  3. FRAGILE END  walks that stop at walk-apron.ts fragileEndMm(): where they really stop, and what they face.
Early stop: a row whose first 10,000 walks per cell already break the R24 rule with >= 20 events is not extended.
Exits 0 only if every check passes. Deterministic.
"""
import importlib.util
import json
import math
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FW = os.path.join(ROOT, "firmware", "cubiq")
R29_COMMIT = "8080bd7"
QUICK = "--quick" in sys.argv
N0 = 5000 if QUICK else 10000
N = N0 if QUICK else 100000

_spec = importlib.util.spec_from_file_location("r29", os.path.join(HERE, "cubiq-r29-rest-fixes.py"))
r29 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r29)
CELLS, FAIL, check, build, stuck, jlines = r29.CELLS, r29.FAIL, r29.check, r29.build, r29.stuck, r29.jlines
INF = math.inf

FIELD = r"""
/* R30 scratch: a smooth random error field over the table, Gaussian correlation exp(-d^2 / 2 L^2), 24 cosines. */
#define FM 24
static double field_l, place_mm, fw[2][FM][3];
static long far10, facing; static double maxlat;
static void field_draw(void) {
    for (int a = 0; a < 2; a++) for (int m = 0; m < FM; m++) {
        fw[a][m][0] = gauss() / field_l; fw[a][m][1] = gauss() / field_l; fw[a][m][2] = 2 * M_PI * ru();
    }
}
static double field_at(int a, double x, double y) {
    double s = 0;
    for (int m = 0; m < FM; m++) s += cos(fw[a][m][0] * x + fw[a][m][1] * y + fw[a][m][2]);
    return sig_bias_mm * sqrt(2.0 / FM) * s;
}
"""


def instrument(dst):
    r29.instrument(dst)
    p = os.path.join(dst, "cubiq_r23_test.c")
    t = open(p).read()
    fix = t[t.index("xf = (int32_t)llround("):]
    fix = fix[:fix.index("\n")]
    edits = [
        ("static cubiq_walk_cfg counter_cfg(int variant) {\n",
         "static int end_set;\nstatic double end_x, end_y;\nstatic cubiq_walk_cfg counter_cfg(int variant) {\n"),
        ("static double sig_bias_mm;\n", "static double sig_bias_mm;\n" + FIELD),
        ("        if (sig_bias_mm > 0) { bx_", "        if (field_l > 0) field_draw();\n        else if (sig_bias_mm > 0) { bx_"),
        ("        cubiq_walk_init(&w);\n        cubiq_walk_act end",
         "        cubiq_walk_init(&w);\n"
         "        if (place_mm > 0) { x += gauss() * place_mm; y += gauss() * place_mm; }\n"
         "        if (c.pad_fixes) {\n            int32_t xf, yf;\n"
         "            if (field_l > 0) { bx_ = field_at(0, x, y); by_ = field_at(1, x, y); }\n"
         "            do {\n                " + fix + "\n            } while (cubiq_walk_pad_look(&w, &c, xf, yf));\n        }\n"
         "        cubiq_walk_act end"),
        ("            secs_run += LOOK_S;\n",
         "            secs_run += LOOK_S;\n            if (field_l > 0) { bx_ = field_at(0, x, y); by_ = field_at(1, x, y); }\n"),
        ("            while (cubiq_walk_look(&w, &c, xf, yf)) {",
         "            if (!c.pad_fixes || flights) while (cubiq_walk_look(&w, &c, xf, yf)) {"),
        ("            double e = hypot(x - 900, y - 282.5);",
         "            double e = hypot(x - (end_set ? end_x : 900), y - (end_set ? end_y : 282.5));\n"
         "            double lat = ((x - 600) * 47.5 + (y - 330) * 300) / hypot(300, 47.5);\n"
         "            if (fabs(lat) > maxlat) maxlat = fabs(lat);\n            far10 += fabs(lat) > 10;\n"
         "            facing += free_ahead(x, y, h) < 85 + c.stride[1].stride_um / 1000;"),
        ("    if (!trace)\n        printf(\"{\\\"name\\\":\\\"counter",
         "    if (!trace) printf(\"{\\\"name\\\":\\\"r30\\\",\\\"far10\\\":%ld,\\\"facing\\\":%ld,\\\"maxlat\\\":%.2f}\\n\", far10, facing, maxlat);\n"
         "    if (!trace)\n        printf(\"{\\\"name\\\":\\\"counter"),
        ('    if (getenv("R29_START")) c.rest_start',
         '    if (getenv("R30_PAD")) c.pad_fixes = (uint8_t)atoi(getenv("R30_PAD"));\n'
         '    if (end_set) { c.wp[1].x_um = (int32_t)llround(end_x * 1000); c.wp[1].y_um = (int32_t)llround(end_y * 1000); }\n'
         '    if (getenv("R29_START")) c.rest_start'),
        ('    stuck_dump = getenv("R27_STUCK") != NULL;\n',
         '    stuck_dump = getenv("R27_STUCK") != NULL;\n'
         '    if (getenv("R30_LEN_MM")) field_l = atof(getenv("R30_LEN_MM"));\n'
         '    if (getenv("R30_PLACE_MM")) place_mm = atof(getenv("R30_PLACE_MM"));\n'
         '    if (getenv("R30_END")) end_set = sscanf(getenv("R30_END"), "%lf,%lf", &end_x, &end_y) == 2;\n'),
    ]
    for a, b in edits:
        check(t.count(a) == 1, "instrument edit applies once (%d): %s" % (t.count(a), a.strip()[:60]))
        t = t.replace(a, b, 1)
    open(p, "w").write(t)
    return dst


def run(exe, stride, sigma, gap, rnd=5.0, last=0.0, L=INF, pad=0, place=0.0, end=None, look=4, n=N0, full=False):
    env = dict(os.environ, **r29.r27.reader_env(gap, 185)[0], R25_LEG2_UM=str(stride), R25_REF_UM="40000", R27_TOF_MM=repr(rnd),
               R29_START=str(look), R29_LOOK=str(look), R29_BIAS_MM=repr(last), R30_PAD=str(pad), R30_PLACE_MM=repr(place))
    if L != INF:
        env["R30_LEN_MM"] = repr(float(L))
    if end:
        env["R30_END"] = "%.4f,%.4f" % end
    p = subprocess.run([exe, "counter", str(n), "24", str(sigma), "0", "3"], capture_output=True, text=True, env=env)
    ls = [json.loads(l) for l in p.stdout.splitlines()]
    r = ls[-1]
    if full:
        r.update({k: v for k, v in ls[-2].items() if k != "name"})
    return r


def fragile_ends(gap, lat, along):
    """fragileEndMm() along leg 2 for each stride, as (s, (x, y))."""
    _, x0, y0 = r29.r27.reader_env(gap, 185)
    js = ("const {fragileEndMm}=await import(%s);console.log(JSON.stringify([10,15,20,30].map(s=>fragileEndMm({x:600,y:330},"
          "{x:900,y:282.5},{x0:%r,y0:%r,x1:%r,y1:%r},s,{latMm:%r,alongMm:%r}))))" %
          (json.dumps("file://" + os.path.join(ROOT, "src/shared/cubiq/walk-apron.ts")), x0, y0, x0 + 70, y0 + 60, lat, along))
    p = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", js], capture_output=True, text=True)
    check(p.returncode == 0, "fragileEndMm query: " + p.stderr[-200:])
    q = math.hypot(300, 47.5)
    return {st * 1000: (s, (600 + 300 * s / q, 330 - 47.5 * s / q)) for st, s in zip((10, 15, 20, 30), json.loads(p.stdout))}


def main():
    tmp = tempfile.mkdtemp(prefix="cubiq-r30-")
    j = lambda *a: os.path.join(tmp, *a)
    pool = ThreadPoolExecutor(r29.CPU)
    print("0. SAME")
    d = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", R29_COMMIT, "--", "firmware/cubiq"], capture_output=True, text=True).stdout.split()
    check(all(os.path.basename(x) in ("cubiq_walk.c", "cubiq_walk.h", "cubiq_r30_test.c") for x in d), "only cubiq_walk.* changed: %s" % d)
    os.makedirs(j("old"))
    tar = subprocess.run(["git", "-C", ROOT, "archive", R29_COMMIT, "firmware/cubiq"], capture_output=True, check=True).stdout
    subprocess.run(["tar", "-x", "-C", j("old")], input=tar, check=True)
    ins = instrument(j("ins"))
    T = "cubiq_r30_test.c"
    H = "cubiq_r23_test.c"
    spec = [("gcc", j("old", "firmware", "cubiq"), j("e_old"), H), ("gcc", FW, j("e_new"), H), ("gcc", ins, j("fast"), H, ("-O3", "-flto")),
            ("clang", ins, j("fast_c"), H), ("gcc", FW, j("t0"), T), ("clang", FW, j("t1"), T),
            ("gcc", FW, j("t2"), T, ("-fsanitize=address,undefined", "-fno-sanitize-recover=all")),
            ("gcc", FW, j("t3"), T, ("-DCUBIQ_R30_MUT_NO_OFFSET",)), ("gcc", FW, j("t4"), T, ("-DCUBIQ_R30_MUT_NO_LIMIT",))]
    ex = list(pool.map(lambda a: build(*a), spec))
    same = [(30000, 1000, 21), (10000, 2000, 17), (20000, 1500, 11.5), (15000, 2000, 25)]
    res = list(pool.map(lambda a: run(a[0], *a[1], look=0, n=2000), [(e, c) for c in same for e in ex[:4]]))
    ok = all(res[4 * i] == res[4 * i + k] for i in range(4) for k in (1, 2, 3))
    check(ok, "R29 tree == R30 off == scratch harness")
    ok2 = run(ex[2], 20000, 1500, 21, 4.95, 4.95, 500, 16, 1.1, n=2000) == run(ex[3], 20000, 1500, 21, 4.95, 4.95, 500, 16, 1.1, n=2000)
    print("   R29 tree == R30 off == scratch harness (gcc, clang), 4 cells x 2000: %s; field + pad, gcc == clang: %s" % (ok, ok2))
    check(ok2, "field + pad gcc == clang")

    print("1. PROPERTIES")
    for nm, (rc, l, err) in zip(("gcc", "clang", "gcc ASan+UBSan", "M28 no offset", "M29 no limit"),
                                pool.map(lambda e: jlines([e, "200000", "30"]), ex[4:])):
        mut = nm.startswith("M2")
        print("   %-15s %s %s" % (nm, l[0] if l else err[:200], "caught" if mut and rc else ""))
        check(bool(l) and (rc != 0) == mut, "properties %s" % nm)

    fast = ex[2]
    s = 7.0 * math.sqrt(0.5)  # 4.95: R29's "bias.5 7" pair, 7 mm total, half the variance lasting
    rows = [  # random, lasting, length, pad, place, gap, end (None = the full walk)
        (s, s, INF, 0, 0, 25, None), (s, s, INF, 16, 1.1, 17, None), (s, s, INF, 16, 1.1, 21, None),
        (s, 7.0, INF, 16, 1.1, 21, None), (10.0, 0.0, INF, 16, 1.1, 21, None), (10.0, s, INF, 16, 1.1, 21, None),
        (10.0, s, INF, 16, 1.1, 25, None), (s, s, INF, 16, 3.0, 21, None), (s, s, INF, 16, 3.0, 25, None)]
    rows += [(s, s, L, p, pl, g, None) for L in (1000, 500, 250) for p, pl in ((0, 0), (16, 1.1)) for g in (21, 25)]
    rows += [(s, s, 250, 16, 1.1, 29, None), (s, s, 250, 0, 0, 29, None)]
    # fragile end: (sideways allowance, pull-back along the leg = 3 x lasting)
    rows += [(s, b, INF, 0, 0, 21, (10, 0)) for b in (0.0, s, 7.0)] + [(s, 7.0, INF, 0, 0, 21, (20, 0)), (s, s, INF, 0, 0, 21, (10, 15)),
             (s, 7.0, INF, 0, 0, 21, (10, 21)), (s, s, INF, 16, 1.1, 21, (10, 0))]
    ends = {e: fragile_ends(21, *e) for e in ((10, 0), (20, 0), (10, 15), (10, 21))}
    one = lambda k, n: run(fast, k[1][0], k[1][1], k[0][5], *k[0][:5], end=ends[k[0][6]][k[1][0]][1] if k[0][6] else None, n=n, full=True)
    jobs = sorted(((r, c) for r in rows for c in CELLS), key=lambda k: k[1][0])
    print("2-3. WALKS (%d rows x 12 cells)" % len(rows))
    sys.stdout.flush()
    R = dict(zip(jobs, pool.map(lambda k: one(k, N0), jobs)))
    used = dict.fromkeys(rows, N0)
    if N > N0:
        for r in rows:
            rr = [R[(r, c)] for c in CELLS]
            if not (any(x["contact"] or stuck(x) > 2 for x in rr) and sum(stuck(x) + x["contact"] for x in rr) >= 20):
                used[r] = N
        todo = [k for k in jobs if used[k[0]] == N]
        R.update(zip(todo, pool.map(lambda k: one(k, N), todo)))
    out = []
    print("   random lasting length pad place gap   end |   walks |  stuck worst contact refused never | p98 mm | far10 facing maxlat | rule")
    for r in rows:
        rr = [R[(r, c)] for c in CELLS]
        for c, x in zip(CELLS, rr):
            check(x["inv"] == [0, 0, 0, 0] and x["fell"] == 0, "invariants / falls %s %s" % (r, c))
        e = dict(row=[None if v == INF else v for v in r], walks=12 * used[r], stuck=sum(map(stuck, rr)), worst=max(map(stuck, rr)),
                 contact=sum(x["contact"] for x in rr), refused=sum(x["other"] for x in rr), corridor=sum(x["corridor"] for x in rr),
                 p98=max(x["p98_arrival_mm"] for x in rr), far10=sum(x["far10"] for x in rr), facing=sum(x["facing"] for x in rr),
                 maxlat=max(x["maxlat"] for x in rr))
        e["pass"] = e["contact"] == 0 and e["worst"] <= (2 if used[r] == 100000 else 0)
        out.append(e)
        print("   %5.2f %6.2f %6s %3d %5.1f %4d %5s | %7d | %5d %5d %6d %7d %6d | %6.2f | %6d %6d %6.2f | %s" %
              (*r[:2], "inf" if r[2] == INF else int(r[2]), *r[3:6], "%d+%d" % r[6] if r[6] else "-", e["walks"], e["stuck"], e["worst"], e["contact"], e["refused"],
               e["corridor"], e["p98"], e["far10"], e["facing"], e["maxlat"], "pass" if e["pass"] else "FAILS"))
    print("   fragileEndMm at gap 21, strides 10/15/20/30, by (sideways, pull-back): %s" %
          {k: [round(v[st][0]) for st in (10000, 15000, 20000, 30000)] for k, v in ends.items()})
    if not QUICK:
        check((out[0]["stuck"], out[0]["contact"]) == (22, 12), "R29 row 4.9 / 25 mm reproduced (22 stuck, 12 contacts)")
    if "--json" in sys.argv:
        json.dump(out, open(sys.argv[sys.argv.index("--json") + 1], "w"))
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d)" % len(FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
