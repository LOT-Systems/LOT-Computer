#!/usr/bin/env python3
"""
CUBIQ(tm) Quantum Cube — R40: is somebody working on this table? Guard G9 (R06) from the motion sensor, before patience
(cubiq_loop_set_shake); a LEAP whose 10 s ran out goes back to the queue (cubiq_loop_set_again). Both off by default.
And a correction that is always on: a LEAP that arrives in a hand no longer blocks the cube (F290).
Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R40.md

    python3 -I scripts/cubiq-r40-work.py [part ...]     parts: fw mut old old35 hand table limit look power (default: all)
    Parts do not depend on each other and may run side by side.

  fw      cubiq_shake against an independent reference; scenarios and random work in the main loop; gcc, clang, sanitizers
  mut     faults planted on purpose must be found
  old     switched off and without F290's line: every earlier driver prints what it printed before; how often had F290 been met?
  old35   the same for the scripts of R33 and R35
  hand    F290 on the code of R13, R32 and R39, and now
  table   four rules on the same moments
  limit   which limit tells work from typing?
  look    a sensor that slept: how long must it look before a jump?
  power   what that costs (arithmetic on R04's budget)
Needs numpy (through R37's script), gcc, clang. Deterministic. Exits 0 only if all checks pass.
"""
import importlib.util
import os
import random
import shutil
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("r39", os.path.join(HERE, "cubiq-r39-patience.py"))
r39 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(r39)
r37 = r39.r38.r37
check, cc, run, FAIL, FW, ROOT = r39.check, r39.cc, r39.run, r39.FAIL, r39.FW, r39.ROOT
LOOP = r39.LOOP[:-1] + ["cubiq_r40_test.c"]
R39 = "92b96bfc9"
NSCEN = 30


# ---- an independent reading of the rules in cubiq_air.h: whole lists, every pair of loud moments compared
def reference(smp, ask, pair_min):
    """smp: (t, x, y, z, skip); ask: (after how many samples, now). Returns the levels."""
    loud, run_, blocks, start, out, prev, at = [], [], [], None, [], None, 0
    ask = list(ask)

    def answers(n):
        while ask and ask[0][0] == n:
            now = ask.pop(0)[1]
            work = [x for x in loud if pair_min == 0 or any(2000000 <= x - y <= 30000000 for y in loud)]
            if work and now - work[-1] < 30000000:
                out.append(2)
            elif work and now - work[-1] < 120000000:
                out.append(1)
            elif pair_min and loud and now - loud[-1] < 3000000:
                out.append(1)
            else:
                out.append(int(prev is not None and now - prev <= 20000 and now - start < 1000000))
    answers(0)
    for k, (t, x, y, z, skip) in enumerate(smp):
        if prev is None or not 0 < t - prev <= 5000:
            run_, blocks, start = [], [], t
        prev = t
        if skip:
            run_, blocks = [], []
        else:
            run_.append((x, y, z))
            if len(run_) == 160:
                blocks.append(run_)
                run_ = []
                if len(blocks) >= 10:
                    v = [p for b in blocks[-10:] for p in b]
                    var = sum(1600 * sum(p[a] ** 2 for p in v) - sum(p[a] for p in v) ** 2 for a in range(3))
                    if var > (1600 * 50) ** 2:
                        loud.append(t)
        answers(k + 1)
    return out


def stream(seed):
    rnd = random.Random(seed)
    pair, t, smp, ask = rnd.choice([2000000, 2000000, 0]), rnd.randint(0, 10 ** 9), [], []
    for _ in range(rnd.randint(3, 8)):
        amp, skip = rnd.choice([0, 10, 60, 69, 70, 71, 72, 90, 400, 6000]), int(rnd.random() < 0.15)
        base = (rnd.randint(-300, 300), rnd.randint(-300, 300), 1000)
        burst = rnd.choice([1, 1, 0.1])
        for i in range(rnd.randint(100, 8000)):
            s = amp * (1 if i % 8 < 4 else -1) * (i % 1600 < 1600 * burst)
            smp.append((t, base[0], base[1] + int(s * 0.1), base[2] + s, skip))
            t += 625
            if rnd.random() < 0.002:
                ask.append((len(smp), t + rnd.choice([0, 0, 15000, 25000, 2999999, 29 * 10 ** 6, 31 * 10 ** 6, 119 * 10 ** 6, 121 * 10 ** 6])))
        ask.append((len(smp), t))
        if rnd.random() < 0.5:
            t += rnd.choice([4000, 6000, 1000000, 15 * 10 ** 6, 40 * 10 ** 6])
    cmds = ["i %d" % pair]
    j = 0
    for k, v in enumerate(smp):
        cmds.append("s %d %d %d %d %d" % v)
        while j < len(ask) and ask[j][0] == k + 1:
            cmds.append("q %d" % ask[j][1])
            j += 1
    return cmds, reference(smp, ask, pair)


