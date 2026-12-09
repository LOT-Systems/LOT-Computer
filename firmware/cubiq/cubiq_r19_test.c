/*
 * CUBIQ(tm) Quantum Cube — R19 test driver: the v.2 traverse planner and the heading tune.
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md. Driven by scripts/cubiq-r19-traverse.py.
 *
 *   cubiq_r19_test scen                    planner scenarios t1-t8 and the tune table (JSON lines)
 *   cubiq_r19_test unit N                  N random cases: trig accuracy, planner invariants P1-P6
 *   cubiq_r19_test trav N SEED SIGMA GAIN GATE PREDICT PIVOT LAG STEP SHOVE POSGAIN CORRIDOR_UM
 *                                          N closed-loop 200 mm traverses (JSON line of statistics)
 *
 * The closed loop uses the firmware as it is: cubiq_trav_plan() to plan, the R18 cubiq_loop_heading_fix()
 * to estimate, cubiq_yaw_limit_mdeg() and cubiq_turn_energy_limit_mdeg() to limit each flight. Only the
 * world (where the cube really is, what the sensors really read) is modelled here, in double.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_loop.h"
#include "cubiq_nav.h"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

/* ------------------------------------------------------------------------- rng */
static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static double ru(void) { return ((rnd64() >> 11) + 0.5) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2.0 * log(ru())) * cos(2.0 * M_PI * ru()); }

/* ------------------------------------------------------------------------- world constants (EST) */
#define HOP_MM 20.0
#define GOAL_MM 200.0
#define SIG_TOF_MM 5.0       /* R10: lateral ToF fix */
#define SIG_POS_SLIP_MM 0.5  /* R10: landing position slip */
#define SIG_RANGE 0.10       /* R10: hop length scatter */
#define SLIP_DEG 1.044       /* R10: landing yaw slip (1.0 + trim 0.3, rss) */
#define TURN_SCALE 0.03      /* R18: achieved turn x (1 +- 3 %) */
#define T_SWING_US 84000     /* R10: 20 mm @60 deg swing-hop flight */
#define KM_UNM 2800
#define BUDGET_UJ 466250
#define BAND_MDEG 500
#define MAX_FLIGHTS 40

static int32_t to_mdeg(double deg) { return cubiq_wrap_mdeg((int64_t)llround(deg * 1000.0)); }
static double wrap_deg(double d) { while (d > 180) d -= 360; while (d <= -180) d += 360; return d; }

static int32_t flight_limit(int64_t flight_us) {
    int32_t a = cubiq_yaw_limit_mdeg(flight_us);
    int32_t b = cubiq_turn_energy_limit_mdeg(BUDGET_UJ, KM_UNM, flight_us);
    return a < b ? a : b;
}

static double turn_energy_mj(int32_t mdeg, int64_t flight_us) {
    int64_t tau = flight_us * (YAW_WIN_END_PPM - YAW_WIN_START_PPM) / 1000000;
    int64_t th = (int64_t)(mdeg < 0 ? -mdeg : mdeg) * YAW_MDEG_TO_NRAD;
    int64_t t = th * 4 * YAW_I_BODY_GMM2 / (tau * tau); /* uN·m */
    return cubiq_turn_energy_uj((int32_t)t, flight_us, KM_UNM) / 1000.0;
}

/* ------------------------------------------------------------------------- scenarios */
static void pr_step(const char *name, cubiq_trav_step s) {
    printf("{\"scen\":\"%s\",\"act\":\"%s\",\"target\":%d,\"turn\":%d,\"px\":%d,\"py\":%d}\n", name,
           cubiq_trav_act_name(s.act), s.target_mdeg == NAV_HEADING_UNKNOWN ? -999999 : s.target_mdeg,
           s.turn_mdeg, s.pred_x_um, s.pred_y_um);
}

