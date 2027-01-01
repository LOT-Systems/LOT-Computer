/*
 * CUBIQ(tm) Quantum Cube — gesture state machine v0.4, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R12.md §03 (F96-F100).
 * Ports the R08 §05 FSM v0.3 state table and simulator (scripts/cubiq-r08-fsm-sim.py) from "a table
 * a script checks" to "the loop the cube runs": the table is enforced, the invariants are guards,
 * the spring is tracked as a cam position (not inferred from the state name), and inputs arrive
 * at arbitrary times.
 *
 * Changes from v0.3 (R12 §03):
 *   F96  the spring is a quantity: cam_us = motor time stored in the cam/rocker. v0.3 keyed spring
 *        energy on the state name, so f1 (fall during ARM) "ended at rest with zero spring" while the
 *        worm held the cam part-way up. v0.4: SAFE_HOLD -> DECOCK -> SAFE_HOLD once the cube is still.
 *   F97  fall detection is masked from HOP_STROKE to LAND (every flight IS free fall); a flight that
 *        overruns its nominal time by 50 % is the real fall (FLIGHT -> SAFE_HOLD).
 *   F98  v.1 JUMP path: cock to the JUMP level; on a failed re-check with room for a LEAP, decock
 *        PARTIALLY to the LEAP level and re-lock (DECOCK -> LOCK, new edge in the table).
 *   F99  G12 is consulted before ARM for a JUMP, and every LEAP/JUMP landing feeds it.
 *   F100 latency budgets for JUMP (the v.0 1.5 s budget cannot hold a 3.1 s arm).
 * Timing constants are EST (R08 §05, R10 §06); MULE-1 replaces them (B32).
 *
 * v0.6 (R21 §02-§04, D106 FSM half; F176-F181): a LEAP may carry a STRIDE.
 *   F176 a stride > 0 arms the cam to that stride's level, not the fixed LEAP level. The level
 *        scales with the apex rise (R20 §02, EST until B62); at 40 mm it IS the LEAP level.
 *   F177 the nominal flight follows the stride: T_FLIGHT_LEAP_US * sqrt(stride / 40 mm), the same
 *        integer formula as cubiq_stride_flight_us() on the LEAP config, so the planner and the FSM
 *        share one clock. F97 (fall = 1.5x nominal) and Y1 (yaw window inside the nominal) follow it.
 *   F178 the runway follows the stride: hop runway + stride, capped at the LEAP runway. Equal to the
 *        R02/R08 tables at 0 and 40 mm on and off the pad.
 *   F180 the stride is an ARGUMENT (cubiq_fsm_start_stride), not a cubiq_plan field: a new field broke the
 *        R12 driver's positional initializer under -Werror. cubiq_plan and every caller are unchanged.
 *   F179 a failed re-check on a stride first decocks PARTIALLY to the longest stride that fits
 *        (>= CUBIQ_STRIDE_MIN_UM) and re-locks: F98's JUMP -> LEAP path, generalised to the scale.
 *   The stroke time is unchanged (a linear spring's release time does not depend on its preload).
 *   stride 0 (and cubiq_fsm_start) is v0.4.1 exactly (proved by differential build in scripts/cubiq-r21-fsm-stride.py).
 *
 * v0.7 (R22 §02-§03, D114 b; F185-F187): cubiq_fsm_start_walk(). A walk stride carries a turn floor and
 *   stays shortenable at 40 mm. cubiq_fsm_start and cubiq_fsm_start_stride are v0.6 exactly (proved by
 *   the R21 driver's diff, fuzz and scenarios built against both FSMs in scripts/cubiq-r22-walk-floor.py).
 *
 * v0.8 draft (R35, D154): cubiq_trim, the cube corrects its own arming from its own LEAP flight times. OFF BY DEFAULT:
 *   f->trim is NULL after cubiq_fsm_init; the integrator sets it. NULL is v0.7 exactly (scripts/cubiq-r35-trim.py runs
 *   every earlier driver on both).
 *
 * v0.9 draft (R36, D156): cubiq_air, lift-off and landing from the motion sensor. OFF BY DEFAULT: f->air is NULL after
 *   cubiq_fsm_init; the integrator sets it and feeds cubiq_air_step() every sample. NULL is v0.8 exactly.
 *   Without it a LEAP or JUMP is timed from the PLANNED lift-off and is over no earlier than the planned flight, so a short
 *   flight reads as the planned one (R36 F270). With it the times, the spin and "touched" come from the samples;
 *   in->flight_us, airborne, contact, gyro_sat and pitch_rate_mdps are not used for LEAP and JUMP. HOP is unchanged.
 *   R37: with a configuration that covers HOP (CUBIQ_AIR_R37) the end of a HOP comes from the samples too.
 * R38 (D161): timeout_nudge. A cube that found no still moment in 10 s relaxed its spring and went IDLE without moving: the
 *   signal was lost, against R03 (a guard that fails downgrades). With 1 it relaxes the spring, then gives a NUDGE. 0 = as before.
 * R39 (D162): hold_relax_us. After a fall the spring is relaxed once the cube is still (F96); on a floor that never stops
 *   moving it stayed wound for good. With a value > 0 it is also relaxed after that long in SAFE_HOLD without a fall and
 *   without being lifted. 0 = as before.
 */