def part_fw(tmp):
    print("FW. THE NEW RULE, AND THE MAIN LOOP")
    st = [stream(s) for s in range(60)]
    text, want = "\n".join("\n".join(c) for c, _ in st) + "\n", [str(x) for _, w in st for x in w]
    print("   reference: %d samples, %d questions, levels 0/1/2: %s" % (text.count("s "), len(want), "/".join(str(want.count(k)) for k in "012")))
    check(min(want.count(k) for k in "012") > 100, "the reference reaches every level")
    builds = (("gcc", "gcc", ("-O2",), 3000), ("clang", "clang", ("-O2",), 3000), ("ASan + UBSan", "gcc", ("-fsanitize=address,undefined", "-fno-sanitize-recover=all"), 250))
    with ThreadPoolExecutor(3) as ex:
        exes = list(ex.map(lambda b: cc(os.path.join(tmp, "fw" + str(len(b[2])) + b[1]), LOOP, cmp=b[1], extra=b[2]), builds))
    jobs = [(i, a) for i, b in enumerate(builds) for a in (("fuzz", 41 + i, b[3]), ("fuzz", 51 + i, b[3]), ("loop",), ("shake",))]
    with ThreadPoolExecutor(4) as ex:
        for (i, a), r in zip(jobs, ex.map(lambda j: run(exes[j[0]], *j[1], stdin=text if j[1][0] == "shake" else None), jobs)):
            check(r.returncode == 0, "%s %s\n%s%s" % (builds[i][0], a, r.stdout[-800:], r.stderr[-500:]))
            if a[0] == "shake":
                check(r.stdout.split() == want, "%s: equal to the reference" % builds[i][0])
                print("   %-13s reference: %s" % (builds[i][0], "equal" if r.stdout.split() == want else "DIFFERENT"))
            elif a[0] == "loop":
                n = r.stdout.count("ok   ")
                check(n == NSCEN, "number of scenarios: %d" % n)
                print("   %-13s scenarios %d/%d" % (builds[i][0], n, NSCEN))
            else:
                print("   %-13s fuzz: %s" % (builds[i][0], r.stdout.strip()))


