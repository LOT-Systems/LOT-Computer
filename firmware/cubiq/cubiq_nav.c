/*
 * CUBIQ(tm) Quantum Cube — v.2 traverse planner and heading tune (C99). See cubiq_nav.h.
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md.
 */
#include "cubiq_nav.h"

/* atan(2^-i) in microdegrees, i = 0..26 (computed once in double, then frozen here) */
static const int32_t ATAN_UDEG[27] = {
    45000000, 26565051, 14036243, 7125016, 3576334, 1789911, 895174, 447614, 223811, 111906, 55953, 27976,
    13988, 6994, 3497, 1749, 874, 437, 219, 109, 55, 27, 14, 7, 3, 2, 1};
#define CORDIC_N 27
#define CORDIC_K_Q30 652032874LL /* prod 1/sqrt(1 + 2^-2i), Q30 */

static int32_t wrap_mdeg(int64_t m) {
    m %= 360000;
    if (m < 0) m += 360000;
    if (m > 180000) m -= 360000;
    return (int32_t)m;
}

void nav_sincos_q30(int32_t mdeg, int32_t *s_q30, int32_t *c_q30) {
    int32_t a = wrap_mdeg(mdeg);
    int neg = 0;
    if (a > 90000) { a -= 180000; neg = 1; }
    else if (a < -90000) { a += 180000; neg = 1; }
    int64_t x = CORDIC_K_Q30, y = 0, z = (int64_t)a * 1000; /* udeg */
    for (int i = 0; i < CORDIC_N; i++) {
        int64_t xs = x >> i, ys = y >> i;
        if (z >= 0) { x -= ys; y += xs; z -= ATAN_UDEG[i]; }
        else { x += ys; y -= xs; z += ATAN_UDEG[i]; }
    }
    if (x > (1LL << 30)) x = 1LL << 30;
    if (y > (1LL << 30)) y = 1LL << 30;
    if (y < -(1LL << 30)) y = -(1LL << 30);
    if (neg) { x = -x; y = -y; }
    *s_q30 = (int32_t)y;
    *c_q30 = (int32_t)x;
}

static int64_t abs64(int64_t v) { return v < 0 ? -v : v; }

int32_t nav_atan2_mdeg(int64_t y, int64_t x) {
    if (x == 0 && y == 0) return 0;
    /* keep the magnitudes in a range where the shifts keep precision and nothing overflows */
    while (abs64(x) >= (1LL << 40) || abs64(y) >= (1LL << 40)) { x /= 2; y /= 2; }
    while (abs64(x) < (1LL << 38) && abs64(y) < (1LL << 38)) { x *= 2; y *= 2; }
    int64_t off = 0;
#ifndef CUBIQ_R19_MUT_ATAN_QUADRANT
    if (x < 0) { x = -x; y = -y; off = 180000000; } /* rotate by 180 deg, add it back at the end */
#endif
    int64_t z = 0;
    for (int i = 0; i < CORDIC_N; i++) {
        int64_t xs = x >> i, ys = y >> i;
        if (y > 0) { x += ys; y -= xs; z += ATAN_UDEG[i]; }
        else { x -= ys; y += xs; z -= ATAN_UDEG[i]; }
    }
    z += off;
    int64_t m = z >= 0 ? (z + 500) / 1000 : -((-z + 500) / 1000);
    return wrap_mdeg(m);
}

/* ---------------------------------------------------------------- heading tune */

static int64_t isqrt64(int64_t v) {
    if (v <= 0) return 0;
    int64_t x = v, y = (x + 1) / 2;
    while (y < x) { x = y; y = (x + v / x) / 2; }
    return x;
}

int cubiq_heading_tune(int32_t sigma_mdeg, int32_t slip_mdeg, int32_t *gain_ppm, int32_t *gate_mdeg) {
    if (sigma_mdeg < 0) sigma_mdeg = 0;
    if (sigma_mdeg > 30000) sigma_mdeg = 30000;
    if (slip_mdeg < 0) slip_mdeg = 0;
    if (slip_mdeg > 30000) slip_mdeg = 30000;
    int64_t q = (int64_t)slip_mdeg * slip_mdeg, r = (int64_t)sigma_mdeg * sigma_mdeg; /* mdeg^2 */
    int64_t P = (q + isqrt64(q * q + 4 * q * r)) / 2;  /* steady-state prior variance */
    int64_t s = P + r;
    if (s <= 0) { *gain_ppm = 1000000; *gate_mdeg = 0; return 0; }
    int64_t g = (P * 1000000 + s / 2) / s;
    if (g < 1) g = 1;
    if (g > 1000000) g = 1000000;
    *gain_ppm = (int32_t)g;
    *gate_mdeg = (int32_t)(4 * isqrt64(s));
    return 0;
}

/* ---------------------------------------------------------------- the planner */

void cubiq_trav_est_reset(cubiq_trav_est *e) {
    e->x_um = e->y_um = 0;
    e->valid = 0;
    e->fixes = 0;
}

static int32_t blend(int32_t est, int32_t fix, int32_t gain_ppm) {
    return (int32_t)((int64_t)est + ((int64_t)fix - est) * gain_ppm / 1000000);
}

