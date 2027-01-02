/* CUBIQ(tm) — main loop, firmware reference. Spec in cubiq_loop.h, R13 §02-§04, R14 §02-§04, R17 §02-§04. */
#include "cubiq_loop.h"

#include <string.h>

static const char *const CLASS_NAME[CUBIQ_N_CLASS] = {"memory_ready", "badge_common", "badge_rare",
                                                      "assembly_phase", "cohort_ping"};
static const char *const OUT_NAME[OUT_N_KINDS] = {"performed", "rejected", "expired", "held", "deferred",
                                                  "safe_hold", "fault", "evicted", "duplicate",
                                                  "coalesced", "unsynced", "done", "clock"};

const char *cubiq_out_name(cubiq_out_kind k) { return (k >= 0 && k < OUT_N_KINDS) ? OUT_NAME[k] : "?"; }

cubiq_policy cubiq_policy_default(void) {
    cubiq_policy p = {ORDER_RANK, PACE_WAIT, CLASS_COALESCE, 1, 1, 1, STEP_NAIVE, 0};
    return p;
}

/* ------------------------------------------------------------------------- time */

static void civil_from_days(int64_t z, int *y, int *m, int *d) { /* H. Hinnant */
    z += 719468;
    const int64_t era = (z >= 0 ? z : z - 146096) / 146097;
    const int64_t doe = z - era * 146097;
    const int64_t yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    const int64_t doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    const int64_t mp = (5 * doy + 2) / 153;
    *d = (int)(doy - (153 * mp + 2) / 5 + 1);
    *m = (int)(mp < 10 ? mp + 3 : mp - 9);
    *y = (int)(yoe + era * 400 + (*m <= 2));
}

static void put(char *o, int v, int n) {
    for (int i = n - 1; i >= 0; i--) { o[i] = (char)('0' + v % 10); v /= 10; }
}

int cubiq_format_ts(int64_t us, char out[28]) {
    /* 0001-01-01T00:00:00Z .. 9999-12-31T23:59:59.999999Z */
    if (us < -62135596800LL * 1000000 || us > 253402300799LL * 1000000 + 999999) return 0;
    int64_t s = us >= 0 ? us / 1000000 : -((-us + 999999) / 1000000);
    int frac = (int)(us - s * 1000000);
    int64_t days = s >= 0 ? s / 86400 : -((-s + 86399) / 86400);
    int sod = (int)(s - days * 86400);
    int y, m, d;
    civil_from_days(days, &y, &m, &d);
    put(out, y, 4); out[4] = '-'; put(out + 5, m, 2); out[7] = '-'; put(out + 8, d, 2); out[10] = 'T';
    put(out + 11, sod / 3600, 2); out[13] = ':'; put(out + 14, sod / 60 % 60, 2); out[16] = ':';
    put(out + 17, sod % 60, 2); out[19] = '.'; put(out + 20, frac, 6); out[26] = 'Z'; out[27] = 0;
    return 1;
}

int64_t cubiq_loop_wall(const cubiq_loop *L, int64_t mono) {
    return L->clock_ok ? L->wall_at_sync + (mono - L->mono_at_sync) : INT64_MIN;
}

/* ------------------------------------------------------------------------- outbox */

static void emit(cubiq_loop *L, cubiq_out_kind k, const char *id, cubiq_gesture g, const char *why) {
    if (L->out_n == CUBIQ_OUT_N) { /* oldest report is dropped and counted; the cube never blocks on BLE */
        L->out_head = (L->out_head + 1) % CUBIQ_OUT_N;
        L->out_n--;
        L->out_dropped++;
    }
    cubiq_out *o = &L->out[(L->out_head + L->out_n) % CUBIQ_OUT_N];
    L->out_n++;
    o->kind = (uint8_t)k;
    o->gesture = (uint8_t)g;
    o->reason = why;
    o->mono = L->mono;
    o->now_us = 0;
    o->turn_req_mdeg = o->turn_mdeg = o->td_rate_mdps = 0;
    o->turn_reason = YAW_R_NONE;
    size_t n = id ? strlen(id) : 0;
    if (n > CUBIQ_ID_MAX) n = CUBIQ_ID_MAX;
    if (n) memcpy(o->id, id, n);
    o->id[n] = 0;
}

int cubiq_loop_pop(cubiq_loop *L, cubiq_out *o) {
    if (!L->out_n) return 0;
    *o = L->out[L->out_head];
    L->out_head = (L->out_head + 1) % CUBIQ_OUT_N;
    L->out_n--;
    return 1;
}

/* ------------------------------------------------------------------------- state -> decide() */

static int pad_credit(const cubiq_loop *L) {
    const cubiq_env *e = &L->env;
    if (L->ver == CUBIQ_V06_DRAFT) return e->pad_model_ok && e->pad_home_spot && e->pad_edge_seen;
    return e->pad_model_ok && e->pad_home_spot;
}

static size_t cat(char *b, size_t at, size_t cap, const char *s) {
    size_t n = strlen(s);
    if (at + n >= cap) return cap; /* overflow marker: the caller treats at == cap as a fault */
    memcpy(b + at, s, n);
    b[at + n] = 0;
    return at + n;
}

static size_t cat_int(char *b, size_t at, size_t cap, int64_t v) {
    char t[24];
    int i = 23, neg = v < 0;
    uint64_t u = neg ? (uint64_t)(-(v + 1)) + 1 : (uint64_t)v;
    t[i] = 0;
    do { t[--i] = (char)('0' + u % 10); u /= 10; } while (u);
    if (neg) t[--i] = '-';
    return cat(b, at, cap, t + i);
}

#define TF(x) ((x) ? "true" : "false")

/* Build "[<wire>,<state>]" and decide. The wire bytes are the phone's, verbatim: the loop never
 * re-encodes a signal, so decide() sees exactly what the platform sent (R09 F64, R11 F84). */