def part_mut(tmp):
    print("MUT. PLANTED FAULTS")
    A, H_, L, T = "cubiq_air.c", "cubiq_air.h", "cubiq_loop.c", "cubiq_loop.h"
    muts = (("gravity counted as shaking", A, " - sq(m[0]) - sq(m[1]) - sq(m[2]) > sq(n * c->limit_mg)", " - sq(m[0]) - sq(m[1]) > sq(n * c->limit_mg)"),
            ("one cup is work", A, "t - q->group_us >= c->pair_min_us ||", "1 ||"),
            ("two blows are never work", A, "(q->before_us != INT64_MIN && t - q->before_us <= c->pair_max_us)", "0"),
            ("blows any time apart are work", A, "t - q->before_us <= c->pair_max_us", "1"),
            ("its own motion counts", A, "    if (skip) { shake_restart(q); return; }\n", "    (void)skip;\n"),
            ("a hand counts", T, "int own = L->in_hand || ", "int own = "),
            ("no look after switching on", H_, "now - q->watch_us < q->cfg.look_us", "0"),
            ("a gap is not noticed", A, "        q->watch_us = s->t_us;\n", ""),
            ("NUDGE after 120 s, not 30", H_, "q->cfg.nudge_us)) return 2", "q->cfg.jump_us)) return 2"),
            ("jumps after 30 s, not 120", H_, "return cubiq_shake_since(q->work_us, now, q->cfg.jump_us)", "return cubiq_shake_since(q->work_us, now, q->cfg.nudge_us)"),
            ("a change of level is not noticed", L, "L->shake_was = lv; L->dirty = 1;", "L->shake_was = lv;"),
            ("work that begins while wound", L, "if (L->shake_on && L->fsm.state == S_ARMED && cubiq_shake_work(&L->shake, mono)) felt.imu_still = 0;", ""),
            ("a NUDGE beside work", L, "if (L->shake_on && cubiq_shake_work(&L->shake, L->mono)) return 1;", ""),
            ("patience runs during work", L, "            if (L->shake_on) s->restless = 0;", ""),
            ("patience anew after each try", L, "if (!n.restless) { n.restless = 1; n.restless_t = L->active_t; }", "n.restless = 0;"),
            ("class window stays shut", L, "L->class_last_wall[n.cls] = L->undo_class;", "{}"),
            ("the try counts as a LEAP", L, "    L->leap_n = L->undo_n;\n", ""),
            ("full queue: the LEAP is dropped", L, "if (!evict_worse(&L->q[at], &n, wall))", "if (1)"),
            ("F290 put back", L, "L->was_rest = !L->has_active && ", "L->was_rest = "))
    src = {f: open(os.path.join(FW, f)).read() for f in os.listdir(FW) if f.endswith((".c", ".h"))}
    st = [stream(s) for s in range(25)]
    text, want = "\n".join("\n".join(c) for c, _ in st) + "\n", [str(x) for _, w in st for x in w]

    def one(job):
        i, (nm, file, a, b) = job
        d = os.path.join(tmp, "mut%d" % i)
        os.mkdir(d)
        for k, v in src.items():
            open(os.path.join(d, k), "w").write(v.replace(a, b) if k == file else v)
        if src[file].count(a) != 1:
            return nm, "text not found"
        try:
            e = cc(os.path.join(d, "t"), LOOP, inc=d, extra=("-O2", "-Wno-error"))
        except RuntimeError as x:
            return nm, "does not build: " + str(x)
        by = ["scenarios"] if run(e, "loop").returncode else []
        by += ["random"] if run(e, "fuzz", 1, 400).returncode else []
        return nm, by + (["reference"] if run(e, "shake", stdin=text).stdout.split() != want else [])
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(one, enumerate(muts)))
    for nm, by in got:
        check(isinstance(by, list) and by, "found: %s (%s)" % (nm, by))
        print("   %-34s %s" % (nm, ", ".join(by) if isinstance(by, list) else by))
    print("   found: %d/%d" % (sum(isinstance(b, list) and len(b) > 0 for _, b in got), len(muts)))


def checkout(tmp, rev):
    d = tempfile.mkdtemp(prefix=rev + "_", dir=tmp)
    for f in run("git", "-C", ROOT, "ls-tree", "--name-only", rev + ":firmware/cubiq").stdout.split():
        open(os.path.join(d, f), "w").write(run("git", "-C", ROOT, "show", rev + ":firmware/cubiq/" + f).stdout)
    return d


FIX = ("cubiq_loop.c", "L->was_rest = !L->has_active && ", "L->was_rest = ")


def without_f290(tmp):
    root = tempfile.mkdtemp(prefix="root_", dir=tmp)
    shutil.copytree(FW, os.path.join(root, "firmware", "cubiq"))
    shutil.copytree(os.path.join(ROOT, "docs", "corporate", "cubiq"), os.path.join(root, "docs", "corporate", "cubiq"))
    shutil.copytree(HERE, os.path.join(root, "scripts"), ignore=lambda d, fs: [f for f in fs if not f.startswith("cubiq")])
    open(os.path.join(root, ".git"), "w").write("gitdir: " + os.path.abspath(os.path.join(ROOT, run("git", "-C", ROOT, "rev-parse", "--git-dir").stdout.strip())) + "\n")
    f, a, b = FIX
    q = os.path.join(root, "firmware", "cubiq", f)
    x = open(q).read()
    check(x.count(a) == 1, "text to take out: " + f)
    open(q, "w").write(x.replace(a, b))
    t = "firmware/cubiq/cubiq_r13_test.c" # and R13's driver as it was before it looked for stuck cubes (L9)
    open(os.path.join(root, t), "w").write(run("git", "-C", ROOT, "show", R39 + ":" + t).stdout)
    return root


