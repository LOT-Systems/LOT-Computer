/*
 * CUBIQ(tm) Quantum Cube — R22 test driver: the walk floor and the one clock (FSM v0.7, D113, D114 b;
 * F185-F190). Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R22.md. Driven by scripts/cubiq-r22-walk-floor.py.
 *
 *   cubiq_r22_test clock               swing on the FSM clock vs the FSM's own clock, every length 1 um..20 mm
 *   cubiq_r22_test floor               cubiq_stride_floor_um: monotonicity + binary search = linear scan
 *   cubiq_r22_test scen                FSM walk scenarios w1-w10 (JSON lines)
 *   cubiq_r22_test fuzz SEED N         N random walk strides with random floors and inputs: invariants W1-W9
 *   cubiq_r22_test trav N SEED SIGMA FINISH SHOVE MODE
 *                                      N closed-loop 20 mm traverses (the R20 loop, copied verbatim) with
 *                                      MODE 0 = R20 swing config, world turns what the planner expects (R20)
 *                                      MODE 1 = R20 swing config, world turns what the FSM's flight allows
 *                                      MODE 2 = one clock (cubiq_stride_swing_fsm), world as MODE 1
 *
 * Integer firmware under test; only the world is modelled here, in double.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_g12.h"
#include "cubiq_loop.h"
#include "cubiq_nav.h"
#include "cubiq_stride.h"
#include "cubiq_yaw.h"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static int64_t rint_(int64_t lo, int64_t hi) { return lo + (int64_t)(rnd64() % (uint64_t)(hi - lo + 1)); }
static int chance(int ppm) { return (int)(rnd64() % 1000000) < ppm; }
static double ru(void) { return ((rnd64() >> 11) + 0.5) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2.0 * log(ru())) * cos(2.0 * M_PI * ru()); }

/* ------------------------------------------------------------------ clock (D113, F188) */
static int clock_(void) {
    cubiq_stride_cfg a = cubiq_stride_swing_fsm(), o = cubiq_stride_swing(), l = cubiq_stride_leap();
    long mism = 0, lmism = 0;
    int64_t worst = 0;
    for (int32_t um = 1; um <= a.stride_um; um++) {
        int64_t x = cubiq_stride_flight_us(&a, um), y = cubiq_fsm_stride_flight_us(um);
        if (x != y) { mism++; if (llabs(x - y) > worst) worst = llabs(x - y); }
        if (um >= a.min_um && cubiq_stride_limit_mdeg(&a, x) != cubiq_stride_limit_mdeg(&a, y)) lmism++;
    }
    int64_t f20o = cubiq_stride_flight_us(&o, 20000), f20 = cubiq_fsm_stride_flight_us(20000);
    printf("{\"name\":\"clock\",\"swing_fsm_flight\":%lld,\"mismatch\":%ld,\"limit_mismatch\":%ld,\"worst_us\":%lld,"
           "\"old_20_flight\":%lld,\"fsm_20_flight\":%lld,\"old_20_limit\":%d,\"fsm_20_limit\":%d,"
           "\"old_20_limit_on_fsm_flight\":%d,\"leap_40_limit\":%d,\"hop_limit\":%d,\"min8_limit\":%d}\n",
           (long long)a.flight_us, mism, lmism, (long long)worst, (long long)f20o, (long long)f20,
           cubiq_stride_limit_mdeg(&o, f20o), cubiq_stride_limit_mdeg(&a, cubiq_stride_flight_us(&a, 20000)),
           cubiq_stride_limit_mdeg(&o, f20), cubiq_stride_limit_mdeg(&l, cubiq_stride_flight_us(&l, 40000)),
           cubiq_stride_limit_mdeg(&o, T_FLIGHT_HOP_US), cubiq_stride_limit_mdeg(&a, cubiq_fsm_stride_flight_us(8000)));
    return (mism || lmism) ? 1 : 0; /* one clock means zero mismatches (M22) */
}

