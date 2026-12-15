// LOT-01 — 40×40 mm stainless pager for lot-systems.com
// Life cycle per wake:  wake (timer | Copy button) → sense → Wi-Fi → pull/copy → draw → deep sleep.
// The Sharp memory LCD keeps its image with only ~µW of power, so the note stays visible while asleep.
//
// Provisioning (USB-C CDC serial, 115200):
//   wifi <ssid> <password>
//   token lot1_<48 hex>          (from POST /api/devices/pair, or tools/lotctl.py pair)
//   status | reboot | wipe

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <Preferences.h>
#include <Adafruit_SharpMem.h>
#include <bme68xLibrary.h>
#include "config.h"
#include "lot_api.h"

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_MOSI, PIN_LCD_CS, LCD_W, LCD_H);
static Preferences nvs;
static Bme68x bme;
static LotApi api;

RTC_DATA_ATTR static uint32_t bootCount = 0;
RTC_DATA_ATTR static uint32_t nextPollS = DEFAULT_POLL_S;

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
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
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
  // Battery: ADC fallback (½ divider). Rev B replaces with BQ25120A VBMON over I²C.
  analogReadResolution(12);
  float v = analogReadMilliVolts(PIN_VBAT_ADC) * 2 / 1000.0f;
  t.battery = constrain((v - 3.30f) / (4.20f - 3.30f) * 100.0f, 0.0f, 100.0f);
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
      Serial.printf("LOT-01 fw=%s boot=%u ssid=%s token=%s\n", LOT_FW_VERSION, bootCount,
                    nvs.getString(NVS_SSID, "-").c_str(),
                    nvs.getString(NVS_TOKEN, "").isEmpty() ? "missing" : "set");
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
  digitalWrite(PIN_CAM_PWDN, HIGH); // camera stays off unless a feature asks for it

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
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {}
