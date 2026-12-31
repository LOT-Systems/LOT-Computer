/*
 * CUBIQ(tm) — host test driver for R38: guard G2, "is the cube still?", from the motion sensor.
 *   cubiq_r38_test loop                 scenarios through cubiq_loop; exits 1 if any check fails
 *   cubiq_r38_test fuzz <seed> <n>      random gestures on a moving table, rules checked for each; exits 1 on a breach
 *   cubiq_r38_test still                stdin: i | s <t> <ax> <ay> <az> <pitch> | o <own_until> | q <now>
 *   cubiq_r38_test rock <kind> <peak mdps> <Hz lo> <Hz hi> <n> <seed> [gyro_mdps tilt_mg blocks]
 *                                       kinds: feet hinge hang roll lean. Prints for R37's rule alone and for both rules:
 *                                       "cleared, zero wrong by > 0.5 deg/s, > 2 deg/s, worst mdps"
 *   cubiq_r38_test busy tap|beat|hum <mg> <1/s, 1/min or Hz> <seconds> <seed>   "share of time still, ppm; longest wait, ms;
 *                                       LEAPs of 1000 that find a still moment within 10 s"
 *   cubiq_r38_test wait <mg>            "gesture; first motion after its start, us", the motor shaking the cube with <mg>
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_loop.h"

#define WALL0 1796256000000000LL
#define PI2 6.283185307179586
#define NEVER INT64_MAX

static int fails;
#define CHECK(c, name) do { if (!(c)) { fails++; printf("FAIL %s\n", name); } else printf("ok   %s\n", name); } while (0)

static uint64_t rs = 88172645463325252ULL;
static uint32_t rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static int rn(int n) { return (int)(rnd() % (uint32_t)n); }
static double uni(void) { return (rnd() % 1000003 + 0.5) / 1000003.0; }
static void seed(uint64_t s) { rs ^= s * 0x9E3779B97F4A7C15ULL; for (int i = 0; i < 8; i++) rnd(); }
static double gauss(void) {
    static double keep; static int have;
    if (have) { have = 0; return keep; }
    double r = sqrt(-2 * log(uni())), a = PI2 * uni();
    keep = r * sin(a); have = 1;
    return r * cos(a);
}
/* a table turning about an axis h metres below the cube: sideways reading in mg for the angle th (rad), at w rad/s */
static double side(double th, double w, double h) { return -(1000 + 1000 * h * w * w / 9.81) * th; }
#define GN 120.0 /* noise of one sample, rms: mdps and mg (EST: 0.004 deg/s and 0.12 mg per root Hz, 800 Hz wide) */
#define AN 3.4

/* ------------------------------------------------------------------ a rocking table, without the loop */
static int run_rock(int argc, char **argv) {
    const char *k = argv[2];
    double peak = atof(argv[3]), lo = atof(argv[4]), hi = atof(argv[5]);
    int n = atoi(argv[6]);
    seed(strtoull(argv[7], NULL, 10));
    cubiq_still_cfg c = CUBIQ_STILL_R38;
    if (argc > 10) { c.gyro_mdps = atoi(argv[8]); c.tilt_mg = atoi(argv[9]); c.blocks = atoi(argv[10]); }
    long got[2] = {0, 0}, o5[2] = {0, 0}, o2[2] = {0, 0};
    double worst[2] = {0, 0};
    int64_t len = (int64_t)c.block_n * (c.blocks + 1) * 625;
    for (int i = 0; i < n; i++) {
        cubiq_air a;
        cubiq_still q;
        cubiq_air_init(&a, &CUBIQ_AIR_R37);
        cubiq_air_rest(&a);
        cubiq_still_init(&q, &c);
        double f = lo * pow(hi / lo, uni()), w = PI2 * f, ph = PI2 * uni(), z = 16000 * uni() - 8000, zx = 60 * uni() - 30;
        double h = !strcmp(k, "feet") ? 0.75 : !strcmp(k, "hang") ? -9.81 / (w * w) : 0, A = peak / 1000 / 57.29578;
        double T = 1 / f, at = uni() * T; /* lean: one smooth push lasting T, looked at somewhere inside it */
        int roll = !strcmp(k, "roll"), lean = !strcmp(k, "lean");
        for (int64_t x = 0; x < len; x += 625) {
            double t = (double)x * 1e-6, r, th, s;
            if (lean) { /* rate = A sin^2(pi t/T) */
                double u = t - (double)len * 1e-6 + at;
                if (u < 0) u = 0;
                if (u > T) u = T;
                r = A * sin(PI2 / 2 * u / T) * sin(PI2 / 2 * u / T);
                th = A * (u / 2 - T / (2 * PI2) * sin(PI2 * u / T));
                s = side(th, 0, 0);
            } else {
                r = A * sin(w * t + ph);
                th = -A / w * cos(w * t + ph);
                s = side(th, w, h);
            }
            cubiq_air_sample m = {x, (int32_t)lrint((roll ? 0 : s) + zx + AN * gauss()), (int32_t)lrint((roll ? s : 0) + AN * gauss()),
                                  (int32_t)lrint(1000 + AN * gauss()), (int32_t)lrint((roll ? 0 : r * 57295.78) + z + GN * gauss())};
            cubiq_air_step(&a, &m);
            cubiq_still_step(&q, &m);
        }
        int st = cubiq_still_now(&q, len);
        cubiq_air_arm(&a);
        if (a.contact) continue;
        double e = fabs((double)a.rest_sum / a.rest_n - z);
        for (int j = 0; j < 1 + st; j++) {
            got[j]++;
            o5[j] += e > 500;
            o2[j] += e > 2000;
            if (e > worst[j]) worst[j] = e;
        }
    }
    printf("%ld %ld %ld %.0f %ld %ld %ld %.0f\n", got[0], o5[0], o2[0], worst[0], got[1], o5[1], o2[1], worst[1]);
    return 0;
}

