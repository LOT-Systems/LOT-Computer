// Host test for firmware/src/rv3028.h.  g++ -std=c++17 -I../firmware/src rv3028_test.cpp
#include "rv3028.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
struct FakeRtc {
  uint8_t reg[256]; uint8_t eeprom[256]; int eeWrites = 0, busyPolls = 0, sleeps = 0; bool failBus = false; bool stuck = false;
  int reads = 0, tickAt = -1, writesLeft = -1; bool porf = true;   // porf: a new chip has lost its time
  FakeRtc(uint8_t clk) { std::memset(reg, 0, 256); std::memset(eeprom, 0, 256); reg[0x35] = eeprom[0x35] = clk; }
  bool read(uint8_t r, uint8_t& v) {
    if (failBus) return false;
    if (r == 0x0E) { v = ((busyPolls-- > 0 || stuck) ? 0x80 : 0x00) | (porf ? 1 : 0); return true; }
    if (r >= 0x1B && r <= 0x1E && reads++ == tickAt) setTime(time() + 1);   // a second passes between two byte reads
    v = reg[r]; return true;
  }
  bool write(uint8_t r, uint8_t v) {
    if (failBus) return false;
    if (r == 0x27 && v == 0x11) {               // update EEPROM only if auto refresh is paused (as the manual asks)
      if (!(reg[0x0F] & 0x08)) { std::printf("  EEPROM update without EERD\n"); std::exit(1); }
      for (int i = 0x30; i <= 0x37; i++) eeprom[i] = reg[i];
      eeWrites++; busyPolls = 3;
    }
    if (writesLeft == 0) return false;
    if (writesLeft > 0) writesLeft--;
    if (r == 0x0E) { porf = porf && (v & 1); return true; }
    reg[r] = v; return true;
  }
  uint32_t time() const { return reg[0x1B] | reg[0x1C] << 8 | reg[0x1D] << 16 | (uint32_t)reg[0x1E] << 24; }
  void setTime(uint32_t t) { for (int i = 0; i < 4; i++) reg[0x1B + i] = t >> (8 * i); }
  void sleepMs(uint32_t) { sleeps++; }
};
int main() {
  int n = 0;
  auto ok = [&](bool c, const char* name) { if (!c) { std::printf("FAIL %s\n", name); std::exit(1); } std::printf("ok %s\n", name); n++; };
  using namespace rv3028;
  ok(wantedClkout(0xC0) == 0xC5, "factory 0xC0 (32 kHz) -> 0xC5 (1 Hz)");
  ok(wantedClkout(0x08) == 0xCD, "keeps PORIE");
  { FakeRtc f(0xC0); ok(ensureClkout1Hz(f) == OK_WRITTEN && f.reg[0x35] == 0xC5 && f.eeprom[0x35] == 0xC5 && f.eeWrites == 1, "factory part written + persisted"); 
    ok(!(f.reg[0x0F] & 0x08), "auto refresh restored");
    ok(ensureClkout1Hz(f) == OK_UNCHANGED && f.eeWrites == 1, "second boot: no EEPROM wear"); }
  { FakeRtc f(0xC0); f.failBus = true; ok(ensureClkout1Hz(f) == ERR_BUS, "bus error reported (RTC missing)"); }
  { FakeRtc f(0xC0); f.stuck = true; ok(ensureClkout1Hz(f) == ERR_EEBUSY && !(f.reg[0x0F] & 0x08), "EEbusy timeout, refresh still restored"); }
  // Time of day (FW-21)
  const uint32_t T = 1798808880;   // 2027-01-01 13:08 UTC
  uint32_t t = 0;
  { FakeRtc f(0xC5); f.setTime(T); ok(!readUnix(f, t), "time refused after a power loss (PORF), whatever the count says");
    ok(setUnix(f, T) && !f.porf && f.time() == T && readUnix(f, t) && t == T, "time set, flag cleared, read back");
    ok(f.reg[0x35] == 0xC5 && !f.eeWrites, "the 1 Hz screen clock is not touched"); }
  { bool all = true;
    for (int at = 0; at < 8; at++) { FakeRtc f(0xC5); f.porf = false; f.setTime(0x6A3FFFFF); f.tickAt = at;   // all three low bytes roll over
      all = all && readUnix(f, t) && (t == 0x6A3FFFFF || t == 0x6A400000); }   // before or after the tick, both true
    ok(all, "a second that ticks at any point of the reading never gives a mixed value"); }
  { FakeRtc f(0xC5); f.porf = false; f.setTime(T + 1); f.writesLeft = 0; ok(setUnix(f, T), "within a second: nothing is written"); }
  { FakeRtc f(0xC5); f.porf = false; f.setTime(T + 90); ok(setUnix(f, T) && f.time() == T, "90 s off: corrected"); }
  { bool all = true;
    for (int n = 0; n < 5; n++) { FakeRtc f(0xC5); f.writesLeft = n; all = all && !setUnix(f, T) && !readUnix(f, t); }
    ok(all, "first setting cut off after any write: still marked as lost"); }
  { FakeRtc f(0xC5); f.failBus = true; ok(!readUnix(f, t) && !setUnix(f, T), "no chip: reported, nothing set"); }
  std::printf("%d tests passed\n", n);
}
