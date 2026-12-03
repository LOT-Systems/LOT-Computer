/* LOT Tile — main loop skeleton. HAL functions are stubs, implemented in P1 on ESP-IDF. */
#include "lot_api.h"
#include <stdbool.h>

typedef enum { WAKE_TIMER, WAKE_COPY, WAKE_COPY_LONG, WAKE_TAP, WAKE_CHARGER } wake_t;

/* HAL (to implement) */
wake_t hal_wake_reason(void);
bool   hal_wifi_up(void);
void   hal_lcd_text(const char *s);
void   hal_lcd_flash(const char *s, int ms);
void   hal_read_sensors(lot_telemetry_t *t);
bool   hal_telemetry_due(void);
int    hal_camera_capture_and_post(void);
void   hal_deep_sleep(uint32_t seconds);
uint32_t nvs_get_u32(const char *k);  void nvs_set_u32(const char *k, uint32_t v);

void app_main(void) {
    static lot_msg_t current;
    uint32_t next = LOT_POLL_DEFAULT_S;
    wake_t why = hal_wake_reason();

    if (!hal_wifi_up()) { hal_lcd_flash("Offline.", 1500); hal_deep_sleep(next); return; }

    if (why == WAKE_COPY) {
        if (lot_copy(nvs_get_u32("cur_id")) == 0) hal_lcd_flash("Copied.", 2000);
    } else if (why == WAKE_COPY_LONG) {
        hal_camera_capture_and_post();               /* LED is hardware-tied to camera power */
    }

    if (lot_inbox(nvs_get_u32("since"), &current, &next) == 1) {
        hal_lcd_text(current.text);                  /* memory LCD holds this while asleep */
        nvs_set_u32("since", current.id);
        nvs_set_u32("cur_id", current.id);
    }

    if (hal_telemetry_due()) { lot_telemetry_t t; hal_read_sensors(&t); lot_telemetry(&t); }

    hal_deep_sleep(next);
}
