/*
 * CUBIQ(tm) — host test driver for R40: guard G9 (is somebody working on this table?) from the motion sensor, before patience;
 * and a LEAP whose 10 s ran out goes back to the queue. Uses the table, the sensor and the loop of cubiq_r39_test.c.
 *   cubiq_r40_test loop                 scenarios; exits 1 if any check fails
 *   cubiq_r40_test fuzz <seed> <n>      random work, rocking, signals and hands through the main loop; exits 1 on a breach
 *   cubiq_r40_test shake                stdin: i <pair_min> | s <t> <ax> <ay> <az> <skip> | q <now>  ->  level
 *   cubiq_r40_test table <kind> <mg> <rate> <on s> <off s> <n> <seed> <rule> <limit mg>
 *                                       kinds: tap beat hum. rule: 0 = R39, 1 = back to the queue, 2 = and G9 as R06 wrote it, 3 = and G9.
 *                                       n LEAPs (10 min to live) at random moments on a table watched for 130 s and more. Prints:
 *                                       LEAPs, median / 95 % ms, NUDGEs, expired, springs wound for nothing, LEAPs < 30 s after a shake
 *   cubiq_r40_test look <kind> <mg> <rate> <on s> <off s> <n> <seed> <look ms>
 *                                       a sensor switched on at a random moment: of n, how often does it see the work in time?
 */
#define CUBIQ_R39_PART
#include "cubiq_r39_test.c"

static const char *g9_bad;     /* a rule broken inside ms1_40 */
static cubiq_state was_state;
static double stim_s;          /* when the table was last shaken, s after t0 */

static void look40(void) { /* after each ms: nothing starts while somebody works */
    cubiq_state s = L.fsm.state;
    if (s != was_state) {
        int begins = was_state == S_IDLE && (s == S_ARM || s == S_PRECHARGE || s == S_NUDGE || s == S_SETTLE);
        int64_t ago = L.shake.work_us == INT64_MIN ? NEVER : t - L.shake.work_us;
        if (L.shake_on && (begins || s == S_NUDGE) && ago < 30 * S) g9_bad = "moved within 30 s of work";
        if (L.shake_on && begins && (s == S_ARM || s == S_PRECHARGE) && ago < 120 * S) g9_bad = "a jump began within 120 s of work";
        if (L.shake_on && s == S_FIRE && ago < 120 * S) g9_bad = "a LEAP within 120 s of work";
    }
    was_state = s;
}
static void step40(int64_t us) { for (int64_t i = 0; i < us / MS; i++) { ms1(); look40(); } }
static void until40(int64_t most) { for (int64_t i = 0; i < most / MS && !(got[0] && got[1] && got[2] && got[3]); i++) { ms1(); look40(); } }

static double hz_ = 20, mg_, from_, to_, on_ = 1, off_;
static double tool(double s) { /* a tool: mg_ at hz_ from from_ to to_, on_ s of every on_ + off_ */
    if (s < from_ || s >= to_ || fmod(s - from_, on_ + off_) >= on_) return 0;
    return mg_ * sin(PI2 * hz_ * s);
}
static void work(double mg, double a, double b) { mg_ = mg; from_ = a; to_ = b; on_ = 1; off_ = 0; shake = tool; }

static void boot40(int v1, int again, int g9, int letter) {
    boot39(v1, CUBIQ_RESTLESS_US, CUBIQ_PATIENCE_US);
    cubiq_loop_set_again(&L, again);
    if (g9) {
        cubiq_shake_cfg c = CUBIQ_SHAKE_R40;
        if (letter) c.pair_min_us = 0;
        cubiq_loop_set_shake(&L, &c);
    }
    g9_bad = NULL;
    was_state = S_IDLE;
}
/* an hour goes by, then the sensor runs for `warm`; the table moves during all of it */
static void begin(int64_t warm) { fresh(0); step40(warm); }

