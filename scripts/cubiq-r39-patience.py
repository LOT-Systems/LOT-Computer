#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R39: patience. A LEAP on a restless table waits with its spring relaxed (cubiq_loop_set_patience), and
a spring that was wound when the cube fell is relaxed after 60 s (hold_relax_us). Both off by default.
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R39.md

    python3 -I scripts/cubiq-r39-patience.py [part ...]     parts: fw mut old table window power (default: all)
    Parts do not depend on each other and may run side by side.

  fw      scenarios, random signals on random tables, random falls; gcc, clang, sanitizers
  mut     faults planted on purpose must be found
  old     switched off: R38's driver, and through R38's script every earlier one, prints what it printed before
  table   three rules on the same moments: R38 (wind and wait 10 s), a NUDGE at once, patience
  window  how long without a still moment is "restless"?
  power   what it costs to keep the motion sensor on (arithmetic on R04's budget)
Needs numpy (through R37's script), gcc, clang. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import os
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("r38", os.path.join(HERE, "cubiq-r38-still.py"))
r38 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(r38)
check, cc, run, FAIL, FW, ROOT = r38.check, r38.cc, r38.run, r38.FAIL, r38.FW, r38.ROOT
LOOP = r38.LOOP[:-1] + ["cubiq_r39_test.c"]
R38 = "ae47eeea5"
NSCEN = 20
X, H = 3000000, 60000000


def part_fw(tmp):
    print("FW. SCENARIOS AND RANDOM RUNS")
    builds = (("gcc", "gcc", ("-O2",), 800, 1500), ("clang", "clang", ("-O2",), 800, 1500),
              ("ASan + UBSan", "gcc", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"), 120, 300))
    with ThreadPoolExecutor(3) as ex:
        exes = list(ex.map(lambda b: cc(os.path.join(tmp, "fw" + str(len(b[2])) + b[1]), LOOP, cmp=b[1], extra=b[2]), builds))
    jobs = [(i, a) for i, b in enumerate(builds) for a in (("loop",), ("fuzz", 11 + i, b[3]), ("fuzz", 21 + i, b[3]), ("hold", 5 + i, b[4]))]
    with ThreadPoolExecutor(4) as ex:
        for (i, a), r in zip(jobs, ex.map(lambda j: run(exes[j[0]], *j[1]), jobs)):
            check(r.returncode == 0, "%s %s\n%s%s" % (builds[i][0], a, r.stdout[-800:], r.stderr[-500:]))
            if a[0] == "loop":
                n = r.stdout.count("ok   ")
                check(n == NSCEN, "number of scenarios: %d" % n)
                print("   %-13s scenarios %d/%d" % (builds[i][0], n, NSCEN))
            else:
                print("   %-13s %s: %s" % (builds[i][0], a[0], r.stdout.strip()))


def part_mut(tmp):
    print("MUT. PLANTED FAULTS")
    A, H_, F, L, T = "cubiq_air.c", "cubiq_air.h", "cubiq_fsm.c", "cubiq_loop.c", "cubiq_loop.h"
    muts = (("sensor just on counts as restless", H_, "now - q->seen_us >= us", "us >= 0"),
            ("still moments not remembered", A, "if (!q->started || q->ok) q->seen_us", "if (!q->started) q->seen_us"),
            ("silent sensor: waits for good", H_, "now - q->seen_us >= us && now - q->last_us <= q->cfg.stale_us", "now - q->seen_us >= us"),
            ("does not notice the calm", L, "    if (L->calm_wanted && !cubiq_still_restless(&L->still, mono, 0)) L->dirty = 1;", "    if (0) L->dirty = 1;"),
            ("no end to the patience", L, "                    wake_at(L, until);\n", ""),
            ("patience starts anew each time", L, "if (!s->restless) { s->restless = 1;", "{ s->restless = 1;"),
            ("waits past the expiry", L, "                if (last < until) until = last;\n", "                (void)last;\n"),
            ("winds after the patience", L, "                d.gesture = G_NUDGE;\n", ""),
            ("others wait too", L, "                    L->calm_wanted = 1;\n", "                    L->calm_wanted = 1;\n                    L->pass_started = 1;\n"),
            ("spring: no time limit", F, "f->t - f->calm_t >= f->hold_relax_us", "0"),
            ("spring: a hand does not count", F, "(in->fall || in->lifted)) f->calm_t", "(in->fall)) f->calm_t"),
            ("spring: a fall does not count", F, "(in->fall || in->lifted)) f->calm_t", "(in->lifted)) f->calm_t"))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}

    def one(job):
        i, (nm, file, a, b) = job
        d = os.path.join(tmp, "mut%d" % i)
        os.mkdir(d)
        for k, v in src.items():
            open(os.path.join(d, k), "w").write(v.replace(a, b) if k == file else v)
        if src[file].count(a) != 1:
            return nm, "text not found"
        try:
            e = cc(os.path.join(d, "t"), LOOP, inc=d, extra=("-O2",))
        except RuntimeError as x:
            return nm, "does not build: " + str(x)
        return nm, [k for k, c in (("scenarios", ("loop",)), ("random", ("fuzz", 1, 150)), ("falls", ("hold", 1, 300))) if run(e, *c).returncode != 0]
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(one, enumerate(muts)))
    for nm, by in got:
        check(isinstance(by, list) and by, "found: %s (%s)" % (nm, by))
        print("   %-36s %s" % (nm, ", ".join(by) if isinstance(by, list) else by))
    print("   found: %d/%d" % (sum(isinstance(b, list) and len(b) > 0 for _, b in got), len(muts)))


def part_old(tmp):
    r38.part_old(tmp)
    d = os.path.join(tmp, "oldR38")
    os.mkdir(d)
    for f in run("git", "-C", ROOT, "ls-tree", "--name-only", R38 + ":firmware/cubiq").stdout.split():
        open(os.path.join(d, f), "w").write(run("git", "-C", ROOT, "show", R38 + ":firmware/cubiq/" + f).stdout)
    a, b = cc(os.path.join(tmp, "o38"), r38.LOOP, inc=d), cc(os.path.join(tmp, "n38"), r38.LOOP)
    st = "\n".join(r38.streams(150)[0]) + "\n"
    jobs = [(("loop",), None), (("fuzz", 5, 3000), None), (("still",), st), (("rock", "feet", 1000, 0.1, 8, 3000, 7), None),
            (("busy", "tap", 50, 5, 100, 3), None), (("wait", 150), None)]
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda j: (run(a, *j[0], stdin=j[1]), run(b, *j[0], stdin=j[1])), jobs))
    n = sum(check(x.stdout == y.stdout and len(x.stdout) > 0 and x.returncode == y.returncode == 0, "R38's driver %s prints the same" % (j[0],)) for j, (x, y) in zip(jobs, res))
    print("   identical to R38: %d/%d runs of R38's own driver" % (n, len(jobs)))


