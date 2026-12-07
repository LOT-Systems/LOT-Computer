// LOT Pager (SQUARE-01) — pin map, Rev A (ESP32-S3-MINI-1-N4R2)
// Keep in sync with docs/04-ELECTRICAL.md §3.
#pragma once

// Sharp Memory LCD LS013B7DH03 (128x128, SPI, write-only)
#define PIN_LCD_SCK      12
#define PIN_LCD_MOSI     11
#define PIN_LCD_CS       10
#define PIN_LCD_DISP      9   // display on/off
#define PIN_LCD_EXTCOMIN  8   // VCOM toggle (1 Hz) — driven by LEDC

// Shared I2C: BME688 (0x77), MAX17048 (0x36), BMI270 (0x68)
#define PIN_I2C_SDA       1
#define PIN_I2C_SCL       2

// "Copy" button — RTC-capable GPIO so it can wake from deep sleep (active low)
#define PIN_BUTTON        4

// Haptic ERM (via N-MOSFET) — pager buzz
#define PIN_HAPTIC        5

// Qi receiver (BQ51050B) CHG status, open-drain, active low
#define PIN_CHG_N         6

// IMU INT1 — tap-to-wake (RTC GPIO)
#define PIN_IMU_INT       7

// Camera GC0308 (DVP 8-bit)
#define PIN_CAM_PWDN     21
#define PIN_CAM_XCLK     15
#define PIN_CAM_SIOD     PIN_I2C_SDA
#define PIN_CAM_SIOC     PIN_I2C_SCL
#define PIN_CAM_D0       16
#define PIN_CAM_D1       17
#define PIN_CAM_D2       18
#define PIN_CAM_D3       13
#define PIN_CAM_D4       14
#define PIN_CAM_D5       38
#define PIN_CAM_D6       39
#define PIN_CAM_D7       40
#define PIN_CAM_VSYNC    41
#define PIN_CAM_HREF     42
#define PIN_CAM_PCLK     47
