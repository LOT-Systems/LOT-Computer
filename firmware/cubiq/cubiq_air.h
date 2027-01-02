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
 * R37 (docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R37.md), both off in CUBIQ_AIR_DRAFT, on in CUBIQ_AIR_R37:
 *   HOP   The moving mass strikes its upper stop and bounces on it in the air, which looks like a landing (F275). So a hit
 *         counts as a landing only after free fall has been seen at least hop_blank_us after the stroke began. The
 *         lift-off is not measured (one threshold cannot tell it from the stroke on every board), so there is no flight
 *         time. Nothing needs one: HOPs feed neither G12 nor the correction. cubiq_air_arm_hop() selects this.
 *   ZERO  The gyroscope's zero is the mean of the last 4 blocks of zero_n samples before firing, not of all the time armed.
 *         If the readings in them differ by more than still_mdps the cube was not still: the flight is marked
 *         (contact), so nothing is learned from it.
 * No malloc, no floating point. All thresholds are simulated; nothing is calibrated on hardware.
 */
#ifndef CUBIQ_AIR_H
#define CUBIQ_AIR_H

#include <stdint.h>

#define CUBIQ_AIR_AVG_MAX 32
#define CUBIQ_AIR_HAS_HOP 1
#define CUBIQ_AIR_BLOCKS 4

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
    /* R37. hop_blank_us 0: HOP is not covered; zero_n 0: the zero is averaged over all of REST (R36). */
    int32_t hop_blank_us;  /* the mass may still bounce on its stop this long after the stroke began */
    int32_t hop_land_mg;   /* as land_mg, for a HOP: nothing is learned from it, so a soft table may count */
    int32_t zero_n, still_mdps;
} cubiq_air_cfg;
extern const cubiq_air_cfg CUBIQ_AIR_DRAFT; /* for 1600 samples per second */
extern const cubiq_air_cfg CUBIQ_AIR_R37;   /* the same, with HOP and the zero from the last 40 ms */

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
    uint8_t hop, clear;   /* R37: this flight is a HOP; free fall seen after hop_blank_us, so it did leave the table */
    uint8_t blk_i, blk_n; /* R37: blocks of the zero */
    int32_t blk_k;
    int32_t run_lo, run_hi;
    int64_t blk_acc, blk[CUBIQ_AIR_BLOCKS];
    int32_t blk_lo[CUBIQ_AIR_BLOCKS], blk_hi[CUBIQ_AIR_BLOCKS];
} cubiq_air;

void cubiq_air_init(cubiq_air *a, const cubiq_air_cfg *cfg); /* cfg NULL = CUBIQ_AIR_DRAFT */
void cubiq_air_step(cubiq_air *a, const cubiq_air_sample *s); /* every sample, in order */

/* Inline, so that cubiq_fsm.c needs nothing new at link time (the R12-R35 test programs build it without cubiq_air.c). */
static inline void cubiq_air_rest(cubiq_air *a) { /* start averaging the zero error: the FSM calls it when ARMED is entered */
    a->phase = AIR_REST;
    a->rest_sum = 0;
    a->rest_n = 0;
    a->blk_i = a->blk_n = 0;
    a->blk_k = 0;
}
static inline void cubiq_air_arm(cubiq_air *a) { /* the FSM calls it when FIRE is entered */
    a->phase = AIR_PUSH;
    a->fill = a->head = 0;
    a->pushed = a->saturated = a->contact = 0;
    a->free_t = -1;
    a->n = 0;
    a->hop = a->clear = 0;
    if (a->cfg.zero_n > 0) { /* not still before firing, or no full block: the zero is not known */
        int32_t lo = INT32_MAX, hi = INT32_MIN;
        for (int i = 0; i < a->blk_n; i++) {
            if (a->blk_lo[i] < lo) lo = a->blk_lo[i];
            if (a->blk_hi[i] > hi) hi = a->blk_hi[i];
        }
        if (a->blk_n == 0 || (int64_t)hi - lo > a->cfg.still_mdps) a->contact = 1;
    }
}
static inline int cubiq_air_covers_hop(const cubiq_air *a) { return a->cfg.hop_blank_us > 0; }
static inline void cubiq_air_arm_hop(cubiq_air *a, int64_t now) { /* the FSM calls it when HOP_STROKE is entered */
    cubiq_air_arm(a);
    a->phase = AIR_FLY;
    a->liftoff_us = now;
    a->hop = 1;
    a->contact = 0; /* a HOP uses no gyroscope */
}
/* 1 while in free flight; 0 at the first touch, hard or soft. NOT for the wheel: it turns 1 only once free fall is
 * confirmed, after the wheel's window has opened (R37 F276). */
static inline int cubiq_air_airborne(const cubiq_air *a) { return a->phase == AIR_FLY; }
/* For the wheel: 1 until the first touch. A cube not yet seen to lift off counts as up: on the table the wheel cannot
 * twist it (cubiq_yaw.h Y3), and the loop books no turn for a flight that never began. */
static inline int cubiq_air_untouched(const cubiq_air *a) { return a->phase == AIR_PUSH || a->phase == AIR_FLY; }
/* 1 if the flight being timed has really left the table */
static inline int cubiq_air_left(const cubiq_air *a) { return a->hop ? a->clear : a->phase >= AIR_FLY; }
/* Both are valid once phase is AIR_DONE. A HOP has no flight time (0). The rate is the mean over the flight with the zero error removed. */
static inline int64_t cubiq_air_flight_us(const cubiq_air *a) {
    return a->phase == AIR_DONE && !a->hop ? a->landing_us - a->liftoff_us - a->cfg.early_us : 0;
}
static inline int32_t cubiq_air_rate_mdps(const cubiq_air *a) {
    return a->n > 0 ? (int32_t)(a->sum / a->n - (a->rest_n > 0 ? a->rest_sum / a->rest_n : 0)) : 0;
}

