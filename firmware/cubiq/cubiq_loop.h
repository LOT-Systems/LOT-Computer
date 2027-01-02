/*
 * CUBIQ(tm) Quantum Cube — main loop, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R13.md §02-§04 (F103-F112),
 *       docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R14.md §02-§04 (F114-F123: clock steps, bounded pass),
 *       docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R17.md §02-§04 (F145-F152: the v.2 wheel wired in).
 *       docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R18.md §02-§04 (F154-F158: blended heading, shove gate).
 *
 * R12 §10 asked for "decide() + G12 + FSM + the TTL queue as one cubiq_tick(): everything the cube
 * does except the drivers". This is that file. It owns:
 *   - the signal queue (fixed slots, wire bytes stored verbatim, decided again every time it matters)
 *   - the device clock (wall = last sync + monotonic elapsed; no sync, no decision: R11 F86)
 *   - the environment the sensors report (pad, surface, quiet hours, HUSH, vibration, ToF, level)
 *   - G4b cadence (R04): <= 1 ballistic gesture / 5 s, <= 12 LEAP / h, <= 1 gesture per class / TTL
 *   - the FSM v0.4 and the G12 record, and the re-decide the FSM asks for when the pad is lost
 *   - an uplink outbox (R09 F74: performed / downgraded / expired / ... to the operator's app only)
 *
 * decide() stays the single authority on what a signal earns (R09 F64). The loop never edits a
 * decision; it only chooses WHICH signal is decided WHEN, and what state it is decided against.
 *
 * Event-driven: a decision pass runs only when something changed (a signal arrived, the env or the
 * clock changed, the FSM came to rest) or a known deadline passed (a not_before, an expiry, a
 * cadence window). Between those, the tick costs one FSM poll.
 *
 * R37 (…-v0-R37.md, F276): the motion sensor. cubiq_loop_set_air() switches cubiq_air on for the state machine AND for the
 * wheel; cubiq_loop_imu() takes the sensor's samples. OFF BY DEFAULT: without set_air the loop is R36's exactly.
 *
 * No malloc, no recursion, no floating point. Host builds use the same file.
 */
#ifndef CUBIQ_LOOP_H
#define CUBIQ_LOOP_H

#include <stddef.h>
#include <stdint.h>

#include "cubiq_contract.h"
#include "cubiq_fsm.h"
#include "cubiq_g12.h"
#include "cubiq_json.h"
#include "cubiq_yaw.h"

#define CUBIQ_Q_N 16                        /* queue slots */
#define CUBIQ_WIRE_MAX 384                  /* longest wire signal accepted, bytes */
#define CUBIQ_ID_MAX 47
#define CUBIQ_OUT_N 64                      /* uplink outbox ring */
#define CUBIQ_HOLD_MAX_US (86400LL * 1000000) /* F107: not_before at most 24 h past the device clock */
#define CUBIQ_GAP_BALLISTIC_US 5000000LL    /* R04 G4b */
#define CUBIQ_LEAP_PER_H 12                 /* R04 G4b */
#define CUBIQ_N_CLASS 5
#define CUBIQ_GATHER_US 200000LL           /* F104b: a BLE burst lands within ~4 connection intervals */

/* Policies under study in R13. The DEFAULT is what R13 proposes (D67-D70); the others are kept so the
 * script can show what each alternative does on the same scenario. */
typedef enum { ORDER_FIFO = 0, ORDER_INTENT = 1, ORDER_RANK = 2 } cubiq_order; /* F104 */
typedef enum { PACE_CAP = 0, PACE_WAIT = 1 } cubiq_pace;       /* F105: the 5 s gap */
typedef enum { CLASS_CAP = 0, CLASS_COALESCE = 1 } cubiq_class_rule; /* F106 */
/* R14 F114-F118: what a clock sync that STEPS an already-running clock does to the queue.
 *   NAIVE    apply it (R13). A step back delays every queued signal by the step (F111).
 *   SHIFT    apply it, but no queued signal is ever decided against a clock earlier than one it has
 *            already been decided against: per slot, now = max(clock since admission)   (R13 D71 b)
 *   CONFIRM  a step > CUBIQ_STEP_SMALL_US is applied only when a second sync agrees with it within
 *            CUBIQ_STEP_AGREE_US; until then the cube keeps its own clock                (R13 D71 a) */
