// Firmware update rules (ota.h). Run through tests/ota_test.py, which signs a test release with tools/fw_release.py.
// argv: version size sha sig pubkey.pem otherkey.pem
#include "ota.h"
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
static int n = 0;
static void ok(bool c, const char* name) { if (!c) { std::cerr << "FAIL " << name << "\n"; std::exit(1); } n++; std::cout << "ok " << name << "\n"; }
static std::string slurp(const char* p) { std::ifstream f(p); std::stringstream s; s << f.rdbuf(); return s.str(); }

int main(int argc, char** argv) {
  if (argc != 7) return 2;
  using namespace ota;
  ok(newer("0.1.7", "0.1.6") && newer("0.2.0", "0.1.99") && newer("1.0.0", "0.99.99") && newer("0.1.10", "0.1.9"), "newer versions");
  ok(!newer("0.1.6", "0.1.6") && !newer("0.1.5", "0.1.6") && !newer("0.1.9", "0.1.10"), "same or older is refused");
  for (const char* bad : {"", "1", "0.1", "0.1.", "0.1.7 ", " 0.1.7", "0.1.7-rc1", "0.1.7.1", "0.1.1000", "0.1.99999999999", "a.b.c", "-1.0.0"})
    ok(!newer(bad, "0.0.1"), (std::string("bad version refused: '") + bad + "'").c_str());
  ok(decide("0.1.7", "0.1.6", true, 0, true) == GO, "docked and newer: go");
  ok(decide("0.1.7", "0.1.6", false, 0, true) == NOT_DOCKED, "not on the dock: wait");
  ok(decide("0.1.7", "0.1.6", true, MAX_TRIES, true) == GAVE_UP, "gives up after 3 tries of one version");
  ok(decide("0.1.6", "0.1.6", true, 0, true) == NOT_NEWER, "same version: nothing");
  ok(decide("0.1.7", "0.1.6", true, 0, false) == NO_KEY, "no key in the build: updates are off");
  uint8_t b[4];
  ok(unhex("00ff10a9", b, 4) == 4 && b[1] == 0xff && b[3] == 0xa9, "hex");
  ok(!unhex("0", b, 4) && !unhex("", b, 4) && !unhex("0g", b, 4) && !unhex("FF", b, 4) && !unhex("0011223344", b, 4), "bad hex refused");

  Release r{};
  snprintf(r.v, sizeof r.v, "%s", argv[1]); r.size = std::strtoul(argv[2], nullptr, 10);
  snprintf(r.sha, sizeof r.sha, "%s", argv[3]); snprintf(r.sig, sizeof r.sig, "%s", argv[4]);
  const std::string pub = slurp(argv[5]), other = slurp(argv[6]);
  ok(verify(r, pub.c_str()), "a release signed by fw_release.py is accepted");
  ok(!verify(r, other.c_str()), "another key is refused");
  ok(!verify(r, "") && !verify(r, "garbage"), "empty or broken key is refused");
  Release x = r; x.v[strlen(x.v) - 1]++; ok(!verify(x, pub.c_str()), "changed version is refused");
  x = r; x.size++; ok(!verify(x, pub.c_str()), "changed size is refused");
  x = r; x.sha[0] = x.sha[0] == '0' ? '1' : '0'; ok(!verify(x, pub.c_str()), "changed hash is refused");
  x = r; x.sha[62] = 0; ok(!verify(x, pub.c_str()), "short hash is refused");
  x = r; x.sig[20] = x.sig[20] == '0' ? '1' : '0'; ok(!verify(x, pub.c_str()), "changed signature is refused");
  x = r; x.sig[0] = 0; ok(!verify(x, pub.c_str()), "missing signature is refused");
  std::cout << n << " checks passed\n";
}
