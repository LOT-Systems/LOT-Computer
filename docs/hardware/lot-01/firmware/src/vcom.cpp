// LOT·01 — RV-3028-C7 CLKOUT = 1 Hz → LS013B7DH03 EXTCOMIN.
// Register map: Micro Crystal RV-3028-C7 Application Manual (configuration EEPROM with RAM mirror).
// VERIFY against the manual revision you buy before EVT; the factory default of EE_CLKOUT is
// 32.768 kHz with CLKOE=1, which is far too fast for EXTCOMIN, so the EOL station MUST run this.
#include "vcom.h"
#include "i2c_bus.h"

namespace vcom {

static bool waitNotBusy() {
  for (int i = 0; i < 20; i++) {  // EEPROM write ≈ 10 ms per byte; allow 100 ms
    int s = i2c::read(RTC_ADDR, STATUS);
    if (s >= 0 && !(s & STATUS_EEBUSY)) return true;
    i2c::delayMs(5);
  }
  return false;
}

Result ensure1Hz() {
  int cur = i2c::read(RTC_ADDR, EE_CLKOUT);
  if (cur < 0) return NO_RTC;
  if ((uint8_t)cur == CLKOUT_1HZ) return ALREADY_SET;
  int c1 = i2c::read(RTC_ADDR, CONTROL1);
  if (c1 < 0) return NO_RTC;
  i2c::write(RTC_ADDR, CONTROL1, (uint8_t)(c1 | CONTROL1_EERD));  // pause auto-refresh
  if (!waitNotBusy()) {
    i2c::write(RTC_ADDR, CONTROL1, (uint8_t)c1);  // never leave auto-refresh paused
    return EEPROM_TIMEOUT;
  }
  i2c::write(RTC_ADDR, EE_CLKOUT, CLKOUT_1HZ);  // RAM mirror: takes effect now
  i2c::write(RTC_ADDR, EECMD, 0x00);            // "update all configuration EEPROM" = 0x00 then 0x11
  i2c::write(RTC_ADDR, EECMD, 0x11);
  bool ok = waitNotBusy();
  i2c::write(RTC_ADDR, CONTROL1, (uint8_t)(c1 & ~CONTROL1_EERD));  // resume auto-refresh
  return ok ? PROGRAMMED : EEPROM_TIMEOUT;
}

bool edgesLookRight(uint32_t risingEdges, uint32_t ms) {
  uint32_t expect = ms / 1000;
  return risingEdges + 1 >= expect && risingEdges <= expect + 1;
}

}  // namespace vcom
