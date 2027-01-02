/* CUBIQ(tm) — lift-off and landing from the motion sensor. Spec in cubiq_air.h. No malloc, no float. */
#include "cubiq_air.h"

#include <stddef.h>

const cubiq_air_cfg CUBIQ_AIR_DRAFT = {16, 2000, 400, 8000, 8000, 5000, 5000, 3000, 1990000, 6000, 0, 0, 0, 0};
const cubiq_air_cfg CUBIQ_AIR_R37 = {16, 2000, 400, 8000, 8000, 5000, 5000, 3000, 1990000, 6000, 70000, 4000, 16, 1500};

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

static void zero_step(cubiq_air *a, int32_t g) { /* R37: the mean of the last CUBIQ_AIR_BLOCKS full blocks */
    int i = a->blk_i;
    if (a->blk_k == 0) {
        a->blk_acc = 0;
        a->run_lo = a->run_hi = g;
    }
    a->blk_acc += g;
    if (g < a->run_lo) a->run_lo = g;
    if (g > a->run_hi) a->run_hi = g;
    if (++a->blk_k < a->cfg.zero_n) return;
    a->blk_k = 0;
    a->blk[i] = a->blk_acc;
    a->blk_lo[i] = a->run_lo;
    a->blk_hi[i] = a->run_hi;
    a->blk_i = (uint8_t)((i + 1) % CUBIQ_AIR_BLOCKS);
    if (a->blk_n < CUBIQ_AIR_BLOCKS) a->blk_n++;
    a->rest_sum = 0;
    for (int k = 0; k < a->blk_n; k++) a->rest_sum += a->blk[k];
    a->rest_n = a->blk_n * a->cfg.zero_n;
}

