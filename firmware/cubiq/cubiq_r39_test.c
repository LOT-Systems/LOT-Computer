/*
 * CUBIQ(tm) — host test driver for R39: patience. A LEAP on a restless table waits with its spring relaxed; a spring that was
 * wound when the cube fell is relaxed after a fixed time. Uses the table, the sensor and the loop of cubiq_r38_test.c.
 *   cubiq_r39_test loop                 scenarios; exits 1 if any check fails
 *   cubiq_r39_test fuzz <seed> <n>      random tables and signals through the main loop; exits 1 on a breach
 *   cubiq_r39_test hold <seed> <n>      random falls, hands and floors, state machine only; exits 1 on a breach
 *   cubiq_r39_test table <kind> <mg> <rate> <on s> <off s> <n> <seed> <restless us> <patience us>
 *                                       kinds: tap beat hum. n LEAPs at random moments, the table busy for <on>, quiet for <off>.
 *                                       patience 0 = R38. Prints: LEAPs, springs wound for nothing, motion of a LEAP median / 95 % ms,
 *                                       NUDGEs, motion of a NUDGE median / 95 % ms, gestures without any motion
 */
#define main r38_main
#include "cubiq_r38_test.c"
#undef main

#define MS 1000LL
#define S 1000000LL

static int64_t sig_t[4], move_t[4], arm_t, unlock_t;
static int arms, wound_idle;      /* times the spring was wound; wound and relaxed without a flight */
static cubiq_out dn[4];
static int got[4], lost, deferred;
static char ids[4][16];

static double (*shake)(double s);  /* extra vertical shake, mg, at s seconds after t0; NULL = none */

static void wire(int k, const char *cls, const char *g, int prio, int ttl) {
    char b[CUBIQ_WIRE_MAX], ts[28];
    cubiq_format_ts(WALL0 + t, ts);
    ts[19] = 'Z'; ts[20] = 0;
    snprintf(ids[k], sizeof ids[k], "p%d", ++seq);
    int n = snprintf(b, sizeof b, "{\"v\":2,\"id\":\"%s\",\"class\":\"%s\",\"intent\":\"%s\",\"priority\":%d,\"ttl_s\":%d,\"not_before\":\"%s\"}", ids[k], cls, g, prio, ttl, ts);
    sig_t[k] = t;
    move_t[k] = -1;
    got[k] = 0;
    if (cubiq_loop_rx(&L, b, (size_t)n, t)) lost++;
}

static int running = -1; /* which signal the cube performs */

static void ms1(void) {
    t += MS;
    for (; next_s <= t - w.lag; next_s += 625) {
        if (w.mute && next_s - t0 >= w.mute) continue;
        cubiq_air_sample s = sense(next_s);
        if (shake) {
            double v = shake((double)(next_s - t0) * 1e-6);
            s.ax_mg += (int32_t)lrint(0.3 * v);
            s.ay_mg += (int32_t)lrint(0.3 * v);
            s.az_mg += (int32_t)lrint(v);
            s.pitch_mdps += (int32_t)lrint(10 * v);
        }
        cubiq_loop_imu(&L, &s, 1);
    }
    cubiq_loop_tick(&L, &in, t);
    cubiq_out o;
    while (cubiq_loop_pop(&L, &o)) {
        for (int k = 0; k < 4; k++) {
            if (!got[k] && !strcmp(o.id, ids[k])) {
                if (o.kind == OUT_PERFORMED) running = k;
                if (o.kind == OUT_DEFERRED) deferred++;
                if (o.kind == OUT_DONE) { dn[k] = o; got[k] = 1; }
                if (o.kind == OUT_EXPIRED || o.kind == OUT_COALESCED || o.kind == OUT_EVICTED) { dn[k] = o; got[k] = 2; lost++; }
            }
        }
    }
    if (L.fsm.state == last) return;
    last = L.fsm.state;
    int run = last == S_ARM || last == S_LOCK || last == S_UNLOCK || last == S_DECOCK;
    if (run && (motor_on < 0 || motor_off >= 0)) { motor_on = L.fsm.entry; motor_off = lock_t = -1; }
    if (!run && motor_on >= 0 && motor_off < 0) motor_off = L.fsm.entry + 5000;
    if (last == S_LOCK) lock_t = L.fsm.entry;
    if (last == S_ARM) { arms++; arm_t = L.fsm.entry; off_table = -1; }
    if (last == S_UNLOCK) { wound_idle++; unlock_t = L.fsm.entry; }
    if (running >= 0 && move_t[running] < 0 && (last == S_FIRE || last == S_NUDGE || last == S_HOP_STROKE || last == S_SETTLE)) move_t[running] = L.fsm.entry - sig_t[running];
    if (last == S_FIRE) { off_table = L.fsm.end + T_LEAP_STROKE_US; on_table = off_table + 125200; }
}

