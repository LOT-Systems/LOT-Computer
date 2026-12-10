/*
 * CUBIQ(tm) Quantum Cube — R20 test driver: stride length and the finish (cubiq_stride, F169-F175).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md. Driven by scripts/cubiq-r20-stride.py.
 *
 *   cubiq_r20_test scen                 stride scenarios s1-s10 (JSON lines)
 *   cubiq_r20_test unit N               N random cases: invariants S1-S9
 *   cubiq_r20_test trav N SEED SIGMA STRIDE FINISH SHOVE GOAL_MM SIG_RANGE_PPM MIN_UM
 *                                       N closed-loop traverses (JSON line of statistics)
 *
 * The closed loop is R19's (cubiq_r19_test.c trav) with the R19 configuration fixed (prediction, pivot,
 * position blend 0.3, stop line 25 mm, no D87 steps, gain and gate from cubiq_heading_tune(sigma) with
 * the walking gate min(tuned, 12 deg)), and the stride chosen per step by cubiq_stride_plan().
 * Only the world is modelled here, in double.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_loop.h"
#include "cubiq_nav.h"
#include "cubiq_stride.h"
#include "cubiq_yaw.h"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static double ru(void) { return ((rnd64() >> 11) + 0.5) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2.0 * log(ru())) * cos(2.0 * M_PI * ru()); }

/* world constants (EST, all from R10-R19) */
#define SIG_TOF_MM 5.0
#define SIG_POS_SLIP_MM 0.5
#define SLIP_DEG 1.044
#define TURN_SCALE 0.03
#define BAND_MDEG 500
#define MAX_FLIGHTS 60
/* arm time: spring energy ∝ apex rise; LEAP (17.32 mm rise) arms in 1.1 s (T_ARM_LEAP_V0_US). A stride
 * at the same 60 deg launch rises len * tan(60)/4; an in-place HOP rises 10 mm. EST until B62. */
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

static cubiq_trav_cfg base_cfg(int32_t goal_um) {
    cubiq_trav_cfg c = cubiq_trav_default(goal_um);
    c.corridor_um = 25000; /* R19 D103 stop line */
    return c;
}

/* ------------------------------------------------------------------------- scenarios */
static void pr(const char *name, cubiq_stride_step s) {
    printf("{\"scen\":\"%s\",\"act\":\"%s\",\"stride\":%d,\"flight\":%lld,\"limit\":%d,\"target\":%d,\"turn\":%d}\n",
           name, cubiq_trav_act_name(s.step.act), s.stride_um, (long long)s.flight_us, s.limit_mdeg,
           s.step.target_mdeg == NAV_HEADING_UNKNOWN ? -999999 : s.step.target_mdeg, s.step.turn_mdeg);
}

