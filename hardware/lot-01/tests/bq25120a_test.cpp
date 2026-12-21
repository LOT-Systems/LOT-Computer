// Host test for firmware/src/bq25120a.h.  g++ -std=c++17 -I../firmware/src bq25120a_test.cpp
#include "bq25120a.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>

// Fake BQ25120A: status bits 7:6 and fault bits are set by the test; EN_SHIPMODE is the only writable status bit,
// and the chip ignores it when `ignoreShip` (models a part that NAKs nothing but drops the write).
struct FakeChg {
  uint8_t reg[256]; bool failBus = false, ignoreShip = false; int sleeps = 0, vbmonWrites = 0; uint8_t vbmonResult = 0;
  FakeChg(uint8_t stat, uint8_t fault) { std::memset(reg, 0, 256); reg[0x00] = stat << 6; reg[0x01] = fault; }
  bool read(uint8_t r, uint8_t& v) { if (failBus) return false; v = reg[r]; return true; }
  bool write(uint8_t r, uint8_t v) {
    if (failBus) return false;
    if (r == 0x00) { if (!ignoreShip) reg[0] = (reg[0] & ~0x20) | (v & 0x20); return true; }
    if (r == 0x0A && (v & 0x80)) { vbmonWrites++; reg[0x0A] = vbmonResult; return true; }
    reg[r] = v; return true;
  }
  void sleepMs(uint32_t) { sleeps++; }
};

int main() {
  int n = 0;
  auto ok = [&](bool c, const char* name) { if (!c) { std::printf("FAIL %s\n", name); std::exit(1); } std::printf("ok %s\n", name); n++; };
  using namespace bq25120a;

  // decode
  ok(decode(0x40, 0x00).charge == CHARGING && decode(0x40, 0x00).onDock, "charging = docked");
  ok(decode(0x80, 0x00).charge == DONE && decode(0x80, 0x00).onDock, "done = docked");
  ok(!decode(0x00, F_VIN_UV).onDock, "ready + VIN_UV = on battery");
  ok(decode(0x00, 0x00).onDock, "ready without VIN_UV = VIN present");
  ok(decode(0xC0, F_VIN_OV).onDock && decode(0xC0, F_VIN_OV).faults == F_VIN_OV, "VIN over-voltage fault = docked, fault kept");
  ok(decode(0x20, F_VIN_UV | 0x0F).shipArmed && decode(0x20, F_VIN_UV | 0x0F).faults == F_VIN_UV, "ship flag read, mask bits dropped");

  // VBMON
  ok(vbmonPctOfVbatreg(0x7C) == 98, "range 11 + th 111 = 98 %");
  ok(vbmonPctOfVbatreg(0x00) == 60, "range 00 + th 000 = 60 %");
  ok(vbmonPctOfVbatreg(0x10) == 0 && vbmonPctOfVbatreg(0x14) == 0, "reserved th 100/101 rejected");
  ok(vbmonMillivolts(0x7C) == 4116, "98 % of 4.20 V = 4116 mV");
  ok(batteryPercent(4200) == 100 && batteryPercent(3300) == 0 && batteryPercent(3750) == 50 && batteryPercent(2900) == 0,
     "battery % over 3.30–4.20 V");
  { FakeChg f(0, F_VIN_UV); f.vbmonResult = 0x4C; uint16_t mv = 0;   // range 10 (80 %) + th 011 (+4 %) = 84 %
    ok(readBatteryMv(f, mv) == OK && mv == 3528 && f.sleeps == 1 && f.vbmonWrites == 1, "VBMON read: trigger, wait, 3528 mV"); }
  { FakeChg f(0, F_VIN_UV); f.vbmonResult = 0x10; uint16_t mv = 7;
    ok(readBatteryMv(f, mv) == ERR_RESERVED && mv == 7, "reserved VBMON code leaves value untouched"); }

  // ship mode
  { FakeChg f(READY, F_VIN_UV); ok(armShipMode(f) == OK && (f.reg[0] & 0x20), "armed on battery"); }
  { FakeChg f(CHARGING, 0); ok(armShipMode(f) == ERR_ON_DOCK && !(f.reg[0] & 0x20), "refused while charging on the dock"); }
  { FakeChg f(DONE, 0); ok(armShipMode(f) == ERR_ON_DOCK, "refused while charged on the dock"); }
  { FakeChg f(READY, F_VIN_UV); f.ignoreShip = true; ok(armShipMode(f) == ERR_VERIFY, "dropped write caught by read-back"); }
  { FakeChg f(READY, F_VIN_UV); f.failBus = true; Status s; uint16_t mv;
    ok(armShipMode(f) == ERR_BUS && readStatus(f, s) == ERR_BUS && readBatteryMv(f, mv) == ERR_BUS, "bus errors (/CD low or chip missing)"); }

  ok(std::strcmp(label(CHARGING), "CHARGING") == 0 && std::strcmp(label(READY), "BATTERY") == 0, "labels");
  std::printf("%d tests passed\n", n);
}