static void scen(void) {
    cubiq_trav_cfg c = cubiq_trav_default(200000);
    pr_step("t1_on_track", cubiq_trav_plan(&c, 0, 0, 0));
    pr_step("t2_left_5mm", cubiq_trav_plan(&c, 0, 5000, 0));
    pr_step("t3_heading_5deg_predicted", cubiq_trav_plan(&c, 0, 0, 5000));
    cubiq_trav_cfg n = c; n.predict = 0;
    pr_step("t4_heading_5deg_no_predict", cubiq_trav_plan(&n, 0, 0, 5000));
    pr_step("t5_shoved_30deg_pivot", cubiq_trav_plan(&c, 60000, 2000, 30000));
    pr_step("t6_backwards_pivot", cubiq_trav_plan(&c, 60000, 0, 179000));
    pr_step("t7_arrived", cubiq_trav_plan(&c, 191000, 1000, 0));
    pr_step("t8_corridor", cubiq_trav_plan(&c, 100000, -15500, 0));
    pr_step("t9_unknown", cubiq_trav_plan(&c, 100000, 0, NAV_HEADING_UNKNOWN));
    pr_step("t10_edge_of_corridor_pivot", cubiq_trav_plan(&c, 100000, 13000, 9000));
    cubiq_trav_cfg bad = c; bad.hop_um = 0;
    pr_step("t11_bad_config", cubiq_trav_plan(&bad, 0, 0, 0));
    printf("{\"limits\":{\"swing_mdeg\":%d,\"hop_mdeg\":%d,\"swing_energy_mdeg\":%d,\"hop_energy_mdeg\":%d}}\n",
           cubiq_yaw_limit_mdeg(T_SWING_US), cubiq_yaw_limit_mdeg(T_FLIGHT_HOP_US),
           cubiq_turn_energy_limit_mdeg(BUDGET_UJ, KM_UNM, T_SWING_US),
           cubiq_turn_energy_limit_mdeg(BUDGET_UJ, KM_UNM, T_FLIGHT_HOP_US));
    static const int32_t sig[] = {0, 250, 500, 1000, 1500, 2000, 3000, 5000};
    for (unsigned i = 0; i < sizeof sig / sizeof sig[0]; i++) {
        int32_t g, gate;
        cubiq_heading_tune(sig[i], 1044, &g, &gate);
        printf("{\"tune\":{\"sigma\":%d,\"gain_ppm\":%d,\"gate_mdeg\":%d}}\n", sig[i], g, gate);
    }
}

/* ------------------------------------------------------------------------- unit */
static int unit(long n) {
    long fails = 0;
    double max_sin = 0, max_atan = 0;
    for (long k = 0; k < n; k++) {
        int32_t a = (int32_t)(rnd64() % 2000001) - 1000000; /* +-1000 deg */
        int32_t s, c;
        nav_sincos_q30(a, &s, &c);
        double r = a / 1000.0 * M_PI / 180.0;
        double es = fabs(s / 1073741824.0 - sin(r)), ec = fabs(c / 1073741824.0 - cos(r));
        if (es > max_sin) max_sin = es;
        if (ec > max_sin) max_sin = ec;
        int64_t y = (int64_t)(rnd64() % 4000000001ULL) - 2000000000LL, x = (int64_t)(rnd64() % 4000000001ULL) - 2000000000LL;
        if (k % 7 == 0) { y /= 100000; x /= 3; }
        int32_t at = nav_atan2_mdeg(y, x);
        if (x || y) {
            double ref = atan2((double)y, (double)x) * 180.0 / M_PI * 1000.0;
            double d = fabs(wrap_deg((at - ref) / 1000.0)) * 1000.0;
            if (d > max_atan) max_atan = d;
        }
        /* planner invariants */
        cubiq_trav_cfg cf = cubiq_trav_default(200000);
        cf.predict = rnd64() & 1;
        cf.pivot = rnd64() & 1;
        int32_t px = (int32_t)(rnd64() % 260001) - 30000, py = (int32_t)(rnd64() % 40001) - 20000;
        int32_t ph = (rnd64() % 50 == 0) ? NAV_HEADING_UNKNOWN : (int32_t)(rnd64() % 720001) - 360000;
        cubiq_trav_step st = cubiq_trav_plan(&cf, px, py, ph);
        int bad = 0;
        int64_t apy = py < 0 ? -(int64_t)py : py;
        if (apy > cf.corridor_um && st.act != TRAV_STOP_CORRIDOR) bad |= 1;           /* P1 corridor first */
        if (apy <= cf.corridor_um && ph == NAV_HEADING_UNKNOWN && st.act != TRAV_STOP_HEADING) bad |= 2; /* P2 */
        if (st.act == TRAV_SWING || st.act == TRAV_PIVOT) {
            if (st.target_mdeg > cf.clip_mdeg || st.target_mdeg < -cf.clip_mdeg) bad |= 4; /* P3 aim clipped */
            if (st.turn_mdeg != cubiq_wrap_mdeg((int64_t)st.target_mdeg - ph)) bad |= 8;   /* P4 turn = target - h */
            if (cf.goal_um - px < cf.hop_um / 2) bad |= 16;                                /* P5 no hop past goal */
            if (cf.pivot && st.act == TRAV_SWING) {                                         /* P6 pivot rule */
                int32_t at2 = st.turn_mdeg < 0 ? -st.turn_mdeg : st.turn_mdeg;
                int64_t ap = st.pred_y_um < 0 ? -(int64_t)st.pred_y_um : st.pred_y_um;
                if (at2 > cf.turn_mdeg || ap > cf.corridor_um) bad |= 32;
            }
            if (st.act == TRAV_PIVOT && !cf.pivot) bad |= 64;
        }
        if (bad) {
            if (fails < 5) printf("{\"unit_fail\":%d,\"x\":%d,\"y\":%d,\"h\":%d,\"act\":\"%s\"}\n", bad, px, py, ph,
                                  cubiq_trav_act_name(st.act));
            fails++;
        }
    }
    /* tune: matches the double formula */
    double max_g = 0, max_gate = 0;
    for (int s = 0; s <= 30000; s += 37) {
        int32_t g, gate;
        cubiq_heading_tune(s, 1044, &g, &gate);
        double q = 1.044 * 1.044, r = (s / 1000.0) * (s / 1000.0);
        double P = (q + sqrt(q * q + 4 * q * r)) / 2, K = P / (P + r), G = 4 * sqrt(P + r) * 1000;
        if (fabs(g / 1e6 - K) > max_g) max_g = fabs(g / 1e6 - K);
        if (fabs(gate - G) > max_gate) max_gate = fabs(gate - G);
    }
    printf("{\"unit\":%ld,\"fails\":%ld,\"max_sincos_err\":%.3e,\"max_atan_err_mdeg\":%.3f,\"tune_gain_err\":%.2e,"
           "\"tune_gate_err_mdeg\":%.2f}\n", n, fails, max_sin, max_atan, max_g, max_gate);
    return fails ? 1 : 0;
}

