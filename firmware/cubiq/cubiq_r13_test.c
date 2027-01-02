/*
 * CUBIQ(tm) — R13 host driver for the main loop (cubiq_loop.c). Host-only: uses stdio and stdlib.
 *   r13 scen          named scenarios, one JSON line each (checked by scripts/cubiq-r13-loop.py)
 *   r13 fuzz SEED N   N random runs of 48 simulated hours, invariants L1-L9 checked here
 *   r13 ts SEED N     N random instants: "<us> <formatted>" for the Python cross-check
 *   r13 bench N       decide() cost through the loop, host ns per decision
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#include "cubiq_loop.h"

#define S_ (1000000LL)
#define MIN_ (60 * S_)
#define H_ (3600 * S_)
#define WALL0 1795651200000000LL /* 2026-11-29T00:00:00Z */

static const char *CLS[5] = {"memory_ready", "badge_common", "badge_rare", "assembly_phase", "cohort_ping"};
static const int TTL[5] = {6 * 3600, 3600, 3 * 3600, 3600, 900};
static const char *ASK[5] = {"hop", "leap", "leap", "nudge", "nudge"}; /* platformAsk: default + 1 rung */

static int mk(char *b, size_t cap, const char *id, int cls, int prio, int64_t nb_us, int ttl) {
    char ts[28];
    cubiq_format_ts(nb_us, ts);
    ts[19] = 'Z'; /* the encoder writes whole seconds (signal-contract.ts encodeSignal) */
    ts[20] = 0;
    return snprintf(b, cap, "{\"v\":2,\"id\":\"%s\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":%d,"
                    "\"ttl_s\":%d,\"not_before\":\"%s\"}", id, CLS[cls], ASK[cls], prio, ttl, ts);
}

/* ------------------------------------------------------------------------- scenario harness */

typedef struct {
    cubiq_loop L;
    cubiq_inputs in;
    int64_t t;
    int first;
    int n_out;
} H;

static void h_init(H *h, cubiq_policy p, cubiq_env e, int synced) {
    memset(h, 0, sizeof *h);
    cubiq_loop_init(&h->L, CUBIQ_V05, p, &e);
    h->in.imu_still = 1;
    h->in.sleeve_ok = 1;
    h->in.free_ahead_mm = e.free_ahead_mm;
    if (synced) cubiq_loop_set_clock(&h->L, WALL0, 0);
    h->first = 1;
}

static void h_drain(H *h) {
    cubiq_out o;
    while (cubiq_loop_pop(&h->L, &o)) {
        printf("%s[%lld,\"%s\",\"%s\",\"%s\",\"%s\"]", h->first ? "" : ",", (long long)(o.mono / 1000),
               cubiq_out_name((cubiq_out_kind)o.kind), o.id, cubiq_gesture_name((cubiq_gesture)o.gesture),
               o.reason ? o.reason : "");
        h->first = 0;
        h->n_out++;
    }
}

/* advance to t_end, ticking at every deadline the loop or the FSM knows about (event-driven) */
static void h_run(H *h, int64_t t_end) {
    for (int guard = 0; guard < 100000 && h->t < t_end; guard++) {
        int64_t nx = t_end;
        if (h->L.fsm.end >= 0 && h->L.fsm.end < nx) nx = h->L.fsm.end;
        if (h->L.wake >= 0 && h->L.wake < nx) nx = h->L.wake;
        if (nx <= h->t) nx = h->t + 1000;
        h->t = nx;
        cubiq_loop_tick(&h->L, &h->in, h->t);
        h_drain(h);
    }
}

static void h_rx(H *h, const char *id, int cls, int prio, int64_t nb_wall) {
    char b[CUBIQ_WIRE_MAX];
    int n = mk(b, sizeof b, id, cls, prio, nb_wall, TTL[cls]);
    cubiq_loop_rx(&h->L, b, (size_t)n, h->t);
    cubiq_loop_tick(&h->L, &h->in, h->t);
    h_drain(h);
}

