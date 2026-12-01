/*
 * LOT Pager SQ01 — firmware skeleton (ESP-IDF v5.x). See ../05-FIRMWARE.md.
 * Status: architecture skeleton. Drivers are stubs (lot_*), not compiled in this repo yet (moves to hardware/sq01-fw/ in P1).
 */
#include <string.h>
#include "esp_sleep.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "driver/gpio.h"
#include "driver/rtc_io.h"
#include "nvs_flash.h"

#include "lot_display.h"   /* Sharp LS013B7DH05 over SPI          */
#include "lot_net.h"       /* Wi-Fi fast-connect + TLS + CBOR      */
#include "lot_sensors.h"   /* BME688, BMI270, MAX17048 over I2C    */
#include "lot_camera.h"    /* OVM7692 DVP, rail switch + tally LED */
#include "lot_outbox.h"    /* NVS-persisted queue for copy/ack/env */

#define TAG            "sq01"
#define PIN_COPY       GPIO_NUM_0      /* RTC GPIO, active-low metal dome */
#define PIN_IMU_INT    GPIO_NUM_3      /* RTC GPIO, BMI270 INT1 (double-tap) */
#define MSG_RING       16
#define DEFAULT_POLL_S 900

typedef struct { uint8_t id[16]; char t[65]; uint32_t a, x; uint8_t p, shown; } lot_msg_t;

/* Survives deep sleep (RTC slow memory) */
RTC_DATA_ATTR static lot_msg_t ring[MSG_RING];
RTC_DATA_ATTR static uint8_t   cur;
RTC_DATA_ATTR static uint32_t  next_sync_at;

typedef enum { G_NONE, G_SHORT, G_DOUBLE, G_LONG, G_HOLD10 } gesture_t;

static uint32_t now_s(void) { return lot_rtc_unix(); }

static lot_msg_t *next_scheduled(void) {
    lot_msg_t *best = NULL;
    for (int i = 0; i < MSG_RING; i++)
        if (ring[i].t[0] && !ring[i].shown && ring[i].a > now_s() && (!best || ring[i].a < best->a)) best = &ring[i];
    return best;
}

static void show_due(void) {
    for (int i = 0; i < MSG_RING; i++)
        if (ring[i].t[0] && !ring[i].shown && ring[i].a <= now_s() && ring[i].x > now_s()) {
            cur = i; ring[i].shown = 1;
            lot_display_message(ring[i].t, ring[i].p);
            lot_outbox_push_ack(ring[i].id);
        }
}

static void do_sync(void) {
    if (lot_net_connect_fast() != ESP_OK) { next_sync_at = now_s() + 300; return; }
    lot_net_flush_outbox();                       /* copy / ack / telemetry, same TLS session */
    lot_sync_result_t r;
    if (lot_net_sync(&r) == ESP_OK) {             /* GET /api/device/v1/sync (CBOR) */
        for (int i = 0; i < r.count; i++) lot_ring_insert(ring, MSG_RING, &r.msgs[i]);
        uint32_t p = r.next_poll_s ? r.next_poll_s : DEFAULT_POLL_S;
        next_sync_at = now_s() + (p < 120 ? 120 : p > 3600 ? 3600 : p);
    }
    lot_net_off();
}

static void on_copy(void) {                        /* THE COPY BUTTON → Log tab */
    lot_msg_t *m = &ring[cur];
    if (!m->t[0]) return;
    lot_outbox_push_copy(m->id, m->t, now_s());
    lot_display_banner("Copied \xE2\x9C\x93");    /* "Copied ✓" */
    do_sync();                                     /* deliver now; outbox retries if offline */
}

static void on_capture(void) {
    lot_camera_power(true);                        /* tally LED is hard-wired to this rail */
    lot_jpeg_t img;
    if (lot_camera_capture_vga(&img) == ESP_OK) lot_outbox_push_capture(&img);
    lot_camera_power(false);
    do_sync();
}

static void sleep_until_next_event(void) {
    uint32_t wake = next_sync_at;
    lot_msg_t *s = next_scheduled();
    if (s && s->a < wake) wake = s->a;            /* RTC wake for a scheduled "Coffee time!" — no radio */
    uint32_t dt = wake > now_s() ? wake - now_s() : 1;
    esp_sleep_enable_timer_wakeup((uint64_t)dt * 1000000ULL);
    esp_sleep_enable_ext1_wakeup((1ULL << PIN_COPY) | (1ULL << PIN_IMU_INT), ESP_EXT1_WAKEUP_ANY_LOW);
    lot_display_extcomin_lp_start();               /* 1 Hz VCOM toggle by the ULP/LP core */
    esp_deep_sleep_start();
}

void app_main(void) {
    nvs_flash_init();
    lot_sensors_init_lowpower();

    switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT1: {
        uint64_t pins = esp_sleep_get_ext1_wakeup_status();
        if (pins & (1ULL << PIN_IMU_INT)) { lot_display_message(ring[cur].t, 0); break; }
        switch (lot_button_gesture(PIN_COPY)) {
        case G_SHORT:  on_copy(); break;
        case G_DOUBLE: cur = lot_ring_next(ring, MSG_RING, cur); lot_display_message(ring[cur].t, 0); break;
        case G_LONG:   on_capture(); break;
        case G_HOLD10: lot_provisioning_improv_ble(); break;   /* Wi-Fi + pairing (06 §1) */
        default: break;
        }
        break;
    }
    case ESP_SLEEP_WAKEUP_TIMER:
        show_due();
        if (now_s() >= next_sync_at) {
            lot_outbox_push_telemetry_if_changed();    /* delta-coded env + battery */
            do_sync();
            show_due();
        }
        break;
    default: /* cold boot */
        if (!lot_paired()) lot_pairing_flow();         /* device-code flow, shows user_code */
        do_sync();
        show_due();
    }
    sleep_until_next_event();
}
