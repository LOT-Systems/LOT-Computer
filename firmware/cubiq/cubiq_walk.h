/*
 * CUBIQ(tm) Quantum Cube — v.2 WALK driver, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R23.md §02-§05 (F192-F198).
 *
 * R22 §12 left the WALK driver as the last piece above the FSM. Everything beneath it existed:
 * the planner (cubiq_nav, R19), the stride and finish (cubiq_stride, R20), the stride in the FSM (R21),
 * the walk start, turn floor and one clock (R22). This file is the layer that joins them:
 *
 *   per look    cubiq_walk_fix()   blend a ToF position fix into the estimate (R19 F167)
 *               cubiq_walk_next()  pick the leg, plan the stride on that leg, band and clip the turn to
 *                                  the flight that will carry it, compute its turn floor (R22 F187)
 *   per flight  cubiq_walk_flew()  READ BACK what the FSM actually flew (a LEAP of some stride, a HOP or
 *                                  a NUDGE) into the estimate, and return the turn that flight can make
 *
 * LEGS (F193). The platform plans a walk as up to CUBIQ_WALK_LEGS_MAX straight legs (R19 D99 corridor
 * with bends). Each leg is planned by the unchanged R19 planner in its own frame (x along the leg), so
 * corridor, prediction and pivot keep their R19 meaning. Arrival on a leg that is not the last moves on
 * to the next leg in the same look.
 *
 * READ-BACK (F194). The R20 loop booked the stride it planned. Since R21 the FSM may fly a shorter
 * stride (F179), or a HOP or NUDGE instead (R08 G1_recheck). Booking the plan then moves the estimate
 * by a stride that never happened. cubiq_walk_flew() books what flew.
 *
 * BLOCKED (F196). A stride that the FSM turned into a HOP or NUDGE is a "downgrade". If it made no turn
 * (nothing useful happened), or two strides in a row are downgraded, the walk stops and reports
 * WALK_STOP_BLOCKED: the platform re-plans or waits (R22 D120). This replaces the HOP-in-place stall.
 *
 * FIXES AT REST (R29 F233, D137; off by default). The cube is at rest before every flight and can take
 * several ToF fixes there. cubiq_walk_look() collects them and hands their mean to cubiq_walk_fix() once
 * enough are in: rest_start fixes before the first flight, rest_look before every later one (0 or 1 = one
 * fix, R28 exactly). Fixes from two resting poses are never averaged: cubiq_walk_flew() drops a partial
 * set, and the caller drops it with cubiq_walk_rest_reset() if the IMU sees the cube moved. The mean
 * removes only the error that differs between fixes; an error the pose or the surface repeats stays.
 *
 * PAD REFERENCE (R30 F238; off by default). On its pad the cube sits in a recess whose place on the surface is
 * known (cfg.start). cubiq_walk_pad_look() averages pad_fixes fixes there, before the first flight; the mean
 * minus cfg.start is the error the surface repeats, and cubiq_walk_fix() subtracts it for the rest of the
 * walk. The estimate starts at cfg.start. If the difference is above pad_max_um on either axis the walk is
 * refused (WALK_STOP_SURFACE). cfg.start must NOT come from this cube's own ToF: the difference would then
 * be 0 whatever the error. It helps only while the error elsewhere resembles the error at the pad.
 *
 * Pure apart from the cubiq_walk state the caller owns. No malloc, no recursion, no floating point.
 * Frame: world, micrometres; headings mdeg, (-180000, 180000], + counter-clockwise from above.
 */
#ifndef CUBIQ_WALK_H
#define CUBIQ_WALK_H

#include <stdint.h>

#include "cubiq_contract.h"
#include "cubiq_nav.h"
#include "cubiq_stride.h"

#define CUBIQ_WALK_LEGS_MAX 4
#define CUBIQ_WALK_REST_MAX 16 /* most fixes averaged at one rest (R29) */

typedef struct {
    int32_t x_um, y_um;
} cubiq_walk_pt;

