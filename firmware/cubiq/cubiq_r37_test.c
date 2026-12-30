/*
 * CUBIQ(tm) — host test driver for R37: the motion sensor in the main loop, for LEAP, HOP and the wheel.
 *   cubiq_r37_test loop                        scenarios through cubiq_loop; exits 1 if any check fails
 *   cubiq_r37_test turn hop|leap <late_us> <lag_us>   one turn of 3 deg: "reason turned_mdeg heading_mdeg"
 *   cubiq_r37_test fuzz <seed> <n>             random gestures, invariants on every tick; exits 1 on a breach
 *   cubiq_r37_test air                         stdin: i | e (REST) | a (arm) | h <t> (arm for a HOP) | s <t> <ax> <ay> <az> <pitch> | q
 *   cubiq_r37_test zero <r36|r37> <amp_mdps> <quiet_us> <n>   zero error after rocking: "learned worst_mdps over2 over5"
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_loop.h"

#define WALL0 1796256000000000LL
#define MS 1000

static int fails;
#define CHECK(c, name) do { if (!(c)) { fails++; printf("FAIL %s\n", name); } else printf("ok   %s\n", name); } while (0)

static uint64_t rs = 88172645463325252ULL;
static uint32_t rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static int rn(int n) { return (int)(rnd() % (uint32_t)n); }

/* what really happens to the cube, in us */
typedef struct {
    int64_t late, flight;  /* release later than planned; true flight. 0: never leaves the table. < 0: never lands */
    int64_t knock;         /* HOP: the mass strikes its stop again this long after lift-off; 0 = no */
    int64_t touch_at;      /* a soft push this long after lift-off; 0 = none */
    int64_t dead_at;       /* the sensor falls silent this long after lift-off; 0 = never */
    int64_t lag;           /* the loop gets the samples this much later */
    int32_t rate, zero;    /* mdps */
    int32_t shake;         /* mdps: the table is rocked while the cube is armed ... */
    int64_t shake_left;    /* ... until this long after ARMED is entered */
} world;

static cubiq_loop L;
static world w;
static cubiq_inputs in;
static int64_t t, next_s, off_table, on_table, armed_t;
static cubiq_state last;
static cubiq_out done;
static int dones, bad_spin, seq;
static int64_t done_at;

static int truly_up(int64_t x) { return off_table >= 0 && w.flight != 0 && x >= off_table && (w.flight < 0 || x < on_table); }

static cubiq_air_sample sense(int64_t x) {
    cubiq_air_sample s = {x, 0, 0, 1000, w.zero};
    if (armed_t >= 0 && off_table < 0 && x < armed_t + w.shake_left) s.pitch_mdps += (x / 10000) % 2 ? w.shake : -w.shake / 3;
    if (off_table < 0 || w.flight == 0) return s;
    int leap = L.fsm.gesture != G_HOP;
    if (x < off_table) {
        if (leap && x >= off_table - T_LEAP_STROKE_US) s.az_mg = 6000;
        if (!leap && x >= off_table - 700) s.az_mg = 12000;
        return s;
    }
    if (truly_up(x)) {
        int64_t a = x - off_table;
        s.az_mg = 0;
        s.pitch_mdps = w.zero + (leap ? w.rate : 0);
        if (!leap && a < 700) s.az_mg = 12000;
        if (!leap && w.knock && a >= w.knock && a < w.knock + 1300) s.az_mg = 11000;
        if (w.touch_at && a >= w.touch_at && a < w.touch_at + 6000) s.ax_mg = -1500;
        return s;
    }
    if (x < on_table + 3000) s.az_mg = 15000;
    else if (leap && x < on_table + 60000) s.az_mg = 0; /* the bounce */
    return s;
}

static void boot(int air, const cubiq_air_cfg *cfg) {
    cubiq_env e;
    memset(&e, 0, sizeof e);
    e.surface_damped = 1;
    e.free_ahead_mm = 1000;
    cubiq_loop_init(&L, CUBIQ_V05, cubiq_policy_default(), &e);
    cubiq_wheel_cfg c = {1, 2800, 466250, 3000, 500, 0, 0};
    cubiq_loop_set_wheel(&L, &c);
    if (air) cubiq_loop_set_air(&L, cfg);
    cubiq_loop_set_clock(&L, WALL0, 0);
    memset(&in, 0, sizeof in);
    in.imu_still = in.sleeve_ok = 1;
    in.free_ahead_mm = 1000;
    t = next_s = 0;
    last = S_IDLE;
    dones = bad_spin = 0;
}

