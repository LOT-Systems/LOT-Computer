/*
 * CUBIQ(tm) R16 — FSM v0.5 turn-hop: limits, scenarios and invariant fuzz for cubiq_yaw.c driven by the
 * unchanged FSM v0.4.1 (cubiq_fsm.c). Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md.
 *
 *     cubiq_r16_test limits            JSON lines: flight -> physics limit (Python cross-checks them)
 *     cubiq_r16_test scenarios         JSON lines: s1-s10
 *     cubiq_r16_test fuzz N [seed]     JSON summary of Y1-Y6 over N random gestures
 * Exit 0 only if every check passes.
 */
#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_g12.h"
#include "cubiq_yaw.h"

static int FAILS = 0;
#define CHECK(c, ...)                                                                                     \
    do {                                                                                                  \
        if (!(c)) {                                                                                       \
            FAILS++;                                                                                      \
            fprintf(stderr, "FAIL %s:%d: ", __FILE__, __LINE__);                                          \
            fprintf(stderr, __VA_ARGS__);                                                                 \
            fprintf(stderr, "\n");                                                                        \
        }                                                                                                 \
    } while (0)

typedef struct {
    cubiq_fsm f;
    cubiq_yaw y;
    cubiq_g12 g;
    cubiq_inputs in;
    int64_t fall_from, fall_to;  /* in.fall = 1 inside [from, to) */
    int64_t lift_from;           /* in.lifted from here on (-1 never) */
    int y1, y3, y5, cmd_ticks, brake_ticks, max_abs_cmd;
    int flew;                    /* entered FLIGHT */
    cubiq_gesture flown;         /* gesture at FLIGHT entry */
    int64_t t_safe;
    int cmd_after_safe_spin;     /* spin-up torque after SAFE_HOLD entry (Y4) */
} H;

static void hook(void *ctx, cubiq_fsm *f, cubiq_state s) {
    H *h = (H *)ctx;
    cubiq_yaw_on_enter(&h->y, f, s);
    if (s == S_FLIGHT) { h->flew = 1; h->flown = f->gesture; }
    if (s == S_SAFE_HOLD && h->t_safe < 0) h->t_safe = f->t;
}

static void h_init(H *h, int v1, int g12_ok) {
    memset(h, 0, sizeof *h);
    cubiq_g12_reset(&h->g);
    if (g12_ok)
        for (int i = 0; i < 5; i++) cubiq_g12_record(&h->g, G12_LEAP, 1000, CUBIQ_G12_T_LEAP_US, 0, 0);
    cubiq_fsm_init(&h->f, v1 ? &h->g : NULL, hook, h);
    cubiq_yaw_init(&h->y);
    h->in.imu_still = 1;
    h->in.sleeve_ok = 1;
    h->in.free_ahead_mm = 500;
    h->fall_from = h->fall_to = -1;
    h->lift_from = -1;
    h->t_safe = -1;
    h->flown = G_NONE;
}

static int airborne_at(const H *h, int64_t t) {
    if (h->f.state != S_FLIGHT) return 0;
    if (t < h->f.liftoff) return 0;
    return t < h->f.liftoff + h->f.flight_true;
}

