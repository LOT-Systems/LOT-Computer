/*
 * CUBIQ(tm) Quantum Cube — R21 test driver: the stride in the FSM (v0.6, D106 FSM half, F176-F181).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R21.md. Driven by scripts/cubiq-r21-fsm-stride.py.
 *
 *   cubiq_r21_test levels          per-stride cam level, flight, runway; FSM clock = planner clock
 *   cubiq_r21_test scen            scenarios t1-t12 (JSON lines)
 *   cubiq_r21_test fuzz SEED N     N random gestures with random strides and inputs: invariants K1-K8
 *   cubiq_r21_test diff SEED N     N random gestures, stride 0: one hash line. Built twice (R20 FSM and
 *                                  R21 FSM) by the script; the two hashes must be equal.
 *
 * The diff mode compiles against the R20 header too, so every v0.6 reference is behind
 * #ifdef CUBIQ_STRIDE_LEAP_UM.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_g12.h"
#ifdef CUBIQ_STRIDE_LEAP_UM
#include "cubiq_loop.h"
#include "cubiq_stride.h"
#include "cubiq_yaw.h"
#endif

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static int64_t rint_(int64_t lo, int64_t hi) { return lo + (int64_t)(rnd64() % (uint64_t)(hi - lo + 1)); }
static int chance(int ppm) { return (int)(rnd64() % 1000000) < ppm; }

static cubiq_inputs IN; /* the inputs as the FSM sees them now (the hook reads them) */

static cubiq_inputs benign(void) {
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1;
    in.sleeve_ok = 1;
    in.free_ahead_mm = 500;
    return in;
}

static int32_t PLAN_STRIDE; /* the stride plan_of() was last asked for; start() passes it */
static cubiq_plan plan_of(cubiq_gesture g, int v1, int credit, int32_t stride_um) {
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = g;
    p.range_mm = 200;
    p.v1 = (uint8_t)v1;
    p.pad_credit = (uint8_t)credit;
    p.runway_hop_mm = cubiq_runway_mm(credit, G_HOP);
    p.runway_leap_mm = cubiq_runway_mm(credit, G_LEAP);
    p.runway_jump_mm = cubiq_runway_mm(credit, G_JUMP);
    PLAN_STRIDE = stride_um;
    return p;
}

static int start(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in) {
#ifdef CUBIQ_STRIDE_LEAP_UM
    return PLAN_STRIDE ? cubiq_fsm_start_stride(f, p, in, PLAN_STRIDE) : cubiq_fsm_start(f, p, in);
#else
    return cubiq_fsm_start(f, p, in);
#endif
}

/* ------------------------------------------------------------------ hash (diff mode) */
static uint64_t H = 1469598103934665603ULL;
static void hx(int64_t v) {
    for (int i = 0; i < 8; i++) { H ^= (uint64_t)(v >> (8 * i)) & 0xff; H *= 1099511628211ULL; }
}

/* ------------------------------------------------------------------ invariants (fuzz mode) */
static long viol[9];
static const char *VNAME[9] = {"", "K1_fire_level", "K2_fire_runway", "K3_flight_nom", "K4_cam_bound",
                               "K5_stride_grew", "K6_stride_range", "K7_illegal_or_fall", "K8_not_at_rest"};
#ifdef CUBIQ_STRIDE_LEAP_UM
static int32_t last_stride;
static int64_t full_level(const cubiq_fsm *f) {
    if (f->gesture == G_JUMP) return f->range_mm >= 200 ? T_ARM_J200_US : T_ARM_J150_US;
    return f->plan.v1 ? T_ARM_LEAP_V1_US : T_ARM_LEAP_V0_US;
}
static int32_t exp_runway(const cubiq_fsm *f) {
    if (f->gesture == G_JUMP) return f->plan.runway_jump_mm + (f->range_mm >= 200 ? 50 : 0);
    if (f->stride_um <= 0) return f->plan.runway_leap_mm;
    int32_t r = f->plan.runway_hop_mm + (f->stride_um + 999) / 1000;
    return r < f->plan.runway_leap_mm ? r : f->plan.runway_leap_mm;
}
#endif

