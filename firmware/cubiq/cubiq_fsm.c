/* CUBIQ(tm) — gesture state machine v0.4.1 + v0.6 stride (R21). Spec in cubiq_fsm.h, R12 §03, R21 §02.
 * No malloc, no float. */
#include "cubiq_fsm.h"

#include <stddef.h>

#define B(s) (1u << (s))

/* state -> allowed next states. v0.3 (R08 §05) plus the three v0.4 edges marked. */
static const uint32_t TABLE[S_COUNT] = {
    [S_IDLE] = B(S_SETTLE) | B(S_NUDGE) | B(S_PRECHARGE) | B(S_ARM) | B(S_IDLE) | B(S_SAFE_HOLD),
    [S_SETTLE] = B(S_IDLE),
    [S_NUDGE] = B(S_IDLE),
    [S_PRECHARGE] = B(S_HOP_STROKE) | B(S_IDLE) | B(S_SAFE_HOLD) | B(S_NUDGE),
    [S_HOP_STROKE] = B(S_FLIGHT),
    [S_ARM] = B(S_LOCK) | B(S_DECOCK) | B(S_SAFE_HOLD),
    [S_LOCK] = B(S_ARMED) | B(S_UNLOCK) | B(S_SAFE_HOLD),
    [S_ARMED] = B(S_FIRE) | B(S_UNLOCK) | B(S_SAFE_HOLD),
    [S_UNLOCK] = B(S_DECOCK) | B(S_SAFE_HOLD),
    [S_DECOCK] = B(S_IDLE) | B(S_PRECHARGE) | B(S_NUDGE) | B(S_SETTLE) | B(S_SAFE_HOLD)
                 | B(S_LOCK),                                   /* v0.4 F98: partial decock, re-lock */
    [S_FIRE] = B(S_FLIGHT),
    [S_FLIGHT] = B(S_LAND) | B(S_SAFE_HOLD),
    [S_LAND] = B(S_RESET) | B(S_RECOVER) | B(S_IDLE),
    [S_RESET] = B(S_IDLE) | B(S_RECOVER) | B(S_SAFE_HOLD),
    [S_RECOVER] = B(S_IDLE) | B(S_SAFE_HOLD) | B(S_RECOVER),
    [S_SAFE_HOLD] = B(S_SAFE_HOLD) | B(S_DECOCK)               /* v0.4 F96: relax a held spring */
                    | B(S_IDLE),                                /* v0.4: self-test exit (R06 G8) */
};

static const char *const NAMES[S_COUNT] = {
    "IDLE", "SETTLE", "NUDGE", "PRECHARGE", "HOP_STROKE", "ARM", "LOCK", "ARMED", "UNLOCK",
    "DECOCK", "FIRE", "FLIGHT", "LAND", "RESET", "RECOVER", "SAFE_HOLD"};

const char *cubiq_state_name(cubiq_state s) { return (s >= 0 && s < S_COUNT) ? NAMES[s] : "?"; }

int cubiq_fsm_at_rest(const cubiq_fsm *f) {
    return (f->state == S_IDLE || f->state == S_SAFE_HOLD) && f->end < 0 && !f->redecide;
}

static int uses_air(const cubiq_fsm *f) {
    return f->air && (f->gesture == G_LEAP || f->gesture == G_JUMP || (f->gesture == G_HOP && cubiq_air_covers_hop(f->air)));
}