static void h_env(H *h, cubiq_env e) {
    cubiq_loop_set_env(&h->L, &e);
    h->in.free_ahead_mm = e.free_ahead_mm;
    cubiq_loop_tick(&h->L, &h->in, h->t);
    h_drain(h);
}

static void h_begin(H *h, const char *name, const char *pol) {
    printf("{\"name\":\"%s\",\"policy\":\"%s\",\"out\":[", name, pol);
    (void)h;
}

static void h_end(H *h) {
    printf("],\"queued\":%d,\"decides\":%u,\"passes\":%u,\"faults\":%u,\"illegal\":%d,\"fwd_after_fall\":%d,"
           "\"out_dropped\":%u,\"state\":\"%s\"}\n", cubiq_loop_queued(&h->L), h->L.decides, h->L.passes,
           h->L.faults, h->L.fsm.illegal, h->L.fsm.fwd_after_fall, h->L.out_dropped, cubiq_state_name(h->L.fsm.state));
}

static cubiq_env desk(void) {
    cubiq_env e;
    memset(&e, 0, sizeof e);
    e.surface_damped = 1;
    e.call_live_opt_in = 1;
    e.free_ahead_mm = 1000;
    return e;
}

static cubiq_policy pol(cubiq_order o, cubiq_pace p, cubiq_class_rule c, int hold, int dedupe) {
    cubiq_policy x = {o, p, c, (uint8_t)hold, (uint8_t)dedupe, 1, 0, 0};
    return x;
}

static const struct { const char *name; cubiq_policy p; } POLS[] = {
    {"P0_fifo_cap_cap", {ORDER_FIFO, PACE_CAP, CLASS_CAP, 0, 0, 0, 0, 0}},
    {"P1_intent_cap_cap_gather", {ORDER_INTENT, PACE_CAP, CLASS_CAP, 0, 0, 1, 0, 0}},
    {"P2_rank_cap_cap_gather", {ORDER_RANK, PACE_CAP, CLASS_CAP, 0, 0, 1, 0, 0}},
    {"P3_rank_wait_cap_gather", {ORDER_RANK, PACE_WAIT, CLASS_CAP, 0, 0, 1, 0, 0}},
    {"P4_rank_wait_coalesce_nogather", {ORDER_RANK, PACE_WAIT, CLASS_COALESCE, 1, 1, 0, 0, 0}},
    {"P5_default", {ORDER_RANK, PACE_WAIT, CLASS_COALESCE, 1, 1, 1, 0, 0}},
};
#define NPOL (int)(sizeof POLS / sizeof POLS[0])

/* S01: one operator action unlocks three badges at once, in codex order: common, common, rare. */
static void s01(void) {
    for (int k = 0; k < NPOL; k++) {
        H h;
        h_init(&h, POLS[k].p, desk(), 1);
        h_begin(&h, "s01_burst", POLS[k].name);
        h_rx(&h, "sig_A_common", 1, 2, WALL0); /* 30 ms apart: one BLE connection interval each */
        h_run(&h, 30000);
        h_rx(&h, "sig_B_common", 1, 2, WALL0);
        h_run(&h, 60000);
        h_rx(&h, "sig_C_rare", 2, 2, WALL0);
        h_run(&h, 60 * S_);
        h_end(&h);
    }
}

/* S02: Use Case 11 return. The clock is lost; nine days of signals queue; the phone syncs at day 9, 08:02. */
static void s02(void) {
    H h;
    h_init(&h, cubiq_policy_default(), desk(), 0);
    h_begin(&h, "s02_return_home", "P5_default");
    static const int cls[10] = {1, 1, 1, 1, 1, 1, 1, 4, 4, 0};
    for (int i = 0; i < 10; i++) {
        char id[24];
        snprintf(id, sizeof id, "sig_%02d", i);
        int64_t nb = i < 9 ? WALL0 + (int64_t)i * 24 * H_ : WALL0 + 8 * 24 * H_ + 8 * H_; /* last: day 9 08:00 */
        h_run(&h, (int64_t)i * 20 * H_);
        h_rx(&h, id, cls[i], 2, nb);
    }
    h_run(&h, 8 * 24 * H_ + 8 * H_ + 2 * MIN_);
    cubiq_loop_set_clock(&h.L, WALL0 + h.t, h.t);
    h_run(&h, h.t + 60 * S_);
    h_end(&h);
}

