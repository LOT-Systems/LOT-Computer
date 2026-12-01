/*
 * CUBIQ(tm) — R14 host driver: clock steps (F111 -> F114-F118) and the bounded pass (F119-F120).
 * Host-only: uses stdio and stdlib. Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R14.md
 *   r14 scen               named scenarios, one JSON line each (checked by scripts/cubiq-r14-clock-pass.py)
 *   r14 truth SEED N       the clock-truth experiment: N runs per (error profile x policy)
 *   r14 fuzz SEED N        N random 48 h runs: R13's L1-L8 plus L9 (clock bound) and L10 (tick budget)
 *   r14 bench N            worst decisions in one tick and longest pass, per pass_k
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_loop.h"

#define S_ (1000000LL)
#define MIN_ (60 * S_)
#define H_ (3600 * S_)
#define WALL0 1795737600000000LL /* 2026-11-30T00:00:00Z */

static const char *CLS[5] = {"memory_ready", "badge_common", "badge_rare", "assembly_phase", "cohort_ping"};
static const int TTL[5] = {6 * 3600, 3600, 3 * 3600, 3600, 900};
static const char *ASK[5] = {"hop", "leap", "leap", "nudge", "nudge"};
static const char *STEPN[3] = {"naive", "shift", "confirm"};

static int mk(char *b, size_t cap, const char *id, int cls, int prio, int64_t nb_us, int ttl) {
    char ts[28];
    cubiq_format_ts(nb_us, ts);
    ts[19] = 'Z';
    ts[20] = 0;
    return snprintf(b, cap, "{\"v\":2,\"id\":\"%s\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":%d,"
                    "\"ttl_s\":%d,\"not_before\":\"%s\"}", id, CLS[cls], ASK[cls], prio, ttl, ts);
}

static cubiq_env desk(void) {
    cubiq_env e;
    memset(&e, 0, sizeof e);
    e.surface_damped = 1;
    e.call_live_opt_in = 1;
    e.free_ahead_mm = 1000;
    return e;
}

static cubiq_policy r14pol(int step, int k) {
    cubiq_policy p = cubiq_policy_default();
    p.step = (uint8_t)step;
    p.pass_k = (uint8_t)k;
    return p;
}

/* ------------------------------------------------------------------------- scenario harness */

typedef struct {
    cubiq_loop L;
    cubiq_inputs in;
    int64_t t;
    int first;
} H;

static void h_init(H *h, cubiq_policy p, cubiq_env e) {
    memset(h, 0, sizeof *h);
    cubiq_loop_init(&h->L, CUBIQ_V05, p, &e);
    h->in.imu_still = 1;
    h->in.sleeve_ok = 1;
    h->in.free_ahead_mm = e.free_ahead_mm;
    cubiq_loop_set_clock(&h->L, WALL0, 0);
    h->first = 1;
}

static void h_drain(H *h) {
    cubiq_out o;
    while (cubiq_loop_pop(&h->L, &o)) {
        printf("%s[%lld,\"%s\",\"%s\",\"%s\",\"%s\",%lld]", h->first ? "" : ",", (long long)(o.mono / 1000),
               cubiq_out_name((cubiq_out_kind)o.kind), o.id, cubiq_gesture_name((cubiq_gesture)o.gesture),
               o.reason ? o.reason : "", (long long)(o.kind == OUT_CLOCK ? o.now_us / S_ : 0));
        h->first = 0;
    }
}

/* event-driven, but every 1 ms while a pass is open (the R14 driver contract) */
static void h_run(H *h, int64_t t_end) {
    for (int guard = 0; guard < 2000000 && h->t < t_end; guard++) {
        int64_t nx = t_end;
        if (cubiq_loop_pass_open(&h->L) || h->L.dirty) nx = h->t + 1000; /* a real driver ticks at 1 kHz */
        if (h->L.fsm.end >= 0 && h->L.fsm.end < nx) nx = h->L.fsm.end;
        if (h->L.wake >= 0 && h->L.wake < nx) nx = h->L.wake;
        if (nx <= h->t) nx = h->t + 1000;
        h->t = nx;
        cubiq_loop_tick(&h->L, &h->in, h->t);
        h_drain(h);
    }
}

static void h_rx(H *h, const char *id, int cls, int64_t nb_wall) {
    char b[CUBIQ_WIRE_MAX];
    int n = mk(b, sizeof b, id, cls, 2, nb_wall, TTL[cls]);
    cubiq_loop_rx(&h->L, b, (size_t)n, h->t);
    cubiq_loop_tick(&h->L, &h->in, h->t);
    h_drain(h);
}