/* ------------------------------------------------------------------ floor (D114 b, F187) */
static int floor_(void) {
    cubiq_stride_cfg cfg[3];
    const char *nm[3] = {"swing_fsm", "swing_r20", "leap"};
    cfg[0] = cubiq_stride_swing_fsm();
    cfg[1] = cubiq_stride_swing();
    cfg[2] = cubiq_stride_leap();
    long bad = 0;
    for (int k = 0; k < 3; k++) {
        cubiq_stride_cfg *s = &cfg[k];
        long dec = 0, mism = 0, checked = 0;
        int32_t prev = -1;
        /* limit[um] for every length: non-decreasing? */
        int32_t n = s->stride_um - s->min_um + 1;
        int32_t *lim = malloc(sizeof(int32_t) * (size_t)n);
        for (int32_t i = 0; i < n; i++) {
            lim[i] = cubiq_stride_limit_mdeg(s, cubiq_stride_flight_us(s, s->min_um + i));
            if (prev >= 0 && lim[i] < prev) dec++;
            prev = lim[i];
        }
        for (int32_t t = -16000; t <= 16000; t += 7) {
            int32_t need = t < 0 ? -t : t, want = 0;
            for (int32_t i = 0; i < n; i++) if (lim[i] >= need) { want = s->min_um + i; break; }
            if (cubiq_stride_floor_um(s, t) != want) mism++;
            checked++;
        }
        printf("{\"name\":\"floor_check\",\"cfg\":\"%s\",\"lengths\":%d,\"decreases\":%ld,\"turns\":%ld,"
               "\"mismatch\":%ld,\"limit_min\":%d,\"limit_nom\":%d}\n",
               nm[k], n, dec, checked, mism, lim[0], lim[n - 1]);
        bad += dec + mism;
        free(lim);
    }
    int deg[] = {0, 2000, 3930, 4000, 6000, 8000, 9000, 9826, 9900, 10000, 11560};
    for (unsigned i = 0; i < sizeof deg / sizeof *deg; i++) {
        int32_t a = cubiq_stride_floor_um(&cfg[0], deg[i]), c = cubiq_stride_floor_um(&cfg[2], deg[i]);
        printf("{\"name\":\"floor_row\",\"turn_mdeg\":%d,\"floor_swing_fsm\":%d,\"flight_swing_fsm\":%lld,"
               "\"floor_leap\":%d,\"flight_leap\":%lld}\n",
               deg[i], a, (long long)(a ? cubiq_fsm_stride_flight_us(a) : 0), c,
               (long long)(c ? cubiq_fsm_stride_flight_us(c) : 0));
    }
    return bad ? 1 : 0;
}

/* ------------------------------------------------------------------ FSM walk scenarios (F185-F187) */
static cubiq_inputs IN;
static cubiq_inputs benign(void) {
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1;
    in.sleeve_ok = 1;
    in.free_ahead_mm = 500;
    return in;
}
static cubiq_plan plan_of(cubiq_gesture g, int v1, int credit) {
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = g;
    p.range_mm = 200;
    p.v1 = (uint8_t)v1;
    p.pad_credit = (uint8_t)credit;
    p.runway_hop_mm = cubiq_runway_mm(credit, G_HOP);
    p.runway_leap_mm = cubiq_runway_mm(credit, G_LEAP);
    p.runway_jump_mm = cubiq_runway_mm(credit, G_JUMP);
    return p;
}

typedef struct { int fired_gesture; int32_t fired_stride; int64_t flight_nom, fire_cam, t_end; const char *reason; } wres;

/* mode 0: cubiq_fsm_start_stride; mode 1: cubiq_fsm_start_walk(floor) */
static wres run_one(int mode, cubiq_plan p, cubiq_inputs in, int32_t stride, int32_t floor_um) {
    static cubiq_fsm f;
    wres r = {-1, -1, 0, -1, 0, NULL};
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    IN = in;
    if (mode) cubiq_fsm_start_walk(&f, &p, &IN, stride, floor_um);
    else cubiq_fsm_start_stride(&f, &p, &IN, stride);
    int64_t t = 0;
    while (t < 8000000) {
        t += 500;
        cubiq_state b = f.state;
        int64_t cb = f.cam;
        cubiq_fsm_poll(&f, &IN, t);
        if (b == S_FIRE && f.state == S_FLIGHT) r.fire_cam = cb;
        if (f.state == S_FLIGHT && b != S_FLIGHT) {
            r.fired_gesture = f.gesture;
            r.fired_stride = f.gesture == G_LEAP ? (f.stride_um ? f.stride_um : CUBIQ_STRIDE_LEAP_UM) : 0;
            r.flight_nom = f.flight_nom;
        }
        if (cubiq_fsm_at_rest(&f) && t > 1000) break;
    }
    r.t_end = f.t;
    r.reason = f.reason;
    return r;
}
static const char *gname(int g) {
    switch (g) {
    case G_LEAP: return "LEAP";
    case G_HOP: return "HOP";
    case G_NUDGE: return "NUDGE";
    case G_JUMP: return "JUMP";
    case -1: return "none";
    default: return "other";
    }
}
static void pw(const char *name, wres r) {
    printf("{\"name\":\"%s\",\"flew\":\"%s\",\"stride_um\":%d,\"flight_nom\":%lld,\"fire_cam\":%lld,"
           "\"reason\":\"%s\"}\n",
           name, gname(r.fired_gesture), r.fired_stride, (long long)r.flight_nom, (long long)r.fire_cam,
           r.reason ? r.reason : "");
}

