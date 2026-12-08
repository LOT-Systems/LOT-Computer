/*
 * CUBIQ(tm) — R17 host driver: the v.2 reaction wheel wired into the main loop (R16 D82 -> R17 F145-F152).
 * Host-only: uses stdio, stdlib, math (the firmware files do not). Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md
 *   r17 scen                 named scenarios w1-w8, one JSON line each (checked by scripts/cubiq-r17-wheel-loop.py)
 *   r17 elimit KM BUDGET FL  cubiq_turn_energy_limit_mdeg for the script's cross-check
 *   r17 hold SEED RUNS DAYS SIGMA_FIX_MDEG BAND_MDEG   heading hold through the real loop (F151)
 *   r17 fuzz SEED N          random runs, invariants W1-W7 on every 1 ms tick
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_loop.h"

#define S_ (1000000LL)
#define MIN_ (60 * S_)
#define H_ (3600 * S_)
#define WALL0 1796256000000000LL /* 2026-12-06T00:00:00Z */

static const char *CLS[5] = {"memory_ready", "badge_common", "badge_rare", "assembly_phase", "cohort_ping"};
static const int TTL[5] = {6 * 3600, 3600, 3 * 3600, 3600, 900};
static const char *ASK[5] = {"hop", "leap", "leap", "nudge", "nudge"};

static int mk(char *b, size_t cap, const char *id, int cls, int64_t nb_us) {
    char ts[28];
    cubiq_format_ts(nb_us, ts);
    ts[19] = 'Z';
    ts[20] = 0;
    return snprintf(b, cap, "{\"v\":2,\"id\":\"%s\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":2,"
                    "\"ttl_s\":%d,\"not_before\":\"%s\"}", id, CLS[cls], ASK[cls], TTL[cls], ts);
}

static cubiq_env desk(void) {
    cubiq_env e;
    memset(&e, 0, sizeof e);
    e.surface_damped = 1;
    e.call_live_opt_in = 1;
    e.free_ahead_mm = 1000;
    return e;
}

/* R17 defaults (EST): wheel Km 2.8 (R16 D84), budget = 640 mJ - 1.25 x HOP pulse at coil km 1.5 (F147) */
static cubiq_wheel_cfg wheel_default(void) {
    cubiq_wheel_cfg w = {1, 2800, 466250, 3000, 500, 0, 0}; /* R18: R17 estimator (F158) */
    return w;
}

/* ------------------------------------------------------------------------- rng */

static uint64_t rs = 88172645463325252ULL;
static uint32_t rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static int rn(int n) { return (int)(rnd() % (uint32_t)n); }
static double ru(void) { return (rnd() + 0.5) / 2097152.0 / 1024.0; } /* (0,1): rnd() is 21+32-11 bits; scale */
static double gauss(void) {
    double u = (double)(rnd() % 1000000 + 1) / 1000001.0, v = (double)(rnd() % 1000000 + 1) / 1000001.0;
    return sqrt(-2.0 * log(u)) * cos(6.283185307179586 * v);
}

/* ------------------------------------------------------------------------- harness */

typedef struct {
    cubiq_loop L;
    cubiq_inputs in;
    int64_t t;
    int first, print;
    int recheck_runway;      /* >= 0: runway reported at the ARMED re-check (else env value) */
    int64_t flight_ppm;      /* true flight as ppm of nominal; 0 = nominal */
    /* invariant counters */
    long ticks, cmd_ticks, w1, w2, w3, w5;
    int32_t max_cmd;
    long dones, turns_reported, w6;
    int64_t rest_at;         /* last time the FSM itself was at rest after a gesture (for F146) */
    int64_t done_at;
    int32_t last_turn, last_req;
    uint8_t last_reason;
    double truth;            /* true heading, mdeg */
    double slip_sigma, scale_sigma;
    int32_t last_w;          /* sign tracking for spin vs brake */
} H;

