// Host test for firmware/src/hm01b0.h with a fake register file.
#include "hm01b0.h"
#include <cstdio>
#include <cstdlib>
#include <map>
#include <vector>
struct Fake {
  std::map<uint16_t, uint8_t> r; std::vector<uint16_t> order; int resets = 0, resetsNeeded = 1, failAt = -1, writes = 0;
  Fake() { r[0] = 0x01; r[1] = 0xB0; r[0x0100] = 1; }
  bool read(uint16_t a, uint8_t& v) { v = r[a]; return failAt != 0; }
  bool write(uint16_t a, uint8_t v) {
    if (++writes == failAt) return false;
    if (a == 0x0103) { if (++resets >= resetsNeeded) r[0x0100] = 0; return true; }
    r[a] = v; order.push_back(a); return true;
  }
  void sleepMs(uint32_t) {}
};
int main() {
  int n = 0;
  auto ok = [&](bool c, const char* name) { std::printf("%s %s\n", c ? "ok" : "FAIL", name); if (!c) std::exit(1); n++; };
  { Fake f; ok(hm01b0::start(f) == hm01b0::OK && f.r[0x0100] == 1, "starts streaming");
    ok(f.order.back() == 0x0100, "streams only after every setting is written");
    const int lines = f.r[0x0340] << 8 | f.r[0x0341], maxInt = f.r[0x2105] << 8 | f.r[0x2106];
    ok(lines > hm01b0::N, "frame has room for all lines and a gap between pictures");
    ok(maxInt == lines - 2, "longest exposure fits in one frame");
    ok(f.r[0x3010] == 0 && f.r[0x0383] == 1 && f.r[0x0390] == 0, "full picture, no window, no binning");
    ok(hm01b0::standby(f) == hm01b0::OK && f.r[0x0100] == 0, "standby"); }
  { Fake f; f.r[1] = 0x60; ok(hm01b0::start(f) == hm01b0::ERR_ID && f.writes == 0, "another chip is left alone"); }
  { Fake f; f.resetsNeeded = 4; ok(hm01b0::start(f) == hm01b0::OK && f.resets == 4, "slow reset"); }
  { Fake f; f.resetsNeeded = 99; ok(hm01b0::start(f) == hm01b0::ERR_RESET, "reset that never ends"); }
  { Fake f; f.failAt = 0; ok(hm01b0::start(f) == hm01b0::ERR_BUS, "no camera"); }
  { Fake f; f.failAt = 30; ok(hm01b0::start(f) == hm01b0::ERR_BUS && f.r[0x0100] == 0, "a lost setting stops the start"); }
  std::printf("%d tests passed\n", n);
}