static void scen(void) {
    cubiq_inputs in = benign();
    cubiq_plan p = plan_of(G_LEAP, 0, 0);
    cubiq_stride_cfg sw = cubiq_stride_swing_fsm(), lp = cubiq_stride_leap();
    /* w1: a 40 mm walk stride, 100 mm free off the pad. R21 (start_stride): a 40 mm stride IS the LEAP, so
     * F179 does not apply and it becomes a HOP (F185). R22 (start_walk, floor 0): shortened to 15 mm. */
    in.free_ahead_mm = 100;
    pw("w1a_stride40_r21", run_one(0, p, in, 40000, 0));
    pw("w1b_walk40_r22", run_one(1, p, in, 40000, 0));
    /* w2: clear runway: a 40 mm walk stride flies exactly as the LEAP */
    in.free_ahead_mm = 500;
    pw("w2a_leap", run_one(0, p, in, 0, 0));
    pw("w2b_walk40", run_one(1, p, in, 40000, 0));
    /* w3: a 20 mm walk stride carrying a 9 deg turn, 97 mm free: 12 mm fits. Floor for 9 deg on the swing
     * clock is above 12 mm, so R22 refuses to shorten it and HOPs (the pivot), where R21 shortens to 12 mm
     * and the turn is cut to what a 12 mm flight carries (F181). */
    in.free_ahead_mm = 97;
    int32_t f9 = cubiq_stride_floor_um(&sw, 9000);
    pw("w3a_stride20_r21", run_one(0, p, in, 20000, 0));
    pw("w3b_walk20_floor9deg", run_one(1, p, in, 20000, f9));
    /* w4: same, but 4 deg: the floor is 8 mm (the minimum), shortened to 12 mm as in R21 */
    pw("w4_walk20_floor4deg", run_one(1, p, in, 20000, cubiq_stride_floor_um(&sw, 4000)));
    /* w5: floor exactly equal to what fits: shortened to it */
    in.free_ahead_mm = 85 + (f9 + 999) / 1000;
    pw("w5_walk20_fit_eq_floor", run_one(1, p, in, 20000, (f9 + 999) / 1000 * 1000));
    /* w6: floor above the stride: clamped to the stride, so it cannot be shortened -> HOP */
    in.free_ahead_mm = 100;
    pw("w6_floor_above_stride", run_one(1, p, in, 20000, 30000));
    /* w7: floor 0 on the walk path = R21 shortening (30 -> 15 mm) */
    pw("w7a_stride30_r21", run_one(0, p, in, 30000, 0));
    pw("w7b_walk30_floor0", run_one(1, p, in, 30000, 0));
    /* w8: a 40 mm walk stride with a 9.9 deg turn on the LEAP config: floor; 100 mm free fits 15 mm */
    pw("w8_walk40_floor_leapcap", run_one(1, p, in, 40000, cubiq_stride_floor_um(&lp, 9900)));
    /* w9: a JUMP ignores the walk (and keeps F98) */
    {
        cubiq_plan pj = plan_of(G_JUMP, 1, 0);
        in.free_ahead_mm = 500;
        pw("w9_jump_ignores_walk", run_one(1, pj, in, 20000, 15000));
    }
    /* w10: a HOP plan ignores the walk */
    pw("w10_hop_ignores_walk", run_one(1, plan_of(G_HOP, 0, 0), in, 20000, 15000));
    printf("{\"name\":\"floor9\",\"floor_um\":%d}\n", f9);
}

/* ------------------------------------------------------------------ fuzz (W1-W9) */
static long viol[10];
static const char *VNAME[10] = {"", "W1_fire_level", "W2_fire_runway", "W3_flight_nom", "W4_cam_bound",
                                "W5_stride_grew", "W6_below_floor", "W7_illegal_or_fall", "W8_not_at_rest",
                                "W9_floor_changed"};