static void go(cubiq_fsm *f, cubiq_state nxt, int64_t dur) {
    if (!(TABLE[f->state] & B(nxt))) {
        f->illegal++;
        nxt = S_SAFE_HOLD; /* an illegal edge is a firmware bug: stop, never improvise */
        dur = -1;
    }
    if ((nxt == S_ARM || nxt == S_LOCK) && f->fall_latch) f->fwd_after_fall++;
    if (nxt == S_FIRE) f->fired = 1;
    if (nxt == S_SAFE_HOLD) f->calm_t = f->t;
    if (f->first_motion < 0 && (nxt == S_SETTLE || nxt == S_NUDGE || nxt == S_HOP_STROKE || nxt == S_FIRE))
        f->first_motion = f->t;
    if (f->state == S_ARMED) {
        int64_t armed = f->t - f->armed_entry;
        if (armed > f->armed_max_seen) f->armed_max_seen = armed;
    }
    f->state = nxt;
    f->entry = f->t;
    f->end = dur < 0 ? -1 : f->t + dur;
    if (f->air && nxt == S_ARMED) cubiq_air_rest(f->air);
    if (f->air && nxt == S_FIRE) cubiq_air_arm(f->air);
    if (f->air && nxt == S_HOP_STROKE && cubiq_air_covers_hop(f->air)) cubiq_air_arm_hop(f->air, f->t); /* R37 */
    if (f->n < CUBIQ_TRACE_MAX) {
        f->trace[f->n].s = (uint8_t)nxt;
        f->trace[f->n].t = f->t;
        f->n++;
    }
    if (f->hook) f->hook(f->hook_ctx, f, nxt);
}

void cubiq_fsm_init(cubiq_fsm *f, cubiq_g12 *g12, cubiq_enter_hook hook, void *ctx) {
    cubiq_fsm z = {0};
    *f = z;
    f->state = S_IDLE;
    f->end = -1;
    f->first_motion = -1;
    f->gesture = G_NONE;
    f->downgrade = G_NONE;
    f->pending = G_NONE;
    f->g12 = g12;
    f->last_g12 = -1;
    f->trim_ppm = CUBIQ_TRIM_ONE;
    f->hook = hook;
    f->hook_ctx = ctx;
    f->trace[0].s = S_IDLE;
    f->trace[0].t = 0;
    f->n = 1;
}

static uint64_t isqrt64(uint64_t v) {
    uint64_t r = 0, b = (uint64_t)1 << 62;
    while (b > v) b >>= 2;
    while (b) {
        if (v >= r + b) { v -= r + b; r = (r >> 1) + b; }
        else r >>= 1;
        b >>= 2;
    }
    return r;
}

int64_t cubiq_fsm_stride_flight_us(int32_t um) {
    if (um <= 0 || um > CUBIQ_STRIDE_LEAP_UM) return 0;
    /* F177: identical arithmetic to cubiq_stride_flight_us() with the LEAP config (R20): Q40 ratio,
     * Q20 root, rounded. At 40 mm the root is exactly 1 << 20, so the result is T_FLIGHT_LEAP_US. */
    uint64_t q = ((uint64_t)(uint32_t)um << 40) / (uint32_t)CUBIQ_STRIDE_LEAP_UM;
    uint64_t r = isqrt64(q);
    return (int64_t)(((uint64_t)T_FLIGHT_LEAP_US * r + (1u << 19)) >> 20);
}

int64_t cubiq_fsm_stride_level_us(int64_t full, int32_t um) {
    if (um <= 0 || um >= CUBIQ_STRIDE_LEAP_UM) return full;
    /* F176: spring energy ∝ apex rise ∝ stride at a fixed 60 deg launch (R20 §02, EST until B62) */
    return (full * um + CUBIQ_STRIDE_LEAP_UM / 2) / CUBIQ_STRIDE_LEAP_UM;
}

/* ---- self-correction (R35, spec in cubiq_fsm.h) */
const cubiq_trim_cfg CUBIQ_TRIM_DRAFT = {
    125200, 98854, 143034, 7000, 49000, 800000, 1200000, 930000,
};

void cubiq_trim_init(cubiq_trim *m, const cubiq_trim_cfg *cfg) {
    cubiq_trim z = {0};
    *m = z;
    m->cfg = cfg ? *cfg : CUBIQ_TRIM_DRAFT;
}