/* everyday knocks and hums: how often is there a still moment? */
static int run_busy(char **argv) {
    int tap = !strcmp(argv[2], "tap"), hum = !strcmp(argv[2], "hum");
    double mg = atof(argv[3]), rate = atof(argv[4]), T = atof(argv[5]);
    seed(strtoull(argv[6], NULL, 10));
    cubiq_still q;
    cubiq_still_init(&q, NULL);
    double hit = -9, amp = 0, next = tap ? -log(uni()) / rate : 60 / rate;
    int64_t n = 0, ok = 0, since = 0, longest = 0;
    long asks = 0, fine = 0;
    int64_t ask = -1;
    for (int64_t x = 0; x < (int64_t)(T * 1e6); x += 625) {
        double t = (double)x * 1e-6, v = 0;
        if (hum) v = mg * sin(PI2 * rate * t);
        else {
            if (t >= next) { hit = t; amp = mg * (0.5 + uni()); next += tap ? -log(uni()) / rate : 60 / rate; }
            double u = t - hit; /* the table top rings at 25 Hz and dies away in 60 ms (EST) */
            if (u < 1) v = amp * exp(-u / 0.06) * sin(PI2 * 25 * u);
        }
        cubiq_air_sample m = {x, (int32_t)lrint(0.3 * v + AN * gauss()), (int32_t)lrint(0.3 * v + AN * gauss()), (int32_t)lrint(1000 + v + AN * gauss()),
                              (int32_t)lrint(10 * v + GN * gauss())}; /* 1 deg/s of rocking per 100 mg (EST) */
        cubiq_still_step(&q, &m);
        int s = cubiq_still_now(&q, x);
        if (x < 1000000) { since = x; continue; }
        n++;
        ok += s;
        if (s) since = x;
        else if (x - since > longest) longest = x - since;
        if (ask < 0 && rn(1600) == 0 && t < T - 11) ask = x;
        if (ask >= 0 && (s || x - ask > 10000000)) { asks++; fine += s; ask = -1; }
    }
    printf("%lld %lld %ld\n", (long long)(ok * 1000000 / n), (long long)(longest / 1000), asks ? fine * 1000 / asks : 0);
    return 0;
}

static int run_still(void) {
    cubiq_still q;
    char l[200];
    long long x;
    long a, b, c, g;
    cubiq_still_init(&q, NULL);
    while (fgets(l, sizeof l, stdin)) {
        if (l[0] == 'i') cubiq_still_init(&q, NULL);
        else if (sscanf(l, "o %lld", &x) == 1) q.own_until = x;
        else if (sscanf(l, "q %lld", &x) == 1) printf("%d\n", cubiq_still_now(&q, x));
        else if (sscanf(l, "s %lld %ld %ld %ld %ld", &x, &a, &b, &c, &g) == 5) {
            cubiq_air_sample v = {x, (int32_t)a, (int32_t)b, (int32_t)c, (int32_t)g};
            cubiq_still_step(&q, &v);
        }
    }
    return 0;
}