static int run_loop40(void) {
    const int64_t calm = 200 * MS + T_ARM_LEAP_V0_US + T_LOCK_US + T_RECHECK_US;
    /* ---- back to the queue */
    boot39(0, CUBIQ_RESTLESS_US, CUBIQ_PATIENCE_US);
    CHECK(!L.shake_on && !L.again_on, "off by default");
    w = CALM; w.peak = 5000; w.hz = 2; w.from = 20200 * MS; w.to = 45 * S; /* starts with the winding */
    begin(20 * S); leap(0, 600); until40(90 * S);
    CHECK(isg(0, G_NUDGE) && move_t[0] < 13 * S, "off: rocking starts while it winds, NUDGE after 12.6 s (R39)");
    boot40(0, 1, 0, 0);
    begin(20 * S); leap(0, 600); until40(90 * S);
    CHECK(isg(0, G_LEAP) && arms == 2 && wound_idle == 1 && L.again_n == 1 && move_t[0] > 26 * S && move_t[0] < 27200 * MS, "on: back to the queue, LEAP 1.5 to 2.2 s after the table calms");
    CHECK(deferred == 1 && L.leap_n == 1, "reported as waiting; counts as one LEAP, not two");
    w.to = NEVER;
    boot40(0, 1, 0, 0);
    begin(20 * S); leap(0, 600); until40(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] >= 60200 * MS && move_t[0] < 60210 * MS && L.leap_n == 0 && L.last_ballistic < 0, "never calms: NUDGE 60 s after the first try; no LEAP counted");
    boot40(0, 1, 0, 0);
    begin(20 * S); leap(0, 17); until40(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] < 13 * S, "too little time left: NUDGE, as R39");
    boot40(0, 1, 0, 0);
    w.mute = 25 * S;
    begin(20 * S); leap(0, 600); until40(90 * S);
    CHECK(isg(0, G_NUDGE) && arms == 1 && move_t[0] < 13 * S, "sensor falls silent while wound: NUDGE, as R39");
    boot40(0, 1, 0, 0);
    w.mute = 0; w.to = 45 * S;
    begin(20 * S); leap(0, 600); step40(12 * S);
    for (int k = 0; k < CUBIQ_Q_N; k++) { /* the queue fills up with jumps while the spring is still wound */
        static char b[CUBIQ_WIRE_MAX]; char ts[28];
        cubiq_format_ts(WALL0 + t + 500 * S, ts); ts[19] = 'Z'; ts[20] = 0;
        int n = snprintf(b, sizeof b, "{\"v\":2,\"id\":\"f%d\",\"class\":\"cohort_ping\",\"intent\":\"nudge\",\"priority\":0,\"ttl_s\":600,\"not_before\":\"%s\"}", k, ts);
        cubiq_loop_rx(&L, b, (size_t)n, t);
    }
    until40(90 * S);
    CHECK(isg(0, G_LEAP) && cubiq_loop_queued(&L) == CUBIQ_Q_N - 1, "the queue is full: the least important signal makes room");
    boot40(0, 1, 0, 0);
    w.from = 20200 * MS; w.to = 36 * S;
    begin(20 * S); leap(0, 600); step40(13 * S); leap(1, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && got[1] == 2, "a second badge meanwhile: the class rule still applies to the LEAP that happened");
    /* ---- G9 */
    boot40(0, 1, 1, 0);
    w = CALM; shake = NULL;
    begin(20 * S); leap(0, 600); until40(40 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] == calm && !deferred, "G9 on, calm table: LEAP exactly as before");
    work(200, 0, 60);
    begin(50 * S); leap(0, 600); wire(1, "memory_ready", "nudge", 1, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] > 130 * S && move_t[0] < 133 * S && arms == 1, "a tool until 10 s after the signal: LEAP after 120 s of quiet");
    CHECK(isg(1, G_NUDGE) && move_t[1] > 40 * S && move_t[1] < 42 * S, "a NUDGE after 30 s of quiet");
    begin(50 * S); leap(0, 100); until40(300 * S);
    CHECK(got[0] == 2 && dn[0].kind == OUT_EXPIRED && arms == 0, "expires first: nothing moves (R06), not a NUDGE");
    begin(50 * S); wire(0, "badge_common", "hop", 1, 600); until40(300 * S);
    CHECK(isg(0, G_HOP) && move_t[0] > 130 * S && move_t[0] < 133 * S, "a HOP waits too");
    boot40(0, 1, 1, 0);
    work(200, 20.3, 26);
    begin(20 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && arms == 2 && move_t[0] > 126 * S && move_t[0] < 129 * S && L.leap_n == 1, "work begins while it winds: spring relaxed, LEAP 120 s later");
    boot40(0, 1, 1, 0);
    work(200, 20.3, 26);
    begin(20 * S); leap(0, 60); until40(300 * S);
    CHECK(got[0] == 2 && dn[0].kind == OUT_EXPIRED && arms == 1 && L.fsm.cam == 0 && L.leap_n == 0, "and if it expires: no motion, no LEAP counted, spring relaxed");
    boot40(0, 1, 1, 0);
    work(200, 20.3, 50);
    begin(20 * S); leap(0, 17); until40(300 * S);
    CHECK(got[0] == 2 && dn[0].kind == OUT_EXPIRED && arms == 1 && L.fsm.cam == 0, "no time left and work on the table: nothing, not a NUDGE");
    boot40(0, 1, 1, 0);
    w.peak = 1500; w.hz = 2; w.from = -S; w.to = 185 * S;
    work(200, 30, 40);
    begin(20 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && arms == 1 && move_t[0] > 166 * S && move_t[0] < 167500 * MS, "restless, then work, then restless: 60 s of patience start after the work");
    w = CALM;
    boot40(0, 1, 1, 0);
    work(600, 19.0, 19.3);
    begin(20 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] < 6 * S && L.shake.work_us == INT64_MIN, "one cup put down 1 s before: a few seconds, not two minutes");
    on_ = 0.3; off_ = 9.7; from_ = 9; to_ = 19.5;
    begin(20 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] > 118 * S && L.shake.work_us != INT64_MIN, "two blows 10 s apart: work");
    off_ = 39.7; from_ = 9; to_ = 50;
    begin(52 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] < 4 * S, "two blows 40 s apart: not work");
    boot40(0, 1, 1, 1);
    work(600, 19.0, 19.3);
    begin(20 * S); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] > 118 * S, "R06 to the letter: one cup costs two minutes");
    boot40(0, 1, 1, 0);
    shake = NULL;
    begin(20 * S); leap(0, 600); until40(40 * S); step40(40 * S);
    CHECK(isg(0, G_LEAP) && L.shake.hit_us == INT64_MIN, "its own LEAP is not work");
    w.motor = 200;
    begin(20 * S); leap(0, 600); until40(40 * S); step40(40 * S);
    CHECK(isg(0, G_LEAP) && L.shake.hit_us == INT64_MIN, "nor is its own motor at 200 mg");
    w = CALM;
    work(900, 5, 15);
    fresh(0); step40(4900 * MS); in.lifted = 1; step40(10200 * MS); in.lifted = 0; step40(4900 * MS); leap(0, 600); until40(300 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] == calm, "carried about for 10 s: not work");
    shake = NULL;
    fresh(0); leap(0, 600); until40(40 * S);
    CHECK(isg(0, G_LEAP) && move_t[0] > calm + 700 * MS && move_t[0] < calm + 900 * MS && !deferred, "sensor just switched on: looks for 1 s first");
    for (int v = 0; v < 2; v++) { /* F290, with and without the new guards */
        boot40(0, v, v, 0);
        fresh(0); step40(5 * S); in.lifted = 1; leap(0, 600); step40(3 * S); in.lifted = 0; step40(S);
        wire(1, "memory_ready", "nudge", 1, 600); step40(2 * S);
        CHECK(got[0] == 1 && isg(1, G_NUDGE) && !L.has_active, v ? "the same with G9 and the queue on" : "a LEAP that arrives in a hand ends, and the next signal moves the cube");
    }
    boot40(1, 1, 1, 0);
    cubiq_env e = L.env;
    e.machine_vibration = 1;
    cubiq_loop_set_env(&L, &e);
    begin(20 * S); leap(0, 30); until40(60 * S);
    CHECK(got[0] == 2, "the old flag still works");
    CHECK(!g9_bad && L.fsm.illegal == 0 && L.faults == 0, "no rule broken, no illegal state, no fault");
    return fails != 0;
}

