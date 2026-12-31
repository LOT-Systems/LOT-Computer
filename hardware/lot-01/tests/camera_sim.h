// A simulated HM01B0 looking at a screen that shows a QR code (Session 16).
// Lens: 87° across the picture, equidistant (strong barrel distortion), 0.61 mm focal length, focused at 35 cm. These figures are
// from the Bitcraze AI-deck camera datasheet (HM01B0-MNA family), not from the -01FT870 drawing: test 3.14 of doc 10 settles it.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <random>
#include <string>
#include <vector>

namespace sim {
constexpr int N = 324;
inline bool& straightLens() { static bool v = false; return v; }   // true: a lens with the same 87° that keeps lines straight
struct Code { std::string name, expect; int size = 0, margin = 0; double mm = 0, dark = 0, light = 255, page = 255; std::vector<uint8_t> m; };
struct Pose { double dist, roll, tiltX, tiltY, offX, offY; };   // mm, radians, offsets in mm

inline double luminance(const Code& c, double x, double y) {    // point on the screen in mm, code centred at 0,0
  const double cell = c.mm / (c.size + 2 * c.margin), half = c.mm / 2;
  if (std::fabs(x) >= half || std::fabs(y) >= half) {
    // the page around it: lines of text, 40 % of the way from the page colour to the code's dark colour
    const double ty = y - half;
    if (std::fabs(x) < half * 1.6 && ty > 6 && std::fmod(ty, 7.0) < 2.2 && std::fmod(std::fabs(x) + 50, 2.6) < 1.3) return c.page * .6 + c.dark * .4;
    return c.page;
  }
  const int i = int((x + half) / cell) - c.margin, j = int((y + half) / cell) - c.margin;
  if (i < 0 || j < 0 || i >= c.size || j >= c.size) return c.light;
  return c.m[size_t(j) * c.size + i] ? c.dark : c.light;
}

// motionPx: hand movement during the exposure. noise: standard deviation in grey levels.
inline void shoot(const Code& c, const Pose& p, uint8_t* out, std::mt19937& rng, double noise = 5, double motionPx = 0.7, double blurPx = 0.6, double aeMean = 100) {
  constexpr double PI = 3.14159265358979, PER_PX = (87.0 / 2 * PI / 180) / (N / 2.0);   // radians per pixel
  constexpr double F = 0.61, APERTURE = F / 2.0, PIX = 0.0036;
  const double defocus = APERTURE * F * std::fabs(1 / p.dist - 1 / 350.0) / PIX;        // diameter of the blur disc, pixels
  const double sigma = std::sqrt(blurPx * blurPx + defocus * defocus / 16);
  const double cr = std::cos(p.roll), sr = std::sin(p.roll);
  // normal of the screen plane, and two axes in it
  const double cx = std::cos(p.tiltX), sx = std::sin(p.tiltX), cy = std::cos(p.tiltY), sy = std::sin(p.tiltY);
  const double ux[3] = {cy, 0, -sy}, uy[3] = {sx * sy, cx, sx * cy}, n[3] = {cx * sy, -sx, cx * cy};
  std::uniform_real_distribution<double> ang(0, 2 * PI);
  const double ma = ang(rng), mx = std::cos(ma) * motionPx, my = std::sin(ma) * motionPx;
  static std::vector<float> img(N * N), tmp(N * N);
  constexpr int SS = 3;
  struct Ray { float x, y, z; };
  static const auto table = [](bool straight) {          // one table per lens, used for all pictures
    std::vector<Ray> v;
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) for (int s = 0; s < SS * SS; s++) {
      const double px = x + (s % SS + .5) / SS - N / 2., py = y + (s / SS + .5) / SS - N / 2.;
      const double r = std::hypot(px, py), th = straight ? std::atan(r * std::tan(PER_PX * N / 2) / (N / 2.0)) : r * PER_PX, k = r > 1e-9 ? std::sin(th) / r : PER_PX;
      v.push_back({float(px * k), float(py * k), float(std::cos(th))});
    }
    return v;
  };
  static const std::vector<Ray> curved = table(false), straight = table(true);
  const Ray* ray = (straightLens() ? straight : curved).data();
  for (int i = 0; i < N * N; i++) {
    double sum = 0;
    for (int s = 0; s < SS * SS; s++, ray++) {
      const double t = ((s + .5) / (SS * SS) - .5) * PER_PX;
      const double d[3] = {ray->x + mx * t, ray->y + my * t, ray->z};
      const double dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
      if (dn < .05) { sum += c.page * .3; continue; }
      const double q = p.dist * n[2] / dn;
      const double h[3] = {d[0] * q, d[1] * q, d[2] * q - p.dist};
      const double a = h[0] * ux[0] + h[1] * ux[1] + h[2] * ux[2], b = h[0] * uy[0] + h[1] * uy[1] + h[2] * uy[2];
      sum += luminance(c, a * cr - b * sr - p.offX, a * sr + b * cr - p.offY) * (.35 + .65 * d[2] * d[2]);   // darker corners
    }
    img[i] = sum / (SS * SS);
  }
  const int R = std::max(1, int(std::ceil(sigma * 2.5)));
  std::vector<float> g(2 * R + 1); float gs = 0;
  for (int i = -R; i <= R; i++) gs += g[i + R] = std::exp(-i * i / (2 * sigma * sigma));
  auto at = [](int v) { return std::min(N - 1, std::max(0, v)); };
  for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { float v = 0; for (int i = -R; i <= R; i++) v += g[i + R] * img[size_t(y) * N + at(x + i)]; tmp[size_t(y) * N + x] = v / gs; }
  double mean = 0;
  for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { float v = 0; for (int i = -R; i <= R; i++) v += g[i + R] * tmp[size_t(at(y + i)) * N + x]; mean += img[size_t(y) * N + x] = v / gs; }
  mean /= N * N;
  const double gain = aeMean / std::max(mean, 8.0);     // auto exposure to a mean grey level. Bright parts clip.
  std::normal_distribution<float> z(0, noise);
  for (int i = 0; i < N * N; i++) out[i] = uint8_t(std::min(255., std::max(0., img[i] * gain + 8 + z(rng))));
}

inline Pose randomPose(double dist, std::mt19937& rng, double tiltDeg = 15, double offFrac = .12) {
  std::uniform_real_distribution<double> u(-1, 1);
  const double t = tiltDeg * 3.14159265 / 180;
  return {dist, u(rng) * 3.14159265, u(rng) * t, u(rng) * t, u(rng) * dist * offFrac, u(rng) * dist * offFrac};
}
}  // namespace sim
