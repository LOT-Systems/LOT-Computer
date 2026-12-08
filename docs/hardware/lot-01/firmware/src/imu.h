// LOT·01 — LSM6DSOX double-tap wake (register level, no vendor library). See 06-FIRMWARE.md §3a.
#pragma once
#include <stdint.h>

namespace imu {
constexpr uint8_t ADDR = 0x6A;        // SA0 tied low
constexpr uint8_t WHO_AM_I_VAL = 0x6C;
// Registers used (LSM6DSOX datasheet DS12814, tap recipe from ST AN5272 §5.5).
enum Reg : uint8_t {
  WHO_AM_I = 0x0F, CTRL1_XL = 0x10, CTRL3_C = 0x12, CTRL6_C = 0x15,
  WAKE_UP_SRC = 0x1B, TAP_SRC = 0x1C, TAP_CFG0 = 0x56, TAP_CFG1 = 0x57, TAP_CFG2 = 0x58,
  TAP_THS_6D = 0x59, INT_DUR2 = 0x5A, WAKE_UP_THS = 0x5B, WAKE_UP_DUR = 0x5C, MD1_CFG = 0x5E,
};
constexpr uint8_t TAP_SRC_DOUBLE = 0x10;  // DOUBLE_TAP bit
constexpr uint8_t TAP_SRC_IA = 0x40;      // TAP_IA bit
constexpr uint8_t WU_IA = 0x08;           // WAKE_UP_SRC.WU_IA (motion wake event)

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

// ---- Two-stage wake (S05, risk R9 fallback, build flag LOT_TAP_TWO_STAGE) -----------------
// Stage 1 (asleep): 12.5 Hz low-power accelerometer, wake-up (motion) event → INT1, latched.
// Stage 2 (CPU awake): re-arm the 208 Hz double-tap engine and poll TAP_SRC for a short window.
// Trade: lower sleep current (to be MEASURED on P1, PPK2) vs. one extra knock before the double-tap.
int motionSequence(Step* out);    // stage-1 register writes (max 12)
bool armMotionWake();             // write stage 1 (no soft reset: keeps BDU/IF_INC)
bool armTap(bool lowPower = true);// write stage 2 (tap engine, routed to INT1)
uint8_t clearWakeLatch();         // reads WAKE_UP_SRC (clears a latched motion event)
bool wasMotion(uint8_t wakeSrc);

// Pocket guard: a device in a pocket or bag sees motion all day. If more than `maxWakes`
// motion wakes land inside `windowS`, IMU wake is suppressed for `backoffS` (timer polls go on).
// State lives in RTC memory. Returns the time (s) until which IMU wake stays off, or 0.
struct Guard { uint32_t windowStartS; uint8_t wakes; uint32_t suppressUntilS; };
uint32_t pocketGuard(Guard& g, uint32_t nowS, uint8_t maxWakes = 6, uint32_t windowS = 600, uint32_t backoffS = 900);
}  // namespace imu
