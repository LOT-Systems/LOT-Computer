// LOT-P1 firmware configuration (rev A). Pin map: docs/hardware/04-ELECTRONICS-PCBWAY.md §2
#pragma once
#include <Arduino.h>

#define FW_VERSION       "0.1.0"
#define LOT_API_BASE     "https://lot-systems.com"
#define DEFAULT_POLL_S   900      // 15 min; server may override with "n"
#define LONG_PRESS_MS    800      // Copy + photo
#define TEMP_OFFSET_C    (-1.2f)  // calibrate per unit at EOL test, store in NVS later

#define PIN_LCD_SCLK     12
#define PIN_LCD_SI       11
#define PIN_LCD_SCS      10
#define PIN_LCD_EXTCOMIN 9
#define PIN_LCD_DISP     46
#define PIN_I2C_SDA      8
#define PIN_I2C_SCL      18
#define PIN_BTN_COPY     4
#define PIN_PIEZO        5
#define PIN_CHG_N        6
#define PIN_PG_N         7
#define PIN_IMU_INT      15
#define PIN_CAM_PWDN     3

// Root CA for lot-systems.com. Fill from the production certificate chain before
// building; never ship setInsecure().
static const char LOT_ROOT_CA[] = "-----BEGIN CERTIFICATE-----\n"
                                  "REPLACE_WITH_ROOT_CA\n"
                                  "-----END CERTIFICATE-----\n";

// --- hardware helpers (implemented in later sessions) ---
inline int readBatteryPercent() { return -1; }          // MAX17048 SOC register 0x04
inline void tick() {                                       // one soft piezo tick
  ledcAttach(PIN_PIEZO, 4000, 8); ledcWrite(PIN_PIEZO, 64); delay(15); ledcWrite(PIN_PIEZO, 0);
}
inline const char *captureThumbnailRef() { return ""; }   // HM0360 QQVGA → JPEG → upload ref
inline void enterPairingMode() {}                          // BLE provisioning (HW-05 §3)
