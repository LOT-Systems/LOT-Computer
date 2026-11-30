// LOT·01 native test: imu.cpp + vcom.cpp against a fake I2C register map (no hardware, no server).
//   g++ -std=c++17 -Wall -I. test_drivers.cpp ../../src/imu.cpp ../../src/vcom.cpp && ./a.out
#include <cstdio>
#include <map>
#include <vector>
#include "../../src/i2c_bus.h"
#include "../../src/imu.h"
#include "../../src/vcom.h"

// ---- fake bus --------------------------------------------------------------
struct Dev { std::map<uint8_t, uint8_t> r; bool present = true; };
static std::map<uint8_t, Dev> bus;
static std::vector<std::pair<uint8_t, uint8_t>> writes;  // (reg, val) for the device under test
static int eeBusyReads = 0, eeWrites = 0;
static bool eeStuck = false;

namespace i2c {
bool write(uint8_t a, uint8_t reg, uint8_t v) {
  if (!bus.count(a) || !bus[a].present) return false;
  writes.push_back({reg, v});
  if (a == vcom::RTC_ADDR && reg == vcom::EECMD && v == 0x11) {
    eeWrites++; eeBusyReads = 3; bus[a].r[0x7F] = bus[a].r[vcom::EE_CLKOUT];  // 0x7F = fake "EEPROM copy"
  }
  bus[a].r[reg] = v;
  return true;
}
int read(uint8_t a, uint8_t reg) {
  if (!bus.count(a) || !bus[a].present) return -1;
  if (a == vcom::RTC_ADDR && reg == vcom::STATUS)
    return (eeStuck || eeBusyReads-- > 0) ? vcom::STATUS_EEBUSY : 0;
  uint8_t v = bus[a].r[reg];
  if (a == imu::ADDR && reg == imu::TAP_SRC) bus[a].r[reg] = 0;  // INT_CLR_ON_READ
  return v;
}
void delayMs(uint32_t) {}
}  // namespace i2c

static int pass = 0, fail = 0;
static void check(const char* n, bool ok) { ok ? pass++ : fail++; printf("%s %s\n", ok ? "✅" : "❌", n); }
static int last(uint8_t reg) { for (auto it = writes.rbegin(); it != writes.rend(); ++it) if (it->first == reg) return it->second; return -1; }

int main() {
  // ---- IMU ----
  bus[imu::ADDR].r[imu::WHO_AM_I] = imu::WHO_AM_I_VAL;
  writes.clear();
  check("imu begin (low-power) ok", imu::begin(true));
  check("imu soft reset first", !writes.empty() && writes[0].first == imu::CTRL3_C && writes[0].second == 0x01);
  check("imu 208 Hz LP: CTRL1_XL=0x50, CTRL6_C.XL_HM_MODE=1", last(imu::CTRL1_XL) == 0x50 && last(imu::CTRL6_C) == 0x10);
  check("imu tap XYZ + latched + clear-on-read (TAP_CFG0=0x4F)", last(imu::TAP_CFG0) == 0x4F);
  check("imu interrupts enabled (TAP_CFG2 bit7)", (last(imu::TAP_CFG2) & 0x80) != 0);
  check("imu double-tap mode (WAKE_UP_THS=0x80)", last(imu::WAKE_UP_THS) == 0x80);
  check("imu double-tap routed to INT1 only (MD1_CFG=0x08)", last(imu::MD1_CFG) == 0x08);
  imu::Step seq[12];
  int n = imu::tapSequence(false, seq);
  bool hp = false; for (int i = 0; i < n; i++) if (seq[i].reg == imu::CTRL1_XL && seq[i].val == 0x60) hp = true;
  check("imu 417 Hz HP profile = ST reference (CTRL1_XL=0x60, INT_DUR2=0x7F)", hp && seq[6].reg == imu::INT_DUR2 && seq[6].val == 0x7F);
  check("imu sequence fits buffer", n <= 12 && imu::tapSequence(true, seq) <= 12);
  // timing sanity: DUR*32/ODR within 0.45..0.65 s for both profiles
  auto gapMs = [](uint8_t d, int odr) { return (d >> 4) * 32 * 1000 / odr; };
  check("imu double-tap gap 450–650 ms in both profiles", gapMs(0x4A, 208) >= 450 && gapMs(0x4A, 208) <= 650 && gapMs(0x7F, 417) >= 450 && gapMs(0x7F, 417) <= 650);
  bus[imu::ADDR].r[imu::TAP_SRC] = imu::TAP_SRC_IA | imu::TAP_SRC_DOUBLE;
  uint8_t src = imu::clearLatch();
  check("imu wake: double tap detected", imu::wasDoubleTap(src));
  check("imu latch cleared after read", imu::clearLatch() == 0);
  check("imu single tap is not a double tap", !imu::wasDoubleTap(imu::TAP_SRC_IA | 0x20));
  bus[imu::ADDR].r[imu::WHO_AM_I] = 0x6B;  // wrong part (e.g. LSM6DSO32X on the line)
  check("imu wrong WHO_AM_I -> begin fails (ext0 wake stays off)", !imu::begin(true));
  bus[imu::ADDR].present = false;
  check("imu absent -> begin fails", !imu::begin(true));

  // ---- VCOM / RV-3028 ----
  check("vcom no RTC -> NO_RTC", vcom::ensure1Hz() == vcom::NO_RTC);
  Dev& rtc = bus[vcom::RTC_ADDR];
  rtc.r[vcom::EE_CLKOUT] = 0xC0;  // factory default: CLKOE=1, 32.768 kHz
  rtc.r[vcom::CONTROL1] = 0x00;
  writes.clear();
  check("vcom factory 32 kHz -> PROGRAMMED", vcom::ensure1Hz() == vcom::PROGRAMMED);
  check("vcom RAM mirror = 1 Hz (0x85)", rtc.r[vcom::EE_CLKOUT] == 0x85);
  check("vcom EEPROM written once", eeWrites == 1 && rtc.r[0x7F] == 0x85);
  check("vcom auto-refresh paused then resumed", last(vcom::CONTROL1) == 0x00 && writes.front().first == vcom::CONTROL1 && writes.front().second == vcom::CONTROL1_EERD);
  check("vcom second boot -> ALREADY_SET, no EEPROM wear", vcom::ensure1Hz() == vcom::ALREADY_SET && eeWrites == 1);
  rtc.r[vcom::EE_CLKOUT] = 0xC0; eeStuck = true;
  check("vcom EEPROM busy forever -> EEPROM_TIMEOUT", vcom::ensure1Hz() == vcom::EEPROM_TIMEOUT);
  check("vcom timeout restores CONTROL1 (auto-refresh on)", rtc.r[vcom::CONTROL1] == 0x00);
  check("vcom self-test: 10 edges in 10 s ok", vcom::edgesLookRight(10, 10000));
  check("vcom self-test: 32768 Hz rejected", !vcom::edgesLookRight(327680, 10000));
  check("vcom self-test: stuck line rejected", !vcom::edgesLookRight(0, 10000));

  printf("\n%d passed, %d failed\n", pass, fail);
  return fail ? 1 : 0;
}
