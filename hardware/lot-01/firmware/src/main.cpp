// LOT-01 — 40×40 mm stainless pager for lot-systems.com
// Life cycle per wake:  wake (timer | Copy button) → sense → Wi-Fi → pull/copy → draw → deep sleep.
// The Sharp memory LCD keeps its image with only ~µW of power, so the note stays visible while asleep.
//
// Provisioning (USB-C CDC serial, 115200):
//   wifi <ssid> <password>
//   token lot1_<48 hex>          (from POST /api/devices/pair, or tools/lotctl.py pair)
//   status | reboot | wipe | ship   (ship: arm BQ25120A ship mode off the dock; wakes on next dock, FW-04)

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <Preferences.h>
#include <esp_sleep.h>
#include <driver/gpio.h>
#include <Adafruit_SharpMem.h>
#include <bme68xLibrary.h>
#include "config.h"
#include "lot_api.h"
#include "rv3028.h"
#include "bq25120a.h"

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_MOSI, PIN_LCD_CS, LCD_W, LCD_H);
static Preferences nvs;
static Bme68x bme;
static LotApi api;

RTC_DATA_ATTR static uint32_t bootCount = 0;
RTC_DATA_ATTR static uint32_t nextPollS = DEFAULT_POLL_S;
static rv3028::Result rtcState = rv3028::ERR_BUS;
static bq25120a::Status chg = {bq25120a::READY, false, false, 0};
static bq25120a::Result chgState = bq25120a::ERR_BUS;

// ---------------------------------------------------------------- RTC → LCD VCOM (FW-03)
template <uint8_t A>
struct WireBus {   // adapter for rv3028.h / bq25120a.h (one I²C device each)
  bool read(uint8_t r, uint8_t& v) {
    Wire.beginTransmission(A); Wire.write(r);
    if (Wire.endTransmission(false) != 0 || Wire.requestFrom((int)A, 1) != 1) return false;
    v = Wire.read(); return true;
  }
  bool write(uint8_t r, uint8_t v) {
    Wire.beginTransmission(A); Wire.write(r); Wire.write(v); return Wire.endTransmission() == 0;
  }
  void sleepMs(uint32_t ms) { delay(ms); }
};

// The RTC CLKOUT drives EXTCOMIN through D1 day and night; GPIO8 (D1.A1) stays LOW so the OR follows the RTC.
// One register read per wake (≈0.1 ms); the EEPROM is written only on a unit's first boot.
// Fallback if the RTC does not answer: GPIO8 toggles EXTCOMIN at 1 Hz with LEDC, but only while awake.
static void lcdVcomSetup() {
  WireBus<rv3028::ADDR> bus;
  rtcState = rv3028::ensureClkout1Hz(bus);
  if (rtcState <= rv3028::OK_WRITTEN) {
    pinMode(PIN_LCD_EXTCOMIN, OUTPUT);
    digitalWrite(PIN_LCD_EXTCOMIN, LOW);
  } else {
    ledcSetup(LEDC_VCOM_CH, 1, 14);             // 1 Hz needs ≥ 9-bit resolution (APB 80 MHz, 18-bit divider)
    ledcAttachPin(PIN_LCD_EXTCOMIN, LEDC_VCOM_CH);
    ledcWrite(LEDC_VCOM_CH, 8192);              // 50 % duty
  }
}

// ---------------------------------------------------------------- display
static void drawNote(const String& text, const String& footer) {
  lcd.begin();
  lcd.clearDisplay();
  lcd.setTextColor(0);         // black on reflective silver-white
  lcd.setTextSize(1);
  lcd.setTextWrap(true);
  // 16 cols × 4 lines at size 1 (8×16 cell w/ spacing), centred block
  lcd.setCursor(8, 36);
  lcd.setTextSize(text.length() <= 16 ? 2 : 1);
  lcd.print(text);
  lcd.setTextSize(1);
  lcd.setCursor(8, 112);
  lcd.print(footer);
  lcd.refresh();
}

static void haptic(uint8_t pulses) {
  pinMode(PIN_HAPTIC, OUTPUT);
  for (uint8_t i = 0; i < pulses; i++) {
    digitalWrite(PIN_HAPTIC, HIGH); delay(60);
    digitalWrite(PIN_HAPTIC, LOW);  delay(90);
  }
}

// ---------------------------------------------------------------- sensing
static LotTelemetry sense() {
  LotTelemetry t;
  bme.begin(0x76, Wire);
  if (bme.checkStatus() != BME68X_ERROR) {
    bme.setTPH();
    bme.setHeaterProf(300, 100);        // forced mode single scan; BSEC2 IAQ in FW 0.2
    bme.setOpMode(BME68X_FORCED_MODE);
    delayMicroseconds(bme.getMeasDur());
    bme68xData d;
    if (bme.fetchData() && bme.getData(d)) {
      t.t = d.temperature;
      t.h = d.humidity;
      t.p = d.pressure / 100.0f;
    }
  }
  // Battery + charge state: BQ25120A over I²C (FW-04, src/bq25120a.h). Needs /CD HIGH (set in setup()).
  // VBMON is coarse (2 % of 4.20 V steps) but costs no divider leakage. Bit layout confirmed on the dev kit (FW-12).
  WireBus<bq25120a::ADDR> cb;
  chgState = bq25120a::readStatus(cb, chg);
  uint16_t mv;
  if (bq25120a::readBatteryMv(cb, mv) == bq25120a::OK) t.battery = bq25120a::batteryPercent(mv);
  return t;
}

// ---------------------------------------------------------------- network
static bool wifiUp() {
  String ssid = nvs.getString(NVS_SSID, "");
  if (ssid.isEmpty()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), nvs.getString(NVS_PASS, "").c_str());
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < WIFI_TIMEOUT_MS) delay(50);
  return WiFi.status() == WL_CONNECTED;
}