static cubiq_decision decide_wire(cubiq_loop *L, const char *wire, size_t len, int64_t wall, int cadence_ok) {
    char ts[28];
    size_t cap = sizeof L->buf, at = 0;
    cubiq_decision fault = {EV_FAULT, G_NONE, "loop_state"};
    L->decides++;
    if (wall == INT64_MIN || !cubiq_format_ts(wall, ts)) {
        fault.reason = "state_now"; /* R11 F86: no readable clock, no decision */
        return fault;
    }
    if (len + 2 >= cap) return fault;
    L->buf[at++] = '[';
    memcpy(L->buf + at, wire, len);
    at += len;
    L->buf[at] = 0;
    const cubiq_env *e = &L->env;
    at = cat(L->buf, at, cap, ",{\"now\":\"");
    at = cat(L->buf, at, cap, ts);
    at = cat(L->buf, at, cap, "\",\"device\":\"");
    at = cat(L->buf, at, cap, e->v1 ? "v1" : "v0");
    at = cat(L->buf, at, cap, "\",\"pad\":{\"model_ok\":");
    at = cat(L->buf, at, cap, TF(e->pad_model_ok));
    at = cat(L->buf, at, cap, ",\"home_spot\":");
    at = cat(L->buf, at, cap, TF(e->pad_home_spot));
    at = cat(L->buf, at, cap, ",\"edge_seen\":");
    at = cat(L->buf, at, cap, TF(e->pad_edge_seen));
    at = cat(L->buf, at, cap, "},\"surface\":\"");
    at = cat(L->buf, at, cap, e->surface_damped ? "damped" : "resonant");
    at = cat(L->buf, at, cap, "\",\"tof_window_dirty\":");
    at = cat(L->buf, at, cap, TF(e->tof_dirty));
    at = cat(L->buf, at, cap, ",\"unplaced\":");
    at = cat(L->buf, at, cap, TF(e->unplaced));
    at = cat(L->buf, at, cap, ",\"quiet_hours\":");
    at = cat(L->buf, at, cap, TF(e->quiet_hours));
    at = cat(L->buf, at, cap, ",\"hush\":");
    at = cat(L->buf, at, cap, TF(e->hush));
    at = cat(L->buf, at, cap, ",\"machine_vibration\":");
    at = cat(L->buf, at, cap, TF(e->machine_vibration || (L->shake_on && cubiq_shake_level(&L->shake, L->mono) == 2))); /* R40 */
    at = cat(L->buf, at, cap, ",\"fall_recent\":");
    at = cat(L->buf, at, cap, TF(L->fsm.fall_latch));
    at = cat(L->buf, at, cap, ",\"call_live_opt_in\":");
    at = cat(L->buf, at, cap, TF(e->call_live_opt_in));
    at = cat(L->buf, at, cap, ",\"cadence_ok\":");
    at = cat(L->buf, at, cap, TF(cadence_ok));
    at = cat(L->buf, at, cap, ",\"free_ahead_mm\":");
    at = cat_int(L->buf, at, cap, e->free_ahead_mm);
    at = cat(L->buf, at, cap, ",\"level_deg\":");
    {
        int32_t c = e->level_cdeg < 0 ? 0 : e->level_cdeg;
        at = cat_int(L->buf, at, cap, c / 100);
        char fr[4] = {'.', (char)('0' + c % 100 / 10), (char)('0' + c % 10), 0};
        at = cat(L->buf, at, cap, fr);
    }
    at = cat(L->buf, at, cap, "}]");
    if (at >= cap) return fault;

    cj_arena a = {L->nodes, (int32_t)(sizeof L->nodes / sizeof L->nodes[0]), 0, L->pool, (int32_t)sizeof L->pool, 0, 0};
    int32_t root = cj_parse(&a, L->buf, at);
    if (root < 0) return fault; /* the wire part parsed at admission, so this is arena exhaustion */
    int32_t sig = cj_at(&a, root)->child;
    int32_t st = cj_at(&a, sig)->next;
    return cubiq_decide(L->ver, &a, sig, st);
}

/* ------------------------------------------------------------------------- queue */

static int class_of(const cj_arena *a, int32_t idx) {
    for (int k = 0; k < CUBIQ_N_CLASS; k++)
        if (cj_str_eq(a, idx, CLASS_NAME[k])) return k;
    return CUBIQ_N_CLASS;
}

static int gesture_rank(const cj_arena *a, int32_t idx) {
    for (int g = G_NONE; g <= G_JUMP; g++)
        if (cj_str_eq(a, idx, cubiq_gesture_name((cubiq_gesture)g))) return g;
    return 0;
}

static int seen_has(const cubiq_loop *L, const char *id) {
    for (int i = 0; i < CUBIQ_SEEN_N; i++)
        if (L->seen[i][0] && strcmp(L->seen[i], id) == 0) return 1;
    return 0;
}

static void seen_add(cubiq_loop *L, const char *id, int64_t exp) {
    int v = 0;
    for (int i = 0; i < CUBIQ_SEEN_N; i++) {
        if (!L->seen[i][0]) { v = i; break; }
        if (L->seen_exp[i] < L->seen_exp[v]) v = i;
    }
    int64_t wall = cubiq_loop_wall(L, L->mono);
    if (L->seen[v][0] && (wall == INT64_MIN || L->seen_exp[v] >= wall)) L->seen_displaced++;
    memcpy(L->seen[v], id, strlen(id) + 1);
    L->seen_exp[v] = exp;
}

/* Retire a slot with a terminal outcome. Its id is remembered so a BLE re-send cannot perform it twice. */
static void retire(cubiq_loop *L, cubiq_slot *s, cubiq_out_kind k, cubiq_gesture g, const char *why) {
    emit(L, k, s->id, g, why);
    seen_add(L, s->id, s->exp_us);
    s->used = 0;
}

/* a is a better keeper than b (higher = keep). Used for ordering and, inverted, for eviction. */
static int better(const cubiq_loop *L, const cubiq_slot *a, const cubiq_slot *b) {
    if (L->pol.order == ORDER_FIFO) return a->priority != b->priority ? a->priority > b->priority : a->seq < b->seq;
    if (a->priority != b->priority) return a->priority > b->priority;
    if (L->pol.order == ORDER_RANK && a->worth != b->worth) return a->worth > b->worth;
    if (a->intent != b->intent) return a->intent > b->intent;
    if (a->nb_us != b->nb_us) return a->nb_us < b->nb_us;
    return a->seq < b->seq;
}

/* eviction: the slot most worth dropping. FIFO = tail drop (the newcomer). RANK (F109): an expired slot,
 * then the lowest priority, then the lowest intent, then the one that expires first. */
static int evict_worse(const cubiq_slot *a, const cubiq_slot *b, int64_t wall) {
    int ae = wall != INT64_MIN && wall > a->exp_us, be = wall != INT64_MIN && wall > b->exp_us;
    if (ae != be) return ae;
    if (a->priority != b->priority) return a->priority < b->priority;
    if (a->worth != b->worth) return a->worth < b->worth;
    if (a->exp_us != b->exp_us) return a->exp_us < b->exp_us;
    return a->seq < b->seq;
}