/* run until the FSM is at rest and the wheel is stopped, or t_max */
static void h_run(H *h, int64_t t0, int64_t t_max) {
    for (int64_t t = t0; t <= t_max; t += 1000) {
        h->in.fall = (h->fall_from >= 0 && t >= h->fall_from && t < h->fall_to);
        h->in.lifted = (h->lift_from >= 0 && t >= h->lift_from);
        cubiq_fsm_poll(&h->f, &h->in, t);
        int air = airborne_at(h, t);
        int64_t w0, th0;
        cubiq_yaw_state_at(&h->y, t, &w0, &th0);
        int32_t cmd = cubiq_yaw_poll(&h->y, &h->f, air, t);
        int a = cmd < 0 ? -cmd : cmd;
        if (a > h->max_abs_cmd) h->max_abs_cmd = a;
        if (a > YAW_T_MAX_UNM) h->y3++;
        if (cmd != 0) {
            h->cmd_ticks++;
            int spin = (w0 == 0) || ((w0 > 0) == (cmd > 0)); /* speeds |w| up, or starts it */
            if (spin) {
                int in_window = h->y.t_off < 0 && t >= h->y.t_start && t < h->y.t_mid;
                if (h->f.state != S_FLIGHT || !in_window || !air) h->y1++;
                if (h->t_safe >= 0 && t >= h->t_safe) h->cmd_after_safe_spin++;
            } else {
                h->brake_ticks++;
            }
            if (h->f.state == S_SETTLE || h->f.state == S_NUDGE) h->y5++;
        }
        if (cubiq_fsm_at_rest(&h->f) && h->y.phase == Y_OFF && t > t0 + 1000) {
            /* at rest: one more poll so a just-finished brake is booked */
            break;
        }
    }
}

static cubiq_plan mkplan(cubiq_gesture g, int v1, int32_t range) {
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = g;
    p.v1 = (uint8_t)v1;
    p.range_mm = range;
    p.runway_hop_mm = 20;
    p.runway_leap_mm = 60;
    p.runway_jump_mm = 200;
    return p;
}

static void print_turn(const char *name, const H *h, int32_t req) {
    int64_t w, th;
    cubiq_yaw_state_at(&h->y, h->f.t + 10000000, &w, &th);
    printf("{\"s\":\"%s\",\"flown\":%d,\"req\":%" PRId32 ",\"limit\":%" PRId32 ",\"plan\":%" PRId32
           ",\"achieved\":%" PRId32 ",\"reason\":\"%s\",\"torque\":%" PRId32 ",\"peak_rpm\":%" PRId32
           ",\"td_rate_mdps\":%" PRId32 ",\"t_start\":%" PRId64 ",\"t_end\":%" PRId64 ",\"liftoff\":%" PRId64
           ",\"flight_nom\":%" PRId64 ",\"flight_true\":%" PRId64 ",\"w_final\":%" PRId64 ",\"y1\":%d,\"y3\":%d,\"y5\":%d"
           ",\"viol\":%d,\"state\":\"%s\",\"max_cmd\":%d}\n",
           name, h->flew ? (int)h->flown : -1, req, h->y.limit_mdeg, h->y.plan_mdeg, h->y.achieved_mdeg,
           cubiq_yaw_reason_name(h->y.reason), h->y.torque_unm, h->y.peak_rpm, h->y.td_rate_mdps, h->y.t_start,
           h->y.t_end, h->f.liftoff, h->f.flight_nom, h->f.flight_true, w, h->y1, h->y3, h->y5, h->y.violations,
           cubiq_state_name(h->f.state), h->max_abs_cmd);
}

static void inv(const H *h, const char *name) {
    int64_t w, th;
    cubiq_yaw_state_at(&h->y, h->f.t + 10000000, &w, &th);
    CHECK(h->y1 == 0, "%s: Y1 spin-up outside the window (%d ticks)", name, h->y1);
    CHECK(h->y3 == 0 && h->max_abs_cmd <= YAW_T_MAX_UNM, "%s: Y3 torque above limit", name);
    CHECK(h->y5 == 0, "%s: Y5 torque during SETTLE/NUDGE", name);
    CHECK(h->y.violations == 0, "%s: region self-check %d", name, h->y.violations);
    CHECK(w == 0, "%s: Y2 wheel not at rest at the end (w=%" PRId64 ")", name, w);
    CHECK(h->cmd_after_safe_spin == 0, "%s: Y4 spin-up after SAFE_HOLD", name);
    CHECK(h->y.phase == Y_OFF, "%s: region not OFF at the end (%d)", name, (int)h->y.phase);
}

static int32_t iabs32(int32_t v) { return v < 0 ? -v : v; }