static void hook(void *ctx, cubiq_fsm *f, cubiq_state s) {
    (void)ctx;
    hx(s);
    hx(f->t);
    hx(f->cam);
    hx(f->gesture);
#ifdef CUBIQ_STRIDE_LEAP_UM
    int64_t full = full_level(f);
    int64_t lvl = f->gesture == G_LEAP ? cubiq_fsm_stride_level_us(full, f->stride_um) : full;
    if (s == S_FIRE) {
        if (f->cam != lvl) viol[1]++;
        if (IN.free_ahead_mm < exp_runway(f)) viol[2]++;
    }
    if (s == S_FLIGHT && f->gesture == G_LEAP && f->flight_nom != (f->stride_um > 0 ? cubiq_fsm_stride_flight_us(f->stride_um) : T_FLIGHT_LEAP_US))
        viol[3]++;
    if (f->cam < 0 || f->cam > full) viol[4]++;
    if ((s == S_LOCK || s == S_ARMED) && f->cam != lvl) viol[4]++;
    if (f->stride_um > last_stride && last_stride >= 0) viol[5]++;
    if (f->stride_um != 0 && (f->stride_um < CUBIQ_STRIDE_MIN_UM || f->stride_um >= CUBIQ_STRIDE_LEAP_UM)) viol[6]++;
    last_stride = f->stride_um;
#endif
}

/* one random gesture with random inputs, then a benign tail. Returns the end state. */
static cubiq_state one_run(cubiq_fsm *f, cubiq_g12 *g, int with_stride) {
    cubiq_g12_reset(g);
    for (int k = 0; k < 5; k++) cubiq_g12_record(g, G12_LEAP, 2000, CUBIQ_G12_T_LEAP_US, 0, 0);
    cubiq_fsm_init(f, g, hook, NULL);
    cubiq_gesture ge = (cubiq_gesture)rint_(G_SETTLE, G_JUMP);
    if (with_stride && chance(600000)) ge = G_LEAP;
    int v1 = (int)rint_(0, 1), credit = (int)rint_(0, 1);
    int32_t stride = 0;
    if (with_stride && chance(800000)) stride = (int32_t)rint_(0, 46000);
#ifdef CUBIQ_STRIDE_LEAP_UM
    last_stride = -1;
#endif
    cubiq_plan p = plan_of(ge, v1, credit, stride);
    IN = benign();
    IN.free_ahead_mm = (int32_t)rint_(0, 320);
    if (start(f, &p, &IN) != 0) return f->state;
    int64_t t = 0;
    int64_t horizon = rint_(200000, 14000000);
    while (t < horizon) {
        t += rint_(500, 40000);
        if (chance(20000)) IN.fall = (uint8_t)!IN.fall;
        if (chance(15000)) IN.lifted = (uint8_t)!IN.lifted;
        if (chance(10000)) IN.qi_lost = (uint8_t)!IN.qi_lost;
        if (chance(80000)) IN.imu_still = (uint8_t)!IN.imu_still;
        if (chance(60000)) IN.free_ahead_mm = (int32_t)rint_(0, 320);
        if (chance(40000)) IN.airborne = (uint8_t)!IN.airborne;
        if (chance(30000)) IN.tip_ddeg = (int32_t)rint_(0, 600);
        if (chance(10000)) IN.sleeve_ok = (uint8_t)!IN.sleeve_ok;
        if (chance(30000)) IN.flight_us = chance(500000) ? 0 : rint_(30000, 300000);
        if (f->redecide && chance(300000)) cubiq_fsm_redirect(f, (cubiq_gesture)rint_(G_NONE, G_HOP));
        cubiq_fsm_poll(f, &IN, t);
    }
    IN = benign();
    /* benign tail: at least 5 s (longer than any decock, J200 4.1 s), so SAFE_HOLD's F96 decock-on-still
     * has run; then until at rest */
    for (int k = 0; k < 4000; k++) {
        t += 10000;
        if (f->redecide) cubiq_fsm_redirect(f, G_NONE);
        cubiq_fsm_poll(f, &IN, t);
        if (k >= 500 && cubiq_fsm_at_rest(f)) break;
    }
    if (!cubiq_fsm_at_rest(f) || f->cam != 0) viol[8]++;
    if (f->illegal || f->fwd_after_fall) viol[7]++;
    hx(f->state);
    hx(f->illegal);
    hx(f->fall_latch);
    return f->state;
}