int cubiq_loop_queued(const cubiq_loop *L) {
    int n = 0;
    for (int i = 0; i < CUBIQ_Q_N; i++) n += L->q[i].used;
    return n;
}

int cubiq_loop_rx(cubiq_loop *L, const char *wire, size_t len, int64_t mono) {
    if (mono > L->mono) L->mono = mono;
    if (len >= CUBIQ_WIRE_MAX) { emit(L, OUT_REJECTED, "", G_NONE, "loop_too_long"); return 1; }

    cj_arena a = {L->nodes, (int32_t)(sizeof L->nodes / sizeof L->nodes[0]), 0, L->pool, (int32_t)sizeof L->pool, 0, 0};
    int32_t sig = cj_parse(&a, wire, len);
    if (sig < 0) { emit(L, OUT_REJECTED, "", G_NONE, "decode_error"); return 1; }

    /* Validation is decide()'s, not the loop's: decide against an empty state. A valid signal reaches the
     * clock check and faults with state_now; an invalid one is rejected with the contract's own reason. */
    {
        /* decide needs sig and state in one arena: re-parse "[wire,{}]" */
        if (len + 6 >= sizeof L->buf) { emit(L, OUT_REJECTED, "", G_NONE, "loop_too_long"); return 1; }
        L->buf[0] = '[';
        memcpy(L->buf + 1, wire, len);
        memcpy(L->buf + 1 + len, ",{}]", 4);
        int32_t root = cj_parse(&a, L->buf, len + 5);
        if (root < 0) { emit(L, OUT_REJECTED, "", G_NONE, "decode_error"); return 1; }
        sig = cj_at(&a, root)->child;
        cubiq_decision d = cubiq_decide(L->ver, &a, sig, cj_at(&a, sig)->next);
        L->decides++;
        if (d.event == EV_REJECTED) {
            int32_t idf = cj_get(&a, sig, "id");
            char id[CUBIQ_ID_MAX + 1] = {0};
            if (idf >= 0 && cj_at(&a, idf)->type == CJ_STR) {
                int32_t n = cj_at(&a, idf)->u.s.len;
                if (n > CUBIQ_ID_MAX) n = CUBIQ_ID_MAX;
                memcpy(id, a.pool + cj_at(&a, idf)->u.s.off, (size_t)n);
            }
            emit(L, OUT_REJECTED, id, G_NONE, d.reason);
            return 1;
        }
    }

    cubiq_slot n;
    memset(&n, 0, sizeof n);
    const cj_node *idn = cj_at(&a, cj_get(&a, sig, "id"));
    if (idn->u.s.len < 1 || idn->u.s.len > CUBIQ_ID_MAX || memchr(a.pool + idn->u.s.off, 0, (size_t)idn->u.s.len)) {
        emit(L, OUT_REJECTED, "", G_NONE, "loop_bad_id"); /* storage rule: ULIDs are 30 bytes */
        return 1;
    }
    memcpy(n.id, a.pool + idn->u.s.off, (size_t)idn->u.s.len);
    n.id[idn->u.s.len] = 0;

    if (L->pol.dedupe) { /* F108: a BLE re-send after a reconnect is the same signal, not a second one */
        int dup = seen_has(L, n.id) || (L->has_active && strcmp(L->active.id, n.id) == 0);
        for (int i = 0; i < CUBIQ_Q_N && !dup; i++) dup = L->q[i].used && strcmp(L->q[i].id, n.id) == 0;
        if (dup) { emit(L, OUT_DUPLICATE, n.id, G_NONE, NULL); return 1; }
    }

    int32_t nbf = cj_get(&a, sig, "not_before");
    cubiq_parse_ts(a.pool + cj_at(&a, nbf)->u.s.off, cj_at(&a, nbf)->u.s.len, &n.nb_us);
    n.exp_us = n.nb_us + cj_at(&a, cj_get(&a, sig, "ttl_s"))->u.i * 1000000;
    n.priority = (int8_t)cj_at(&a, cj_get(&a, sig, "priority"))->u.i;
    n.intent = (int8_t)gesture_rank(&a, cj_get(&a, sig, "intent"));
    n.cls = (uint8_t)class_of(&a, cj_get(&a, sig, "class"));
    n.worth = (int8_t)cubiq_class_default(&a, cj_get(&a, sig, "class"));
    n.len = (uint16_t)len;
    memcpy(n.wire, wire, len);
    n.used = 1;
    n.last_kind = 255;
    n.seq = ++L->seq;

    int64_t wall = cubiq_loop_wall(L, L->mono);
    if (L->pol.hold_limit && wall != INT64_MIN && n.nb_us > wall + CUBIQ_HOLD_MAX_US) {
        emit(L, OUT_REJECTED, n.id, G_NONE, "loop_hold_too_far"); /* F107 */
        return 1;
    }

    int free_i = -1;
    for (int i = 0; i < CUBIQ_Q_N && free_i < 0; i++)
        if (!L->q[i].used) free_i = i;
    if (free_i < 0) {
        if (L->pol.order == ORDER_FIFO) { emit(L, OUT_EVICTED, n.id, G_NONE, "queue_full"); return 1; }
        int v = -1;
        for (int i = 0; i < CUBIQ_Q_N; i++)
            if (v < 0 || evict_worse(&L->q[i], &L->q[v], wall)) v = i;
        if (!evict_worse(&L->q[v], &n, wall)) { emit(L, OUT_EVICTED, n.id, G_NONE, "queue_full"); return 1; }
        retire(L, &L->q[v], OUT_EVICTED, G_NONE, "queue_full");
        free_i = v;
    }
    n.rx_mono = L->mono;
    L->q[free_i] = n;
    L->dirty = 1;
    return 0;
}

/* ------------------------------------------------------------------------- cadence (R04 G4b) */

static int gap_ok(const cubiq_loop *L) {
    return L->last_ballistic < 0 || L->mono - L->last_ballistic >= CUBIQ_GAP_BALLISTIC_US;
}

static int leap_ok(const cubiq_loop *L) {
    if (L->leap_n < CUBIQ_LEAP_PER_H) return 1;
    return L->mono - L->leap_t[L->leap_head] >= 3600LL * 1000000; /* oldest of the last 12 */
}

static int class_hit(const cubiq_loop *L, const cubiq_slot *s, int64_t wall) {
    if (s->cls >= CUBIQ_N_CLASS || L->class_last_wall[s->cls] == INT64_MIN) return 0;
    return wall < L->class_last_wall[s->cls] + (s->exp_us - s->nb_us);
}