void cubiq_trav_est_fix(cubiq_trav_est *e, int32_t x_um, int32_t y_um, int32_t gain_ppm) {
    e->fixes++;
    if (!e->valid || gain_ppm <= 0 || gain_ppm >= 1000000) {
        e->x_um = x_um;
        e->y_um = y_um;
        e->valid = 1;
        return;
    }
    e->x_um = blend(e->x_um, x_um, gain_ppm);
    e->y_um = blend(e->y_um, y_um, gain_ppm);
}

void cubiq_trav_est_hop(cubiq_trav_est *e, int32_t hop_um, int32_t heading_mdeg) {
    if (!e->valid || heading_mdeg == NAV_HEADING_UNKNOWN) { e->valid = 0; return; }
    int32_t s, c;
    nav_sincos_q30(heading_mdeg, &s, &c);
    e->x_um = (int32_t)(e->x_um + (((int64_t)hop_um * c) >> 30));
    e->y_um = (int32_t)(e->y_um + (((int64_t)hop_um * s) >> 30));
}

cubiq_trav_cfg cubiq_trav_default(int32_t goal_um) {
    cubiq_trav_cfg c;
    c.goal_um = goal_um;
    c.hop_um = 20000;
    c.gain_ppm = 800000;
    c.clip_mdeg = 9900;
    c.turn_mdeg = 9900;
    c.corridor_um = 15000;
    c.predict = 1;
    c.pivot = 1;
    c.ref_um = 0; /* R25: unchanged aim law by default */
    return c;
}

const char *cubiq_trav_act_name(cubiq_trav_act a) {
    static const char *N[] = {"swing", "pivot", "arrived", "stop_corridor", "stop_heading", "stop_config"};
    return (a >= TRAV_SWING && a <= TRAV_STOP_CONFIG) ? N[a] : "?";
}

/* the R05 aim law: steer back toward y = 0, reaching it in about 1/gain hops; clipped to +-clip.
 * R25 F210: with ref_um > 0 it reaches y = 0 in about ref_um / gain of travel, whatever the stride. */
static int32_t aim_from(const cubiq_trav_cfg *c, int64_t y_um) {
    int64_t num = -(y_um * c->gain_ppm) / 1000000;
    int32_t a = nav_atan2_mdeg(num, c->ref_um > 0 ? c->ref_um : c->hop_um);
    if (a > c->clip_mdeg) a = c->clip_mdeg;
    if (a < -c->clip_mdeg) a = -c->clip_mdeg;
    return a;
}

cubiq_trav_step cubiq_trav_plan(const cubiq_trav_cfg *c, int32_t x_um, int32_t y_um, int32_t heading_mdeg) {
    cubiq_trav_step st;
    st.act = TRAV_STOP_CONFIG;
    st.target_mdeg = NAV_HEADING_UNKNOWN;
    st.turn_mdeg = 0;
    st.pred_x_um = x_um;
    st.pred_y_um = y_um;
    if (c->goal_um <= 0 || c->hop_um <= 0 || c->gain_ppm < 0 || c->gain_ppm > 2000000 || c->clip_mdeg < 0 ||
        c->clip_mdeg > 45000 || c->turn_mdeg < 0 || c->corridor_um <= 0 || c->ref_um < 0)
        return st;
    int64_t ay = y_um < 0 ? -(int64_t)y_um : y_um;
    if (ay > c->corridor_um) { st.act = TRAV_STOP_CORRIDOR; return st; }
    if (heading_mdeg == NAV_HEADING_UNKNOWN) { st.act = TRAV_STOP_HEADING; return st; }
    int32_t h = wrap_mdeg(heading_mdeg);
    if ((int64_t)c->goal_um - x_um < c->hop_um / 2) { st.act = TRAV_ARRIVED; return st; }

    /* F162: this hop launches on h whatever we decide now; the turn made in its flight aims the next one */
    int64_t px = x_um, py = y_um;
    if (c->predict) {
        int32_t s, co;
        nav_sincos_q30(h, &s, &co);
        px += ((int64_t)c->hop_um * co) >> 30;
#ifdef CUBIQ_R19_MUT_PREDICT_SIGN
        py -= ((int64_t)c->hop_um * s) >> 30;
#else
        py += ((int64_t)c->hop_um * s) >> 30;
#endif
    }
    int32_t aim = aim_from(c, py);
    int32_t e = wrap_mdeg((int64_t)aim - h);
    int64_t apy = py < 0 ? -py : py;
    int64_t ae = e < 0 ? -(int64_t)e : e;
    /* F164: a heading one flight cannot fix, or a hop predicted to leave the corridor, is a pivot: HOP in
     * place and turn, travel nothing. The aim is then computed from where the cube IS, not where it would be. */
    if (c->pivot && (ae > c->turn_mdeg || apy > c->corridor_um)) {
        int32_t a2 = aim_from(c, y_um);
        st.act = TRAV_PIVOT;
        st.target_mdeg = a2;
        st.turn_mdeg = wrap_mdeg((int64_t)a2 - h);
        st.pred_x_um = x_um;
        st.pred_y_um = y_um;
        return st;
    }
    st.act = TRAV_SWING;
    st.target_mdeg = aim;
    st.turn_mdeg = e;
    st.pred_x_um = (int32_t)px;
    st.pred_y_um = (int32_t)py;
    return st;
}
