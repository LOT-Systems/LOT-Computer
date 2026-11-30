// LOT·01 — LSM6DSOX double-tap wake. Values: ST AN5272 §5.5 double-tap example, adapted.
// TUNE ON THE P1 BENCH through the 0.4 mm glass + steel body: thresholds and windows below are
// starting points, not final.
#include "imu.h"
#include "i2c_bus.h"

namespace imu {

int tapSequence(bool lowPower, Step* out) {
  int n = 0;
  if (lowPower) {
    out[n++] = {CTRL6_C, 0x10};   // XL_HM_MODE=1: accelerometer low-power mode (ODR ≤ 208 Hz)
    out[n++] = {CTRL1_XL, 0x50};  // ODR_XL=208 Hz, FS=±2 g
  } else {
    out[n++] = {CTRL6_C, 0x00};   // high-performance
    out[n++] = {CTRL1_XL, 0x60};  // ODR_XL=417 Hz, FS=±2 g (ST reference)
  }
  out[n++] = {TAP_CFG0, 0x4F};    // INT_CLR_ON_READ | TAP_X/Y/Z_EN | LIR (latched)
  out[n++] = {TAP_CFG1, 0x0C};    // TAP_THS_X = 12 (×FS/32 ≈ 0.75 g), priority XYZ
  out[n++] = {TAP_CFG2, 0x8C};    // INTERRUPTS_ENABLE | TAP_THS_Y = 12
  out[n++] = {TAP_THS_6D, 0x0C};  // TAP_THS_Z = 12
  // INT_DUR2 = DUR[7:4] | QUIET[3:2] | SHOCK[1:0]. Windows scale with ODR
  // (DUR×32/ODR, QUIET×4/ODR, SHOCK×8/ODR), so 208 Hz uses smaller counts for the same feel:
  //   417 Hz 0x7F → gap 537 ms, quiet 29 ms, shock 58 ms
  //   208 Hz 0x4A → gap 615 ms, quiet 38 ms, shock 77 ms
  out[n++] = {INT_DUR2, (uint8_t)(lowPower ? 0x4A : 0x7F)};
  out[n++] = {WAKE_UP_THS, 0x80}; // SINGLE_DOUBLE_TAP = 1 (double tap enabled)
  out[n++] = {MD1_CFG, 0x08};     // INT1_DOUBLE_TAP → INT1 pin (push-pull, active high)
  return n;
}

bool begin(bool lowPower) {
  if (i2c::read(ADDR, WHO_AM_I) != WHO_AM_I_VAL) return false;
  i2c::write(ADDR, CTRL3_C, 0x01);  // SW_RESET
  i2c::delayMs(2);
  i2c::write(ADDR, CTRL3_C, 0x44);  // BDU | IF_INC
  Step seq[12];
  int n = tapSequence(lowPower, seq);
  for (int i = 0; i < n; i++)
    if (!i2c::write(ADDR, seq[i].reg, seq[i].val)) return false;
  clearLatch();
  return true;
}

uint8_t clearLatch() {
  int v = i2c::read(ADDR, TAP_SRC);
  return v < 0 ? 0 : (uint8_t)v;
}

bool wasDoubleTap(uint8_t tapSrc) { return (tapSrc & TAP_SRC_IA) && (tapSrc & TAP_SRC_DOUBLE); }

}  // namespace imu