typedef enum { STEP_NAIVE = 0, STEP_SHIFT = 1, STEP_CONFIRM = 2 } cubiq_step;
#define CUBIQ_STEP_SMALL_US (120LL * 1000000)  /* a step of 2 min or less is drift, applied at once */
#define CUBIQ_STEP_AGREE_US (2LL * 1000000)    /* two syncs agree if they differ by 2 s or less */

typedef struct {
    cubiq_order order;
    cubiq_pace pace;
    cubiq_class_rule class_rule;
    uint8_t hold_limit;   /* F107 admission rule on/off */
    uint8_t dedupe;       /* F108 duplicate-id rule on/off */
    uint8_t gather;       /* F104b: no BALLISTIC start until CUBIQ_GATHER_US after that signal arrived */
    uint8_t step;         /* R14: cubiq_step. 0 = NAIVE = R13 behaviour */
    uint8_t pass_k;       /* R14 F119: decisions per tick in a pass. 0 = the whole pass at once (R13) */
} cubiq_policy;

/* What the sensors and the operator's settings say now. Booleans are 0/1. */
typedef struct {
    uint8_t v1;
    uint8_t pad_model_ok, pad_home_spot, pad_edge_seen;
    uint8_t surface_damped, unplaced, tof_dirty;
    uint8_t quiet_hours, hush, machine_vibration, call_live_opt_in;
    int32_t free_ahead_mm;
    int32_t level_cdeg;   /* 0.01 deg, >= 0 */
} cubiq_env;

typedef enum {
    OUT_PERFORMED,   /* a gesture started for this signal (gesture = what decide() gave) */
    OUT_REJECTED, OUT_EXPIRED,
    OUT_HELD, OUT_DEFERRED, OUT_SAFE_HOLD, /* still queued; reported once per change */
    OUT_FAULT,       /* decide() said the STATE was malformed: a loop bug */
    OUT_EVICTED,     /* queue full: this signal lost its slot (F109) */
    OUT_DUPLICATE,   /* same id already queued or performed (F108) */
    OUT_COALESCED,   /* same class already moved the cube inside its TTL (F106) */
    OUT_UNSYNCED,    /* queued while the clock is unsynced; reported once */
    OUT_DONE,        /* the FSM came to rest; gesture = what it actually did, reason = why it differed */
    OUT_CLOCK,       /* R14: a stepped sync was applied, shifted or held for confirmation (not under NAIVE) */
    OUT_N_KINDS
} cubiq_out_kind;

typedef struct {
    uint8_t kind, gesture;
    const char *reason;
    int64_t mono;
    int64_t now_us;  /* R14: the `now` decide() was given (PERFORMED); for CLOCK, the step in us */
    char id[CUBIQ_ID_MAX + 1];
    /* R17 D82: on DONE with the wheel on, what the turn did. 0 / YAW_R_NONE otherwise. */
    int32_t turn_req_mdeg, turn_mdeg, td_rate_mdps;
    uint8_t turn_reason;
} cubiq_out;

/* R17: the v.2 reaction wheel in the loop (R16 D82). Off by default; with on == 0 the loop is R14
 * byte-for-byte (F145). Values marked EST are placeholders until B55/B56 measure them. */
typedef struct {
    uint8_t on;
    int32_t km_unm;      /* wheel motor constant, uN·m/sqrt(W) (EST 2800, R16 D84) */
    int32_t budget_uj;   /* supercap energy left for a turn after the HOP stroke (F147), uJ */
    int32_t step_mdeg;   /* R16 D87: largest re-aim per flight (3000) */
    int32_t band_mdeg;   /* no turn for a heading error at or below this (EST 500) */
    /* R18 (F154-F158). Both 0 = R17 byte-for-byte: a fix overwrites the estimate, no shove gate. */
    int32_t fix_gain_ppm; /* weight of a new fix against the booked estimate, ppm; 0 or >= 1e6 = overwrite */
    int32_t shove_mdeg;   /* a fix this far from the estimate means the cube was moved (no lift seen):
                           * take the fix and re-aim, as after a lift (F149). 0 = off */
} cubiq_wheel_cfg;
#define CUBIQ_HEADING_UNKNOWN INT32_MIN

