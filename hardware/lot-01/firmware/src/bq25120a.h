// BQ25120A charger: charge state, battery %, ship mode (FW-04, Session 06).
//
// Header-only and bus-agnostic like rv3028.h, so every decision here is host-tested (tests/bq25120a_test.cpp).
//
// Register map from the TI BQ25120A datasheet (SLUSC81). Confirm bit positions on the dev kit (FW-12):
//   0x00 Status / Ship Mode   bits7:6 STAT (00 ready · 01 charging · 10 done · 11 fault) · bit5 EN_SHIPMODE
//                             bit1 CD_STAT · bit0 SYS_EN_STAT
//   0x01 Faults               bit7 VIN_OV · bit6 VIN_UV · bit5 BAT_UVLO · bit4 BAT_OCP (bits3:0 = masks)
//   0x07 Load switch / LDO    bit7 EN_LS_LDO · bits6:2 code (0.8 V + code × 0.1 V; above 3.3 V = pass-through) · bits1:0 other
//   0x0A VBMON                bit7 VBMON_READ (write 1, wait ≥ 2 ms) · bits6:5 range · bits4:2 threshold
//
// The I²C block only answers while /CD is HIGH on battery (GPIO 47, main.cpp drives it HIGH on wake).
//
// Ship mode (< 1 µA, doc 08): the BQ25120A only enters it once VIN is gone, and it only leaves it when VIN returns
// (the LOT Dock) or /MR is pulled low. So a factory unit is armed on the jig, lifted off, and wakes when the
// customer first docks it: "Dock to wake" on the quick-start card. Firmware refuses to arm while docked so a
// bench operator cannot think a unit is shipped when it is still charging.
//
// The 3V3 regulator (U8) is enabled by this chip's SYS rail (Session 09), which is what makes ship mode cut the ESP32's
// power. So firmware must never switch SYS off (EN_SYS_OUT, register 0x05): the device would turn itself off.
#pragma once
#include <stdint.h>

