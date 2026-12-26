/* CUBIQ(tm) — G12 pitch self-check. Spec in cubiq_g12.h and R12 §02. */
#include "cubiq_g12.h"

#include <stddef.h>

static const int64_t T_NOM_US[3] = {CUBIQ_G12_T_LEAP_US, CUBIQ_G12_T_J150_US, CUBIQ_G12_T_J200_US};

void cubiq_g12_reset(cubiq_g12 *g) {
    for (int i = 0; i < CUBIQ_G12_N; i++) g->q[i] = 0;
    g->head = 0;
    g->count = 0;
}

cubiq_g12_result cubiq_g12_record(cubiq_g12 *g, cubiq_g12_flight kind, int32_t rate_mdps,
                                  int64_t flight_us, int saturated, int contact) {
    if ((int)kind < 0 || (int)kind > 2 || flight_us <= 0) return G12_REFUSED_ARG;
    int64_t nom = T_NOM_US[kind];
    /* +-15 % window, integer: 0.85*nom <= t <= 1.15*nom */
    if (flight_us * 100 < nom * 85 || flight_us * 100 > nom * 115) return G12_REFUSED_FLIGHT_TIME;
    if (contact) return G12_REFUSED_CONTACT;
    int32_t q;
    if (saturated) {
        q = CUBIQ_G12_Q_SATURATED;
    } else {
        int64_t r = rate_mdps < 0 ? -(int64_t)rate_mdps : (int64_t)rate_mdps; /* INT32_MIN safe */
        int64_t v = r * CUBIQ_G12_T_LEAP_US / flight_us; /* r < 2^31, T < 2^18: no overflow */
        q = v > INT32_MAX ? INT32_MAX : (int32_t)v;
    }
    g->q[g->head] = q;
    g->head = (uint8_t)((g->head + 1) % CUBIQ_G12_N);
    if (g->count < CUBIQ_G12_N) g->count++;
    return G12_ACCEPTED;
}

int32_t cubiq_g12_allowed_mm(const cubiq_g12 *g, const char **reason, int32_t *worst_mdps) {
    if (g->count < CUBIQ_G12_N) {
        if (reason) *reason = "G12_pitch_unverified";
        if (worst_mdps) *worst_mdps = -1;
        return 0;
    }
    int32_t worst = 0;
    for (int i = 0; i < CUBIQ_G12_N; i++)
        if (g->q[i] > worst) worst = g->q[i];
    if (worst_mdps) *worst_mdps = worst;
    if (reason) *reason = NULL;
    if (worst <= CUBIQ_G12_Q200_MDPS) return 200;
    if (worst <= CUBIQ_G12_Q150_MDPS) return 150;
    if (reason) *reason = "G12_pitch_over_limit";
    return 0;
}

/* ---- v0.2 draft, two-sided (R33). Values: scripts/cubiq-r33-two-sided.py part 3, rounded inward to 1 deg/s. */
const cubiq_g12s_window CUBIQ_G12S_WINDOW[3][2] = {
    {{16000, 66000}, {29000, 60000}},   /* LEAP */
    {{-18000, 69000}, {-4000, 51000}},  /* JUMP 150 */
    {{-27000, 59000}, {-12000, 51000}}, /* JUMP 200 */
};
const int32_t CUBIQ_G12S_FLIGHT_US[3][2] = {{90000, 128000}, {190000, 250000}, {220000, 288000}};

void cubiq_g12s_reset(cubiq_g12s *g) {
    for (int i = 0; i < CUBIQ_G12_N; i++) {
        g->rate[i] = 0;
        g->range_mm[i] = 0;
    }
    g->head = 0;
    g->count = 0;
}

static int inside(int32_t v, cubiq_g12s_window w) { return v >= w.lo_mdps && v <= w.hi_mdps; }

cubiq_g12_result cubiq_g12s_record(cubiq_g12s *g, cubiq_g12_flight kind, int32_t rate_mdps, int64_t flight_us,
                                   int saturated, int contact) {
    if ((int)kind < 0 || (int)kind > 2 || flight_us <= 0) return G12_REFUSED_ARG;
    if (contact) return G12_REFUSED_CONTACT;
    uint8_t mm = 0;
    if (!saturated && inside(rate_mdps, CUBIQ_G12S_WINDOW[kind][0]))
        mm = inside(rate_mdps, CUBIQ_G12S_WINDOW[kind][1]) ? 200 : 150;
    if (flight_us < CUBIQ_G12S_FLIGHT_US[kind][0] || flight_us > CUBIQ_G12S_FLIGHT_US[kind][1]) {
        if (mm > 0) return G12_REFUSED_FLIGHT_TIME; /* odd length, sound spin: proves nothing */
        /* odd length AND bad spin: a slipping tip looks like this. It must count against the cube. */
    }
    g->rate[g->head] = rate_mdps;
    g->range_mm[g->head] = mm;
    g->head = (uint8_t)((g->head + 1) % CUBIQ_G12_N);
    if (g->count < CUBIQ_G12_N) g->count++;
    return G12_ACCEPTED;
}

int32_t cubiq_g12s_allowed_mm(const cubiq_g12s *g, const char **reason) {
    int32_t mm = 200;
    if (g->count < CUBIQ_G12_N) {
        if (reason) *reason = "G12_pitch_unverified";
        return 0;
    }
    for (int i = 0; i < CUBIQ_G12_N; i++)
        if (g->range_mm[i] < mm) mm = g->range_mm[i];
    if (reason) *reason = mm > 0 ? NULL : "G12_pitch_outside_window";
    return mm;
}
