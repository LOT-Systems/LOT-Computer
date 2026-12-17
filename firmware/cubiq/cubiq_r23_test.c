/*
 * CUBIQ(tm) Quantum Cube — R23 test driver: the WALK driver (cubiq_walk.*) through the real FSM, and Use
 * Case 22 (the bookshop counter) as a scripted scenario. Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md.
 * Driven by scripts/cubiq-r23-walk-driver.py.
 *
 *   cubiq_r23_test equiv N SEED      single +x leg: cubiq_walk_next == cubiq_stride_plan (identity frame);
 *                                    rotated legs: same act and stride, target within tolerance
 *   cubiq_r23_test counter N SEED SIGMA BOOK VARIANT
 *                                    N walks on the counter (two legs round the till, past the card reader)
 *                                    through cubiq_fsm_start_stride / _start_walk, polled to rest.
 *                                    BOOK 1: a book is slid across leg 1, 100 mm ahead, at flight 1-3.
 *                                    VARIANT 0 R21  start_stride, no floor, book the plan, no blocked stop
 *                                            1 R22  start_walk + floor,     book the plan, no blocked stop
 *                                            2 R22 + read-back (F194)
 *                                            3 R23  start_walk + floor + read-back + blocked stop (F196)
 *   cubiq_r23_test trace SIGMA BOOK VARIANT SEED   one walk, every flight as JSON (for the report)
 *
 * Integer firmware under test; only the world is modelled here, in double.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_fsm.h"
#include "cubiq_loop.h"
#include "cubiq_nav.h"
#include "cubiq_stride.h"
#include "cubiq_walk.h"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static uint64_t rs = 88172645463325252ULL;
static uint64_t rnd64(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static double ru(void) { return ((rnd64() >> 11) + 0.5) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2.0 * log(ru())) * cos(2.0 * M_PI * ru()); }
static int64_t rint_(int64_t lo, int64_t hi) { return lo + (int64_t)(rnd64() % (uint64_t)(hi - lo + 1)); }

/* ------------------------------------------------------------------ equivalence (F192) */
static int equiv(long n) {
    long bad_id = 0, bad_rot_act = 0, bad_rot_stride = 0, rot_n = 0;
    int32_t worst_t = 0;
    for (long i = 0; i < n; i++) {
        cubiq_walk_cfg c = cubiq_walk_default();
        c.stride[0] = rnd64() & 1 ? cubiq_stride_leap() : cubiq_stride_swing_fsm();
        c.stride[0].finish = (uint8_t)(rnd64() & 1);
        int32_t goal = (int32_t)rint_(20000, 600000);
        c.wp[0].x_um = goal;
        c.n = 1;
        c.floor = c.readback = c.blocked_stop = 0;
        c.band_mdeg = 0;
        int32_t x = (int32_t)rint_(-50000, goal + 50000), y = (int32_t)rint_(-40000, 40000);
        int32_t h = (int32_t)rint_(-179999, 180000);
        cubiq_walk w;
        cubiq_walk_init(&w);
        cubiq_trav_est_fix(&w.est, x, y, 0);
        cubiq_walk_cmd o = cubiq_walk_next(&w, &c, h);
        cubiq_trav_cfg tc = c.trav;
        tc.goal_um = goal;
        cubiq_stride_step st = cubiq_stride_plan(&tc, &c.stride[0], x, y, h);
        int act_ok = (st.step.act == TRAV_SWING && o.act == WALK_STRIDE) ||
                     (st.step.act == TRAV_PIVOT && o.act == WALK_PIVOT) ||
                     (st.step.act == TRAV_ARRIVED && o.act == WALK_DONE) ||
                     (st.step.act == TRAV_STOP_CORRIDOR && o.act == WALK_STOP_CORRIDOR);
        if (!act_ok || (o.act == WALK_STRIDE && o.stride_um != st.stride_um) ||
            ((o.act == WALK_STRIDE || o.act == WALK_PIVOT) && o.target_mdeg != st.step.target_mdeg))
            bad_id++;
        /* rotated + translated copy of the same geometry */
        {
            int32_t th = (int32_t)rint_(-179999, 180000), sn, cs;
            nav_sincos_q30(th, &sn, &cs);
            int32_t ox = (int32_t)rint_(-300000, 300000), oy = (int32_t)rint_(-300000, 300000);
            cubiq_walk_cfg r = c;
            r.start.x_um = ox; r.start.y_um = oy;
            r.wp[0].x_um = ox + (int32_t)(((int64_t)goal * cs) >> 30);
            r.wp[0].y_um = oy + (int32_t)(((int64_t)goal * sn) >> 30);
            cubiq_walk w2;
            cubiq_walk_init(&w2);
            cubiq_trav_est_fix(&w2.est, ox + (int32_t)((((int64_t)x * cs) - ((int64_t)y * sn)) >> 30),
                               oy + (int32_t)((((int64_t)x * sn) + ((int64_t)y * cs)) >> 30), 0);
            int64_t hh = (int64_t)h + th;
            while (hh > 180000) hh -= 360000;
            while (hh <= -180000) hh += 360000;
            cubiq_walk_cmd q = cubiq_walk_next(&w2, &r, (int32_t)hh);
            /* skip states within 50 um / 50 mdeg of a decision boundary: rounding may flip them */
            cubiq_trav_cfg t2 = tc;
            int edge = 0;
            for (int d = -1; d <= 1 && !edge; d += 2) {
                cubiq_stride_step a = cubiq_stride_plan(&t2, &c.stride[0], x + 50 * d, y, h);
                cubiq_stride_step b = cubiq_stride_plan(&t2, &c.stride[0], x, y + 50 * d, h);
                cubiq_stride_step e = cubiq_stride_plan(&t2, &c.stride[0], x, y, h + 50 * d);
                if (a.step.act != st.step.act || b.step.act != st.step.act || e.step.act != st.step.act ||
                    a.stride_um / 1000 != st.stride_um / 1000)
                    edge = 1;
            }
            if (edge) continue;
            rot_n++;
            if (q.act != o.act) bad_rot_act++;
            else if (o.act == WALK_STRIDE && llabs((long long)q.stride_um - o.stride_um) > 200) bad_rot_stride++;
            if (q.act == o.act && (o.act == WALK_STRIDE || o.act == WALK_PIVOT)) {
                int64_t dt = (int64_t)q.target_mdeg - o.target_mdeg - th;
                while (dt > 180000) dt -= 360000;
                while (dt <= -180000) dt += 360000;
                if (llabs(dt) > worst_t) worst_t = (int32_t)llabs(dt);
            }
        }
    }
    printf("{\"name\":\"equiv\",\"n\":%ld,\"identity_mismatch\":%ld,\"rotated\":%ld,\"rot_act_mismatch\":%ld,"
           "\"rot_stride_mismatch\":%ld,\"rot_target_worst_mdeg\":%d}\n",
           n, bad_id, rot_n, bad_rot_act, bad_rot_stride, worst_t);
    return (bad_id || bad_rot_act || bad_rot_stride || worst_t > 200) ? 1 : 0;
}