static int32_t last_cur, walk_floor;
static int32_t cur_of(const cubiq_fsm *f) { return f->stride_um ? f->stride_um : CUBIQ_STRIDE_LEAP_UM; }
static void hook(void *ctx, cubiq_fsm *f, cubiq_state s) {
    (void)ctx;
    int64_t full = f->gesture == G_JUMP ? (f->range_mm >= 200 ? T_ARM_J200_US : T_ARM_J150_US)
                                        : (f->plan.v1 ? T_ARM_LEAP_V1_US : T_ARM_LEAP_V0_US);
    int64_t lvl = f->gesture == G_LEAP ? cubiq_fsm_stride_level_us(full, f->stride_um) : full;
    int32_t rw;
    if (f->gesture == G_JUMP) rw = f->plan.runway_jump_mm + (f->range_mm >= 200 ? 50 : 0);
    else if (f->stride_um <= 0) rw = f->plan.runway_leap_mm;
    else {
        rw = f->plan.runway_hop_mm + (f->stride_um + 999) / 1000;
        if (rw > f->plan.runway_leap_mm) rw = f->plan.runway_leap_mm;
    }
    if (s == S_FIRE) {
        if (f->cam != lvl) viol[1]++;
        if (IN.free_ahead_mm < rw) viol[2]++;
    }
    if (s == S_FLIGHT && f->gesture == G_LEAP &&
        f->flight_nom != (f->stride_um > 0 ? cubiq_fsm_stride_flight_us(f->stride_um) : T_FLIGHT_LEAP_US))
        viol[3]++;
    if (f->cam < 0 || f->cam > full) viol[4]++;
    if ((s == S_LOCK || s == S_ARMED) && f->cam != lvl) viol[4]++;
    if (f->walk) {
        int32_t c = cur_of(f);
        if (last_cur > 0 && c > last_cur) viol[5]++;
        if (c < f->floor_um) viol[6]++;
        if (walk_floor >= 0 && f->floor_um != walk_floor) viol[9]++;
        last_cur = c;
    }
}

static int fuzz(uint64_t seed, long n) {
    rs = seed * 2654435761ULL + 1;
    static cubiq_fsm f;
    static cubiq_g12 g;
    long fired = 0, walks = 0, shortened = 0, floored = 0;
    for (long i = 0; i < n; i++) {
        cubiq_g12_reset(&g);
        for (int k = 0; k < 5; k++) cubiq_g12_record(&g, G12_LEAP, 2000, CUBIQ_G12_T_LEAP_US, 0, 0);
        cubiq_fsm_init(&f, &g, hook, NULL);
        cubiq_gesture ge = chance(700000) ? G_LEAP : (cubiq_gesture)rint_(G_SETTLE, G_JUMP);
        int v1 = (int)rint_(0, 1), credit = (int)rint_(0, 1); /* sequenced: argument order is unspecified */
        cubiq_plan p = plan_of(ge, v1, credit);
        int32_t stride = (int32_t)rint_(0, 46000), fl = chance(200000) ? 0 : (int32_t)rint_(0, 46000);
        last_cur = -1;
        walk_floor = -1; /* set once start returns; the hook's first call is inside start */
        IN = benign();
        IN.free_ahead_mm = (int32_t)rint_(0, 320);
        if (cubiq_fsm_start_walk(&f, &p, &IN, stride, fl) != 0) continue;
        walk_floor = f.floor_um;
        if (f.walk) {
            walks++;
            int32_t c = cur_of(&f);
            int32_t want = fl < CUBIQ_STRIDE_MIN_UM ? CUBIQ_STRIDE_MIN_UM : fl;
            if (want > c) want = c;
            if (f.floor_um != want) viol[9]++;
            last_cur = c;
        }
        int64_t t = 0, horizon = rint_(200000, 14000000);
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
            if (f.redecide && chance(300000)) cubiq_fsm_redirect(&f, (cubiq_gesture)rint_(G_NONE, G_HOP));
            cubiq_fsm_poll(&f, &IN, t);
        }
        IN = benign();
        for (int k = 0; k < 4000; k++) {
            t += 10000;
            if (f.redecide) cubiq_fsm_redirect(&f, G_NONE);
            cubiq_fsm_poll(&f, &IN, t);
            if (k >= 500 && cubiq_fsm_at_rest(&f)) break;
        }
        if (!cubiq_fsm_at_rest(&f) || f.cam != 0) viol[8]++;
        if (f.illegal || f.fwd_after_fall) viol[7]++;
        if (f.fired) fired++;
        if (f.reason && !strcmp(f.reason, "G1_stride_shortened")) shortened++;
        if (f.walk && f.floor_um > CUBIQ_STRIDE_MIN_UM) floored++;
    }
    long tot = 0;
    printf("{\"runs\":%ld,\"fired\":%ld,\"walks\":%ld,\"walks_with_floor_above_min\":%ld,\"shortened_last\":%ld",
           n, fired, walks, floored, shortened);
    for (int k = 1; k <= 9; k++) { printf(",\"%s\":%ld", VNAME[k], viol[k]); tot += viol[k]; }
    printf("}\n");
    return tot ? 1 : 0;
}

