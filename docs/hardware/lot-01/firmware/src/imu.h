// LOT·01 — LSM6DSOX double-tap wake (register level, no vendor library). See 06-FIRMWARE.md §3a.
#pragma once
#include <stdint.h>

namespace imu {
constexpr uint8_t ADDR = 0x6A;        // SA0 tied low
constexpr uint8_t WHO_AM_I_VAL = 0x6C;
// Registers used (LSM6DSOX datasheet DS12814, tap recipe from ST AN5272 §5.5).
enum Reg : uint8_t {
  WHO_AM_I = 0x0F, CTRL1_XL = 0x10, CTRL3_C = 0x12, CTRL6_C = 0x15,
  TAP_SRC = 0x1C, TAP_CFG0 = 0x56, TAP_CFG1 = 0x57, TAP_CFG2 = 0x58,
  TAP_THS_6D = 0x59, INT_DUR2 = 0x5A, WAKE_UP_THS = 0x5B, MD1_CFG = 0x5E,
};
constexpr uint8_t TAP_SRC_DOUBLE = 0x10;  // DOUBLE_TAP bit
constexpr uint8_t TAP_SRC_IA = 0x40;      // TAP_IA bit

struct Step { uint8_t reg, val; };
// The exact write sequence for the chosen ODR profile. lowPower=true → 208 Hz low-power mode
// (the default, for the 100 mAh budget); false → 417 Hz high-performance (ST reference values).
// Returns the number of steps written into out (max 12).
int tapSequence(bool lowPower, Step* out);

bool begin(bool lowPower = true);  // WHO_AM_I check, soft reset, double-tap → INT1 (latched)
// Reads TAP_SRC, which also clears the latched INT1. Call on EVERY boot: a latch left high
// keeps the ext0 wake line asserted and the board would wake again at once.
uint8_t clearLatch();
bool wasDoubleTap(uint8_t tapSrc);
}  // namespace imu