/* ------------------------------------------------------------------ the counter (Use Case 22) */
/* Frame: x along the counter (left -> right), y from the customer edge (0) to the back wall (450), mm.
 * Cube 45 mm (R02). Pad at (420, 330). Leg 1 east along the back to (600, 330), beside the till.
 * Leg 2 bends 9.0 deg toward the customer side, to the ledger at (900, 282.5).
 * Till 160 x 160 mm, 60 mm in from the customer edge. Card reader on its stand, back-right of the bend:
 * it is what the ToF sees straight ahead at the bend (97.5 mm), and leg 2 clears it by 11.5 mm. */
#define CUBE_H 22.5
#define SIG_TOF_MM 5.0
#define SIG_POS_SLIP_MM 0.5
#define SLIP_DEG 1.044
#define TURN_SCALE 0.03
#define MAX_FLIGHTS 60
#define LOOK_S 1.0
typedef struct { double x0, y0, x1, y1; } rect;
static const rect TILL = {520, 60, 680, 220};
static rect READER = {720, 345, 790, 405}; /* y0 = 333.49 + clearance (11.5 mm by default) */
static int hop_gate = 1;
static const double CX = 1200, CY = 450;
static rect BOOK;
static int book_on;

static int in_rect(const rect *r, double x, double y) { return x >= r->x0 && x <= r->x1 && y >= r->y0 && y <= r->y1; }
static int blocked_pt(double x, double y) {
    if (x < 0 || x > CX || y < 0 || y > CY) return 1;
    if (in_rect(&TILL, x, y) || in_rect(&READER, x, y)) return 1;
    return book_on && in_rect(&BOOK, x, y);
}
/* footprint (axis-aligned 45 mm square: turns stay within ~10 deg) touches an obstacle */
static int touches(double x, double y) {
    const rect *o[3] = {&TILL, &READER, &BOOK};
    for (int i = 0; i < 3; i++) {
        if (i == 2 && !book_on) continue;
        if (x + CUBE_H > o[i]->x0 && x - CUBE_H < o[i]->x1 && y + CUBE_H > o[i]->y0 && y - CUBE_H < o[i]->y1) return 1;
    }
    return 0;
}
static int off_edge(double x, double y) { return x < 0 || x > CX || y < 0 || y > CY; }
/* multizone ToF: free distance from the front face along h, over the cube's width (5 zones), 1 mm steps */
static int32_t free_ahead(double x, double y, double h) {
    double c = cos(h * M_PI / 180), s = sin(h * M_PI / 180);
    for (int d = 0; d < 400; d++) {
        for (int z = -2; z <= 2; z++) {
            double lat = z * CUBE_H / 2;
            double px = x + (CUBE_H + d) * c - lat * s, py = y + (CUBE_H + d) * s + lat * c;
            if (blocked_pt(px, py)) return d;
        }
    }
    return 400;
}

