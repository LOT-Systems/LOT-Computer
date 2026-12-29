/* CUBIQ(tm) — lift-off and landing from the motion sensor. Spec in cubiq_air.h. No malloc, no float. */
#include "cubiq_air.h"

#include <stddef.h>

const cubiq_air_cfg CUBIQ_AIR_DRAFT = {16, 2000, 400, 8000, 8000, 5000, 5000, 3000, 1990000, 6000};

void cubiq_air_init(cubiq_air *a, const cubiq_air_cfg *cfg) {
    cubiq_air z = {0};
    *a = z;
    a->cfg = cfg ? *cfg : CUBIQ_AIR_DRAFT;
    if (a->cfg.avg_n < 1) a->cfg.avg_n = 1;
    if (a->cfg.avg_n > CUBIQ_AIR_AVG_MAX) a->cfg.avg_n = CUBIQ_AIR_AVG_MAX;
    a->free_t = -1;
}

static int64_t sq(int64_t v) { return v * v; }

static int64_t len2(const cubiq_air_sample *s) { return sq(s->ax_mg) + sq(s->ay_mg) + sq(s->az_mg); }

static void spin_start(cubiq_air *a) {
    a->sum = 0;
    a->n = 0;
    a->lo = INT32_MAX;
    a->hi = INT32_MIN;
    a->saturated = 0;
}

void cubiq_air_step(cubiq_air *a, const cubiq_air_sample *s) {
    const cubiq_air_cfg *c = &a->cfg;
    if (a->phase == AIR_DONE) return;
    if (a->phase == AIR_REST) {
        a->rest_sum += s->pitch_mdps;
        a->rest_n++;
        return;
    }
    a->ring[a->head] = *s;
    a->head = (uint8_t)((a->head + 1) % c->avg_n);
    if (a->fill < c->avg_n) a->fill++;
    if (a->fill < c->avg_n) return;
    int64_t x = 0, y = 0, z = 0;
    for (int i = 0; i < c->avg_n; i++) {
        x += a->ring[i].ax_mg;
        y += a->ring[i].ay_mg;
        z += a->ring[i].az_mg;
    }
    int64_t m2 = sq(x) + sq(y) + sq(z); /* squared length of the sum */
    int is_free = m2 < sq((int64_t)c->free_mg * c->avg_n);
    if (a->phase == AIR_PUSH && !a->pushed) {
        a->pushed = m2 > sq((int64_t)c->push_mg * c->avg_n);
        return;
    }

    const cubiq_air_sample *old = &a->ring[a->head]; /* the oldest sample of the average */
    if (is_free) {
        if (a->free_t < 0) {
            a->free_t = old->t_us; /* the whole average is free, so its beginning was */
            if (a->phase == AIR_PUSH) spin_start(a);
        }
        if ((a->phase == AIR_PUSH || a->phase == AIR_FLY) && old->t_us - a->free_t >= c->settle_us) { /* the oldest sample: never one from after the landing */
            int32_t g = old->pitch_mdps;
            if (g >= c->gyro_max_mdps || g <= -c->gyro_max_mdps) a->saturated = 1;
            a->sum += g;
            a->n++;
            if (g < a->lo) a->lo = g;
            if (g > a->hi) a->hi = g;
        }
        if (a->phase == AIR_PUSH && s->t_us - a->free_t >= c->confirm_us) {
            a->phase = AIR_FLY;
            a->liftoff_us = a->free_t;
        }
    } else {
        a->free_t = -1;
        if (a->phase == AIR_FLY) {
            a->phase = AIR_HIT;
            a->landing_us = s->t_us;
            a->peak2 = 0;
            for (int i = 0; i < c->avg_n; i++)
                if (len2(&a->ring[i]) > a->peak2) a->peak2 = len2(&a->ring[i]);
        }
    }
    if (a->phase == AIR_HIT) {
        if (len2(s) > a->peak2) a->peak2 = len2(s);
        if (s->t_us - a->landing_us < c->land_us) return;
        if (a->peak2 >= sq(c->land_mg)) {
            if (a->n > 0 && (int64_t)a->hi - a->lo > c->kick_mdps) a->contact = 1;
            a->phase = AIR_DONE;
        } else {
            a->contact = 1;
            a->phase = AIR_FLY;
        }
    }
}
