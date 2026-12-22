/*
 * CUBIQ(tm) Quantum Cube — R29 test driver: fixes at rest (cubiq_walk_look, F233, D137).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R29.md. Driven by scripts/cubiq-r29-rest-fixes.py.
 *
 *   cubiq_r29_test props N SEED   A1 off (0 or 1) == cubiq_walk_fix, state for state
 *                                 A2 n fixes give the mean (within 0.5 um), once, after exactly n calls
 *                                 A3 fixes from before a flight or a reset never reach the estimate after it
 *                                 A4 the count is capped at CUBIQ_WALK_REST_MAX; extreme fixes do not overflow
 *   cubiq_r29_test start N SEED TOF_MM   corridor refusals at the start pose for 1, 2, 4, 8 fixes
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_walk.h"

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static double ru(void) { return ((rnd64() >> 11) + 0.5) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2.0 * log(ru())) * cos(2.0 * 3.14159265358979323846 * ru()); }
static int32_t rint_(int32_t lo, int32_t hi) { return (int32_t)(lo + (int64_t)(rnd64() % (uint64_t)((int64_t)hi - lo + 1))); }
static int same_est(const cubiq_walk *a, const cubiq_walk *b) {
    return a->est.x_um == b->est.x_um && a->est.y_um == b->est.y_um && a->est.valid == b->est.valid &&
           a->est.fixes == b->est.fixes;
}

static cubiq_walk_cfg cfg(void) {
    cubiq_walk_cfg c = cubiq_walk_default();
    c.wp[0].x_um = 300000;
    return c;
}

static int props(long n) {
    long a1 = 0, a2 = 0, a3 = 0, a4 = 0;
    for (long i = 0; i < n; i++) {
        cubiq_walk_cfg c = cfg();
        cubiq_walk a, b;
        cubiq_walk_cmd stride;
        memset(&stride, 0, sizeof stride);
        stride.act = WALK_STRIDE;
        stride.stride_um = 20000;
        cubiq_walk_init(&a);
        cubiq_walk_init(&b);
        c.rest_start = (uint8_t)(rnd64() & 1);
        c.rest_look = (uint8_t)(rnd64() & 1);
        for (int k = 0; k < 4; k++) { /* A1 */
            int32_t x = rint_(-600000, 600000), y = rint_(-600000, 600000), h = rint_(-179999, 180000);
            if (cubiq_walk_look(&a, &c, x, y) != 0) a1++;
            cubiq_walk_fix(&b, &c, x, y);
            if (!same_est(&a, &b)) a1++;
            cubiq_walk_flew(&a, &c, &stride, G_LEAP, 20000, h);
            cubiq_walk_flew(&b, &c, &stride, G_LEAP, 20000, h);
            if (!same_est(&a, &b)) a1++;
        }
        /* A2 + A3 + A4: random sizes, sometimes past the cap; int32 extremes one time in eight */
        c.rest_start = (uint8_t)rint_(2, 20);
        c.rest_look = (uint8_t)rint_(2, 20);
        c.blend_ppm = 0; /* the estimate is the last mean */
        cubiq_walk_init(&a);
        for (int k = 0; k < 3; k++) {
            int need = k ? c.rest_look : c.rest_start, big = (rnd64() & 7) == 0;
            int32_t lo = big ? INT32_MIN + 1 : -600000, hi = big ? INT32_MAX : 600000;
            double sx = 0, sy = 0;
            if (need > CUBIQ_WALK_REST_MAX) need = CUBIQ_WALK_REST_MAX;
            if (rnd64() & 1) { /* a partial set, voided by a flight or by the IMU */
                int m = rint_(1, need - 1);
                cubiq_trav_est before = a.est;
                for (int j = 0; j < m; j++) cubiq_walk_look(&a, &c, rint_(lo, hi), rint_(lo, hi));
                if (memcmp(&before, &a.est, sizeof before)) a3++;
                if (rnd64() & 1) cubiq_walk_rest_reset(&a);
                else cubiq_walk_flew(&a, &c, &stride, G_NUDGE, 0, 0);
            }
            for (int j = 1; j <= need; j++) {
                int32_t x = rint_(lo, hi), y = rint_(lo, hi);
                uint32_t f0 = a.est.fixes;
                sx += x; sy += y;
                int left = cubiq_walk_look(&a, &c, x, y);
                if (left != need - j) { if (need == CUBIQ_WALK_REST_MAX) a4++; else a2++; }
                if (a.est.fixes != f0 + (j == need)) a2++;
            }
            if (fabs(a.est.x_um - sx / need) > 0.501 || fabs(a.est.y_um - sy / need) > 0.501) a3++;
        }
    }
    printf("{\"name\":\"props\",\"n\":%ld,\"a1_off\":%ld,\"a2_count\":%ld,\"a3_mix\":%ld,\"a4_cap\":%ld}\n", n, a1, a2, a3, a4);
    return a1 || a2 || a3 || a4;
}

static int start(long n, double tof) {
    static const int NS[4] = {1, 2, 4, 8};
    for (int q = 0; q < 4; q++) {
        long corridor = 0;
        cubiq_walk_cfg c = cfg();
        c.rest_start = (uint8_t)NS[q];
        for (long i = 0; i < n; i++) {
            cubiq_walk w;
            cubiq_walk_init(&w);
            while (cubiq_walk_look(&w, &c, (int32_t)llround(gauss() * tof * 1000), (int32_t)llround(gauss() * tof * 1000))) {}
            corridor += cubiq_walk_next(&w, &c, 0).act == WALK_STOP_CORRIDOR;
        }
        printf("{\"name\":\"start\",\"n\":%ld,\"tof\":%.1f,\"fixes\":%d,\"corridor\":%ld}\n", n, tof, NS[q], corridor);
    }
    return 0;
}

int main(int argc, char **argv) {
    if (argc >= 4) {
        rs ^= (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        if (!strcmp(argv[1], "props")) return props(atol(argv[2]));
        if (argc >= 5 && !strcmp(argv[1], "start")) return start(atol(argv[2]), atof(argv[4]));
    }
    fprintf(stderr, "usage: see header\n");
    return 2;
}
