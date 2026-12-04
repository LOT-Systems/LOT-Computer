/* CUBIQ(tm) — FSM v0.5 reaction-wheel region. Spec in cubiq_yaw.h and R16 §02-§04. No malloc, no float. */
#include "cubiq_yaw.h"

#define I_SUM ((int64_t)YAW_I_BODY_GMM2 + YAW_I_WHEEL_GMM2)
#define NRADS_PER_RPM 104719755LL /* 2*pi/60 * 1e9 */

static int64_t iabs64(int64_t v) { return v < 0 ? -v : v; }
static int64_t sgn64(int64_t v) { return (v > 0) - (v < 0); }

/* |relative angular acceleration| for torque |t| uN·m, urad/s^2:
 * a = T * (1/I_w + 1/I_b) = T * (I_b + I_w) / (I_w * I_b); uN·m / (1e-9 kg·m^2) = 1e3 rad/s^2 = 1e9 urad/s^2 */
static int64_t alpha_of(int64_t t_unm) {
    return iabs64(t_unm) * I_SUM * 1000000000LL / ((int64_t)YAW_I_WHEEL_GMM2 * YAW_I_BODY_GMM2);
}

int32_t cubiq_yaw_body_mdeg(int64_t rel_nrad) {
    /* R16 F137: the body turns AGAINST the wheel (angular momentum stays zero) */
    return (int32_t)(-rel_nrad * YAW_I_WHEEL_GMM2 / I_SUM / YAW_MDEG_TO_NRAD);
}

static int32_t body_mdps(int64_t rel_nrads) {
    return (int32_t)(-rel_nrads * YAW_I_WHEEL_GMM2 / I_SUM / YAW_MDEG_TO_NRAD); /* nrad/s -> mdeg/s, F137 */
}

static int64_t window_us(int64_t flight_us) {
    return flight_us * (YAW_WIN_END_PPM - YAW_WIN_START_PPM) / 1000000;
}

int32_t cubiq_yaw_limit_mdeg(int64_t flight_us) {
    if (flight_us <= 0) return 0;
    int64_t tau = window_us(flight_us);
    /* torque: body turn = T tau^2 / (4 I_b); uN·m * us^2 / (1e-9 kg m^2) = 1e-6*1e-12/1e-9 = 1e-9 rad = nrad */
    int64_t th_t = (int64_t)YAW_T_MAX_UNM * tau * tau / (4LL * YAW_I_BODY_GMM2);
    /* speed: peak relative speed 2*theta_rel/tau <= W_MAX -> theta_body <= W_MAX*tau/2 * I_w/(I_b+I_w) */
    int64_t w = (int64_t)YAW_W_MAX_RPM * NRADS_PER_RPM;      /* nrad/s */
    int64_t th_w = (w / 1000) * tau / 2000 * YAW_I_WHEEL_GMM2 / I_SUM; /* nrad */
    int64_t th = th_t < th_w ? th_t : th_w;
    return (int32_t)(th / YAW_MDEG_TO_NRAD);
}

int32_t cubiq_yaw_cap_mdeg(cubiq_gesture g) {
    switch (g) {
    case G_HOP: return INT32_MAX; /* vertical flight: only physics limits it */
    case G_LEAP: return YAW_LEAP_CAP_MDEG;
    case G_JUMP: return YAW_JUMP_CAP_MDEG;
    default: return 0;            /* SETTLE, NUDGE, NONE: no flight (Y5) */
    }
}

void cubiq_yaw_init(cubiq_yaw *y) {
    cubiq_yaw z = {0};
    *y = z;
    y->phase = Y_OFF;
    y->t_off = -1;
    y->t_stop = -1;
}

void cubiq_yaw_request(cubiq_yaw *y, int32_t mdeg) {
    y->request_mdeg = mdeg;
    if (y->phase == Y_OFF && mdeg != 0) y->phase = Y_PLANNED; /* "PLANNED" = waiting for a flight */
}

