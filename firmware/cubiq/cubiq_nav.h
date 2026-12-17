/*
 * CUBIQ(tm) Quantum Cube — v.2 traverse planner and heading tune, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R19.md §02-§04 (F161-F167).
 *
 * R18 §11 asked for two things on top of the R18 heading estimate:
 *   1. the v.2 traverse planner in C: ToF position fix -> goal bearing -> swing-hop with an aim;
 *   2. the gain and gate from a measured fix sigma, so D94 / D96 become one setting.
 *
 * The planner is a pure function. It owns no state, commands nothing, and does not touch cubiq_loop:
 * the caller (the v.2 traverse driver, R20) turns its answer into cubiq_loop_heading_target() and a
 * swing-hop or an in-place HOP. cubiq_loop.c is unchanged in R19 (F166).
 *
 * Frame: the track runs from the cube's start point along +x to the goal. y is cross-track, + to the
 * left. Headings are relative to the track, mdeg, (-180000, 180000], + counter-clockwise from above.
 * Distances are micrometres.
 *
 * THE LAG (F162). The wheel turns the cube only in flight (R10 F82). The launch direction of a hop is
 * the heading at lift-off, so a turn made during hop k aims hop k+1, not hop k. R04-R10 applied the aim
 * to the same hop it was computed for. The planner therefore predicts where THIS hop will land and aims
 * the NEXT one from there.
 *
 * No malloc, no recursion, no floating point.
 */
#ifndef CUBIQ_NAV_H
#define CUBIQ_NAV_H

#include <stdint.h>

#define NAV_HEADING_UNKNOWN INT32_MIN /* == CUBIQ_HEADING_UNKNOWN */

/* ---------------------------------------------------------------- integer trigonometry (CORDIC) */

/* sin and cos of an angle in mdeg (any value), Q30 (1.0 = 1 << 30). |error| < 2e-7 of full scale. */
void nav_sincos_q30(int32_t mdeg, int32_t *s_q30, int32_t *c_q30);
/* atan2(y, x) in mdeg, (-180000, 180000]. 0 for (0, 0). |error| <= 2 mdeg. */
int32_t nav_atan2_mdeg(int64_t y, int64_t x);

/* ---------------------------------------------------------------- heading tune (F165, D99) */

/* From the per-fix heading noise sigma (measured by B56) and the landing slip per flight (R10, EST
 * 1044 mdeg), the steady-state Kalman gain for the R18 blend and the shove gate (4 x the innovation
 * standard deviation, R18 F157). Prior variance P solves P^2 - qP - qr = 0 (q = slip^2, r = sigma^2).
 *   gain = P / (P + r)                       ppm, 1..1,000,000 (sigma 0 -> 1,000,000 = overwrite)
 *   gate = 4 * sqrt(P + r)                   mdeg
 * Inputs are clamped to 0..30,000 mdeg. Returns 0. */
int cubiq_heading_tune(int32_t sigma_mdeg, int32_t slip_mdeg, int32_t *gain_ppm, int32_t *gate_mdeg);

/* ---------------------------------------------------------------- the planner (F161-F164) */

typedef struct {
    int32_t goal_um;        /* along-track distance from the start to the goal (> 0) */
    int32_t hop_um;         /* nominal swing-hop length (R04: 20,000) */
    int32_t gain_ppm;       /* cross-track gain of the aim law (R05: 800,000) */
    int32_t clip_mdeg;      /* largest aim off the track (R10: the 20 mm flight's turn limit, 9,900) */
    int32_t turn_mdeg;      /* largest turn one swing-hop flight can make (R10: 9,900) */
    int32_t corridor_um;    /* |y| beyond this: stop, do not hop again (the B-gate, 15,000) */
    uint8_t predict;        /* 1: aim the next hop from where this hop is predicted to land (F162) */
    uint8_t pivot;          /* 1: if the turn needed exceeds turn_mdeg, HOP in place first (F164) */
    int32_t ref_um;         /* R25 D129: the length the aim law divides by. 0 = this hop's length (R05-R24:
                             * the aim angle for a cross-track error doubles when the stride halves). > 0:
                             * a fixed length, so the steering is per millimetre travelled, not per hop. */
} cubiq_trav_cfg;

typedef enum {
    TRAV_SWING = 0,         /* swing-hop forward; during its flight, turn toward target_mdeg */
    TRAV_PIVOT,             /* HOP in place; during its flight, turn toward target_mdeg (no travel) */
    TRAV_ARRIVED,           /* within half a hop of the goal: done */
    TRAV_STOP_CORRIDOR,     /* |y| beyond the corridor: stop and report; the platform re-plans */
    TRAV_STOP_HEADING,      /* heading unknown (lifted, G7): no travel until a fix */
    TRAV_STOP_CONFIG        /* configuration out of range */
} cubiq_trav_act;

typedef struct {
    cubiq_trav_act act;
    int32_t target_mdeg;    /* heading the NEXT hop should launch on (for cubiq_loop_heading_target) */
    int32_t turn_mdeg;      /* wrap(target - heading): what the flight would have to turn, unclipped */
    int32_t pred_x_um, pred_y_um; /* where this step is predicted to leave the cube */
} cubiq_trav_step;

/* F167: the position estimate. The planner is stateless; this is the one piece of state the traverse
 * driver keeps. Between looks it dead-reckons each swing-hop along the heading estimate; each ToF look
 * pulls it part of the way (gain_ppm; 0 or >= 1,000,000 = the look overwrites it, as R04-R10 did). */
typedef struct {
    int32_t x_um, y_um;
    uint8_t valid;
    uint32_t fixes;
} cubiq_trav_est;

void cubiq_trav_est_reset(cubiq_trav_est *e);
void cubiq_trav_est_fix(cubiq_trav_est *e, int32_t x_um, int32_t y_um, int32_t gain_ppm);
/* a swing-hop of nominal length hop_um launched on heading_mdeg (the estimate); a pivot moves nothing */
void cubiq_trav_est_hop(cubiq_trav_est *e, int32_t hop_um, int32_t heading_mdeg);

cubiq_trav_cfg cubiq_trav_default(int32_t goal_um);
/* x_um, y_um: the latest position fix (ToF). heading_mdeg: the R18 estimate (or NAV_HEADING_UNKNOWN). */
cubiq_trav_step cubiq_trav_plan(const cubiq_trav_cfg *c, int32_t x_um, int32_t y_um, int32_t heading_mdeg);
const char *cubiq_trav_act_name(cubiq_trav_act a);

#endif