static void wake_at(cubiq_loop *L, int64_t t) {
    if (t <= L->mono) t = L->mono + 1;
    if (L->wake < 0 || t < L->wake) L->wake = t;
}

/* ------------------------------------------------------------------------- R17: the wheel */

int32_t cubiq_wrap_mdeg(int64_t m) {
    m %= 360000;
    if (m < 0) m += 360000;
    if (m > 180000) m -= 360000;
    return (int32_t)m;
}

static int64_t isqrt64(int64_t v) {
    if (v <= 0) return 0;
    int64_t x = v, y = (x + 1) / 2;
    while (y < x) { x = y; y = (x + v / x) / 2; }
    return x;
}

static int64_t tau_us(int64_t flight_us) { return flight_us * (YAW_WIN_END_PPM - YAW_WIN_START_PPM) / 1000000; }

int64_t cubiq_turn_energy_uj(int32_t torque_unm, int64_t flight_us, int32_t km_unm) {
    if (km_unm <= 0) return INT64_MAX;
    int64_t t = torque_unm < 0 ? -(int64_t)torque_unm : torque_unm;
    /* (uN·m)^2 / (uN·m/sqrt W)^2 = W; W * us = uJ (F142: E = T^2 tau / Km^2) */
    return t * t * tau_us(flight_us) / ((int64_t)km_unm * km_unm);
}

int32_t cubiq_turn_energy_limit_mdeg(int64_t budget_uj, int32_t km_unm, int64_t flight_us) {
    int64_t tau = tau_us(flight_us);
    if (budget_uj <= 0 || km_unm <= 0 || tau <= 0) return 0;
    int64_t t = isqrt64(budget_uj * km_unm / tau * km_unm); /* uN·m; floor, so E(t) <= budget */
    while (t > 0 && cubiq_turn_energy_uj((int32_t)t, flight_us, km_unm) > budget_uj) t--;
    if (t > YAW_T_MAX_UNM) t = YAW_T_MAX_UNM;
    return (int32_t)(t * tau * tau / (4LL * YAW_I_BODY_GMM2) / YAW_MDEG_TO_NRAD); /* nrad -> mdeg, floor */
}

void cubiq_loop_set_wheel(cubiq_loop *L, const cubiq_wheel_cfg *w) {
    L->wheel = *w;
    cubiq_yaw_init(&L->yaw);
}

void cubiq_loop_heading_target(cubiq_loop *L, int32_t mdeg) {
    if (mdeg == CUBIQ_HEADING_UNKNOWN) { L->target_mdeg = mdeg; L->reaim = 0; return; }
    mdeg = cubiq_wrap_mdeg(mdeg);
    if (L->heading_mdeg != CUBIQ_HEADING_UNKNOWN) {
        int32_t e = cubiq_wrap_mdeg((int64_t)mdeg - L->heading_mdeg);
        if (e > L->wheel.step_mdeg || e < -L->wheel.step_mdeg) L->reaim = 1; /* D87: a new target is a re-aim */
    }
    L->target_mdeg = mdeg;
}

static void reaim_if_far(cubiq_loop *L) {
    if (L->target_mdeg == CUBIQ_HEADING_UNKNOWN || L->heading_mdeg == CUBIQ_HEADING_UNKNOWN) return;
    int32_t e = cubiq_wrap_mdeg((int64_t)L->target_mdeg - L->heading_mdeg);
    if (e > L->wheel.step_mdeg || e < -L->wheel.step_mdeg) L->reaim = 1;
}

void cubiq_loop_heading_fix(cubiq_loop *L, int32_t mdeg) {
    int was_unknown = L->heading_mdeg == CUBIQ_HEADING_UNKNOWN;
    if (!was_unknown && mdeg != CUBIQ_HEADING_UNKNOWN) {
        /* R18: the innovation, i.e. how far the fix is from where the booked turns say the cube faces */
#ifdef CUBIQ_R18_MUT_NO_WRAP
        int32_t v = cubiq_wrap_mdeg(mdeg) - L->heading_mdeg;
#else
        int32_t v = cubiq_wrap_mdeg((int64_t)mdeg - L->heading_mdeg);
#endif
#ifndef CUBIQ_R18_MUT_NO_SHOVE
        if (L->wheel.shove_mdeg > 0 && (v > L->wheel.shove_mdeg || v < -L->wheel.shove_mdeg)) {
            /* F156: too far for slip or fix noise. Someone moved the cube without lifting it (G7 saw nothing).
             * Take the fix as it is and treat the error as a re-aim, exactly as after a lift (F149). */
            L->heading_mdeg = cubiq_wrap_mdeg(mdeg);
            L->shoves++;
            reaim_if_far(L);
            return;
        }
#endif
        if (L->wheel.fix_gain_ppm > 0 && L->wheel.fix_gain_ppm < 1000000) {
            /* F154: a complementary filter. The booked turn (F150) carries the estimate between fixes; each
             * fix pulls it part of the way. Noise from one fix reaches the wheel scaled by the gain. */
            L->heading_mdeg = cubiq_wrap_mdeg((int64_t)L->heading_mdeg + (int64_t)v * L->wheel.fix_gain_ppm / 1000000);
            L->fixes_blended++;
            return;
        }
    }
    L->heading_mdeg = mdeg == CUBIQ_HEADING_UNKNOWN ? mdeg : cubiq_wrap_mdeg(mdeg);
    /* F149: the first fix after a lift (G7) is a re-aim, not a correction: someone put the cube down
     * facing this way, and the cube turns back slowly rather than snapping round on its next HOP */
    if (was_unknown) reaim_if_far(L);
}

int32_t cubiq_loop_wheel_cmd(const cubiq_loop *L) { return L->wheel_cmd; }

static int wheel_moving(const cubiq_loop *L) {
    return L->wheel.on && (L->yaw.phase == Y_SPIN || L->yaw.phase == Y_BRAKE || L->yaw.phase == Y_STOP);
}

int cubiq_loop_wheel_busy(const cubiq_loop *L) { return L->wheel.on && L->yaw.phase != Y_OFF; }

