/* CUBIQ(tm) Quantum Cube - R33: C port of leap() in scripts/cubiq-r32-first-leap.py, one launch per input line.
 * Same equations, same order of evaluation; scripts/cubiq-r33-two-sided.py compares the two. One addition: the foot
 * restitution e is an input (R32 fixed it at 0.2, damping ratio 0.456).
 * in : E stroke axis_deg mu d M mu_b f0 mu_foot k_tip inertia e_foot t_end     (SI units, axis in degrees)
 * out: rate_dps flight_ms travel_mm pitch_land_deg peak_tilt_deg end_tilt_deg end_rate_dps speed drift end_x_mm */
#include <math.h>
#include <stdio.h>
#define G 9.80665
static const double H = 0.02056, B = 0.020, MP = 1.2e-3, K_FOOT = 3.6e4, K_LAT = 2e5, K_STOP = 2e5, DT = 4e-6;
static double clip(double v, double l) { return v > l ? l : v < -l ? -l : v; }
static double pos(double v) { return v > 0 ? v : 0; }

int main(void) {
    double E, S, ax, mu, d, M, mub, f0, muf, kt, I, e, tend;
    while (scanf("%lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf %lf", &E, &S, &ax, &mu, &d, &M, &mub, &f0, &muf, &kt, &I,
                 &e, &tend) == 13) {
        double k = 2 * E / (S * S), mb = M - MP, a = ax * M_PI / 180, ux = sin(a), uz = cos(a), nx = uz, nz = -ux;
        double px = -H * tan(a) - d / cos(a), pz = -H, kf = K_FOOT / 2;
        double le = log(e), zf = -le / sqrt(M_PI * M_PI + le * le);
        if (fabs(e - 0.2) < 1e-12) zf = 0.456; /* R32's rounded value, so the comparison is exact */
        double cf = 2 * zf * sqrt(kf * M / 2), ct = 0.6 * sqrt(kt * MP), cl = 0.6 * sqrt(K_LAT * MP), cs = 0.72 * sqrt(K_STOP * MP);
        double x = 0, z = H - M * G / K_FOOT, th = 0, vx = 0, vz = 0, w = 0, tx = px, tz = z + pz, tvx = 0, tvz = 0, q[3] = {0, 0, 0};
        double tclick = -1, toff = -1, tfoot = -1, rvx = 0, rvz = 0, rw = 0, xf = 0, pf = 0, tmax = 0, drift = 0, r0x = 0, r0z = 0, r0t = 0;
        int down = 0, was = 0, touched = 0, quiet = 0;
        long n = (long)(tend / DT);
        for (long j = 0; j < n; j++) {
            double t = j * DT, c = cos(th), s = sin(th);
            double UX = ux * c + uz * s, UZ = -ux * s + uz * c, NX = nx * c + nz * s, NZ = -nx * s + nz * c;
            double rx = tx - x, rz = tz - z, bx = rx * c - rz * s, bz = rx * s + rz * c;
            double ext = -((bx - px) * ux + (bz - pz) * uz), lat = (bx - px) * nx + (bz - pz) * nz;
            double dvx = tvx - (vx + w * rz), dvz = tvz - (vz - w * rx), vext = -(dvx * UX + dvz * UZ), vlat = dvx * NX + dvz * NZ;
            int gone = down;
            double fx = 0, fz = 0;
            if (!gone) {
                double fl = -(K_LAT * lat + cl * vlat), fb = (f0 + mub * 2 * fabs(fl)) * tanh(vext / 0.01);
                double stop = ext > S ? pos(K_STOP * (ext - S) + cs * vext) : 0, solid = ext < 0 ? pos(-K_STOP * ext - cs * vext) : 0;
                double fa = k * pos(S - ext) - fb - stop + solid;
                fx = -fa * UX + fl * NX;
                fz = -fa * UZ + fl * NZ;
            }
            double FX = -fx, FZ = -fz, T = -(rz * fx - rx * fz);
            double N = tz < 0 && !gone ? pos(-kt * tz - ct * tvz) : 0;
            q[0] = N > 0 ? q[0] + tvx * DT : 0;
            double ft = -(kt * q[0] + ct * tvx), lim = mu * N;
            int sl = fabs(ft) > lim && N > 0;
            ft = clip(ft, lim);
            if (sl) q[0] = -ft / kt;
            double feet = 0;
            for (int i = 1; i < 3; i++) {
                double sd = i == 1 ? -1 : 1, gx = sd * B * c - H * s, gz = -sd * B * s - H * c, zz = z + gz;
                double vfx = vx + w * gz, vfz = vz - w * gx, Nf = zz < 0 ? pos(-kf * zz - cf * vfz) : 0;
                q[i] = Nf > 0 ? q[i] + vfx * DT : 0;
                double ff = -(kf * q[i] + cf * vfx), l = muf * Nf, f2 = clip(ff, l);
                if (fabs(ff) > l) q[i] = -f2 / kf;
                FX += f2; FZ += Nf; T += gz * f2 - gx * Nf; feet += Nf;
            }
            double mm = gone ? M : mb;
            vx += DT * FX / mm; vz += DT * (FZ / mm - G); w += DT * T / I;
            if (gone) { tvx = vx + w * rz; tvz = vz - w * rx; }
            else { tvx += DT * (fx + ft) / MP; tvz += DT * ((fz + N) / MP - G); }
            x += DT * vx; z += DT * vz; th += DT * w; tx += DT * tvx; tz += DT * tvz;
            if (tclick < 0 && ext >= S) tclick = t;
            int off = toff < 0 && tclick >= 0 && N <= 0 && feet <= 0 && t - tclick > 1e-3;
            double Vx = (mb * vx + MP * tvx) / M, Vz = (mb * vz + MP * tvz) / M;
            if (off) { toff = t; rvx = Vx; rvz = Vz; rw = w; }
            int air = toff >= 0 && tfoot < 0 && feet <= 0 && N <= 0 && !touched;
            double cx = gone ? vx : Vx, cz = gone ? vz : Vz;
            if (off || (gone && !was)) { r0x = cx; r0z = cz; r0t = t; }
            was = gone;
            if (air) drift = fmax(drift, fabs(cx - r0x) + fabs(cz - r0z + G * (t - r0t)));
            if (toff >= 0 && !off && (feet > 0 || N > 0)) touched = 1;
            if (toff >= 0 && Vz < 0) down = 1;
            if (toff >= 0 && t - toff > 5e-3 && tfoot < 0 && feet > 0) { tfoot = t; xf = x; pf = th; }
            tmax = fmax(tmax, fabs(th));
            /* asleep on its feet or on a face: nothing more can happen (saves time, changes no digit that is used) */
            quiet = tfoot >= 0 && feet > 0 && fabs(vx) < 1e-5 && fabs(vz) < 1e-5 && fabs(w) < 1e-3 ? quiet + 1 : 0;
            if (quiet > 2500) break;
        }
        const double D = 180 / M_PI;
        printf("%.6f %.6f %.6f %.6f %.6f %.6f %.6f %.6f %.6f %.6f\n", rw * D, toff < 0 || tfoot < 0 ? -1 : (tfoot - toff) * 1e3, xf * 1e3, pf * D, tmax * D,
               th * D, w * D, hypot(rvx, rvz), drift, x * 1e3);
    }
    return 0;
}
