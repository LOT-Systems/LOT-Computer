// LOT Pager P1 — configuration (HW-05 §2). Pins are the EVT draft; DEVKIT uses breakout wiring.
#pragma once

#define LOT_FW_VERSION      "0.1.0"
#define LOT_HW_REV          "P1-EVT"
#define LOT_API_BASE        "https://lot-systems.com"
#define LOT_API_PREFIX      "/api/device/v1"

// Display (Sharp LS013B7DH03)
#define PIN_LCD_SCLK   12
#define PIN_LCD_MOSI   11
#define PIN_LCD_CS     10
#define PIN_LCD_EXTCOM  9
#define PIN_LCD_DISP    8
#define LCD_W 128
#define LCD_H 128

// I2C bus: BME688 0x76, BMA400 0x14, MAX17048 0x36
#define PIN_SDA 5
#define PIN_SCL 6

// Wake sources (RTC-capable)
#define PIN_BTN_COPY    3   // ext0, active low
#define PIN_IMU_INT     4   // ext1
#define PIN_CAM_MOTION  2   // ext1 (if camera enabled)
#define PIN_QI_CHG      1   // BQ51050B /CHG, active low

#define PIN_ERM         7
#define PIN_CAM_EN     41

// Timing
#define POLL_MIN_DEFAULT     15
#define LONG_PRESS_CAPTURE_MS 2000
#define LONG_PRESS_PAIR_MS    5000
#define LONG_PRESS_RESET_MS  10000
#define COPY_QUEUE_MAX         16
#define MSG_MAX_BYTES          96