static double tab_mg(double s) { double v = sh(s); if (fabs(v) > 30) stim_s = s; return v; }

static int run_table40(char **a) {
    sh_kind = !strcmp(a[2], "tap") ? 0 : !strcmp(a[2], "beat") ? 1 : 2;
    sh_mg = atof(a[3]); sh_rate = atof(a[4]); sh_on = atof(a[5]); sh_off = atof(a[6]);
    int n = atoi(a[7]), rule = atoi(a[9]), nl = 0, nn = 0, ex = 0, idle = 0, close_ = 0;
    uint64_t sd = strtoull(a[8], NULL, 10);
    boot40(0, rule >= 1, rule >= 2, rule == 2);
    if (rule >= 2) L.shake.cfg.limit_mg = atoi(a[10]);
    static int64_t ml[5000];
    shake = tab_mg;
    for (int i = 0; i < n && i < 5000; i++) {
        w = CALM;
        rs = 88172645463325252ULL;
        seed(sd * 100003 + (uint64_t)i); /* the same moments for every rule */
        sh_begin();
        stim_s = -1e9;
        fresh(0); step40(130 * S + rn(4000) * MS);
        leap(0, 600);
        double at = -1;
        for (int j = 0; j < 640000 && !got[0]; j++) {
            ms1();
            if (at < 0 && L.fsm.state == S_FIRE) at = (double)(t - t0) * 1e-6 - stim_s;
        }
        idle += wound_idle;
        if (isg(0, G_LEAP)) { ml[nl++] = move_t[0]; close_ += at >= 0 && at < 30; }
        else if (isg(0, G_NUDGE)) nn++;
        else ex++;
    }
    qsort(ml, (size_t)nl, sizeof *ml, cmp64);
    printf("%d %lld %lld %d %d %d %d\n", nl, (long long)(nl ? ml[nl / 2] / MS : -1), (long long)(nl ? ml[nl * 95 / 100] / MS : -1), nn, ex, idle, close_);
    return L.fsm.illegal || L.faults;
}