typedef struct {
    cubiq_walk_pt start;                        /* where leg 0 begins (the pad) */
    cubiq_walk_pt wp[CUBIQ_WALK_LEGS_MAX];      /* end of each leg; wp[n-1] is the goal */
    cubiq_stride_cfg stride[CUBIQ_WALK_LEGS_MAX]; /* stride per leg (one clock: swing_fsm or leap) */
    uint8_t n;                                  /* legs, 1..CUBIQ_WALK_LEGS_MAX */
    cubiq_trav_cfg trav;                        /* R19 template: gain, clip, corridor, predict, pivot */
    int32_t band_mdeg;                          /* turns inside +-band are not made (R17: 500) */
    int32_t blend_ppm;                          /* R19 F167 position blend (300,000) */
    uint8_t floor;                              /* 1: pass the R22 turn floor to the FSM */
    uint8_t readback;                           /* 1: book what flew (F194); 0: book the plan (R20 loop) */
    uint8_t blocked_stop;                       /* 1: stop on a useless or repeated downgrade (F196) */
    uint8_t rest_start;                         /* R29 D137: fixes averaged before the first flight; 0/1 = one */
    uint8_t rest_look;                          /* R29: fixes averaged before every later flight; 0/1 = one */
    uint8_t pad_fixes;                          /* R30: fixes averaged on the pad to find the surface offset; 0 = off */
    int32_t pad_max_um;                         /* R30: largest offset believed, per axis; above it: refuse */
} cubiq_walk_cfg;

typedef enum {
    WALK_STRIDE = 0,     /* throw a LEAP-gesture stride: cubiq_fsm_start_walk(stride_um, floor_um) */
    WALK_PIVOT,          /* HOP in place (R19 F164) */
    WALK_DONE,           /* arrived at the last waypoint */
    WALK_STOP_CORRIDOR,  /* off the leg's corridor: platform re-plans */
    WALK_STOP_HEADING,   /* heading unknown (G7) */
    WALK_STOP_BLOCKED,   /* F196: the FSM would not throw the stride, and nothing was gained */
    WALK_STOP_CONFIG,
    WALK_STOP_SURFACE    /* R30: on the pad, the fixes disagree with the pad's known place: do not walk */
} cubiq_walk_act;

typedef struct {
    cubiq_walk_act act;
    uint8_t leg;
    int32_t stride_um;   /* STRIDE: the length to throw */
    int32_t floor_um;    /* STRIDE: the turn floor for cubiq_fsm_start_walk (0 = none) */
    int32_t turn_mdeg;   /* the turn to ask of the yaw region during this flight: banded, clipped to the
                          * limit of the PLANNED flight (cubiq_walk_flew clips again to what flew) */
    int32_t target_mdeg; /* world heading the next launch should have (cubiq_loop_heading_target) */
    int32_t leg_heading_mdeg; /* world heading of the current leg */
} cubiq_walk_cmd;

typedef struct {
    cubiq_trav_est est;  /* world frame */
    uint8_t leg;
    uint8_t downgrades;  /* consecutive strides the FSM did not throw */
    uint8_t blocked;     /* latched WALK_STOP_BLOCKED */
    uint32_t strides, pivots, shortened, floored, nudged;
    int64_t rest_sx, rest_sy; /* R29: fixes collected at this rest, not yet in est */
    uint8_t rest_n;
    int32_t off_x_um, off_y_um; /* R30: surface offset found on the pad, subtracted from every fix */
    uint8_t pad_bad;            /* R30: latched WALK_STOP_SURFACE */
} cubiq_walk;

/* Gesture that flew, for cubiq_walk_flew. */
#define CUBIQ_WALK_FLEW_NONE (-1)

cubiq_walk_cfg cubiq_walk_default(void);
void cubiq_walk_init(cubiq_walk *w);
void cubiq_walk_fix(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um);
/* R29: one ToF fix taken at rest. Returns how many more this rest needs; 0 = est is updated, call _next. */
int cubiq_walk_look(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um);
void cubiq_walk_rest_reset(cubiq_walk *w); /* the cube moved: the fixes collected so far are void */
/* R30: one ToF fix taken in the pad recess, before the first flight. Returns how many more are needed; 0 = done
 * (or off, or the walk has already begun: nothing changes). */
int cubiq_walk_pad_look(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t x_um, int32_t y_um);
cubiq_walk_cmd cubiq_walk_next(cubiq_walk *w, const cubiq_walk_cfg *c, int32_t heading_mdeg);
/* After the FSM is at rest. flew: the gesture that reached FLIGHT (G_LEAP, G_HOP) or G_NUDGE / G_NONE /
 * CUBIQ_WALK_FLEW_NONE if nothing flew. flew_stride_um: the stride of a LEAP (0 = the full 40 mm LEAP).
 * launch_mdeg: the heading estimate at lift-off. Returns the turn the yaw region can make on the flight
 * that flew (cmd->turn_mdeg clipped to that flight's limit; 0 if nothing flew). */
int32_t cubiq_walk_flew(cubiq_walk *w, const cubiq_walk_cfg *c, const cubiq_walk_cmd *cmd, int flew,
                        int32_t flew_stride_um, int32_t launch_mdeg);
const char *cubiq_walk_act_name(cubiq_walk_act a);

#endif