static void scen(void) {
    cubiq_trav_cfg c = base_cfg(200000);
    cubiq_stride_cfg sw = cubiq_stride_swing(), lp = cubiq_stride_leap();
    cubiq_stride_cfg swf = sw, lpf = lp;
    swf.finish = 1; lpf.finish = 1;
    pr("s1_swing_start", cubiq_stride_plan(&c, &sw, 0, 0, 0));
    pr("s2_leap_start", cubiq_stride_plan(&c, &lp, 0, 0, 0));
    pr("s3_swing_191mm_r19_arrives", cubiq_stride_plan(&c, &sw, 191000, 0, 0));
    pr("s4_swing_191mm_finish_hops_9", cubiq_stride_plan(&c, &swf, 191000, 0, 0));
    pr("s5_leap_181mm_r19_arrives", cubiq_stride_plan(&c, &lp, 181000, 0, 0));
    pr("s6_leap_181mm_finish_19", cubiq_stride_plan(&c, &lpf, 181000, 0, 0));
    pr("s7_leap_150mm_finish_2x25", cubiq_stride_plan(&c, &lpf, 150000, 0, 0));
    pr("s8_finish_197mm_arrived", cubiq_stride_plan(&c, &swf, 197000, 0, 0));
    pr("s9_finish_past_goal_arrived", cubiq_stride_plan(&c, &swf, 206000, 0, 0));
    pr("s10_finish_corridor_first", cubiq_stride_plan(&c, &swf, 199000, 26000, 0));
    pr("s11_leap_shoved_15deg_pivot", cubiq_stride_plan(&c, &lp, 40000, 0, 15000));
    pr("s12_finish_195mm_min_stride", cubiq_stride_plan(&c, &swf, 195000, 0, 0));
    int64_t f8 = cubiq_stride_flight_us(&sw, 8000), f10 = cubiq_stride_flight_us(&sw, 10000);
    printf("{\"limits\":{\"swing20\":%d,\"leap40\":%d,\"swing8\":%d,\"swing10\":%d,\"f8\":%lld,\"f10\":%lld,"
           "\"leap_physics\":%d,\"hop\":%d}}\n",
           cubiq_stride_limit_mdeg(&sw, sw.flight_us), cubiq_stride_limit_mdeg(&lp, lp.flight_us),
           cubiq_stride_limit_mdeg(&sw, f8), cubiq_stride_limit_mdeg(&sw, f10), (long long)f8, (long long)f10,
           cubiq_yaw_limit_mdeg(lp.flight_us), cubiq_stride_limit_mdeg(&sw, T_FLIGHT_HOP_US));
}

/* ------------------------------------------------------------------------- unit */
static int unit(long n) {
    long fails = 0;
    double max_ft = 0;
    for (long k = 0; k < n; k++) {
        cubiq_trav_cfg c = base_cfg(50000 + (int32_t)(rnd64() % 450001));
        cubiq_stride_cfg s = (rnd64() & 1) ? cubiq_stride_leap() : cubiq_stride_swing();
        s.finish = rnd64() & 1;
        s.min_um = 4000 + (int32_t)(rnd64() % 12001);
        if (s.min_um > s.stride_um) s.min_um = s.stride_um;
        c.pivot = rnd64() & 1;
        int32_t x = (int32_t)(rnd64() % 600001) - 50000, y = (int32_t)(rnd64() % 60001) - 30000;
        int32_t h = (rnd64() % 40 == 0) ? NAV_HEADING_UNKNOWN : (int32_t)(rnd64() % 360000) - 179999;
        cubiq_stride_step o = cubiq_stride_plan(&c, &s, x, y, h);
        int64_t r = (int64_t)c.goal_um - x;
        int ay = y < 0 ? -y : y;
        int bad = 0;
        if (ay > c.corridor_um && o.step.act != TRAV_STOP_CORRIDOR) bad |= 1;                   /* S1 */
        if (ay <= c.corridor_um && h == NAV_HEADING_UNKNOWN && o.step.act != TRAV_STOP_HEADING) bad |= 2; /* S2 */
        if (o.step.act == TRAV_SWING) {
            if (o.stride_um > s.stride_um || o.stride_um < s.min_um) bad |= 4;                  /* S3 bounds */
            if (s.finish && o.stride_um > r + s.min_um) bad |= 8;                               /* S4 overshoot */
            if (s.finish && r >= 2 * (int64_t)s.stride_um && o.stride_um != s.stride_um) bad |= 256; /* S8 zone */
            if (!s.finish && o.stride_um != s.stride_um) bad |= 512;                            /* S9 R19 */
            if (s.cap_mdeg && o.limit_mdeg > s.cap_mdeg) bad |= 16;                             /* S5 cap */
            if (c.pivot) {
                int t = o.step.turn_mdeg < 0 ? -o.step.turn_mdeg : o.step.turn_mdeg;
                if (t > o.limit_mdeg) bad |= 32;                                                /* S6 one flight */
            }
        }
        if (ay <= c.corridor_um && h != NAV_HEADING_UNKNOWN) {
            int arrive_line = s.finish ? s.min_um / 2 : s.stride_um / 2;
            if ((r < arrive_line) != (o.step.act == TRAV_ARRIVED)) bad |= 64;                    /* S7 arrival */
        }
        /* flight time vs sqrt */
        int32_t L = 1000 + (int32_t)(rnd64() % 60000);
        double ft = (double)s.flight_us * sqrt((double)L / s.stride_um);
        double e = fabs((double)cubiq_stride_flight_us(&s, L) - ft);
        if (e > max_ft) max_ft = e;
        if (e > 1.0) bad |= 128;
        if (bad) {
            if (fails < 5)
                printf("{\"unit_fail\":%d,\"x\":%d,\"y\":%d,\"h\":%d,\"fin\":%d,\"act\":\"%s\",\"stride\":%d}\n", bad,
                       x, y, h, s.finish, cubiq_trav_act_name(o.step.act), o.stride_um);
            fails++;
        }
    }
    printf("{\"unit\":%ld,\"fails\":%ld,\"max_flight_err_us\":%.2f}\n", n, fails, max_ft);
    return fails ? 1 : 0;
}