/* ------------------------------------------------------------------------- closed-loop traverse */
typedef struct {
    long n;
    int32_t sigma, gain, gate;
    int predict, pivot, lag, step, shove;
    int32_t pos_gain;   /* F167 position blend, ppm; 0 = each look overwrites (R04-R10) */
    int32_t corridor;   /* planner corridor, um */
} trav_cfg;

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

static cubiq_loop L; /* only the R18 estimator fields are used */

static int trav(const trav_cfg *t) {
    double *fin = malloc(sizeof(double) * t->n), *worst = malloc(sizeof(double) * t->n);
    double *fl = malloc(sizeof(double) * t->n);
    long arrived = 0, corridor = 0, timeout = 0, nf = 0, pivots = 0, snaps = 0, shoves_real = 0, gate_fires = 0;
    double energy = 0;
    int32_t lim_swing = flight_limit(T_SWING_US), lim_hop = flight_limit(T_FLIGHT_HOP_US);
    for (long run = 0; run < t->n; run++) {
        memset(&L, 0, sizeof L);
        L.wheel.on = 1;
        L.wheel.fix_gain_ppm = t->gain;
        L.wheel.shove_mdeg = t->gate;
        L.wheel.step_mdeg = t->step > 0 ? t->step : 3000;
        L.target_mdeg = CUBIQ_HEADING_UNKNOWN;
        L.heading_mdeg = 0;               /* placed facing the goal, estimate starts right (D93) */
        double x = 0, y = 0, h = gauss() * SLIP_DEG; /* true state; placement leaves a slip-sized error */
        double peak = 0;
        int flights = 0, reaim = 0, done = 0;
        int shove_at = t->shove ? 2 + (int)(ru() * 6) : -1;
        cubiq_trav_cfg c = cubiq_trav_default((int32_t)(GOAL_MM * 1000));
        c.turn_mdeg = lim_swing;
        c.clip_mdeg = lim_swing < 9900 ? lim_swing : 9900;
        c.predict = (uint8_t)t->predict;
        c.pivot = (uint8_t)t->pivot;
        c.corridor_um = t->corridor;
        cubiq_trav_est pe;
        cubiq_trav_est_reset(&pe);
        while (!done) {
            if (flights == shove_at) { /* something slides the cube round without lifting it (R18 F156) */
                double s = (15 + ru() * 25) * (ru() < 0.5 ? -1 : 1);
                h = wrap_deg(h + s);
                shoves_real++;
            }
            if (flights >= MAX_FLIGHTS) { timeout++; break; }
            /* the look: ToF position and table-edge heading fix */
            int32_t xf = (int32_t)llround((x + gauss() * SIG_TOF_MM) * 1000), yf = (int32_t)llround((y + gauss() * SIG_TOF_MM) * 1000);
            int32_t hf = to_mdeg(h + gauss() * t->sigma / 1000.0);
            if (t->lag) {
                uint32_t sh0 = L.shoves;
                cubiq_loop_heading_fix(&L, hf);
                if (L.shoves != sh0) { reaim = 1; gate_fires++; }
            }
            int32_t hest = t->lag ? L.heading_mdeg : to_mdeg(h);
            cubiq_trav_est_fix(&pe, xf, yf, t->lag ? t->pos_gain : 0);
            cubiq_trav_step st = cubiq_trav_plan(&c, pe.x_um, pe.y_um, hest);
            if (st.act == TRAV_ARRIVED) { arrived++; fin[nf] = fabs(y); worst[nf] = peak; fl[nf] = flights; nf++; break; }
            if (st.act != TRAV_SWING && st.act != TRAV_PIVOT) { corridor++; if (st.act == TRAV_STOP_HEADING) pe.valid = 0; fin[nf] = fabs(y); worst[nf] = fmax(peak, fabs(y)); fl[nf] = flights; nf++; break; }
            int pivot = st.act == TRAV_PIVOT;
            pivots += pivot;
            int64_t flight = pivot ? T_FLIGHT_HOP_US : T_SWING_US;
            int32_t lim = pivot ? lim_hop : lim_swing;
            int32_t u = st.turn_mdeg;
            if (u <= BAND_MDEG && u >= -BAND_MDEG) { u = 0; reaim = 0; }
            if (reaim && t->step > 0) { if (u > t->step) u = t->step; if (u < -t->step) u = -t->step; }
            if (u > lim) u = lim;
            if (u < -lim) u = -lim;
            if (!pivot && (u > 5000 || u < -5000) && reaim) snaps++;
            if (!t->lag) {
                /* R10 model: the aim is applied to THIS hop, with perfect heading knowledge */
                h = st.target_mdeg / 1000.0 + gauss() * SLIP_DEG;
                double d = HOP_MM * (1 + gauss() * SIG_RANGE);
                x += d * cos(h * M_PI / 180); y += d * sin(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
            } else {
                if (!pivot) {
                    double d = HOP_MM * (1 + gauss() * SIG_RANGE);
                    x += d * cos(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                    y += d * sin(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                } else {
                    x += gauss() * SIG_POS_SLIP_MM; y += gauss() * SIG_POS_SLIP_MM;
                }
                h = wrap_deg(h + u / 1000.0 * (1 + gauss() * TURN_SCALE) + gauss() * SLIP_DEG);
                if (!pivot) cubiq_trav_est_hop(&pe, c.hop_um, L.heading_mdeg); /* launched on the pre-turn estimate */
                L.heading_mdeg = cubiq_wrap_mdeg((int64_t)L.heading_mdeg + u); /* F150: book the achieved turn */
                energy += turn_energy_mj(u, flight);
                if (reaim) { int32_t e2 = cubiq_wrap_mdeg((int64_t)st.target_mdeg - L.heading_mdeg); if (e2 <= BAND_MDEG && e2 >= -BAND_MDEG) reaim = 0; }
            }
            flights++;
            if (fabs(y) > peak) peak = fabs(y);
        }
    }
    double p98f = pct(fin, nf, 0.98), p98w = pct(worst, nf, 0.98), p50w = pct(worst, nf, 0.50);
    double fl50 = pct(fl, nf, 0.50), fl98 = pct(fl, nf, 0.98);
    long over = 0;
    for (long i = 0; i < nf; i++) over += worst[i] >= 15.0;
    printf("{\"n\":%ld,\"arrived\":%ld,\"stopped\":%ld,\"timeout\":%ld,\"p98_final_mm\":%.2f,\"p50_worst_mm\":%.2f,"
           "\"p98_worst_mm\":%.2f,\"over15\":%ld,\"flights_p50\":%.0f,\"flights_p98\":%.0f,\"pivots_per_run\":%.3f,"
           "\"snaps\":%ld,\"shoves\":%ld,\"gate_fires\":%ld,\"mj_per_run\":%.2f,\"lim_swing\":%d,\"lim_hop\":%d}\n",
           t->n, arrived, corridor, timeout, p98f, p50w, p98w, over, fl50, fl98, (double)pivots / t->n, snaps,
           shoves_real, gate_fires, energy / t->n, lim_swing, lim_hop);
    free(fin); free(worst); free(fl);
    return 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && !strcmp(argv[1], "scen")) { scen(); return 0; }
    if (argc >= 3 && !strcmp(argv[1], "unit")) return unit(atol(argv[2]));
    if (argc >= 14 && !strcmp(argv[1], "trav")) {
        trav_cfg t;
        t.n = atol(argv[2]);
        rs = 88172645463325252ULL ^ (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        t.sigma = atoi(argv[4]); t.gain = atoi(argv[5]); t.gate = atoi(argv[6]);
        t.predict = atoi(argv[7]); t.pivot = atoi(argv[8]); t.lag = atoi(argv[9]);
        t.step = atoi(argv[10]); t.shove = atoi(argv[11]);
        t.pos_gain = atoi(argv[12]); t.corridor = atoi(argv[13]);
        return trav(&t);
    }
    fprintf(stderr, "usage: see header\n");
    return 2;
}
