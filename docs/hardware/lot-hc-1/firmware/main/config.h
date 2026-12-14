// LOT HC-1 firmware — configuration (Doc 04 §02, Doc 05)
#pragma once

#define HC1_FW_VERSION        "0.1.0"
#define HC1_API_BASE          "https://lot-systems.com"
#define HC1_PATH_NOTIFS       "/api/device/notifications"
#define HC1_PATH_COPY         "/api/device/copy"
#define HC1_PATH_PAIR         "/api/device/pair"
#define HC1_PATH_FIRMWARE     "/api/device/firmware"

#define HC1_DEFAULT_POLL_S    900      // 15 min; server may override via next_poll_s
#define HC1_TEXT_MAX          52       // pager text limit (Doc 05 §08)
#define HC1_COPY_QUEUE_LEN    8        // RTC-RAM queue for offline presses

// Pins (draft — frozen in session S3)
#define PIN_LCD_SCK   12
#define PIN_LCD_MOSI  11
#define PIN_LCD_CS    10
#define PIN_LCD_EXTC   9
#define PIN_LCD_DISP   8
#define PIN_I2C_SDA    4
#define PIN_I2C_SCL    5
#define PIN_IMU_INT1   6
#define PIN_BTN_COPY   7
#define PIN_CAM_EN    41
#define PIN_CAM_MCLK  40
#define PIN_HAPTIC    42
#define PIN_CHG_STAT   2