/* a fresh moment: the sensor has run for `warm` us on the table as it is described by w and shake */
static void fresh(int64_t warm) {
    for (int k = 0; k < 4; k++) { ids[k][0] = 0; got[k] = 1; }
    off_table = on_table = motor_on = motor_off = lock_t = arm_t = unlock_t = -1;
    arms = wound_idle = lost = deferred = 0;
    running = -1;
    L.fsm.n = 1;
    t += 3700 * S;
    t0 = t;
    next_s = t;
    for (int64_t i = 0; i < warm / MS; i++) ms1();
}
static void finish(int64_t most) { for (int64_t i = 0; i < most / MS && !(got[0] && got[1] && got[2] && got[3]); i++) ms1(); }
static void boot39(int v1, int64_t x, int64_t h) { boot(1, v1); cubiq_loop_set_patience(&L, x, h, CUBIQ_RELAX_US); shake = NULL; }
static void leap(int k, int ttl) { wire(k, "badge_rare", "leap", 2, ttl); }
static int isg(int k, cubiq_gesture g) { return got[k] == 1 && dn[k].gesture == g; }

static int fall_case(uint8_t still, int64_t relax, int64_t hand_at, int64_t hand_for, int64_t fall_at, int64_t end, int64_t *when) {
    cubiq_fsm f;
    cubiq_plan p = {G_LEAP, 0, 0, 0, 0, 0, 0};
    cubiq_inputs k;
    memset(&k, 0, sizeof k);
    k.sleeve_ok = 1;
    cubiq_fsm_init(&f, NULL, NULL, NULL);
    f.hold_relax_us = relax;
    cubiq_fsm_start(&f, &p, &k);
    *when = -1;
    for (int64_t x = 0; x < end; x += 10 * MS) {
        k.fall = (x >= 500 * MS && x < 700 * MS) || (fall_at >= 0 && x >= fall_at && x < fall_at + 200 * MS);
        k.lifted = hand_at >= 0 && x >= hand_at && x < hand_at + hand_for;
        k.imu_still = still && x > 2 * S;
        cubiq_fsm_poll(&f, &k, x);
        if (*when < 0 && f.state == S_DECOCK) *when = x;
    }
    return f.cam == 0 && f.state == S_SAFE_HOLD && f.fall_latch && !f.illegal && !f.fired;
}