static void ms(void) {
    t += 1000;
    for (; next_s <= t - w.lag; next_s += 625) {
        cubiq_air_sample s = sense(next_s);
        if (w.dead_at && off_table >= 0 && next_s > off_table + w.dead_at) continue;
        cubiq_loop_imu(&L, &s, 1);
    }
    cubiq_loop_tick(&L, &in, t);
    cubiq_state s = L.fsm.state;
    if (s != last) {
        if (s == S_ARMED) armed_t = L.fsm.entry;
        if (s == S_FIRE || s == S_HOP_STROKE) {
            off_table = L.fsm.end + (s == S_FIRE ? T_LEAP_STROKE_US : 0) + w.late;
            on_table = off_table + (w.flight > 0 ? w.flight : 0);
        }
        last = s;
    }
    /* a spin-up well after the landing would be a wheel that did not notice: 14 ms = averaging, sampling, tick, margin */
    if (w.flight > 0 && off_table >= 0 && t > on_table + w.lag + 14 * MS && L.wheel_cmd && L.yaw.phase == Y_SPIN) bad_spin++;
    cubiq_out o;
    while (cubiq_loop_pop(&L, &o))
        if (o.kind == OUT_DONE) { done = o; dones++; done_at = t; }
}

/* one gesture from signal to rest; the cube starts at heading 0 and should face `aim` */
static cubiq_state act(int leap, int32_t aim) {
    char b[CUBIQ_WIRE_MAX], ts[28];
    L.fsm.n = 1; /* the trace is short: one gesture at a time */
    off_table = on_table = armed_t = -1;
    t += 700 * 1000000LL; /* past every cadence rule */
    next_s = t;
    L.heading_mdeg = CUBIQ_HEADING_UNKNOWN;
    cubiq_loop_heading_fix(&L, 0);
    cubiq_loop_heading_target(&L, aim);
    cubiq_format_ts(WALL0 + t, ts);
    ts[19] = 'Z'; ts[20] = 0;
    int n = snprintf(b, sizeof b, "{\"v\":2,\"id\":\"s%d\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":2,\"ttl_s\":600,\"not_before\":\"%s\"}",
                     ++seq, leap ? "badge_rare" : "badge_common", leap ? "leap" : "hop", ts);
    int d0 = dones;
    cubiq_loop_rx(&L, b, (size_t)n, t);
    for (int i = 0; i < 20000 && dones == d0; i++) ms();
    if (dones == d0) return S_COUNT;
    return L.fsm.state;
}

static int near_(int64_t a, int64_t b, int64_t tol) { return a - b <= tol && b - a <= tol; }
static world hop_(void) { world v = {0, 90000, 20000, 0, 0, 0, 0, 0, 0, 0}; return v; }
static world leap_(void) { world v = {0, 125200, 0, 0, 0, 0, 30000, 0, 0, 0}; return v; }
static int why(const char *s) { return L.fsm.reason && !strcmp(L.fsm.reason, s); }
static int64_t landed(void) { for (int i = L.fsm.n - 1; i > 0; i--) if (L.fsm.trace[i].s == S_LAND) return L.fsm.trace[i].t; return -1; }