/* F146-F148: the turn this gesture asks for. Called just before the FSM starts it (F141: one gesture). */
static void request_turn(cubiq_loop *L, cubiq_gesture g) {
    L->turn_req = 0;
    if (!L->wheel.on || g < G_HOP) return;
    if (L->heading_mdeg == CUBIQ_HEADING_UNKNOWN || L->target_mdeg == CUBIQ_HEADING_UNKNOWN) return;
    if (L->yaw.phase != Y_OFF) { L->turns_lost++; return; } /* cannot happen with F146; counted if it does */
    int32_t e = cubiq_wrap_mdeg((int64_t)L->target_mdeg - L->heading_mdeg);
    if (e <= L->wheel.band_mdeg && e >= -L->wheel.band_mdeg) { L->reaim = 0; return; }
    int32_t want = e;
#ifndef CUBIQ_R17_MUT_NO_STEP
    if (L->reaim) { /* D87: a re-aim is done in steps too small to see */
        if (want > L->wheel.step_mdeg) { want = L->wheel.step_mdeg; L->turns_step_clipped++; }
        if (want < -L->wheel.step_mdeg) { want = -L->wheel.step_mdeg; L->turns_step_clipped++; }
    }
#endif
    /* F148: the budget is checked on the SHORTEST flight this gesture can still become. A LEAP that the
     * re-check downgrades flies as a HOP, and the same turn on a HOP costs (118/90)^3 = 2.25x as much. */
#ifdef CUBIQ_R17_MUT_ENERGY_ON_DECIDED
    int64_t fl = g == G_HOP ? T_FLIGHT_HOP_US : g == G_LEAP ? T_FLIGHT_LEAP_US : T_FLIGHT_J150_US;
#else
    int64_t fl = T_FLIGHT_HOP_US;
#endif
    int32_t emax = cubiq_turn_energy_limit_mdeg(L->wheel.budget_uj, L->wheel.km_unm, fl);
    if (want > emax) { want = emax; L->turns_energy_clipped++; }
    if (want < -emax) { want = -emax; L->turns_energy_clipped++; }
    if (want == 0) return;
    L->turn_req = want;
    L->turns_requested++;
    cubiq_yaw_request(&L->yaw, want);
}

/* a finished turn moves the heading estimate by what the body actually turned (F150), not by the plan */
static void book_turn(cubiq_loop *L) {
    if (L->yaw.phase != Y_OFF || L->yaw.turns == L->yaw_turns_seen) return;
    L->yaw_turns_seen = L->yaw.turns;
    if (L->fsm.air && L->yaw.reason != YAW_R_NO_FLIGHT && L->yaw.reason != YAW_R_POLICY_ZERO && !cubiq_air_left(L->fsm.air)) {
        L->yaw.reason = YAW_R_NO_FLIGHT; /* R37: the wheel turned, the feet held: the cube did not turn */
        L->turns_no_flight++;
    }
    if (L->heading_mdeg == CUBIQ_HEADING_UNKNOWN) return;
#ifdef CUBIQ_R17_MUT_HEADING_PLAN
    int32_t d = L->yaw.plan_mdeg;
#else
    int32_t d = L->yaw.achieved_mdeg;
#endif
    if (L->yaw.reason == YAW_R_NO_FLIGHT || L->yaw.reason == YAW_R_POLICY_ZERO) d = 0;
    L->heading_mdeg = cubiq_wrap_mdeg((int64_t)L->heading_mdeg + d);
    if (L->target_mdeg != CUBIQ_HEADING_UNKNOWN) {
        int32_t e = cubiq_wrap_mdeg((int64_t)L->target_mdeg - L->heading_mdeg);
        if (e <= L->wheel.band_mdeg && e >= -L->wheel.band_mdeg) L->reaim = 0;
    }
}

static void start(cubiq_loop *L, cubiq_slot *s, cubiq_decision d, int64_t wall, int64_t now) {
    int credit = pad_credit(L);
    cubiq_plan p;
    memset(&p, 0, sizeof p);
    p.gesture = d.gesture;
    p.range_mm = 200;
    p.v1 = L->env.v1;
    p.pad_credit = (uint8_t)credit;
    p.runway_hop_mm = cubiq_runway_mm(credit, G_HOP);
    p.runway_leap_mm = cubiq_runway_mm(credit, G_LEAP);
    p.runway_jump_mm = cubiq_runway_mm(credit, G_JUMP);
    cubiq_inputs none;
    memset(&none, 0, sizeof none);
    L->moved = G_NONE;
    request_turn(L, d.gesture);
    if (cubiq_fsm_start(&L->fsm, &p, &none) != 0) { /* the pass checked IDLE: this is a loop bug */
        if (L->turn_req) { L->yaw.phase = Y_OFF; L->yaw.request_mdeg = 0; L->turn_req = 0; }
        L->faults++;
        emit(L, OUT_FAULT, s->id, G_NONE, "loop_fsm_busy");
        return;
    }
    L->active_t = L->mono; /* R40: what give_back() needs */
    L->undo_ballistic = L->last_ballistic;
    L->undo_head = L->leap_head;
    L->undo_n = L->leap_n;
    L->undo_leap = L->leap_t[(L->leap_head + L->leap_n) % CUBIQ_LEAP_PER_H];
    L->undo_class = s->cls < CUBIQ_N_CLASS ? L->class_last_wall[s->cls] : 0;
    if (d.gesture >= G_HOP) L->last_ballistic = L->mono;
    if (d.gesture >= G_LEAP) {
        L->leap_t[(L->leap_head + L->leap_n) % CUBIQ_LEAP_PER_H] = L->mono;
        if (L->leap_n < CUBIQ_LEAP_PER_H) L->leap_n++;
        else L->leap_head = (L->leap_head + 1) % CUBIQ_LEAP_PER_H;
    }
    /* R14 F116: the class window opens at the `now` the signal was decided against, not at the cube's
     * clock. Under SHIFT they differ, and a window opened at the (earlier) cube clock can close before
     * the signal's own expiry, so a re-send the dedupe table has forgotten would perform twice. Opened
     * at now (>= not_before), the window always lasts past the expiry. Under NAIVE/CONFIRM now == wall. */
#ifdef CUBIQ_R14_WINDOW_AT_WALL /* the R14 first draft, kept so the script can show F116 */
    if (s->cls < CUBIQ_N_CLASS) L->class_last_wall[s->cls] = wall;
    (void)now;
#else
    if (s->cls < CUBIQ_N_CLASS) L->class_last_wall[s->cls] = now;
    (void)wall;
#endif
    L->active = *s;
    L->has_active = 1;
    L->was_rest = 0;
    retire(L, s, OUT_PERFORMED, d.gesture, d.reason);
    L->out[(L->out_head + L->out_n - 1) % CUBIQ_OUT_N].now_us = now; /* the report retire() just wrote */
}

static void report_wait(cubiq_loop *L, cubiq_slot *s, cubiq_out_kind k, const char *why) {
    if (s->last_kind == k) return; /* once per change: a held signal does not spam the uplink */
    s->last_kind = (uint8_t)k;
    emit(L, k, s->id, G_NONE, why);
}