static int run_loop39(void) {
    int64_t a;
    boot(1, 0);
    shake = NULL;
    w = CALM; w.peak = 5000; w.hz = 2; w.to = NEVER; w.from = -S;
    CHECK(L.patience_us == 0 && L.fsm.hold_relax_us == 0, "off by default");
    fresh(20 * S); leap(0, 600); finish(40 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] > 11 * S, "off: winds, waits 10 s, NUDGE (R38)");
    boot39(0, CUBIQ_RESTLESS_US, CUBIQ_PATIENCE_US);
    w = CALM;
    fresh(20 * S); leap(0, 600); finish(40 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] == 200 * MS + T_ARM_LEAP_V0_US + T_LOCK_US + T_RECHECK_US && !deferred, "calm table: LEAP exactly as before");
    w.peak = 5000; w.hz = 2; w.to = NEVER; w.from = -S;
    fresh(20 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 0 && move_t[0] >= 60200 * MS && move_t[0] < 60210 * MS && deferred == 1, "never still: the spring is never wound, NUDGE after 60 s");
    w.from = 19 * S; w.to = 21 * S;
    fresh(20 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_LEAP) && !deferred && move_t[0] < 1800 * MS, "restless for only 1 s: winds at once and is ready when the table calms");
    w.from = -S;
    w.to = 50 * S; /* counted from fresh: 30 s after the signal */
    fresh(20 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_LEAP) && arms == 1 && wound_idle == 0 && move_t[0] > 31500 * MS && move_t[0] < 32200 * MS, "the table calms after 30 s: LEAP 1.5 to 2.2 s later");
    w.to = NEVER;
    fresh(20 * S); leap(0, 20); finish(90 * S);
    CHECK(isg(0, G_NUDGE) && move_t[0] >= 14 * S && move_t[0] <= 15 * S, "expires after 20 s: NUDGE 5 s before that");
    fresh(20 * S); leap(0, 600);
    for (int i = 0; i < 5000; i++) ms1();
    wire(1, "memory_ready", "nudge", 1, 600); finish(90 * S);
    CHECK(isg(1, G_NUDGE) && move_t[1] >= 0 && move_t[1] < 300 * MS && isg(0, G_NUDGE), "another signal does not wait for the LEAP");
    w.to = 30 * S;
    fresh(20 * S); leap(0, 600);
    w.mute = 25 * S; finish(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] < 20 * S, "sensor falls silent while waiting: as R38, NUDGE");
    w = CALM; w.stuck = 1;
    fresh(20 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 0, "sensor repeats itself: NUDGE after 60 s, spring never wound");
    w = CALM; w.peak = 5000; w.hz = 2; w.to = NEVER; w.from = -S;
    fresh(2 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] < 13 * S, "sensor on for only 2 s: it does not know yet, as R38");
    boot39(0, CUBIQ_RESTLESS_US, 1);
    fresh(20 * S); leap(0, 600); finish(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 0 && move_t[0] < 210 * MS, "patience 1: NUDGE at once");
    CHECK(L.leap_n == 0 && L.last_ballistic < 0, "that NUDGE does not count as a LEAP in the hourly limit");
    CHECK(L.fsm.illegal == 0 && L.faults == 0, "no illegal state, no fault");
    /* the wound spring after a fall at 0.5 s */
    CHECK(fall_case(1, 60 * S, -1, 0, -1, 10 * S, &a) && a < 2100 * MS, "fall, then still: relaxes at once, as before");
    CHECK(!fall_case(0, 0, -1, 0, -1, 7200 * S, &a) && a < 0, "off, never still: wound for two hours (F284)");
    CHECK(fall_case(0, 60 * S, -1, 0, -1, 90 * S, &a) && a >= 60600 * MS && a <= 60800 * MS, "on, never still: relaxes 60 s after the fall");
    CHECK(fall_case(0, 60 * S, 30 * S, 5 * S, -1, 120 * S, &a) && a >= 94900 * MS && a <= 95100 * MS, "picked up for 5 s: 60 s after it was put down");
    CHECK(fall_case(0, 60 * S, -1, 0, 40 * S, 120 * S, &a) && a >= 100100 * MS && a <= 100300 * MS, "falls again: 60 s after the second fall");
    CHECK(!fall_case(0, 60 * S, 30 * S, 9000 * S, -1, 7200 * S, &a) && a < 0, "stays in a hand or a bag: still wound after two hours (open)");
    return fails != 0;
}

static double sh_mg, sh_rate, sh_on, sh_off, sh_hit, sh_amp, sh_next, sh_phase;
static int sh_kind;
static double sh(double s) { /* called once per sample, in order */
    double c = fmod(s + sh_phase, sh_on + sh_off);
    int on = sh_off <= 0 || c < sh_on;
    if (sh_kind == 2) return on ? sh_mg * sin(PI2 * sh_rate * s) : 0;
    while (s >= sh_next) {
        if (on) { sh_hit = sh_next; sh_amp = sh_mg * (0.5 + uni()); }
        sh_next += sh_kind == 0 ? -log(uni()) / sh_rate : 60 / sh_rate;
    }
    double u = s - sh_hit;
    return u >= 0 && u < 1 ? sh_amp * exp(-u / 0.06) * sin(PI2 * 25 * u) : 0;
}
static void sh_begin(void) { sh_hit = -9; sh_next = 0; sh_phase = uni() * (sh_on + sh_off); }

static int cmp64(const void *a, const void *b) { int64_t x = *(const int64_t *)a, y = *(const int64_t *)b; return (x > y) - (x < y); }