static void h_sync(H *h, int64_t wall) {
    cubiq_loop_set_clock(&h->L, wall, h->t);
    cubiq_loop_tick(&h->L, &h->in, h->t);
    h_drain(h);
}

static void h_begin(const char *name, const char *pol) { printf("{\"name\":\"%s\",\"policy\":\"%s\",\"out\":[", name, pol); }

static void h_end(H *h) {
    printf("],\"queued\":%d,\"decides\":%u,\"passes\":%u,\"faults\":%u,\"illegal\":%d,\"out_dropped\":%u,"
           "\"max_tick_decides\":%u,\"max_pass_span_us\":%lld}\n", cubiq_loop_queued(&h->L), h->L.decides,
           h->L.passes, h->L.faults, h->L.fsm.illegal, h->L.out_dropped, h->L.max_tick_decides,
           (long long)h->L.max_pass_span);
}

/* S11 = R13 s08 under each step policy: the phone sets the clock back 1 h while a badge is queued
 * behind a LEAP. Then (CONFIRM) the phone syncs again 15 min later with the same wrong clock. */
static void s11(void) {
    for (int st = 0; st < 3; st++) {
        H h;
        h_init(&h, r14pol(st, 0), desk());
        h_begin("s11_step_back_1h", STEPN[st]);
        h_rx(&h, "sig_rare", 2, WALL0);
        h_run(&h, 300000);
        h_rx(&h, "sig_common", 1, WALL0);
        h_run(&h, 600000);
        h_sync(&h, WALL0 + h.t - H_);          /* the step */
        h_run(&h, 15 * MIN_);
        h_sync(&h, WALL0 + h.t - H_);          /* the next routine sync agrees with it */
        h_rx(&h, "sig_after", 0, WALL0 + h.t); /* a new Memory question, stamped by the server (true time) */
        h_run(&h, 2 * H_);
        h_end(&h);
    }
}

/* S12: the fast-clock habit. A cohort ping (15 min TTL) and a memory question due in 20 min are
 * queued behind a running dishwasher; 6 min later the operator sets the phone 10 min fast (a step FORWARD that is an error). */
static void s12(void) {
    for (int st = 0; st < 3; st++) {
        H h;
        h_init(&h, r14pol(st, 0), desk());
        h_begin("s12_fast_clock_forward_10min", STEPN[st]);
        cubiq_env e = desk();
        e.machine_vibration = 1; /* the dishwasher is running (G9): the ping waits in the queue (DEFERRED) */
        cubiq_loop_set_env(&h.L, &e);
        h_rx(&h, "sig_ping", 4, WALL0);
        h_rx(&h, "sig_memory", 0, WALL0 + 20 * MIN_);
        h_run(&h, 6 * MIN_);
        e.machine_vibration = 0;
        h_sync(&h, WALL0 + h.t + 10 * MIN_);   /* +10 min, and the dishwasher stops at the same moment */
        cubiq_loop_set_env(&h.L, &e);
        h_run(&h, 45 * MIN_);
        h_end(&h);
    }
}

/* S13: the bounded pass. R13's burst (s01) and overflow (s03) under pass_k = 0 (atomic), 1, 2, 4. */
static void s13(void) {
    static const int KS[4] = {0, 1, 2, 4};
    for (int ki = 0; ki < 4; ki++) {
        char pn[16];
        snprintf(pn, sizeof pn, "k%d", KS[ki]);
        H h;
        h_init(&h, r14pol(STEP_NAIVE, KS[ki]), desk());
        h_begin("s13a_burst", pn);
        h_rx(&h, "sig_A_common", 1, WALL0);
        h_run(&h, 30000);
        h_rx(&h, "sig_B_common", 1, WALL0);
        h_run(&h, 60000);
        h_rx(&h, "sig_C_rare", 2, WALL0);
        h_run(&h, 60 * S_);
        h_end(&h);

        cubiq_env e = desk();
        e.machine_vibration = 1;
        h_init(&h, r14pol(STEP_NAIVE, KS[ki]), e);
        h_begin("s13b_overflow", pn);
        for (int i = 0; i < 16; i++) {
            char id[24];
            snprintf(id, sizeof id, "sig_ping%02d", i);
            h_run(&h, (int64_t)i * 10 * S_);
            h_rx(&h, id, 4, WALL0 + h.t);
        }
        h_run(&h, 170 * S_);
        h_rx(&h, "sig_rare", 2, WALL0 + h.t);
        h_run(&h, 4 * MIN_);
        e.machine_vibration = 0;
        cubiq_loop_set_env(&h.L, &e);
        h_run(&h, 6 * MIN_);
        h_end(&h);
    }
}

