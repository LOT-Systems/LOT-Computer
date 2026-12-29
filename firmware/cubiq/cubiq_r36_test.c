/*
 * CUBIQ(tm) — host test driver for R36: lift-off and landing from samples (cubiq_air) and its FSM hook-up.
 *   cubiq_r36_test air      stdin: i (init) | e (REST) | a (arm) | s <t> <ax> <ay> <az> <pitch> ; prints the state on 'q'
 *   cubiq_r36_test old <flight_us> <late_us>   what the FSM WITHOUT cubiq_air learns from five LEAPs of this flight
 *   cubiq_r36_test fsm      scenarios; exits 1 if any check fails
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"

static int fails;
#define CHECK(c, name) do { if (!(c)) { fails++; printf("FAIL %s\n", name); } else printf("ok   %s\n", name); } while (0)

static int run_air(void) {
    cubiq_air a;
    cubiq_air_init(&a, NULL);
    char l[200];
    while (fgets(l, sizeof l, stdin)) {
        cubiq_air_sample s;
        long long t;
        long x, y, z, g;
        if (l[0] == 'i') cubiq_air_init(&a, NULL);
        else if (l[0] == 'e') cubiq_air_rest(&a);
        else if (l[0] == 'a') cubiq_air_arm(&a);
        else if (l[0] == 'q')
            printf("%d %d %lld %ld %d %d\n", (int)a.phase, cubiq_air_airborne(&a), (long long)cubiq_air_flight_us(&a), (long)cubiq_air_rate_mdps(&a), a.saturated, a.contact);
        else if (sscanf(l + 1, "%lld %ld %ld %ld %ld", &t, &x, &y, &z, &g) == 5) {
            s.t_us = t; s.ax_mg = (int32_t)x; s.ay_mg = (int32_t)y; s.az_mg = (int32_t)z; s.pitch_mdps = (int32_t)g;
            cubiq_air_step(&a, &s);
        }
    }
    return 0;
}

/* one throw as the table and the sensor see it. Times in us after the planned end of FIRE. */
typedef struct {
    int64_t late, flight;    /* release later than planned; true flight. flight < 0: never lands; 0: never leaves */
    int32_t rate, zero;      /* mdps; the sensor reads rate + zero */
    int64_t touch_at;        /* a soft push this long after lift-off, 0 = none */
    int caught;              /* the soft push does not end */
    int64_t dead_at;         /* the sensor stops this long after lift-off, 0 = never */
    int64_t lag;             /* the loop reads the samples this much later */
} toss;

static cubiq_air_sample sense(const toss *k, int64_t t, int64_t fire_end) {
    cubiq_air_sample s = {t, 0, 0, 1000, k->zero};
    int64_t up = fire_end + k->late, off = up + T_LEAP_STROKE_US, down = off + k->flight;
    if (fire_end < 0 || t < up) return s;
    if (k->flight == 0) return s;
    if (t < off) { s.az_mg = 6000; s.pitch_mdps = k->zero + (int32_t)(k->rate * (t - up) / T_LEAP_STROKE_US); return s; }
    s.pitch_mdps = k->rate + k->zero;
    if (k->flight < 0 || t < down) {
        s.az_mg = 0;
        if (k->touch_at && t >= off + k->touch_at && (k->caught || t < off + k->touch_at + 6000)) s.ax_mg = -1500;
        return s;
    }
    s.pitch_mdps = k->zero;
    if (t < down + 3000) s.az_mg = 15000;
    else if (t < down + 60000) s.az_mg = 0; /* the bounce */
    return s;
}

static cubiq_fsm f;
static cubiq_air air;
static cubiq_trim trim;
static cubiq_g12s g12s;
static int64_t last_flight, rest_after;

static cubiq_state throw_(cubiq_gesture g, const toss *k) {
    cubiq_plan p;
    cubiq_inputs in;
    memset(&p, 0, sizeof p);
    memset(&in, 0, sizeof in);
    p.gesture = g;
    p.v1 = 1;
    p.range_mm = 200;
    p.runway_hop_mm = 20;
    p.runway_leap_mm = 60;
    p.runway_jump_mm = 200;
    in.imu_still = in.sleeve_ok = 1;
    in.free_ahead_mm = 500;
    /* what R12-R35 took from here must not matter any more */
    in.pitch_rate_mdps = 1234567;
    in.flight_us = f.air ? 77777 : 0;
    in.contact = in.gyro_sat = f.air != NULL;
    if (cubiq_fsm_start(&f, &p, &in) != 0) return S_COUNT;
    int64_t t = f.t, next = t, fire_end = -1, land = -1;
    for (int i = 0; i < 20000 && !(cubiq_fsm_at_rest(&f) && i > 0); i++) {
        t += 1000;
        for (; next <= t - k->lag; next += 625) {
            cubiq_air_sample s = sense(k, next, fire_end);
            if (k->dead_at && fire_end >= 0 && next > fire_end + k->late + T_LEAP_STROKE_US + k->dead_at) continue;
            if (f.air) cubiq_air_step(f.air, &s);
        }
        in.airborne = g == G_HOP ? 0 : fire_end >= 0 && t >= fire_end + k->late + T_LEAP_STROKE_US && t < fire_end + k->late + T_LEAP_STROKE_US + k->flight;
        cubiq_fsm_poll(&f, &in, t);
        if (f.state == S_FIRE) fire_end = f.end;
        if (f.state == S_RESET && land < 0) land = t;
    }
    last_flight = f.air ? cubiq_air_flight_us(f.air) : 0;
    rest_after = land - (fire_end + k->late + T_LEAP_STROKE_US + k->flight);
    return f.state;
}

