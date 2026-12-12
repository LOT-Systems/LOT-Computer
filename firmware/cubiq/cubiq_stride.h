/*
 * CUBIQ(tm) Quantum Cube — v.2 stride and finish, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R20.md §02-§05 (F169-F175).
 *
 * R19 §12 asked two questions the planner (cubiq_nav, R19) left open:
 *   1. The FSM has no 20 mm swing-hop gesture; LEAP is 40 mm. Can a traverse walk on LEAP-length
 *      strides (one gesture that already exists) and still meet the 15 mm v.2 gate?
 *   2. R19 stops when the goal is less than half a hop away. How far from the goal does the cube
 *      really stop, and should the last strides be shortened?
 *
 * This file answers both without changing cubiq_nav. cubiq_stride_plan() wraps cubiq_trav_plan():
 *   - it sets the stride length for THIS step (fixed, or re-spaced so the remaining distance divides
 *     into equal strides no longer than the nominal one: the "finish", F171);
 *   - it derives the stride's flight time (fixed launch angle: t ∝ sqrt(length)) and from it the
 *     turn limit of that flight (R16 yaw limit, R17 energy budget, the gesture's policy cap);
 *   - it calls cubiq_trav_plan() with those numbers. Every R19 rule (corridor, heading, prediction,
 *     pivot) is the R19 code, unchanged.
 * Spring energy is a cam position (R12 F96), so a shorter stride is a lower cam level, not a new part.
 *
 * Pure. No state, no malloc, no recursion, no floating point.
 */
#ifndef CUBIQ_STRIDE_H
#define CUBIQ_STRIDE_H

#include <stdint.h>

#include "cubiq_nav.h"

typedef struct {
    int32_t stride_um;      /* nominal stride: 20,000 (swing-hop, R04) or 40,000 (LEAP length, R01) */
    int64_t flight_us;      /* nominal flight of that stride: 84,000 (R10) or 117,743 (FSM LEAP) */
    int32_t cap_mdeg;       /* gesture policy cap on the turn (LEAP: YAW_LEAP_CAP_MDEG 9,900; else 0 = none) */
    int64_t budget_uj;      /* R17 per-flight turn budget (466,250) */
    int32_t km_unm;         /* R17 motor constant (2,800) */
    int32_t min_um;         /* shortest stride the cam throws reliably (EST 8,000; B62 measures) */
    uint8_t finish;         /* 0: R19 arrival (goal - x < stride / 2); 1: re-spaced finish (F171) */
    uint8_t fsm_clock;      /* R22 D113 (F188): 1 = every flight is cubiq_fsm_stride_flight_us(length), the clock
                             * that fires the stride; flight_us is then that clock at stride_um. 0 = R20 */
} cubiq_stride_cfg;

typedef struct {
    cubiq_trav_step step;   /* the R19 planner's answer for this stride */
    int32_t stride_um;      /* length to throw (0 unless step.act == TRAV_SWING) */
    int64_t flight_us;      /* that stride's nominal flight */
    int32_t limit_mdeg;     /* the turn one such flight can make */
} cubiq_stride_step;

cubiq_stride_cfg cubiq_stride_swing(void);  /* 20 mm swing-hop, R19 arrival */
cubiq_stride_cfg cubiq_stride_leap(void);   /* 40 mm LEAP-length stride, R19 arrival */
/* R22 D113 (F188): the 20 mm swing on the FSM's clock: flight = cubiq_fsm_stride_flight_us(20 mm) = 83,257 us,
 * not the R10 84,000 us. Everything else as cubiq_stride_swing(). */
cubiq_stride_cfg cubiq_stride_swing_fsm(void);

/* Flight time of a stride of length um, at the same launch angle as the nominal stride. */
int64_t cubiq_stride_flight_us(const cubiq_stride_cfg *s, int32_t um);
/* Turn limit of one flight of flight_us under s: min(yaw physics, energy budget, policy cap). */
int32_t cubiq_stride_limit_mdeg(const cubiq_stride_cfg *s, int64_t flight_us);

/* R22 D114 b (F187): the turn floor. The shortest stride in [s->min_um, s->stride_um] whose flight (by
 * cubiq_stride_flight_us) carries a turn of |turn_mdeg| within cubiq_stride_limit_mdeg. s->min_um if the
 * shortest stride already carries it; 0 if not even the nominal stride does (the walk must pivot). Pure,
 * O(log stride): the limit is non-decreasing in the flight and the flight in the length (checked by
 * brute force in scripts/cubiq-r22-walk-floor.py). */
int32_t cubiq_stride_floor_um(const cubiq_stride_cfg *s, int32_t turn_mdeg);

/* c: the R19 planner config (goal, gain, clip, corridor, predict, pivot). hop_um and turn_mdeg in c are
 * ignored: they come from s. x, y: position estimate. heading: the R18 estimate or NAV_HEADING_UNKNOWN. */
cubiq_stride_step cubiq_stride_plan(const cubiq_trav_cfg *c, const cubiq_stride_cfg *s, int32_t x_um,
                                    int32_t y_um, int32_t heading_mdeg);

#endif
