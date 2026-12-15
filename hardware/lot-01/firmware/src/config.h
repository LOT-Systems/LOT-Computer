// LOT-01 pin map + constants. Rev A schematic: docs/hardware/03-ELECTRONICS-PCB.md
#pragma once

// --- Server ---------------------------------------------------------------
#define LOT_HOST            "lot-systems.com"
#define LOT_API_BASE        "/api/device/v1"
#define LOT_PULL_AI         1          // ask server for AI note when no rule/queue msg

// --- Timing ---------------------------------------------------------------
#define DEFAULT_POLL_S      900        // 15 min; server may override with "n"
#define MSG_HOLD_S          (6 * 3600) // keep last note on screen (memory LCD holds at ~µW)
#define WIFI_TIMEOUT_MS     8000
#define HTTP_TIMEOUT_MS     6000

// --- Pins (ESP32-S3-PICO-1; GPIO26-37 reserved for in-package flash/PSRAM) --
#define PIN_BUTTON          0          // "Copy" — RTC GPIO, wake source (active low)
#define PIN_HAPTIC          1          // LRA driver enable (DRV2603 EN) / ERM MOSFET gate
#define PIN_LCD_SCK         4
#define PIN_LCD_MOSI        5
#define PIN_LCD_CS          6          // Sharp memory LCD SCS is ACTIVE HIGH
#define PIN_LCD_DISP        7
#define PIN_LCD_EXTCOMIN    8          // 1 Hz VCOM toggle (LEDC) while awake
#define PIN_I2C_SDA         2          // BME688 + BQ25120A + PTX30W/BQ51003 status
#define PIN_I2C_SCL         3
#define PIN_CHG_INT         9          // BQ25120A /INT
#define PIN_CAM_PWDN        10         // HM01B0 power-down (camera off by default)
#define PIN_VBAT_ADC        11         // divider ½ → ADC1_CH0 (fallback if no fuel gauge)

// --- Display --------------------------------------------------------------
#define LCD_W               128
#define LCD_H               128
#define MSG_MAX             64

// --- NVS keys -------------------------------------------------------------
#define NVS_NS              "lot01"
#define NVS_SSID            "ssid"
#define NVS_PASS            "pass"
#define NVS_TOKEN           "token"
#define NVS_LAST_ID         "mid"
#define NVS_LAST_TXT        "mtxt"