static void h_init(H *h, cubiq_env e, int wheel) {
    memset(h, 0, sizeof *h);
    cubiq_loop_init(&h->L, CUBIQ_V05, cubiq_policy_default(), &e);
    if (wheel) {
        cubiq_wheel_cfg w = wheel_default();
        cubiq_loop_set_wheel(&h->L, &w);
    }
    h->in.imu_still = 1;
    h->in.sleeve_ok = 1;
    h->in.free_ahead_mm = e.free_ahead_mm;
    cubiq_loop_set_clock(&h->L, WALL0, 0);
    h->first = 1;
    h->recheck_runway = -1;
    h->rest_at = h->done_at = -1;
}

static void h_drain(H *h) {
    cubiq_out o;
    while (cubiq_loop_pop(&h->L, &o)) {
        if (o.kind == OUT_DONE) {
            h->dones++;
            h->done_at = o.mono;
            h->last_turn = o.turn_mdeg;
            h->last_req = o.turn_req_mdeg;
            h->last_reason = o.turn_reason;
            if (o.turn_req_mdeg) {
                h->turns_reported++;
                /* W6: a reported turn never exceeds its request and never goes the other way */
                int32_t a = o.turn_mdeg, r = o.turn_req_mdeg;
                if ((r > 0 && (a < -5 || a > r + 5)) || (r < 0 && (a > 5 || a < r - 5))) h->w6++;
            }
            if (o.gesture == G_HOP || o.gesture == G_LEAP || o.gesture == G_JUMP) {
                /* the world: the body turned by about what the wheel model says, then slipped on landing */
                h->truth += o.turn_mdeg * (1.0 + h->scale_sigma * gauss()) + h->slip_sigma * gauss();
            }
        }
        if (!h->print) continue;
        printf("%s[%lld,\"%s\",\"%s\",\"%s\",\"%s\",%d,%d,%d,\"%s\"]", h->first ? "" : ",", (long long)(o.mono / 1000),
               cubiq_out_name((cubiq_out_kind)o.kind), o.id, cubiq_gesture_name((cubiq_gesture)o.gesture),
               o.reason ? o.reason : "", o.turn_req_mdeg, o.turn_mdeg, o.td_rate_mdps,
               cubiq_yaw_reason_name((cubiq_yaw_reason)o.turn_reason));
        h->first = 0;
    }
}

static int airborne_now(const H *h, int64_t t) {
    const cubiq_fsm *f = &h->L.fsm;
    if (f->state != S_FLIGHT || t < f->liftoff) return 0;
    return t < f->liftoff + f->flight_true;
}

static int fast(const H *h) {
    const cubiq_fsm *f = &h->L.fsm;
    if (cubiq_loop_wheel_busy(&h->L) || cubiq_loop_pass_open(&h->L) || h->L.dirty) return 1;
    return f->state != S_IDLE && f->state != S_SAFE_HOLD;
}

static void h_tick(H *h) {
    const cubiq_fsm *f = &h->L.fsm;
    h->in.airborne = (uint8_t)airborne_now(h, h->t);
    if (h->recheck_runway >= 0) h->in.free_ahead_mm = h->recheck_runway;
    if (h->flight_ppm > 0) {
        int64_t nom = f->state == S_ARMED || f->state == S_UNLOCK || f->state == S_FIRE || f->state == S_LOCK
                          ? (f->gesture == G_JUMP ? T_FLIGHT_J200_US : T_FLIGHT_LEAP_US) : T_FLIGHT_HOP_US;
        h->in.flight_us = nom * h->flight_ppm / 1000000;
    }
    int was_rest = cubiq_fsm_at_rest(f);
    cubiq_loop_tick(&h->L, &h->in, h->t);
    if (!was_rest && cubiq_fsm_at_rest(f)) h->rest_at = h->t;
    int32_t cmd = cubiq_loop_wheel_cmd(&h->L);
    h->ticks++;
    int32_t a = cmd < 0 ? -cmd : cmd;
    if (a > h->max_cmd) h->max_cmd = a;
    if (cmd != 0) {
        h->cmd_ticks++;
        if (a > YAW_T_MAX_UNM) h->w2++;                                             /* W2 = Y3 */
        if (f->state == S_SETTLE || f->state == S_NUDGE) h->w3++;                   /* W3 = Y5 via F146 */
        int64_t w, th;
        cubiq_yaw_state_at(&h->L.yaw, h->t, &w, &th);
        int spin = h->L.yaw.phase == Y_SPIN;
        if (spin && (f->state != S_FLIGHT || !airborne_now(h, h->t))) h->w1++;      /* W1 = Y1 */
        (void)w; (void)th;
    }
    if (cubiq_loop_wheel_busy(&h->L) == 0 && h->L.yaw.phase == Y_OFF && cmd != 0) h->w5++; /* W5 torque when idle */
    h_drain(h);
}