typedef struct {
    uint8_t used, last_kind, cls; /* cls: class index, or CUBIQ_N_CLASS if unknown */
    int8_t priority, intent, worth; /* worth: class default ceiling (F104) */
    uint16_t len;
    uint32_t seq;
    int64_t nb_us, exp_us;
    int64_t rx_mono;     /* when it was queued (F104b gather counts from here) */
    int64_t skew_us;     /* R14 SHIFT: how far the clock has stepped back, net, since this slot arrived */
    uint8_t restless;    /* R39: waiting for a still moment since restless_t */
    int64_t restless_t;
    char id[CUBIQ_ID_MAX + 1];
    char wire[CUBIQ_WIRE_MAX];
} cubiq_slot;

#ifndef CUBIQ_SEEN_N
#define CUBIQ_SEEN_N 64 /* ids remembered after they leave the queue, with their expiry (F108) */
#endif

typedef struct {
    cubiq_version ver;
    cubiq_policy pol;
    cubiq_env env;
    uint8_t clock_ok;
    int64_t wall_at_sync, mono_at_sync;
    int64_t mono;                      /* time of the last tick */
    uint8_t has_pend;                  /* R14 CONFIRM: a large step waiting for a second sync */
    int64_t pend_wall, pend_mono;
    uint32_t steps_applied, steps_held;

    cubiq_slot q[CUBIQ_Q_N];
    uint32_t seq;
    char seen[CUBIQ_SEEN_N][CUBIQ_ID_MAX + 1];
    int64_t seen_exp[CUBIQ_SEEN_N];   /* an id is forgotten earliest-expiry first */
    uint32_t seen_displaced;          /* entries dropped while still unexpired (F108 bound) */

    cubiq_fsm fsm;
    cubiq_g12 g12;
    cubiq_slot active;                 /* the signal the FSM is performing (for the re-decide) */
    uint8_t has_active, was_rest, moved; /* moved: what the FSM last actually did */

    int64_t last_ballistic;            /* monotonic; -1 never */
    int64_t leap_t[CUBIQ_LEAP_PER_H];  /* monotonic times of the last 12 LEAP+ starts */
    int leap_head, leap_n;
    int64_t class_last_wall[CUBIQ_N_CLASS]; /* wall time of the last gesture per class; INT64_MIN none */

    uint8_t dirty;
    int64_t wake;                      /* next monotonic deadline; -1 none */

    cubiq_out out[CUBIQ_OUT_N];
    int out_head, out_n;
    uint32_t out_dropped;

    uint32_t decides, passes, faults;  /* cost counters */

    /* R14 F119: a pass may span ticks. Its progress lives here, not on the stack. */
    uint8_t pass_on, pass_started;
    uint32_t pass_done;                /* bitmask of slots this pass has visited */
    int64_t pass_wait_end;
    uint32_t tick_decides, max_tick_decides; /* decisions in the current tick, and the most in any tick */
    int64_t pass_t0;                   /* mono when the current pass began */
    int64_t max_pass_span;             /* longest pass, first decision to last, in us */

    /* R17: the wheel region and the heading it holds (F145-F150) */
    cubiq_wheel_cfg wheel;
    cubiq_yaw yaw;
    int32_t heading_mdeg;              /* the cube's estimate, (-180000, 180000]; CUBIQ_HEADING_UNKNOWN */
    int32_t target_mdeg;               /* where it should face; CUBIQ_HEADING_UNKNOWN = no target */
    uint8_t reaim;                     /* the error came from a new target, not from slip: D87 steps */
    int32_t wheel_cmd;                 /* torque for the wheel driver after this tick, uN·m */
    int32_t turn_req;                  /* request attached to the active gesture, mdeg */
    int yaw_turns_seen;                /* y.turns already booked into heading */
    uint32_t turns_requested, turns_energy_clipped, turns_step_clipped, turns_lost;
    uint32_t fixes_blended, shoves;    /* R18: fixes blended into the estimate; fixes taken as a shove */
    int64_t turn_e_max_uj;             /* the most copper energy any one turn could have drawn */

    cubiq_air air;                     /* R37: in use if fsm.air points here */
    cubiq_still still;                 /* R38: in use if still_on */
    uint8_t still_on;
    uint8_t calm_wanted;               /* R39: a queued LEAP waits for a still moment */
    int64_t restless_us, patience_us;  /* R39: patience_us 0 = off */
    cubiq_shake shake;                 /* R40: in use if shake_on */
    uint8_t shake_on, shake_was, in_hand; /* shake_was: the level the last pass knew */
    int64_t moving_until;              /* the cube's own motion, and the ringing after it */
    uint8_t again_on;                  /* R40: a LEAP whose 10 s ran out goes back to the queue */
    uint32_t again_n;                  /* how often that happened */
    int64_t active_t;                  /* when the active gesture started, and what to restore if it never moved: */
    int64_t undo_ballistic, undo_leap, undo_class;
    int undo_head, undo_n;
    uint32_t turns_no_flight;          /* R37: turns not booked because the cube never left the table */

    cj_node nodes[160];
    char pool[1024];
    char buf[CUBIQ_WIRE_MAX + 448];
} cubiq_loop;