static void fresh(int with_air) {
    cubiq_air_init(&air, NULL);
    cubiq_trim_init(&trim, NULL);
    cubiq_g12s_reset(&g12s);
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    f.trim = &trim;
    f.g12s = &g12s;
    f.air = with_air ? &air : NULL;
}

static int near_(int64_t a, int64_t b, int64_t tol) { return a - b <= tol && b - a <= tol; }

static int run_fsm(void) {
    const toss ok = {0, 125200, 30000, 0, 0, 0, 0, 0};
    toss k;
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    CHECK(f.air == NULL, "off by default");
    fresh(1);
    CHECK(throw_(G_LEAP, &ok) == S_IDLE && near_(last_flight, 125200, 4000) && trim.count == 1 && g12s.count == 1, "a clean LEAP: timed and recorded");
    CHECK(near_(g12s.rate[0], 30000, 50), "spin from the samples, not from the inputs");
    CHECK(rest_after >= 0 && rest_after < 20000, "landing known within 20 ms");
    int64_t a = last_flight;
    k = ok; k.late = 9000;
    throw_(G_LEAP, &k);
    CHECK(near_(last_flight, a, 700), "a release 9 ms late does not change the flight time");
    k = ok; k.lag = 12000;
    throw_(G_LEAP, &k);
    CHECK(near_(last_flight, a, 700), "samples read 12 ms late do not change the flight time");
    k = ok; k.flight = 105000;
    throw_(G_LEAP, &k);
    CHECK(near_(a - last_flight, 20200, 700), "a flight 20 ms shorter reads 20 ms shorter");
    k = ok; k.zero = 9000;
    throw_(G_LEAP, &k);
    CHECK(near_(g12s.rate[4], 30000, 50), "a gyroscope 9 deg/s off zero is corrected");
    int n = trim.count, h = g12s.head;
    k = ok; k.touch_at = 60000;
    CHECK(throw_(G_LEAP, &k) == S_IDLE && f.last_g12 == G12_REFUSED_CONTACT && trim.head == n % 5 && g12s.head == h, "a soft touch: refused by both");
    k.caught = 1; k.flight = -1;
    CHECK(throw_(G_LEAP, &k) == S_IDLE && f.reason && !strcmp(f.reason, "touched_in_flight") && !f.fall_latch, "caught in the air: no fall, nothing learned");
    k = ok; k.flight = 0;
    CHECK(throw_(G_LEAP, &k) == S_IDLE && f.reason && !strcmp(f.reason, "no_liftoff") && g12s.head == h, "never left the table: nothing learned");
    k = ok; k.dead_at = 126500; /* silent just after the landing began */
    CHECK(throw_(G_LEAP, &k) == S_IDLE && f.reason && !strcmp(f.reason, "touched_in_flight") && g12s.head == h, "sensor falls silent at the landing: no hang, nothing learned");
    k = ok; k.rate = 2100000;
    throw_(G_LEAP, &k);
    CHECK(g12s.range_mm[h] == 0 && g12s.head != h, "saturated gyroscope: counts against the cube");
    k = ok; k.flight = 291800;
    fresh(1);
    for (int i = 0; i < 5; i++) throw_(G_LEAP, &ok);
    for (int i = 0; i < 5; i++) g12s.range_mm[i] = 200;
    CHECK(throw_(G_JUMP, &k) == S_IDLE && f.gesture == G_JUMP && near_(last_flight, 291800, 4000), "a JUMP: longer than planned, still timed");
    fresh(1);
    throw_(G_LEAP, &ok);
    int64_t hop = 0;
    throw_(G_HOP, &ok);
    for (int i = 1; i < f.n; i++)
        if (f.trace[i].s == S_LAND) hop = f.trace[i].t - f.trace[i - 1].t; /* the last one is the HOP's */
    CHECK(f.gesture == G_HOP && hop == 77777, "HOP is as before: its flight comes from the inputs");
    k = ok; k.flight = -1;
    CHECK(throw_(G_LEAP, &k) == S_SAFE_HOLD && f.fall_latch && trim.count == 0 && g12s.count == 0, "over the edge: fall, both records cleared");
    fresh(1);
    for (int i = 0; i < 5; i++) throw_(G_LEAP, &ok);
    k.touch_at = 60000;
    CHECK(throw_(G_LEAP, &k) == S_SAFE_HOLD && f.fall_latch && trim.count == 0, "touched, then over the edge: still a fall");
    CHECK(f.illegal == 0, "no illegal state change");
    return fails != 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "air") == 0) return run_air();
    if (argc >= 2 && strcmp(argv[1], "fsm") == 0) return run_fsm();
    if (argc >= 4 && strcmp(argv[1], "old") == 0) {
        toss k = {atol(argv[3]), atol(argv[2]), 0, 0, 0, 0, 0, 0};
        fresh(0);
        for (int i = 0; i < 5; i++) {
            /* the spin the FSM reads must be a sound one, or nothing is recorded */
            cubiq_trim_cfg c = trim.cfg;
            c.spin_lo_mdps = INT32_MIN;
            c.spin_hi_mdps = INT32_MAX;
            trim.cfg = c;
            throw_(G_LEAP, &k);
        }
        printf("%d %ld\n", trim.count, (long)trim.strength[0]);
        return 0;
    }
    fprintf(stderr, "usage: %s air | old <flight_us> <late_us> | fsm\n", argv[0]);
    return 2;
}