static void h_run(H *h, int64_t t_end) {
    for (long guard = 0; guard < 50000000 && h->t < t_end; guard++) {
        int64_t nx = t_end;
        if (fast(h)) nx = h->t + 1000;
        if (h->L.fsm.end >= 0 && h->L.fsm.end < nx) nx = h->L.fsm.end;
        if (h->L.wake >= 0 && h->L.wake < nx) nx = h->L.wake;
        if (nx <= h->t) nx = h->t + 1000;
        h->t = nx;
        h_tick(h);
    }
}

static void h_rx(H *h, const char *id, int cls) {
    char b[CUBIQ_WIRE_MAX];
    int n = mk(b, sizeof b, id, cls, WALL0 + h->t);
    cubiq_loop_rx(&h->L, b, (size_t)n, h->t);
    h_tick(h);
}

static void h_begin(const char *name) { printf("{\"name\":\"%s\",\"out\":[", name); }

static void h_end(H *h) {
    const cubiq_loop *L = &h->L;
    printf("],\"heading\":%d,\"target\":%d,\"reaim\":%d,\"requested\":%u,\"energy_clipped\":%u,\"step_clipped\":%u,"
           "\"lost\":%u,\"e_max_uj\":%lld,\"budget_uj\":%d,\"plan\":%d,\"limit\":%d,\"torque\":%d,\"peak_rpm\":%d,"
           "\"w1\":%ld,\"w2\":%ld,\"w3\":%ld,\"w5\":%ld,\"w6\":%ld,\"yv\":%d,\"max_cmd\":%d,\"faults\":%u,"
           "\"illegal\":%d,\"ticks\":%ld,\"rest_at\":%lld,\"done_at\":%lld,\"state\":\"%s\",\"sizeof_loop\":%zu}\n",
           L->heading_mdeg, L->target_mdeg, L->reaim, L->turns_requested, L->turns_energy_clipped,
           L->turns_step_clipped, L->turns_lost, (long long)L->turn_e_max_uj, L->wheel.budget_uj, L->yaw.plan_mdeg,
           L->yaw.limit_mdeg, L->yaw.torque_unm, L->yaw.peak_rpm, h->w1, h->w2, h->w3, h->w5, h->w6,
           L->yaw.violations, h->max_cmd, L->faults, L->fsm.illegal, h->ticks, (long long)(h->rest_at / 1000),
           (long long)(h->done_at / 1000), cubiq_state_name(L->fsm.state), sizeof(cubiq_loop));
}

/* ------------------------------------------------------------------------- scenarios */

