#pragma once
#include "lot_api.h"
namespace sensors {
void begin();
Telemetry read();
int batteryPct();
}