/* ------------------------------------------------------------------ closed-loop traverse (R20 loop) */
#define SIG_TOF_MM 5.0
#define SIG_POS_SLIP_MM 0.5
#define SLIP_DEG 1.044
#define TURN_SCALE 0.03
#define BAND_MDEG 500
#define MAX_FLIGHTS 60
#define ARM_LEAP_S 1.1
#define RISE_LEAP_MM 17.32
#define RISE_HOP_MM 10.0

static int32_t to_mdeg(double deg) { return cubiq_wrap_mdeg((int64_t)llround(deg * 1000.0)); }
static double wrap_deg(double d) { while (d > 180) d -= 360; while (d <= -180) d += 360; return d; }
static double turn_energy_mj(int32_t mdeg, int64_t flight_us) {
    int64_t tau = flight_us * (YAW_WIN_END_PPM - YAW_WIN_START_PPM) / 1000000;
    int64_t th = (int64_t)(mdeg < 0 ? -mdeg : mdeg) * YAW_MDEG_TO_NRAD;
    int64_t t = th * 4 * YAW_I_BODY_GMM2 / (tau * tau);
    return cubiq_turn_energy_uj((int32_t)t, flight_us, 2800) / 1000.0;
}
static int cmp_d(const void *a, const void *b) {
    double x = *(const double *)a, y = *(const double *)b;
    return x < y ? -1 : x > y;
}
static double pct(double *v, long n, double p) {
    if (n == 0) return -1;
    qsort(v, (size_t)n, sizeof *v, cmp_d);
    long i = (long)(p * n);
    if (i >= n) i = n - 1;
    return v[i];
}
static cubiq_loop L;

