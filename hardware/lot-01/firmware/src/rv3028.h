// RV-3028-C7 RTC: CLKOUT 1 Hz → Sharp LCD EXTCOMIN (FW-03, Session 05).
//
// Why: the LS013B7DH03 memory LCD needs its VCOM inverted ≈1×/s or the image fades and the panel degrades.
// The RTC CLKOUT drives EXTCOMIN directly (S12: the diode in between cost too much voltage), EXTMODE = H.
// The RTC runs it 24/7 at ≈45 nA, so the MCU never has to wake for it.
//
// Finding (S05): the RV-3028 ships with EEPROM Clkout = 0xC0 → CLKOE=1, FD=000 = 32.768 kHz. Until firmware
// rewrites it, the panel sees 32 kHz on EXTCOMIN (spec: ≤ 60 Hz class). So: configure on every cold boot,
// and the factory EOL test (doc 08) must check the 1 Hz on TP-EXTCOMIN before a unit is boxed.
//
// Register map from the Micro Crystal RV-3028-C7 application manual (verify on the EVK: FW-15):
//   0x0E Status    bit7 EEbusy
//   0x0F Control 1 bit3 EERD (1 = stop automatic EEPROM refresh while we write)
//   0x27 EECMD     0x00 then 0x11 = copy all configuration RAM mirrors (0x30–0x37) to EEPROM
//   0x35 EEPROM Clkout  bit7 CLKOE · bit6 CLKSY · bit3 PORIE · bits2:0 FD (101 = 1 Hz)
// EEPROM endurance is finite, so it is written only when the value differs (once per unit in practice).
#pragma once
#include <stdint.h>

namespace rv3028 {
constexpr uint8_t ADDR = 0x52;
constexpr uint8_t REG_STATUS = 0x0E, REG_CTRL1 = 0x0F, REG_EECMD = 0x27, REG_CLKOUT = 0x35;
constexpr uint8_t ST_EEBUSY = 0x80, C1_EERD = 0x08;
constexpr uint8_t CLKOE = 0x80, CLKSY = 0x40, PORIE = 0x08, FD_MASK = 0x07;
enum Fd : uint8_t { FD_32768HZ = 0, FD_8192HZ = 1, FD_1024HZ = 2, FD_64HZ = 3, FD_32HZ = 4, FD_1HZ = 5, FD_TIMER = 6, FD_LOW = 7 };

// Wanted CLKOUT register given what is there now: keep PORIE as found, CLKOE+CLKSY on, FD = 1 Hz.
constexpr uint8_t wantedClkout(uint8_t current) { return (current & PORIE) | CLKOE | CLKSY | FD_1HZ; }

enum Result : uint8_t { OK_UNCHANGED = 0, OK_WRITTEN = 1, ERR_BUS = 2, ERR_EEBUSY = 3, ERR_VERIFY = 4 };

// Bus: any type with  bool read(uint8_t reg, uint8_t& v)  ·  bool write(uint8_t reg, uint8_t v)  ·  void sleepMs(uint32_t)
// (Wire on the device, a fake register file in tests/rv3028_test.cpp).
template <class Bus>
Result ensureClkout1Hz(Bus& bus) {
  uint8_t cur, c1, st;
  if (!bus.read(REG_CLKOUT, cur)) return ERR_BUS;
  const uint8_t want = wantedClkout(cur);
  if (cur == want) return OK_UNCHANGED;
  if (!bus.read(REG_CTRL1, c1) || !bus.write(REG_CTRL1, c1 | C1_EERD)) return ERR_BUS;   // pause auto refresh
  bool ok = bus.write(REG_CLKOUT, want)                       // RAM mirror: takes effect at once
            && bus.write(REG_EECMD, 0x00) && bus.write(REG_EECMD, 0x11);   // then persist to EEPROM
  Result r = ok ? OK_WRITTEN : ERR_BUS;
  if (ok) {
    uint8_t tries = 0;
    do { bus.sleepMs(2); if (!bus.read(REG_STATUS, st)) { r = ERR_BUS; break; } } while ((st & ST_EEBUSY) && ++tries < 50);
    if (r == OK_WRITTEN && (st & ST_EEBUSY)) r = ERR_EEBUSY;  // datasheet: ≈ 63 ms per update
  }
  bus.write(REG_CTRL1, c1 & ~C1_EERD);                        // always restore auto refresh
  if (r == OK_WRITTEN && (!bus.read(REG_CLKOUT, cur) || cur != want)) r = ERR_VERIFY;
  return r;
}

// ---- Time of day (FW-21, Session 17) ----
// 0x1B…0x1E is a free-running 32-bit count of seconds, lowest byte first. PORF (status bit 0) is set when the chip lost
// its supply and stays set until it is cleared, so it says whether the count means anything. Sources: application manual
// rev 1.1 (registers, PORF), Linux rtc-rv3028.c (PORF). The calendar registers are not used.
constexpr uint8_t REG_UNIX0 = 0x1B, ST_PORF = 0x01;

template <class Bus>
bool readRaw(Bus& bus, uint32_t& t) {
  t = 0;
  for (uint8_t i = 0; i < 4; i++) {
    uint8_t b;
    if (!bus.read(REG_UNIX0 + i, b)) return false;
    t |= (uint32_t)b << (8 * i);
  }
  return true;
}

// False if the bus fails or the chip lost its time. The count is not frozen while it is read, so a second can tick
// between two bytes: only two equal readings in a row are accepted.
template <class Bus>
bool readUnix(Bus& bus, uint32_t& t) {
  uint8_t st;
  if (!bus.read(REG_STATUS, st) || (st & ST_PORF)) return false;
  uint32_t a, b;
  if (!readRaw(bus, a)) return false;
  for (uint8_t i = 0; i < 3; i++) {
    if (!readRaw(bus, b)) return false;
    if (a == b) { t = a; return true; }
    a = b;
  }
  return false;
}

// PORF is cleared last and only after the time reads back, so the first setting after a power loss
// cannot be half done and look valid. A later correction cut off half way is repaired by the next pull.
template <class Bus>
bool setUnix(Bus& bus, uint32_t t) {
  uint8_t st;
  uint32_t now;
  if (!bus.read(REG_STATUS, st)) return false;
  if (!(st & ST_PORF) && readUnix(bus, now) && now - t + 1 <= 2) return true;   // within a second: leave it alone
  for (uint8_t i = 0; i < 4; i++) if (!bus.write(REG_UNIX0 + i, (uint8_t)(t >> (8 * i)))) return false;
  if (!readRaw(bus, now) || now - t > 2) return false;
  return bus.write(REG_STATUS, 0);   // these are flags: writing 0 clears them, and we use none of the others
}
}  // namespace rv3028
