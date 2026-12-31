// LOT-01 camera capture: HM01B0 on the ESP32-S3 LCD_CAM peripheral (FW-07). The supply is switched by the caller (bq25120a::cameraRail).
#pragma once
#include <cstdint>

namespace camera {
// Clock, pins, DMA, sensor. nullptr on success, otherwise a short reason. Call end() afterwards in both cases.
const char* begin();
// The next whole picture, 324 × 324 grey, or nullptr on a timeout. Valid until the next call.
const uint8_t* grab();
void end();   // sensor to standby, clock off, memory freed
}