/* ------------------------------------------------------------------------- rng */

static uint64_t rs;
static uint32_t rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (uint32_t)(rs >> 11); }
static int rn(int n) { return (int)(rnd() % (uint32_t)n); }

/* ------------------------------------------------------------------------- clock-truth experiment */
/*
 * The server stamps not_before on TRUE time T = WALL0 + mono. The cube's clock comes from the phone,
 * which reads T + err(t). Four error profiles (E1-E4) and a fifth source (SRV: the app syncs the cube
 * with server time, so err is only the round-trip jitter). The phone syncs the cube every 15 min.
 * The same signal stream with err = 0 is the reference. We count, in TRUE time:
 *   early   performed before its not_before by more than 1 s
 *   late    performed after its expiry
 *   lost    the reference performed it, this run did not (expired or never decided in the window)
 *   shift   |perform time - reference perform time| > 5 s, and the largest such shift
 */
#define TR_N 120
#define TR_SYNC (15 * MIN_)
#define TR_END (6 * H_)
typedef struct { int64_t send, nb; int cls; } tr_sig;
static tr_sig TRS[TR_N];
static int tr_n;

static int64_t err_at(int prof, int64_t t, int64_t jit) {
    switch (prof) {
    case 1: return t < 2 * H_ ? 10 * MIN_ : 0;                  /* E1 correction back: was 10 min fast */
    case 2: return t >= 2 * H_ && t < 4 * H_ ? -H_ : 0;          /* E2 error back: 1 h behind for 2 h */
    case 3: return t >= 2 * H_ && t < 4 * H_ ? 10 * MIN_ : 0;    /* E3 error forward: the fast-clock habit */
    case 4: return t < 2 * H_ ? -10 * MIN_ : 0;                  /* E4 correction forward: was 10 min slow */
    case 5: return jit;                                           /* SRV: server time, ±300 ms */
    default: return 0;
    }
}

static void tr_stream(uint64_t seed) {
    rs = seed * 0x9E3779B97F4A7C15ULL + 7;
    tr_n = 0;
    int64_t t = 0;
    while (tr_n < TR_N) {
        t += (int64_t)(1 + rn(360)) * S_; /* mean 3 min apart */
        if (t > TR_END - 30 * MIN_) break;
        tr_sig *s = &TRS[tr_n++];
        s->cls = rn(5);
        s->send = t;
        s->nb = WALL0 + t - (WALL0 + t) % S_;
        if (rn(4) == 0) s->nb += (int64_t)(60 + rn(1740)) * S_; /* scheduled ahead, 1-30 min */
    }
}

/* returns, per signal, the TRUE time it performed, or -1 */
static void tr_run(int prof, int step, uint64_t seed, int64_t *perf_T) {
    static cubiq_loop L;
    cubiq_env e = desk();
    cubiq_loop_init(&L, CUBIQ_V05, r14pol(step, 4), &e);
    cubiq_inputs in;
    memset(&in, 0, sizeof in);
    in.imu_still = 1;
    in.sleeve_ok = 1;
    in.free_ahead_mm = 1000;
    for (int i = 0; i < tr_n; i++) perf_T[i] = -1;
    rs = seed * 31 + 1;
    int64_t t = 0, next_sync = 0;
    int si = 0;
    for (int guard = 0; guard < 4000000 && t <= TR_END; guard++) {
        int64_t nx = TR_END + 1;
        if (next_sync < nx) nx = next_sync;
        if (si < tr_n && TRS[si].send < nx) nx = TRS[si].send;
        if (L.fsm.end >= 0 && L.fsm.end < nx) nx = L.fsm.end;
        if (L.wake >= 0 && L.wake < nx) nx = L.wake;
        if (cubiq_loop_pass_open(&L) && t + 1000 < nx) nx = t + 1000;
        if (nx <= t) nx = t + 1000;
        t = nx;
        if (t >= next_sync) {
            int64_t jit = (int64_t)rn(600001) - 300000;
            cubiq_loop_set_clock(&L, WALL0 + t + err_at(prof, t, jit), t);
            next_sync += TR_SYNC;
        }
        while (si < tr_n && TRS[si].send <= t) {
            char b[CUBIQ_WIRE_MAX], id[16];
            snprintf(id, sizeof id, "t%d", si);
            int n = mk(b, sizeof b, id, TRS[si].cls, 2, TRS[si].nb, TTL[TRS[si].cls]);
            cubiq_loop_rx(&L, b, (size_t)n, t);
            si++;
        }
        cubiq_loop_tick(&L, &in, t);
        cubiq_out o;
        while (cubiq_loop_pop(&L, &o))
            if (o.kind == OUT_PERFORMED) perf_T[atoi(o.id + 1)] = WALL0 + o.mono;
    }
}