cubiq_policy cubiq_policy_default(void);
void cubiq_loop_init(cubiq_loop *L, cubiq_version v, cubiq_policy pol, const cubiq_env *env);
void cubiq_loop_set_env(cubiq_loop *L, const cubiq_env *env);
void cubiq_loop_set_clock(cubiq_loop *L, int64_t wall_us, int64_t mono);
void cubiq_loop_clock_lost(cubiq_loop *L);
/* A wire line from the phone. Returns 0 queued, 1 answered at once (rejected / duplicate / evicted). */
int cubiq_loop_rx(cubiq_loop *L, const char *wire, size_t len, int64_t mono);
/* One pass of the main loop at monotonic time mono, with the IMU/ToF inputs as they are now. */
void cubiq_loop_tick(cubiq_loop *L, const cubiq_inputs *in, int64_t mono);
int cubiq_loop_self_test(cubiq_loop *L);
int cubiq_loop_pop(cubiq_loop *L, cubiq_out *o);
int cubiq_loop_queued(const cubiq_loop *L);
int64_t cubiq_loop_wall(const cubiq_loop *L, int64_t mono); /* INT64_MIN if unsynced */
/* R14: 1 while a pass is part-way through; the driver must keep ticking at 1 kHz until it is 0. */
int cubiq_loop_pass_open(const cubiq_loop *L);

/* R17 — the wheel. set_wheel before the first signal. The driver applies cubiq_loop_wheel_cmd() after
 * every tick, and must tick at 1 kHz while cubiq_loop_wheel_busy() is 1 (a turn is planned or running). */
void cubiq_loop_set_wheel(cubiq_loop *L, const cubiq_wheel_cfg *w);
/* D86: where the platform says the operator has been working, mapped by the cube to a heading. */
void cubiq_loop_heading_target(cubiq_loop *L, int32_t mdeg);
/* D85: an absolute heading from the ToF table-edge fit (or CUBIQ_HEADING_UNKNOWN after a lift, G7). */
void cubiq_loop_heading_fix(cubiq_loop *L, int32_t mdeg);
int32_t cubiq_loop_wheel_cmd(const cubiq_loop *L);
int cubiq_loop_wheel_busy(const cubiq_loop *L);

/* R37 — the motion sensor. set_air before the first signal; cfg NULL = CUBIQ_AIR_R37. Then hand over every sample, in order,
 * before the tick that follows it. in->airborne, flight_us, contact, gyro_sat and pitch_rate_mdps are no longer used.
 * Inline, so that the loop needs cubiq_air.c only where it is used (as in cubiq_air.h). */