TABLES = (("nothing", "hum", 0, 50, 1, 0), ("a beat, 40 a minute, 300 mg", "beat", 300, 40, 1, 0), ("a beat, 90 a minute, 300 mg", "beat", 300, 90, 1, 0),
          ("typing 100 mg, 20 s on, 5 off", "tap", 100, 5, 20, 5), ("typing 200 mg, 60 s on, 15 off", "tap", 200, 5, 60, 15),
          ("a machine, 12 s on, 4 off", "hum", 50, 20, 12, 4), ("a machine, 40 s on, 10 off", "hum", 50, 20, 40, 10), ("a machine that never stops", "hum", 50, 20, 1, 0))


def tables(tmp, jobs):
    e = cc(os.path.join(tmp, "t"), LOOP, extra=("-O2",))
    with ThreadPoolExecutor(4) as ex:
        out = []
        for j, r in zip(jobs, ex.map(lambda j: run(e, "table", *j), jobs)):
            check(r.returncode == 0, "table %s" % (j,))
            out.append([int(x) for x in r.stdout.split()])
        return out


def part_table(tmp):
    n = 300
    rules = (("R38", 0), ("NUDGE at once", 1), ("patience", H))
    print("TABLE. %d LEAPS PER ROW, THE SAME MOMENTS FOR EACH RULE. Times from the signal, median / 95 %%" % n)
    jobs = [(*t[1:], n, 39, X, h) for t in TABLES for _, h in rules]
    res = tables(tmp, jobs)
    print("   the table                        rule            LEAPs   after, s       NUDGEs   after, s       wound for nothing")
    f = lambda a, b: "%5.1f / %4.1f" % (a / 1e3, b / 1e3) if a >= 0 else "      -     "
    for i, t in enumerate(TABLES):
        r = dict(zip([x[0] for x in rules], res[3 * i:3 * i + 3]))
        for nm, _ in rules:
            x = r[nm]
            print("   %-32s %-14s %5.1f %%  %s   %5.1f %%  %s   %5.1f %%" % (t[0], nm, 100 * x[0] / n, f(x[2], x[3]), 100 * x[4] / n, f(x[5], x[6]), 100 * x[1] / n))
            check(x[7] == 0, "every signal moves the cube (%s, %s)" % (t[0], nm))
        check(r["patience"][0] >= r["R38"][0] - n // 50, "patience loses no LEAPs (%s)" % t[0])
        if t[0] == "nothing":
            check(r["R38"] == r["patience"] == r["NUDGE at once"], "a quiet table: no difference")
        if "never" in t[0]:
            check(r["patience"][1] == 0 and r["R38"][1] == n, "a table that never rests: never wound")


def part_window(tmp):
    print("WINDOW. NO STILL MOMENT FOR HOW LONG? (patience 60 s, 300 LEAPs each)")
    xs = (1, 2, 3, 5, 8)
    rows = [TABLES[i] for i in (2, 3, 4, 5, 6)]
    res = tables(tmp, [(*t[1:], 300, 40, x * 1000000, H) for t in rows for x in xs])
    print("   the table                         " + "".join("%14d s" % x for x in xs) + "    (LEAPs %, median s, wound for nothing %)")
    for i, t in enumerate(rows):
        print("   %-34s" % t[0] + "".join("  %3.0f %4.1f %4.1f" % (r[0] / 3, r[2] / 1e3, r[1] / 3) for r in res[i * len(xs):(i + 1) * len(xs)]))


def part_power(_):
    print("POWER. THE SENSOR ON (R04: 3197 J usable, idle 40 uA at 3.7 V, 8.2 J a day for gestures; the sensor's 0.6 mA is EST)")
    j = 0.6e-3 * 3.7
    base = 40e-6 * 3.7 * 86400 + 8.2
    print("   asleep between signals     %5.0f days off the pad" % (3197 / base))
    print("   on all day                 %5.0f days" % (3197 / (base + j * 86400)))
    print("   on for 70 s per LEAP, 12 LEAPs a day  %5.0f days" % (3197 / (base + 12 * 70 * j)))
    check(150 < 3197 / base < 154, "R04's 152 days")


def main():
    P = dict(fw=part_fw, mut=part_mut, old=part_old, table=part_table, window=part_window, power=part_power)
    with tempfile.TemporaryDirectory(prefix="cubiq-r39-") as tmp:
        for nm in sys.argv[1:] or P:
            t0 = time.time()
            P[nm](tmp)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d): %s" % (len(FAIL), "; ".join(f[:80] for f in FAIL)))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
