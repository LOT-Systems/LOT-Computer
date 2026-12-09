/**
 * LOT SYSTEMS CORPORATION · LOT-HW-01 firmware configuration
 * Pin map: hardware/docs/05-ELECTRICAL.md §2
 */
#pragma once

#define LOT_FW_VERSION          "0.1.0"
#define LOT_API_BASE            "https://lot-systems.com/api/device/v1"
#define LOT_POLL_INTERVAL_S     600      /* default; server may override via inbox.pollInterval */
#define LOT_ENV_INTERVAL_S      1800
#define LOT_LONG_PRESS_MS       1500
#define LOT_DOUBLE_PRESS_MS     350
#define LOT_LIVE_WAIT_S         25       /* long-poll while on the Qi pad */
#define LOT_MSG_MAX             120

/* Pins */
#define PIN_LCD_SCLK   12
#define PIN_LCD_SI     11
#define PIN_LCD_SCS    10
#define PIN_LCD_DISP   13
#define PIN_LCD_EXTCOM 14
#define PIN_I2C_SDA    8
#define PIN_I2C_SCL    9
#define PIN_KEY_COPY   0
#define PIN_IMU_INT    4
#define PIN_QI_CHG     5
#define PIN_QI_PGOOD   6
#define PIN_CAM_EN     7
#define PIN_HAPTIC_EN  2