static inline void cubiq_loop_set_air(cubiq_loop *L, const cubiq_air_cfg *cfg) {
    cubiq_air_init(&L->air, cfg ? cfg : &CUBIQ_AIR_R37);
    L->fsm.air = &L->air;
}
static inline void cubiq_loop_imu(cubiq_loop *L, const cubiq_air_sample *s, int n) {
    if (L->shake_on) { /* R40: only what shakes the cube from outside. 300 ms for the board to stop ringing (EST) */
        cubiq_state f = L->fsm.state;
        int own = L->in_hand || !(f == S_IDLE || f == S_ARMED || f == S_SAFE_HOLD) || (L->wheel.on && L->yaw.phase != Y_OFF);
        for (int i = 0; i < n; i++) {
            if (own) L->moving_until = s[i].t_us + 300000;
            cubiq_shake_step(&L->shake, &s[i], s[i].t_us < L->moving_until);
        }
    }
    if (L->still_on) {
        cubiq_state f = L->fsm.state; /* the motor turns and the latch clicks in these; 20 ms for samples that come late */
        int own = f == S_ARM || f == S_LOCK || f == S_UNLOCK || f == S_DECOCK;
        for (int i = 0; i < n; i++) {
            if (own) L->still.own_until = s[i].t_us + 20000;
            cubiq_still_step(&L->still, &s[i]);
        }
    }
    if (!L->fsm.air) return;
    for (int i = 0; i < n; i++) cubiq_air_step(L->fsm.air, &s[i]);
}
/* R38 — guard G2 from the samples: in->imu_still is no longer used, and a LEAP or JUMP that finds no still moment becomes a
 * NUDGE. Before the first signal; cfg NULL = CUBIQ_STILL_R38. Works with or without set_air. Off by default. */
static inline void cubiq_loop_set_still(cubiq_loop *L, const cubiq_still_cfg *cfg) {
    cubiq_still_init(&L->still, cfg);
    L->still_on = 1;
    L->fsm.timeout_nudge = 1;
}
/* R39 (…-v0-R39.md) — patience. After set_still. If the sensor has seen no still moment for restless_us, a LEAP or JUMP stays
 * in the queue with the spring relaxed (DEFERRED, "G2_restless") and starts at the next still moment. After patience_us, or
 * CUBIQ_LAST_CALL_US before it expires, it is performed as a NUDGE instead. Other signals do not wait for it.
 * patience_us 1 = a NUDGE at once. relax_us: see hold_relax_us in cubiq_fsm.h. Off by default. */
#define CUBIQ_RESTLESS_US 3000000LL
#define CUBIQ_PATIENCE_US 60000000LL
#define CUBIQ_RELAX_US 60000000LL
#define CUBIQ_LAST_CALL_US 5000000LL /* longer than any SETTLE, NUDGE or HOP that may be running then */
static inline void cubiq_loop_set_patience(cubiq_loop *L, int64_t restless_us, int64_t patience_us, int64_t relax_us) {
    L->restless_us = restless_us;
    L->patience_us = patience_us;
    L->fsm.hold_relax_us = relax_us;
}
/* R40 (…-v0-R40.md) — guard G9 from the samples, before patience. env.machine_vibration still works and is added to it. While
 * somebody works on the table nothing moves; HOP, LEAP and JUMP wait for 120 s of quiet (DEFERRED, "G9_machine_vibration").
 * Waiting is never turned into another gesture: a signal that expires first expires (R06). cfg NULL = CUBIQ_SHAKE_R40. */
static inline void cubiq_loop_set_shake(cubiq_loop *L, const cubiq_shake_cfg *cfg) {
    cubiq_shake_init(&L->shake, cfg);
    L->shake_on = 1;
    L->shake_was = 0;
    L->moving_until = INT64_MIN;
}
/* R40 — after set_patience. A LEAP or JUMP that was wound and found no still moment in 10 s goes back to the queue (PERFORMED is
 * then followed by DEFERRED, not DONE) and starts again at the next still moment, until its patience, counted from its first
 * start, is used up; then it is a NUDGE as in R38. Limits that count jumps do not count it. */
static inline void cubiq_loop_set_again(cubiq_loop *L, int on) { L->again_on = (uint8_t)on; }
/* F147: the largest turn a budget allows on a flight of nominal length flight_us, mdeg (>= 0). */
int32_t cubiq_turn_energy_limit_mdeg(int64_t budget_uj, int32_t km_unm, int64_t flight_us);
/* F142: copper energy of a planned turn, uJ: T^2 * tau / Km^2. */
int64_t cubiq_turn_energy_uj(int32_t torque_unm, int64_t flight_us, int32_t km_unm);
int32_t cubiq_wrap_mdeg(int64_t mdeg);

/* "YYYY-MM-DDTHH:MM:SS.ffffffZ" (27 bytes + NUL). 0 if out of the 0001-9999 profile. */
int cubiq_format_ts(int64_t us, char out[28]);
const char *cubiq_out_name(cubiq_out_kind k);

#endif
