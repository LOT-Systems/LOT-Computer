// Host test for firmware/src/rv3028.h.  g++ -std=c++17 -I../firmware/src rv3028_test.cpp
#include "rv3028.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
struct FakeRtc {
  uint8_t reg[256]; uint8_t eeprom[256]; int eeWrites = 0, busyPolls = 0, sleeps = 0; bool failBus = false; bool stuck = false;
  FakeRtc(uint8_t clk) { std::memset(reg, 0, 256); std::memset(eeprom, 0, 256); reg[0x35] = eeprom[0x35] = clk; }
  bool read(uint8_t r, uint8_t& v) {
    if (failBus) return false;
    if (r == 0x0E) { v = (busyPolls-- > 0 || stuck) ? 0x80 : 0x00; return true; }
    v = reg[r]; return true;
  }
  bool write(uint8_t r, uint8_t v) {
    if (failBus) return false;
    if (r == 0x27 && v == 0x11) {               // update EEPROM only if auto refresh is paused (as the manual asks)
      if (!(reg[0x0F] & 0x08)) { std::printf("  EEPROM update without EERD\n"); std::exit(1); }
      for (int i = 0x30; i <= 0x37; i++) eeprom[i] = reg[i];
      eeWrites++; busyPolls = 3;
    }
    reg[r] = v; return true;
  }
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
  std::printf("%d tests passed\n", n);
}