/* ------------------------------------------------------------------ whole gestures through the main loop */
typedef struct {
    double peak, hz, ph;      /* the table rocks on its feet: mdps, Hz ... */
    int64_t from, to;         /* ... between these times after the start of the gesture */
    int64_t lag, mute, stuck; /* samples late by; sensor silent / repeating itself from then on */
    int64_t knock;            /* one knock of 400 mg at that time */
    int motor;                /* mg: the cube's own motor, 200 Hz, and a click of ten times that at both ends of LOCK */
} world;
static world w;
static cubiq_loop L;
static cubiq_inputs in;
static int64_t motor_on, motor_off, lock_t; /* when the cube's own motor runs, the last lock */
static int64_t t, t0, next_s, fire_t, armed_t, off_table, on_table;
static cubiq_state last;
static cubiq_out done;
static int dones, seq;
static cubiq_air_sample was;

static int rocks(int64_t x) { return w.peak > 0 && x >= w.from && x < w.to; }

static double motor_mg(double x) {
    if (x < (double)motor_on || (motor_off >= 0 && x >= (double)motor_off)) return 0;
    double v = w.motor * cos(PI2 * 200e-6 * (x - (double)motor_on)), W = PI2 * 300;
    for (int i = 0; i < 2; i++) { /* the latch: a ring, 300 Hz, 3 ms, that leaves the cube where it was (derivative of e^-u/T sin Wu) */
        double u = (x - (double)(i ? lock_t + T_LOCK_US - 3000 : lock_t)) * 1e-6;
        if (lock_t >= 0 && u >= 0) v += 10 * w.motor * exp(-u / 0.003) * (cos(W * u) - sin(W * u) / (0.003 * W));
    }
    return v;
}

static cubiq_air_sample sense(int64_t abs_) {
    int64_t x = abs_ - t0;
    double W = PI2 * w.hz, s = (double)x * 1e-6, A = w.peak / 57295.78;
    cubiq_air_sample m = {abs_, rn(13) - 6, rn(13) - 6, 1000 + rn(13) - 6, 700 + rn(401) - 200};
    if (w.stuck && x >= w.stuck) { was.t_us = abs_; return was; }
    if (rocks(x)) {
        m.pitch_mdps += (int32_t)(w.peak * sin(W * s + w.ph));
        m.ax_mg += (int32_t)side(-A / W * cos(W * s + w.ph), W, 0.75);
    }
    if (w.knock && x >= w.knock && x < w.knock + 5000) m.az_mg += 400;
    if (w.motor && motor_on >= 0) {
        double v = 0;
        for (int j = 0; j < 16; j++) v += motor_mg((double)abs_ - 625.0 * (j + 0.5) / 16) / 16; /* the sensor's own filter: the mean since the last sample */
        m.ax_mg += (int32_t)lrint(v);
        m.az_mg += (int32_t)lrint(v);
    }
    if (off_table >= 0) {
        if (abs_ >= off_table - T_LEAP_STROKE_US && abs_ < off_table) m.az_mg = 6000;
        if (abs_ >= off_table && abs_ < on_table) { m.ax_mg = m.az_mg = 0; m.pitch_mdps = 30700; }
        if (abs_ >= on_table && abs_ < on_table + 3000) m.az_mg = 15000;
    }
    was = m;
    return m;
}

static void boot(int still, int v1) {
    cubiq_env e;
    memset(&e, 0, sizeof e);
    e.surface_damped = 1;
    e.free_ahead_mm = 1000;
    e.v1 = (uint8_t)v1;
    cubiq_loop_init(&L, CUBIQ_V05, cubiq_policy_default(), &e);
    cubiq_loop_set_air(&L, NULL);
    if (still) cubiq_loop_set_still(&L, NULL);
    cubiq_loop_set_clock(&L, WALL0, 0);
    memset(&in, 0, sizeof in);
    in.sleeve_ok = 1;
    in.free_ahead_mm = 1000;
    t = next_s = 0;
    last = S_IDLE;
    dones = 0;
}