static int trav(long n, int32_t sigma, int finish, int shove, int mode) {
    const double goal_mm = 200, sig_range = 0.1;
    double *worst = malloc(sizeof(double) * n), *along = malloc(sizeof(double) * n);
    double *over = malloc(sizeof(double) * n), *fl = malloc(sizeof(double) * n);
    long arrived = 0, stopped = 0, timeout = 0, nf = 0, pivots = 0, clipped = 0, swings = 0;
    double energy = 0, short_mdeg = 0;
    int32_t gain, gate;
    cubiq_heading_tune(sigma, 1044, &gain, &gate);
    if (gate > 12000) gate = 12000;
    cubiq_stride_cfg s = mode == 2 ? cubiq_stride_swing_fsm() : cubiq_stride_swing();
    s.finish = (uint8_t)finish;
    cubiq_stride_cfg hop = cubiq_stride_swing();
    int32_t lim_hop = cubiq_stride_limit_mdeg(&hop, T_FLIGHT_HOP_US);
    for (long run = 0; run < n; run++) {
        memset(&L, 0, sizeof L);
        L.wheel.on = 1;
        L.wheel.fix_gain_ppm = gain;
        L.wheel.shove_mdeg = gate;
        L.wheel.step_mdeg = 3000;
        L.target_mdeg = CUBIQ_HEADING_UNKNOWN;
        L.heading_mdeg = 0;
        double x = 0, y = 0, h = gauss() * SLIP_DEG, peak = 0;
        int flights = 0;
        int shove_at = shove ? 1 + (int)(ru() * 6) : -1;
        cubiq_trav_cfg c = cubiq_trav_default((int32_t)llround(goal_mm * 1000));
        c.corridor_um = 25000;
        cubiq_trav_est pe;
        cubiq_trav_est_reset(&pe);
        for (;;) {
            if (flights == shove_at) h = wrap_deg(h + (15 + ru() * 25) * (ru() < 0.5 ? -1 : 1));
            if (flights >= MAX_FLIGHTS) { timeout++; break; }
            int32_t xf = (int32_t)llround((x + gauss() * SIG_TOF_MM) * 1000), yf = (int32_t)llround((y + gauss() * SIG_TOF_MM) * 1000);
            cubiq_loop_heading_fix(&L, to_mdeg(h + gauss() * sigma / 1000.0));
            cubiq_trav_est_fix(&pe, xf, yf, 300000);
            cubiq_stride_step o = cubiq_stride_plan(&c, &s, pe.x_um, pe.y_um, L.heading_mdeg);
            if (o.step.act == TRAV_ARRIVED) {
                arrived++;
                worst[nf] = peak; along[nf] = fabs(x - goal_mm); over[nf] = x - goal_mm > 0 ? x - goal_mm : 0;
                fl[nf] = flights; nf++;
                break;
            }
            if (o.step.act != TRAV_SWING && o.step.act != TRAV_PIVOT) { stopped++; break; }
            int pivot = o.step.act == TRAV_PIVOT;
            pivots += pivot;
            /* the flight the FSM actually gives this stride (F177); MODE 0 keeps the planner's (R20) */
            int64_t flight = pivot ? T_FLIGHT_HOP_US : (mode == 0 ? o.flight_us : cubiq_fsm_stride_flight_us(o.stride_um));
            int32_t lim = pivot ? lim_hop : o.limit_mdeg;
            int32_t u = o.step.turn_mdeg;
            if (u <= BAND_MDEG && u >= -BAND_MDEG) u = 0;
            if (u > lim) u = lim;
            if (u < -lim) u = -lim;
            int32_t ub = u; /* what the planner expects the wheel to turn (and books into heading) */
            if (!pivot && mode != 0) {
                /* the yaw region clips to the limit of the flight that actually flies (R21 F182) */
                int32_t real = cubiq_stride_limit_mdeg(&s, flight);
                if (u > real) u = real;
                if (u < -real) u = -real;
                if (u != ub) { clipped++; short_mdeg += fabs((double)(ub - u)); }
            }
            if (!pivot) {
                swings++;
                double len = o.stride_um / 1000.0;
                double d = len * (1 + gauss() * sig_range);
                x += d * cos(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                y += d * sin(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                cubiq_trav_est_hop(&pe, o.stride_um, L.heading_mdeg);
            } else {
                x += gauss() * SIG_POS_SLIP_MM; y += gauss() * SIG_POS_SLIP_MM;
            }
            h = wrap_deg(h + u / 1000.0 * (1 + gauss() * TURN_SCALE) + gauss() * SLIP_DEG);
            /* the region books the turn it made (R17 F150), not the one it was asked for */
            L.heading_mdeg = cubiq_wrap_mdeg((int64_t)L.heading_mdeg + u);
            energy += turn_energy_mj(u, flight);
            flights++;
            if (fabs(y) > peak) peak = fabs(y);
        }
    }
    long o15 = 0;
    for (long i = 0; i < nf; i++) o15 += worst[i] >= 15.0;
    double p98w = pct(worst, nf, 0.98), p98a = pct(along, nf, 0.98), p98o = pct(over, nf, 0.98);
    double p50f = pct(fl, nf, 0.50), p98f = pct(fl, nf, 0.98);
    printf("{\"n\":%ld,\"mode\":%d,\"arrived\":%ld,\"stopped\":%ld,\"timeout\":%ld,\"p98_path_mm\":%.2f,\"over15\":%ld,"
           "\"p98_along_mm\":%.2f,\"p98_overshoot_mm\":%.2f,\"flights_p50\":%.0f,\"flights_p98\":%.0f,"
           "\"pivots_per_run\":%.3f,\"clipped_per_run\":%.3f,\"clipped_share\":%.4f,\"mdeg_lost_per_run\":%.1f,"
           "\"mj_per_run\":%.1f}\n",
           n, mode, arrived, stopped, timeout, p98w, o15, p98a, p98o, p50f, p98f, (double)pivots / n,
           (double)clipped / n, swings ? (double)clipped / swings : 0.0, short_mdeg / n, energy / n);
    free(worst); free(along); free(over); free(fl);
    return 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && !strcmp(argv[1], "clock")) return clock_();
    if (argc >= 2 && !strcmp(argv[1], "floor")) return floor_();
    if (argc >= 2 && !strcmp(argv[1], "scen")) { scen(); return 0; }
    if (argc >= 4 && !strcmp(argv[1], "fuzz")) return fuzz(strtoull(argv[2], 0, 10), atol(argv[3]));
    if (argc >= 8 && !strcmp(argv[1], "trav")) {
        rs = 88172645463325252ULL ^ (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        return trav(atol(argv[2]), atoi(argv[4]), atoi(argv[5]), atoi(argv[6]), atoi(argv[7]));
    }
    fprintf(stderr, "usage: see header\n");
    return 2;
}
