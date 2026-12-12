/*
 * CUBIQ(tm) Quantum Cube — v.2 stride and finish (R20, F169-F175). See cubiq_stride.h.
 */
#include "cubiq_stride.h"

#include "cubiq_fsm.h"  /* cubiq_fsm_stride_flight_us (R22 D113) */
#include "cubiq_loop.h" /* cubiq_turn_energy_limit_mdeg */
#include "cubiq_yaw.h"  /* cubiq_yaw_limit_mdeg, YAW_LEAP_CAP_MDEG */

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

cubiq_stride_cfg cubiq_stride_swing(void) {
    cubiq_stride_cfg s;
    s.stride_um = 20000;
    s.flight_us = 84000;
    s.cap_mdeg = 0;
    s.budget_uj = 466250;
    s.km_unm = 2800;
    s.min_um = 8000;
    s.finish = 0;
    s.fsm_clock = 0;
    return s;
}

cubiq_stride_cfg cubiq_stride_leap(void) {
    cubiq_stride_cfg s = cubiq_stride_swing();
    s.stride_um = 40000;
    s.flight_us = 117743; /* T_FLIGHT_LEAP_US */
    s.cap_mdeg = YAW_LEAP_CAP_MDEG;
    return s;
}

cubiq_stride_cfg cubiq_stride_swing_fsm(void) {
    cubiq_stride_cfg s = cubiq_stride_swing();
    s.flight_us = cubiq_fsm_stride_flight_us(s.stride_um); /* one clock (D113): 83,257 us at 20 mm */
    s.fsm_clock = 1;
    return s;
}

int32_t cubiq_stride_floor_um(const cubiq_stride_cfg *s, int32_t turn_mdeg) {
    int64_t need = turn_mdeg < 0 ? -(int64_t)turn_mdeg : turn_mdeg;
    if (s->stride_um <= 0 || s->flight_us <= 0 || s->min_um <= 0 || s->min_um > s->stride_um) return 0;
    if (cubiq_stride_limit_mdeg(s, cubiq_stride_flight_us(s, s->stride_um)) < need) return 0;
    int32_t lo = s->min_um, hi = s->stride_um; /* invariant: limit(hi) >= need */
    if (cubiq_stride_limit_mdeg(s, cubiq_stride_flight_us(s, lo)) >= need) return lo;
    while (hi - lo > 1) { /* limit(lo) < need <= limit(hi) */
        int32_t m = lo + (hi - lo) / 2;
        if (cubiq_stride_limit_mdeg(s, cubiq_stride_flight_us(s, m)) >= need) hi = m;
        else lo = m;
    }
    return hi;
}

int64_t cubiq_stride_flight_us(const cubiq_stride_cfg *s, int32_t um) {
    if (s->stride_um <= 0 || um <= 0) return 0;
#ifndef CUBIQ_R22_MUT_OLD_CLOCK /* M22: the swing keeps its own scaled clock (R20/R21) */
    if (s->fsm_clock) return um <= CUBIQ_STRIDE_LEAP_UM ? cubiq_fsm_stride_flight_us(um) : 0; /* F188 */
#endif
    /* t = t_nom * sqrt(um / stride); ratio in Q40, sqrt in Q20. Strides up to 2^23 um. */
    if (um > (1 << 23) || s->stride_um > (1 << 23)) return 0;
    uint64_t q = ((uint64_t)(uint32_t)um << 40) / (uint32_t)s->stride_um;
    uint64_t r = isqrt64(q); /* Q20 */
    return (int64_t)(((uint64_t)s->flight_us * r + (1u << 19)) >> 20);
}

int32_t cubiq_stride_limit_mdeg(const cubiq_stride_cfg *s, int64_t flight_us) {
    if (flight_us <= 0) return 0;
    int32_t a = cubiq_yaw_limit_mdeg(flight_us);
    int32_t b = cubiq_turn_energy_limit_mdeg(s->budget_uj, s->km_unm, flight_us);
    int32_t l = a < b ? a : b;
    if (s->cap_mdeg > 0 && s->cap_mdeg < l) l = s->cap_mdeg;
    return l;
}

cubiq_stride_step cubiq_stride_plan(const cubiq_trav_cfg *c, const cubiq_stride_cfg *s, int32_t x_um,
                                    int32_t y_um, int32_t heading_mdeg) {
    cubiq_stride_step o;
    cubiq_trav_cfg cc = *c;
    int32_t len = s->stride_um;
    o.stride_um = 0;
    o.flight_us = 0;
    o.limit_mdeg = 0;
    if (s->stride_um <= 0 || s->flight_us <= 0 || s->min_um <= 0 || s->min_um > s->stride_um) {
        cc.hop_um = 0; /* -> TRAV_STOP_CONFIG from the R19 planner */
        o.step = cubiq_trav_plan(&cc, x_um, y_um, heading_mdeg);
        return o;
    }
    if (s->finish) {
        int64_t r = (int64_t)c->goal_um - x_um;
        if (r < s->min_um / 2) {
            /* F171: within half the shortest stride (or past the goal): arrived. Corridor and heading
             * still come first, exactly as in R19: ask the planner with a goal it has already reached. */
            cc.hop_um = s->min_um;
            cc.goal_um = x_um; /* goal - x = 0 < hop / 2 -> ARRIVED unless a stop comes first */
            cc.turn_mdeg = cubiq_stride_limit_mdeg(s, cubiq_stride_flight_us(s, s->min_um));
            o.step = cubiq_trav_plan(&cc, x_um, y_um, heading_mdeg);
            return o;
        }
        /* F172: only the last two strides are re-spaced. Earlier, the nominal stride; re-spacing every
         * stride from a noisy look shortens nearly all of them and costs steering (shorter flight,
         * smaller turn limit) for nothing. */
        int64_t n = r < 2 * (int64_t)s->stride_um ? (r + s->stride_um - 1) / s->stride_um : 0;
        int64_t l = n ? (r + n / 2) / n : s->stride_um;
        if (l < s->min_um) l = s->min_um;
        if (l > s->stride_um) l = s->stride_um;
        len = (int32_t)l;
        /* r >= min/2 = the planner's own arrival line for a min stride; for len > min, r >= len > len/2 */
    }
    int64_t fl = cubiq_stride_flight_us(s, len);
    int32_t lim = cubiq_stride_limit_mdeg(s, fl);
    cc.hop_um = len;
    cc.turn_mdeg = lim;
    if (cc.clip_mdeg > lim) cc.clip_mdeg = lim;
    if (s->finish && (int64_t)cc.goal_um - x_um < len / 2) cc.goal_um = x_um + len; /* min-stride case */
    o.step = cubiq_trav_plan(&cc, x_um, y_um, heading_mdeg);
    o.limit_mdeg = lim;
    if (o.step.act == TRAV_SWING) {
        o.stride_um = len;
        o.flight_us = fl;
    }
    return o;
}