/* one LEAP, from its signal to rest. Times in w count from the signal; the FSM starts 200 ms later (gather window). */
static cubiq_gesture act(void) {
    char b[CUBIQ_WIRE_MAX], ts[28];
    L.fsm.n = 1;
    off_table = on_table = fire_t = armed_t = motor_on = motor_off = lock_t = -1;
    t += 700 * 1000000LL;
    next_s = t - 700000; /* the sensor has been on for a while */
    t0 = t;
    cubiq_format_ts(WALL0 + t, ts);
    ts[19] = 'Z'; ts[20] = 0;
    int n = snprintf(b, sizeof b, "{\"v\":2,\"id\":\"s%d\",\"class\":\"badge_rare\",\"intent\":\"leap\",\"priority\":2,\"ttl_s\":600,\"not_before\":\"%s\"}", ++seq, ts);
    int d0 = dones;
    cubiq_loop_rx(&L, b, (size_t)n, t);
    for (int i = 0; i < 40000 && dones == d0; i++) {
        t += 1000;
        for (; next_s <= t - w.lag; next_s += 625) {
            if (w.mute && next_s - t0 >= w.mute) continue;
            cubiq_air_sample s = sense(next_s);
            cubiq_loop_imu(&L, &s, 1);
        }
        cubiq_loop_tick(&L, &in, t);
        if (L.fsm.state != last) {
            last = L.fsm.state;
            int run = last == S_ARM || last == S_LOCK || last == S_UNLOCK || last == S_DECOCK;
            if (run && (motor_on < 0 || motor_off >= 0)) { motor_on = L.fsm.entry; motor_off = lock_t = -1; }
            if (!run && motor_on >= 0 && motor_off < 0) motor_off = L.fsm.entry + 5000; /* whole turns of the vibration: the cube ends at rest */
            if (last == S_LOCK) lock_t = L.fsm.entry;
            if (last == S_ARMED && armed_t < 0) armed_t = L.fsm.entry - t0;
            if (last == S_FIRE) {
                fire_t = L.fsm.entry - t0;
                off_table = L.fsm.end + T_LEAP_STROKE_US;
                on_table = off_table + 125200;
            }
        }
        cubiq_out o;
        while (cubiq_loop_pop(&L, &o)) if (o.kind == OUT_DONE) { done = o; dones++; }
    }
    return dones == d0 ? (cubiq_gesture)-1 : (cubiq_gesture)done.gesture;
}
static const world CALM = {0, 1, 0, 0, 0, 0, 0, 0, 0, 0};
static int why(const char *s) { return L.fsm.reason && !strcmp(L.fsm.reason, s); }

static int run_loop(void) {
    boot(0, 0);
    w = CALM;
    CHECK(!L.still_on && !L.fsm.timeout_nudge, "off by default");
    CHECK(act() == G_NONE && why("armed_timeout"), "off: nobody says still, the signal ends without any motion");
    in.imu_still = 1;
    CHECK(act() == G_LEAP, "off: the flag set by hand still works");
    boot(1, 0);
    CHECK(act() == G_LEAP && fire_t - armed_t == T_RECHECK_US, "calm table: LEAP with no extra wait");
    CHECK(!L.air.contact, "calm table: the flight counts");
    in.imu_still = 1;
    w.peak = 5000; w.hz = 2; w.to = NEVER;
    CHECK(act() == G_NUDGE && fire_t < 0 && why("armed_timeout") && L.fsm.cam == 0, "always rocking: spring relaxed, NUDGE; the old flag is ignored");
    in.imu_still = 0;
    w.to = 4000000;
    CHECK(act() == G_LEAP && fire_t > 4500000 && fire_t < 4700000 && !L.air.contact, "rocks for 4 s: LEAP 0.5 to 0.7 s later");
    w.hz = 0.2; w.ph = 0.1; w.to = NEVER;
    CHECK(act() == G_NUDGE, "a swing of 5 s, seen by its tilt");
    w = CALM; w.motor = 150;
    CHECK(act() == G_LEAP && fire_t - armed_t == T_RECHECK_US, "the cube's own motor and latch do not count");
    w = CALM; w.knock = 1440000;
    CHECK(act() == G_LEAP && fire_t > w.knock + 500000 && fire_t < w.knock + 620000, "a knock just before firing: 0.5 to 0.62 s later");
    w = CALM; w.mute = 1200000;
    CHECK(act() == G_NUDGE, "sensor silent: NUDGE");
    w = CALM; w.stuck = 900000;
    CHECK(act() == G_NUDGE, "sensor repeats itself: NUDGE");
    w = CALM; w.lag = 8000;
    CHECK(act() == G_LEAP && fire_t - armed_t == T_RECHECK_US, "samples 8 ms late: no extra wait");
    w = CALM;
    cubiq_still q;
    cubiq_still_init(&q, NULL);
    for (int i = 0; i < 2000; i++) { cubiq_air_sample s = {i * 625, rn(13) - 6, rn(13) - 6, rn(13) - 6, rn(200)}; cubiq_still_step(&q, &s); }
    CHECK(!cubiq_still_now(&q, q.last_us), "falling is quiet, but not still");
    /* a fall while armed, then a floor that never stops moving: does the spring relax? */
    for (int v = 0; v < 2; v++) {
        cubiq_fsm f;
        cubiq_plan p = {G_LEAP, 0, 0, 0, 0, 0, 0};
        cubiq_inputs k;
        memset(&k, 0, sizeof k);
        k.sleeve_ok = 1;
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        cubiq_fsm_start(&f, &p, &k);
        cubiq_fsm_poll(&f, &k, 500000);
        k.fall = 1;
        cubiq_fsm_poll(&f, &k, 501000);
        k.fall = 0;
        k.imu_still = (uint8_t)v;
        cubiq_fsm_poll(&f, &k, 1000000);
        cubiq_fsm_poll(&f, &k, 3600LL * 1000000);
        CHECK(v ? f.cam == 0 : f.cam > 0, v ? "after a fall, still: the spring relaxes" : "after a fall, never still: the spring stays half wound (open, D162)");
    }
    CHECK(L.fsm.illegal == 0 && L.faults == 0, "no illegal state, no fault");
    return fails != 0;
}