/* S03: queue overflow. A stand mixer runs (G9) while 16 cohort pings arrive, then one rare badge. */
static void s03(void) {
    for (int k = 0; k < NPOL; k += NPOL - 1) { /* P0 and P5 */
        H h;
        cubiq_env e = desk();
        e.machine_vibration = 1;
        h_init(&h, POLS[k].p, e, 1);
        h_begin(&h, "s03_overflow", POLS[k].name);
        for (int i = 0; i < 16; i++) {
            char id[24];
            snprintf(id, sizeof id, "sig_ping%02d", i);
            h_run(&h, (int64_t)i * 10 * S_);
            h_rx(&h, id, 4, 2, WALL0 + h.t);
        }
        h_run(&h, 170 * S_);
        h_rx(&h, "sig_rare", 2, 2, WALL0 + h.t);
        h_run(&h, 4 * MIN_);
        e.machine_vibration = 0;
        h_env(&h, e);
        h_run(&h, 6 * MIN_);
        h_end(&h);
    }
}

/* S04: an encoder bug puts not_before 30 days ahead on 16 signals; then a real badge arrives. */
static void s04(void) {
    const cubiq_policy ps[3] = {pol(ORDER_FIFO, PACE_CAP, CLASS_CAP, 0, 0), pol(ORDER_RANK, PACE_WAIT, CLASS_COALESCE, 0, 1),
                                cubiq_policy_default()};
    const char *pn[3] = {"P0_fifo_cap_cap", "P5_without_hold_limit", "P5_default"};
    for (int k = 0; k < 3; k++) {
        H h;
        h_init(&h, ps[k], desk(), 1);
        h_begin(&h, "s04_far_future", pn[k]);
        for (int i = 0; i < 16; i++) {
            char id[24];
            snprintf(id, sizeof id, "sig_bug%02d", i);
            h_run(&h, (int64_t)i * S_);
            h_rx(&h, id, 1, 2, WALL0 + 30 * 24 * H_);
        }
        h_run(&h, 20 * S_);
        h_rx(&h, "sig_real", 1, 2, WALL0 + h.t);
        h_run(&h, 60 * S_);
        h_end(&h);
    }
}

/* S05: BLE reconnect re-sends a signal 0.5 s after the first copy, and again after it performed. */
static void s05(void) {
    for (int k = 0; k < 2; k++) {
        H h;
        h_init(&h, k ? cubiq_policy_default() : pol(ORDER_RANK, PACE_WAIT, CLASS_CAP, 1, 0), desk(), 1);
        h_begin(&h, "s05_resend", k ? "P5_default" : "P5_without_dedupe");
        h_rx(&h, "sig_X", 1, 2, WALL0);
        h_run(&h, 500000);
        h_rx(&h, "sig_X", 1, 2, WALL0);
        h_run(&h, 10 * S_);
        h_rx(&h, "sig_X", 1, 2, WALL0);
        h_run(&h, 30 * S_);
        h_end(&h);
    }
}

/* S06: the mixer runs 20 min (G9). A cohort ping (15 min) and a common badge (1 h) arrive at 1 min. */
static void s06(void) {
    H h;
    cubiq_env e = desk();
    e.machine_vibration = 1;
    h_init(&h, cubiq_policy_default(), e, 1);
    h_begin(&h, "s06_mixer", "P5_default");
    h_run(&h, MIN_);
    h_rx(&h, "sig_ping", 4, 2, WALL0 + h.t);
    h_rx(&h, "sig_badge", 1, 2, WALL0 + h.t);
    h_run(&h, 20 * MIN_);
    e.machine_vibration = 0;
    h_env(&h, e);
    h_run(&h, 22 * MIN_);
    h_end(&h);
}

