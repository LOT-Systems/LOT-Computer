// LOT·01 — factory end-of-line (EOL) self-test. Build with -DLOT_FACTORY (S05). See 10-MANUFACTURING-100.md §EOL.
// Pure logic over the i2c seam + injected board hooks, so the host test runs it with a fake bus.
#pragma once
#include <stdint.h>
#include <stddef.h>

namespace selftest {

// Board hooks. On the device these call hw::*; in the host test they are fakes.
struct Probe {
  uint32_t (*countRtcEdges)(uint32_t ms);  // rising edges on GPIO13 (RV-3028 CLKOUT → EXTCOMIN)
  bool (*waitDoubleTap)(uint32_t ms);      // operator double-taps the glass
  bool (*waitCopyKey)(uint32_t ms);        // operator presses Copy
  bool (*waitCharger)(uint32_t ms);        // unit placed face-down on the Qi pad → CHG_STAT low
  int (*batteryMv)();                      // MAX17048 VCELL
  void (*lcdPattern)(uint8_t phase);       // operator watches 3 patterns (visual, not gated here)
};

enum Id : uint8_t { IMU, ENV, GAUGE, RTC, VCOM, BATT, TAP, KEY, QI, N_CHECKS };
struct Check { const char* name; bool ok; int32_t value; };
struct Report { Check c[N_CHECKS]; bool pass; uint8_t failed; };

constexpr uint8_t BME688_ADDR = 0x77, BME688_ID_REG = 0xD0, BME688_ID = 0x61;
constexpr uint8_t MAX17048_ADDR = 0x36, MAX17048_VERSION_REG = 0x08;
constexpr int BATT_MIN_MV = 3500, BATT_MAX_MV = 4250;   // shipped at ~40 % (UN38.3 / air freight)
constexpr uint32_t EDGE_WINDOW_MS = 5000;

void run(const Probe& p, Report& r);
// One JSON line, e.g. {"t":"lot01-eol","fw":"0.1.0","id":"A1B2C3","pass":false,"fail":["tap"],"v":{...}}
// Returns bytes written (excluding NUL), or 0 if `cap` is too small.
size_t toJson(const Report& r, const char* fw, const char* unitId, char* out, size_t cap);
}  // namespace selftest