static int run_fuzz(uint64_t sd, int n) {
    long leaps = 0, nudges = 0, waited = 0, longest = 0;
    seed(sd);
    boot(1, 0);
    for (int i = 0; i < n; i++) {
        w = CALM;
        int kind = rn(8);
        w.lag = rn(9) * 1000;
        w.motor = rn(3) ? rn(200) : 0;
        if (kind < 6) { /* the table rocks for a while, or for good */
            w.peak = 3000 + rn(30000);
            w.hz = 1 + 7 * uni();
            w.ph = PI2 * uni();
            w.from = rn(3000000) - 700000;
            w.to = kind == 5 ? NEVER : w.from + 100000 + rn(8000000);
            if (kind == 5) w.from = -700000;
        }
        if (kind == 6) w.mute = 1 + rn(1300000);
        if (kind == 7 && rn(2)) w.stuck = 1 + rn(1300000);
        in.imu_still = (uint8_t)rn(2);
        cubiq_gesture g = act();
        const char *bad = NULL;
        if (g != G_LEAP && g != G_NUDGE) bad = "nothing moved";
        if (L.fsm.illegal || L.faults || L.fsm.fall_latch || L.fsm.cam != 0) bad = "state";
        if (g == G_LEAP) {
            int64_t a = w.from > fire_t - 500000 ? w.from : fire_t - 500000, b = w.to < fire_t ? w.to : fire_t;
            if (w.peak > 0 && b - a >= 150000) bad = "fired although the table rocked for 150 ms of the last 500";
            if (w.peak > 0 && w.to < fire_t && fire_t > armed_t + T_RECHECK_US && fire_t - w.to > 700000) bad = "waited too long";
            if ((w.peak <= 0 || w.from > armed_t + T_RECHECK_US) && fire_t != armed_t + T_RECHECK_US) bad = "waited for nothing";
            if (fire_t - armed_t > T_ARMED_MAX_US) bad = "armed too long";
            leaps++;
            if (fire_t > armed_t + T_RECHECK_US) waited++;
            if (fire_t - armed_t > longest) longest = (long)(fire_t - armed_t);
        } else {
            nudges++;
            if (kind != 5 && kind != 6 && !w.stuck && w.to < armed_t + 9200000) bad = "gave up although there was time";
        }
        if ((kind == 5 || w.stuck) && g == G_LEAP) bad = "fired on a table that never stops, or on a dead sensor";
        if (kind == 6 && g == G_LEAP && fire_t - w.mute > 60000) bad = "fired on a silent sensor";
        if (bad) {
            printf("BREACH %d kind %d: %s (fire %lld armed %lld from %lld to %lld)\n", i, kind, bad, (long long)fire_t, (long long)armed_t, (long long)w.from, (long long)w.to);
            return 1;
        }
    }
    printf("ok %d gestures: %ld LEAPs (%ld waited, longest %.1f s armed), %ld NUDGEs\n", n, leaps, waited, (double)longest * 1e-6, nudges);
    return 0;
}

int main(int argc, char **argv) {
    if (argc == 2 && !strcmp(argv[1], "loop")) return run_loop();
    if (argc == 2 && !strcmp(argv[1], "still")) return run_still();
    if (argc == 4 && !strcmp(argv[1], "fuzz")) return run_fuzz(strtoull(argv[2], NULL, 10), atoi(argv[3]));
    if (argc >= 8 && !strcmp(argv[1], "rock")) return run_rock(argc, argv);
    if (argc == 7 && !strcmp(argv[1], "busy")) return run_busy(argv);
    if (argc == 3 && !strcmp(argv[1], "wait")) {
        boot(1, 0);
        w = CALM;
        w.motor = atoi(argv[2]);
        cubiq_gesture g = act();
        printf("%d %lld\n", (int)g, (long long)(fire_t + T_FIRE_US - 200000));
        return 0;
    }
    fprintf(stderr, "usage: see the top of %s\n", __FILE__);
    return 2;
}
