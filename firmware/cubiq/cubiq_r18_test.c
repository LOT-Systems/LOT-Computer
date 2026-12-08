/*
 * CUBIQ(tm) — R18 host driver: the heading estimator (F154-F158). Builds on the R17 driver (included below,
 * its main renamed), so the harness, the world model and the W1-W7 invariants are R17's, unchanged.
 * Host-only. Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R18.md
 *   r18 scen                                    named scenarios e1-e6, one JSON line each
 *   r18 hold SEED RUNS DAYS SIGMA BAND GAIN SHOVE
 *                                               R17's F151 hold with a blended estimate (F155)
 *   r18 shove SEED RUNS DAYS SIGMA GAIN SHOVE PER_DAY_PPM
 *                                               unseen moves of 15-40 deg (F156, F157)
 *   r18 unit SEED N                             heading_fix alone: range, contraction, wrap (E1-E3)
 *   r18 fuzz SEED N                             R17 fuzz (W1-W7) with random gain and shove gate per run
 *   r18 r17 ARGS...                             the R17 driver, unchanged (F158: R17 = R18 with both 0)
 */
#include "cubiq_loop.h"

static int32_t G_GAIN, G_SHOVE; /* applied to every wheel the R17 harness configures */
static void r18_set_wheel(cubiq_loop *L, const cubiq_wheel_cfg *w) {
    cubiq_wheel_cfg x = *w;
    x.fix_gain_ppm = G_GAIN;
    x.shove_mdeg = G_SHOVE;
    cubiq_loop_set_wheel(L, &x);
}
#define cubiq_loop_set_wheel r18_set_wheel
#define main r17_main
#include "cubiq_r17_test.c"
#undef main
#undef cubiq_loop_set_wheel

int r17_main(int argc, char **argv);

/* ------------------------------------------------------------------------- scenarios */

static void e_line(const char *name, const H *h, int32_t extra) {
    printf("{\"name\":\"%s\",\"heading\":%d,\"reaim\":%d,\"blended\":%u,\"shoves\":%u,\"turn\":%d,\"x\":%d}\n", name,
           h->L.heading_mdeg, h->L.reaim, h->L.fixes_blended, h->L.shoves, h->last_turn, extra);
}

static void scenarios18(void) {
    static H h;
    /* e1: blend. Estimate 0, fix +1.000 deg, gain 0.4 -> estimate +0.400 deg. */
    G_GAIN = 400000; G_SHOVE = 8000;
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, 1000);
    e_line("e1_blend", &h, 0);

    /* e2: the first fix after a lift is taken whole, whatever the gain (F149 is unchanged). */
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, CUBIQ_HEADING_UNKNOWN);
    cubiq_loop_heading_fix(&h.L, -40000);
    e_line("e2_lift_overwrites", &h, 0);

    /* e3: wrap. Estimate +179 deg, fix -179 deg: the innovation is +2 deg, not -358 deg. */
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 179000);
    G_GAIN = 500000;
    h.L.wheel.fix_gain_ppm = 500000;
    cubiq_loop_heading_fix(&h.L, -179000);
    e_line("e3_wrap", &h, 0);

    /* e4: a shove. The cube is pushed 30 deg without a lift. The fix is taken whole and the error is a
     * re-aim: the next HOP turns <= 3 deg, not the 11.56 deg energy limit. */
    G_GAIN = 400000; G_SHOVE = 8000;
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, 30000);
    int r4 = h.L.reaim;
    h_rx(&h, "s1", 1);
    h_run(&h, h.t + 3 * H_);
    e_line("e4_shove_reaims", &h, r4);

    /* e5: the same shove with R17's estimator (gain 0, no gate): the fix overwrites, the error is a
     * correction, and the next HOP snaps by as much as one flight allows. */
    G_GAIN = 0; G_SHOVE = 0;
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, 30000);
    h_rx(&h, "s1", 1);
    h_run(&h, h.t + 3 * H_);
    e_line("e5_shove_r17", &h, 0);

    /* e6: a blended estimate across a short touchdown: the booked turn (F150) moves the estimate first,
     * then the next fix pulls it toward the measurement. */
    G_GAIN = 400000; G_SHOVE = 8000;
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -5000);      /* +-5 deg: under the gate, blended to -2.000 deg */
    int32_t before = h.L.heading_mdeg;
    h.flight_ppm = 550000;
    h_rx(&h, "s1", 1);
    h_run(&h, h.t + 10 * S_);
    e_line("e6_book_then_blend", &h, before);
    G_GAIN = 0; G_SHOVE = 0;
}

