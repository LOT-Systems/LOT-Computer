// LOT·01 native test: imu.cpp + vcom.cpp + selftest.cpp against a fake I2C register map (no hardware, no server).
//   g++ -std=gnu++11 -Wall -Wextra -I. test_drivers.cpp ../../src/imu.cpp ../../src/vcom.cpp ../../src/selftest.cpp && ./a.out
#include <cstdio>
#include <map>
#include <vector>
#include "../../src/i2c_bus.h"
#include "../../src/imu.h"
#include "../../src/vcom.h"
#include "../../src/selftest.h"
#include <cstring>
#include <string>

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
  if (a == imu::ADDR && (reg == imu::TAP_SRC || reg == imu::WAKE_UP_SRC)) bus[a].r[reg] = 0;  // INT_CLR_ON_READ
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

  // ---- S05: two-stage wake (R9 fallback) ----
  bus[imu::ADDR].present = true; bus[imu::ADDR].r[imu::WHO_AM_I] = imu::WHO_AM_I_VAL;
  writes.clear();
  check("two-stage: armMotionWake ok", imu::armMotionWake());
  check("two-stage: 12.5 Hz low-power (CTRL1_XL=0x10, CTRL6_C=0x10)", last(imu::CTRL1_XL) == 0x10 && last(imu::CTRL6_C) == 0x10);
  check("two-stage: latched, tap axes off (TAP_CFG0=0x41)", last(imu::TAP_CFG0) == 0x41);
  check("two-stage: wake-up threshold 62.5 mg, tap mode off (WAKE_UP_THS=0x02)", last(imu::WAKE_UP_THS) == 0x02);
  check("two-stage: only INT1_WU routed while asleep (MD1_CFG=0x20)", last(imu::MD1_CFG) == 0x20);
  check("two-stage: no soft reset when re-arming", last(imu::CTRL3_C) == -1);
  bus[imu::ADDR].r[imu::WAKE_UP_SRC] = imu::WU_IA | 0x01;
  check("two-stage: motion wake detected", imu::wasMotion(imu::clearWakeLatch()));
  check("two-stage: wake latch cleared on read", imu::clearWakeLatch() == 0);
  writes.clear();
  check("two-stage: armTap restores double-tap → INT1", imu::armTap(true) && last(imu::MD1_CFG) == 0x08 && last(imu::WAKE_UP_THS) == 0x80 && last(imu::CTRL1_XL) == 0x50);
  imu::Step ms[12];
  check("two-stage: motion sequence fits buffer", imu::motionSequence(ms) <= 12);

  // pocket guard: 6 wakes allowed per 10 min, 7th backs off 15 min
  imu::Guard g = {0, 0, 0};
  uint32_t t = 1000; bool quiet = true;
  for (int i = 0; i < 6; i++) quiet &= imu::pocketGuard(g, t + i * 30) == 0;
  check("guard: 6 wakes in 3 min allowed", quiet);
  uint32_t until = imu::pocketGuard(g, t + 200);
  check("guard: 7th wake in window → suppress 900 s", until == t + 200 + 900);
  check("guard: still suppressed later", imu::pocketGuard(g, t + 600) == until);
  check("guard: released after back-off", imu::pocketGuard(g, until + 1) == 0);
  imu::Guard g2 = {0, 0, 0}; quiet = true;
  for (int i = 0; i < 20; i++) quiet &= imu::pocketGuard(g2, 5000 + i * 700) == 0;  // one wake every ~12 min
  check("guard: sparse wakes never suppressed", quiet);

  // ---- S05: factory EOL self-test ----
  bus.clear(); eeStuck = false; eeBusyReads = 0;
  bus[imu::ADDR].r[imu::WHO_AM_I] = imu::WHO_AM_I_VAL;
  bus[selftest::BME688_ADDR].r[selftest::BME688_ID_REG] = selftest::BME688_ID;
  bus[selftest::MAX17048_ADDR].r[selftest::MAX17048_VERSION_REG] = 0x00;
  bus[vcom::RTC_ADDR].r[vcom::EE_CLKOUT] = 0xC0;  // fresh RTC from the reel
  static int patterns = 0; patterns = 0;
  selftest::Probe p = {
    [](uint32_t ms) { return ms / 1000; },  // perfect 1 Hz
    [](uint32_t) { return true; }, [](uint32_t) { return true; }, [](uint32_t) { return true; },
    []() { return 3850; }, [](uint8_t) { patterns++; }};
  selftest::Report r;
  selftest::run(p, r);
  check("eol: good unit passes all 9 checks", r.pass && r.failed == 0);
  check("eol: fresh RTC programmed to 1 Hz on the line", bus[vcom::RTC_ADDR].r[vcom::EE_CLKOUT] == vcom::CLKOUT_1HZ && r.c[selftest::RTC].value == vcom::PROGRAMMED);
  check("eol: 3 LCD patterns shown", patterns == 3);
  char line[384];
  size_t jn = selftest::toJson(r, "0.1.0", "A1B2C3", line, sizeof line);
  check("eol: JSON line pass=true, empty fail list", jn > 0 && strstr(line, "\"pass\":true,\"fail\":[]") != nullptr);
  printf("   %s\n", line);

  bus[vcom::RTC_ADDR].r[vcom::EE_CLKOUT] = vcom::CLKOUT_1HZ;
  bus[selftest::BME688_ADDR].present = false;                       // BME688 not soldered
  p.countRtcEdges = [](uint32_t ms) { return (ms / 1000) * 32768; }; // CLKOUT stuck at 32 kHz
  p.waitDoubleTap = [](uint32_t) { return false; };                  // tap too weak through glass
  p.batteryMv = []() { return 3100; };                               // deep-discharged cell
  selftest::run(p, r);
  check("eol: bad unit fails exactly env, vcom, batt, tap", !r.pass && r.failed == 4 && !r.c[selftest::ENV].ok && !r.c[selftest::VCOM].ok && !r.c[selftest::BATT].ok && !r.c[selftest::TAP].ok && r.c[selftest::KEY].ok);
  jn = selftest::toJson(r, "0.1.0", "A1B2C3", line, sizeof line);
  check("eol: JSON lists the failures in order", jn > 0 && strstr(line, "\"fail\":[\"env\",\"vcom\",\"batt\",\"tap\"]") != nullptr);
  printf("   %s\n", line);
  check("eol: JSON refuses a too-small buffer", selftest::toJson(r, "0.1.0", "A1B2C3", line, 40) == 0 && line[0] == 0);
  bus.clear();
  selftest::run(p, r);
  check("eol: dead bus fails fast (imu, env, gauge, rtc, vcom)", !r.c[selftest::IMU].ok && !r.c[selftest::GAUGE].ok && !r.c[selftest::RTC].ok && !r.c[selftest::VCOM].ok && !r.c[selftest::TAP].ok);

  printf("\n%d passed, %d failed\n", pass, fail);
  return fail ? 1 : 0;
}