static int run_table(char **a) {
    sh_kind = !strcmp(a[2], "tap") ? 0 : !strcmp(a[2], "beat") ? 1 : 2;
    sh_mg = atof(a[3]); sh_rate = atof(a[4]); sh_on = atof(a[5]); sh_off = atof(a[6]);
    int n = atoi(a[7]), nl = 0, nn = 0, none = 0, idle = 0;
    uint64_t sd = strtoull(a[8], NULL, 10);
    boot39(0, atoll(a[9]), atoll(a[10]));
    static int64_t ml[5000], mn[5000];
    shake = sh;
    for (int i = 0; i < n && i < 5000; i++) {
        w = CALM;
        rs = 88172645463325252ULL;
        seed(sd * 100003 + (uint64_t)i); /* the same moments for every rule */
        sh_begin();
        fresh(8 * S + rn(4000) * MS);
        leap(0, 600);
        finish(100 * S);
        idle += wound_idle;
        if (isg(0, G_LEAP)) ml[nl++] = move_t[0];
        else if (isg(0, G_NUDGE)) mn[nn++] = move_t[0];
        else none++;
    }
    qsort(ml, (size_t)nl, sizeof *ml, cmp64);
    qsort(mn, (size_t)nn, sizeof *mn, cmp64);
    printf("%d %d %lld %lld %d %lld %lld %d\n", nl, idle, (long long)(nl ? ml[nl / 2] / MS : -1), (long long)(nl ? ml[nl * 95 / 100] / MS : -1), nn,
           (long long)(nn ? mn[nn / 2] / MS : -1), (long long)(nn ? mn[nn * 95 / 100] / MS : -1), none);
    return L.fsm.illegal || L.faults;
}

static int run_fuzz39(uint64_t sd, int n) {
    long c[3] = {0, 0, 0}, held = 0, extra = 0, blind = 0;
    seed(sd);
    boot39(0, CUBIQ_RESTLESS_US, CUBIQ_PATIENCE_US);
    for (int i = 0; i < n; i++) {
        const char *bad = NULL;
        int kind = rn(6);
        w = CALM;
        w.lag = rn(9) * MS;
        w.motor = rn(3) ? rn(200) : 0;
        w.peak = kind ? 3000 + rn(30000) : 0;
        w.hz = 1 + 7 * uni();
        w.ph = PI2 * uni();
        int64_t warm = 8 * S, ask = warm; /* times in w count from the start of the sensor */
        w.from = rn(3) ? -S : ask - 6 * S + rn(20000) * MS;
        w.to = kind == 1 ? NEVER : w.from + rn(rn(2) ? 12000 : 80000) * MS;
        if (kind == 5) w.mute = ask + rn(20000) * MS;
        int ttl = rn(3) ? 600 : 10 + rn(40), others = rn(3);
        fresh(warm);
        leap(0, ttl);
        int64_t at[2] = {rn(50000), rn(50000)};
        for (int64_t m = 0; m < 110000 && !(got[0] && m > at[0] && m > at[1] && got[1] && got[2]); m++) {
            for (int k = 0; k < others; k++) if (m == at[k]) wire(1 + k, k ? "badge_common" : "memory_ready", k ? "hop" : "nudge", 1, 600);
            ms1();
        }
        for (int k = 0; k < 1500; k++) ms1();
        if (w.mute && L.fsm.fall_latch && w.mute >= on_table - t0 - 130 * MS && w.mute <= on_table - t0 + 5 * MS && L.fsm.cam == 0) {
            blind++; /* the sensor died in mid-air: the cube takes it for a fall, as in R36 */
            if (cubiq_loop_self_test(&L)) bad = "self-test";
            if (!bad) continue;
        }
        if (L.fsm.illegal || L.faults || L.fsm.cam != 0 || L.fsm.fall_latch) bad = "state";
        if (lost || got[0] != 1 || (others > 0 && got[1] != 1) || (others > 1 && got[2] != 1)) bad = "a signal was lost";
        if (!isg(0, G_LEAP) && !isg(0, G_NUDGE)) bad = "a LEAP that did not move";
        if (!bad && move_t[0] > ttl * S + 200 * MS && !arms) bad = "moved after it expired";
        if (!bad && arms && w.peak > 0 && !w.mute) { /* the last winding: was there a still moment to justify it? */
            int64_t r = arm_t - t0;
            if (w.from < r - 3900 * MS && w.to > r + 100 * MS) bad = "wound on a table that had rocked for 3.9 s";
        }
        if (!bad && !others && !w.mute) {
            if (w.peak <= 0 && move_t[0] != 1460 * MS) bad = "a calm table, and not as R38";
            if (w.peak > 0 && w.to < ask + 55 * S && w.to < ask + (ttl - 7) * S && isg(0, G_NUDGE) && !arms) bad = "gave up although the table had calmed";
            if (w.peak > 0 && w.to > ask && isg(0, G_LEAP) && move_t[0] > w.to - ask + 2300 * MS && w.from < ask - 5 * S) bad = "LEAP too late after the table calmed";
        }
        if (bad) {
            printf("BREACH %d kind %d: %s (moved %lld arms %d from %lld to %lld ttl %d others %d mute %lld)\n", i, kind, bad, (long long)move_t[0], arms, (long long)w.from, (long long)w.to, ttl, others, (long long)w.mute);
            return 1;
        }
        c[isg(0, G_LEAP) ? 0 : arms ? 1 : 2]++;
        held += deferred > 0;
        extra += others;
    }
    printf("ok %d signals + %ld others: %ld waited unwound, %ld LEAPs, %ld NUDGEs after winding, %ld without, %ld sensors dead in mid-air\n", n, extra, held, c[0], c[1], c[2], blind);
    return 0;
}