static int run_loop(void) {
    boot(0, NULL);
    CHECK(L.fsm.air == NULL, "off by default");
    w = hop_();
    CHECK(act(0, 3000) == S_IDLE && L.air.phase == AIR_REST && L.air.rest_n == 0, "off: samples are ignored");
    boot(1, NULL);
    for (int v = 0; v < 2; v++) { /* what the test programs used to hand over must not matter */
        in.airborne = (uint8_t)v; in.flight_us = v ? 33333 : 0; in.contact = in.gyro_sat = (uint8_t)v; in.pitch_rate_mdps = 1234567;
        w = hop_(); w.zero = v ? 9000 : -9000;
        CHECK(act(0, 3000) == S_IDLE && !L.air.contact && done.gesture == G_HOP && done.turn_reason == YAW_R_DONE && near_(L.heading_mdeg, 3000, 30), "HOP with a turn");
        CHECK(near_(landed(), on_table, 12 * MS) && landed() >= on_table, "HOP: landing seen within 12 ms, the second knock is not one");
        w = leap_();
        CHECK(act(1, 3000) == S_IDLE && done.gesture == G_LEAP && done.turn_reason == YAW_R_DONE && near_(L.heading_mdeg, 3000, 30), "LEAP with a turn");
    }
    CHECK(near_(cubiq_air_flight_us(&L.air), 125200, 4000) && near_(cubiq_air_rate_mdps(&L.air), 30000, 50), "LEAP timed, spin right, through the loop");
    w = leap_(); w.late = 6000; w.lag = 8000;
    CHECK(act(1, 3000) == S_IDLE && done.turn_reason == YAW_R_DONE && near_(L.heading_mdeg, 3000, 30), "LEAP 6 ms late, samples 8 ms late: still turns");
    w = hop_(); w.flight = 110000;
    CHECK(act(0, 3000) == S_IDLE && near_(landed(), on_table, 12 * MS), "a HOP longer than planned ends when it lands");
    w = hop_(); w.flight = 70000;
    CHECK(act(0, 3000) == S_IDLE && near_(landed(), on_table, 12 * MS) && done.turn_reason == YAW_R_SHORT && L.heading_mdeg < 2990 && L.heading_mdeg > 2000, "a short HOP: the wheel brakes at once, the turn made is booked");
    w = hop_(); w.flight = 0;
    CHECK(act(0, 3000) == S_IDLE && why("no_liftoff") && L.heading_mdeg == 0 && done.turn_mdeg == 0 && done.turn_reason == YAW_R_NO_FLIGHT, "HOP that never left the table: no turn booked");
    w = leap_(); w.flight = 0;
    CHECK(act(1, 3000) == S_IDLE && why("no_liftoff") && L.heading_mdeg == 0 && done.turn_mdeg == 0 && L.turns_no_flight == 2, "LEAP that never left the table: no turn booked");
    w = leap_(); w.touch_at = 40000;
    CHECK(act(1, 3000) == S_IDLE && done.turn_reason == YAW_R_SHORT && L.air.contact, "a LEAP touched in the air: the wheel brakes");
    w = hop_(); w.dead_at = 90500;
    CHECK(act(0, 0) == S_IDLE && why("touched_in_flight"), "HOP, sensor silent at the landing: no hang");
    w = leap_(); w.zero = 5000; w.shake = 30000; w.shake_left = 5000;
    act(1, 0);
    CHECK(near_(cubiq_air_rate_mdps(&L.air), 30000, 50) && !L.air.contact, "rocked at first, then still: zero right, flight counts");
    w.shake_left = 1000000;
    act(1, 0);
    CHECK(L.air.contact, "still rocking when it fires: flight does not count");
    w = hop_(); w.shake = 30000; w.shake_left = 1000000;
    CHECK(act(0, 0) == S_IDLE && near_(landed(), on_table, 12 * MS), "a HOP does not mind");
    CHECK(L.fsm.illegal == 0 && L.faults == 0 && L.yaw.violations == 0 && L.turns_lost == 0 && bad_spin == 0, "no illegal state, no fault, no wheel breach");
    w = hop_(); w.flight = -1;
    CHECK(act(0, 3000) == S_SAFE_HOLD && L.fsm.fall_latch && why("flight_overrun"), "HOP over the edge: a fall");
    boot(1, &CUBIQ_AIR_DRAFT);
    in.airborne = 0;
    w = hop_();
    CHECK(act(0, 0) == S_IDLE && L.air.phase == AIR_REST, "R36's configuration leaves HOP alone");
    return fails != 0;
}

static int run_fuzz(uint64_t seed, int n) {
    long falls = 0, turned = 0, zero = 0, shorts = 0, worst = 0;
    rs ^= seed * 0x9E3779B97F4A7C15ULL;
    for (int i = 0; i < 8; i++) rnd();
    boot(1, NULL);
    for (int i = 0; i < n; i++) {
        int leap = rn(2), kind = rn(10);
        w = leap ? leap_() : hop_();
        w.late = rn(9) * 1000 - 2000;
        w.lag = rn(9) * 1000;
        w.zero = rn(16001) - 8000;
        w.rate = rn(60001) - 5000;
        w.flight = leap ? 100000 + rn(45000) : 78000 + rn(32000);
        if (!leap) w.knock = rn(4) ? 5000 + rn(25000) : 0;
        if (kind == 0) w.flight = 0;
        if (kind == 1) w.flight = -1;
        if (kind == 2) w.touch_at = 15000 + rn(50000);
        if (kind == 3) w.dead_at = 1000 + rn(130000);
        in.airborne = (uint8_t)rn(2);
        int32_t aim = rn(6001) - 3000;
        cubiq_state s = act(leap, aim);
        int fell = s == S_SAFE_HOLD;
        /* a sensor that dies in the air cannot tell a fall from a flight: SAFE_HOLD is the safe answer */
        if (s == S_COUNT || fell != (kind == 1 || (kind == 3 && fell))) { printf("BREACH %d kind %d: state %d\n", i, kind, (int)s); return 1; }
        if (kind == 0 && (L.heading_mdeg != 0 || done.turn_mdeg != 0)) { printf("BREACH %d: turn booked on the table\n", i); return 1; }
        if (kind > 3) {
            int64_t d = landed() - on_table;
            if (d < 0 || d > w.lag + 12 * MS) { printf("BREACH %d: landing off by %lld us\n", i, (long long)d); return 1; }
            if (d > worst) worst = (long)d;
            if (done.turn_reason == YAW_R_DONE) turned++;
            if (done.turn_reason == YAW_R_SHORT) shorts++;
        }
        zero += kind == 0;
        if (fell) { falls++; if (cubiq_loop_self_test(&L) != 0) { printf("BREACH %d: self test\n", i); return 1; } }
        if (L.fsm.illegal || L.faults || L.yaw.violations || L.turns_lost || bad_spin) { printf("BREACH %d: invariant (bad_spin %d)\n", i, bad_spin); return 1; }
    }
    printf("ok %d gestures: %ld turns done, %ld cut short, %ld falls, %ld never left, landing seen within %ld us\n", n, turned, shorts, falls, zero, worst);
    return 0;
}