/* ------------------------------------------------------------------------- closed-loop traverse */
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

static int trav(long n, int32_t sigma, int leap, int finish, int shove, double goal_mm, double sig_range,
                int32_t min_um) {
    double *worst = malloc(sizeof(double) * n), *along = malloc(sizeof(double) * n);
    double *over = malloc(sizeof(double) * n), *fl = malloc(sizeof(double) * n), *tm = malloc(sizeof(double) * n);
    double *dist = malloc(sizeof(double) * n);
    long arrived = 0, stopped = 0, timeout = 0, nf = 0, pivots = 0, short_strides = 0;
    double energy = 0;
    int32_t gain, gate;
    cubiq_heading_tune(sigma, 1044, &gain, &gate);
    if (gate > 12000) gate = 12000; /* R19 D101 walking gate */
    cubiq_stride_cfg s = leap ? cubiq_stride_leap() : cubiq_stride_swing();
    s.finish = (uint8_t)finish;
    s.min_um = min_um;
    cubiq_stride_cfg hop = cubiq_stride_swing(); /* a pivot is an in-place HOP: no LEAP cap */
    int32_t lim_hop = cubiq_stride_limit_mdeg(&hop, T_FLIGHT_HOP_US);
    for (long run = 0; run < n; run++) {
        memset(&L, 0, sizeof L);
        L.wheel.on = 1;
        L.wheel.fix_gain_ppm = gain;
        L.wheel.shove_mdeg = gate;
        L.wheel.step_mdeg = 3000;
        L.target_mdeg = CUBIQ_HEADING_UNKNOWN;
        L.heading_mdeg = 0;
        double x = 0, y = 0, h = gauss() * SLIP_DEG, peak = 0, t_arm = 0;
        int flights = 0, done = 0;
        int shove_at = shove ? 1 + (int)(ru() * (leap ? 3 : 6)) : -1; /* a shove somewhere in the first half */
        cubiq_trav_cfg c = base_cfg((int32_t)llround(goal_mm * 1000));
        cubiq_trav_est pe;
        cubiq_trav_est_reset(&pe);
        while (!done) {
            if (flights == shove_at) h = wrap_deg(h + (15 + ru() * 25) * (ru() < 0.5 ? -1 : 1));
            if (flights >= MAX_FLIGHTS) { timeout++; break; }
            int32_t xf = (int32_t)llround((x + gauss() * SIG_TOF_MM) * 1000), yf = (int32_t)llround((y + gauss() * SIG_TOF_MM) * 1000);
            cubiq_loop_heading_fix(&L, to_mdeg(h + gauss() * sigma / 1000.0));
            cubiq_trav_est_fix(&pe, xf, yf, 300000);
            cubiq_stride_step o = cubiq_stride_plan(&c, &s, pe.x_um, pe.y_um, L.heading_mdeg);
            if (o.step.act == TRAV_ARRIVED) {
                arrived++;
                worst[nf] = peak; along[nf] = fabs(x - goal_mm); over[nf] = x - goal_mm > 0 ? x - goal_mm : 0;
                fl[nf] = flights; tm[nf] = t_arm; dist[nf] = x - goal_mm; nf++;
                break;
            }
            if (o.step.act != TRAV_SWING && o.step.act != TRAV_PIVOT) { stopped++; break; }
            int pivot = o.step.act == TRAV_PIVOT;
            pivots += pivot;
            int64_t flight = pivot ? T_FLIGHT_HOP_US : o.flight_us;
            int32_t lim = pivot ? lim_hop : o.limit_mdeg;
            int32_t u = o.step.turn_mdeg;
            if (u <= BAND_MDEG && u >= -BAND_MDEG) u = 0;
            if (u > lim) u = lim;
            if (u < -lim) u = -lim;
            if (!pivot) {
                double len = o.stride_um / 1000.0;
                double d = len * (1 + gauss() * sig_range);
                x += d * cos(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                y += d * sin(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                t_arm += ARM_LEAP_S * (len * 1.7320508 / 4) / RISE_LEAP_MM;
                if (o.stride_um < s.stride_um) short_strides++;
                cubiq_trav_est_hop(&pe, o.stride_um, L.heading_mdeg);
            } else {
                x += gauss() * SIG_POS_SLIP_MM; y += gauss() * SIG_POS_SLIP_MM;
                t_arm += ARM_LEAP_S * RISE_HOP_MM / RISE_LEAP_MM;
            }
            h = wrap_deg(h + u / 1000.0 * (1 + gauss() * TURN_SCALE) + gauss() * SLIP_DEG);
            L.heading_mdeg = cubiq_wrap_mdeg((int64_t)L.heading_mdeg + u);
            energy += turn_energy_mj(u, flight);
            flights++;
            if (fabs(y) > peak) peak = fabs(y);
        }
    }
    long o15 = 0;
    for (long i = 0; i < nf; i++) o15 += worst[i] >= 15.0;
    double mean = 0;
    for (long i = 0; i < nf; i++) mean += dist[i];
    mean = nf ? mean / nf : 0;
    double p98w = pct(worst, nf, 0.98), p50a = pct(along, nf, 0.50), p98a = pct(along, nf, 0.98);
    double p98o = pct(over, nf, 0.98), p50f = pct(fl, nf, 0.50), p98f = pct(fl, nf, 0.98);
    double p50t = pct(tm, nf, 0.50), p98t = pct(tm, nf, 0.98);
    printf("{\"n\":%ld,\"arrived\":%ld,\"stopped\":%ld,\"timeout\":%ld,\"p98_path_mm\":%.2f,\"over15\":%ld,"
           "\"p50_along_mm\":%.2f,\"p98_along_mm\":%.2f,\"mean_along_mm\":%.2f,\"p98_overshoot_mm\":%.2f,"
           "\"flights_p50\":%.0f,\"flights_p98\":%.0f,\"pivots_per_run\":%.3f,\"short_per_run\":%.3f,"
           "\"mj_per_run\":%.1f,\"arm_s_p50\":%.2f,\"arm_s_p98\":%.2f,\"gain\":%d,\"gate\":%d,\"lim_hop\":%d}\n",
           n, arrived, stopped, timeout, p98w, o15, p50a, p98a, mean, p98o, p50f, p98f, (double)pivots / n,
           (double)short_strides / n, energy / n, p50t, p98t, gain, gate, lim_hop);
    free(worst); free(along); free(over); free(fl); free(tm); free(dist);
    return 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && !strcmp(argv[1], "scen")) { scen(); return 0; }
    if (argc >= 3 && !strcmp(argv[1], "unit")) return unit(atol(argv[2]));
    if (argc >= 11 && !strcmp(argv[1], "trav")) {
        rs = 88172645463325252ULL ^ (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        return trav(atol(argv[2]), atoi(argv[4]), atoi(argv[5]) == 40, atoi(argv[6]), atoi(argv[7]), atof(argv[8]),
                    atoi(argv[9]) / 1e6, atoi(argv[10]));
    }
    fprintf(stderr, "usage: see header\n");
    return 2;
}