/* ---- R38 (docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R38.md): is the cube still? Guard G2 (R03), until now a flag that
 * the test programs set by hand. The last `blocks` averages of block_n samples must agree:
 *   gyroscope      within gyro_mdps: finds a swing that turns round inside the window
 *   accelerometer  within tilt_mg, sideways: finds the slow swing the gyroscope takes for a zero error, because a cube that
 *                  keeps turning keeps tilting
 * and no sample may be shock_mg away from the average before it. While the cube's own motor runs (own_until) that limit is
 * click_mg, and what exceeds it is the latch: this average begins again after click_us, but not twice within 5 x click_us.
 * The averages are weighted 1, 2, 3 ... 3, 2, 1: a plain average cuts a vibration off in mid-swing and keeps some of it.
 * Constant errors of the sensor do not matter, only changes. Not still, by rule: a sensor that is silent or late, that
 * repeats one value (dead), or that does not read about 1 g (falling). */
#define CUBIQ_STILL_MAX 16
typedef struct {
    int32_t block_n, blocks;                /* blocks <= CUBIQ_STILL_MAX */
    int32_t gyro_mdps, tilt_mg, shock_mg, click_mg, click_us;
    int32_t gap_us, stale_us;               /* longest gap between samples; longest age of the newest */
} cubiq_still_cfg;
extern const cubiq_still_cfg CUBIQ_STILL_R38; /* for 1600 samples per second: 14 x 40 ms */
typedef struct {
    cubiq_still_cfg cfg;
    int64_t click_t;                        /* the last click; INT64_MIN = none */
    int64_t last_us, own_until;             /* newest sample; own_until: the cube's own motor may shake it up to here */
    int64_t seen_us;                        /* R39: the last still sample, or the first sample after a gap if none since */
    cubiq_air_sample prev;
    int64_t acc[4], sum[CUBIQ_STILL_MAX][4]; /* ax, ay, az, gyroscope */
    int32_t k, weight;                      /* weight: sum of the weights */
    uint8_t alive, i, n, ok, started;
} cubiq_still;
void cubiq_still_init(cubiq_still *q, const cubiq_still_cfg *cfg); /* cfg NULL = CUBIQ_STILL_R38 */
void cubiq_still_step(cubiq_still *q, const cubiq_air_sample *s);  /* every sample, in order */
static inline int cubiq_still_now(const cubiq_still *q, int64_t now) { return q->ok && now - q->last_us <= q->cfg.stale_us; }
/* R39: the sensor has watched for at least `us` and seen no still moment in all that time. A sensor that is off, or was
 * switched on less than `us` ago, does not know: 0. */
static inline int cubiq_still_restless(const cubiq_still *q, int64_t now, int64_t us) {
    return q->started && !q->ok && now - q->seen_us >= us && now - q->last_us <= q->cfg.stale_us;
}

/* ---- R40 (docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R40.md): is somebody working on this table? Guard G9 (R06 F38), until now a
 * flag that only test programs set. Loud = the last second of samples varies by more than limit_mg, rms about its own mean, all
 * three axes together. One loud second is a cup put down; a second one, pair_min_us to pair_max_us after it, is work.
 *   level 2  work within the last nudge_us: nothing moves
 *   level 1  work within the last jump_us, or one loud second just now, or the sensor has watched for less than look_us:
 *            SETTLE and NUDGE only
 *   level 0  quiet
 * Samples taken while the cube itself moves, or is held, are left out (skip). pair_min_us 0 = R06 to the letter: one loud second counts. */
#define CUBIQ_SHAKE_BLOCKS 10
typedef struct {
    int32_t limit_mg, block_n;              /* the window is CUBIQ_SHAKE_BLOCKS x block_n samples */
    int32_t gap_us, stale_us;               /* as in cubiq_still_cfg */
    int64_t pair_min_us, pair_max_us, nudge_us, jump_us, look_us;
} cubiq_shake_cfg;
extern const cubiq_shake_cfg CUBIQ_SHAKE_R40; /* for 1600 samples per second */
typedef struct {
    cubiq_shake_cfg cfg;
    int64_t last_us, watch_us;              /* newest sample; the first one since the last gap */
    int64_t hit_us, group_us, before_us;    /* the last loud moment; the first of its group; the last one of the group before. INT64_MIN = none */
    int64_t work_us;                        /* the last moment of work; INT64_MIN = none */
    int64_t sum[CUBIQ_SHAKE_BLOCKS][3], sq[CUBIQ_SHAKE_BLOCKS];
    int32_t k;
    uint8_t i, n, started;
} cubiq_shake;
void cubiq_shake_init(cubiq_shake *q, const cubiq_shake_cfg *cfg); /* cfg NULL = CUBIQ_SHAKE_R40 */
void cubiq_shake_step(cubiq_shake *q, const cubiq_air_sample *s, int skip); /* every sample, in order */
static inline int cubiq_shake_since(int64_t then, int64_t now, int64_t us) { return then != INT64_MIN && now - then < us; }
static inline int cubiq_shake_work(const cubiq_shake *q, int64_t now) { return cubiq_shake_since(q->work_us, now, q->cfg.jump_us); }
static inline int cubiq_shake_level(const cubiq_shake *q, int64_t now) {
    if (cubiq_shake_since(q->work_us, now, q->cfg.nudge_us)) return 2;
    if (cubiq_shake_work(q, now)) return 1;
    if (q->cfg.pair_min_us > 0 && cubiq_shake_since(q->hit_us, now, q->cfg.pair_min_us + 1000000)) return 1;
    return q->started && now - q->last_us <= q->cfg.stale_us && now - q->watch_us < q->cfg.look_us;
}

#endif
