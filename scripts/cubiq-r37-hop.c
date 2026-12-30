/* CUBIQ(tm) R37: the HOP of R31 (scripts/cubiq-r31-first-hop.py, hop(), ending "hold"), ported to C, with R36's motion sensor on
 * the shell and the detector cubiq_air fed from it. One axis: shell and moving mass, coil, stops, feet.
 *
 * argv: detector  "r36" (its rule for a LEAP, applied to a HOP) | "r37"   board_hz
 * stdin, per HOP: seed mr M V stroke e_stop fric K R k_foot e_foot hold_N table(1/0) tap_t tap_Ns
 *   table 0: the table is gone once the cube is up. tap: a 6 ms push down on the shell, tap_t s after lift-off, 0 = none.
 * stdout: rise_mm click_us lift_us land_us | phase flight_us contact decided_us liftoff_us landing_us airborne_at peak_mg
 *   times from the start of the stroke; airborne_at: first sample at which cubiq_air_airborne() is 1, -1 = never
 *   then avg_before avg_after: strongest 16-sample average before the click, and within 14 ms after it, mg */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "cubiq_air.h"

#define G 9.80665
#define L_COIL 1.5e-3
#define K_STOP 2.0e5
#define DT 5e-6
static uint64_t rs;
static double uni(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (double)(rs >> 11) / 9007199254740992.0; }
static double gauss(void) { return sqrt(-2 * log(uni() + 1e-300)) * cos(2 * M_PI * uni()); }
static double damper(double k, double m, double e) { double l = log(e < 1e-3 ? 1e-3 : e); return 2 * (-l / sqrt(M_PI * M_PI + l * l)) * sqrt(k * m); }
static double pos(double v) { return v > 0 ? v : 0; }

int main(int argc, char **argv) {
    if (argc < 3) return 2;
    int v37 = !strcmp(argv[1], "r37");
    double fb = atof(argv[2]), seed, mr, M, V, S, es, fric, K, R, kf, ef, hold, table, tapt, tapj;
    while (scanf("%lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf", &seed, &mr, &M, &V, &S, &es, &fric, &K, &R, &kf, &ef, &hold,
                 &table, &tapt, &tapj) == 15) {
        cubiq_air a;
        cubiq_air_init(&a, v37 ? &CUBIQ_AIR_R37 : NULL);
        rs = 0x9E3779B97F4A7C15ull ^ ((uint64_t)seed * 0x2545F4914F6CDD1Dull);
        for (int i = 0; i < 8; i++) uni();
        double ms = M - mr, cs = damper(K_STOP, mr * ms / M, es), cf = damper(kf, M, ef);
        double zs = -M * G / kf, zr = -mr * G / K_STOP, vs = 0, vr = 0, i = 0, z0 = zs, vh = hold * R / K, apex = 0;
        double top_t = -1, lift = -1, land = -1, y = G, yv = 0, f = G, fv = 0, next = -0.06 + uni() * 625e-6, tap0 = -1;
        double ring[16] = {0}, before = 0, after = 0;
        long nr = 0;
        long decided = -1, up_at = -1;
        const double hz = 1600, wb = 2 * M_PI * fb, wf = 2 * M_PI * hz / 4;
        cubiq_air_rest(&a);
        int armed = 0;
        for (double t = -0.06; t < 0.25; t += DT) {
            if (!armed && t >= 0) {
                armed = 1;
                if (v37) cubiq_air_arm_hop(&a, 0);
                else cubiq_air_arm(&a);
            }
            double s = G;
            if (t >= 0) {
                double v = top_t >= 0 ? vh : V;
                i += DT * (v - R * i - K * vr) / L_COIL;
                double fc = K * i, top = zr > S ? pos(K_STOP * (zr - S) + cs * vr) : 0, bot = zr < 0 ? pos(-K_STOP * zr - cs * vr) : 0;
                double fm = fc - top + bot - fric * tanh(vr / 5e-3);
                int solid = table > 0 || lift < 0;
                double ft = zs < 0 && solid ? pos(-kf * zs - cf * vs) : 0, tap = 0;
                if (tapt > 0 && lift >= 0) {
                    if (tap0 < 0) tap0 = lift + tapt;
                    double tau = t - tap0;
                    if (tau > 0 && tau < 6e-3) tap = -tapj * M_PI / 12e-3 * sin(M_PI * tau / 6e-3);
                }
                double am = fm / mr - G, as = (-fm + ft + tap) / ms - G;
                s = as + G;
                vs += DT * as;
                vr += DT * (am - as);
                if (top_t < 0 && zr >= S) top_t = t;
                zs += DT * vs;
                zr += DT * vr;
                if (lift < 0 && zs > 0 && top_t >= 0) lift = t;
                if (land < 0) apex = fmax(apex, zs - z0);
                if (lift >= 0 && land < 0 && zs <= 0 && solid && t - lift > 5e-3) land = t;
            }
            double q = s;
            if (fb > 0) { double e = s - y; yv += DT * wb * wb * e; y += DT * (yv + 2 * 0.03 * wb * e); q = y; }
            q = q > 16 * G ? 16 * G : q < -16 * G ? -16 * G : q;
            fv += DT * (wf * wf * (q - f) - 1.41421356 * wf * fv);
            f += DT * fv;
            if (t >= next) {
                next += 1 / hz;
                cubiq_air_sample p = {(int64_t)floor(t * 1e6), (int32_t)lrint(20 + 4 * gauss()), (int32_t)lrint(-20 + 4 * gauss()),
                                      (int32_t)lrint(1000 * f / G + 20 + 4 * gauss()), (int32_t)lrint(120 * gauss())};
                cubiq_air_step(&a, &p);
                ring[nr++ % 16] = p.az_mg;
                double av = 0;
                for (int k = 0; k < 16; k++) av += ring[k] / 16.0;
                if (nr >= 16 && t > 0 && top_t < 0) before = fmax(before, fabs(av));
                if (top_t >= 0 && t < top_t + 0.014) after = fmax(after, fabs(av));
                if (a.phase == AIR_DONE && decided < 0) decided = (long)p.t_us;
                if (up_at < 0 && cubiq_air_airborne(&a)) up_at = (long)p.t_us;
            }
        }
        printf("%.4f %.1f %.1f %.1f %d %ld %d %ld %ld %ld %ld %.0f %.0f %.0f\n", apex * 1e3, top_t * 1e6, lift * 1e6, land * 1e6, (int)a.phase, (long)cubiq_air_flight_us(&a),
               a.contact, decided, a.phase >= AIR_FLY ? (long)a.liftoff_us : -1L, a.phase == AIR_DONE ? (long)a.landing_us : -1L, up_at, sqrt((double)a.peak2), before, after);
    }
    return 0;
}
