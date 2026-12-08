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

// ---- Two-stage wake -------------------------------------------------------------------------
// Stage-1 values: LSM6DSOX DS12814 wake-up function, AN5272 §5.4 example adapted to 12.5 Hz.
// VERIFY on the P1 bench: threshold 2 LSB × FS/64 = 62.5 mg is a starting point.
int motionSequence(Step* out) {
  int n = 0;
  out[n++] = {CTRL6_C, 0x10};      // XL_HM_MODE=1: low-power
  out[n++] = {CTRL1_XL, 0x10};     // ODR_XL=12.5 Hz, FS=±2 g
  out[n++] = {TAP_CFG0, 0x41};     // INT_CLR_ON_READ | LIR (latched); tap axes OFF
  out[n++] = {TAP_CFG2, 0x80};     // INTERRUPTS_ENABLE
  out[n++] = {WAKE_UP_DUR, 0x00};  // WAKE_DUR=0 (1 sample), WAKE_THS_W=0 (FS/64 units)
  out[n++] = {WAKE_UP_THS, 0x02};  // SINGLE_DOUBLE_TAP=0, WK_THS=2 → 62.5 mg
  out[n++] = {MD1_CFG, 0x20};      // INT1_WU only (double-tap NOT routed while asleep)
  return n;
}

static bool writeSeq(const Step* s, int n) {
  for (int i = 0; i < n; i++)
    if (!i2c::write(ADDR, s[i].reg, s[i].val)) return false;
  return true;
}

bool armMotionWake() {
  Step seq[12];
  bool ok = writeSeq(seq, motionSequence(seq));
  clearLatch(); clearWakeLatch();
  return ok;
}

bool armTap(bool lowPower) {
  Step seq[12];
  bool ok = writeSeq(seq, tapSequence(lowPower, seq));
  clearLatch(); clearWakeLatch();
  return ok;
}

uint8_t clearWakeLatch() {
  int v = i2c::read(ADDR, WAKE_UP_SRC);
  return v < 0 ? 0 : (uint8_t)v;
}

bool wasMotion(uint8_t wakeSrc) { return (wakeSrc & WU_IA) != 0; }

uint32_t pocketGuard(Guard& g, uint32_t nowS, uint8_t maxWakes, uint32_t windowS, uint32_t backoffS) {
  if (g.suppressUntilS && nowS < g.suppressUntilS) return g.suppressUntilS;
  g.suppressUntilS = 0;
  if (g.wakes == 0 || nowS - g.windowStartS > windowS) { g.windowStartS = nowS; g.wakes = 0; }
  if (++g.wakes > maxWakes) {
    g.wakes = 0;
    g.suppressUntilS = nowS + backoffS;
    return g.suppressUntilS;
  }
  return 0;
}

}  // namespace imu
