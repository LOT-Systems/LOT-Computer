// LOT·01 — board peripherals: display, sensors, haptic, battery
#pragma once
#include <Arduino.h>
#include "lot_api.h"

namespace hw {
void begin(bool coldBoot);  // coldBoot: power-on / reset, not a deep-sleep wake
void showText(const String& text, const String& footer = "");
void showPairCode(const String& userCode);
void buzz(uint8_t pulses);
LotEnv readEnv();
int batteryPct();
int batteryMv();
bool onCharger();
void powerDownPeripherals();
bool imuOk();
uint8_t vcomState();       // vcom::Result
uint8_t wakeTapSource();   // TAP_SRC captured (and cleared) in begin()
uint8_t wakeMotionSource();// WAKE_UP_SRC captured (and cleared) in begin() — two-stage mode
uint32_t countExtcominEdges(uint32_t ms);  // factory: rising edges on GPIO13 (RTC CLKOUT)
void lcdTestPattern(uint8_t phase);        // factory: 0 = checkerboard, 1 = inverse, 2 = border
}