static void scenarios(void) {
    H h;
    cubiq_plan p;
    /* s1: HOP + 5 deg */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    cubiq_yaw_request(&h.y, 5000);
    CHECK(cubiq_fsm_start(&h.f, &p, &h.in) == 0, "s1 start");
    h_run(&h, 0, 5000000);
    print_turn("s1_hop_5deg", &h, 5000);
    inv(&h, "s1");
    CHECK(h.y.reason == YAW_R_DONE && iabs32(h.y.achieved_mdeg - 5000) <= 30, "s1 achieved %d", h.y.achieved_mdeg);

    /* s2: HOP + 30 deg -> clipped to the HOP limit */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    cubiq_yaw_request(&h.y, 30000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 5000000);
    print_turn("s2_hop_30deg_clipped", &h, 30000);
    inv(&h, "s2");
    CHECK(h.y.reason == YAW_R_CLIPPED && h.y.plan_mdeg == h.y.limit_mdeg, "s2 clip");
    CHECK(iabs32(h.y.achieved_mdeg - h.y.limit_mdeg) <= 60, "s2 achieved %d vs %d", h.y.achieved_mdeg,
          h.y.limit_mdeg);

    /* s3: HOP - 8 deg (sign) */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    cubiq_yaw_request(&h.y, -8000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 5000000);
    print_turn("s3_hop_minus8", &h, -8000);
    inv(&h, "s3");
    CHECK(h.y.achieved_mdeg < -7950 && h.y.achieved_mdeg > -8050, "s3 sign/achieved %d", h.y.achieved_mdeg);

    /* s4: LEAP (v.0) + 15 deg -> LEAP cap 9.9 */
    h_init(&h, 0, 0);
    p = mkplan(G_LEAP, 0, 0);
    cubiq_yaw_request(&h.y, 15000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 8000000);
    print_turn("s4_leap_15_capped", &h, 15000);
    inv(&h, "s4");
    CHECK(h.flown == G_LEAP && h.y.plan_mdeg == YAW_LEAP_CAP_MDEG, "s4 cap");

    /* s5: LEAP + 15 deg, runway short at the ARMED re-check -> downgraded to HOP; plan on the HOP (Y6) */
    h_init(&h, 0, 0);
    p = mkplan(G_LEAP, 0, 0);
    h.in.free_ahead_mm = 40; /* >= hop 20, < leap 60 */
    cubiq_yaw_request(&h.y, 15000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 8000000);
    print_turn("s5_leap_downgraded_to_hop", &h, 15000);
    inv(&h, "s5");
    CHECK(h.flown == G_HOP && h.y.plan_mdeg == cubiq_yaw_limit_mdeg(T_FLIGHT_HOP_US), "s5 plan on HOP %d",
          h.y.plan_mdeg);

    /* s6: v.1 JUMP 150 with a clean G12 record -> flies, turns 0 (F139) */
    h_init(&h, 1, 1);
    p = mkplan(G_JUMP, 1, 150);
    cubiq_yaw_request(&h.y, 20000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 12000000);
    print_turn("s6_jump_policy_zero", &h, 20000);
    inv(&h, "s6");
    CHECK(h.flown == G_JUMP && h.y.reason == YAW_R_POLICY_ZERO && h.cmd_ticks == 0, "s6 jump zero");

    /* s7: SETTLE with a request -> no_flight, and the request dies: the next HOP does not turn (F141) */
    h_init(&h, 0, 0);
    p = mkplan(G_SETTLE, 0, 0);
    cubiq_yaw_request(&h.y, 7000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 5000000);
    CHECK(h.y.reason == YAW_R_NO_FLIGHT && h.cmd_ticks == 0, "s7a settle");
    p = mkplan(G_HOP, 0, 0);
    int64_t t1 = h.f.t + 1000;
    CHECK(cubiq_fsm_start(&h.f, &p, &h.in) == 0, "s7 hop start");
    h_run(&h, t1, t1 + 5000000);
    print_turn("s7_settle_then_hop_no_stale_turn", &h, 0);
    inv(&h, "s7");
    CHECK(h.flew && h.cmd_ticks == 0 && h.y.plan_mdeg == 0, "s7 stale request turned the next hop");

    /* s8: early touchdown at 85 % of nominal -> short, brake on the table */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    h.in.flight_us = T_FLIGHT_HOP_US * 85 / 100;
    cubiq_yaw_request(&h.y, 10000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 5000000);
    print_turn("s8_early_touchdown_85pct", &h, 10000);
    inv(&h, "s8");
    CHECK(h.y.reason == YAW_R_SHORT && h.y.achieved_mdeg < h.y.plan_mdeg && h.y.achieved_mdeg > 9000,
          "s8 short %d", h.y.achieved_mdeg);

    /* s9: early touchdown at 55 % (mid-profile: the worst case for scuff) */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    h.in.flight_us = T_FLIGHT_HOP_US * 55 / 100;
    cubiq_yaw_request(&h.y, 10000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 5000000);
    print_turn("s9_early_touchdown_55pct", &h, 10000);
    inv(&h, "s9");
    CHECK(h.y.reason == YAW_R_SHORT && h.y.td_rate_mdps != 0, "s9 short");

    /* s10: fall during ARM with a request -> SAFE_HOLD, the request is dropped, the wheel never moves */
    h_init(&h, 0, 0);
    p = mkplan(G_LEAP, 0, 0);
    h.fall_from = 300000;
    h.fall_to = 700000;
    cubiq_yaw_request(&h.y, 6000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 3000000);
    print_turn("s10_fall_in_arm", &h, 6000);
    inv(&h, "s10");
    CHECK(h.f.state == S_SAFE_HOLD && h.y.reason == YAW_R_ABORT && h.cmd_ticks == 0, "s10 abort");

    /* s11: flight overrun (airborne past 1.5x nominal -> FSM SAFE_HOLD). The turn finished in the window. */
    h_init(&h, 0, 0);
    p = mkplan(G_HOP, 0, 0);
    h.in.flight_us = T_FLIGHT_HOP_US * 2;
    h.in.airborne = 1;
    cubiq_yaw_request(&h.y, 4000);
    cubiq_fsm_start(&h.f, &p, &h.in);
    h_run(&h, 0, 3000000);
    print_turn("s11_flight_overrun", &h, 4000);
    inv(&h, "s11");
    CHECK(h.f.state == S_SAFE_HOLD && h.y.reason == YAW_R_DONE, "s11 overrun");
}