def part_old35(tmp):
    """R33's and R35's scripts compare with the code before them, so they too can only pass without F290's line."""
    root = without_f290(tmp)
    for nm in ("cubiq-r33-two-sided.py", "cubiq-r35-trim.py"):
        r = subprocess.run([sys.executable, "-I", os.path.join(root, "scripts", nm)], capture_output=True, text=True)
        check(r.returncode == 0 and "RESULT: PASS" in r.stdout, nm + " without F290's line\n" + r.stdout[-600:])
        print("   WITHOUT F290'S LINE: %-26s %s" % (nm, [x for x in r.stdout.splitlines() if "RESULT" in x]))


def part_old(tmp):
    """F290 is a correction and changes R13's and R14's random runs. So: a copy of today's code without that one line must print
    what every earlier code printed; and the runs that differ must be runs in which the old cube got stuck."""
    root = without_f290(tmp)
    chain = subprocess.Popen([sys.executable, "-I", os.path.join(root, "scripts", "cubiq-r39-patience.py"), "old"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    at = checkout(tmp, R39)
    a, b = cc(os.path.join(tmp, "o39"), r39.LOOP, inc=at), cc(os.path.join(tmp, "n39"), r39.LOOP)
    jobs = [("loop",), ("fuzz", 5, 800), ("hold", 5, 1000), ("table", "tap", 200, 5, 60, 15, 60, 3, 3000000, 60000000),
            ("table", "hum", 50, 20, 40, 10, 60, 3, 3000000, 60000000), ("table", "hum", 50, 20, 40, 10, 60, 3, 3000000, 0)]
    with ThreadPoolExecutor(2) as ex:
        res = list(ex.map(lambda j: (run(a, *j), run(b, *j)), jobs))
    n = sum(check(x.stdout == y.stdout and len(x.stdout) > 0 and x.returncode == y.returncode == 0, "R39's driver %s prints the same" % (j,)) for j, (x, y) in zip(jobs, res))
    # how many of R13's random runs (48 hours each) got stuck?
    q = os.path.join(at, "cubiq_r13_test.c")
    x = open(q).read()
    m = "    *n_sig += ns;\n"
    check(x.count(m) == 1, "text to count stuck runs")
    open(q, "w").write(x.replace(m, '    if (L.has_active && cubiq_fsm_at_rest(&L.fsm)) fprintf(stderr, "stuck\\n");\n' + m))
    e = cc(os.path.join(tmp, "stuck"), r37.LOOP[:-1] + ["cubiq_r13_test.c"], inc=at)
    stuck = [run(e, "fuzz", s, 400).stderr.count("stuck") for s in (1, 2, 3)]
    now = cc(os.path.join(tmp, "unstuck"), r37.LOOP[:-1] + ["cubiq_r13_test.c"])
    check(all(run(now, "fuzz", s, 400).returncode == 0 for s in (1, 2, 3)), "R13's random runs, now with the check L9")
    out = chain.communicate()[0]
    check(chain.returncode == 0 and "RESULT: PASS" in out, "without F290's line: everything as before")
    print("   TODAY'S CODE WITHOUT F290'S LINE:\n" + "\n".join("   " + x for x in out.splitlines()))
    print("   identical to R39, with that line: %d/%d runs of R39's own driver" % (n, len(jobs)))
    print("   R13's random runs that ended stuck on R39's code: %d of 1200; now none" % sum(stuck))
    check(sum(stuck) > 0, "R13's random runs had met F290")


HAND = r"""
#include <stdio.h>
#include <string.h>
#include "cubiq_loop.h"
static cubiq_loop L;
int main(void) { /* a signal arrives while the cube is held for 3.5 s; another one 6 s later */
    const long long W = 1796256000000000LL, S = 1000000LL;
    for (int hop = 0; hop < 2; hop++) {
        cubiq_env e;
        cubiq_inputs in;
        int second = 0;
        memset(&e, 0, sizeof e); e.surface_damped = 1; e.free_ahead_mm = 1000;
        memset(&in, 0, sizeof in); in.sleeve_ok = in.imu_still = 1; in.free_ahead_mm = 1000;
        cubiq_loop_init(&L, CUBIQ_V05, cubiq_policy_default(), &e);
        cubiq_loop_set_clock(&L, W, 0);
        for (long long t = 0; t < 60 * S; t += 1000) {
            if (t == S || t == 10 * S) {
                char ts[28], b[400];
                cubiq_format_ts(W + t, ts); ts[19] = 'Z'; ts[20] = 0;
                int n = snprintf(b, sizeof b, "{\"v\":2,\"id\":\"%d\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":1,\"ttl_s\":600,\"not_before\":\"%s\"}",
                                 t > S, t > S ? "memory_ready" : hop ? "badge_common" : "badge_rare", t > S ? "nudge" : hop ? "hop" : "leap", ts);
                cubiq_loop_rx(&L, b, (size_t)n, t);
            }
            in.lifted = t >= S / 2 && t < 4 * S;
            cubiq_loop_tick(&L, &in, t);
            cubiq_out o;
            while (cubiq_loop_pop(&L, &o)) second |= o.kind == OUT_DONE && o.id[0] == '1';
        }
        printf("%d ", second);
    }
    return 0;
}
"""


def part_hand(tmp):
    print("HAND. A SIGNAL ARRIVES WHILE THE CUBE IS HELD. DOES THE NEXT ONE, SECONDS LATER, STILL MOVE IT?")
    open(os.path.join(tmp, "hand.c"), "w").write(HAND)
    for nm, rev in (("R13", "fe9a1a7"), ("R32", "dd06081"), ("R39", R39), ("now", None)):
        d = checkout(tmp, rev) if rev else FW
        files = [os.path.join(d, f) for f in LOOP[:-1] if os.path.exists(os.path.join(d, f))]
        exe = os.path.join(tmp, "hand_" + nm)
        r = run("gcc", "-std=c99", "-O1", "-I", d, "-o", exe, os.path.join(tmp, "hand.c"), *files, "-lm")
        check(r.returncode == 0, r.stderr[-500:])
        leap, hop = run(exe).stdout.split()
        print("   %-4s after a LEAP: %s   after a HOP: %s" % (nm, "yes" if leap == "1" else "NEVER AGAIN", "yes" if hop == "1" else "NEVER AGAIN"))
        check((leap, hop) == (("0", "1") if rev else ("1", "1")), "hand " + nm)


TABLES = (("walking, 40 steps a minute", "beat", 300, 40, 1, 0), ("walking, 90 steps a minute", "beat", 300, 90, 1, 0),
          ("typing, 20 s on, 5 off", "tap", 100, 5, 20, 5), ("hard typing, 60 s on, 15 off", "tap", 200, 5, 60, 15),
          ("a machine, 12 s on, 4 off", "hum", 50, 20, 12, 4), ("a machine, 40 s on, 10 off", "hum", 50, 20, 40, 10), ("a machine that never stops", "hum", 50, 20, 1, 0),
          ("a cup put down once a minute", "tap", 600, 0.0167, 1, 0),
          ("a sander, 30 s on, 30 off", "hum", 150, 90, 30, 30), ("a hammer, 5 s on, 25 off", "tap", 1500, 2, 5, 25))


def tables(tmp, jobs):
    e = cc(os.path.join(tmp, "t"), LOOP, extra=("-O2",))
    with ThreadPoolExecutor(4) as ex:
        out = []
        for j, r in zip(jobs, ex.map(lambda j: run(e, "table", *j, timeout=300), jobs)):
            check(r.returncode == 0, "table %s" % (j,))
            out.append([int(x) for x in r.stdout.split()])
        return out


def part_table(tmp):
    n = 100
    rules = ("R39", "+ back to the queue", "+ G9 as in R06", "+ G9 of R40")
    print("TABLE. %d LEAPS PER ROW, 10 MINUTES TO LIVE, THE SAME MOMENTS FOR EACH RULE. Times from the signal, median / 95 %%" % n)
    res = tables(tmp, [(*t[1:], n, 40, k, 50) for t in TABLES for k in range(4)])
    print("   the table                      rule                  LEAPs   after, s         NUDGE  expired   wound for nothing   < 30 s after a shake")
    for i, t in enumerate(TABLES):
        r = res[4 * i:4 * i + 4]
        for nm, x in zip(rules, r):
            check(x[0] + x[3] + x[4] == n, "every signal ends")
            print("   %-30s %-20s %4.0f %%  %-15s %4.0f %%  %4.0f %%  %6d   %12s" % (t[0], nm, 100 * x[0] / n, "%.1f / %.1f" % (x[1] / 1e3, x[2] / 1e3) if x[0] else "-", 100 * x[3] / n, 100 * x[4] / n, x[5], "%d" % x[6]))
        check(r[1][0] >= r[0][0], "going back to the queue loses no LEAP (%s)" % t[0])
        if "hammer" in t[0] or "sander" in t[0]:
            check(r[0][6] > 0.9 * n and r[3][6] == 0, "G9 keeps the cube still beside a tool (%s)" % t[0])


def part_limit(tmp):
    lim = (50, 75, 100, 150, 200)
    n = 40
    rows = [TABLES[i] for i in (0, 1, 3, 8, 9)] + [("a light hammer, 5 s on, 25 off", "tap", 800, 3, 5, 25)]
    res = tables(tmp, [(*t[1:], n, 41, 3, x) for t in rows for x in lim])
    print("LIMIT. LEAPS, %% OF %d, FOR FIVE LIMITS (R06: 50 mg)" % n)
    print("   the table                       " + "".join("%7d mg" % x for x in lim))
    for i, t in enumerate(rows):
        r = res[i * len(lim):(i + 1) * len(lim)]
        print("   %-32s" % t[0] + "".join("%8.0f %%" % (100 * x[0] / n) for x in r))


def part_look(tmp):
    looks = (1, 3, 10, 30, 60, 120)
    n = 2000
    rows = (TABLES[8], TABLES[9], ("a hammer, 5 s on, 55 off", "tap", 1500, 2, 5, 55), ("one blow every 10 s or so", "tap", 1500, 0.1, 1, 0), TABLES[5])
    e = cc(os.path.join(tmp, "l"), LOOP, extra=("-O2",))
    jobs = [(*t[1:], n, 42, x * 1000) for t in rows for x in looks]
    with ThreadPoolExecutor(4) as ex:
        got = [int(r.stdout) for r in ex.map(lambda j: run(e, "look", *j), jobs)]
    print("LOOK. A SENSOR THAT SLEPT LOOKS FOR THIS LONG. HOW OFTEN DOES IT SEE THE WORK? (%d moments)" % n)
    print("   the table                       " + "".join("%7d s " % x for x in looks))
    for i, t in enumerate(rows):
        print("   %-32s" % t[0] + "".join("%7.0f %% " % (100 * x / n) for x in got[i * len(looks):(i + 1) * len(looks)]))
    check(all(x == 0 for x in got[-len(looks):]), "a machine below the limit is never work")


def part_power(_):
    j, base = 0.6e-3 * 3.7, 40e-6 * 3.7 * 86400 + 8.2
    print("POWER. OFF THE PAD, 12 LEAPS A DAY (R04's budget, the sensor's 0.6 mA is EST)")
    for look in (0, 1, 30, 60, 120):
        print("   looks for %3d s before each, then 10 s for the LEAP: %4.0f days" % (look, 3197 / (base + 12 * (look + 10) * j)))


def main():
    P = dict(fw=part_fw, mut=part_mut, old=part_old, old35=part_old35, hand=part_hand, table=part_table, limit=part_limit, look=part_look, power=part_power)
    with tempfile.TemporaryDirectory(prefix="cubiq-r40-") as tmp:
        for nm in sys.argv[1:] or P:
            t0 = time.time()
            P[nm](tmp)
            print("   [%s %.0f s]" % (nm, time.time() - t0), file=sys.stderr)
    print("RESULT:", "PASS" if not FAIL else "FAIL (%d): %s" % (len(FAIL), "; ".join(f[:80] for f in FAIL)))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