/* ------------------------------------------------------------------------- hold with the estimator */

typedef struct { double worst, end, flights_back; } run_stats;

/* shove_ppd: unseen shoves per day, ppm (0 = none). Each is 15-40 deg, either sign, before a random flight. */
static void hold18(uint64_t seed, int runs, int days, int sigma_fix, int band, int gain, int shove, long shove_ppd) {
    rs = seed * 2654435761ULL + 1;
    double *worst = malloc(sizeof(double) * (size_t)runs), *endv = malloc(sizeof(double) * (size_t)runs);
    double e_tot = 0, snap_max = 0, back_tot = 0;
    long turns = 0, flights = 0, bad = 0, real_shoves = 0, gate_shoves = 0, back_n = 0, never_back = 0, snaps5 = 0;
    static H h;
    G_GAIN = gain;
    G_SHOVE = shove;
    for (int r = 0; r < runs; r++) {
        h_init(&h, desk(), 1);
        h.L.wheel.band_mdeg = band;
        h.slip_sigma = 1044.0;
        h.scale_sigma = 0.03;
        h.truth = 0;
        cubiq_loop_heading_fix(&h.L, 0);
        cubiq_loop_heading_target(&h.L, 0);
        double wst = 0;
        int since = -1; /* flights since the last real shove; -1 = none pending */
        for (int d = 0; d < days; d++) {
            int shove_at = shove_ppd > 0 && (long)(rnd() % 1000000) < shove_ppd ? rn(8) : -1;
            for (int k = 0; k < 8; k++) {
                if (k == shove_at) {
                    double mag = 15000 + rn(25001);
                    h.truth += rn(2) ? mag : -mag;
                    real_shoves++;
                    since = 0;
                }
                cubiq_loop_heading_fix(&h.L, (int32_t)lround(h.truth + sigma_fix * gauss()));
                uint32_t req0 = h.L.turns_requested;
                h.last_turn = 0;
                char id[32];
                snprintf(id, sizeof id, "d%dk%d", d, k);
                h_rx(&h, id, 1);
                h_run(&h, h.t + 3 * H_);
                if (h.L.turns_requested != req0) {
                    turns++;
                    e_tot += (double)cubiq_turn_energy_uj(h.L.yaw.torque_unm, T_FLIGHT_HOP_US, h.L.wheel.km_unm);
                }
                flights++;
                double err = fabs(h.truth);
                if (since >= 0) {
                    if (since == 0 && fabs((double)h.last_turn) > snap_max) snap_max = fabs((double)h.last_turn);
                    if (since == 0 && fabs((double)h.last_turn) > 5000) snaps5++;
                    since++;
                    if (err <= 5000) { back_tot += since; back_n++; since = -1; }
                } else if (err > wst) {
                    wst = err; /* hold error: only counted while no shove is being worked off */
                }
            }
        }
        if (since >= 0) never_back++;
        gate_shoves += h.L.shoves;
        if (h.w1 || h.w2 || h.w3 || h.w5 || h.w6 || h.L.turns_lost || h.L.faults) bad++;
        worst[r] = wst / 1000.0;
        endv[r] = fabs(h.truth) / 1000.0;
    }
    qsort(worst, (size_t)runs, sizeof(double), cmp_d);
    qsort(endv, (size_t)runs, sizeof(double), cmp_d);
    printf("{\"runs\":%d,\"days\":%d,\"sigma_fix\":%d,\"band\":%d,\"gain\":%d,\"shove\":%d,\"flights\":%ld,\"turns\":%ld,"
           "\"worst_p50\":%.2f,\"worst_p95\":%.2f,\"end_p50\":%.2f,\"end_p95\":%.2f,\"mJ_per_day\":%.1f,"
           "\"real_shoves\":%ld,\"gate_shoves\":%ld,\"snap_max\":%.0f,\"snaps5\":%ld,\"flights_back\":%.2f,\"never_back\":%ld,"
           "\"bad\":%ld}\n",
           runs, days, sigma_fix, band, gain, shove, flights, turns, worst[runs / 2], worst[runs * 95 / 100],
           endv[runs / 2], endv[runs * 95 / 100], e_tot / 1000.0 / runs / days, real_shoves, gate_shoves, snap_max, snaps5,
           back_n ? back_tot / back_n : 0.0, never_back, bad);
    free(worst);
    free(endv);
    G_GAIN = G_SHOVE = 0;
}

/* ------------------------------------------------------------------------- heading_fix alone */

/* E1 the estimate stays in (-180000, 180000]; E2 a blend never moves the estimate away from the fix,
 * and never past it; E3 the result equals the float reference within 1 mdeg. */