static void truth(uint64_t seed, int runs) {
    static const char *PN[6] = {"none", "E1_correction_back", "E2_error_back", "E3_error_forward",
                                "E4_correction_forward", "SRV_server_time"};
    static int64_t ref[TR_N], got[TR_N];
    for (int prof = 1; prof <= 5; prof++)
        for (int st = 0; st < 3; st++) {
            if (prof == 5 && st) continue; /* with server time there are no steps to treat */
            long early = 0, late = 0, lost = 0, shifted = 0, perf = 0, refperf = 0, gained = 0;
            int64_t worst_late = 0, worst_early = 0;
            for (int r = 0; r < runs; r++) {
                tr_stream(seed + (uint64_t)r);
                tr_run(0, STEP_NAIVE, seed + (uint64_t)r, ref);
                tr_run(prof, st, seed + (uint64_t)r, got);
                for (int i = 0; i < tr_n; i++) {
                    int64_t exp = TRS[i].nb + (int64_t)TTL[TRS[i].cls] * S_;
                    refperf += ref[i] >= 0;
                    if (got[i] < 0) { lost += ref[i] >= 0; continue; }
                    perf++;
                    gained += ref[i] < 0;
                    if (got[i] < TRS[i].nb - S_) early++;
                    if (got[i] > exp) late++;
                    if (ref[i] >= 0) {
                        int64_t d = got[i] - ref[i];
                        if (d > 5 * S_ || d < -5 * S_) shifted++;
                        if (d > worst_late) worst_late = d;
                        if (d < worst_early) worst_early = d;
                    }
                }
            }
            printf("{\"profile\":\"%s\",\"step\":\"%s\",\"runs\":%d,\"ref_performed\":%ld,\"performed\":%ld,"
                   "\"early\":%ld,\"late\":%ld,\"lost\":%ld,\"gained\":%ld,\"shifted\":%ld,"
                   "\"worst_late_s\":%lld,\"worst_early_s\":%lld}\n", PN[prof], prof == 5 ? "naive" : STEPN[st], runs,
                   refperf, perf, early, late, lost, gained, shifted, (long long)(worst_late / S_),
                   (long long)(-worst_early / S_));
        }
}

/* ------------------------------------------------------------------------- fuzz */
/* R13's fuzz, with: a random step policy and pass_k; ticks every 1 ms while a pass is open (events still
 * land on those ticks, so a pass is interrupted for real); clock steps of up to ±2 h;
 *   L2' a performance's `now` lies within [not_before, expiry]  (now = the slot's clock under SHIFT)
 *   L9  now >= the cube's clock, and now <= the latest clock any sync has given since the last loss
 *   L10 no tick carries more than pass_k decisions (pass_k > 0) */
#define FZ_IDS 400
typedef struct { char id[24]; int64_t nb, exp; int performed, terminal, dups, damaged, len; char wire[CUBIQ_WIRE_MAX]; } fz_sig;
static long fz_twice;
static int fz_force_step = -1, fz_force_k = -1;

