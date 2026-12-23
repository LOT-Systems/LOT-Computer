/*
 * CUBIQ(tm) Quantum Cube — v.2 WALK driver (R23, F192-F198). See cubiq_walk.h.
 */
#include "cubiq_walk.h"

#include "cubiq_fsm.h" /* cubiq_fsm_stride_flight_us, T_FLIGHT_HOP_US, CUBIQ_STRIDE_LEAP_UM */

static int32_t wrap(int64_t a) {
    a %= 360000;
    if (a > 180000) a -= 360000;
    if (a <= -180000) a += 360000;
    return (int32_t)a;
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

/* a * b_q30, rounded half away from zero, without shifting a negative number (C99 6.5.7) */
static int64_t q30mul(int64_t a, int32_t b_q30) {
    int64_t p = a * b_q30;
#ifdef CUBIQ_R23_MUT_FLOOR_SHIFT
    return p >> 30;
#endif
    return p >= 0 ? (p + (1 << 29)) >> 30 : -((-p + (1 << 29)) >> 30);
}

static int32_t clip(int32_t v, int32_t lim) {
    if (lim < 0) lim = 0;
    return v > lim ? lim : v < -lim ? -lim : v;
}

cubiq_walk_cfg cubiq_walk_default(void) {
    cubiq_walk_cfg c;
    int i;
    c.start.x_um = c.start.y_um = 0;
    for (i = 0; i < CUBIQ_WALK_LEGS_MAX; i++) {
        c.wp[i].x_um = c.wp[i].y_um = 0;
        c.stride[i] = cubiq_stride_swing_fsm(); /* one clock (R22 D119) */
        c.stride[i].finish = 1;                 /* R20 F171 */
    }
    c.n = 1;
    c.trav = cubiq_trav_default(1);
    c.trav.corridor_um = 25000;                 /* R19 D103 stop line */
    c.band_mdeg = 500;
    c.blend_ppm = 300000;
    c.floor = 1;
    c.readback = 1;
    c.blocked_stop = 1;
    c.rest_start = c.rest_look = 0; /* R29 D137: off */
    c.pad_fixes = 0;                /* R30: off */
    c.pad_max_um = 15000;
    return c;
}

void cubiq_walk_init(cubiq_walk *w) {
    cubiq_trav_est_reset(&w->est);
    w->leg = 0;
    w->downgrades = 0;
    w->blocked = 0;
    w->strides = w->pivots = w->shortened = w->floored = w->nudged = 0;
    cubiq_walk_rest_reset(w);
    w->off_x_um = w->off_y_um = 0;
    w->pad_bad = 0;
}

static int32_t sat32(int64_t v) { return v > INT32_MAX ? INT32_MAX : v < -INT32_MAX ? -INT32_MAX : (int32_t)v; }

void cubiq_walk_fix(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um) {
#ifndef CUBIQ_R30_MUT_NO_OFFSET /* M28: the offset is measured and never used */
    if (w->off_x_um || w->off_y_um) {
        x_um = sat32((int64_t)x_um - w->off_x_um);
        y_um = sat32((int64_t)y_um - w->off_y_um);
    }
#endif
    cubiq_trav_est_fix(&w->est, x_um, y_um, c->blend_ppm);
}

void cubiq_walk_rest_reset(cubiq_walk *w) {
    w->rest_sx = w->rest_sy = 0;
    w->rest_n = 0;
}

/* s / n, rounded half away from zero, n > 0 */
static int32_t mean(int64_t s, int32_t n) {
    return (int32_t)(s >= 0 ? (s + n / 2) / n : -((-s + n / 2) / n));
}

int cubiq_walk_look(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um) {
    int need = w->est.valid ? c->rest_look : c->rest_start;
#ifdef CUBIQ_R29_MUT_START_ONE /* M26: the first look takes one fix whatever the config says */
    if (!w->est.valid) need = 1;
#endif
    if (need < 1) need = 1;
    if (need > CUBIQ_WALK_REST_MAX) need = CUBIQ_WALK_REST_MAX;
    w->rest_sx += x_um;
    w->rest_sy += y_um;
    w->rest_n++;
    if (w->rest_n < need) return need - w->rest_n;
    cubiq_walk_fix(w, c, mean(w->rest_sx, w->rest_n), mean(w->rest_sy, w->rest_n));
    cubiq_walk_rest_reset(w);
    return 0;
}

int cubiq_walk_pad_look(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um) {
    int need = c->pad_fixes;
    int64_t ox, oy;
    if (need < 1 || w->est.valid || w->pad_bad) return 0;
    if (need > CUBIQ_WALK_REST_MAX) need = CUBIQ_WALK_REST_MAX;
    w->rest_sx += x_um;
    w->rest_sy += y_um;
    w->rest_n++;
    if (w->rest_n < need) return need - w->rest_n;
    ox = (int64_t)mean(w->rest_sx, w->rest_n) - c->start.x_um;
    oy = (int64_t)mean(w->rest_sy, w->rest_n) - c->start.y_um;
    cubiq_walk_rest_reset(w);
#ifndef CUBIQ_R30_MUT_NO_LIMIT /* M29: any offset is believed */
    if (ox > c->pad_max_um || ox < -(int64_t)c->pad_max_um || oy > c->pad_max_um || oy < -(int64_t)c->pad_max_um) {
        w->pad_bad = 1;
        return 0;
    }
#endif
    w->off_x_um = sat32(ox);
    w->off_y_um = sat32(oy);
    cubiq_trav_est_fix(&w->est, c->start.x_um, c->start.y_um, c->blend_ppm); /* the first fix overwrites */
    return 0;
}

static cubiq_walk_pt leg_from(const cubiq_walk_cfg *c, int k) { return k ? c->wp[k - 1] : c->start; }

cubiq_walk_cmd cubiq_walk_next(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t heading_mdeg) {
    cubiq_walk_cmd o;
    o.act = WALK_STOP_CONFIG;
    o.leg = w->leg;
    o.stride_um = o.floor_um = o.turn_mdeg = 0;
    o.target_mdeg = heading_mdeg;
    o.leg_heading_mdeg = 0;
    if (c->n < 1 || c->n > CUBIQ_WALK_LEGS_MAX) return o;
    if (w->pad_bad) { o.act = WALK_STOP_SURFACE; return o; }
    if (w->blocked) { o.act = WALK_STOP_BLOCKED; return o; }
    if (heading_mdeg == NAV_HEADING_UNKNOWN || !w->est.valid) { o.act = WALK_STOP_HEADING; return o; }
    while (w->leg < c->n) {
        cubiq_walk_pt a = leg_from(c, w->leg), b = c->wp[w->leg];
        int64_t lx = (int64_t)b.x_um - a.x_um, ly = (int64_t)b.y_um - a.y_um;
        uint64_t len = isqrt64((uint64_t)(lx * lx + ly * ly));
        const cubiq_stride_cfg *s = &c->stride[w->leg];
        if (len == 0 || len > 0x7fffffff) return o;
        int32_t th = nav_atan2_mdeg(ly, lx), sn, cs;
        int64_t dx = (int64_t)w->est.x_um - a.x_um, dy = (int64_t)w->est.y_um - a.y_um;
        int32_t xl, yl;
#ifndef CUBIQ_R23_MUT_FLOOR_SHIFT /* M25: the R23 draft: CORDIC and >> 30 (floors negatives) on every leg */
        if (ly == 0 && lx > 0) { /* F197: an axis leg is the R19 frame exactly (CORDIC sin 0 = 36, not 0) */
            th = 0;
            xl = (int32_t)dx;
            yl = (int32_t)dy;
        } else
#endif
        {
            nav_sincos_q30(th, &sn, &cs);
            xl = (int32_t)(q30mul(dx, cs) + q30mul(dy, sn));
            yl = (int32_t)(q30mul(dy, cs) - q30mul(dx, sn));
        }
        cubiq_trav_cfg tc = c->trav;
        tc.goal_um = (int32_t)len;
        cubiq_stride_step st = cubiq_stride_plan(&tc, s, xl, yl, wrap((int64_t)heading_mdeg - th));
        o.leg = w->leg;
        o.leg_heading_mdeg = th;
        if (st.step.act == TRAV_ARRIVED) {
            if (w->leg + 1 < c->n) { w->leg++; continue; } /* F193: next leg, same look */
            o.act = WALK_DONE;
            return o;
        }
        o.target_mdeg = wrap((int64_t)st.step.target_mdeg + th);
        int32_t u = st.step.turn_mdeg;
        if (u <= c->band_mdeg && u >= -c->band_mdeg) u = 0;
        switch (st.step.act) {
        case TRAV_SWING:
            o.act = WALK_STRIDE;
            o.stride_um = st.stride_um;
            o.turn_mdeg = clip(u, st.limit_mdeg);
            /* F195: the floor of the turn this stride carries. Never above the stride (u <= its limit). */
            o.floor_um = c->floor && o.turn_mdeg ? cubiq_stride_floor_um(s, o.turn_mdeg) : 0;
            return o;
        case TRAV_PIVOT:
            o.act = WALK_PIVOT;
            o.turn_mdeg = clip(u, cubiq_stride_limit_mdeg(s, T_FLIGHT_HOP_US));
            return o;
        case TRAV_STOP_CORRIDOR: o.act = WALK_STOP_CORRIDOR; return o;
        case TRAV_STOP_HEADING: o.act = WALK_STOP_HEADING; return o;
        default: o.act = WALK_STOP_CONFIG; return o;
        }
    }
    o.act = WALK_DONE;
    return o;
}

int32_t cubiq_walk_flew(cubiq_walk *w, const cubiq_walk_cfg *c, const cubiq_walk_cmd *cmd, int flew,
                        int32_t flew_stride_um, int32_t launch_mdeg) {
    const cubiq_stride_cfg *s = &c->stride[cmd->leg < c->n ? cmd->leg : 0];
    int32_t lim = 0;
#ifndef CUBIQ_R29_MUT_KEEP_REST /* M27: a partial set survives the flight and mixes two poses */
    cubiq_walk_rest_reset(w);
#endif
    if (cmd->act != WALK_STRIDE && cmd->act != WALK_PIVOT) return 0;
    if (flew == G_LEAP) {
        int32_t um = flew_stride_um > 0 ? flew_stride_um : CUBIQ_STRIDE_LEAP_UM;
        if (cmd->act == WALK_STRIDE && um < cmd->stride_um) w->shortened++;
#ifndef CUBIQ_R23_MUT_NO_READBACK /* M23: book the plan whatever the flag says */
        cubiq_trav_est_hop(&w->est, c->readback ? um : cmd->stride_um, launch_mdeg);
#else
        cubiq_trav_est_hop(&w->est, cmd->stride_um, launch_mdeg);
#endif
        lim = cubiq_stride_limit_mdeg(s, cubiq_fsm_stride_flight_us(um));
        w->strides++;
        w->downgrades = 0;
        return clip(cmd->turn_mdeg, lim);
    }
    if (flew == G_HOP) lim = cubiq_stride_limit_mdeg(s, T_FLIGHT_HOP_US);
    if (cmd->act == WALK_PIVOT) {
        if (flew == G_HOP) { w->pivots++; w->downgrades = 0; return clip(cmd->turn_mdeg, lim); }
        w->nudged++; /* a pivot that could not HOP (runway < HOP runway): no turn */
        if (c->blocked_stop) w->blocked = 1;
        return 0;
    }
    /* a STRIDE the FSM did not throw (R08 G1_recheck): HOP, NUDGE or nothing */
    if (!c->readback) cubiq_trav_est_hop(&w->est, cmd->stride_um, launch_mdeg); /* R20 booking */
    if (flew == G_HOP) w->floored++;
    else w->nudged++;
    w->downgrades++;
    {
        int32_t u = flew == G_HOP ? clip(cmd->turn_mdeg, lim) : 0;
#ifndef CUBIQ_R23_MUT_NO_BLOCKED /* M24: never stop on a downgrade */
        if (c->blocked_stop && (u == 0 || w->downgrades >= 2)) w->blocked = 1; /* F196 */
#endif
        return u;
    }
}

const char *cubiq_walk_act_name(cubiq_walk_act a) {
    static const char *N[] = {"stride", "pivot", "done", "stop_corridor", "stop_heading", "stop_blocked",
                              "stop_config", "stop_surface"};
    return (unsigned)a < sizeof N / sizeof N[0] ? N[a] : "?";
}
