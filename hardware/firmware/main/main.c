/**
 * LOT SYSTEMS CORPORATION · LOT-HW-01 "Square" firmware — wake/dispatch/sleep loop.
 * State machine: hardware/docs/06-FIRMWARE.md §3
 *
 * Status (S0, 2026-12-09): skeleton. lot_capsule.c is host-tested; the drivers referenced
 * below (lot_display/lot_sensors/lot_camera/lot_api/lot_power) are specified, written in S1
 * against the dev-kit (ESP32-S3 DevKitC + Sharp LS013B7DH03 breakout + BME688 breakout).
 */
#include <string.h>
#include "esp_sleep.h"
#include "esp_mac.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "nvs_flash.h"
#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "lot_config.h"
#include "lot_capsule.h"
#include "lot_display.h"
#include "lot_sensors.h"
#include "lot_camera.h"
#include "lot_api.h"
#include "lot_power.h"

static const char *TAG = "lot";

/* Survives deep sleep */
RTC_DATA_ATTR static uint32_t s_session;
RTC_DATA_ATTR static char s_cursor[24];
RTC_DATA_ATTR static char s_msg_id[16];
RTC_DATA_ATTR static char s_msg_text[LOT_MSG_MAX + 1];
RTC_DATA_ATTR static uint32_t s_poll_s = LOT_POLL_INTERVAL_S;
RTC_DATA_ATTR static uint32_t s_last_env;

typedef enum { PRESS_NONE, PRESS_SHORT, PRESS_LONG, PRESS_DOUBLE } press_t;

static press_t classify_press(void) {
    int64_t t0 = esp_timer_get_time();
    while (gpio_get_level(PIN_KEY_COPY) == 0) {
        if ((esp_timer_get_time() - t0) / 1000 >= LOT_LONG_PRESS_MS) return PRESS_LONG;
        vTaskDelay(pdMS_TO_TICKS(10));
    }
    int64_t t1 = esp_timer_get_time();
    while ((esp_timer_get_time() - t1) / 1000 < LOT_DOUBLE_PRESS_MS) {
        if (gpio_get_level(PIN_KEY_COPY) == 0) return PRESS_DOUBLE;
        vTaskDelay(pdMS_TO_TICKS(10));
    }
    return PRESS_SHORT;
}

void app_main(void) {
    nvs_flash_init();
    lot_power_init();
    lot_display_init();
    lot_sensors_init();

    lot_capsule_t cap = {0};
    esp_efuse_mac_get_default(cap.device_id); /* 6 B MAC, padded to 8 */
    cap.session = ++s_session;
    cap.battery_pct = lot_power_battery_pct();
    cap.unix_time = lot_power_unix_time();

    esp_sleep_wakeup_cause_t why = esp_sleep_get_wakeup_cause();
    if (why == ESP_SLEEP_WAKEUP_EXT0) {
        switch (classify_press()) {
            case PRESS_SHORT:
                if (s_msg_id[0]) {
                    lot_capsule_add(&cap, LOT_EV_COPY, s_msg_id);
                    lot_display_flash("Copied.");
                }
                break;
            case PRESS_LONG: {
                char ref[16] = {0};
                lot_display_flash("Photo.");
                if (lot_camera_capture_and_upload(ref, sizeof ref) == 0)
                    lot_capsule_add(&cap, LOT_EV_PHOTO, ref);
                break;
            }
            case PRESS_DOUBLE:
                lot_display_weather(lot_sensors_last());
                break;
            default: break;
        }
    }

    if (cap.unix_time - s_last_env >= LOT_ENV_INTERVAL_S) {
        lot_env_t env;
        if (lot_sensors_sample(&env) == 0) {
            cap.has_env = 1;
            cap.temp_c100 = env.temp_c100; cap.rh_x10 = env.rh_x10;
            cap.hpa_x10 = env.hpa_x10; cap.iaq = env.iaq; cap.ai_class = env.ai_class;
            s_last_env = cap.unix_time;
        }
    }

    bool live = lot_power_on_charger();
    if (lot_api_connect() == 0) {
        do {
            if (cap.n_events || cap.has_env) {
                uint8_t buf[256];
                size_t n = lot_capsule_pack(&cap, buf, sizeof buf);
                if (n && lot_api_post_events(buf, n) == 0) { cap.n_events = 0; cap.has_env = 0; }
                else if (n) lot_api_queue_offline(buf, n);
            }
            lot_inbox_msg_t msg;
            int got = lot_api_get_inbox(s_cursor, live ? LOT_LIVE_WAIT_S : 0, &msg, &s_poll_s);
            if (got > 0) {
                strncpy(s_msg_id, msg.id, sizeof s_msg_id - 1);
                strncpy(s_msg_text, msg.text, LOT_MSG_MAX);
                strncpy(s_cursor, msg.id, sizeof s_cursor - 1);
                lot_power_haptic_pager();          /* 2 short pulses */
                lot_display_message(s_msg_text, true /* inverse 3 s */);
                lot_capsule_add(&cap, LOT_EV_ACK, msg.id);
            }
            live = lot_power_on_charger();
        } while (live);
        lot_api_disconnect();
    } else {
        ESP_LOGW(TAG, "offline; %d events queued", cap.n_events);
    }

    lot_display_idle(s_msg_text, lot_sensors_last(), cap.battery_pct);
    lot_power_sleep(s_poll_s); /* arms ext0 COPY, ext1 IMU+Qi, timer; never returns */
}