void cubiq_air_step(cubiq_air *a, const cubiq_air_sample *s) {
    const cubiq_air_cfg *c = &a->cfg;
    if (a->phase == AIR_DONE) return;
    if (a->phase == AIR_REST) {
        if (c->zero_n > 0) { zero_step(a, s->pitch_mdps); return; }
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
    if (a->hop && !a->clear && a->phase == AIR_FLY) { /* the mass may still knock on its stop */
        if (!is_free) a->free_t = -1;
        else if (a->free_t < 0) a->free_t = s->t_us;
        a->clear = is_free && s->t_us - a->liftoff_us >= c->hop_blank_us;
        return;
    }

    const cubiq_air_sample *old = &a->ring[a->head]; /* the oldest sample of the average */
    if (is_free) {
        if (a->free_t < 0) {
            a->free_t = old->t_us; /* the whole average is free, so its beginning was */
            if (a->phase == AIR_PUSH) spin_start(a);
        }
        if (!a->hop && (a->phase == AIR_PUSH || a->phase == AIR_FLY) && old->t_us - a->free_t >= c->settle_us) { /* the oldest sample: never one from after the landing */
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
        if (a->peak2 >= sq(a->hop ? c->hop_land_mg : c->land_mg)) {
            if (a->n > 0 && (int64_t)a->hi - a->lo > c->kick_mdps) a->contact = 1;
            a->phase = AIR_DONE;
        } else {
            a->contact = 1;
            a->phase = AIR_FLY;
        }
    }
}

/* ---- R38: is the cube still? Spec in cubiq_air.h. */
const cubiq_still_cfg CUBIQ_STILL_R38 = {64, 14, 300, 4, 100, 300, 15000, 5000, 20000};

static int32_t still_weight(const cubiq_still_cfg *c, int32_t k) { return 2 * k < c->block_n ? k + 1 : c->block_n - k; }

void cubiq_still_init(cubiq_still *q, const cubiq_still_cfg *cfg) {
    cubiq_still z = {0};
    *q = z;
    q->cfg = cfg ? *cfg : CUBIQ_STILL_R38;
    if (q->cfg.block_n < 1) q->cfg.block_n = 1;
    if (q->cfg.blocks < 1) q->cfg.blocks = 1;
    if (q->cfg.blocks > CUBIQ_STILL_MAX) q->cfg.blocks = CUBIQ_STILL_MAX;
    q->own_until = q->click_t = INT64_MIN;
    for (int32_t k = 0; k < q->cfg.block_n; k++) q->weight += still_weight(&q->cfg, k);
}

static void still_restart(cubiq_still *q) {
    q->n = q->i = q->ok = q->alive = 0;
    q->k = 0;
    for (int c = 0; c < 4; c++) q->acc[c] = 0;
}

static int still_apart(int64_t a, int64_t b, int64_t limit) { return a - b > limit || b - a > limit; }

void cubiq_still_step(cubiq_still *q, const cubiq_air_sample *s) {
    const cubiq_still_cfg *c = &q->cfg;
    const int32_t v[4] = {s->ax_mg, s->ay_mg, s->az_mg, s->pitch_mdps};
    const int64_t bn = q->weight;
    if (!q->started || q->ok) q->seen_us = s->t_us; /* R39 */
    if (q->started && (s->t_us <= q->last_us || s->t_us - q->last_us > c->gap_us)) {
        still_restart(q);
        q->seen_us = s->t_us;
    }
    if (q->started && (v[0] != q->prev.ax_mg || v[1] != q->prev.ay_mg || v[2] != q->prev.az_mg || v[3] != q->prev.pitch_mdps)) q->alive = 1;
    q->prev = *s;
    q->last_us = s->t_us;
    q->started = 1;
    if (q->n > 0) {
        const int64_t *p = q->sum[(q->i + CUBIQ_STILL_MAX - 1) % CUBIQ_STILL_MAX];
        const int own = s->t_us <= q->own_until;
        int hit = 0, blank = q->click_t != INT64_MIN && s->t_us - q->click_t < c->click_us;
        for (int a = 0; a < 3; a++) hit |= still_apart(v[a] * bn, p[a], (own ? c->click_mg : c->shock_mg) * bn);
        if (hit && !blank) {
            if (own && (q->click_t == INT64_MIN || s->t_us - q->click_t >= 5 * (int64_t)c->click_us)) {
                q->click_t = s->t_us;
                blank = 1;
                q->k = 0; /* its first, small samples are already in this average: begin it again */
                for (int a = 0; a < 4; a++) q->acc[a] = 0;
            } else still_restart(q);
        }
        if (blank) return;
    }
    for (int a = 0; a < 4; a++) q->acc[a] += (int64_t)still_weight(c, q->k) * v[a];
    if (++q->k < c->block_n) return;
    for (int a = 0; a < 4; a++) {
        q->sum[q->i][a] = q->acc[a];
        q->acc[a] = 0;
    }
    q->k = 0;
    q->i = (uint8_t)((q->i + 1) % CUBIQ_STILL_MAX);
    if (q->n < c->blocks) q->n++;
    const int64_t *w = q->sum[(q->i + CUBIQ_STILL_MAX - 1) % CUBIQ_STILL_MAX];
    const int64_t m2 = sq(w[0]) + sq(w[1]) + sq(w[2]);
    int ok = q->n == c->blocks && q->alive && m2 > sq(900 * bn) && m2 < sq(1100 * bn);
    q->alive = 0; /* every block must show some noise */
    for (int a = 0; a < 4; a++) {
        if (a == 2) continue; /* upward: a tilt hardly changes it */
        int64_t lo = INT64_MAX, hi = INT64_MIN;
        for (int j = 1; j <= q->n; j++) {
            int64_t x = q->sum[(q->i + CUBIQ_STILL_MAX - j) % CUBIQ_STILL_MAX][a];
            if (x < lo) lo = x;
            if (x > hi) hi = x;
        }
        if (hi - lo > (a == 3 ? c->gyro_mdps : c->tilt_mg) * bn) ok = 0;
    }
    q->ok = (uint8_t)ok;
}

/* ---- R40: is somebody working on this table? Spec in cubiq_air.h. */
const cubiq_shake_cfg CUBIQ_SHAKE_R40 = {50, 160, 5000, 20000, 2000000, 30000000, 30000000, 120000000, 1000000};

static void shake_restart(cubiq_shake *q) {
    q->n = q->i = 0;
    q->k = 0;
}

void cubiq_shake_init(cubiq_shake *q, const cubiq_shake_cfg *cfg) {
    cubiq_shake z = {0};
    *q = z;
    q->cfg = cfg ? *cfg : CUBIQ_SHAKE_R40;
    if (q->cfg.block_n < 1) q->cfg.block_n = 1;
    q->hit_us = q->group_us = q->before_us = q->work_us = INT64_MIN;
}

static void shake_hit(cubiq_shake *q, int64_t t) {
    const cubiq_shake_cfg *c = &q->cfg;
    if (q->hit_us == INT64_MIN || t - q->hit_us >= c->pair_min_us) { /* a new group */
        q->before_us = q->hit_us;
        q->group_us = t;
    }
    q->hit_us = t;
    if (t - q->group_us >= c->pair_min_us || (q->before_us != INT64_MIN && t - q->before_us <= c->pair_max_us)) q->work_us = t;
}

void cubiq_shake_step(cubiq_shake *q, const cubiq_air_sample *s, int skip) {
    const cubiq_shake_cfg *c = &q->cfg;
    const int64_t v[3] = {s->ax_mg, s->ay_mg, s->az_mg};
    const int64_t gap = s->t_us - q->last_us;
    if (!q->started || gap <= 0 || gap > c->gap_us) {
        shake_restart(q);
        q->watch_us = s->t_us;
    }
    q->started = 1;
    q->last_us = s->t_us;
    if (skip) { shake_restart(q); return; }
    if (q->k == 0) {
        for (int a = 0; a < 3; a++) q->sum[q->i][a] = 0;
        q->sq[q->i] = 0;
    }
    for (int a = 0; a < 3; a++) q->sum[q->i][a] += v[a];
    q->sq[q->i] += sq(v[0]) + sq(v[1]) + sq(v[2]);
    if (++q->k < c->block_n) return;
    q->k = 0;
    q->i = (uint8_t)((q->i + 1) % CUBIQ_SHAKE_BLOCKS);
    if (q->n < CUBIQ_SHAKE_BLOCKS) q->n++;
    if (q->n < CUBIQ_SHAKE_BLOCKS) return;
    int64_t m[3] = {0, 0, 0}, e = 0;
    const int64_t n = (int64_t)CUBIQ_SHAKE_BLOCKS * c->block_n;
    for (int j = 0; j < CUBIQ_SHAKE_BLOCKS; j++) {
        for (int a = 0; a < 3; a++) m[a] += q->sum[j][a];
        e += q->sq[j];
    }
    if (n * e - sq(m[0]) - sq(m[1]) - sq(m[2]) > sq(n * c->limit_mg)) shake_hit(q, s->t_us);
}