static int run_look(char **a) {
    sh_kind = !strcmp(a[2], "tap") ? 0 : !strcmp(a[2], "beat") ? 1 : 2;
    sh_mg = atof(a[3]); sh_rate = atof(a[4]); sh_on = atof(a[5]); sh_off = atof(a[6]);
    int n = atoi(a[7]), seen = 0;
    int64_t look = atoll(a[9]) * MS;
    seed(strtoull(a[8], NULL, 10));
    for (int i = 0; i < n; i++) {
        cubiq_shake q;
        cubiq_shake_init(&q, NULL);
        sh_begin();
        for (int64_t x = 0; x < look; x += 625) {
            double v = sh((double)x * 1e-6 + 600); /* the work began long before the sensor */
            cubiq_air_sample m = {x, (int32_t)lrint(0.3 * v) + rn(13) - 6, (int32_t)lrint(0.3 * v) + rn(13) - 6, 1000 + (int32_t)lrint(v) + rn(13) - 6, 0};
            cubiq_shake_step(&q, &m, 0);
        }
        seen += q.work_us != INT64_MIN || cubiq_shake_level(&q, look) > 0;
    }
    printf("%d\n", seen);
    return 0;
}

static int run_shake(void) {
    cubiq_shake q;
    char l[200];
    long long x;
    long a, b, c, k;
    cubiq_shake_init(&q, NULL);
    while (fgets(l, sizeof l, stdin)) {
        if (sscanf(l, "i %lld", &x) == 1) { cubiq_shake_cfg g = CUBIQ_SHAKE_R40; g.pair_min_us = x; cubiq_shake_init(&q, &g); }
        else if (sscanf(l, "q %lld", &x) == 1) printf("%d\n", cubiq_shake_level(&q, x));
        else if (sscanf(l, "s %lld %ld %ld %ld %ld", &x, &a, &b, &c, &k) == 5) {
            cubiq_air_sample v = {x, (int32_t)a, (int32_t)b, (int32_t)c, 0};
            cubiq_shake_step(&q, &v, (int)k);
        }
    }
    return 0;
}

