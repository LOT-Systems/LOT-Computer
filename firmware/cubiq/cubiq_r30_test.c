/*
 * CUBIQ(tm) Quantum Cube — R30 test driver: the pad reference (cubiq_walk_pad_look, F238).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R30.md. Driven by scripts/cubiq-r30-pad-reference.py.
 *
 *   cubiq_r30_test N SEED   B1 off: a pad look changes nothing
 *                           B2 a constant error d on every fix, |d| <= limit: the walk's estimate equals the
 *                              error-free walk's, state for state
 *                           B3 |d| > limit on either axis: refused, and stays refused
 *                           B4 a pad look after the walk has begun changes nothing
 *                           B5 extreme fixes and starts do not overflow (run under UBSan)
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_walk.h"

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static int32_t rint_(int32_t lo, int32_t hi) { return (int32_t)(lo + (int64_t)(rnd64() % (uint64_t)((int64_t)hi - lo + 1))); }
static int same(const cubiq_trav_est *a, const cubiq_trav_est *b) {
    return a->x_um == b->x_um && a->y_um == b->y_um && a->valid == b->valid;
}

int main(int argc, char **argv) {
    long n, b1 = 0, b2 = 0, b3 = 0, b4 = 0;
    if (argc < 3) return 2;
    n = atol(argv[1]);
    rs ^= (uint64_t)atoll(argv[2]) * 0x9E3779B97F4A7C15ULL;
    if (!rs) rs = 1;
    for (long i = 0; i < n; i++) {
        cubiq_walk_cfg c = cubiq_walk_default(), c0;
        cubiq_walk a, b;
        cubiq_walk_cmd s;
        int32_t lim, dx, dy;
        memset(&s, 0, sizeof s);
        s.act = WALK_STRIDE;
        s.stride_um = 20000;
        c.start.x_um = rint_(-600000, 600000);
        c.start.y_um = rint_(-600000, 600000);
        c.wp[0].x_um = c.start.x_um + 300000;
        c.wp[0].y_um = c.start.y_um;
        c0 = c;
        cubiq_walk_init(&a);
        cubiq_walk_init(&b);
        if (cubiq_walk_pad_look(&a, &c, rint_(-600000, 600000), 7) || a.est.valid || a.rest_n || a.off_x_um || a.pad_bad) b1++;
        c.pad_fixes = (uint8_t)rint_(1, 20);
        lim = c.pad_max_um;
        dx = rint_(-lim, lim);
        dy = rint_(-lim, lim);
        { /* B2 */
            int need = c.pad_fixes > CUBIQ_WALK_REST_MAX ? CUBIQ_WALK_REST_MAX : c.pad_fixes;
            for (int k = 1; k <= need; k++) { /* spread that sums to zero, so the mean is exact */
                int32_t e = need % 2 && k == need ? 0 : k % 2 ? 900 : -900;
                if (cubiq_walk_pad_look(&a, &c, c.start.x_um + dx + e, c.start.y_um + dy - e) != need - k) b2++;
            }
            cubiq_walk_fix(&b, &c0, c0.start.x_um, c0.start.y_um);
            for (int k = 0; k < 5; k++) {
                int32_t x = c.start.x_um + rint_(-20000, 320000), y = c.start.y_um + rint_(-20000, 20000), h = rint_(-179999, 180000);
                if (!same(&a.est, &b.est) || cubiq_walk_next(&a, &c, h).act != cubiq_walk_next(&b, &c0, h).act) b2++;
                cubiq_walk_flew(&a, &c, &s, G_LEAP, 20000, h);
                cubiq_walk_flew(&b, &c0, &s, G_LEAP, 20000, h);
                cubiq_walk_fix(&a, &c, x + dx, y + dy);
                cubiq_walk_fix(&b, &c0, x, y);
            }
            cubiq_walk k = a; /* B4 */
            for (int j = 0; j < 20; j++)
                if (cubiq_walk_pad_look(&a, &c, rint_(-600000, 600000), 5)) b4++;
            if (a.off_x_um != k.off_x_um || a.rest_n || !same(&a.est, &k.est) || a.pad_bad) b4++;
        }
        { /* B3 */
            int32_t over = lim + rint_(1, 400000), other = rint_(-lim, lim), neg = rnd64() & 1 ? -1 : 1;
            int xy = (int)(rnd64() & 1);
            cubiq_walk_init(&a);
            while (cubiq_walk_pad_look(&a, &c, c.start.x_um + (xy ? neg * over : other), c.start.y_um + (xy ? other : neg * over))) {}
            for (int k = 0; k < 2; k++) {
                if (cubiq_walk_next(&a, &c, 0).act != WALK_STOP_SURFACE) b3++;
                cubiq_walk_pad_look(&a, &c, c.start.x_um, c.start.y_um);
                cubiq_walk_fix(&a, &c, c.start.x_um, c.start.y_um);
            }
        }
        { /* B5 */
            c.pad_max_um = INT32_MAX;
            c.start.x_um = rnd64() & 1 ? INT32_MAX : -INT32_MAX;
            cubiq_walk_init(&a);
            while (cubiq_walk_pad_look(&a, &c, rnd64() & 1 ? INT32_MAX : -INT32_MAX, rint_(-INT32_MAX, INT32_MAX))) {}
            cubiq_walk_init(&b);
            b.off_x_um = INT32_MAX;
            b.off_y_um = -INT32_MAX;
            cubiq_walk_fix(&b, &c, -INT32_MAX, INT32_MAX);
        }
    }
    printf("{\"n\":%ld,\"b1_off\":%ld,\"b2_exact\":%ld,\"b3_refuse\":%ld,\"b4_late\":%ld}\n", n, b1, b2, b3, b4);
    return b1 || b2 || b3 || b4;
}
