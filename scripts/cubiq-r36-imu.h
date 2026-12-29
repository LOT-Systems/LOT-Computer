/* CUBIQ(tm) R36: a simulated motion sensor on the board, fed by the R33 launch model. Not a program of its own:
 * scripts/cubiq-r36-air.py inserts the hooks below into a copy of cubiq-r33-launch.c and builds the two together, so the
 * launch model is not duplicated. SI units inside; the detector gets integers in mg and mdps.
 *
 * argv: any number of sensor set-ups  rate_hz:avg_n:board_hz:board_damping:free_mg:land_mg
 * stdin, per launch, after the 13 numbers of the launch model: seed zero_dps gain t_touch imp_x imp_z off_x table_end
 *   (touch: a 6 ms push of imp N s at t_touch after lift-off, off_x ahead of the CoM; table_end: no table beyond this x)
 * stdout: the launch model's line, then per set-up: phase flight_us rate_mdps saturated contact raw_rate_mdps decided_us peak_mg lag_us */
#include <stdint.h>
#include <stdlib.h>
#include "cubiq_air.h"
#define G0 9.80665
#define MAXC 24
#define LX 0.0155  /* sensor from the CoM, m (R08 L3': on the board, x +14 to +17 mm, z about 5 mm) */
#define LZ -0.0150
typedef struct {
    double hz, fb, zb; cubiq_air_cfg c;
    double y[2], yv[2], f[2], fv[2], next; cubiq_air a; long decided;
} setup_;
static setup_ C[MAXC];
static int nc;
static uint64_t rs;
static double zero_dps, gain_, t_touch, impx, impz, offx, table_end;
static double uni(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (double)(rs >> 11) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2 * log(uni() + 1e-300)) * cos(2 * M_PI * uni()); }

static void emit(setup_ *s, double t, double ax, double az, double w, double vib) {
    cubiq_air_sample q;
    double g = (w * 180 / M_PI) * gain_ + zero_dps + 0.12 * gauss();   /* 0.12 deg/s: 0.004 deg/s per root Hz, 800 Hz */
    if (g > 2000) g = 2000;
    if (g < -2000) g = -2000;
    q.t_us = (int64_t)floor(t * 1e6);
    q.ax_mg = (int32_t)lrint(1000 * (ax / G0 + vib * gauss()) + 20 + 4 * gauss()); /* 20 mg offset, 4 mg noise */
    q.ay_mg = (int32_t)lrint(1000 * vib * gauss() - 20 + 4 * gauss());
    q.az_mg = (int32_t)lrint(1000 * (az / G0 + vib * gauss()) + 20 + 4 * gauss());
    q.pitch_mdps = (int32_t)lrint(g * 1000);
    cubiq_air_step(&s->a, &q);
    if (s->a.phase == AIR_DONE && s->decided < 0) s->decided = (long)q.t_us;
}

static void imu_setup(int argc, char **argv) {
    for (int i = 1; i < argc && nc < MAXC; i++) {
        setup_ *s = &C[nc++];
        int n, fr, to;
        s->c = CUBIQ_AIR_DRAFT;
        if (sscanf(argv[i], "%lf:%d:%lf:%lf:%d:%d", &s->hz, &n, &s->fb, &s->zb, &fr, &to) != 6) exit(3);
        s->c.avg_n = n; s->c.free_mg = fr; s->c.land_mg = to;
    }
}

static int imu_launch(void) {
    double seed;
    if (scanf("%lf %lf %lf %lf %lf %lf %lf %lf", &seed, &zero_dps, &gain_, &t_touch, &impx, &impz, &offx, &table_end) != 8) return 0;
    rs = 0x9E3779B97F4A7C15ull ^ ((uint64_t)seed * 0x2545F4914F6CDD1Dull);
    for (int i = 0; i < 8; i++) uni();
    for (int i = 0; i < nc; i++) {
        setup_ *s = &C[i];
        double p = 1 / s->hz, t = -0.106 + p * uni();
        s->y[0] = s->yv[0] = s->yv[1] = s->f[0] = s->fv[0] = s->fv[1] = 0;
        s->y[1] = s->f[1] = G0;
        s->decided = -1;
        cubiq_air_init(&s->a, &s->c);
        cubiq_air_rest(&s->a);
        for (; t < -0.056; t += p) emit(s, t, 0, G0, 0, 0);          /* 50 ms ARMED, still */
        cubiq_air_arm(&s->a);
        for (; t < 0; t += p) emit(s, t, 0, G0, 0, 0.2);             /* 56 ms FIRE: the motor shakes the board, 0.2 g */
        s->next = t;
    }
    return 1;
}

/* s: force per mass on the CoM without gravity, world axes; al, w: pitch acceleration and rate */
static void imu_step(double t, double dt, double sx, double sz, double al, double w, double c, double s_) {
    double in[2] = {sx * c - sz * s_ + al * LZ - w * w * LX, sx * s_ + sz * c - al * LX - w * w * LZ};
    for (int i = 0; i < nc; i++) {
        setup_ *s = &C[i];
        double wb = 2 * M_PI * s->fb, wf = 2 * M_PI * s->hz / 4;      /* sensor low-pass at a quarter of the sample rate */
        for (int k = 0; k < 2; k++) {
            double v = in[k];
            if (s->fb > 0) {                                          /* the board on its mounts: one resonance */
                /* y is the board's own acceleration: H = (2 z w s + w^2) / (s^2 + 2 z w s + w^2) */
                double e = v - s->y[k];
                s->yv[k] += dt * wb * wb * e;
                s->y[k] += dt * (s->yv[k] + 2 * s->zb * wb * e);
                v = s->y[k];
            }
            v = clip(v, 16 * G0);
            s->fv[k] += dt * (wf * wf * (v - s->f[k]) - 1.41421356 * wf * s->fv[k]);
            s->f[k] += dt * s->fv[k];
        }
        if (t >= s->next) {
            emit(s, t, s->f[0], s->f[1], w, 0);
            s->next += 1 / s->hz;
        }
    }
}

static void imu_print(void) {
    for (int i = 0; i < nc; i++) {
        cubiq_air *a = &C[i].a;
        printf(" %d %ld %ld %d %d %ld %ld %.0f %ld", (int)a->phase, (long)cubiq_air_flight_us(a), (long)cubiq_air_rate_mdps(a), a->saturated, a->contact,
               a->n > 0 ? (long)(a->sum / a->n) : 0L, C[i].decided, sqrt((double)a->peak2),
               a->phase == AIR_DONE ? C[i].decided - (long)a->landing_us : -1L);
    }
}