#ifndef CUBIQ_FSM_H
#define CUBIQ_FSM_H

#include <stdint.h>

#include "cubiq_air.h"
#include "cubiq_contract.h"
#include "cubiq_g12.h"

typedef enum {
    S_IDLE, S_SETTLE, S_NUDGE, S_PRECHARGE, S_HOP_STROKE, S_ARM, S_LOCK, S_ARMED, S_UNLOCK, S_DECOCK,
    S_FIRE, S_FLIGHT, S_LAND, S_RESET, S_RECOVER, S_SAFE_HOLD, S_COUNT
} cubiq_state;

/* Timing, microseconds (EST). */
#define T_SETTLE_US 2000000
#define T_NUDGE_US 600000
#define T_PRECHARGE_US 1000000
#define T_HOP_STROKE_US 12100
#define T_LOCK_US 110000
#define T_UNLOCK_US 110000
#define T_RECHECK_US 50000
#define T_FIRE_US 56000
#define T_RESET_US 200000
#define T_RECOVER_US 300000
#define T_ARMED_MAX_US 10000000
#define T_LEAP_STROKE_US 10800
#define T_JUMP_STROKE_US 15300    /* 10 mm rod at 1.30 m/s (R10 §06) */
#define T_FLIGHT_HOP_US 90305     /* 10 mm rise */
#define T_FLIGHT_LEAP_US 117743   /* 17 mm rise (R08 FSM v0.3) */
#define T_FLIGHT_J150_US 230148
#define T_FLIGHT_J200_US 265752
#define T_ARM_LEAP_V0_US 1100000  /* v.0 snail cam, 43 mJ */
#define T_ARM_LEAP_V1_US 1000000  /* v.1 rocker cocked to the LEAP level, EST */
#define T_ARM_J150_US 3100000     /* R10 §06: 2.8-3.4 s */
#define T_ARM_J200_US 4100000     /* R10 §06: 3.7-4.5 s */
#define T_AIR_MARGIN_US 30000     /* v0.9: late release + the detector's own delay, on top of 1.5x nominal */
#define TIP_RECOVER_DDEG 250      /* R03: RECOVER above 25 deg */
#define RECOVER_MAX 2
#define CUBIQ_STRIDE_LEAP_UM 40000 /* the LEAP's own length: a stride of this length IS a LEAP */
#define CUBIQ_STRIDE_MIN_UM 8000   /* shortest stride the cam throws reliably (R20 D108, EST until B62) */

