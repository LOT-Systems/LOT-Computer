/*
 * CUBIQ(tm) — host test driver for R35: the cube corrects its own arming (cubiq_trim) and its FSM hook-up.
 *   cubiq_r35_test trim     commands on stdin: r <used_ppm> <rate_mdps> <flight_us> <sat> <contact> | d | q
 *   cubiq_r35_test consts   the draft configuration, one line
 *   cubiq_r35_test fsm      scenarios; exits 1 if any check fails
 */
#include <math.h>
#include <stdio.h>
#include <string.h>

#include "cubiq_fsm.h"

static int fails;
#define CHECK(c, name) do { if (!(c)) { fails++; printf("FAIL %s\n", name); } else printf("ok   %s\n", name); } while (0)

static int run_trim(void) {
    cubiq_trim m;
    cubiq_trim_init(&m, NULL);
    char line[256];
    while (fgets(line, sizeof line, stdin)) {
        if (line[0] == 'r') {
            long used, rate;
            long long fl;
            int sat, contact;
            if (sscanf(line + 1, "%ld %ld %lld %d %d", &used, &rate, &fl, &sat, &contact) != 5) { puts("bad"); continue; }
            printf("rec %d\n", cubiq_trim_record(&m, (int32_t)used, (int32_t)rate, (int64_t)fl, sat, contact));
        } else if (line[0] == 'd') {
            cubiq_trim_init(&m, NULL);
            puts("reset");
        } else if (line[0] == 'q') {
            printf("q %ld\n", (long)cubiq_trim_ppm(&m));
        }
    }
    return 0;
}

static int64_t armed_us; /* how long the cam really ran for the last throw */
static double strength = 1.0; /* the simulated unit */

/* one gesture from IDLE to rest. The flight a LEAP makes follows from the arming the FSM chose. */
static cubiq_gesture throw_(cubiq_fsm *f, int v1, cubiq_gesture g, int32_t mm, int32_t stride_um, int32_t rate, int32_t free_mm, int64_t flight) {
    cubiq_plan p;
    cubiq_inputs in;
    memset(&p, 0, sizeof p);
    memset(&in, 0, sizeof in);
    p.gesture = g;
    p.v1 = (uint8_t)v1;
    p.range_mm = mm;
    p.runway_hop_mm = 20;
    p.runway_leap_mm = 60;
    p.runway_jump_mm = 200;
    in.imu_still = in.sleeve_ok = 1;
    in.free_ahead_mm = free_mm;
    in.pitch_rate_mdps = rate;
    in.flight_us = 1;
    if (cubiq_fsm_start_stride(f, &p, &in, stride_um) != 0) return G_NONE;
    armed_us = 0;
    int64_t t = f->t;
    for (int i = 0; i < 40000 && !(cubiq_fsm_at_rest(f) && i > 0); i++) {
        if (f->cam > 0) armed_us = f->cam;
        double full = v1 ? T_ARM_LEAP_V1_US : T_ARM_LEAP_V0_US;
        in.flight_us = flight > 0 ? flight : f->gesture == G_LEAP ? (int64_t)(125200.0 * sqrt(strength * (double)armed_us / full)) + 1 : 200000;
        t += 1000;
        cubiq_fsm_poll(f, &in, t);
    }
    return f->gesture;
}

static int near_(int64_t a, double b) { return fabs((double)a - b) <= b * 2e-4 + 2; }