static int fuzz(uint64_t seed, long n, int with_stride) {
    rs = seed * 2654435761ULL + 1;
    static cubiq_fsm f;
    static cubiq_g12 g;
    long fired = 0, shortened = 0, strides = 0;
    for (long i = 0; i < n; i++) {
        one_run(&f, &g, with_stride);
        if (f.fired) fired++;
#ifdef CUBIQ_STRIDE_LEAP_UM
        if (PLAN_STRIDE > 0 && f.plan.gesture == G_LEAP) strides++;
        if (f.reason && !strcmp(f.reason, "G1_stride_shortened")) shortened++;
#endif
    }
    if (!with_stride) {
        printf("{\"hash\":\"%016llx\",\"runs\":%ld,\"fired\":%ld}\n", (unsigned long long)H, n, fired);
        return 0;
    }
    long tot = 0;
    printf("{\"runs\":%ld,\"fired\":%ld,\"stride_plans\":%ld,\"shortened_last\":%ld", n, fired, strides, shortened);
    for (int k = 1; k <= 8; k++) { printf(",\"%s\":%ld", VNAME[k], viol[k]); tot += viol[k]; }
    printf("}\n");
    return tot ? 1 : 0;
}

#ifdef CUBIQ_STRIDE_LEAP_UM
/* ------------------------------------------------------------------ levels */
static int levels(void) {
    cubiq_stride_cfg lc = cubiq_stride_leap();
    long mism = 0;
    int64_t worst = 0;
    for (int32_t um = 1; um <= CUBIQ_STRIDE_LEAP_UM; um++) {
        int64_t a = cubiq_fsm_stride_flight_us(um), b = cubiq_stride_flight_us(&lc, um);
        if (a != b) { mism++; if (llabs(a - b) > worst) worst = llabs(a - b); }
    }
    cubiq_stride_cfg sw = cubiq_stride_swing();
    printf("{\"name\":\"clock\",\"mismatch\":%ld,\"worst_us\":%lld,\"fsm_20\":%lld,\"swing_cfg_20\":%lld,"
           "\"g12_leap\":%d,\"fsm_leap\":%d}\n",
           mism, (long long)worst, (long long)cubiq_fsm_stride_flight_us(20000),
           (long long)cubiq_stride_flight_us(&sw, 20000), CUBIQ_G12_T_LEAP_US, T_FLIGHT_LEAP_US);
    static const int32_t L[] = {8000, 9000, 12000, 15000, 20000, 25000, 30000, 35000, 40000};
    for (size_t i = 0; i < sizeof L / sizeof L[0]; i++) {
        cubiq_fsm f;
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        f.plan = plan_of(G_LEAP, 0, 0, L[i]);
        int64_t fl = cubiq_fsm_stride_flight_us(L[i]);
        int64_t fl_lim = fl < T_FLIGHT_HOP_US ? fl : T_FLIGHT_HOP_US;
        printf("{\"name\":\"level\",\"um\":%d,\"arm_v0_us\":%lld,\"arm_v1_us\":%lld,\"flight_us\":%lld,"
               "\"fall_after_us\":%lld,\"yaw_end_us\":%lld,\"runway_off\":%d,\"runway_pad\":%d,"
               "\"yaw_limit_mdeg\":%d,\"energy_limit_mdeg\":%d,\"energy_limit_hop_mdeg\":%d,"
               "\"energy_limit_floor_mdeg\":%d}\n",
               L[i], (long long)cubiq_fsm_stride_level_us(T_ARM_LEAP_V0_US, L[i]),
               (long long)cubiq_fsm_stride_level_us(T_ARM_LEAP_V1_US, L[i]), (long long)fl,
               (long long)(fl + fl / 2), (long long)(fl * YAW_WIN_END_PPM / 1000000),
               cubiq_runway_mm(0, G_HOP) + (L[i] + 999) / 1000 < cubiq_runway_mm(0, G_LEAP)
                   ? cubiq_runway_mm(0, G_HOP) + (L[i] + 999) / 1000 : cubiq_runway_mm(0, G_LEAP),
               cubiq_runway_mm(1, G_HOP) + (L[i] + 999) / 1000 < cubiq_runway_mm(1, G_LEAP)
                   ? cubiq_runway_mm(1, G_HOP) + (L[i] + 999) / 1000 : cubiq_runway_mm(1, G_LEAP),
               cubiq_yaw_limit_mdeg(fl), cubiq_turn_energy_limit_mdeg(466250, 2800, fl),
               cubiq_turn_energy_limit_mdeg(466250, 2800, T_FLIGHT_HOP_US),
               cubiq_turn_energy_limit_mdeg(466250, 2800, fl_lim));
    }
    printf("{\"name\":\"floor\",\"min_stride_flight_us\":%lld,\"hop_flight_us\":%d,"
           "\"energy_hop_floor_mdeg\":%d,\"energy_min_stride_mdeg\":%d,\"cost_ratio_x1000\":%lld}\n",
           (long long)cubiq_fsm_stride_flight_us(CUBIQ_STRIDE_MIN_UM), T_FLIGHT_HOP_US,
           cubiq_turn_energy_limit_mdeg(466250, 2800, T_FLIGHT_HOP_US),
           cubiq_turn_energy_limit_mdeg(466250, 2800, cubiq_fsm_stride_flight_us(CUBIQ_STRIDE_MIN_UM)),
           (long long)((int64_t)T_FLIGHT_HOP_US * T_FLIGHT_HOP_US / 1000 * T_FLIGHT_HOP_US * 1000
                       / cubiq_fsm_stride_flight_us(CUBIQ_STRIDE_MIN_UM) * 1000
                       / cubiq_fsm_stride_flight_us(CUBIQ_STRIDE_MIN_UM)
                       / cubiq_fsm_stride_flight_us(CUBIQ_STRIDE_MIN_UM)));
    return mism ? 1 : 0;
}