static void wifiDown() {
  WiFi.disconnect(true);
  WiFi.mode(WIFI_OFF);
}

// ---------------------------------------------------------------- provisioning
static void serialConsole(uint32_t windowMs) {
  uint32_t t0 = millis();
  while (millis() - t0 < windowMs) {
    if (!Serial.available()) { delay(10); continue; }
    String line = Serial.readStringUntil('\n');
    line.trim();
    if (line.startsWith("wifi ")) {
      int sp = line.indexOf(' ', 5);
      nvs.putString(NVS_SSID, sp > 0 ? line.substring(5, sp) : line.substring(5));
      nvs.putString(NVS_PASS, sp > 0 ? line.substring(sp + 1) : "");
      Serial.println("OK wifi");
    } else if (line.startsWith("token ")) {
      nvs.putString(NVS_TOKEN, line.substring(6));
      Serial.println("OK token");
    } else if (line == "status") {
      { WireBus<bq25120a::ADDR> cb; chgState = bq25120a::readStatus(cb, chg); }
      Serial.printf("LOT-01 fw=%s boot=%u rtc=%u chg=%s/%u ssid=%s token=%s\n", LOT_FW_VERSION, bootCount, (unsigned)rtcState,
                    bq25120a::label(chg.charge), (unsigned)chgState,
                    nvs.getString(NVS_SSID, "-").c_str(),
                    nvs.getString(NVS_TOKEN, "").isEmpty() ? "missing" : "set");
    } else if (line == "ship") {
      WireBus<bq25120a::ADDR> cb;
      bq25120a::Result r = bq25120a::armShipMode(cb);
      Serial.println(r == bq25120a::OK ? "OK ship (lift off the dock; dock to wake)"
                     : r == bq25120a::ERR_ON_DOCK ? "ERR ship: on dock" : "ERR ship: charger");
    } else if (line == "wipe") {
      nvs.clear(); Serial.println("OK wipe");
    } else if (line == "reboot") {
      ESP.restart();
    }
    t0 = millis(); // extend window while operator is typing
  }
}

// ---------------------------------------------------------------- main
void setup() {
  bootCount++;
  Serial.begin(115200);
  nvs.begin(NVS_NS, false);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_CAM_PWDN, OUTPUT);
  pinMode(PIN_CHG_CD, OUTPUT);
  gpio_hold_dis((gpio_num_t)PIN_CHG_CD);
  digitalWrite(PIN_CHG_CD, HIGH);    // BQ25120A active-battery mode: I²C on (charger pulls it low on the dock)
  digitalWrite(PIN_CAM_PWDN, HIGH); // camera stays off unless a feature asks for it
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  lcdVcomSetup();                    // FW-03: before the first lcd.refresh()

  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();
  bool buttonWake = cause == ESP_SLEEP_WAKEUP_EXT0;
  if (cause == ESP_SLEEP_WAKEUP_UNDEFINED) serialConsole(3000); // cold boot: 3 s provisioning window

  String token = nvs.getString(NVS_TOKEN, "");
  if (token.isEmpty()) {
    drawNote("Pair me.", "lot-systems.com");
    serialConsole(120000);
  }
  api.begin(nvs.getString(NVS_TOKEN, ""));

  LotTelemetry tel = sense();
  String lastId = nvs.getString(NVS_LAST_ID, "");
  String lastTxt = nvs.getString(NVS_LAST_TXT, "");

  if (wifiUp()) {
    if (buttonWake && lastTxt.length()) {
      // "Copy": send the note on screen to the Log tab.
      bool ok = api.copy(lastId, lastTxt);
      haptic(ok ? 1 : 3);
      drawNote(lastTxt, ok ? "COPIED > LOG" : "COPY FAILED");
    }
    api.telemetry(tel);
    LotMessage m;
    if (api.pull(m, LOT_PULL_AI)) {
      nextPollS = m.nextPollS;
      if (m.has && m.id != lastId) {
        nvs.putString(NVS_LAST_ID, m.id);
        nvs.putString(NVS_LAST_TXT, m.text);
        drawNote(m.text, "LOT");
        haptic(m.priority >= 2 ? 2 : 1);  // pager buzz
      }
    }
    wifiDown();
  } else if (buttonWake) {
    drawNote(lastTxt.length() ? lastTxt : "No Wi-Fi", "OFFLINE");
  }

  // Deep sleep: timer + Copy button (EXT0, active low). Typical sleep ≈ 10–20 µA system.
  esp_sleep_enable_timer_wakeup((uint64_t)constrain(nextPollS, 60u, 3600u) * 1000000ULL);
  esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_BUTTON, 0);
  // Dock: BQ25120A /INT pulses low on a status change. Tap wake (LIS2DUX12 INT1) joins the mask only
  // once FW-09 sets INT1 active-low: its power-on default is push-pull active-high, idle LOW, which
  // would wake the device at once in a loop.
  uint64_t ext1 = 1ULL << PIN_CHG_INT;
#if LOT_TAP_WAKE
  ext1 |= 1ULL << PIN_ACC_INT;
#endif
  // ANY_LOW is the S3 mode (ALL_LOW is ESP32-only and deprecated); verified by the first CI compile, Session 04.
  esp_sleep_enable_ext1_wakeup(ext1, ESP_EXT1_WAKEUP_ANY_LOW);
  // /CD LOW while asleep: charging runs on the dock, and on battery the BQ25120A drops to its
  // high-impedance mode (lowest quiescent current). Held through deep sleep.
  digitalWrite(PIN_CHG_CD, LOW);
  gpio_hold_en((gpio_num_t)PIN_CHG_CD);
  gpio_deep_sleep_hold_en();
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {}
