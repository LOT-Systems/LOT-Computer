// BME688 (temp / humidity / pressure / gas — Bosch AI-Studio capable) + MAX17048 fuel gauge.
#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_BME680.h>
#include <SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library.h>
#include "pins.h"
#include "sensors.h"

static Adafruit_BME680 bme(&Wire);
static SFE_MAX1704X gauge(MAX1704X_MAX17048);
static bool bmeOk = false, gaugeOk = false;

namespace sensors {

void begin() {
  bmeOk = bme.begin(0x77, false) || bme.begin(0x76, false);
  if (bmeOk) {
    bme.setTemperatureOversampling(BME680_OS_2X);
    bme.setHumidityOversampling(BME680_OS_2X);
    bme.setPressureOversampling(BME680_OS_2X);
    bme.setGasHeater(320, 150);
  }
  gaugeOk = gauge.begin(Wire);
}

int batteryPct() {
  if (!gaugeOk) return -1;
  float soc = gauge.getSOC();
  return (int)constrain(soc, 0.0f, 100.0f);
}

Telemetry read() {
  Telemetry t;
  if (bmeOk && bme.performReading()) {
    // Self-heating compensation: the sealed 5 mm steel body runs warm; tune at EVT.
    t.tempC = bme.temperature - 0.8f;
    t.humidity = bme.humidity;
    t.pressureHpa = bme.pressure / 100.0f;
    t.gasOhm = bme.gas_resistance;
  }
  t.batteryPct = batteryPct();
  t.charging = digitalRead(PIN_CHG_N) == LOW;
  return t;
}

}  // namespace sensors
