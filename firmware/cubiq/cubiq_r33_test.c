/*
 * CUBIQ(tm) — host test driver for R33: the two-sided G12 rule (v0.2 draft) and its FSM hook-up.
 *   cubiq_r33_test g12s     commands on stdin: r <kind> <rate_mdps> <flight_us> <sat> <contact> | d | q
 *   cubiq_r33_test consts   the windows, one line per gesture
 *   cubiq_r33_test fsm      scenarios; exits 1 if any check fails
 */
#include <stdio.h>
#include <string.h>

#include "cubiq_fsm.h"

static int fails;
#define CHECK(c, name) do { if (!(c)) { fails++; printf("FAIL %s\n", name); } else printf("ok   %s\n", name); } while (0)

static int run_g12s(void) {
    cubiq_g12s g;
    cubiq_g12s_reset(&g);
    char line[256];
    while (fgets(line, sizeof line, stdin)) {
        if (line[0] == 'r') {
            int kind, sat, contact;
            long rate;
            long long fl;
            if (sscanf(line + 1, "%d %ld %lld %d %d", &kind, &rate, &fl, &sat, &contact) != 5) { puts("bad"); continue; }
            printf("rec %d\n", (int)cubiq_g12s_record(&g, (cubiq_g12_flight)kind, (int32_t)rate, (int64_t)fl, sat, contact));
        } else if (line[0] == 'd') {
            cubiq_g12s_reset(&g);
            puts("reset");
        } else if (line[0] == 'q') {
            const char *why;
            int32_t mm = cubiq_g12s_allowed_mm(&g, &why);
            printf("q %ld %s\n", (long)mm, why ? why : "-");
        }
    }
    return 0;
}

static cubiq_inputs calm(int32_t rate, int64_t flight) {
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1;
    in.sleeve_ok = 1;
    in.free_ahead_mm = 500;
    in.pitch_rate_mdps = rate;
    in.flight_us = flight;
    return in;
}

/* one gesture from IDLE to rest; returns the gesture that was really thrown */
static cubiq_gesture throw_(cubiq_fsm *f, cubiq_gesture g, int32_t mm, int32_t stride_um, cubiq_inputs in) {
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = g;
    p.v1 = 1;
    p.range_mm = mm;
    p.runway_hop_mm = 20;
    p.runway_leap_mm = 60;
    p.runway_jump_mm = 200;
    if (cubiq_fsm_start_stride(f, &p, &in, stride_um) != 0) return G_NONE;
    cubiq_gesture thrown = f->gesture;
    int64_t t = f->t;
    for (int i = 0; i < 40000 && !(cubiq_fsm_at_rest(f) && i > 0); i++) { t += 1000; cubiq_fsm_poll(f, &in, t); }
    return thrown;
}

static int32_t mid(int kind) {
    return (CUBIQ_G12S_WINDOW[kind][1].lo_mdps + CUBIQ_G12S_WINDOW[kind][1].hi_mdps) / 2;
}

static int run_fsm(void) {
    static cubiq_fsm f;
    static cubiq_g12 old;
    static cubiq_g12s g;
    const int64_t LEAP = 112000;
    const char *why;

    cubiq_g12_reset(&old);
    cubiq_fsm_init(&f, &old, NULL, NULL);
    CHECK(f.g12s == NULL, "off by default");
    f.t = 0;
    for (int i = 0; i < 5; i++) throw_(&f, G_LEAP, 0, 0, calm(0, 118848));
    CHECK(old.count == 5 && throw_(&f, G_JUMP, 200, 0, calm(0, T_FLIGHT_J200_US)) == G_JUMP, "off: v0.1 lets a cube that reads zero jump");

    cubiq_g12s_reset(&g);
    cubiq_fsm_init(&f, &old, NULL, NULL);
    f.g12s = &g;
    CHECK(throw_(&f, G_JUMP, 200, 0, calm(mid(0), LEAP)) == G_LEAP, "on: no record, JUMP becomes LEAP");
    for (int i = 0; i < 4; i++) throw_(&f, G_LEAP, 0, 0, calm(mid(0), LEAP));
    CHECK(g.count == 5, "the substituted LEAP counted as a sample");
    CHECK(throw_(&f, G_JUMP, 200, 0, calm(mid(2), T_FLIGHT_J200_US)) == G_JUMP && f.range_mm == 200, "on: a well aimed cube jumps 200 mm");
    CHECK(f.last_g12 == G12_ACCEPTED && cubiq_g12s_allowed_mm(&g, &why) == 200, "a good JUMP is judged by the JUMP window");
    throw_(&f, G_LEAP, 0, 0, calm(0, LEAP));
    CHECK(cubiq_g12s_allowed_mm(&g, &why) == 0 && throw_(&f, G_JUMP, 150, 0, calm(mid(0), LEAP)) == G_LEAP, "on: one LEAP that reads zero blocks the JUMP");
    for (int i = 0; i < 5; i++) throw_(&f, G_LEAP, 0, 0, calm(mid(0), LEAP));
    int before = g.head;
    throw_(&f, G_LEAP, 0, 38000, calm(0, LEAP));
    CHECK(g.head == before, "a stride is not a sample");
    int32_t edge = CUBIQ_G12S_WINDOW[0][0].lo_mdps;
    throw_(&f, G_LEAP, 0, 0, calm(edge, LEAP));
    CHECK(throw_(&f, G_JUMP, 200, 0, calm(mid(1), T_FLIGHT_J150_US)) == G_JUMP && f.range_mm == 150, "on: a borderline LEAP caps 200 to 150 mm");
    cubiq_inputs drop = calm(0, 0);
    drop.fall = 1;
    cubiq_fsm_poll(&f, &drop, f.t + 1000);
    CHECK(g.count == 0, "a fall clears the record");
    return fails != 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "g12s") == 0) return run_g12s();
    if (argc >= 2 && strcmp(argv[1], "fsm") == 0) return run_fsm();
    if (argc >= 2 && strcmp(argv[1], "consts") == 0) {
        for (int k = 0; k < 3; k++)
            printf("%ld %ld %ld %ld %ld %ld\n", (long)CUBIQ_G12S_WINDOW[k][0].lo_mdps, (long)CUBIQ_G12S_WINDOW[k][0].hi_mdps,
                   (long)CUBIQ_G12S_WINDOW[k][1].lo_mdps, (long)CUBIQ_G12S_WINDOW[k][1].hi_mdps, (long)CUBIQ_G12S_FLIGHT_US[k][0],
                   (long)CUBIQ_G12S_FLIGHT_US[k][1]);
        return 0;
    }
    fprintf(stderr, "usage: %s g12s | fsm | consts\n", argv[0]);
    return 2;
}