typedef struct {
    uint8_t fall;            /* free-fall confirmed (R06: >= 150 ms) */
    uint8_t lifted;          /* G7: in a hand / not on a surface */
    uint8_t qi_lost;         /* pad link lost: pad credit withdrawn */
    uint8_t imu_still;
    uint8_t sleeve_ok;       /* RESET: sleeve flush (B27) */
    uint8_t airborne;        /* still in the air (touchdown not detected) */
    uint8_t contact;         /* touched in flight */
    uint8_t gyro_sat;
    int32_t free_ahead_mm;   /* ToF runway ahead, at the ARMED re-check */
    int32_t tip_ddeg;        /* tilt from level, 0.1 deg */
    int32_t pitch_rate_mdps; /* mean gyro pitch rate over the flight */
    int64_t flight_us;       /* true ballistic flight time; 0 = nominal */
} cubiq_inputs;

typedef struct {
    cubiq_gesture gesture;
    int32_t range_mm;        /* JUMP only: 150 or 200 */
    uint8_t v1;              /* device is a v.1 (rocker, JUMP-capable) */
    uint8_t pad_credit;      /* the decision relied on the home-pad credit (R08 §06) */
    int32_t runway_hop_mm, runway_leap_mm, runway_jump_mm;
} cubiq_plan;

#define CUBIQ_TRACE_MAX 96

/* ---- self-correction (R34 F261, R35). A strong spring keeps the cube in the air longer; flight time^2 follows energy.
 *   strength of this unit = median over the last 5 usable LEAPs of (flight / usual)^2 / (correction used for that LEAP)
 *   correction            = 1 / strength, limited to [lo_ppm, hi_ppm]; 1 with fewer than 5
 * A LEAP is usable only with a sound spin. That is a safety rule: a slipping tip also shortens the flight, and a cube
 * that mistook it for a weak spring would arm harder and roll (R35 F266). All values are simulated, 25 deg plunger. */
#define CUBIQ_TRIM_N 5
#define CUBIQ_TRIM_ONE 1000000
typedef struct {
    int32_t usual_us;                 /* LEAP flight of the median cube */
    int32_t min_us, max_us;           /* a flight outside is not a clean LEAP */
    int32_t spin_lo_mdps, spin_hi_mdps; /* R34 F259: the LEAP window that supports a 150 mm JUMP */
    int32_t lo_ppm, hi_ppm;           /* limits of the correction */
    int32_t j200_ppm;                 /* D155: extra factor on JUMP 200 only */
} cubiq_trim_cfg;
extern const cubiq_trim_cfg CUBIQ_TRIM_DRAFT;

typedef struct {
    cubiq_trim_cfg cfg;
    int32_t strength[CUBIQ_TRIM_N];   /* ppm */
    uint8_t head, count;
} cubiq_trim;

void cubiq_trim_init(cubiq_trim *m, const cubiq_trim_cfg *cfg); /* cfg NULL = CUBIQ_TRIM_DRAFT */
/* used_ppm: the correction in force on this LEAP. Returns 1 if the flight was recorded, 0 if ignored. */
int cubiq_trim_record(cubiq_trim *m, int32_t used_ppm, int32_t rate_mdps, int64_t flight_us, int saturated, int contact);
int32_t cubiq_trim_ppm(const cubiq_trim *m);

typedef struct cubiq_fsm cubiq_fsm;
typedef void (*cubiq_enter_hook)(void *ctx, cubiq_fsm *f, cubiq_state s);

