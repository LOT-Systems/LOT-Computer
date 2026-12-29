/*
 * CUBIQ(tm) Quantum Cube — lift-off and landing from the motion sensor, firmware reference (C99).
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R36.md
 *
 * One flight, from raw samples: when the cube left the table, when it touched it again, how fast it pitched in
 * between, and whether something touched it on the way. G12 (R12, R33) and the self-correction (R35) use these numbers;
 * until R36 they were handed to the state machine by the test program.
 *
 *   REST  the cube stands still: the gyroscope's zero error is averaged. cubiq_air_rest() starts it.
 *   PUSH  after cubiq_air_arm(): wait for a push (> push_mg), then for free fall.
 *   FLY   free fall lasted confirm_us. Lift-off is back-dated to its beginning.
 *   HIT   free fall ended. Table or finger? A table hits hard: at least land_mg within land_us. Anything softer is a touch:
 *         the flight is marked (contact) and goes on. A cube that is caught stays in FLY; the state machine's deadline ends it.
 *   DONE  the verdict. All times are the samples' own, so it does not matter how late the
 *         loop reads the sensor's buffer.
 *
 * Free fall is judged on the average of avg_n samples, axis by axis. The board rings after the push, and a ringing sensor
 * passes through "nothing" many times before it is over; the average of a ring is close to zero, that of a push is not.
 * No malloc, no floating point. All thresholds are simulated; nothing is calibrated on hardware.
 */
#ifndef CUBIQ_AIR_H
#define CUBIQ_AIR_H

#include <stdint.h>

#define CUBIQ_AIR_AVG_MAX 32

typedef struct {
    int64_t t_us;
    int32_t ax_mg, ay_mg, az_mg; /* what the sensor reads: 1000 mg upward at rest, 0 in free fall */
    int32_t pitch_mdps;          /* + = nose down, as in cubiq_g12.h */
} cubiq_air_sample;

typedef struct {
    int32_t avg_n;        /* samples per average, 1..CUBIQ_AIR_AVG_MAX */
    int32_t push_mg, free_mg;
    int32_t confirm_us;
    int32_t land_mg, land_us;
    int32_t settle_us;     /* the pitch rate counts from this long after lift-off: the push may still be ending */
    int32_t early_us;      /* the average calls the end of the push this much too early; taken off the flight time */
    int32_t gyro_max_mdps; /* at or above: saturated */
    int32_t kick_mdps;     /* the pitch rate of a free cube is constant; a change larger than this is a touch */
} cubiq_air_cfg;
extern const cubiq_air_cfg CUBIQ_AIR_DRAFT; /* for 1600 samples per second */

typedef enum { AIR_REST = 0, AIR_PUSH, AIR_FLY, AIR_HIT, AIR_DONE } cubiq_air_phase;

typedef struct {
    cubiq_air_cfg cfg;
    cubiq_air_phase phase;
    cubiq_air_sample ring[CUBIQ_AIR_AVG_MAX];
    uint8_t head, fill;
    uint8_t pushed, saturated, contact;
    int64_t rest_sum;
    int32_t rest_n;
    int64_t free_t;       /* beginning of the present stretch of free fall, -1 = none */
    int64_t liftoff_us, landing_us;
    int64_t peak2;        /* hardest single sample since the landing, mg squared */
    int64_t sum;          /* gyroscope over the flight */
    int32_t n, lo, hi;
} cubiq_air;

void cubiq_air_init(cubiq_air *a, const cubiq_air_cfg *cfg); /* cfg NULL = CUBIQ_AIR_DRAFT */
void cubiq_air_step(cubiq_air *a, const cubiq_air_sample *s); /* every sample, in order */

/* Inline, so that cubiq_fsm.c needs nothing new at link time (the R12-R35 test programs build it without cubiq_air.c). */
static inline void cubiq_air_rest(cubiq_air *a) { /* start averaging the zero error: the FSM calls it when ARMED is entered */
    a->phase = AIR_REST;
    a->rest_sum = 0;
    a->rest_n = 0;
}
static inline void cubiq_air_arm(cubiq_air *a) { /* the FSM calls it when FIRE is entered */
    a->phase = AIR_PUSH;
    a->fill = a->head = 0;
    a->pushed = a->saturated = a->contact = 0;
    a->free_t = -1;
    a->n = 0;
}
/* 1 while in free flight; 0 at the first touch, hard or soft: for the wheel, which must brake at once */
static inline int cubiq_air_airborne(const cubiq_air *a) { return a->phase == AIR_FLY; }
/* Both are valid once phase is AIR_DONE. The rate is the mean over the flight with the zero error removed. */
static inline int64_t cubiq_air_flight_us(const cubiq_air *a) {
    return a->phase == AIR_DONE ? a->landing_us - a->liftoff_us - a->cfg.early_us : 0;
}
static inline int32_t cubiq_air_rate_mdps(const cubiq_air *a) {
    return a->n > 0 ? (int32_t)(a->sum / a->n - (a->rest_n > 0 ? a->rest_sum / a->rest_n : 0)) : 0;
}

#endif
