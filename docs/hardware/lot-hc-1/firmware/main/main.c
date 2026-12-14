// LOT HC-1 firmware — main state machine (skeleton, session 1).
// ESP-IDF v5.x. Drivers (display.c, sensors.c, lot_api.c, button.c) land in S5.
#include <string.h>
#include "esp_sleep.h"
#include "esp_log.h"
#include "esp_attr.h"
#include "driver/gpio.h"
#include "config.h"
#include "lot_api.h"

static const char *TAG = "hc1";

typedef struct {
    char nid[16];
    char text[HC1_TEXT_MAX + 1];
    char pressed_at[25];
} copy_evt_t;

// Survive deep sleep: last message, cursor, unsent COPY presses.
RTC_DATA_ATTR static char     s_cursor[25];
RTC_DATA_ATTR static char     s_last_nid[16];
RTC_DATA_ATTR static char     s_last_text[HC1_TEXT_MAX + 1];
RTC_DATA_ATTR static copy_evt_t s_queue[HC1_COPY_QUEUE_LEN];
RTC_DATA_ATTR static uint8_t  s_queue_len;
RTC_DATA_ATTR static uint32_t s_poll_s = HC1_DEFAULT_POLL_S;

static void queue_copy(void) {
    if (s_queue_len >= HC1_COPY_QUEUE_LEN || s_last_nid[0] == 0) return;
    copy_evt_t *e = &s_queue[s_queue_len++];
    strlcpy(e->nid, s_last_nid, sizeof e->nid);
    strlcpy(e->text, s_last_text, sizeof e->text);
    lot_api_now_iso(e->pressed_at, sizeof e->pressed_at);
}

static void flush_copies(void) {
    uint8_t sent = 0;
    while (sent < s_queue_len) {
        copy_evt_t *e = &s_queue[sent];
        if (lot_api_copy(e->nid, e->text, e->pressed_at) != 0) break; // keep rest queued
        sent++;
    }
    memmove(s_queue, s_queue + sent, (s_queue_len - sent) * sizeof(copy_evt_t));
    s_queue_len -= sent;
}

static void sleep_now(void) {
    esp_sleep_enable_timer_wakeup((uint64_t)s_poll_s * 1000000ULL);
    esp_sleep_enable_ext0_wakeup(PIN_BTN_COPY, 0);          // COPY, active-low
    esp_sleep_enable_ext1_wakeup(1ULL << PIN_IMU_INT1, ESP_EXT1_WAKEUP_ANY_HIGH);
    ESP_LOGI(TAG, "sleep %lus, queued=%u", (unsigned long)s_poll_s, s_queue_len);
    esp_deep_sleep_start();
}

void app_main(void) {
    switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT0:                 // COPY pressed
        queue_copy();
        lot_ui_show(s_queue_len ? "Queued." : "");
        if (lot_api_connect() == 0) {
            flush_copies();
            if (s_queue_len == 0) lot_ui_show("Copied.");
        }
        break;
    case ESP_SLEEP_WAKEUP_EXT1:                 // tap / face-down
        lot_ui_show(s_last_text);
        break;
    default: {                                   // timer or first boot
        lot_env_t env;
        lot_sensors_read(&env);
        if (lot_api_connect() == 0) {
            lot_msg_t msg;
            if (lot_api_poll(s_cursor, &env, &msg, &s_poll_s) == 0 && msg.nid[0]) {
                strlcpy(s_last_nid, msg.nid, sizeof s_last_nid);
                strlcpy(s_last_text, msg.text, sizeof s_last_text);
                strlcpy(s_cursor, msg.cursor, sizeof s_cursor);
                lot_ui_show(s_last_text);
                if (msg.priority > 0) lot_haptic_buzz(msg.priority);
            }
            flush_copies();
        }
    }
    }
    lot_api_disconnect();
    sleep_now();
}