static void scenarios(void) {
    H h;
    /* w1: a memory question (HOP) with the cube 5 deg off its target. One correction, reported on DONE. */
    h_init(&h, desk(), 1);
    h.print = 1;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -5000); /* the look before the hop: slip has left it 5 deg off */
    h_begin("w1_hop_correction_5deg");
    h_rx(&h, "sig_badge", 1);
    h_run(&h, 10 * S_);
    h_end(&h);

    /* w2: a common badge (LEAP) with a 9.9 deg correction and a small budget (150 mJ); the re-check sees
     * 40 mm (room for a HOP, not a LEAP), the LEAP becomes a HOP. F148: the budget was checked on the HOP. */
    h_init(&h, desk(), 1);
    h.print = 1;
    h.L.wheel.budget_uj = 150000;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -9900);
    h.recheck_runway = 100; /* >= 85 (HOP off-pad), < 125 (LEAP) */
    h_begin("w2_leap_downgraded_budget_150mJ");
    h_rx(&h, "sig_rare", 2);
    h_run(&h, 20 * S_);
    h_end(&h);

    /* w3: F146. A HOP that touches down at 55 % of its flight (wheel still spinning), with a cohort ping
     * (NUDGE) queued behind it. The NUDGE must not start while the wheel brakes. */
    h_init(&h, desk(), 1);
    h.print = 1;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -11000);
    h.flight_ppm = 550000;
    h_begin("w3_short_touchdown_then_nudge");
    h_rx(&h, "sig_badge", 1);
    h_run(&h, 300000);
    h_rx(&h, "sig_ping", 4);
    h_run(&h, 10 * S_);
    h_end(&h);

    /* w4: F150. Same short touchdown, no fix afterwards: the heading estimate moves by what was achieved. */
    h_init(&h, desk(), 1);
    h.print = 1;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -10000);
    h.flight_ppm = 550000;
    h_begin("w4_heading_books_achieved");
    h_rx(&h, "sig_badge", 1);
    h_run(&h, 10 * S_);
    h_end(&h);

    /* w5: Use Case 16/17 re-aim. Target moves 90 deg: steps of <= 3 deg, one per HOP, then hold. */
    h_init(&h, desk(), 1);
    h.print = 0;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 90000);
    printf("{\"name\":\"w5_reaim_90\",\"turns\":[");
    int flights = 0, max_turn = 0, first = 1;
    for (int i = 0; i < 60 && h.L.reaim; i++) {
        char id[32];
        snprintf(id, sizeof id, "m%02d", i);
        h_rx(&h, id, 1);
        h_run(&h, h.t + 3 * H_);
        flights++;
        int a = h.last_turn < 0 ? -h.last_turn : h.last_turn;
        if (a > max_turn) max_turn = a;
        printf("%s%d", first ? "" : ",", h.last_turn);
        first = 0;
    }
    h.print = 0;
    printf("],\"flights\":%d,\"max_turn\":%d,", flights, max_turn);
    printf("\"heading\":%d,\"reaim\":%d,\"step_clipped\":%u,\"e_max_uj\":%lld,\"w1\":%ld,\"w3\":%ld,\"w6\":%ld}\n",
           h.L.heading_mdeg, h.L.reaim, h.L.turns_step_clipped, (long long)h.L.turn_e_max_uj, h.w1, h.w3, h.w6);

    /* w6: F149. Lifted and put down 40 deg off (G7 clears the heading; the first fix is a re-aim). */
    h_init(&h, desk(), 1);
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, CUBIQ_HEADING_UNKNOWN);
    cubiq_loop_heading_fix(&h.L, -40000);
    int reaim_after_fix = h.L.reaim;
    h_rx(&h, "m0", 1);
    h_run(&h, h.t + 3 * H_);
    printf("{\"name\":\"w6_lift_then_fix_40\",\"reaim\":%d,\"first_turn\":%d,\"heading\":%d}\n", reaim_after_fix,
           h.last_turn, h.L.heading_mdeg);

    /* w7: v.1 JUMP-capable cube with a wheel: the JUMP flies straight (R16 D83), the request is reported 0. */
    {
        cubiq_env e = desk();
        e.v1 = 1;
        h_init(&h, e, 1);
        for (int i = 0; i < 5; i++) cubiq_g12_record(&h.L.g12, G12_LEAP, 1000, CUBIQ_G12_T_LEAP_US, 0, 0);
        h.print = 1;
        cubiq_loop_heading_fix(&h.L, 0);
        cubiq_loop_heading_target(&h.L, 8000);
        h_begin("w7_v1_rare_badge_reaim");
        h_rx(&h, "sig_rare", 2);
        h_run(&h, 30 * S_);
        h_end(&h);
    }

    /* w8: wheel off. The loop is R14: no request, no torque, DONE as before. */
    h_init(&h, desk(), 0);
    h.print = 1;
    cubiq_loop_heading_fix(&h.L, 0);
    cubiq_loop_heading_target(&h.L, 0);
    cubiq_loop_heading_fix(&h.L, -5000);
    h_begin("w8_wheel_off");
    h_rx(&h, "sig_badge", 1);
    h_run(&h, 10 * S_);
    h_end(&h);
}