static int fuzz_run(uint64_t seed, long *n_sig, long *n_perf, long *n_dec, long *n_steps, long *n_shifted, char *why, size_t wcap) {
    static fz_sig S[FZ_IDS];
    static const int KS[4] = {0, 1, 2, 4};
    memset(S, 0, sizeof S);
    int ns = 0;
    rs = seed * 2654435761u + 3;
    cubiq_policy p = {(cubiq_order)rn(3), (cubiq_pace)rn(2), (cubiq_class_rule)rn(2), (uint8_t)rn(2), 1, (uint8_t)rn(2),
                      (uint8_t)rn(3), (uint8_t)KS[rn(4)]};
    if (fz_force_step >= 0) { p.step = (uint8_t)fz_force_step; p.class_rule = CLASS_COALESCE; }
    if (fz_force_k >= 0) p.pass_k = (uint8_t)fz_force_k;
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
    int64_t hi_wall = INT64_MIN, hi_mono = 0; /* the latest clock ever given, as (wall, mono) */
    int nl = 0, open = 0;
    if (rn(4)) { cubiq_loop_set_clock(&L, WALL0, 0); synced = 1; hi_wall = WALL0; hi_mono = 0; }
    for (int step = 0; step < 3000; step++) {
        int64_t dt = rn(4) ? rn(2000) * 1000LL : rn(1800) * S_;
        if (cubiq_loop_pass_open(&L)) dt = 1000; /* driver contract: keep ticking while a pass is open */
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
                /* re-admitted (its id aged out of the dedupe table): the copy is pending again */
                if (cubiq_loop_rx(&L, o->wire, (size_t)o->len, t) == 0) o->terminal = 0;
            } else {
                snprintf(s->id, sizeof s->id, "sig_%d", ns);
                int n = mk(b, sizeof b, s->id, cls, rn(4), nb, TTL[cls]);
                if (rn(30) == 0) {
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
            cubiq_loop_clock_lost(&L); synced = 0; hi_wall = INT64_MIN;
        } else if (ev < 50) {
            /* drift, small steps, or large steps either way; a re-sync repeats the last offset half the time */
            int k = rn(8);
            if (k < 4) wall_off += (int64_t)rn(4001) * 1000 - 2000000;
            else if (k < 6) wall_off = WALL0 + (int64_t)rn(14401) * S_ - 2 * H_;
            cubiq_loop_set_clock(&L, wall_off + t, t); synced = 1;
            (*n_steps)++;
            int64_t hi_now = hi_wall == INT64_MIN ? INT64_MIN : hi_wall + (t - hi_mono);
            if (hi_now == INT64_MIN || wall_off + t > hi_now) { hi_wall = wall_off + t; hi_mono = t; }
        } else if (ev < 52) {
            in.fall = 1; fall_ticks = 3;
        } else if (ev < 55) {
            cubiq_loop_self_test(&L);
        } else if (ev < 58) {
            in.qi_lost = (uint8_t)rn(2); in.lifted = (uint8_t)(rn(6) == 0);
        }
        cubiq_loop_tick(&L, &in, t);
        if (fall_ticks && --fall_ticks == 0) in.fall = 0;
        if (p.pass_k && L.tick_decides > p.pass_k) { snprintf(why, wcap, "L10 %u decides in one tick, k=%d", L.tick_decides, p.pass_k); return 0; }
        cubiq_out o;
        while (cubiq_loop_pop(&L, &o)) {
            fz_sig *s = NULL;
            for (int i = 0; i < ns; i++) if (strcmp(S[i].id, o.id) == 0) s = &S[i];
            int64_t wall = cubiq_loop_wall(&L, o.mono);
            int term = o.kind == OUT_PERFORMED || o.kind == OUT_EXPIRED || o.kind == OUT_REJECTED ||
                       o.kind == OUT_EVICTED || o.kind == OUT_COALESCED;
            if (o.kind == OUT_CLOCK && o.reason && strcmp(o.reason, "step_shifted") == 0) (*n_shifted)++;
            if (o.kind == OUT_PERFORMED) {
                (*n_perf)++;
                if (wall == INT64_MIN) { snprintf(why, wcap, "L1 performed unsynced %s", o.id); return 0; }
                if (s && !s->damaged && (o.now_us < s->nb || o.now_us > s->exp)) { snprintf(why, wcap, "L2 now outside [nb,exp] %s", o.id); return 0; }
                if (o.now_us < wall) { snprintf(why, wcap, "L9 now behind the cube clock %s", o.id); return 0; }
                if (hi_wall != INT64_MIN && o.now_us > hi_wall + (o.mono - hi_mono)) {
                    snprintf(why, wcap, "L9 now %lld s past any clock given %s", (long long)((o.now_us - hi_wall - (o.mono - hi_mono)) / S_), o.id);
                    return 0;
                }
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
                if (s->terminal && !s->dups) { snprintf(why, wcap, "L3 two outcomes without a re-send %s", o.id); return 0; }
                if (o.kind == OUT_PERFORMED && s->performed) { fz_twice++; snprintf(why, wcap, "L3 performed twice %s", o.id); return 0; }
                s->terminal = 1;
                s->performed += o.kind == OUT_PERFORMED;
            }
            if (o.kind == OUT_FAULT) { snprintf(why, wcap, "L7 fault %s %s", o.id, o.reason ? o.reason : ""); return 0; }
        }
        if (L.fsm.illegal || L.fsm.fwd_after_fall) { snprintf(why, wcap, "L4 fsm"); return 0; }
        if (L.out_dropped) { snprintf(why, wcap, "outbox overflow"); return 0; }
    }
    int pending = 0;
    for (int i = 0; i < ns; i++) pending += !S[i].terminal;
    if (cubiq_loop_queued(&L) > pending) {
        int extra = 0;
        for (int i = 0; i < CUBIQ_Q_N; i++)
            if (L.q[i].used)
                for (int j = 0; j < ns; j++)
                    if (strcmp(S[j].id, L.q[i].id) == 0 && S[j].terminal && !extra) {
                        extra = 1;
                        snprintf(why, wcap, "L6 queue %d > pending %d: %.23s queued but terminal (dups %d, performed %d) step=%d k=%d",
                                 cubiq_loop_queued(&L), pending, S[j].id, S[j].dups, S[j].performed, p.step, p.pass_k);
                    }
        if (!extra) snprintf(why, wcap, "L6 queue %d > pending %d step=%d k=%d", cubiq_loop_queued(&L), pending, p.step, p.pass_k);
        return 0;
    }
    *n_sig += ns;
    *n_dec += L.decides;
    return 1;
}