namespace bq25120a {
constexpr uint8_t ADDR = 0x6A;
constexpr uint8_t REG_STATUS = 0x00, REG_FAULT = 0x01, REG_LDO = 0x07, REG_VBMON = 0x0A;
constexpr uint8_t ST_STAT_SHIFT = 6, ST_EN_SHIPMODE = 0x20, ST_CD_STAT = 0x02;
constexpr uint8_t F_VIN_OV = 0x80, F_VIN_UV = 0x40, F_BAT_UVLO = 0x20, F_BAT_OCP = 0x10;
constexpr uint8_t VBMON_READ = 0x80;
constexpr uint8_t LDO_EN = 0x80, LDO_KEEP = 0x03, LDO_2V8 = 20 << 2;   // 0.8 V + 20 × 0.1 V

enum Charge : uint8_t { READY = 0, CHARGING = 1, DONE = 2, FAULT = 3 };

struct Status {
  Charge charge;
  bool shipArmed;   // EN_SHIPMODE set: enters ship mode as soon as VIN goes away
  bool onDock;      // VIN present (charging, done, or ready without VIN_UV)
  uint8_t faults;   // reg 0x01 bits 7:4, 0 = none
};

// VIN is present when the charger is charging or done, or when it reports "ready" without an input under-voltage.
// A fault with VIN_OV also means VIN is there (too high), so the unit counts as docked.
constexpr Status decode(uint8_t st, uint8_t fault) {
  return Status{static_cast<Charge>((st >> ST_STAT_SHIFT) & 0x3), (st & ST_EN_SHIPMODE) != 0,
                (((st >> ST_STAT_SHIFT) & 0x3) == CHARGING) || (((st >> ST_STAT_SHIFT) & 0x3) == DONE) ||
                    ((fault & F_VIN_OV) != 0) || ((((st >> ST_STAT_SHIFT) & 0x3) == READY) && !(fault & F_VIN_UV)),
                static_cast<uint8_t>(fault & 0xF0)};
}

// VBMON → % of VBATREG (4.20 V). Range 00..11 = 60/70/80/90 %; threshold codes add 0/2/4/6/8 %.
// Returns 0 for a reserved threshold code (100/101) so the caller can reject the read.
constexpr uint8_t vbmonPctOfVbatreg(uint8_t r) {
  return ((r >> 2) & 0x7) == 4 || ((r >> 2) & 0x7) == 5
             ? 0
             : static_cast<uint8_t>(60 + 10 * ((r >> 5) & 0x3) +
                                    (((r >> 2) & 0x7) == 7   ? 8
                                     : ((r >> 2) & 0x7) == 6 ? 6
                                     : ((r >> 2) & 0x7) == 3 ? 4
                                     : ((r >> 2) & 0x7) == 2 ? 2
                                                              : 0));
}

// Battery voltage in mV from VBMON, and a user-facing 0–100 % over the 3.30–4.20 V Li-Po window.
constexpr uint16_t vbmonMillivolts(uint8_t r) { return static_cast<uint16_t>(4200u * vbmonPctOfVbatreg(r) / 100u); }
constexpr uint8_t batteryPercent(uint16_t mv) {
  return mv <= 3300 ? 0 : mv >= 4200 ? 100 : static_cast<uint8_t>((mv - 3300u) * 100u / 900u);
}

enum Result : uint8_t { OK = 0, ERR_BUS = 1, ERR_RESERVED = 2, ERR_ON_DOCK = 3, ERR_VERIFY = 4 };

// Bus: any type with  bool read(uint8_t reg, uint8_t& v)  ·  bool write(uint8_t reg, uint8_t v)  ·  void sleepMs(uint32_t)
template <class Bus>
Result readStatus(Bus& bus, Status& out) {
  uint8_t st, f;
  if (!bus.read(REG_STATUS, st) || !bus.read(REG_FAULT, f)) return ERR_BUS;
  out = decode(st, f);
  return OK;
}

template <class Bus>
Result readBatteryMv(Bus& bus, uint16_t& mv) {
  uint8_t r;
  if (!bus.write(REG_VBMON, VBMON_READ)) return ERR_BUS;
  bus.sleepMs(3);                                   // datasheet: result valid ≥ 2 ms after VBMON_READ
  if (!bus.read(REG_VBMON, r)) return ERR_BUS;
  if (vbmonPctOfVbatreg(r) == 0) return ERR_RESERVED;
  mv = vbmonMillivolts(r);
  return OK;
}

// Arm ship mode. Refuses while docked (see top). Reads back EN_SHIPMODE so a NAK'd or ignored write is caught.
template <class Bus>
Result armShipMode(Bus& bus) {
  Status s;
  if (readStatus(bus, s) != OK) return ERR_BUS;
  if (s.onDock) return ERR_ON_DOCK;
  if (!bus.write(REG_STATUS, ST_EN_SHIPMODE)) return ERR_BUS;
  uint8_t st;
  if (!bus.read(REG_STATUS, st)) return ERR_BUS;
  return (st & ST_EN_SHIPMODE) ? OK : ERR_VERIFY;
}

// Camera analog rail (2.8 V, Session 11). After reset the code is 11111 = pass-through, so enabling the output without
// setting the voltage would put battery voltage (up to 4.2 V) on the camera. The chip only accepts a new voltage while the
// output is off. Order: off, set 2.8 V, read back, on. The LSCTRL pin is tied to GND, so this register is the only switch.
template <class Bus>
Result cameraRail(Bus& bus, bool on) {
  uint8_t r;
  if (!bus.read(REG_LDO, r)) return ERR_BUS;
  if (!bus.write(REG_LDO, static_cast<uint8_t>(r & ~LDO_EN))) return ERR_BUS;
  if (!on) return OK;
  const uint8_t want = static_cast<uint8_t>((r & LDO_KEEP) | LDO_2V8);
  if (!bus.write(REG_LDO, want) || !bus.read(REG_LDO, r)) return ERR_BUS;
  if (r != want) return ERR_VERIFY;               // voltage not accepted: leave the camera off
  return bus.write(REG_LDO, static_cast<uint8_t>(want | LDO_EN)) ? OK : ERR_BUS;
}

// Short label for the status line and the "status" console command.
constexpr const char* label(Charge c) {
  return c == CHARGING ? "CHARGING" : c == DONE ? "CHARGED" : c == FAULT ? "CHG FAULT" : "BATTERY";
}
}  // namespace bq25120a