/* ------------------------------------------------------------------ scenarios */
typedef struct { const char *name; cubiq_plan p; } tcase;

static void trace_json(const char *name, const cubiq_fsm *f, const char *extra) {
    printf("{\"name\":\"%s\",\"end\":\"%s\",\"t_us\":%lld,\"stride_um\":%d,\"flight_nom\":%lld,\"cam\":%lld,"
           "\"reason\":\"%s\",\"illegal\":%d,\"trace\":\"",
           name, cubiq_state_name(f->state), (long long)f->t, f->stride_um, (long long)f->flight_nom,
           (long long)f->cam, f->reason ? f->reason : "", f->illegal);
    for (int i = 0; i < f->n; i++) printf("%s%s", i ? " " : "", cubiq_state_name((cubiq_state)f->trace[i].s));
    printf("\"%s}\n", extra ? extra : "");
}

/* run a plan with fixed inputs until at rest or t_max; the flight ends at its nominal unless airborne */
static void run_plain(cubiq_fsm *f, cubiq_g12 *g, cubiq_plan p, cubiq_inputs in, int64_t t_max, int64_t *fire_cam,
                      int64_t *liftoff) {
    cubiq_fsm_init(f, g, NULL, NULL);
    IN = in;
    start(f, &p, &IN);
    int64_t t = 0;
    *fire_cam = -1;
    while (t < t_max) {
        t += 500;
        cubiq_state before = f->state;
        int64_t cam_before = f->cam;
        cubiq_fsm_poll(f, &IN, t);
        if (before != S_FIRE && f->state == S_FIRE) *fire_cam = f->cam;
        if (f->state == S_FLIGHT && before == S_FIRE) *fire_cam = cam_before;
        if (cubiq_fsm_at_rest(f) && t > 1000) break;
    }
    *liftoff = f->liftoff;
}