/* R40: the moment a signal's patience ends, on the monotonic clock. */
static int64_t patience_end(const cubiq_loop *L, const cubiq_slot *s, int64_t since, int64_t now) {
    int64_t until = since + L->patience_us, last = L->mono + (s->exp_us - now) - CUBIQ_LAST_CALL_US;
    return last < until ? last : until;
}

/* R40: the spring is wound and waits. If the 10 s run out, may the signal go back to the queue, or is this its end (a NUDGE)? */
static int may_wait_again(const cubiq_loop *L) {
    int64_t wall = cubiq_loop_wall(L, L->mono);
    const cubiq_slot *s = &L->active;
    if (!L->has_active || wall == INT64_MIN) return 0;
    if (L->shake_on && cubiq_shake_work(&L->shake, L->mono)) return 1; /* G9: no NUDGE either */
    if (L->patience_us <= 0 || L->mono - L->still.last_us > L->still.cfg.stale_us) return 0;
    return L->mono + T_UNLOCK_US + L->fsm.cam < patience_end(L, s, s->restless ? s->restless_t : L->active_t, wall + s->skew_us);
}

/* R40: the gesture ended without any motion. Put its signal back as if it had never started. */
static void give_back(cubiq_loop *L) {
    cubiq_slot n = L->active;
    L->again_n++;
    L->has_active = 0;
    L->turn_req = 0;
    L->dirty = 1;
    L->last_ballistic = L->undo_ballistic;
    L->leap_t[(L->undo_head + L->undo_n) % CUBIQ_LEAP_PER_H] = L->undo_leap;
    L->leap_head = L->undo_head;
    L->leap_n = L->undo_n;
    if (n.cls < CUBIQ_N_CLASS) L->class_last_wall[n.cls] = L->undo_class;
    for (int i = 0; i < CUBIQ_SEEN_N; i++)
        if (strcmp(L->seen[i], n.id) == 0) L->seen[i][0] = 0;
    if (!n.restless) { n.restless = 1; n.restless_t = L->active_t; }
    n.used = 1;
    n.last_kind = 255;
    int at = -1;
    for (int i = 0; i < CUBIQ_Q_N && at < 0; i++)
        if (!L->q[i].used) at = i;
    if (at < 0) { /* the queue filled up meanwhile: F109 decides who goes */
        int64_t wall = cubiq_loop_wall(L, L->mono);
        at = 0;
        for (int i = 1; i < CUBIQ_Q_N; i++)
            if (evict_worse(&L->q[i], &L->q[at], wall)) at = i;
        if (!evict_worse(&L->q[at], &n, wall)) { retire(L, &n, OUT_EVICTED, G_NONE, "queue_full"); return; }
        retire(L, &L->q[at], OUT_EVICTED, G_NONE, "queue_full");
    }
    L->q[at] = n;
    report_wait(L, &L->q[at], OUT_DEFERRED, L->shake_on && cubiq_shake_work(&L->shake, L->mono) ? "G9_machine_vibration" : "G2_restless");
}

/* A pass visits every queued signal once, best first. R13 ran it in one go. R14 F119 lets it run k
 * decisions per tick (pol.pass_k), so a 1 kHz tick never carries more than k decide() calls. Every
 * decision reads the clock, the env and the FSM as they are at THAT moment, so a pass that spans ticks
 * never acts on a stale snapshot. Anything that changes during a pass sets dirty, and another pass
 * follows this one. */
static void pass_begin(cubiq_loop *L) {
    L->passes++;
    L->dirty = 0;
    L->calm_wanted = 0;
    L->wake = -1;
    L->pass_on = 1;
    L->pass_started = 0;
    L->pass_done = 0;
    L->pass_wait_end = -1;
    L->pass_t0 = L->mono;
}

static void pass_end(cubiq_loop *L) {
    L->pass_on = 0;
    if (L->mono - L->pass_t0 > L->max_pass_span) L->max_pass_span = L->mono - L->pass_t0;
    /* cadence windows that may lift a cap */
    if (L->leap_n == CUBIQ_LEAP_PER_H) wake_at(L, L->leap_t[L->leap_head] + 3600LL * 1000000);
}

