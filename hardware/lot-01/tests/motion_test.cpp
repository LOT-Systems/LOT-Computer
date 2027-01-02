// Host test for firmware/src/motion.h.  g++ -std=c++11 -I../firmware/src motion_test.cpp
#include "motion.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
struct FakeAcc {
  uint8_t reg[256]; int writes = 0, sleeps = 0, writesLeft = -1, notReady = 0; bool failBus = false, deepPd = false, startedEarly = false;
  uint8_t id = 0x47; int stuckReg = -1;
  FakeAcc() { std::memset(reg, 0, 256); reg[0x10] = 0x10; }
  bool read(uint8_t r, uint8_t& v) {
    if (failBus || deepPd) return false;
    v = r == 0x0F ? id : reg[r];
    if (r == 0x25) v = notReady-- > 0 ? 0 : 1;
    if (r == 0x24) reg[0x24] = 0;                     // reading releases the latched interrupt
    return true;
  }
  bool write(uint8_t r, uint8_t v) {
    if (failBus || writesLeft == 0) return false;
    if (writesLeft > 0) writesLeft--;
    if (r == 0x3E) { if (v & 1) deepPd = false; return true; }
    if (deepPd) return false;
    writes++;
    if (r == 0x14 && v && reg[0x17] != 0x03) startedEarly = true;
    if (r != stuckReg) reg[r] = v;
    return true;
  }
  void sleepMs(uint32_t ms) { sleeps += ms; }
  void axis(int i, int16_t raw) { reg[0x28 + 2 * i] = (uint16_t)raw & 0xFF; reg[0x29 + 2 * i] = (uint16_t)raw >> 8; }
};
int main() {
  int n = 0;
  auto ok = [&](bool c, const char* name) { if (!c) { std::printf("FAIL %s\n", name); std::exit(1); } std::printf("ok %s\n", name); n++; };
  using namespace motion;
  { FakeAcc f; ok(begin(f) == OK_WRITTEN && f.reg[0x14] == 0xA2 && !f.startedEarly, "new chip: set up, started last");
    ok((f.reg[0x0C] & 0x08) && !(f.reg[0x0C] & 0x02) && (f.reg[0x17] & 3) == 3, "INT1 active low, push-pull, held");
    const int w = f.writes; ok(begin(f) == OK_UNCHANGED && f.writes == w, "next wake: nothing written");
    f.reg[0x0C] = 0; ok(begin(f) == OK_WRITTEN && f.reg[0x0C] == 0x18, "chip lost its settings: set up again"); }
  { FakeAcc f; f.deepPd = true; ok(begin(f) == OK_WRITTEN && f.sleeps >= 25, "deep power-down: woken first"); }
  { FakeAcc f; f.failBus = true; ok(begin(f) == ERR_BUS, "no chip: reported"); }
  { FakeAcc f; f.id = 0x44; ok(begin(f) == ERR_ID && f.writes == 0, "another chip: never written"); }
  { FakeAcc f; f.stuckReg = 0x0C; ok(begin(f) == ERR_VERIFY, "a setting that did not stick is an error"); }
  { bool all = true; for (int k = 0; k <= SETTING_COUNT; k++) { FakeAcc f; f.writesLeft = k; all = all && begin(f) > OK_WRITTEN; }
    ok(all, "set-up cut off after any write: never reported as good"); }
  { FakeAcc f; f.reg[0x24] = SRC_DOUBLE_TAP; ok(clearEvents(f) == SRC_DOUBLE_TAP && clearEvents(f) == 0, "reading the event releases it"); }
  Mg a;
  { FakeAcc f; f.axis(0, -100); f.axis(1, 50); f.axis(2, 4096); f.notReady = 3;
    ok(readMg(f, a) && a.x == -24 && a.y == 12 && a.z == 1000, "raw to mg, waits for a sample");
    f.axis(2, -32768); ok(readMg(f, a) && a.z == -8000, "full scale, negative");
    f.notReady = 1000; ok(!readMg(f, a), "no sample: gives up"); }
  ok(faceDown({0, 0, 1000}) && !faceDown({0, 0, -1000}), "glass down yes, glass up no");
  ok(faceDown({350, 0, 930}) && !faceDown({500, 0, 866}), "20 degrees still counts, 30 does not");
  ok(!faceDown({1000, 0, 0}) && !faceDown({0, 0, 1900}) && !faceDown({0, 0, 0}), "on edge, being moved, falling: no");
  ok(pulses(1, false, false) == 1 && pulses(0, false, false) == 1 && pulses(2, false, false) == 2, "face up: as before");
  ok(pulses(1, true, false) == 0 && pulses(2, true, false) == 2, "face-down: silent, except urgent");
  ok(pulses(1, true, true) == 1, "on the dock it always lies on its face: still buzzes");
  ok(armTap(OK_UNCHANGED, 1, true) && !armTap(OK_WRITTEN, 0, true) && !armTap(ERR_BUS, 4, true) && !armTap(OK_WRITTEN, 4, false),
     "tap wake needs the chip, budget and a released line");
  { uint8_t left = TAP_BUDGET; int wakes = 0;          // a bag that taps every second for a day, 15 minutes between polls
    for (int s = 0, next = 900; s < 86400; s++) {
      if (s >= next) { left = afterTimer(left); next = s + 900; }
      else if (armTap(OK_UNCHANGED, left, true)) { left = afterTap(left); wakes++; }
    }
    std::printf("  %d tap wakes\n", wakes);
    ok(wakes <= TAP_BUDGET + 96, "a day in a bag: at most one tap wake per timed wake, plus 4"); }
  std::printf("%d tests passed\n", n);
}
