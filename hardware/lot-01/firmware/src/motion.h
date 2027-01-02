// LIS2DUX12 motion sensor: double tap = check for a note now, face-down = do not disturb (FW-09, Session 18).
// Header-only, host-tested in tests/motion_test.cpp. Not yet run on a chip.
//
// Sources: register addresses and bits from ST's driver as published in the crate lis2dux12-rs 2.1.0 (BSD-3-Clause);
// tap values from ST application note AN5909 §5.5.4, read through search extracts (TAP_CFG0, TAP_CFG6 and MD1_CFG from
// AN5812, the same text for the twin chip LIS2DUXS12). They are a starting point: a steel body carries a tap differently
// from ST's test board (doc 10, test 3.20).
#pragma once
#include <stdint.h>

namespace motion {
constexpr uint8_t ADDR = 0x18, ID = 0x47;              // SA0 to ground
constexpr uint8_t REG_PIN_CTRL = 0x0C, REG_WHO_AM_I = 0x0F, REG_CTRL1 = 0x10, REG_CTRL3 = 0x12, REG_CTRL4 = 0x13, REG_CTRL5 = 0x14,
                  REG_INT_CFG = 0x17, REG_MD1_CFG = 0x1F, REG_ALL_INT_SRC = 0x24, REG_STATUS = 0x25, REG_OUT_X_L = 0x28,
                  REG_EN_DEVICE = 0x3E, REG_TAP_CFG0 = 0x6F;
// Our own motor shakes the sensor and could pass for a double tap. Longer than one tap sequence of the chip: shock 6 +
// still 32 + latency 128 samples at 400 Hz = 0.42 s.
constexpr uint16_t SETTLE_MS = 600;
constexpr uint8_t DRDY = 0x01, SRC_DOUBLE_TAP = 0x08;

struct Setting { uint8_t reg, value; };
// CTRL5 comes last: the sensor starts only when everything else is in place.
constexpr Setting SETTINGS[] = {
  {REG_PIN_CTRL, 0x18},        // INT1 active low, push-pull, its pull-down off (it would load a line that idles high)
  {REG_CTRL1, 0x10},           // defaults
  {REG_CTRL3, 0x00},           // low-power mode
  {REG_CTRL4, 0x20},           // BDU: both bytes of an axis come from the same sample
  {REG_TAP_CFG0, 0xC8},        // Z axis (through the glass), 4 samples for the inverted peak
  {REG_TAP_CFG0 + 1, 0x28},    // still before the tap: 125 mg; still after it: 32 samples
  {REG_TAP_CFG0 + 2, 0x03},    // 6 samples for the shock to end
  {REG_TAP_CFG0 + 3, 0x84},    // still after the tap: 500 mg; second tap within 128 samples = 0.32 s
  {REG_TAP_CFG0 + 4, 0x88},    // peak 500 mg, decide at the end of the 0.32 s
  {REG_TAP_CFG0 + 5, 0x40},    // double tap only: a single one is any knock on a table
  {REG_TAP_CFG0 + 6, 0x0A},    // still for 10 samples before the tap
  {REG_MD1_CFG, 0x08},         // tap to INT1
  {REG_INT_CFG, 0x03},         // on, and held until ALL_INT_SRC is read: the ESP32 wakes on a level
  {REG_CTRL5, 0xA2},           // 400 Hz (AN5909 asks for 400 or more for taps), ±8 g
};
constexpr uint8_t SETTING_COUNT = sizeof(SETTINGS) / sizeof(SETTINGS[0]);

enum Result : uint8_t { OK_UNCHANGED = 0, OK_WRITTEN = 1, ERR_BUS = 2, ERR_ID = 3, ERR_VERIFY = 4 };

// Bus: as in rv3028.h. The chip keeps its settings while the ESP32 sleeps, so a normal wake only reads.
template <class Bus>
Result begin(Bus& bus) {
  uint8_t v;
  if (!bus.read(REG_WHO_AM_I, v) || v != ID) {
    bus.write(REG_EN_DEVICE, 0x01);                    // it may be in deep power-down; 25 ms from AN5909 §3.1.1
    bus.sleepMs(25);
    if (!bus.read(REG_WHO_AM_I, v)) return ERR_BUS;
    if (v != ID) return ERR_ID;
  }
  bool same = true;
  for (const Setting& s : SETTINGS) {
    if (!bus.read(s.reg, v)) return ERR_BUS;
    same = same && v == s.value;
  }
  if (same) return OK_UNCHANGED;
  if (!bus.write(REG_CTRL5, 0x00)) return ERR_BUS;     // AN5909: set up with the sensor switched off
  for (const Setting& s : SETTINGS) if (!bus.write(s.reg, s.value)) return ERR_BUS;
  for (const Setting& s : SETTINGS) {
    if (!bus.read(s.reg, v)) return ERR_BUS;
    if (v != s.value) return ERR_VERIFY;
  }
  return OK_WRITTEN;
}

// Releases INT1. Returns what happened since the last call (SRC_…), 0 also if the bus fails.
template <class Bus>
uint8_t clearEvents(Bus& bus) {
  uint8_t v;
  return bus.read(REG_ALL_INT_SRC, v) ? v : 0;
}

struct Mg { int16_t x, y, z; };

template <class Bus>
bool readMg(Bus& bus, Mg& a) {
  uint8_t st = 0;
  for (uint8_t i = 0; i < 20; i++) {                   // a sample comes every 2.5 ms
    if (!bus.read(REG_STATUS, st)) return false;
    if (st & DRDY) break;
    bus.sleepMs(1);
  }
  if (!(st & DRDY)) return false;
  int16_t out[3];
  for (uint8_t i = 0; i < 3; i++) {
    uint8_t lo, hi;
    if (!bus.read(REG_OUT_X_L + 2 * i, lo) || !bus.read(REG_OUT_X_L + 2 * i + 1, hi)) return false;
    out[i] = (int16_t)((int32_t)(int16_t)(uint16_t)(lo | hi << 8) * 1000 / 4096);   // ±8 g on 16 bits
  }
  a = {out[0], out[1], out[2]};
  return true;
}

// U3 sits on the underside of the board, so its top looks at the polished back: back up = +1 g on Z.
// Lying flat only, within about 25 degrees; standing in a pocket is not face-down.
constexpr bool faceDown(const Mg& a) {
  return a.z > 850 && a.z < 1200 && a.x > -450 && a.x < 450 && a.y > -450 && a.y < 450;
}

// Pulses for a new note. Face-down means "do not disturb", with two exceptions: a note sent as urgent, and the dock,
// where LOT-01 always lies on its face.
constexpr uint8_t pulses(uint8_t priority, bool isFaceDown, bool onDock) {
  return priority >= 2 ? 2 : isFaceDown && !onDock ? 0 : 1;
}

// A tap costs a Wi-Fi session, and a bag can tap all day. So taps are limited: 4 saved up, one back at every timed wake.
constexpr uint8_t TAP_BUDGET = 4;
constexpr uint8_t afterTap(uint8_t left) { return left ? left - 1 : 0; }
constexpr uint8_t afterTimer(uint8_t left) { return left < TAP_BUDGET ? left + 1 : TAP_BUDGET; }

// Tap joins the wake sources only if the chip is set up, the budget allows it and the line is really released.
// A line that stays low would wake the device again at once, without end.
constexpr bool armTap(Result r, uint8_t left, bool lineHigh) { return r <= OK_WRITTEN && left > 0 && lineHigh; }
}  // namespace motion