/* ------------------------------------------------------------------------- heading hold (F151) */

static int cmp_d(const void *a, const void *b) {
    double x = *(const double *)a, y = *(const double *)b;
    return (x > y) - (x < y);
}

static void hold(uint64_t seed, int runs, int days, int sigma_fix, int band) {
    rs = seed * 2654435761ULL + 1;
    double *worst = malloc(sizeof(double) * (size_t)runs), *endv = malloc(sizeof(double) * (size_t)runs);
    double e_tot = 0;
    long turns = 0, flights = 0, bad = 0;
    static H h;
    for (int r = 0; r < runs; r++) {
        h_init(&h, desk(), 1);
        h.L.wheel.band_mdeg = band;
        h.slip_sigma = 1044.0; /* hypot(1.0, 0.3) deg, R10 EST */
        h.scale_sigma = 0.03;  /* EST: B55 passes at +-0.5 deg of plan */
        h.truth = 0;
        cubiq_loop_heading_fix(&h.L, 0);
        cubiq_loop_heading_target(&h.L, 0);
        double wst = 0;
        for (int d = 0; d < days; d++) {
            for (int k = 0; k < 8; k++) {
                /* the R05 look before the hop: ToF edge fit gives an absolute heading with noise (D85, B56) */
                cubiq_loop_heading_fix(&h.L, (int32_t)lround(h.truth + sigma_fix * gauss()));
                uint32_t req0 = h.L.turns_requested;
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
                if (err > wst) wst = err;
            }
        }
        if (h.w1 || h.w2 || h.w3 || h.w5 || h.w6 || h.L.turns_lost || h.L.faults) bad++;
        worst[r] = wst / 1000.0;
        endv[r] = fabs(h.truth) / 1000.0;
    }
    qsort(worst, (size_t)runs, sizeof(double), cmp_d);
    qsort(endv, (size_t)runs, sizeof(double), cmp_d);
    printf("{\"runs\":%d,\"days\":%d,\"sigma_fix\":%d,\"band\":%d,\"flights\":%ld,\"turns\":%ld,"
           "\"worst_p50\":%.2f,\"worst_p95\":%.2f,\"end_p50\":%.2f,\"end_p95\":%.2f,\"mJ_per_day\":%.1f,\"bad\":%ld}\n",
           runs, days, sigma_fix, band, flights, turns, worst[runs / 2], worst[runs * 95 / 100], endv[runs / 2],
           endv[runs * 95 / 100], e_tot / 1000.0 / runs / days, bad);
    free(worst);
    free(endv);
}

/* ------------------------------------------------------------------------- fuzz (W1-W7) */

