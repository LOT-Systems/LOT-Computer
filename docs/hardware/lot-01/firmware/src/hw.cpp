// LOT·01 — peripheral drivers (P1: breakout boards; EVT: same buses).
#include "hw.h"
#include "config.h"
#include <Wire.h>
#include <Adafruit_SharpMem.h>
#include <SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library.h>
#include <bsec2.h>
#include "imu.h"
#include "vcom.h"
#include "i2c_bus.h"

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_SI, PIN_LCD_SCS, LCD_W, LCD_H);
static SFE_MAX1704X gauge(MAX1704X_MAX17048);
static Bsec2 bsec;
static LotEnv g_env;
static bool g_imuOk = false;
static uint8_t g_vcom = vcom::NO_RTC;
static uint8_t g_wakeTap = 0;
static uint8_t g_wakeMotion = 0;

static void onBsecOutputs(const bme68xData, const bsecOutputs outputs, Bsec2) {
  for (uint8_t i = 0; i < outputs.nOutputs; i++) {
    const bsecData& o = outputs.output[i];
    switch (o.sensor_id) {
      case BSEC_OUTPUT_SENSOR_HEAT_COMPENSATED_TEMPERATURE: g_env.c = o.signal; break;
      case BSEC_OUTPUT_SENSOR_HEAT_COMPENSATED_HUMIDITY:    g_env.rh = o.signal; break;
      case BSEC_OUTPUT_RAW_PRESSURE:                        g_env.hpa = o.signal / 100.0f; break;
      case BSEC_OUTPUT_IAQ:                                 g_env.iaq = o.signal; break;
    }
  }
}

namespace hw {

void begin(bool coldBoot) {
  pinMode(PIN_HAPTIC_EN, OUTPUT); digitalWrite(PIN_HAPTIC_EN, LOW);
  pinMode(PIN_CAM_PWR_EN, OUTPUT); digitalWrite(PIN_CAM_PWR_EN, LOW);
  pinMode(PIN_CHG_STAT, INPUT_PULLUP);
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL, 400000);
  lcd.begin();
  lcd.setRotation(0);
  gauge.begin();
  bsecSensor list[] = {BSEC_OUTPUT_IAQ, BSEC_OUTPUT_RAW_PRESSURE,
                       BSEC_OUTPUT_SENSOR_HEAT_COMPENSATED_TEMPERATURE,
                       BSEC_OUTPUT_SENSOR_HEAT_COMPENSATED_HUMIDITY};
  if (bsec.begin(BME68X_I2C_ADDR_HIGH, Wire)) {
    bsec.updateSubscription(list, ARRAY_LEN(list), BSEC_SAMPLE_RATE_ULP);  // ultra-low-power, 5 min
    bsec.attachCallback(onBsecOutputs);
  }
  // Read (and clear) the tap latch BEFORE any reset, so a double-tap wake is not lost.
  g_wakeTap = imu::clearLatch();
  g_wakeMotion = imu::clearWakeLatch();
  if (coldBoot) {
    g_vcom = vcom::ensure1Hz();     // RTC CLKOUT 1 Hz → LCD EXTCOMIN (D-8); no-op once set
    g_imuOk = imu::begin(true);     // double-tap → INT1 (latched), 208 Hz low-power
#ifdef LOT_TAP_TWO_STAGE
    if (g_imuOk) g_imuOk = imu::armMotionWake();  // R9 fallback: sleep on 12.5 Hz motion wake
#endif
  } else {
    // IMU and RTC keep their config through ESP32 deep sleep; just confirm the IMU answers.
    g_vcom = vcom::ALREADY_SET;
    g_imuOk = i2c::read(imu::ADDR, imu::WHO_AM_I) == imu::WHO_AM_I_VAL;
  }
}

bool imuOk() { return g_imuOk; }
uint8_t vcomState() { return g_vcom; }
uint8_t wakeTapSource() { return g_wakeTap; }
uint8_t wakeMotionSource() { return g_wakeMotion; }

void showText(const String& text, const String& footer) {
  lcd.clearDisplay();
  lcd.setTextColor(0);  // black on reflective white
  lcd.setTextSize(2);   // 12 px wide glyphs → 10 chars/line, 5 lines ≈ 50 chars
  lcd.setCursor(4, 8);
  lcd.setTextWrap(true);
  lcd.print(text.substring(0, LOT_MAX_TEXT));
  if (footer.length()) {
    lcd.setTextSize(1);
    lcd.setCursor(4, LCD_H - 12);
    lcd.print(footer);
  }
  lcd.refresh();
}

void showPairCode(const String& userCode) {
  showText("Pair at\nlot-systems\n.com", userCode);
  lcd.setTextSize(2);
  lcd.setCursor(4, 80);
  lcd.print(userCode);
  lcd.refresh();
}

void buzz(uint8_t pulses) {
  for (uint8_t i = 0; i < pulses; i++) {
    digitalWrite(PIN_HAPTIC_EN, HIGH); delay(120);
    digitalWrite(PIN_HAPTIC_EN, LOW);  delay(120);
  }
}

LotEnv readEnv() {
  uint32_t until = millis() + 2500;
  while (millis() < until) { bsec.run(); delay(10); }
  return g_env;
}

int batteryPct() { return (int)gauge.getSOC(); }
int batteryMv() { return (int)(gauge.getVoltage() * 1000); }
bool onCharger() { return digitalRead(PIN_CHG_STAT) == LOW; }

void powerDownPeripherals() {
  digitalWrite(PIN_CAM_PWR_EN, LOW);
  digitalWrite(PIN_HAPTIC_EN, LOW);
  // LCD keeps the image; the RV-3028 CLKOUT keeps toggling EXTCOMIN at 1 Hz (06-FIRMWARE.md §3b).
  imu::clearLatch();      // never sleep with INT1 latched high, or ext0 wakes us at once
  imu::clearWakeLatch();
}

uint32_t countExtcominEdges(uint32_t ms) {
  pinMode(PIN_LCD_EXTCOMIN, INPUT);
  uint32_t edges = 0, t0 = millis();
  int prev = digitalRead(PIN_LCD_EXTCOMIN);
  while (millis() - t0 < ms) {           // 1 Hz signal: 1 ms polling is plenty, and a 32 kHz
    int v = digitalRead(PIN_LCD_EXTCOMIN);// misconfiguration still shows as "far too many"
    if (v && !prev) edges++;
    prev = v;
    delayMicroseconds(200);
  }
  return edges;
}

void lcdTestPattern(uint8_t phase) {
  lcd.clearDisplay();
  for (int y = 0; y < LCD_H; y += 8)
    for (int x = 0; x < LCD_W; x += 8) {
      bool on = (((x ^ y) >> 3) & 1) ^ (phase & 1);
      if (phase < 2 && on) lcd.fillRect(x, y, 8, 8, 0);
    }
  if (phase == 2) lcd.drawRect(0, 0, LCD_W, LCD_H, 0);
  lcd.refresh();
}

}  // namespace hw