static cubiq_walk_cfg counter_cfg(int variant) {
    cubiq_walk_cfg c = cubiq_walk_default();
    c.start.x_um = 420000; c.start.y_um = 330000;
    c.wp[0].x_um = 600000; c.wp[0].y_um = 330000;
    c.wp[1].x_um = 900000; c.wp[1].y_um = 282500;
    c.n = 2;
    c.stride[0] = cubiq_stride_leap();      /* 40 mm along the back (R20 F170, oak sigma ~1.5 deg) */
    c.stride[0].finish = 1;
    c.stride[1] = cubiq_stride_swing_fsm(); /* 20 mm after the bend (R22 D119) */
    c.stride[1].finish = 1;
    c.floor = variant >= 1;
    c.readback = variant >= 2;
    c.blocked_stop = variant >= 3;
    /* R25 knobs (unset = R23/R24 exactly): the aim-law length (D129) and the leg-2 stride */
    if (getenv("R25_REF_UM")) c.trav.ref_um = atoi(getenv("R25_REF_UM"));
    if (getenv("R25_LEG2_UM")) {
        int32_t v = atoi(getenv("R25_LEG2_UM"));
        c.stride[1].stride_um = v;
        c.stride[1].flight_us = cubiq_fsm_stride_flight_us(v);
        if (c.stride[1].min_um > v) c.stride[1].min_um = v;
    }
    return c;
}

static cubiq_plan plan_of(cubiq_gesture g) {
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = g;
    p.range_mm = 200;
    p.runway_hop_mm = cubiq_runway_mm(0, G_HOP);
    p.runway_leap_mm = cubiq_runway_mm(0, G_LEAP);
    p.runway_jump_mm = cubiq_runway_mm(0, G_JUMP);
    return p;
}

