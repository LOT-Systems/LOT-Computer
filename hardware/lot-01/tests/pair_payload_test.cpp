// Host test for firmware/src/pair_payload.h.  g++ -std=c++17 -I../firmware/src pair_payload_test.cpp
#include "pair_payload.h"
#include <cassert>
#include <cstdio>
#include <cstdlib>
int main() {
  const char* T = "lot1_0123456789abcdef0123456789abcdef0123456789abcdef";
  PairPayload p;
  int n = 0;
  auto ok = [&](bool c, const char* name) { if (!c) { std::printf("FAIL %s\n", name); std::exit(1); } std::printf("ok %s\n", name); n++; };
  // the three shared vectors (tests/vectors/pair_payload.json; also checked against the JS builder)
  ok(parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef;", p) && p.token == T && !p.hasWifi, "token only");
  ok(parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef;S:LOT Studio;P:coffee-time;", p)
       && p.ssid == "LOT Studio" && p.pass == "coffee-time" && p.hasWifi, "token + wifi");
  ok(parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef;S:a\\;b\\:c\\\\d;P:p\\;w;", p)
       && p.ssid == "a;b:c\\d" && p.pass == "p;w", "escaped wifi");
  // rejects
  ok(!parsePairPayload("https://lot-systems.com/u/x", p), "rejects a profile URL");
  ok(!parsePairPayload("LOT1;T:lot1_XYZ;", p), "rejects a bad token");
  ok(!parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef", p), "rejects a missing ';'");
  ok(!parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef;S:net;", p), "rejects S without P");
  ok(parsePairPayload("LOT1;T:lot1_0123456789abcdef0123456789abcdef0123456789abcdef;X:future;", p), "ignores unknown keys");
  std::printf("%d tests passed\n", n);
}