static int fuzz_run(uint64_t seed, char *why, size_t wcap, long *nturn, long *nshort, long *nclip) {
    rs = seed * 0x9E3779B97F4A7C15ULL + 7;
    static H h;
    cubiq_env e = desk();
    e.v1 = (uint8_t)(rn(3) == 0);
    h_init(&h, e, 1);
    if (e.v1 && rn(2)) for (int i = 0; i < 5; i++) cubiq_g12_record(&h.L.g12, G12_LEAP, 1000, CUBIQ_G12_T_LEAP_US, 0, 0);
    h.L.wheel.budget_uj = rn(4) == 0 ? rn(200000) : 466250;
    h.L.wheel.km_unm = 2000 + rn(2001);
    h.slip_sigma = 1044.0;
    cubiq_loop_heading_fix(&h.L, rn(360000) - 180000);
    cubiq_loop_heading_target(&h.L, rn(360000) - 180000);
    int n = 6 + rn(10);
    for (int i = 0; i < n; i++) {
        char id[32];
        snprintf(id, sizeof id, "f%d", i);
        int r = rn(10);
        if (r == 0) cubiq_loop_heading_target(&h.L, rn(360000) - 180000);
        else if (r == 1) cubiq_loop_heading_fix(&h.L, CUBIQ_HEADING_UNKNOWN);
        else if (r == 2) cubiq_loop_heading_fix(&h.L, rn(360000) - 180000);
        h.recheck_runway = rn(3) == 0 ? 20 + rn(200) : -1;
        int fr = rn(10);
        h.flight_ppm = fr < 6 ? 0 : fr < 8 ? 400000 + rn(500000) : fr < 9 ? 1000000 + rn(400000) : 1600000 + rn(500000);
        h_rx(&h, id, rn(5));
        if (rn(4) == 0) { /* a second signal lands mid-gesture */
            h_run(&h, h.t + rn(1500) * 1000LL);
            char id2[32];
            snprintf(id2, sizeof id2, "g%d", i);
            h_rx(&h, id2, rn(5));
        }
        h_run(&h, h.t + 20 * S_ + rn(60) * S_);
        if (h.L.fsm.state == S_SAFE_HOLD) { cubiq_loop_self_test(&h.L); h_run(&h, h.t + 5 * S_); }
    }
    h.flight_ppm = 0;
    h.recheck_runway = -1;
    h_run(&h, h.t + 2 * H_);
    *nturn += h.L.turns_requested;
    *nshort += h.L.yaw.shorts;
    *nclip += h.L.turns_energy_clipped;
#define FAILIF(c, ...) do { if (c) { snprintf(why, wcap, __VA_ARGS__); return 0; } } while (0)
    FAILIF(h.w1 || h.L.yaw.violations, "W1 spin-up outside flight: %ld (region %d)", h.w1, h.L.yaw.violations);
    FAILIF(h.w2, "W2 torque above limit");
    FAILIF(h.w3, "W3 torque during SETTLE/NUDGE: %ld ticks", h.w3);
    FAILIF(h.L.turn_e_max_uj > h.L.wheel.budget_uj, "W4 turn energy %lld > budget %d", (long long)h.L.turn_e_max_uj, h.L.wheel.budget_uj);
    FAILIF(h.w5, "W5 torque with the region idle");
    FAILIF(h.w6, "W6 reported turn exceeds request or wrong sign: %ld", h.w6);
    FAILIF(h.L.turns_lost, "W7 request lost: %u", h.L.turns_lost);
    FAILIF(h.L.faults || h.L.fsm.illegal, "loop faults %u illegal %d", h.L.faults, h.L.fsm.illegal);
    FAILIF(h.L.yaw.phase != Y_OFF, "region not idle at the end");
    return 1;
}

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "scen") == 0) { scenarios(); return 0; }
    if (argc >= 5 && strcmp(argv[1], "elimit") == 0) {
        printf("%d\n", cubiq_turn_energy_limit_mdeg(atoll(argv[3]), atoi(argv[2]), atoll(argv[4])));
        return 0;
    }
    if (argc >= 7 && strcmp(argv[1], "hold") == 0) {
        hold(strtoull(argv[2], 0, 10), atoi(argv[3]), atoi(argv[4]), atoi(argv[5]), atoi(argv[6]));
        return 0;
    }
    if (argc >= 4 && strcmp(argv[1], "fuzz") == 0) {
        uint64_t seed = strtoull(argv[2], 0, 10);
        long n = atol(argv[3]), bad = 0, nt = 0, ns = 0, nc = 0;
        for (long i = 0; i < n; i++) {
            char why[160] = "";
            if (!fuzz_run(seed + (uint64_t)i, why, sizeof why, &nt, &ns, &nc)) {
                if (bad < 5) fprintf(stderr, "run %ld: %s\n", i, why);
                bad++;
            }
        }
        printf("{\"runs\":%ld,\"failed\":%ld,\"turns\":%ld,\"shorts\":%ld,\"energy_clipped\":%ld}\n", n, bad, nt, ns, nc);
        return bad != 0;
    }
    (void)ru;
    fprintf(stderr, "usage: r17 scen | elimit KM BUDGET_UJ FLIGHT_US | hold SEED RUNS DAYS SIGMA BAND | fuzz SEED N\n");
    return 2;
}