static int run_hold(uint64_t sd, int n) {
    long by_time = 0, by_still = 0, open = 0;
    seed(sd);
    for (int i = 0; i < n; i++) {
        cubiq_fsm f;
        cubiq_plan p = {G_LEAP, 0, 0, 0, 0, 0, 0};
        cubiq_inputs k;
        memset(&k, 0, sizeof k);
        k.sleeve_ok = 1;
        cubiq_fsm_init(&f, NULL, NULL, NULL);
        f.hold_relax_us = 60 * S;
        cubiq_fsm_start(&f, &p, &k);
        int64_t x = 0, calm = -1, hit = rn(1150) * MS;
        const char *bad = NULL;
        int may_still = rn(2), held = 0;
        while (x < 400 * S && !bad) {
            x += (1 + rn(40)) * MS;
            k.fall = (x >= hit && x < hit + 200 * MS) || (x > hit + 200 * MS && rn(4000) == 0);
            if (rn(3000) == 0) k.lifted = (uint8_t)!k.lifted;
            k.imu_still = (uint8_t)(may_still && x > hit + 2 * S && rn(2000) == 0);
            cubiq_state b = f.state;
            cubiq_fsm_poll(&f, &k, x);
            if (f.state == S_SAFE_HOLD && b != S_SAFE_HOLD) calm = x;
            if (k.fall || k.lifted) calm = x;
            if (b == S_SAFE_HOLD && f.state == S_DECOCK) {
                held = 1;
                if (k.fall) bad = "relaxed while falling";
                else if (k.imu_still) by_still++;
                else if (k.lifted) bad = "relaxed in a hand";
                else if (x - calm < 60 * S) bad = "relaxed too early";
                else by_time++;
            }
            if (b == S_SAFE_HOLD && f.state == S_SAFE_HOLD && f.cam > 0 && calm >= 0 && x - calm >= 60 * S) bad = "should have relaxed";
            if (f.fired || f.illegal || f.fwd_after_fall) bad = "fired or wound after a fall";
        }
        open += !held && f.cam > 0;
        if (bad) { printf("BREACH %d: %s at %lld ms\n", i, bad, (long long)(x / MS)); return 1; }
    }
    printf("ok %d falls: %ld relaxed by time, %ld when still, %ld still wound at the end\n", n, by_time, by_still, open);
    return 0;
}

#ifndef CUBIQ_R39_PART /* R40's driver includes this file */
int main(int argc, char **argv) {
    (void)r38_main;
    if (argc == 2 && !strcmp(argv[1], "loop")) return run_loop39();
    if (argc == 4 && !strcmp(argv[1], "fuzz")) return run_fuzz39(strtoull(argv[2], NULL, 10), atoi(argv[3]));
    if (argc == 4 && !strcmp(argv[1], "hold")) return run_hold(strtoull(argv[2], NULL, 10), atoi(argv[3]));
    if (argc == 11 && !strcmp(argv[1], "table")) return run_table(argv);
    fprintf(stderr, "usage: see the top of %s\n", __FILE__);
    return 2;
}
#endif