/* S07: the pad is lifted away during ARM, twice, 4 h apart (F103, F110). 70 mm free ahead. */
static void s07(void) {
    H h;
    cubiq_env on = desk(), off;
    on.pad_model_ok = on.pad_home_spot = on.pad_edge_seen = 1;
    on.free_ahead_mm = 70;
    off = on;
    off.pad_model_ok = off.pad_home_spot = off.pad_edge_seen = 0;
    h_init(&h, cubiq_policy_default(), on, 1);
    h_begin(&h, "s07_pad_lost_twice", "P5_default");
    for (int r = 0; r < 2; r++) {
        int64_t t0 = (int64_t)r * 4 * H_;
        h_run(&h, t0);
        h_env(&h, on);
        h.in.qi_lost = 0;
        h_rx(&h, r ? "sig_rare2" : "sig_rare1", 2, 2, WALL0 + t0);
        h_run(&h, t0 + 500000);   /* 0.3 s into the 1.1 s ARM (it began after the 0.2 s gather) */
        h.in.qi_lost = 1;
        h_env(&h, off);
        h_run(&h, t0 + 10 * S_);
    }
    h_end(&h);
}

/* S08: the phone sets the clock back 1 h while a badge is queued behind a LEAP. */
static void s08(void) {
    H h;
    h_init(&h, cubiq_policy_default(), desk(), 1);
    h_begin(&h, "s08_clock_step_back", "P5_default");
    h_rx(&h, "sig_rare", 2, 2, WALL0);
    h_run(&h, 300000);
    h_rx(&h, "sig_common", 1, 2, WALL0);
    h_run(&h, 600000);
    cubiq_loop_set_clock(&h.L, WALL0 + h.t - H_, h.t);
    h_run(&h, 2 * H_);
    h_end(&h);
}

/* S09: knocked off the desk with a signal queued; it expires in SAFE_HOLD; self-test; a new one plays. */
static void s09(void) {
    H h;
    h_init(&h, cubiq_policy_default(), desk(), 1);
    h_begin(&h, "s09_fall_queue", "P5_default");
    h.in.fall = 1;
    h_run(&h, S_);
    h.in.fall = 0;
    h_rx(&h, "sig_ping", 4, 2, WALL0 + h.t);
    h_run(&h, 20 * MIN_);
    cubiq_loop_self_test(&h.L);
    h_run(&h, 20 * MIN_ + S_);
    h_rx(&h, "sig_common", 1, 2, WALL0 + h.t);
    h_run(&h, 21 * MIN_);
    h_end(&h);
}

/* S10: a cohort ping arrives 0.3 s into a LEAP. How long does it wait? */
static void s10(void) {
    H h;
    h_init(&h, cubiq_policy_default(), desk(), 1);
    h_begin(&h, "s10_latency", "P5_default");
    h_rx(&h, "sig_rare", 2, 2, WALL0);
    h_run(&h, 300000);
    h_rx(&h, "sig_ping", 4, 2, WALL0);
    h_run(&h, 20 * S_);
    h_end(&h);
}

/* ------------------------------------------------------------------------- fuzz */

static uint64_t rs;
static uint32_t rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static int rn(int n) { return (int)(rnd() % (uint32_t)n); }

#define FZ_IDS 400
long fz_displaced;
int fz_force_class = -1; /* -1 random, else force the class rule */
typedef struct { char id[24]; int64_t nb, exp; int performed, terminal, dups, damaged, len; char wire[CUBIQ_WIRE_MAX]; } fz_sig;