static int run_air(void) {
    cubiq_air a;
    char l[200];
    long long x;
    long ax, ay, az, g;
    cubiq_air_init(&a, &CUBIQ_AIR_R37);
    while (fgets(l, sizeof l, stdin)) {
        if (l[0] == 'i') cubiq_air_init(&a, &CUBIQ_AIR_R37);
        else if (l[0] == 'e') cubiq_air_rest(&a);
        else if (l[0] == 'a') cubiq_air_arm(&a);
        else if (sscanf(l, "h %lld", &x) == 1) cubiq_air_arm_hop(&a, x);
        else if (l[0] == 'q')
            printf("%d %d %d %d %lld %lld\n", a.phase == AIR_DONE, cubiq_air_untouched(&a), cubiq_air_left(&a), a.contact, a.phase == AIR_DONE ? (long long)a.landing_us : -1LL,
                   a.rest_n ? (long long)(a.rest_sum / a.rest_n) : 0LL);
        else if (sscanf(l, "s %lld %ld %ld %ld %ld", &x, &ax, &ay, &az, &g) == 5) {
            cubiq_air_sample v = {x, (int32_t)ax, (int32_t)ay, (int32_t)az, (int32_t)g};
            cubiq_air_step(&a, &v);
        }
    }
    return 0;
}

static double uni(void) { return (rnd() % 1000003 + 0.5) / 1000003.0; }

static int run_zero(const char *cfg, double amp, int64_t quiet, int n) {
    int learned = 0, o2 = 0, o5 = 0;
    double worst = 0;
    for (int i = 0; i < n; i++) {
        cubiq_air a;
        cubiq_air_init(&a, strcmp(cfg, "r36") ? &CUBIQ_AIR_R37 : &CUBIQ_AIR_DRAFT);
        cubiq_air_rest(&a);
        double hz = 1 + 7 * uni(), ph = 6.2831853 * uni(), z = 16000 * uni() - 8000;
        int64_t len = 50000 + (int64_t)(950000 * uni());      /* armed 0.05 to 1 s */
        if (len < quiet + 10000) len = quiet + 10000;
        for (int64_t x = 0; x < len; x += 625) {
            double g = z + 120 * sqrt(-2 * log(uni())) * cos(6.2831853 * uni());
            if (x < len - quiet) g += amp * sin(6.2831853 * hz * (double)x * 1e-6 + ph);
            cubiq_air_sample s = {x, 0, 0, 1000, (int32_t)lrint(g)};
            cubiq_air_step(&a, &s);
        }
        cubiq_air_arm(&a);
        if (a.contact) continue;
        learned++;
        double e = fabs((double)a.rest_sum / a.rest_n - z);
        if (e > worst) worst = e;
        o2 += e > 2000;
        o5 += e > 5000;
    }
    printf("%d %.0f %d %d\n", learned, worst, o2, o5);
    return 0;
}

int main(int argc, char **argv) {
    if (argc == 2 && !strcmp(argv[1], "loop")) return run_loop();
    if (argc == 2 && !strcmp(argv[1], "air")) return run_air();
    if (argc == 4 && !strcmp(argv[1], "fuzz")) return run_fuzz(strtoull(argv[2], NULL, 10), atoi(argv[3]));
    if (argc == 6 && !strcmp(argv[1], "zero")) return run_zero(argv[2], atof(argv[3]), atol(argv[4]), atoi(argv[5]));
    if (argc == 5 && !strcmp(argv[1], "turn")) {
        int leap = !strcmp(argv[2], "leap");
        boot(1, NULL);
        w = leap ? leap_() : hop_();
        w.late = atol(argv[3]);
        w.lag = atol(argv[4]);
        act(leap, 3000);
        printf("%s %d %d\n", cubiq_yaw_reason_name((cubiq_yaw_reason)done.turn_reason), done.turn_mdeg, L.heading_mdeg);
        return 0;
    }
    fprintf(stderr, "usage: %s loop | air | turn hop|leap <late_us> <lag_us> | fuzz <seed> <n> | zero <r36|r37> <amp> <quiet_us> <n>\n", argv[0]);
    return 2;
}