int cubiq_trim_record(cubiq_trim *m, int32_t used_ppm, int32_t rate_mdps, int64_t flight_us, int saturated, int contact) {
    const cubiq_trim_cfg *c = &m->cfg;
    if (used_ppm < CUBIQ_TRIM_ONE / 10 || saturated || contact) return 0;
    if (flight_us <= 0 || flight_us >= 1 << 18 || flight_us < c->min_us || flight_us > c->max_us) return 0;
    if (rate_mdps < c->spin_lo_mdps || rate_mdps > c->spin_hi_mdps) return 0; /* a slipping tip ends here (F266) */
    int64_t u2 = (int64_t)c->usual_us * c->usual_us;
    int64_t s = flight_us * flight_us * CUBIQ_TRIM_ONE / u2;    /* < 2^18 squared x 2^20: fits */
    s = s * CUBIQ_TRIM_ONE / used_ppm;                          /* what the flight says about the spring as built */
    if (s <= 0) return 0;
    m->strength[m->head] = (int32_t)s;
    m->head = (uint8_t)((m->head + 1) % CUBIQ_TRIM_N);
    if (m->count < CUBIQ_TRIM_N) m->count++;
    return 1;
}

int32_t cubiq_trim_ppm(const cubiq_trim *m) {
    if (m->count < CUBIQ_TRIM_N) return CUBIQ_TRIM_ONE;
    int32_t v[CUBIQ_TRIM_N];
    for (int i = 0; i < CUBIQ_TRIM_N; i++) {
        int32_t x = m->strength[i];
        int j = i;
        for (; j > 0 && v[j - 1] > x; j--) v[j] = v[j - 1];
        v[j] = x;
    }
    int64_t p = (int64_t)CUBIQ_TRIM_ONE * CUBIQ_TRIM_ONE / v[CUBIQ_TRIM_N / 2];
    return p < m->cfg.lo_ppm ? m->cfg.lo_ppm : p > m->cfg.hi_ppm ? m->cfg.hi_ppm : (int32_t)p;
}

static int64_t trimmed(const cubiq_fsm *f, cubiq_gesture g, int64_t level) {
    if (!f->trim) return level;
    int64_t top = f->plan.v1 ? T_ARM_J200_US : T_ARM_LEAP_V0_US; /* the cam has no more travel than this */
    int64_t v = level * f->trim_ppm / CUBIQ_TRIM_ONE;
    if (g == G_JUMP && f->range_mm >= 200) v = v * f->trim->cfg.j200_ppm / CUBIQ_TRIM_ONE;
    return v < top ? v : top;
}

static int64_t arm_target(const cubiq_fsm *f, cubiq_gesture g) {
    if (g == G_JUMP) return trimmed(f, g, f->range_mm >= 200 ? T_ARM_J200_US : T_ARM_J150_US);
    int64_t full = f->plan.v1 ? T_ARM_LEAP_V1_US : T_ARM_LEAP_V0_US;
#ifdef CUBIQ_R21_MUT_FIXED_LEVEL /* M19: the stride is planned but the cam still goes to the LEAP level */
    return full;
#else
    return trimmed(f, g, cubiq_fsm_stride_level_us(full, f->stride_um));
#endif
}

#ifndef CUBIQ_R21_MUT_FIXED_RUNWAY
static int32_t stride_runway(const cubiq_fsm *f, int32_t um) {
    /* F178: R02 runway = range + p98 scatter + slide + 20 mm margin; scatter and slide do not grow
     * when the stride shrinks, so hop runway + stride is conservative and equals both tables at 40 mm */
    int64_t r = (int64_t)f->plan.runway_hop_mm + (um + 999) / 1000;
    return r < f->plan.runway_leap_mm ? (int32_t)r : f->plan.runway_leap_mm;
}
#endif

static int32_t runway(const cubiq_fsm *f, cubiq_gesture g) {
    if (g == G_JUMP) return f->plan.runway_jump_mm + (f->range_mm >= 200 ? 50 : 0);
#ifndef CUBIQ_R21_MUT_FIXED_RUNWAY /* M17: a stride keeps the full LEAP runway */
    if (g == G_LEAP && f->stride_um > 0) return stride_runway(f, f->stride_um);
#endif
    if (g == G_LEAP) return f->plan.runway_leap_mm;
    return f->plan.runway_hop_mm;
}

static int64_t leap_flight_nom(const cubiq_fsm *f) {
#ifdef CUBIQ_R21_MUT_FIXED_FLIGHT /* M16: a stride keeps the LEAP's nominal flight */
    (void)f;
    return T_FLIGHT_LEAP_US;
#else
    return f->stride_um > 0 ? cubiq_fsm_stride_flight_us(f->stride_um) : T_FLIGHT_LEAP_US;
#endif
}

