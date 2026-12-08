// LOT·01 — factory EOL self-test (S05). Order: silent bus checks first, then the operator steps,
// so a dead board fails in < 1 s without waiting for a human.
#include "selftest.h"
#include <stdio.h>
#include <stdarg.h>
#include "i2c_bus.h"
#include "imu.h"
#include "vcom.h"

namespace selftest {

static const char* const NAMES[N_CHECKS] = {"imu", "env", "gauge", "rtc", "vcom", "batt", "tap", "key", "qi"};

static void set(Report& r, Id id, bool ok, int32_t v) { r.c[id] = {NAMES[id], ok, v}; }

void run(const Probe& p, Report& r) {
  int v = i2c::read(imu::ADDR, imu::WHO_AM_I);
  set(r, IMU, v == imu::WHO_AM_I_VAL, v);
  v = i2c::read(BME688_ADDR, BME688_ID_REG);
  set(r, ENV, v == BME688_ID, v);
  v = i2c::read(MAX17048_ADDR, MAX17048_VERSION_REG);  // MSB of VERSION; any ACK proves the part
  set(r, GAUGE, v >= 0, v);
  // RTC: programs CLKOUT=1 Hz if the factory default is still there, then the line is measured.
  vcom::Result rr = vcom::ensure1Hz();
  set(r, RTC, rr == vcom::ALREADY_SET || rr == vcom::PROGRAMMED, rr);
  uint32_t edges = (r.c[RTC].ok && p.countRtcEdges) ? p.countRtcEdges(EDGE_WINDOW_MS) : 0;
  set(r, VCOM, r.c[RTC].ok && vcom::edgesLookRight(edges, EDGE_WINDOW_MS), (int32_t)edges);
  int mv = p.batteryMv ? p.batteryMv() : -1;
  set(r, BATT, mv >= BATT_MIN_MV && mv <= BATT_MAX_MV, mv);

  // Operator steps (prompts are drawn by the caller between these hooks).
  if (p.lcdPattern) for (uint8_t ph = 0; ph < 3; ph++) p.lcdPattern(ph);
  bool tapOk = false;
  if (r.c[IMU].ok && imu::armTap(true)) tapOk = p.waitDoubleTap && p.waitDoubleTap(10000);
  set(r, TAP, tapOk, tapOk);
  bool key = p.waitCopyKey && p.waitCopyKey(10000);
  set(r, KEY, key, key);
  bool qi = p.waitCharger && p.waitCharger(15000);
  set(r, QI, qi, qi);

  r.failed = 0;
  for (int i = 0; i < N_CHECKS; i++) if (!r.c[i].ok) r.failed++;
  r.pass = r.failed == 0;
}

// C-style appender: the arduino-esp32 2.0.x toolchain builds as gnu++11 (no generic lambdas, S05 finding).
struct Buf { char* out; size_t cap, n; };
__attribute__((format(printf, 2, 3))) static void put(Buf& b, const char* fmt, ...) {
  if (b.n >= b.cap) return;
  va_list ap; va_start(ap, fmt);
  int k = vsnprintf(b.out + b.n, b.cap - b.n, fmt, ap);
  va_end(ap);
  b.n = (k < 0) ? b.cap : b.n + (size_t)k;
}

size_t toJson(const Report& r, const char* fw, const char* unitId, char* out, size_t cap) {
  Buf b = {out, cap, 0};
  put(b, "{\"t\":\"lot01-eol\",\"fw\":\"%s\",\"id\":\"%s\",\"pass\":%s,\"fail\":[", fw, unitId, r.pass ? "true" : "false");
  bool first = true;
  for (int i = 0; i < N_CHECKS; i++)
    if (!r.c[i].ok) { put(b, "%s\"%s\"", first ? "" : ",", r.c[i].name); first = false; }
  put(b, "%s", "],\"v\":{");
  for (int i = 0; i < N_CHECKS; i++) put(b, "%s\"%s\":%ld", i ? "," : "", r.c[i].name, (long)r.c[i].value);
  put(b, "%s", "}}");
  if (b.n >= cap) { if (cap) out[0] = 0; return 0; }
  return b.n;
}

}  // namespace selftest
