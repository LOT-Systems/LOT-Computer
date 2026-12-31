// LOT-01 QR pairing: one grey camera frame in, pairing data out (FW-07). No Arduino deps, host-testable.
// The camera lens is very wide (87°) and bends straight lines. quirc expects a flat picture and reads almost nothing from a raw
// frame, so each frame is flattened first. The true curve is not known until a module is measured (doc 10, 3.14): read() is
// therefore called with a different View for each frame, and one of them fits.
// Decoder: quirc (lib/quirc, ISC licence, unmodified). quirc_decode needs about 10 KB of stack: see SET_LOOP_TASK_STACK_SIZE in main.cpp.
#pragma once
#include <cmath>
#include <cstdint>
#include <memory>
#include <new>
#include <string>
#include "pair_payload.h"
extern "C" {
#include "quirc.h"
}

namespace qrpair {
enum Result : uint8_t {
  NOTHING = 0,     // no code in the picture
  UNREADABLE = 1,  // a code is there but too small, blurred or cut off
  FOREIGN = 2,     // a readable code that is not ours
  PAIRED = 3       // `out` is filled
};

// bend: lens constant in pixels. 213 = equidistant 87° lens over 324 pixels; larger = straighter; 0 = no correction.
// zoom: enlarges the centre, for a code that is held too far away.
struct View { float bend, zoom; };
constexpr View VIEWS[] = {{213, 1.0f}, {213, 1.6f}, {300, 1.3f}, {213, 1.0f}, {213, 1.6f}, {0, 1.3f}};
constexpr int VIEW_COUNT = sizeof(VIEWS) / sizeof(VIEWS[0]);

class Reader {
 public:
  Reader() = default;
  Reader(const Reader&) = delete;
  Reader& operator=(const Reader&) = delete;
  ~Reader() { if (q_) quirc_destroy(q_); }

  bool begin(int n) {   // square frames, n × n
    n_ = n;
    if (!q_) q_ = quirc_new();
    if (!code_) code_.reset(new (std::nothrow) quirc_code);
    if (!data_) data_.reset(new (std::nothrow) quirc_data);
    return q_ && code_ && data_ && quirc_resize(q_, n, n) == 0;
  }

  // raw: n × n, 8-bit grey. It is not changed.
  Result read(const uint8_t* raw, const View& v, PairPayload& out) {
    flatten(raw, v, quirc_begin(q_, nullptr, nullptr));
    quirc_end(q_);
    Result best = NOTHING;
    for (int i = 0; i < quirc_count(q_); i++) {
      quirc_extract(q_, i, code_.get());
      quirc_decode_error_t e = quirc_decode(code_.get(), data_.get());
      if (e != QUIRC_SUCCESS) {          // a mirrored picture is legal: the sensor may be mounted either way
        quirc_flip(code_.get());
        e = quirc_decode(code_.get(), data_.get());
      }
      if (e != QUIRC_SUCCESS) { if (best < UNREADABLE) best = UNREADABLE; continue; }
      if (parsePairPayload(reinterpret_cast<const char*>(data_->payload), out)) return PAIRED;
      best = FOREIGN;
    }
    return best;
  }

 private:
  void flatten(const uint8_t* raw, const View& v, uint8_t* dst) const {
    // The scale depends only on the distance from the centre: look it up instead of one atan per pixel.
    constexpr int T = 256;
    const float c = (n_ - 1) / 2.0f, rMax2 = 2 * c * c / (v.zoom * v.zoom), step = rMax2 / (T - 1);
    float scale[T + 1];
    for (int i = 0; i <= T; i++) {
      const float r = std::sqrt(i * step);
      scale[i] = (v.bend > 0 && r > 0 ? v.bend * std::atan(r / v.bend) / r : 1.0f) / v.zoom;
    }
    for (int y = 0; y < n_; y++) for (int x = 0; x < n_; x++) {
      const float dx = x - c, dy = y - c, t = (dx * dx + dy * dy) / (v.zoom * v.zoom) / step;
      const int i = static_cast<int>(t);
      const float k = scale[i] + (scale[i + 1 > T ? T : i + 1] - scale[i]) * (t - i);
      float sx = c + dx * k, sy = c + dy * k;
      sx = sx < 0 ? 0 : sx > n_ - 1.001f ? n_ - 1.001f : sx;
      sy = sy < 0 ? 0 : sy > n_ - 1.001f ? n_ - 1.001f : sy;
      const int ix = static_cast<int>(sx), iy = static_cast<int>(sy);
      const float fx = sx - ix, fy = sy - iy;
      const uint8_t* p = raw + iy * n_ + ix;
      *dst++ = static_cast<uint8_t>((p[0] * (1 - fx) + p[1] * fx) * (1 - fy) + (p[n_] * (1 - fx) + p[n_ + 1] * fx) * fy + 0.5f);
    }
  }

  int n_ = 0;
  quirc* q_ = nullptr;
  std::unique_ptr<quirc_code> code_;
  std::unique_ptr<quirc_data> data_;
};

// What to do with a decoded code. The page redraws the code while the owner types, so a code may come without Wi-Fi or with half a
// password. Nothing is stored until the Wi-Fi in it (or the one already stored) has worked: a wrong password would otherwise leave a
// paired device that cannot reach the site and no longer looks for a code.
enum Step : uint8_t { TRY_NEW_WIFI, TRY_SAVED_WIFI, WAIT_FOR_WIFI };
inline Step next(const PairPayload& p, bool savedWifi) { return p.hasWifi ? TRY_NEW_WIFI : savedWifi ? TRY_SAVED_WIFI : WAIT_FOR_WIFI; }
inline bool same(const PairPayload& a, const PairPayload& b) { return a.token == b.token && a.ssid == b.ssid && a.pass == b.pass; }
}  // namespace qrpair