/* begin a non-ballistic-spring gesture from the current state (IDLE or DECOCK) */
static void begin_simple(cubiq_fsm *f, cubiq_gesture g, int64_t precharge_credit) {
    f->gesture = g;
    switch (g) {
    case G_SETTLE: go(f, S_SETTLE, T_SETTLE_US); break;
    case G_NUDGE: go(f, S_NUDGE, T_NUDGE_US); break;
    case G_HOP: {
        int64_t d = T_PRECHARGE_US - precharge_credit; /* R08 F57: precharge overlaps the decock */
        go(f, S_PRECHARGE, d > 0 ? d : 0);
        break;
    }
    default: if (f->state != S_IDLE) go(f, S_IDLE, -1); break;
    }
}

static int cubiq_fsm_start_walk_(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um,
                                 int32_t floor_um, int walk);

int cubiq_fsm_start(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in) {
    return cubiq_fsm_start_stride(f, p, in, 0);
}

int cubiq_fsm_start_stride(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um) {
    return cubiq_fsm_start_walk_(f, p, in, stride_um, 0, 0);
}

int cubiq_fsm_start_walk(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um,
                         int32_t floor_um) {
    return cubiq_fsm_start_walk_(f, p, in, stride_um, floor_um, 1);
}

static int cubiq_fsm_start_walk_(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um,
                                 int32_t floor_um, int walk) {
    (void)in;
    if (f->state != S_IDLE || f->fall_latch || f->redecide) return -1;
    f->plan = *p;
    f->reason = NULL;
    f->downgraded = 0;
    /* v0.4.1 (R13 F103): per-gesture flags start clean. v0.4 only ever ran one gesture per FSM in its
     * tests; in the main loop, qi_handled stayed set after the first pad loss, so a later gesture that
     * relied on the pad credit FIRED after the pad was gone. abort_to_idle could also survive a fall. */
    f->qi_handled = 0;
    f->abort_to_idle = 0;
    f->fired = 0;
    f->first_motion = -1;
    f->downgrade = G_NONE;
    f->pending = G_NONE;
    f->waiting = 0;
    f->recover_n = 0;
    f->range_mm = p->range_mm;
    f->trim_ppm = f->trim ? cubiq_trim_ppm(f->trim) : CUBIQ_TRIM_ONE; /* frozen: a decock must undo what was armed */
    f->stride_um = 0;
    f->walk = 0;
    f->floor_um = 0;
    cubiq_gesture g = p->gesture;
    if (g == G_JUMP && !p->v1) { g = G_LEAP; f->reason = "device_capability"; f->downgraded = 1; }
    if (g == G_JUMP) {
        const char *why = "G12_no_record";
        int32_t worst;
        int32_t ok = f->g12s ? cubiq_g12s_allowed_mm(f->g12s, &why) : f->g12 ? cubiq_g12_allowed_mm(f->g12, &why, &worst) : 0;
        f->range_mm = f->range_mm >= 200 ? 200 : 150; /* v.1 offers two ranges (R10 D51, R11 D58) */
        if (ok == 0) { g = G_LEAP; f->reason = why; f->downgraded = 1; }
        else if (f->range_mm > ok) { f->range_mm = ok; f->reason = "G12_range_150"; }
    }
    f->gesture = g;
    if (g == G_LEAP && p->gesture == G_LEAP && stride_um > 0) { /* v0.6: a stride, only if asked as one */
        int32_t s = stride_um;
        if (s < CUBIQ_STRIDE_MIN_UM) s = CUBIQ_STRIDE_MIN_UM;
        if (s >= CUBIQ_STRIDE_LEAP_UM) s = 0; /* a 40 mm stride is the LEAP itself */
        f->stride_um = s;
    }
    if (walk && g == G_LEAP && p->gesture == G_LEAP && stride_um > 0) {
        /* v0.7 (R22 F186): a walk stride stays shortenable at full length (F185), and is never shortened
         * below the turn floor (F187, D114 b). The floor is clamped to [CUBIQ_STRIDE_MIN_UM, stride]. */
        int32_t cur = f->stride_um ? f->stride_um : CUBIQ_STRIDE_LEAP_UM;
        int32_t fl = floor_um < CUBIQ_STRIDE_MIN_UM ? CUBIQ_STRIDE_MIN_UM : floor_um;
        if (fl > cur) fl = cur;
        f->walk = 1;
        f->floor_um = fl;
    }
    if (g == G_LEAP || g == G_JUMP) {
        f->cam_entry = f->cam;
        go(f, S_ARM, arm_target(f, g) - f->cam);
    } else {
        begin_simple(f, g, 0);
    }
    return 0;
}