typedef struct { int flew; int32_t stride; int64_t t_us; } fres;
static cubiq_fsm F;
static fres fly(int variant, const cubiq_walk_cmd *o, int32_t free_mm) {
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1; in.sleeve_ok = 1; in.free_ahead_mm = free_mm;
    fres r = {CUBIQ_WALK_FLEW_NONE, 0, 0};
    cubiq_fsm_init(&F, NULL, NULL, NULL);
    cubiq_plan p = plan_of(o->act == WALK_PIVOT ? G_HOP : G_LEAP);
    int rc;
    /* decide() caps a HOP below its runway to a NUDGE (G1_edge_or_level, cubiq_contract.c); the loop
     * applies it before the FSM starts. The FSM's HOP path has no runway re-check of its own. F198. */
    if (o->act == WALK_PIVOT && hop_gate && free_mm < p.runway_hop_mm) {
        r.flew = G_NUDGE;
        r.t_us = T_NUDGE_US;
        return r;
    }
    if (o->act == WALK_PIVOT) rc = cubiq_fsm_start(&F, &p, &in);
    else if (variant == 0) rc = cubiq_fsm_start_stride(&F, &p, &in, o->stride_um);
    else rc = cubiq_fsm_start_walk(&F, &p, &in, o->stride_um, o->floor_um);
    if (rc) return r;
    int64_t t = 0;
    int nudged = 0;
    while (t < 20000000) {
        t += 500;
        cubiq_state b = F.state;
        cubiq_fsm_poll(&F, &in, t);
        if (F.state == S_FLIGHT && b != S_FLIGHT) {
            r.flew = F.gesture;
            r.stride = F.gesture == G_LEAP ? F.stride_um : 0;
        }
        if (F.state == S_NUDGE) nudged = 1;
        if (cubiq_fsm_at_rest(&F) && t > 1000) break;
    }
    if (r.flew == CUBIQ_WALK_FLEW_NONE && nudged) r.flew = G_NUDGE;
    r.t_us = F.t;
    return r;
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
static long inv[6];

static int counter(long n, int32_t sigma, int book, int variant, int trace) {
    double *arr = malloc(sizeof(double) * (size_t)n), *secs = malloc(sizeof(double) * (size_t)n);
    double *esterr = malloc(sizeof(double) * (size_t)n);
    long done = 0, contact = 0, fell = 0, corridor = 0, blocked = 0, timeout = 0, other = 0, nd = 0;
    long thumps = 0, pivots = 0, floored = 0, shortened = 0, flights_all = 0, bend_short = 0;
    long within15 = 0, nshort = 0;
    double short_err = 0;
    int32_t gain, gate;
    cubiq_heading_tune(sigma, 1044, &gain, &gate);
    if (gate > 12000) gate = 12000;
    cubiq_walk_cfg c = counter_cfg(variant);
    for (long run = 0; run < n; run++) {
        memset(&L, 0, sizeof L);
        L.wheel.on = 1; L.wheel.fix_gain_ppm = gain; L.wheel.shove_mdeg = gate; L.wheel.step_mdeg = 3000;
        L.target_mdeg = CUBIQ_HEADING_UNKNOWN;
        L.heading_mdeg = 0;
        double x = 420, y = 330, h = gauss() * SLIP_DEG, secs_run = 0;
        int flights = 0, touched = 0, book_at = book ? 1 + (int)(ru() * 3) : -1;
        book_on = 0;
        cubiq_walk w;
        cubiq_walk_init(&w);
        cubiq_walk_act end = WALK_STOP_CONFIG;
        for (;;) {
            if (flights == book_at && w.leg == 0) {
                double bx = x + CUBE_H + 100;
                BOOK.x0 = bx; BOOK.x1 = bx + 30; BOOK.y0 = 230; BOOK.y1 = 440;
                book_on = 1;
            }
            if (flights >= MAX_FLIGHTS) { end = WALK_STOP_CONFIG; timeout++; break; }
            secs_run += LOOK_S;
            int32_t xf = (int32_t)llround((x + gauss() * SIG_TOF_MM) * 1000), yf = (int32_t)llround((y + gauss() * SIG_TOF_MM) * 1000);
            cubiq_loop_heading_fix(&L, cubiq_wrap_mdeg((int64_t)llround((h + gauss() * sigma / 1000.0) * 1000)));
            cubiq_walk_fix(&w, &c, xf, yf);
            uint32_t was_blocked = w.blocked;
            cubiq_walk_cmd o = cubiq_walk_next(&w, &c, L.heading_mdeg);
            if (was_blocked && o.act != WALK_STOP_BLOCKED) inv[0]++; /* V3 */
            if (o.act != WALK_STRIDE && o.act != WALK_PIVOT) { end = o.act; break; }
            if (o.act == WALK_STRIDE && o.floor_um) { /* V1: the floor carries the turn, and fits the stride */
                if (o.floor_um > o.stride_um) inv[1]++;
                if (cubiq_stride_limit_mdeg(&c.stride[o.leg], cubiq_fsm_stride_flight_us(o.floor_um)) <
                    (o.turn_mdeg < 0 ? -o.turn_mdeg : o.turn_mdeg))
                    inv[1]++;
            }
            int32_t fa = free_ahead(x, y, h);
            fres r = fly(variant, &o, fa);
            secs_run += r.t_us / 1e6;
            int32_t ex0 = w.est.x_um, ey0 = w.est.y_um, launch = L.heading_mdeg;
            int32_t u = cubiq_walk_flew(&w, &c, &o, r.flew, r.stride, launch);
            { /* V2: never more turn than the flight that flew can make */
                int32_t lim = r.flew == G_LEAP ? cubiq_stride_limit_mdeg(&c.stride[o.leg], cubiq_fsm_stride_flight_us(r.stride ? r.stride : 40000))
                            : r.flew == G_HOP ? cubiq_stride_limit_mdeg(&c.stride[o.leg], T_FLIGHT_HOP_US) : 0;
                if (u > lim || u < -lim) inv[2]++;
            }
            if (c.readback) { /* V4: the estimate moved by what flew */
                double moved = hypot((w.est.x_um - ex0) / 1000.0, (w.est.y_um - ey0) / 1000.0);
                double want = r.flew == G_LEAP ? (r.stride ? r.stride : 40000) / 1000.0 : 0.0;
                if (fabs(moved - want) > 0.01) inv[3]++;
            }
            int travel = r.flew == G_LEAP;
            if (!travel && u == 0) thumps++; /* a gesture in place that neither moved nor turned the cube */
            if (o.act == WALK_PIVOT && r.flew == G_HOP) pivots++;
            if (o.act == WALK_STRIDE && r.flew == G_HOP && u) floored++;
            int was_short = travel && r.stride && r.stride < o.stride_um;
            if (was_short) {
                shortened++;
                if (o.leg == 1 && (o.turn_mdeg > 5000 || o.turn_mdeg < -5000)) bend_short++;
            }
            if (travel) {
                double len = (r.stride ? r.stride : 40000) / 1000.0, d = len * (1 + gauss() * 0.1);
                double x1 = x + d * cos(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                double y1 = y + d * sin(h * M_PI / 180) + gauss() * SIG_POS_SLIP_MM;
                for (int k = 1; k <= 10; k++) {
                    double px = x + (x1 - x) * k / 10, py = y + (y1 - y) * k / 10;
                    if (touches(px, py)) touched = 1;
                }
                x = x1; y = y1;
            } else if (r.flew == G_HOP) {
                x += gauss() * SIG_POS_SLIP_MM; y += gauss() * SIG_POS_SLIP_MM;
            }
            if (was_short || (o.act == WALK_STRIDE && !travel)) { /* estimate right after the FSM changed the stride */
                short_err += hypot(w.est.x_um / 1000.0 - x, w.est.y_um / 1000.0 - y);
                nshort++;
            }
            if (r.flew == G_HOP || travel) h += u / 1000.0 * (1 + gauss() * TURN_SCALE) + gauss() * SLIP_DEG;
            while (h > 180) h -= 360;
            while (h <= -180) h += 360;
            L.heading_mdeg = cubiq_wrap_mdeg((int64_t)L.heading_mdeg + u);
            flights++;
            if (trace)
                printf("{\"name\":\"flight\",\"k\":%d,\"leg\":%d,\"cmd\":\"%s\",\"stride\":%d,\"floor\":%d,\"turn\":%d,"
                       "\"free\":%d,\"flew\":%d,\"flew_stride\":%d,\"turn_made\":%d,\"x\":%.1f,\"y\":%.1f,\"h\":%.2f,"
                       "\"est_x\":%.1f,\"est_y\":%.1f,\"book\":%d}\n",
                       flights, o.leg, cubiq_walk_act_name(o.act), o.stride_um, o.floor_um, o.turn_mdeg, fa, r.flew,
                       r.stride, u, x, y, h, w.est.x_um / 1000.0, w.est.y_um / 1000.0, book_on);
            if (off_edge(x, y)) { fell++; end = WALK_STOP_CONFIG; break; }
        }
        contact += touched;
        flights_all += flights;
        if (end == WALK_DONE) {
            done++;
            double e = hypot(x - 900, y - 282.5);
            arr[nd] = e; secs[nd] = secs_run;
            esterr[nd] = hypot(w.est.x_um / 1000.0 - x, w.est.y_um / 1000.0 - y);
            within15 += e <= 15.0;
            nd++;
        } else if (end == WALK_STOP_CORRIDOR) corridor++;
        else if (end == WALK_STOP_BLOCKED) blocked++;
        else if (end != WALK_STOP_CONFIG) other++;
        if (trace)
            printf("{\"name\":\"end\",\"act\":\"%s\",\"x\":%.1f,\"y\":%.1f,\"contact\":%d,\"secs\":%.1f}\n",
                   cubiq_walk_act_name(end), x, y, touched, secs_run);
    }
    if (!trace)
        printf("{\"name\":\"counter\",\"n\":%ld,\"sigma\":%d,\"book\":%d,\"variant\":%d,\"done\":%ld,\"within15\":%ld,"
               "\"contact\":%ld,\"fell\":%ld,\"corridor\":%ld,\"blocked\":%ld,\"timeout\":%ld,\"other\":%ld,"
               "\"thumps_per_run\":%.3f,\"pivots_per_run\":%.3f,\"floored_per_run\":%.3f,\"shortened_per_run\":%.3f,"
               "\"bend_shortened_per_run\":%.3f,\"flights_per_run\":%.2f,\"p50_arrival_mm\":%.2f,\"p98_arrival_mm\":%.2f,"
               "\"p98_est_err_mm\":%.2f,\"changed\":%ld,\"est_err_after_change_mm\":%.2f,\"p50_secs\":%.1f,\"p98_secs\":%.1f,\"inv\":[%ld,%ld,%ld,%ld]}\n",
               n, sigma, book, variant, done, within15, contact, fell, corridor, blocked, timeout, other,
               (double)thumps / n, (double)pivots / n, (double)floored / n, (double)shortened / n,
               (double)bend_short / n, (double)flights_all / n, pct(arr, nd, 0.5), pct(arr, nd, 0.98),
               pct(esterr, nd, 0.98), nshort, nshort ? short_err / nshort : 0.0, pct(secs, nd, 0.5), pct(secs, nd, 0.98), inv[0], inv[1], inv[2], inv[3]);
    free(arr); free(secs); free(esterr);
    return (inv[0] || inv[1] || inv[2] || inv[3]) ? 1 : 0;
}

int main(int argc, char **argv) {
    if (argc >= 4 && !strcmp(argv[1], "equiv")) {
        rs ^= (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        return equiv(atol(argv[2]));
    }
    if (getenv("R23_CLEAR_MM")) { READER.y0 = 333.49 + atof(getenv("R23_CLEAR_MM")); READER.y1 = READER.y0 + 60; }
    if (getenv("R23_NO_HOP_GATE")) hop_gate = 0;
    if (getenv("R23_APRON_MM")) { READER.x0 = 600 + CUBE_H + atof(getenv("R23_APRON_MM")); READER.x1 = READER.x0 + 70; }
    if (argc >= 7 && !strcmp(argv[1], "counter")) {
        rs ^= (uint64_t)atoll(argv[3]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        return counter(atol(argv[2]), atoi(argv[4]), atoi(argv[5]), atoi(argv[6]), 0);
    }
    if (argc >= 6 && !strcmp(argv[1], "trace")) {
        rs ^= (uint64_t)atoll(argv[5]) * 0x9E3779B97F4A7C15ULL;
        if (!rs) rs = 1;
        return counter(1, atoi(argv[2]), atoi(argv[3]), atoi(argv[4]), 1);
    }
    fprintf(stderr, "usage: see header\n");
    return 2;
}
