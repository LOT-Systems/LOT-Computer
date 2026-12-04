/*
 * CUBIQ(tm) Quantum Cube — FSM v0.5: the reaction-wheel turn-hop, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R16.md §02-§04 (F136-F142). Mechanism: R10 §04 (F82, D52).
 *
 * The v.2 cube turns only in the air. Its feet hold 10 mN·m of friction torque against the motor's
 * 6 mN·m (R10), so on the table the wheel cannot twist it. In flight nothing holds it: spin the wheel
 * up and back to rest relative to the body, and the body turns by (wheel angle) / ratio, where
 * ratio = (I_body + I_wheel) / I_wheel. Bang-bang at torque T over a window tau gives
 *     turn = T * tau^2 / (4 * I_body)          (R10: set by torque, not by wheel inertia)
 *
 * R16 F136: the wheel is an ORTHOGONAL REGION, not new FSM states. R10-R15 wrote "FSM v0.5 = SPIN-UP,
 * BRAKE". Putting them in the FSM table would split FLIGHT, and FLIGHT owns the overrun / fall logic
 * (R12 F97). So cubiq_fsm.c is unchanged; this region is driven by the FSM's state entries and by its
 * own poll, and it is only allowed to command torque while the FSM is ballistic.
 *
 * Invariants (checked by firmware/cubiq/cubiq_r16_test.c):
 *   Y1  torque is commanded only inside [liftoff + 10 %, liftoff + 90 %] of the NOMINAL flight, or as a
 *       brake toward zero wheel speed. Never a spin-up outside that window.
 *   Y2  with no early touchdown the wheel is back at rest (relative) by the window end.
 *   Y3  |torque| <= YAW_T_MAX_UNM < YAW_T_FRICTION_UNM: on the table a brake cannot twist the cube.
 *   Y4  SAFE_HOLD, a fall, or any non-ballistic state while the wheel turns: brake at full torque.
 *   Y5  SETTLE and NUDGE never turn (no flight). JUMP turns 0 until B57 (F139).
 *   Y6  the turn is planned on the gesture the FSM actually FIRES, after every downgrade (F138).
 * Constants marked EST are placeholders until B55-B57 measure them. No malloc, no floating point.
 */
#ifndef CUBIQ_YAW_H
#define CUBIQ_YAW_H

#include <stdint.h>

#include "cubiq_fsm.h"

/* R10 §04 mass properties, g·mm^2 (EST until MULE-2 weighs a v.2) */
#define YAW_I_BODY_GMM2 38800
#define YAW_I_WHEEL_GMM2 544
#define YAW_T_MAX_UNM 6000         /* motor torque, uN·m, EST */
#define YAW_T_FRICTION_UNM 10000   /* foot friction torque on the table (R10), uN·m, EST */
#define YAW_W_MAX_RPM 12000        /* wheel speed limit relative to the body, EST (bearing/back-EMF) */
#define YAW_WIN_START_PPM 100000   /* window start: 10 % of nominal flight after liftoff (ppm) */
#define YAW_WIN_END_PPM 900000     /* window end: 90 % (R10 "80 % of the flight") */
#define YAW_LEAP_CAP_MDEG 9900     /* R10 aim clip; F139 tumble-axis rotation keeps LEAP turns small */
#define YAW_JUMP_CAP_MDEG 0        /* F139: no turn on a JUMP until B57 measures corner landings */
#define YAW_MDEG_TO_NRAD 17453     /* 1 mdeg = 17,453.29 nrad */

#if YAW_T_MAX_UNM >= YAW_T_FRICTION_UNM
#error "Y3: the wheel must not be able to twist the cube on its feet"
#endif

typedef enum { Y_OFF, Y_PLANNED, Y_SPIN, Y_BRAKE, Y_STOP } cubiq_yaw_phase;

typedef enum {
    YAW_R_NONE = 0,
    YAW_R_DONE,          /* turned as planned */
    YAW_R_CLIPPED,       /* request above this flight's limit; the limit was turned */
    YAW_R_NO_FLIGHT,     /* gesture has no flight (SETTLE/NUDGE/NONE) */
    YAW_R_POLICY_ZERO,   /* gesture's policy cap is 0 (JUMP, F139) */
    YAW_R_SHORT,         /* touched down before the brake finished; turned less (F140) */
    YAW_R_ABORT          /* SAFE_HOLD / fall / non-ballistic state while turning */
} cubiq_yaw_reason;

typedef struct {
    cubiq_yaw_phase phase;
    int32_t request_mdeg;    /* signed: + = counter-clockwise seen from above */
    int32_t plan_mdeg;
    int32_t limit_mdeg;      /* this flight's physics limit (torque and speed) */
    int32_t torque_unm;      /* signed planned torque ON THE WHEEL; the body turns the other way (F137) */
    int64_t t_start, t_mid, t_end; /* us */
    int64_t alpha_urads2;    /* |relative angular acceleration| at the planned torque, urad/s^2 */
    /* at the moment the wheel left the planned profile (touchdown / abort), else at t_end */
    int64_t t_off;
    int64_t w_off_nrads;     /* relative wheel speed, nrad/s, signed */
    int64_t th_off_nrad;     /* relative wheel angle, nrad, signed */
    int64_t t_stop;          /* time the wheel is back at rest */
    int64_t brake_alpha_urads2;
    uint8_t touched;         /* touchdown seen while the wheel was still turning */
    int32_t achieved_mdeg;   /* body turn while airborne = rel angle at touchdown / ratio */
    int32_t td_rate_mdps;    /* body yaw rate at touchdown (scuff input, F140), signed */
    int32_t peak_rpm;
    cubiq_yaw_reason reason;
    int violations;          /* Y1-Y4 breaches seen by the region itself; must stay 0 */
    int turns, shorts, aborts;
} cubiq_yaw;

void cubiq_yaw_init(cubiq_yaw *y);
/* Ask for a turn on the NEXT flight. Kept until that flight's FLIGHT entry, then consumed. */
void cubiq_yaw_request(cubiq_yaw *y, int32_t mdeg);
/* Physics limit for one flight of nominal length flight_us: min(torque limit, speed limit), mdeg. */
int32_t cubiq_yaw_limit_mdeg(int64_t flight_us);
/* Policy cap for a gesture (Y5, F139), mdeg. */
int32_t cubiq_yaw_cap_mdeg(cubiq_gesture g);
/* Call from the FSM enter hook (chain it from the existing hook). */
void cubiq_yaw_on_enter(cubiq_yaw *y, const cubiq_fsm *f, cubiq_state s);
/* Advance to now. airborne: feet off the table (the same flag the FSM gets). Returns commanded torque,
 * uN·m, signed (0 = coast/off). */
int32_t cubiq_yaw_poll(cubiq_yaw *y, const cubiq_fsm *f, int airborne, int64_t now);
/* Model state at time t (for tests and telemetry): relative wheel speed nrad/s and angle nrad. */
void cubiq_yaw_state_at(const cubiq_yaw *y, int64_t t, int64_t *w_nrads, int64_t *th_nrad);
int32_t cubiq_yaw_body_mdeg(int64_t rel_nrad);
const char *cubiq_yaw_reason_name(cubiq_yaw_reason r);

#endif
