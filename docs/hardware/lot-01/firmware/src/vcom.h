// LOT·01 — memory-LCD VCOM (EXTCOMIN) clock from an RV-3028-C7 RTC. Decision D-8, 06-FIRMWARE.md §3b.
// The LS013B7DH03 needs its common electrode inverted ~1 Hz at all times, also while the ESP32 is
// in deep sleep. EXTMODE is tied HIGH, the RTC's CLKOUT drives EXTCOMIN, and GPIO13 only listens
// (factory self-test). The RTC keeps the 1 Hz setting in its own EEPROM, so the CPU does nothing.
#pragma once
#include <stdint.h>

namespace vcom {
constexpr uint8_t RTC_ADDR = 0x52;
enum Reg : uint8_t {
  STATUS = 0x0E, CONTROL1 = 0x0F, EEADDR = 0x25, EEDATA = 0x26, EECMD = 0x27, EE_CLKOUT = 0x35,
};
constexpr uint8_t STATUS_EEBUSY = 0x80;
constexpr uint8_t CONTROL1_EERD = 0x08;    // 1 = stop the automatic EEPROM→RAM refresh
constexpr uint8_t CLKOUT_1HZ = 0x85;       // CLKOE=1 | FD=101 (1 Hz)

enum Result : uint8_t { ALREADY_SET = 0, PROGRAMMED = 1, NO_RTC = 2, EEPROM_TIMEOUT = 3 };
// Idempotent: writes the RTC EEPROM only if CLKOUT is not already 1 Hz (saves EEPROM cycles).
// Run at the factory EOL station and on every cold boot.
Result ensure1Hz();
// Factory self-test helper: given the number of rising edges seen on GPIO13 over `ms`, is it ~1 Hz?
bool edgesLookRight(uint32_t risingEdges, uint32_t ms);
}  // namespace vcom