/* Visit up to `budget` slots (budget <= 0: all). Returns 1 when the pass is complete. */
static int pass_step(cubiq_loop *L, int budget) {
    int64_t wall = cubiq_loop_wall(L, L->mono);
    if (wall == INT64_MIN) { /* R11 F86: nothing is decided; everything waits for the phone */
        for (int i = 0; i < CUBIQ_Q_N; i++)
            if (L->q[i].used) report_wait(L, &L->q[i], OUT_UNSYNCED, "clock_unsynced");
        pass_end(L);
        return 1;
    }
    const cubiq_fsm *f = &L->fsm;
    for (int spent = 0; budget <= 0 || spent < budget; spent++) {
        int b = -1;
        for (int i = 0; i < CUBIQ_Q_N; i++)
            if (L->q[i].used && !(L->pass_done >> i & 1u) && (b < 0 || better(L, &L->q[i], &L->q[b]))) b = i;
        if (b < 0) { pass_end(L); return 1; }
        L->pass_done |= 1u << b;
        cubiq_slot *s = &L->q[b];
        /* R14 SHIFT: the slot's own clock never runs backwards (skew is 0 under NAIVE and CONFIRM) */
        int64_t now = wall + s->skew_us;
        if (L->pol.hold_limit && s->nb_us > now + CUBIQ_HOLD_MAX_US) { /* admitted while unsynced */
            retire(L, s, OUT_REJECTED, G_NONE, "loop_hold_too_far");
            continue;
        }
        int hit = class_hit(L, s, wall); /* class windows stay on the cube's clock: see R14 F116 */
        int cad = leap_ok(L) && (L->pol.pace == PACE_CAP ? gap_ok(L) : 1) &&
                  (L->pol.class_rule == CLASS_CAP ? !hit : 1);
        cubiq_decision d = decide_wire(L, s->wire, s->len, now, cad);
        L->tick_decides++;
        switch (d.event) {
        case EV_EXPIRED:
        case EV_REJECTED: retire(L, s, d.event == EV_EXPIRED ? OUT_EXPIRED : OUT_REJECTED, G_NONE, d.reason); break;
        case EV_HELD: report_wait(L, s, OUT_HELD, NULL); wake_at(L, L->mono + (s->nb_us - now)); break;
        case EV_DEFERRED:
            if (L->shake_on) s->restless = 0; /* R40: its patience with G2 begins when G9 lets go */
            report_wait(L, s, OUT_DEFERRED, d.reason); wake_at(L, L->mono + (s->exp_us - now) + 1); break;
        case EV_SAFE_HOLD: report_wait(L, s, OUT_SAFE_HOLD, d.reason); wake_at(L, L->mono + (s->exp_us - now) + 1); break;
        case EV_FAULT:
            if (s->last_kind != OUT_FAULT) L->faults++;
            report_wait(L, s, OUT_FAULT, d.reason);
            break;
        case EV_PERFORMED: {
            wake_at(L, L->mono + (s->exp_us - now) + 1);
            /* IDLE is read now, not at the start of the pass */
            int idle = f->state == S_IDLE && f->end < 0 && !f->redecide && !f->fall_latch && !L->has_active;
            if (!idle || L->pass_started) break;
            if (L->pol.class_rule == CLASS_COALESCE && hit) { /* F106 */
                retire(L, s, OUT_COALESCED, G_NONE, "G4b_class_ttl");
                break;
            }
            int ballistic = d.gesture >= G_HOP;
            if (ballistic && L->shake_on && cubiq_shake_level(&L->shake, L->mono) > 0) { /* R40: G9 before G2 */
                if (cubiq_shake_work(&L->shake, L->mono)) report_wait(L, s, OUT_DEFERRED, "G9_machine_vibration");
                break; /* a change of level starts a new pass */
            }
            int64_t ready = L->mono;
            if (L->pol.gather && ballistic && s->rx_mono + CUBIQ_GATHER_US > ready)
                ready = s->rx_mono + CUBIQ_GATHER_US;                         /* F104b */
            if (L->pol.pace == PACE_WAIT && ballistic && !gap_ok(L) && L->last_ballistic + CUBIQ_GAP_BALLISTIC_US > ready)
                ready = L->last_ballistic + CUBIQ_GAP_BALLISTIC_US;           /* F105 */
            if (L->pass_wait_end >= 0) { /* a better signal is waiting: overtake only if done before it is ready */
                int64_t dur = d.gesture == G_SETTLE ? T_SETTLE_US : T_NUDGE_US;
                if (ballistic || L->mono + dur > L->pass_wait_end) break;
            }
            if (ready > L->mono) {
                wake_at(L, ready);
                if (L->pass_wait_end < 0) L->pass_wait_end = ready;
                break;
            }
            if (L->still_on && L->patience_us > 0 && d.gesture >= G_LEAP && /* R39: no still moment lately, do not wind */
                cubiq_still_restless(&L->still, L->mono, L->restless_us)) {
                if (!s->restless) { s->restless = 1; s->restless_t = L->mono; }
                int64_t until = s->restless_t + L->patience_us, last = L->mono + (s->exp_us - now) - CUBIQ_LAST_CALL_US;
                if (last < until) until = last;
                if (L->mono < until) {
                    report_wait(L, s, OUT_DEFERRED, "G2_restless");
                    L->calm_wanted = 1;
                    wake_at(L, until);
                    break;
                }
                d.gesture = G_NUDGE;
                d.reason = "G2_restless";
            }
            start(L, s, d, wall, now);
            L->pass_started = 1;
            break;
        }
        }
    }
    return 0;
}

int cubiq_loop_pass_open(const cubiq_loop *L) { return L->pass_on; }

/* ------------------------------------------------------------------------- the loop */

static void on_enter(void *ctx, cubiq_fsm *f, cubiq_state s) {
    cubiq_loop *L = (cubiq_loop *)ctx;
    if (L->wheel.on) { /* R16 F136: the region rides on the FSM's enter hook, chained here (D82) */
        cubiq_yaw_on_enter(&L->yaw, f, s);
        if (s == S_FLIGHT && L->yaw.phase == Y_SPIN) {
            int64_t e = cubiq_turn_energy_uj(L->yaw.torque_unm, f->flight_nom, L->wheel.km_unm);
            if (e > L->turn_e_max_uj) L->turn_e_max_uj = e;
        }
    }
    if (s == S_SETTLE) L->moved = G_SETTLE;
    else if (s == S_NUDGE) L->moved = G_NUDGE;
    else if (s == S_HOP_STROKE) L->moved = G_HOP;
    else if (s == S_FIRE) L->moved = f->gesture;
}

void cubiq_loop_init(cubiq_loop *L, cubiq_version v, cubiq_policy pol, const cubiq_env *env) {
    memset(L, 0, sizeof *L);
    L->ver = v;
    L->pol = pol;
    L->env = *env;
    L->last_ballistic = -1;
    for (int k = 0; k < CUBIQ_N_CLASS; k++) L->class_last_wall[k] = INT64_MIN;
    L->wake = -1;
    L->was_rest = 1;
    L->heading_mdeg = CUBIQ_HEADING_UNKNOWN;
    L->target_mdeg = CUBIQ_HEADING_UNKNOWN;
    cubiq_yaw_init(&L->yaw);
    cubiq_g12_reset(&L->g12);
    cubiq_fsm_init(&L->fsm, env->v1 ? &L->g12 : NULL, on_enter, L);
}

void cubiq_loop_set_env(cubiq_loop *L, const cubiq_env *env) {
    if (memcmp(&L->env, env, sizeof *env) != 0) L->dirty = 1;
    L->env = *env;
}

static void clock_apply(cubiq_loop *L, int64_t wall_us) {
    L->clock_ok = 1;
    L->wall_at_sync = wall_us;
    L->mono_at_sync = L->mono;
    L->has_pend = 0;
    L->dirty = 1;
}