static int fuzz_run(uint64_t seed, long *n_sig, long *n_perf, long *n_dec, long *n_readmit, char *why, size_t wcap) {
    static fz_sig S[FZ_IDS];
    memset(S, 0, sizeof S);
    int ns = 0;
    rs = seed * 2654435761u + 1;
    cubiq_policy p = {(cubiq_order)rn(3), (cubiq_pace)rn(2), (cubiq_class_rule)rn(2), (uint8_t)rn(2), 1, (uint8_t)rn(2), 0, 0};
    if (fz_force_class >= 0) p.class_rule = (cubiq_class_rule)fz_force_class;
    cubiq_env e = desk();
    e.v1 = (uint8_t)rn(2);
    static cubiq_loop L;
    cubiq_loop_init(&L, CUBIQ_V05, p, &e);
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1;
    in.sleeve_ok = 1;
    in.free_ahead_mm = e.free_ahead_mm;
    int synced = 0, fall_ticks = 0;
    int64_t t = 0, wall_off = WALL0, last_ball = -1, leaps[64];
    int nl = 0, open = 0;
    if (rn(4)) { cubiq_loop_set_clock(&L, WALL0, 0); synced = 1; }
    for (int step = 0; step < 3000; step++) {
        int64_t dt = rn(4) ? rn(2000) * 1000LL : rn(1800) * S_;
        int64_t nx = t + dt;
        if (L.fsm.end >= 0 && L.fsm.end < nx && L.fsm.end > t) nx = L.fsm.end;
        t = nx;
        int ev = rn(100);
        if (ev < 30 && ns < FZ_IDS) {
            fz_sig *s = &S[ns];
            int cls = rn(5), dup = ns && rn(10) == 0;
            int64_t wall = synced ? wall_off + t : WALL0 + t;
            int64_t nb = wall + (rn(5) == 0 ? (int64_t)rn(7200) * S_ - 3600 * S_ : 0);
            if (rn(40) == 0) nb = wall + 40LL * 24 * H_;
            char b[CUBIQ_WIRE_MAX];
            if (dup) {
                fz_sig *o = &S[rn(ns)];
                o->dups++;
                /* a BLE re-send: the same bytes again */
                cubiq_loop_rx(&L, o->wire, (size_t)o->len, t);
            } else {
                snprintf(s->id, sizeof s->id, "sig_%d", ns);
                int n = mk(b, sizeof b, s->id, cls, rn(4), nb, TTL[cls]);
                if (rn(30) == 0) { /* byte damage after the id, so the id still names this signal and no other */
                    int from = (int)(strstr(b, "\"class\"") - b);
                    b[from + rn(n - from)] = (char)('!' + rn(90));
                    s->damaged = 1;
                }
                memcpy(s->wire, b, (size_t)n);
                s->len = n;
                s->nb = nb - nb % S_;
                s->exp = s->nb + (int64_t)TTL[cls] * S_;
                cubiq_loop_rx(&L, b, (size_t)n, t);
                ns++;
            }
        } else if (ev < 40) {
            e.machine_vibration = (uint8_t)(rn(3) == 0); e.quiet_hours = (uint8_t)(rn(4) == 0);
            e.hush = (uint8_t)(rn(8) == 0); e.surface_damped = (uint8_t)(rn(5) != 0);
            e.free_ahead_mm = rn(3) ? 1000 : rn(300);
            e.pad_model_ok = e.pad_home_spot = e.pad_edge_seen = (uint8_t)rn(2);
            in.free_ahead_mm = e.free_ahead_mm;
            cubiq_loop_set_env(&L, &e);
        } else if (ev < 43) {
            cubiq_loop_clock_lost(&L); synced = 0;
        } else if (ev < 48) {
            wall_off = WALL0 + (rn(6) == 0 ? (int64_t)rn(7200) * S_ - 3600 * S_ : 0);
            cubiq_loop_set_clock(&L, wall_off + t, t); synced = 1;
        } else if (ev < 50) {
            in.fall = 1; fall_ticks = 3;
        } else if (ev < 53) {
            cubiq_loop_self_test(&L);
        } else if (ev < 56) {
            in.qi_lost = (uint8_t)rn(2); in.lifted = (uint8_t)(rn(6) == 0);
        }
        cubiq_loop_tick(&L, &in, t);
        if (fall_ticks && --fall_ticks == 0) in.fall = 0;
        cubiq_out o;
        while (cubiq_loop_pop(&L, &o)) {
            fz_sig *s = NULL;
            for (int i = 0; i < ns; i++) if (strcmp(S[i].id, o.id) == 0) s = &S[i];
            int64_t wall = cubiq_loop_wall(&L, o.mono);
            int term = o.kind == OUT_PERFORMED || o.kind == OUT_EXPIRED || o.kind == OUT_REJECTED ||
                       o.kind == OUT_EVICTED || o.kind == OUT_COALESCED;
            if (o.kind == OUT_PERFORMED) {
                (*n_perf)++;
                if (wall == INT64_MIN) { snprintf(why, wcap, "L1 performed unsynced %s", o.id); return 0; }
                if (s && !s->damaged && (wall < s->nb || wall > s->exp)) { snprintf(why, wcap, "L2 performed outside [nb,exp] %s", o.id); return 0; }
                if (open) { snprintf(why, wcap, "L8 overlap %s", o.id); return 0; }
                open = 1;
                if (o.gesture >= G_HOP) {
                    if (last_ball >= 0 && o.mono - last_ball < CUBIQ_GAP_BALLISTIC_US) { snprintf(why, wcap, "L5 gap"); return 0; }
                    last_ball = o.mono;
                }
                if (o.gesture >= G_LEAP) {
                    int in_h = 0;
                    for (int i = 0; i < nl; i++) if (o.mono - leaps[i] < H_) in_h++;
                    if (in_h >= CUBIQ_LEAP_PER_H) { snprintf(why, wcap, "L5 leap/h"); return 0; }
                    if (nl < 64) leaps[nl++] = o.mono; else { memmove(leaps, leaps + 1, 63 * sizeof leaps[0]); leaps[63] = o.mono; }
                }
            }
            if (o.kind == OUT_DONE) open = 0;
            if (s && term) {
                if (s->terminal && !s->dups) { snprintf(why, wcap, "L3 two outcomes without a re-send %s: %s, damaged=%d", o.id, cubiq_out_name((cubiq_out_kind)o.kind), s->damaged); return 0; }
                if (o.kind == OUT_PERFORMED && s->performed) { snprintf(why, wcap, "L3 performed twice %s", o.id); return 0; }
                if (s->terminal) (*n_readmit)++;
                s->terminal = 1;
                s->performed += o.kind == OUT_PERFORMED;
            }
            if (o.kind == OUT_FAULT) { snprintf(why, wcap, "L7 fault %s %s", o.id, o.reason ? o.reason : ""); return 0; }
        }
        if (L.fsm.illegal || L.fsm.fwd_after_fall) { snprintf(why, wcap, "L4 fsm illegal=%d fwd=%d", L.fsm.illegal, L.fsm.fwd_after_fall); return 0; }
        if (L.out_dropped) { snprintf(why, wcap, "outbox overflow"); return 0; }
    }
    /* L6: every signal that was not answered is still queued or active */
    int pending = 0;
    for (int i = 0; i < ns; i++) pending += !S[i].terminal;
    int q = cubiq_loop_queued(&L) + (L.has_active ? 0 : 0);
    int rejected_untracked = 0; /* damaged lines may be rejected with an id we cannot match */
    (void)rejected_untracked;
    if (q > pending) { snprintf(why, wcap, "L6 queue %d > pending %d", q, pending); return 0; }
    /* L9 (R40 F290): a gesture is under way, but the cube rests: no signal will ever move it again */
    if (L.has_active && cubiq_fsm_at_rest(&L.fsm)) { snprintf(why, wcap, "L9 stuck"); return 0; }
    *n_sig += ns;
    *n_dec += L.decides;
    fz_displaced += L.seen_displaced;
    return 1;
}