static int run_fuzz40(uint64_t sd, int n) {
    long c[4] = {0, 0, 0, 0}, back = 0, worked = 0, hands = 0;
    seed(sd);
    boot40(0, 1, 1, 0);
    for (int i = 0; i < n; i++) {
        const char *bad = NULL;
        int kind = rn(5), others = rn(3), ttl = rn(3) ? 600 : 10 + rn(200), hand = rn(6) == 0 ? rn(60000) : -1;
        w = CALM;
        w.lag = rn(9) * MS;
        w.motor = rn(3) ? rn(200) : 0;
        if (kind == 1 || kind == 2) { w.peak = rn(2) ? 600 + rn(2500) : 3000 + rn(30000); w.hz = rn(2) ? 0.3 + uni() : 1 + 7 * uni(); w.ph = PI2 * uni(); w.from = 7 * S + rn(20000) * MS; w.to = w.from + rn(rn(2) ? 14000 : 120000) * MS; }
        shake = NULL;
        if (kind >= 2) { double a = 30 * uni(); work(30 + rn(900), a, a + 60 * uni()); hz_ = 12 + 60 * uni(); on_ = 0.2 + 5 * uni(); off_ = rn(2) ? 0 : 20 * uni(); }
        uint32_t n0 = L.again_n;
        if (L.fsm.fall_latch && cubiq_loop_self_test(&L)) bad = "self-test";
        fresh(0);
        int64_t old = L.shake.work_us;
        int leaps0 = L.leap_n; /* fresh() lets an hour go by, but the list keeps them: count from here */
        L.leap_n = L.leap_head = 0;
        (void)leaps0;
        step40(8 * S);
        leap(0, ttl);
        int64_t at[2] = {rn(50000), rn(50000)};
        for (int64_t m = 0; m < 620000 && !(got[0] && m > at[0] && m > at[1] && got[1] && got[2]); m++) {
            for (int k = 0; k < others; k++) if (m == at[k]) wire(1 + k, k ? "badge_common" : "memory_ready", k ? "hop" : "nudge", 1, 600);
            if (hand >= 0) in.lifted = (uint8_t)(m >= hand && m < hand + 3000);
            ms1(); look40();
        }
        in.lifted = 0;
        step40(2 * S);
        int w9 = L.shake.work_us != old;
        if (g9_bad) bad = g9_bad;
        if (L.fsm.illegal || L.faults || L.fsm.cam != 0 || L.fsm.fall_latch) bad = "state";
        for (int k = 0; k <= others; k++) {
            if (!got[k]) bad = "a signal without an end";
            if (got[k] == 2 && !(dn[k].kind == OUT_EXPIRED && w9)) bad = "a signal was lost without work on the table";
        }
        if (isg(0, G_HOP)) bad = "a LEAP became a HOP";
        if (cubiq_loop_queued(&L)) bad = "left in the queue";
        int fired = isg(0, G_LEAP);
        if (!bad && L.leap_n != fired + (got[0] == 1 && !fired && (arms > (int)(L.again_n - n0) || (dn[0].reason && !strcmp(dn[0].reason, "G7_lifted"))))) bad = "LEAPs miscounted";
        if (!bad && kind == 0 && hand < 0 && !others && move_t[0] != 1460 * MS) bad = "a calm table, and not as before";
        if (!bad && fired && arms != 1 + (int)(L.again_n - n0) ) bad = "wound more often than it was given back";
        if (bad) {
            printf("BREACH %d kind %d: %s (got %d %s moved %lld arms %d back %u ttl %d others %d hand %d leap_n %d)\n", i, kind, bad, got[0], dn[0].reason ? dn[0].reason : "-", (long long)move_t[0], arms, L.again_n - n0, ttl, others, hand, L.leap_n);
            return 1;
        }
        c[got[0] == 2 ? 3 : fired ? 0 : dn[0].gesture == G_NUDGE ? 1 : 2]++;
        back += L.again_n - n0;
        worked += w9;
        hands += hand >= 0;
    }
    printf("ok %d signals: %ld LEAPs, %ld NUDGEs, %ld ended in a hand, %ld expired during work; %ld with work, %ld lifted, %ld given back\n", n, c[0], c[1], c[2], c[3], worked, hands, back);
    return 0;
}

int main(int argc, char **argv) {
    (void)r38_main; (void)run_loop39; (void)run_table; (void)run_fuzz39; (void)run_hold;
    if (argc == 2 && !strcmp(argv[1], "loop")) return run_loop40();
    if (argc == 2 && !strcmp(argv[1], "shake")) return run_shake();
    if (argc == 4 && !strcmp(argv[1], "fuzz")) return run_fuzz40(strtoull(argv[2], NULL, 10), atoi(argv[3]));
    if (argc == 11 && !strcmp(argv[1], "table")) return run_table40(argv);
    if (argc == 10 && !strcmp(argv[1], "look")) return run_look(argv);
    fprintf(stderr, "usage: see the top of %s\n", __FILE__);
    return 2;
}