static int unit(uint64_t seed, long n) {
    rs = seed * 0x2545F4914F6CDD1DULL + 3;
    static cubiq_loop L;
    long bad = 0;
    for (long i = 0; i < n; i++) {
        cubiq_env e = desk();
        if (i % 4096 == 0) cubiq_loop_init(&L, CUBIQ_V05, cubiq_policy_default(), &e);
        cubiq_wheel_cfg w = wheel_default();
        w.fix_gain_ppm = rn(4) == 0 ? rn(2) * 1000000 : 1 + rn(999999);
        w.shove_mdeg = rn(2) ? 0 : 1000 + rn(60000);
        L.wheel = w;
        int32_t h0 = rn(360000) - 179999, fx = rn(4) == 0 ? (int32_t)(rnd() % 2000000) - 1000000 : rn(360000) - 179999;
        L.heading_mdeg = h0;
        cubiq_loop_heading_fix(&L, fx);
        int32_t h1 = L.heading_mdeg, fw = cubiq_wrap_mdeg(fx);
        double v = (double)cubiq_wrap_mdeg((int64_t)fw - h0);
        int shoved = w.shove_mdeg > 0 && fabs(v) > w.shove_mdeg;
        double ref = shoved || w.fix_gain_ppm == 0 || w.fix_gain_ppm >= 1000000 ? fw : h0 + v * w.fix_gain_ppm / 1e6;
        double dr = fabs((double)cubiq_wrap_mdeg((int64_t)llround(ref) - h1));
        double before = fabs(v), after = fabs((double)cubiq_wrap_mdeg((int64_t)fw - h1));
        int ok = h1 > -180000 && h1 <= 180000 && after <= before + 1 && dr <= 1;
        if (!ok) {
            if (bad < 5) fprintf(stderr, "unit %ld: h0 %d fix %d gain %d shove %d -> %d (ref %.0f)\n", i, h0, fx,
                                 w.fix_gain_ppm, w.shove_mdeg, h1, ref);
            bad++;
        }
    }
    printf("{\"n\":%ld,\"bad\":%ld}\n", n, bad);
    return bad != 0;
}

/* ------------------------------------------------------------------------- fuzz */

static int fuzz18(uint64_t seed, long n) {
    long bad = 0, nt = 0, ns = 0, nc = 0;
    for (long i = 0; i < n; i++) {
        uint64_t s = seed + (uint64_t)i;
        G_GAIN = s % 3 == 0 ? 0 : (int32_t)(100000 + (s * 7919) % 900000);
        G_SHOVE = s % 2 ? 0 : (int32_t)(4000 + (s * 104729) % 30000);
        char why[160] = "";
        if (!fuzz_run(s, why, sizeof why, &nt, &ns, &nc)) {
            if (bad < 5) fprintf(stderr, "run %ld (gain %d shove %d): %s\n", i, G_GAIN, G_SHOVE, why);
            bad++;
        }
    }
    G_GAIN = G_SHOVE = 0;
    printf("{\"runs\":%ld,\"failed\":%ld,\"turns\":%ld,\"shorts\":%ld,\"energy_clipped\":%ld}\n", n, bad, nt, ns, nc);
    return bad != 0;
}

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "r17") == 0) return r17_main(argc - 1, argv + 1);
    if (argc >= 2 && strcmp(argv[1], "scen") == 0) { scenarios18(); return 0; }
    if (argc >= 9 && strcmp(argv[1], "hold") == 0) {
        hold18(strtoull(argv[2], 0, 10), atoi(argv[3]), atoi(argv[4]), atoi(argv[5]), atoi(argv[6]), atoi(argv[7]),
               atoi(argv[8]), 0);
        return 0;
    }
    if (argc >= 9 && strcmp(argv[1], "shove") == 0) {
        hold18(strtoull(argv[2], 0, 10), atoi(argv[3]), atoi(argv[4]), atoi(argv[5]), 1000, atoi(argv[6]),
               atoi(argv[7]), atol(argv[8]));
        return 0;
    }
    if (argc >= 4 && strcmp(argv[1], "unit") == 0) return unit(strtoull(argv[2], 0, 10), atol(argv[3]));
    if (argc >= 4 && strcmp(argv[1], "fuzz") == 0) return fuzz18(strtoull(argv[2], 0, 10), atol(argv[3]));
    fprintf(stderr, "usage: r18 scen | hold S R D SIGMA BAND GAIN SHOVE | shove S R D SIGMA GAIN SHOVE PPD | "
                    "unit S N | fuzz S N | r17 ...\n");
    return 2;
}