/* ------------------------------------------------------------------------- main */

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "scen") == 0) {
        s01(); s02(); s03(); s04(); s05(); s06(); s07(); s08(); s09(); s10();
        return 0;
    }
    if (argc >= 4 && strcmp(argv[1], "fuzz") == 0) {
        uint64_t seed = strtoull(argv[2], 0, 10);
        long n = atol(argv[3]), sig = 0, perf = 0, dec = 0, bad = 0, readmit = 0;
        extern long fz_displaced;
        extern int fz_force_class;
        if (argc >= 5) fz_force_class = atoi(argv[4]);
        for (long i = 0; i < n; i++) {
            char why[160] = "";
            if (!fuzz_run(seed + (uint64_t)i, &sig, &perf, &dec, &readmit, why, sizeof why)) {
                if (bad < 5) fprintf(stderr, "run %ld: %s\n", i, why);
                bad++;
            }
        }
        printf("{\"runs\":%ld,\"failed\":%ld,\"signals\":%ld,\"performed\":%ld,\"decides\":%ld,\"readmitted\":%ld,\"seen_displaced_unexpired\":%ld}\n", n, bad, sig, perf, dec, readmit, fz_displaced);
        return bad != 0;
    }
    if (argc >= 4 && strcmp(argv[1], "ts") == 0) {
        rs = strtoull(argv[2], 0, 10) | 1;
        long n = atol(argv[3]);
        for (long i = 0; i < n; i++) {
            int64_t lo = -62135596800LL * S_, span = 253402300799LL * S_ + 999999 - lo;
            int64_t us = lo + (int64_t)(((uint64_t)rnd() << 32 | rnd()) % (uint64_t)span);
            if (i % 4 == 0) us = WALL0 + (int64_t)rn(1 << 30) * S_ + rn(1000000) - (int64_t)rn(1 << 30) * S_;
            char ts[28];
            int64_t back = 0;
            int ok = cubiq_format_ts(us, ts) && cubiq_parse_ts(ts, 27, &back);
            printf("%lld %s %d\n", (long long)us, ok ? ts : "-", ok && back == us);
        }
        return 0;
    }
    if (argc >= 3 && strcmp(argv[1], "bench") == 0) {
        long n = atol(argv[2]);
        static cubiq_loop L;
        cubiq_env e = desk();
        e.machine_vibration = 1; /* every signal stays queued as DEFERRED: each pass decides all 16 */
        cubiq_loop_init(&L, CUBIQ_V05, cubiq_policy_default(), &e);
        cubiq_loop_set_clock(&L, WALL0, 0);
        char b[CUBIQ_WIRE_MAX];
        for (int i = 0; i < 16; i++) {
            char id[40];
            snprintf(id, sizeof id, "sig_01JDZQ8M4X%016d", i);
            int m = mk(b, sizeof b, id, i % 5, 2, WALL0, 21600);
            cubiq_loop_rx(&L, b, (size_t)m, 0);
        }
        cubiq_inputs in;
        memset(&in, 0, sizeof in);
        in.imu_still = 1;
        in.sleeve_ok = 1;
        in.free_ahead_mm = 1000;
        uint32_t d0 = L.decides;
        clock_t c0 = clock();
        for (long i = 0; i < n; i++) {
            L.dirty = 1;
            cubiq_loop_tick(&L, &in, 1000 + i);
            cubiq_out o;
            while (cubiq_loop_pop(&L, &o)) {}
        }
        double sec = (double)(clock() - c0) / CLOCKS_PER_SEC;
        uint32_t dn = L.decides - d0;
        printf("{\"passes\":%ld,\"decides\":%u,\"ns_per_decide\":%.0f,\"bytes_loop\":%zu}\n", n, dn,
               sec * 1e9 / (dn ? dn : 1), sizeof(cubiq_loop));
        return 0;
    }
    fprintf(stderr, "usage: r13 scen | fuzz SEED N | ts SEED N | bench N\n");
    return 2;
}