void cubiq_fsm_redirect(cubiq_fsm *f, cubiq_gesture g) {
    f->pending = g;
    f->redecide = 0;
    if (f->state == S_IDLE && f->end < 0) {
        f->pending = G_NONE;
        if (g != G_NONE) begin_simple(f, g, 0);
    }
}

int cubiq_fsm_self_test(cubiq_fsm *f) {
    if (f->state != S_SAFE_HOLD || f->cam != 0 || f->end >= 0) return -1;
    f->fall_latch = 0;
    go(f, S_IDLE, -1);
    return 0;
}

static void start_decock(cubiq_fsm *f, int64_t target) {
    f->decock_target = target;
    f->cam_entry = f->cam;
    f->decock_dur = f->cam > target ? f->cam - target : 0;
    go(f, S_DECOCK, f->decock_dur);
}

static void clear_g12(cubiq_fsm *f) {
    if (f->g12) cubiq_g12_reset(f->g12);
    if (f->g12s) cubiq_g12s_reset(f->g12s);
    if (f->trim) f->trim->count = f->trim->head = 0; /* a fall can bend a spring: learn again */
}

static void land_trim(cubiq_fsm *f, const cubiq_inputs *in, int64_t measured) {
    if (!f->trim || f->gesture != G_LEAP || f->stride_um != 0) return;
    int64_t full = f->plan.v1 ? T_ARM_LEAP_V1_US : T_ARM_LEAP_V0_US;
    int32_t used = (int32_t)(arm_target(f, G_LEAP) * CUBIQ_TRIM_ONE / full); /* after the cam's own limit */
    cubiq_trim_record(f->trim, used, in->pitch_rate_mdps, measured, in->gyro_sat, in->contact);
}

static void land_g12(cubiq_fsm *f, const cubiq_inputs *in, int64_t measured) {
    land_trim(f, in, measured);
    if ((!f->g12 && !f->g12s) || (f->gesture != G_LEAP && f->gesture != G_JUMP)) return;
    cubiq_g12_flight k = f->gesture == G_LEAP ? G12_LEAP : (f->range_mm >= 200 ? G12_JUMP200 : G12_JUMP150);
    if (f->g12s) { /* R33: a stride is a shorter push and spins differently (F252): not a LEAP sample */
        if (f->stride_um == 0) f->last_g12 = (int)cubiq_g12s_record(f->g12s, k, in->pitch_rate_mdps, measured, in->gyro_sat, in->contact);
        return;
    }
    f->last_g12 = (int)cubiq_g12_record(f->g12, k, in->pitch_rate_mdps, measured, in->gyro_sat, in->contact);
}