static void limits(void) {
    static const struct { const char *n; int64_t us; } F[] = {
        {"hop_10mm", T_FLIGHT_HOP_US}, {"swing_20mm_60deg", 84000}, {"swing_40mm_60deg", 119000},
        {"leap_fsm", T_FLIGHT_LEAP_US}, {"leap_g12", CUBIQ_G12_T_LEAP_US}, {"jump150", T_FLIGHT_J150_US},
        {"jump200", T_FLIGHT_J200_US}};
    for (size_t i = 0; i < sizeof F / sizeof F[0]; i++)
        printf("{\"flight\":\"%s\",\"us\":%" PRId64 ",\"limit_mdeg\":%" PRId32 "}\n", F[i].n, F[i].us,
               cubiq_yaw_limit_mdeg(F[i].us));
}

static uint64_t RNG = 88172645463325252ULL;
static uint32_t rnd(void) {
    RNG ^= RNG << 13;
    RNG ^= RNG >> 7;
    RNG ^= RNG << 17;
    return (uint32_t)(RNG >> 16);
}
static int32_t rr(int32_t lo, int32_t hi) { return lo + (int32_t)(rnd() % (uint32_t)(hi - lo + 1)); }

static void fuzz(int n) {
    int shorts = 0, aborts = 0, dones = 0, clipped = 0, zero = 0, noflight = 0, stale = 0, runs = 0;
    int fails_before = FAILS;
    for (int i = 0; i < n; i++) {
        H h;
        int v1 = rr(0, 1);
        h_init(&h, v1, rr(0, 1));
        cubiq_gesture g = (cubiq_gesture)rr(G_SETTLE, G_JUMP);
        cubiq_plan p = mkplan(g, v1, rr(0, 1) ? 150 : 200);
        h.in.free_ahead_mm = rr(0, 1) ? 500 : rr(0, 300);
        int pct = rr(0, 9) == 0 ? rr(40, 170) : rr(88, 112);
        h.in.flight_us = 0; /* nominal unless set below */
        int64_t nominal = g == G_HOP ? T_FLIGHT_HOP_US : T_FLIGHT_LEAP_US;
        if (rr(0, 1)) h.in.flight_us = nominal * pct / 100;
        if (pct > 150 && h.in.flight_us) h.in.airborne = 1;
        if (rr(0, 5) == 0) { h.fall_from = rr(0, 4000) * 1000; h.fall_to = h.fall_from + rr(100, 800) * 1000; }
        if (rr(0, 11) == 0) h.lift_from = rr(0, 4000) * 1000;
        int32_t req = rr(0, 4) == 0 ? 0 : rr(-40000, 40000);
        cubiq_yaw_request(&h.y, req);
        if (cubiq_fsm_start(&h.f, &p, &h.in) != 0) continue;
        h_run(&h, 0, 20000000);
        char name[32];
        snprintf(name, sizeof name, "fuzz%d", i);
        inv(&h, name);
        runs++;
        switch (h.y.reason) {
        case YAW_R_SHORT: shorts++; break;
        case YAW_R_ABORT: aborts++; break;
        case YAW_R_DONE: dones++; break;
        case YAW_R_CLIPPED: clipped++; break;
        case YAW_R_POLICY_ZERO: zero++; break;
        case YAW_R_NO_FLIGHT: noflight++; break;
        default: break;
        }
        if (h.flew && h.flown == G_JUMP) CHECK(h.cmd_ticks == 0, "%s: JUMP turned", name);
        if (h.flew) {
            int32_t lim = cubiq_yaw_limit_mdeg(h.f.flight_nom), cap = cubiq_yaw_cap_mdeg(h.flown);
            if (cap < lim) lim = cap;
            CHECK(iabs32(h.y.plan_mdeg) <= lim, "%s: plan %d over limit %d for gesture flown", name,
                  h.y.plan_mdeg, lim);
        }
        /* F141: whatever happened, a second gesture without a request must not turn */
        if (cubiq_fsm_at_rest(&h.f) && h.f.state == S_IDLE) {
            H *hp = &h;
            int ticks_before = hp->cmd_ticks;
            cubiq_plan p2 = mkplan(G_HOP, v1, 0);
            hp->in.flight_us = 0;
            hp->in.airborne = 0;
            hp->fall_from = hp->fall_to = -1;
            hp->lift_from = -1;
            hp->in.lifted = 0;
            int64_t t1 = hp->f.t + 1000;
            if (cubiq_fsm_start(&hp->f, &p2, &hp->in) == 0) {
                h_run(hp, t1, t1 + 5000000);
                if (hp->cmd_ticks != ticks_before) stale++;
            }
        }
    }
    CHECK(stale == 0, "F141: %d stale requests turned a later gesture", stale);
    printf("{\"fuzz\":%d,\"runs\":%d,\"done\":%d,\"clipped\":%d,\"short\":%d,\"abort\":%d,\"policy_zero\":%d,"
           "\"no_flight\":%d,\"stale\":%d,\"fails\":%d}\n",
           n, runs, dones, clipped, shorts, aborts, zero, noflight, stale, FAILS - fails_before);
}

int main(int argc, char **argv) {
    const char *mode = argc > 1 ? argv[1] : "scenarios";
    if (!strcmp(mode, "limits")) limits();
    else if (!strcmp(mode, "scenarios")) scenarios();
    else if (!strcmp(mode, "fuzz")) {
        if (argc > 3) RNG = strtoull(argv[3], NULL, 10) | 1;
        fuzz(argc > 2 ? atoi(argv[2]) : 2000);
    } else {
        fprintf(stderr, "usage: %s limits|scenarios|fuzz N [seed]\n", argv[0]);
        return 2;
    }
    return FAILS ? 1 : 0;
}