struct cubiq_fsm {
    cubiq_state state;
    int64_t t, entry, end;   /* end < 0: open-ended */
    int64_t cam, cam_entry, decock_target, decock_dur;
    cubiq_gesture gesture;   /* the gesture being executed (after any downgrade) */
    int32_t range_mm;
    int32_t stride_um;       /* v0.6: the stride being thrown now (0 = fixed LEAP level); F179 may shorten it */
    int32_t floor_um;        /* v0.7: a walk stride is never shortened below this (0 unless walk) */
    uint8_t walk;            /* v0.7: started by cubiq_fsm_start_walk (a 40 mm stride stays shortenable) */
    cubiq_plan plan;
    cubiq_gesture downgrade; /* pending substitute after UNLOCK/DECOCK */
    cubiq_gesture pending;   /* redirected gesture after a re-decide */
    uint8_t redecide, qi_handled, fall_latch, waiting, overrun, abort_to_idle, safe_decock;
    uint8_t fired, downgraded;
    int recover_n;
    int64_t armed_entry, liftoff, flight_true, flight_nom;
    int64_t first_motion;    /* -1 until the first motion */
    int64_t armed_max_seen;
    int illegal, fwd_after_fall;
    const char *reason;      /* why the FSM changed the gesture, static string or NULL */
    cubiq_g12 *g12;          /* NULL on a v.0 */
    int last_g12;            /* last cubiq_g12_result, -1 none */
    cubiq_g12s *g12s;        /* R33: NULL = off (default). Set after init: the two-sided rule replaces g12 for JUMP */
    cubiq_trim *trim;        /* R35: NULL = off (default). Set after init */
    cubiq_air *air;          /* R36: NULL = off (default). Set after init */
    uint8_t timeout_nudge;   /* R38: 0 = off (default). Set after init */
    int64_t hold_relax_us;   /* R39: 0 = off (default). Set after init */
    int64_t calm_t;          /* R39: SAFE_HOLD entered, or last fall or lift seen in it */
    int32_t trim_ppm;        /* correction frozen at the start of the gesture; CUBIQ_TRIM_ONE when off */
    cubiq_enter_hook hook;
    void *hook_ctx;
    struct { uint8_t s; int64_t t; } trace[CUBIQ_TRACE_MAX];
    int n;
};

void cubiq_fsm_init(cubiq_fsm *f, cubiq_g12 *g12, cubiq_enter_hook hook, void *ctx);
/* Start a decided gesture from IDLE. Returns 0, or -1 if refused (not IDLE, or fall latched). */
int cubiq_fsm_start(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in);
/* v0.6: the same, for a LEAP thrown as a v.2 stride of stride_um micrometres. 0 = cubiq_fsm_start exactly.
 * Ignored unless p->gesture is G_LEAP; clamped to [CUBIQ_STRIDE_MIN_UM, CUBIQ_STRIDE_LEAP_UM]; 40 mm = LEAP. */
int cubiq_fsm_start_stride(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um);
/* v0.7 (R22 §02-§03, F185-F187): a stride thrown by the WALK driver. As cubiq_fsm_start_stride, plus:
 *   - a 40 mm walk stride flies exactly as the LEAP but, unlike a LEAP, F179 may shorten it (F185);
 *   - F179 never shortens below floor_um, the shortest stride whose flight still carries the turn the
 *     walk asked for (cubiq_stride_floor_um, D114 b). Below it the stride becomes a HOP, as in R08.
 * floor_um is clamped to [CUBIQ_STRIDE_MIN_UM, the stride]. cubiq_fsm_start_stride is unchanged (F186). */
int cubiq_fsm_start_walk(cubiq_fsm *f, const cubiq_plan *p, const cubiq_inputs *in, int32_t stride_um,
                         int32_t floor_um);
/* Advance to time now (>= f->t) with the inputs as they are at now. */
void cubiq_fsm_poll(cubiq_fsm *f, const cubiq_inputs *in, int64_t now);
/* After f->redecide: the gesture the contract chose with the new state (SETTLE/NUDGE/HOP/NONE). */
void cubiq_fsm_redirect(cubiq_fsm *f, cubiq_gesture g);
/* Operator + self-test (R06 G8): SAFE_HOLD with a relaxed spring -> IDLE, fall latch cleared. */
int cubiq_fsm_self_test(cubiq_fsm *f);
int cubiq_fsm_at_rest(const cubiq_fsm *f);
const char *cubiq_state_name(cubiq_state s);
/* v0.6: nominal flight of a stride of um micrometres (F177). 0 outside [1, CUBIQ_STRIDE_LEAP_UM]. */
int64_t cubiq_fsm_stride_flight_us(int32_t um);
/* v0.6: cam level (us of motor time) of a stride; full = the LEAP level of this device (F176). */
int64_t cubiq_fsm_stride_level_us(int64_t full, int32_t um);

#endif
