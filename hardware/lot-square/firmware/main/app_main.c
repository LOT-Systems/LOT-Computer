/*
 * LOT Square (LS-01) — firmware entry point. SKELETON: driver calls are stubs
 * (display_*, haptic_*, sensors_*, lot_client_*) to be implemented in Session 3
 * on the ESP32-S3 dev-kit. See docs/hardware/lot-square/05-FIRMWARE.md.
 */
#include <time.h>
#include <sys/time.h>
#include "esp_sleep.h"
#include "esp_log.h"
#include "driver/rtc_io.h"
#include "inbox.h"

#define PIN_COPY_BTN        GPIO_NUM_4     // RTC GPIO, active-low
#define PIN_IMU_INT         GPIO_NUM_5     // BHI260AP wake (flip/lift)
#define DEFAULT_SYNC_S      1800
#define LONG_PRESS_MS       1500

static const char *TAG = "lot-square";
static RTC_DATA_ATTR uint32_t s_next_sync_at;

// ---- stubs (Session 3) -------------------------------------------------
void display_message(const char *status, const char *text) { ESP_LOGI(TAG, "LCD: %s | %s", status, text); }
void haptic_pager_tap(void) { ESP_LOGI(TAG, "haptic: tap-tap"); }
int  button_hold_ms(void) { return 0; }
int  lot_client_sync_inbox(uint32_t *next_sync_s);      // returns 0 on success, fills inbox
int  lot_client_post_copy(const inbox_item_t *item);    // returns 0 on success, else queued offline
int  lot_client_sync_inbox(uint32_t *next_sync_s) { *next_sync_s = DEFAULT_SYNC_S; return -1; }
int  lot_client_post_copy(const inbox_item_t *item) { (void)item; return -1; }
// -------------------------------------------------------------------------

static uint32_t now_s(void) { return (uint32_t)time(NULL); }

static void fire_due_items(void) {
    inbox_item_t *it;
    while ((it = inbox_next_due(now_s())) != NULL) {
        display_message("", it->text);
        haptic_pager_tap();
    }
}

static void handle_button(void) {
    if (button_hold_ms() >= LONG_PRESS_MS) {
        display_message("", "Capture.");       // camera path: only if cfg.cam (site opt-in)
        return;
    }
    inbox_item_t *cur = inbox_current();
    if (!cur) { display_message("", "Nothing to copy."); return; }
    display_message("", lot_client_post_copy(cur) == 0 ? "Copied to Log." : "Saved. Will sync.");
}

static void sleep_until_next_event(void) {
    uint32_t now = now_s();
    uint32_t next = s_next_sync_at;
    uint32_t due = inbox_next_fire_at();
    if (due && due < next) next = due;
    uint32_t delta = (next > now) ? next - now : 1;
    esp_sleep_enable_timer_wakeup((uint64_t)delta * 1000000ULL);
    esp_sleep_enable_ext0_wakeup(PIN_COPY_BTN, 0);
    esp_sleep_enable_ext1_wakeup(1ULL << PIN_IMU_INT, ESP_EXT1_WAKEUP_ANY_HIGH);
    rtc_gpio_pullup_en(PIN_COPY_BTN);
    ESP_LOGI(TAG, "sleep %lus", (unsigned long)delta);
    esp_deep_sleep_start();
}

void app_main(void) {
    switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT0:  handle_button(); break;
    case ESP_SLEEP_WAKEUP_EXT1:  /* flip/lift: refresh screen */ break;
    case ESP_SLEEP_WAKEUP_TIMER:
    default: break;
    }
    if (now_s() >= s_next_sync_at) {
        uint32_t next_sync_s = DEFAULT_SYNC_S;
        lot_client_sync_inbox(&next_sync_s);   // on failure keep old queue; retry next interval
        s_next_sync_at = now_s() + next_sync_s;
    }
    fire_due_items();
    sleep_until_next_event();
}