static void recheck(cubiq_fsm *f, const cubiq_inputs *in) {
    /* the re-check is a guard evaluation, not a timer: a fall, a hand or a lost pad seen at the same
     * instant is handled by preempt(), never fired through */
    if (in->fall || in->lifted || (in->qi_lost && f->plan.pad_credit && !f->qi_handled)) {
        f->waiting = 1;
        f->end = f->armed_entry + T_ARMED_MAX_US;
        if (f->end <= f->t) f->end = f->t + 1;
        return;
    }
    if (f->t - f->armed_entry >= T_ARMED_MAX_US) { /* I5: never hold the spring longer */
        f->waiting = 0;
        if (f->timeout_nudge) { f->downgrade = G_NUDGE; f->downgraded = 1; } /* R38 */
        else f->abort_to_idle = 1;
        f->reason = "armed_timeout";
        go(f, S_UNLOCK, T_UNLOCK_US);
        return;
    }
    int32_t need = runway(f, f->gesture);
    if (in->free_ahead_mm < need) {
        f->waiting = 0;
#ifndef CUBIQ_R21_MUT_NO_SHORTEN /* M18: a stride that does not fit goes straight to HOP/NUDGE */
#ifndef CUBIQ_R22_MUT_WALK40_FIXED /* M20: a 40 mm walk stride is not shortenable (R21 behaviour) */
        if (f->gesture == G_LEAP && (f->stride_um > 0 || f->walk)) { /* F179: the longest stride that still fits */
#else
        if (f->gesture == G_LEAP && f->stride_um > 0) {
#endif
            int64_t fit = ((int64_t)in->free_ahead_mm - f->plan.runway_hop_mm) * 1000;
            int32_t cur = f->stride_um > 0 ? f->stride_um : CUBIQ_STRIDE_LEAP_UM; /* F185: a walk's 40 mm */
#ifndef CUBIQ_R22_MUT_NO_FLOOR /* M21: the walk floor is ignored (R21 F181 left open) */
            int32_t lo = f->walk && f->floor_um > CUBIQ_STRIDE_MIN_UM ? f->floor_um : CUBIQ_STRIDE_MIN_UM;
#else
            int32_t lo = CUBIQ_STRIDE_MIN_UM;
#endif
            if (fit >= lo && fit < cur) {
                f->stride_um = (int32_t)fit;
                f->downgrade = G_LEAP;
                f->reason = "G1_stride_shortened";
                f->downgraded = 1;
                go(f, S_UNLOCK, T_UNLOCK_US);
                return;
            }
        }
#endif
        if (f->gesture == G_JUMP && in->free_ahead_mm >= runway(f, G_LEAP)) f->downgrade = G_LEAP;
        else if (in->free_ahead_mm >= runway(f, G_HOP)) f->downgrade = G_HOP;
        else f->downgrade = G_NUDGE;
        f->reason = "G1_recheck";
        f->downgraded = 1;
        go(f, S_UNLOCK, T_UNLOCK_US);
        return;
    }
    if (!in->imu_still) { /* wait for stillness, up to the I5 limit */
        f->waiting = 1;
        f->end = f->armed_entry + T_ARMED_MAX_US;
        return;
    }
    f->waiting = 0;
    go(f, S_FIRE, T_FIRE_US);
}

static void complete(cubiq_fsm *f, const cubiq_inputs *in) {
    switch (f->state) {
    case S_SETTLE:
    case S_NUDGE: go(f, S_IDLE, -1); break;
    case S_PRECHARGE: go(f, S_HOP_STROKE, T_HOP_STROKE_US); break;
    case S_HOP_STROKE:
        f->flight_nom = T_FLIGHT_HOP_US;
        f->flight_true = in->flight_us > 0 ? in->flight_us : T_FLIGHT_HOP_US;
        f->liftoff = f->t;
        f->overrun = 0;
        go(f, S_FLIGHT, uses_air(f) ? T_FLIGHT_HOP_US + T_FLIGHT_HOP_US / 2 + T_AIR_MARGIN_US : f->flight_true); /* R37: a deadline */
        break;
    case S_ARM:
        f->cam = arm_target(f, f->gesture);
        go(f, S_LOCK, T_LOCK_US);
        break;
    case S_LOCK:
        go(f, S_ARMED, T_RECHECK_US);
        f->armed_entry = f->entry;
        break;
    case S_ARMED: recheck(f, in); break;
    case S_UNLOCK:
        if (f->downgrade == G_LEAP && !f->fall_latch && !f->abort_to_idle) start_decock(f, arm_target(f, G_LEAP));
        else start_decock(f, 0);
        break;
    case S_DECOCK:
        f->cam = f->decock_target;
        if (f->fall_latch || f->safe_decock) {
            f->safe_decock = 0;
            go(f, S_SAFE_HOLD, -1);
        } else if (f->pending != G_NONE) {
            cubiq_gesture g = f->pending;
            f->pending = G_NONE;
            begin_simple(f, g, 0);
        } else if (f->redecide) {
            go(f, S_IDLE, -1); /* the caller re-decides; redirect() starts the substitute */
        } else if (f->downgrade == G_LEAP && f->cam > 0) {
            f->downgrade = G_NONE;
            f->gesture = G_LEAP;
            go(f, S_LOCK, T_LOCK_US);
        } else if (f->downgrade == G_HOP || f->downgrade == G_NUDGE) {
            cubiq_gesture g = f->downgrade;
            f->downgrade = G_NONE;
            begin_simple(f, g, f->decock_dur);
        } else {
            f->abort_to_idle = 0;
            go(f, S_IDLE, -1);
        }
        break;
    case S_FIRE: {
        f->cam = 0;
        int64_t stroke = f->gesture == G_JUMP ? T_JUMP_STROKE_US : T_LEAP_STROKE_US;
        f->flight_nom = f->gesture == G_JUMP ? (f->range_mm >= 200 ? T_FLIGHT_J200_US : T_FLIGHT_J150_US)
                                             : leap_flight_nom(f);
        f->flight_true = in->flight_us > 0 ? in->flight_us : f->flight_nom;
        f->liftoff = f->t + stroke;
        f->overrun = 0;
        if (uses_air(f)) { /* R36: over when the sensor says so; this is only the deadline */
            go(f, S_FLIGHT, stroke + f->flight_nom + f->flight_nom / 2 + T_AIR_MARGIN_US);
            break;
        }
        go(f, S_FLIGHT, stroke + f->flight_true);
        break;
    }
    case S_FLIGHT:
        if (uses_air(f)) { /* R36: the deadline has passed without a landing */
            if (f->air->phase == AIR_HIT && !f->overrun) { /* just touched something: one more look, once */
                f->overrun = 1;
                f->end = f->t + f->air->cfg.land_us + 1000;
            } else if (f->air->phase == AIR_FLY && f->air->free_t >= 0) { /* weightless now: falling, touched or not */
                f->fall_latch = 1;
                clear_g12(f);
                f->reason = "flight_overrun";
                go(f, S_SAFE_HOLD, -1);
            } else { /* never left the table, or was caught: nothing to learn from */
                f->reason = cubiq_air_left(f->air) ? "touched_in_flight" : "no_liftoff";
                go(f, S_LAND, 0);
            }
            break;
        }
        if (in->airborne) {
            if (!f->overrun) { /* F97: not down yet. Wait to 1.5x nominal, then it is a fall. */
                f->overrun = 1;
                f->end = f->liftoff + f->flight_nom + f->flight_nom / 2;
                if (f->end <= f->t) f->end = f->t + 1;
            } else {
                f->fall_latch = 1;
                clear_g12(f);
                f->reason = "flight_overrun";
                go(f, S_SAFE_HOLD, -1);
            }
            break;
        }
        land_g12(f, in, f->t - f->liftoff);
        go(f, S_LAND, 0);
        break;
    case S_LAND:
        if (f->gesture == G_LEAP || f->gesture == G_JUMP) go(f, S_RESET, T_RESET_US);
        else if (in->tip_ddeg > TIP_RECOVER_DDEG) { f->recover_n = 1; go(f, S_RECOVER, T_RECOVER_US); }
        else go(f, S_IDLE, -1);
        break;
    case S_RESET:
        if (!in->sleeve_ok) go(f, S_SAFE_HOLD, -1);
        else if (in->tip_ddeg > TIP_RECOVER_DDEG) { f->recover_n = 1; go(f, S_RECOVER, T_RECOVER_US); }
        else go(f, S_IDLE, -1);
        break;
    case S_RECOVER:
        if (in->tip_ddeg <= TIP_RECOVER_DDEG) go(f, S_IDLE, -1);
        else if (f->recover_n < RECOVER_MAX) { f->recover_n++; go(f, S_RECOVER, T_RECOVER_US); }
        else go(f, S_SAFE_HOLD, -1);
        break;
    default: f->end = -1; break; /* IDLE, SAFE_HOLD: open-ended */
    }
}

/* inputs at f->t. Returns 1 if the state changed. */
static int preempt(cubiq_fsm *f, const cubiq_inputs *in) {
    cubiq_state s = f->state;
    int ballistic = s == S_HOP_STROKE || s == S_FIRE || s == S_FLIGHT || s == S_LAND;
    if (s == S_SAFE_HOLD && (in->fall || in->lifted)) f->calm_t = f->t;
    if (in->fall && !ballistic) { /* F97: masked while ballistic */
        if (!f->fall_latch) {
            f->fall_latch = 1;
            clear_g12(f); /* G8 clears the G12 record (R11 D58) */
        }
        switch (s) {
        case S_IDLE:
        case S_PRECHARGE:
        case S_RESET:
        case S_RECOVER: go(f, S_SAFE_HOLD, -1); return 1;
        case S_ARM: /* motor stop; the worm self-locks where it is (R08 F57) */
            f->cam = f->cam_entry + (f->t - f->entry);
            go(f, S_SAFE_HOLD, -1);
            return 1;
        case S_LOCK:
        case S_ARMED: f->waiting = 0; go(f, S_UNLOCK, T_UNLOCK_US); return 1; /* reverse only */
        case S_DECOCK:
            if (f->decock_target > 0) { /* a partial decock becomes a full one */
                f->decock_target = 0;
                f->decock_dur = f->cam_entry;
                f->end = f->entry + f->cam_entry;
                if (f->end < f->t) f->end = f->t;
            }
            return 0;
        default: return 0; /* SETTLE/NUDGE finish (<= 2 s, no stored energy); UNLOCK continues */
        }
    }
    if (in->fall) return 0;
    if (s == S_SAFE_HOLD && f->end < 0 && f->cam > 0 &&
        (in->imu_still || (f->hold_relax_us > 0 && f->t - f->calm_t >= f->hold_relax_us))) { /* F96; R39 D162 */
        f->safe_decock = 1;
        start_decock(f, 0);
        return 1;
    }
    if (in->lifted && (s == S_ARM || s == S_LOCK || s == S_ARMED)) { /* G7: never fire in a hand */
        f->reason = "G7_lifted";
        f->abort_to_idle = 1;
        f->waiting = 0;
        if (s == S_ARM) { f->cam = f->cam_entry + (f->t - f->entry); start_decock(f, 0); }
        else go(f, S_UNLOCK, T_UNLOCK_US);
        return 1;
    }
    if (in->qi_lost && f->plan.pad_credit && !f->qi_handled && (s == S_ARM || s == S_LOCK || s == S_ARMED)) {
        f->qi_handled = 1;
        f->redecide = 1; /* the pad credit is gone: the contract must decide again */
        f->reason = "pad_lost";
        f->waiting = 0;
        if (s == S_ARM) { f->cam = f->cam_entry + (f->t - f->entry); start_decock(f, 0); }
        else go(f, S_UNLOCK, T_UNLOCK_US);
        return 1;
    }
    if (s == S_ARMED && f->waiting && in->imu_still) { recheck(f, in); return f->state != S_ARMED; }
    if (s == S_ARMED && f->waiting && in->free_ahead_mm < runway(f, f->gesture)) { recheck(f, in); return 1; }
    if (s == S_FLIGHT && uses_air(f)) {
        if (f->air->phase != AIR_DONE) return 0;
        cubiq_inputs m = *in;
        m.pitch_rate_mdps = cubiq_air_rate_mdps(f->air);
        m.gyro_sat = f->air->saturated;
        m.contact = f->air->contact;
        land_g12(f, &m, cubiq_air_flight_us(f->air));
        go(f, S_LAND, 0);
        return 1;
    }
    if (s == S_FLIGHT && f->overrun && !in->airborne) { /* came down late: land, G12 refuses the time */
        land_g12(f, in, f->t - f->liftoff);
        go(f, S_LAND, 0);
        return 1;
    }
    return 0;
}

void cubiq_fsm_poll(cubiq_fsm *f, const cubiq_inputs *in, int64_t now) {
    if (now < f->t) now = f->t;
    for (int guard = 0; guard < 256; guard++) {
        if (f->end >= 0 && f->end <= now) {
            f->t = f->end;
            cubiq_state before = f->state;
            int64_t end_before = f->end;
            complete(f, in);
            if (f->state == before && f->end == end_before) f->end = -1; /* no progress: stop */
            continue;
        }
        f->t = now;
        if (!preempt(f, in)) break;
    }
}