static int run_fsm(void) {
    static cubiq_fsm f;
    static cubiq_g12s g;
    static cubiq_trim m;
    const int32_t OK = 40000;
    cubiq_trim_init(&m, NULL);
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    CHECK(f.trim == NULL && f.trim_ppm == CUBIQ_TRIM_ONE, "off by default");
    strength = 1.1;
    for (int i = 0; i < 6; i++) throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(armed_us == T_ARM_LEAP_V1_US && m.count == 0, "off: arms to the fixed level, learns nothing");

    f.trim = &m;
    int same = 1;
    for (int i = 0; i < 5; i++) { throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0); same &= armed_us == T_ARM_LEAP_V1_US; }
    CHECK(same && m.count == 5, "on: the first five LEAPs are thrown as built");
    throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(near_(armed_us, T_ARM_LEAP_V1_US / 1.1), "sixth LEAP: 10 % strong spring armed 1/1.1");
    int64_t first = armed_us;
    for (int i = 0; i < 50; i++) throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(near_(armed_us, (double)first), "50 more LEAPs: the correction does not creep");
    throw_(&f, 1, G_LEAP, 0, 20000, OK, 500, 0);
    CHECK(near_(armed_us, T_ARM_LEAP_V1_US / 2.2), "a 20 mm stride is corrected too");
    uint8_t h = m.head;
    throw_(&f, 1, G_LEAP, 0, 20000, OK, 500, 125200);
    CHECK(m.head == h, "a stride is not a sample");
    throw_(&f, 1, G_LEAP, 0, 30000, OK, 40, 0); /* only 20 mm fit: partial decock */
    CHECK(near_(armed_us, T_ARM_LEAP_V1_US / 2.2), "a shortened stride ends at the corrected level");
    strength = 0.99;
    for (int i = 0; i < 3; i++) throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(near_(armed_us, T_ARM_LEAP_V1_US / 0.99), "a spring that loses 10 % is followed after three LEAPs");

    h = m.head;
    throw_(&f, 1, G_LEAP, 0, 0, 150000, 500, 112000);
    CHECK(m.head == h, "slipping tip (short flight, fast spin): not a sample");

    /* long jumps, with the two-sided G12 record filled by hand */
    cubiq_g12s_reset(&g);
    f.g12s = &g;
    for (int i = 0; i < 5; i++) cubiq_g12s_record(&g, G12_LEAP, 45000, 112000, 0, 0);
    int32_t c = cubiq_trim_ppm(&m);
    CHECK(throw_(&f, 1, G_JUMP, 150, 0, OK, 500, 230148) == G_JUMP && near_(armed_us, (double)T_ARM_J150_US * c / 1e6), "JUMP 150: corrected");
    CHECK(throw_(&f, 1, G_JUMP, 200, 0, OK, 500, 265752) == G_JUMP && near_(armed_us, (double)T_ARM_J200_US * c / 1e6 * 0.93), "JUMP 200: corrected, and 7 % less");
    throw_(&f, 1, G_JUMP, 200, 0, OK, 100, 0);
    CHECK(near_(armed_us, (double)T_ARM_LEAP_V1_US * c / 1e6), "JUMP without room: decocks to the corrected LEAP level");
    strength = 0.7;
    for (int i = 0; i < 8; i++) throw_(&f, 1, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(near_(armed_us, T_ARM_LEAP_V1_US * 1.2), "a very weak spring: held at the +20 % limit");
    throw_(&f, 1, G_JUMP, 200, 0, OK, 500, 265752);
    CHECK(f.gesture == G_JUMP && f.range_mm == 200 && armed_us == T_ARM_J200_US, "never past the cam's travel");

    cubiq_inputs drop;
    memset(&drop, 0, sizeof drop);
    drop.fall = 1;
    cubiq_fsm_poll(&f, &drop, f.t + 1000);
    CHECK(m.count == 0 && cubiq_trim_ppm(&m) == CUBIQ_TRIM_ONE, "a fall: learn again");

    cubiq_trim_init(&m, NULL);
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    f.trim = &m;
    strength = 0.9;
    for (int i = 0; i < 12; i++) throw_(&f, 0, G_LEAP, 0, 0, OK, 500, 0);
    CHECK(armed_us == T_ARM_LEAP_V0_US && near_(m.strength[0], 0.9e6), "v.0 snail cam: a weak spring cannot be armed past the top");
    CHECK(f.illegal == 0, "no illegal state change");
    return fails != 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "trim") == 0) return run_trim();
    if (argc >= 2 && strcmp(argv[1], "fsm") == 0) return run_fsm();
    if (argc >= 2 && strcmp(argv[1], "consts") == 0) {
        const cubiq_trim_cfg *c = &CUBIQ_TRIM_DRAFT;
        printf("%ld %ld %ld %ld %ld %ld %ld %ld\n", (long)c->usual_us, (long)c->min_us, (long)c->max_us, (long)c->spin_lo_mdps,
               (long)c->spin_hi_mdps, (long)c->lo_ppm, (long)c->hi_ppm, (long)c->j200_ppm);
        return 0;
    }
    fprintf(stderr, "usage: %s trim | fsm | consts\n", argv[0]);
    return 2;
}
