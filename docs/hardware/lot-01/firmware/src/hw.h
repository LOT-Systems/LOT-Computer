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
}