void cubiq_yaw_state_at(const cubiq_yaw *y, int64_t t, int64_t *w_out, int64_t *th_out) {
    int64_t w = 0, th = 0;
    /* PLANNED: no profile yet. OFF keeps the last turn's fields, so a finished turn still reads back. */
    if (y->phase == Y_PLANNED || y->torque_unm == 0 || t <= y->t_start) {
        *w_out = 0;
        *th_out = 0;
        return;
    }
    int64_t s = sgn64(y->torque_unm), a = y->alpha_urads2;
    if (y->t_off < 0 || t <= y->t_off) {
        int64_t tc = t < y->t_end ? t : y->t_end;
        if (tc <= y->t_mid) {
            int64_t dt = tc - y->t_start;
            w = a * dt / 1000;
            th = w * dt / 2000000;
        } else {
            int64_t h = y->t_mid - y->t_start;
            int64_t wm = a * h / 1000, thm = wm * h / 2000000;
            int64_t dt = tc - y->t_mid;
            w = wm - a * dt / 1000;
            th = thm + (wm + w) * dt / 2000000;
        }
        *w_out = s * w;
        *th_out = s * th;
        return;
    }
    int64_t tc = t < y->t_stop ? t : y->t_stop;
    int64_t dt = tc - y->t_off;
    int64_t w0 = y->w_off_nrads;
    int64_t w1 = w0 - sgn64(w0) * (y->brake_alpha_urads2 * dt / 1000);
    if (sgn64(w1) != sgn64(w0)) w1 = 0;
    *w_out = w1;
    *th_out = y->th_off_nrad + (w0 + w1) * dt / 2000000;
}

static void finish(cubiq_yaw *y, cubiq_yaw_reason r) {
    y->reason = r;
    y->phase = Y_OFF;
    y->request_mdeg = 0;
    y->turns++;
}

/* the wheel leaves the planned profile at time t: touchdown (short) or abort. Brake at full torque. */
static void leave_profile(cubiq_yaw *y, int64_t t, int touchdown) {
    int64_t w, th;
    cubiq_yaw_state_at(y, t, &w, &th);
    y->t_off = t;
    y->w_off_nrads = w;
    y->th_off_nrad = th;
    y->brake_alpha_urads2 = alpha_of(YAW_T_MAX_UNM);
    y->t_stop = t + iabs64(w) * 1000 / y->brake_alpha_urads2 + 1;
    if (touchdown) {
        y->touched = 1;
        y->achieved_mdeg = cubiq_yaw_body_mdeg(th);
        y->td_rate_mdps = body_mdps(w);
        y->shorts++;
        y->reason = YAW_R_SHORT;
    } else {
        y->aborts++;
        y->reason = YAW_R_ABORT;
    }
    y->phase = Y_STOP;
}

static void plan(cubiq_yaw *y, const cubiq_fsm *f) {
    int32_t req = y->request_mdeg;
    int32_t cap = cubiq_yaw_cap_mdeg(f->gesture);
    y->t_off = -1;
    y->t_stop = -1;
    y->touched = 0;
    y->achieved_mdeg = 0;
    y->td_rate_mdps = 0;
    y->torque_unm = 0;
    y->plan_mdeg = 0;
    y->peak_rpm = 0;
    if (cap == 0) {
        finish(y, f->gesture == G_JUMP ? YAW_R_POLICY_ZERO : YAW_R_NO_FLIGHT);
        return;
    }
    int64_t flight = f->flight_nom;
    int32_t lim = cubiq_yaw_limit_mdeg(flight);
    if (cap < lim) lim = cap;
    y->limit_mdeg = lim;
    int32_t p = req;
    y->reason = YAW_R_DONE;
    if (p > lim) { p = lim; y->reason = YAW_R_CLIPPED; }
    if (p < -lim) { p = -lim; y->reason = YAW_R_CLIPPED; }
    y->plan_mdeg = p;
    if (p == 0) { finish(y, y->reason); return; }
    int64_t start = f->liftoff + flight * YAW_WIN_START_PPM / 1000000;
    int64_t h = window_us(flight) / 2;
    y->t_start = start;
    y->t_mid = start + h;
    y->t_end = start + 2 * h;
    int64_t tau = 2 * h;
    int64_t th_nrad = (int64_t)p * YAW_MDEG_TO_NRAD;
    int64_t t = 4LL * YAW_I_BODY_GMM2 * th_nrad / (tau * tau);
    if (t > YAW_T_MAX_UNM) t = YAW_T_MAX_UNM;
    if (t < -YAW_T_MAX_UNM) t = -YAW_T_MAX_UNM;
    if (t == 0) t = p > 0 ? 1 : -1;
    y->torque_unm = (int32_t)-t; /* F137: torque ON THE WHEEL is opposite to the body turn wanted */
    y->alpha_urads2 = alpha_of(t);
    y->peak_rpm = (int32_t)(y->alpha_urads2 * h / 1000 / NRADS_PER_RPM);
    y->phase = Y_SPIN; /* torque starts at t_start; poll() commands 0 before it */
}

