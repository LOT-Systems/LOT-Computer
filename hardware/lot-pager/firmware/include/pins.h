// LOT·PAGER Rev A pin map (ESP32-S3). Matches docs/hardware/LOT-PAGER-05-FIRMWARE.md §2.
#pragma once
// Sharp Memory LCD LS013B7DH03 (SPI, write-only)
#define PIN_LCD_SCK    12
#define PIN_LCD_MOSI   11
#define PIN_LCD_CS     10
#define PIN_LCD_EXTCOM 9    // 1 Hz VCOM toggle (or EXTMODE low = software VCOM)
#define PIN_LCD_DISP   8
// I2C bus: BME688 (0x77), BMI270 (0x68), BQ25120A (0x6A)
#define PIN_I2C_SDA    4
#define PIN_I2C_SCL    5
// "Copy" button — capacitive pad under the glass (touch channel) + wake source
#define PIN_COPY_TOUCH 3     // T3
#define TOUCH_THRESHOLD 40000
// Haptic/chime: piezo disc bonded to the polished steel back, driven by LEDC PWM
#define PIN_PIEZO      21
// Charger status (BQ25120A /INT) and NFC-WLC listener IRQ
#define PIN_CHG_INT    6
#define PIN_WLC_IRQ    7
// Camera (DVP, GC0308 Rev A): see camera_pins in src/camera.cpp
