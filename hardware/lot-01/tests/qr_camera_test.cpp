// Pairing by camera (FW-07): simulated HM01B0 pictures → lens correction → quirc → payload. Input: codes written by qr_camera.test.mjs.
#include "camera_sim.h"
#include "qr_pair.h"
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <map>

static int tests = 0;
static void ok(bool c, const std::string& name) { std::printf("%s %s\n", c ? "ok" : "FAIL", name.c_str()); if (!c) std::exit(1); tests++; }

static std::vector<uint8_t> raw(sim::N * sim::N);
static qrpair::Reader reader;

// One attempt = up to 12 pictures (about 6 s on the device) from a hand that never holds quite still. Returns the share that paired.
static int share(const sim::Code& c, double mm, int attempts, unsigned seed, bool mirror = false) {
  int good = 0;
  for (int a = 0; a < attempts; a++) {
    std::mt19937 rng(seed + a);
    for (int i = 0; i < 12; i++) {
      const sim::Pose p = sim::randomPose(mm * (0.9 + 0.2 * (rng() % 100) / 100.0), rng);
      sim::shoot(c, p, raw.data(), rng, 5, 0.7, 0.6, 70);
      if (mirror) for (int y = 0; y < sim::N; y++) std::reverse(raw.begin() + y * sim::N, raw.begin() + (y + 1) * sim::N);
      PairPayload out, want;
      const qrpair::Result r = reader.read(raw.data(), qrpair::VIEWS[i % qrpair::VIEW_COUNT], out);
      if (r != qrpair::PAIRED) continue;
      if (!parsePairPayload(c.expect.c_str(), want) || !qrpair::same(out, want)) { std::printf("WRONG DATA from %s\n", c.name.c_str()); std::exit(1); }
      good++;
      break;
    }
  }
  return good * 100 / attempts;
}

int main(int argc, char** argv) {
  std::map<std::string, sim::Code> codes;
  std::ifstream f(argc > 1 ? argv[1] : "");
  sim::Code q; std::string bits;
  while (std::getline(f, q.name) && std::getline(f, q.expect)) {
    f >> q.size >> q.margin >> q.mm >> q.dark >> q.light >> q.page >> bits; f.ignore();
    q.m.clear(); for (char b : bits) q.m.push_back(b == '1');
    codes[q.name] = q;
  }
  ok(codes.size() == 7, "seven codes from the site");
  ok(reader.begin(sim::N), "decoder memory");

  struct { const char* name; double mm; int min; } must[] = {
    {"wifi", 60, 95}, {"wifi", 80, 95}, {"wifi", 100, 95}, {"longest", 80, 80}, {"dark page", 60, 95}, {"dark page", 80, 80}, {"phone", 60, 95}};
  for (const auto& m : must) {
    const int s = share(codes[m.name], m.mm, 24, 100);
    ok(s >= m.min, std::string(m.name) + " at " + std::to_string(int(m.mm)) + " mm: " + std::to_string(s) + " % paired, need " + std::to_string(m.min));
  }
  ok(share(codes["wifi"], 80, 12, 500, true) >= 90, "a mirrored picture pairs too");
  sim::straightLens() = true;
  { const int s = share(codes["wifi"], 80, 16, 300);
    ok(s >= 80, "if the real lens turns out not to bend lines: " + std::to_string(s) + " % paired, need 80"); }
  sim::straightLens() = false;
  // The code as the site drew it until Session 15. If this starts to pass, the simulation has become too kind.
  ok(share(codes["old dark theme"], 60, 8, 100) == 0, "old code, dark theme: never read");
  const int raw0 = [&] { int g = 0; for (int i = 0; i < 24; i++) { std::mt19937 r(900 + i); sim::shoot(codes["wifi"], sim::randomPose(80, r), raw.data(), r, 5, .7, .6, 70); PairPayload o; g += reader.read(raw.data(), {0, 1}, o) == qrpair::PAIRED; } return g * 100 / 24; }();
  ok(raw0 <= 35, "without lens correction a single picture is rarely read: " + std::to_string(raw0) + " %");
  ok(share(codes["wifi"], 350, 6, 100) == 0, "35 cm away: out of reach, and nothing wrong is returned");

  PairPayload o;
  { std::mt19937 r(1); sim::shoot(codes["profile"], {70, .3, 0, 0, 0, 0}, raw.data(), r, 5, .7, .6, 70);
    ok(reader.read(raw.data(), qrpair::VIEWS[0], o) == qrpair::FOREIGN, "a LOT profile code is refused, not paired"); }
  std::fill(raw.begin(), raw.end(), 0);
  ok(reader.read(raw.data(), qrpair::VIEWS[0], o) == qrpair::NOTHING, "black picture");
  { std::mt19937 r(2); for (auto& p : raw) p = uint8_t(r()); reader.read(raw.data(), qrpair::VIEWS[1], o); ok(true, "noise: no crash"); }

  PairPayload a; a.token = "t";
  ok(qrpair::next(a, false) == qrpair::WAIT_FOR_WIFI && qrpair::next(a, true) == qrpair::TRY_SAVED_WIFI, "code without Wi-Fi: wait, or use the stored one");
  a.hasWifi = true; ok(qrpair::next(a, true) == qrpair::TRY_NEW_WIFI, "Wi-Fi in the code replaces the stored one");
  PairPayload b = a; b.pass = "x"; ok(!qrpair::same(a, b) && qrpair::same(a, a), "a corrected password is a new code");
  std::printf("%d tests passed\n", tests);
}