void cubiq_loop_set_clock(cubiq_loop *L, int64_t wall_us, int64_t mono) {
    if (mono > L->mono) L->mono = mono;
    /* the sync is taken as the time at L->mono (a sync with an older mono is late; move it forward) */
    if (mono < L->mono) wall_us += L->mono - mono;
    if (!L->clock_ok || L->pol.step == STEP_NAIVE) { clock_apply(L, wall_us); return; } /* R13 */
    int64_t cur = cubiq_loop_wall(L, L->mono), step = wall_us - cur;
    int64_t mag = step < 0 ? -step : step;
    if (L->pol.step == STEP_SHIFT) {
        /* R14 F115: per slot, now = max(clock since admission). A step back is carried as skew; a step
         * forward first uses up skew. So a step can never make a queued signal early or late on the
         * clock it already saw, and its effective now never exceeds a time the phone once gave. */
        for (int i = 0; i < CUBIQ_Q_N; i++) {
            cubiq_slot *q = &L->q[i];
            if (!q->used) continue;
            q->skew_us -= step;
            if (q->skew_us < 0) q->skew_us = 0;
        }
        clock_apply(L, wall_us);
        if (mag > CUBIQ_STEP_SMALL_US) { L->steps_applied++; emit(L, OUT_CLOCK, "", G_NONE, "step_shifted"); L->out[(L->out_head + L->out_n - 1) % CUBIQ_OUT_N].now_us = step; }
        return;
    }
    /* STEP_CONFIRM: R14 F117 */
    if (mag <= CUBIQ_STEP_SMALL_US) { clock_apply(L, wall_us); return; }
    if (L->has_pend) {
        int64_t pend_now = L->pend_wall + (L->mono - L->pend_mono), dd = wall_us - pend_now;
        if (dd < 0) dd = -dd;
        if (dd <= CUBIQ_STEP_AGREE_US) {
            clock_apply(L, wall_us);
            L->steps_applied++;
            emit(L, OUT_CLOCK, "", G_NONE, "step_confirmed");
            L->out[(L->out_head + L->out_n - 1) % CUBIQ_OUT_N].now_us = step;
            return;
        }
    }
    L->has_pend = 1; /* hold it; the cube keeps its own clock until a second sync agrees */
    L->pend_wall = wall_us;
    L->pend_mono = L->mono;
    L->steps_held++;
    emit(L, OUT_CLOCK, "", G_NONE, "step_held");
    L->out[(L->out_head + L->out_n - 1) % CUBIQ_OUT_N].now_us = step;
}

void cubiq_loop_clock_lost(cubiq_loop *L) {
    L->clock_ok = 0;
    L->has_pend = 0;
    for (int i = 0; i < CUBIQ_Q_N; i++) L->q[i].skew_us = 0; /* no reference survives a lost clock */
    L->dirty = 1;
}

int cubiq_loop_self_test(cubiq_loop *L) {
    int r = cubiq_fsm_self_test(&L->fsm);
    if (r == 0) L->dirty = 1;
    return r;
}

void cubiq_loop_tick(cubiq_loop *L, const cubiq_inputs *in, int64_t mono) {
    if (mono < L->mono) mono = L->mono; /* monotonic by contract */
    L->mono = mono;
    L->in_hand = in->lifted;
    cubiq_inputs felt;
    if (L->still_on) { /* R38: G2 from the samples */
        felt = *in;
        felt.imu_still = (uint8_t)cubiq_still_now(&L->still, mono);
        if (L->shake_on && L->fsm.state == S_ARMED && cubiq_shake_work(&L->shake, mono)) felt.imu_still = 0; /* R40: work began */
        in = &felt;
    }
    if (L->again_on && L->still_on && L->fsm.state == S_ARMED) L->fsm.timeout_nudge = (uint8_t)!may_wait_again(L); /* R40 */
    cubiq_fsm_poll(&L->fsm, in, mono);
    if (L->fsm.redecide && L->has_active) {
        /* the pad credit went away mid-gesture: decide the SAME signal again against the state as it is now.
         * A substitute never re-arms (R08 F57): anything above HOP becomes HOP (F110). */
        int64_t wall = cubiq_loop_wall(L, mono);
        cubiq_decision d = decide_wire(L, L->active.wire, L->active.len, wall, 1);
        cubiq_gesture g = d.event == EV_PERFORMED ? d.gesture : G_NONE;
        if (g > G_HOP) g = G_HOP;
        cubiq_fsm_redirect(&L->fsm, g);
        cubiq_fsm_poll(&L->fsm, in, mono);
    }
    if (L->wheel.on) {
        int up = L->fsm.air ? cubiq_air_untouched(L->fsm.air) : in->airborne; /* R37 F276 */
        L->wheel_cmd = cubiq_yaw_poll(&L->yaw, &L->fsm, up, mono);
        book_turn(L);
    }
    int rest = cubiq_fsm_at_rest(&L->fsm);
#ifndef CUBIQ_R17_MUT_DONE_EARLY
    /* F146: the cube is not at rest while its wheel still brakes. DONE (and with it the next gesture,
     * and the next turn request) waits for the wheel. */
    if (wheel_moving(L)) rest = 0;
#endif
    if (L->again_on && rest && !L->was_rest && L->has_active && L->moved == G_NONE && L->fsm.state == S_IDLE && !L->fsm.timeout_nudge &&
        L->fsm.reason && !strcmp(L->fsm.reason, "armed_timeout")) give_back(L); /* R40 */
    if (rest && !L->was_rest && L->has_active) {
        cubiq_out_kind k = OUT_DONE;
        emit(L, k, L->active.id, (cubiq_gesture)L->moved, L->fsm.reason);
        if (L->turn_req) { /* D82: every flight reports its turn */
            cubiq_out *o = &L->out[(L->out_head + L->out_n - 1) % CUBIQ_OUT_N];
            o->turn_req_mdeg = L->turn_req;
            o->turn_mdeg = L->yaw.reason == YAW_R_NO_FLIGHT || L->yaw.reason == YAW_R_POLICY_ZERO ? 0 : L->yaw.achieved_mdeg;
            o->td_rate_mdps = L->yaw.td_rate_mdps;
            o->turn_reason = (uint8_t)L->yaw.reason;
            L->turn_req = 0;
        }
        L->has_active = 0;
        L->dirty = 1;
    }
    L->was_rest = rest;
    L->tick_decides = 0;
    if (L->calm_wanted && !cubiq_still_restless(&L->still, mono, 0)) L->dirty = 1; /* R39: still now, or the sensor fell silent */
    if (L->shake_on) { /* R40: a new level, a new decision */
        uint8_t lv = (uint8_t)cubiq_shake_level(&L->shake, mono);
        if (lv != L->shake_was) { L->shake_was = lv; L->dirty = 1; }
    }
    if (!L->pass_on && (L->dirty || (L->wake >= 0 && mono >= L->wake))) pass_begin(L);
    if (L->pass_on) {
        pass_step(L, L->pol.pass_k);
        cubiq_fsm_poll(&L->fsm, in, mono);
        /* R40 F290: a gesture that started and ended in this same tick (a LEAP in a hand) has not been reported yet */
        L->was_rest = !L->has_active && cubiq_fsm_at_rest(&L->fsm) && !wheel_moving(L);
    }
    if (L->tick_decides > L->max_tick_decides) L->max_tick_decides = L->tick_decides;
}