void cubiq_yaw_on_enter(cubiq_yaw *y, const cubiq_fsm *f, cubiq_state s) {
    int active = y->phase == Y_SPIN || y->phase == Y_BRAKE;
    switch (s) {
    case S_FLIGHT:
        if (y->phase == Y_PLANNED) plan(y, f);
        break;
    case S_LAND: /* the FSM saw the touchdown */
        if (active && f->t < y->t_end) leave_profile(y, f->t, 1);
        break;
    case S_SAFE_HOLD:
        if (active) leave_profile(y, f->t, 0);
        else if (y->phase == Y_PLANNED) { y->aborts++; finish(y, YAW_R_ABORT); } /* Y4: drop it */
        break;
    case S_SETTLE:
    case S_NUDGE:
    case S_IDLE: /* a request belongs to one gesture: if it ends without flying, it dies (F141) */
        if (y->phase == Y_PLANNED) finish(y, YAW_R_NO_FLIGHT);
        break;
    default: break;
    }
}

int32_t cubiq_yaw_poll(cubiq_yaw *y, const cubiq_fsm *f, int airborne, int64_t now) {
    if (y->phase == Y_SPIN || y->phase == Y_BRAKE) {
        if (now >= y->t_start && now < y->t_end) {
            if (f->state != S_FLIGHT) leave_profile(y, now, f->state == S_LAND || f->state == S_RESET
                                                          || f->state == S_IDLE || f->state == S_RECOVER);
            else if (!airborne) leave_profile(y, now, 1);
        } else if (now >= y->t_end) {
            int64_t w, th;
            cubiq_yaw_state_at(y, y->t_end, &w, &th);
            y->achieved_mdeg = cubiq_yaw_body_mdeg(th);
            y->t_stop = y->t_end;
            finish(y, y->reason);
            return 0;
        }
    }
    int32_t cmd = 0;
    if (y->phase == Y_SPIN || y->phase == Y_BRAKE) {
        if (now >= y->t_start && now < y->t_mid) { y->phase = Y_SPIN; cmd = y->torque_unm; }
        else if (now >= y->t_mid && now < y->t_end) { y->phase = Y_BRAKE; cmd = -y->torque_unm; }
        /* Y1: spin-up only inside the window and only while ballistic */
        if (cmd != 0 && y->phase == Y_SPIN && (f->state != S_FLIGHT || now < f->liftoff)) y->violations++;
    } else if (y->phase == Y_STOP) {
        if (now < y->t_stop) cmd = (int32_t)(-sgn64(y->w_off_nrads) * YAW_T_MAX_UNM);
        else {
            if (!y->touched) {
                int64_t w, th;
                cubiq_yaw_state_at(y, y->t_stop, &w, &th);
                y->achieved_mdeg = cubiq_yaw_body_mdeg(th);
            }
            cubiq_yaw_reason r = y->reason;
            y->phase = Y_OFF;
            y->request_mdeg = 0;
            y->turns++;
            y->reason = r;
        }
    }
    if (cmd > YAW_T_MAX_UNM || cmd < -YAW_T_MAX_UNM) y->violations++; /* Y3 */
    return cmd;
}

const char *cubiq_yaw_reason_name(cubiq_yaw_reason r) {
    static const char *const N[] = {"none", "done", "clipped", "no_flight", "policy_zero", "short", "abort"};
    return (r >= 0 && r <= YAW_R_ABORT) ? N[r] : "?";
}
