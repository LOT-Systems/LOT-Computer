// LOT·01 — Wire implementation of i2c_bus.h (not built by the native test).
#include "i2c_bus.h"
#include <Arduino.h>
#include <Wire.h>

namespace i2c {
bool write(uint8_t addr, uint8_t reg, uint8_t val) {
  Wire.beginTransmission(addr);
  Wire.write(reg);
  Wire.write(val);
  return Wire.endTransmission() == 0;
}
int read(uint8_t addr, uint8_t reg) {
  Wire.beginTransmission(addr);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return -1;
  if (Wire.requestFrom((int)addr, 1) != 1) return -1;
  return Wire.read();
}
void delayMs(uint32_t ms) { delay(ms); }
}  // namespace i2c