/* ------------------------------------------------------------------------- bench */
/* 16 deferred signals; a forced pass every 100 ms for 10 s; record the worst tick and longest pass. */
static void bench(int k) {
    static cubiq_loop L;
    cubiq_env e = desk();
    e.machine_vibration = 1;
    cubiq_loop_init(&L, CUBIQ_V05, r14pol(STEP_NAIVE, k), &e);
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
    L.max_tick_decides = 0;
    L.max_pass_span = 0;
    for (int64_t t = 1000; t <= 10 * S_; t += 1000) {
        if (t % 100000 == 0) L.dirty = 1;
        cubiq_loop_tick(&L, &in, t);
        cubiq_out o;
        while (cubiq_loop_pop(&L, &o)) {}
    }
    printf("{\"k\":%d,\"max_tick_decides\":%u,\"max_pass_span_us\":%lld,\"passes\":%u,\"bytes_loop\":%zu}\n", k,
           L.max_tick_decides, (long long)L.max_pass_span, L.passes, sizeof(cubiq_loop));
}

/* ------------------------------------------------------------------------- main */

int main(int argc, char **argv) {
    if (argc >= 2 && strcmp(argv[1], "scen") == 0) { s11(); s12(); s13(); return 0; }
    if (argc >= 4 && strcmp(argv[1], "truth") == 0) { truth(strtoull(argv[2], 0, 10), atoi(argv[3])); return 0; }
    if (argc >= 4 && strcmp(argv[1], "fuzz") == 0) {
        uint64_t seed = strtoull(argv[2], 0, 10);
        long n = atol(argv[3]), sig = 0, perf = 0, dec = 0, bad = 0, steps = 0, shifted = 0;
        if (argc >= 5) fz_force_step = atoi(argv[4]);
        if (argc >= 6) fz_force_k = atoi(argv[5]);
        for (long i = 0; i < n; i++) {
            char why[256] = "";
            if (!fuzz_run(seed + (uint64_t)i, &sig, &perf, &dec, &steps, &shifted, why, sizeof why)) {
                if (bad < 5) fprintf(stderr, "run %ld: %s\n", i, why);
                bad++;
            }
        }
        printf("{\"runs\":%ld,\"failed\":%ld,\"twice\":%ld,\"signals\":%ld,\"performed\":%ld,\"decides\":%ld,"
               "\"syncs\":%ld,\"shifted_steps\":%ld}\n", n, bad, fz_twice, sig, perf, dec, steps, shifted);
        return bad != 0;
    }
    if (argc >= 2 && strcmp(argv[1], "bench") == 0) {
        static const int KS[5] = {0, 1, 2, 4, 8};
        for (int i = 0; i < 5; i++) bench(KS[i]);
        return 0;
    }
    fprintf(stderr, "usage: r14 scen | truth SEED N | fuzz SEED N [step] [k] | bench\n");
    return 2;
}