static void scen(void) {
    static cubiq_fsm f;
    static cubiq_g12 g;
    int64_t fc, lo;
    char x[256];
    cubiq_inputs in = benign();

    /* t1: a 20 mm stride, off the pad, clear runway */
    run_plain(&f, NULL, plan_of(G_LEAP, 0, 0, 20000), in, 4000000, &fc, &lo);
    snprintf(x, sizeof x, ",\"fire_cam\":%lld,\"liftoff\":%lld", (long long)fc, (long long)lo);
    trace_json("t1_stride20", &f, x);

    /* t2: stride 40 mm and stride 0 give the same trace and times */
    {
        static cubiq_fsm a, b;
        int64_t fa, fb, la, lb;
        run_plain(&a, NULL, plan_of(G_LEAP, 1, 1, 40000), in, 4000000, &fa, &la);
        run_plain(&b, NULL, plan_of(G_LEAP, 1, 1, 0), in, 4000000, &fb, &lb);
        int same = a.n == b.n && fa == fb && la == lb && a.flight_nom == b.flight_nom && a.t == b.t;
        for (int i = 0; same && i < a.n; i++) same = a.trace[i].s == b.trace[i].s && a.trace[i].t == b.trace[i].t;
        snprintf(x, sizeof x, ",\"same_as_leap\":%d", same);
        trace_json("t2_stride40_is_leap", &a, x);
    }

    /* t3: an 8 mm stride that never comes down: the fall is called at 1.5x ITS nominal */
    in = benign();
    in.airborne = 1;
    {
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        cubiq_plan p = plan_of(G_LEAP, 0, 0, 8000);
        IN = benign();
        start(&f, &p, &IN);
        int64_t t = 0, lift = -1, held = -1;
        while (t < 6000000) {
            t += 250;
            if (f.state == S_FLIGHT) IN.airborne = 1;
            cubiq_fsm_poll(&f, &IN, t);
            if (f.state == S_FLIGHT && lift < 0) lift = f.liftoff;
            if (f.state == S_SAFE_HOLD && held < 0) { held = f.t; break; }
        }
        snprintf(x, sizeof x, ",\"fall_called_after_liftoff_us\":%lld", (long long)(held - lift));
        trace_json("t3_stride8_no_touchdown", &f, x);
    }

    /* t4: 30 mm stride, 100 mm free (off pad, HOP runway 85): F179 shortens to 15 mm and fires */
    in = benign();
    in.free_ahead_mm = 100;
    run_plain(&f, NULL, plan_of(G_LEAP, 0, 0, 30000), in, 6000000, &fc, &lo);
    snprintf(x, sizeof x, ",\"fire_cam\":%lld,\"level15\":%lld", (long long)fc,
             (long long)cubiq_fsm_stride_level_us(T_ARM_LEAP_V0_US, 15000));
    trace_json("t4_shorten_30_to_15", &f, x);

    /* t5: 30 mm stride, 90 mm free: 5 mm would fit, under the 8 mm floor -> HOP */
    in.free_ahead_mm = 90;
    run_plain(&f, NULL, plan_of(G_LEAP, 0, 0, 30000), in, 6000000, &fc, &lo);
    trace_json("t5_too_short_hop", &f, NULL);

    /* t6: 20 mm stride, 60 mm free on a credited pad (HOP 20 + 20 = 40): fires as planned */
    in.free_ahead_mm = 60;
    run_plain(&f, NULL, plan_of(G_LEAP, 0, 1, 20000), in, 6000000, &fc, &lo);
    trace_json("t6_pad_stride20_fits", &f, NULL);

    /* t7: fall during ARM of a 20 mm stride: SAFE_HOLD part-cocked, then decock to 0 once still */
    {
        cubiq_fsm_init(&f, &g, NULL, NULL);
        cubiq_plan p = plan_of(G_LEAP, 0, 0, 20000);
        IN = benign();
        start(&f, &p, &IN);
        cubiq_fsm_poll(&f, &IN, 300000);
        IN.fall = 1;
        IN.imu_still = 0;
        cubiq_fsm_poll(&f, &IN, 300001);
        int64_t held_cam = f.cam;
        IN = benign();
        cubiq_fsm_poll(&f, &IN, 2000000);
        cubiq_fsm_poll(&f, &IN, 3000000);
        snprintf(x, sizeof x, ",\"held_cam\":%lld,\"level20\":%lld", (long long)held_cam,
                 (long long)cubiq_fsm_stride_level_us(T_ARM_LEAP_V0_US, 20000));
        trace_json("t7_fall_in_arm", &f, x);
    }

    /* t8: fall during the F179 partial decock: it becomes a full decock, SAFE_HOLD at cam 0 */
    {
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        cubiq_plan p = plan_of(G_LEAP, 0, 0, 30000);
        IN = benign();
        IN.free_ahead_mm = 100;
        start(&f, &p, &IN);
        int64_t t = 0;
        while (f.state != S_DECOCK && t < 5000000) { t += 250; cubiq_fsm_poll(&f, &IN, t); }
        IN.fall = 1;
        cubiq_fsm_poll(&f, &IN, t + 1);
        IN.fall = 0;
        IN.imu_still = 1;
        cubiq_fsm_poll(&f, &IN, t + 2000000);
        trace_json("t8_fall_in_partial_decock", &f, NULL);
    }

    /* t9: a stride on a JUMP plan is ignored; t10: under the floor is clamped up to 8 mm */
    {
        cubiq_g12_reset(&g);
        for (int k = 0; k < 5; k++) cubiq_g12_record(&g, G12_LEAP, 2000, CUBIQ_G12_T_LEAP_US, 0, 0);
        cubiq_plan p = plan_of(G_JUMP, 1, 0, 20000);
        p.runway_jump_mm = 0;
        in = benign();
        run_plain(&f, &g, p, in, 9000000, &fc, &lo);
        trace_json("t9_jump_ignores_stride", &f, NULL);
        run_plain(&f, NULL, plan_of(G_LEAP, 0, 0, 3000), in, 4000000, &fc, &lo);
        trace_json("t10_clamped_to_floor", &f, NULL);
    }

    /* t11: G12 sees stride flights as LEAP samples: accepted from ~29.5 mm, refused below */
    {
        static const int32_t L[] = {20000, 29000, 30000, 40000};
        for (size_t i = 0; i < 4; i++) {
            cubiq_g12_reset(&g);
            cubiq_fsm_init(&f, &g, NULL, NULL);
            cubiq_plan p = plan_of(G_LEAP, 0, 0, L[i]);
            IN = benign();
            start(&f, &p, &IN);
            int64_t t = 0;
            while (!(f.state == S_IDLE && t > 1000) && t < 4000000) {
                t += 250;
                IN.flight_us = 0;
                cubiq_fsm_poll(&f, &IN, t);
            }
            snprintf(x, sizeof x, ",\"g12\":%d,\"g12_count\":%d", f.last_g12, g.count);
            char nm[32];
            snprintf(nm, sizeof nm, "t11_g12_%dmm", L[i] / 1000);
            trace_json(nm, &f, x);
        }
    }

    /* t12: the yaw window (Y1) of an 8 mm stride closes before touchdown */
    {
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        cubiq_plan p = plan_of(G_LEAP, 0, 0, 8000);
        IN = benign();
        start(&f, &p, &IN);
        int64_t t = 0;
        while (f.state != S_FLIGHT && t < 4000000) { t += 250; cubiq_fsm_poll(&f, &IN, t); }
        int64_t true_touch = cubiq_fsm_stride_flight_us(8000);
        int64_t win_end = f.flight_nom * YAW_WIN_END_PPM / 1000000;
        snprintf(x, sizeof x, ",\"yaw_end_us\":%lld,\"touchdown_us\":%lld", (long long)win_end, (long long)true_touch);
        trace_json("t12_yaw_window_8mm", &f, x);
    }
}
#endif

int main(int argc, char **argv) {
    if (argc >= 4 && !strcmp(argv[1], "diff")) return fuzz(strtoull(argv[2], 0, 10), atol(argv[3]), 0);
#ifdef CUBIQ_STRIDE_LEAP_UM
    if (argc >= 2 && !strcmp(argv[1], "levels")) return levels();
    if (argc >= 2 && !strcmp(argv[1], "scen")) { scen(); return 0; }
    if (argc >= 4 && !strcmp(argv[1], "fuzz")) return fuzz(strtoull(argv[2], 0, 10), atol(argv[3]), 1);
#endif
    fprintf(stderr, "usage: levels | scen | fuzz SEED N | diff SEED N\n");
    return 2;
}
