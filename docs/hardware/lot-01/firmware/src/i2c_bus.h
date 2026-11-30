// LOT·01 — tiny register-level I2C seam. Target: i2c_bus.cpp (Wire). Host test: a fake register map.
#pragma once
#include <stdint.h>

namespace i2c {
bool write(uint8_t addr, uint8_t reg, uint8_t val);
int read(uint8_t addr, uint8_t reg);  // 0..255, or -1 on NACK
void delayMs(uint32_t ms);
}
