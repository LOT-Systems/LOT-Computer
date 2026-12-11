/**
 * LOT SYSTEMS CORPORATION — LOT-P1 "LOT Pager" firmware (skeleton, rev A)
 * Made in the USA | brand.lot-systems.com
 *
 * Cycle: wake (timer | Copy button | IMU) → read sensors → Wi-Fi → LOT API
 *        → redraw memory LCD → deep sleep.
 * Spec:  docs/hardware/05-FIRMWARE.md · API: docs/hardware/06-LOT-API-CONNECTOR.md
 *
 * STATUS: not compiled in CI yet. Pin map is draft (HW-04 §2).
 */
#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Preferences.h>
#include <ArduinoJson.h>
#include <Adafruit_SharpMem.h>
#include <Adafruit_BME680.h>
#include "esp_sleep.h"
#include "config.h"

static Adafruit_SharpMem lcd(PIN_LCD_SCLK, PIN_LCD_SI, PIN_LCD_SCS, 128, 128);
static Adafruit_BME680 bme(&Wire);
static Preferences nvs;

// Survives deep sleep (RTC slow memory): the "compressed session" state.
RTC_DATA_ATTR uint32_t rtcLastTs = 0;          // newest pager ts already shown
RTC_DATA_ATTR char rtcMsgId[40] = {0};         // id of message on screen
RTC_DATA_ATTR char rtcMsg[52] = {0};           // text on screen (≤ 48 chars)
RTC_DATA_ATTR uint16_t rtcNextPoll = DEFAULT_POLL_S;
RTC_DATA_ATTR uint8_t rtcBootCount = 0;

struct Reading { float tc, rh, hpa, gasK; int bat; bool ok; };

// ---------------------------------------------------------------- display
static void drawMessage(const char *text, const char *footer) {
  lcd.begin();
  lcd.clearDisplay();
  lcd.setTextColor(BLACK);
  lcd.setTextSize(2);                 // 12 × 16 px glyphs → 10 chars × 2–3 lines
  lcd.setCursor(4, 24);
  lcd.print(text);
  lcd.setTextSize(1);
  lcd.setCursor(4, 116);
  lcd.print(footer);
  lcd.refresh();                      // memory LCD retains image while MCU sleeps
}

// ---------------------------------------------------------------- sensors
static Reading readSensors() {
  Reading r{NAN, NAN, NAN, NAN, -1, false};
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  if (bme.begin(0x77)) {
    bme.setTemperatureOversampling(BME680_OS_2X);
    bme.setHumidityOversampling(BME680_OS_2X);
    bme.setPressureOversampling(BME680_OS_2X);
    bme.setGasHeater(320, 100);
    if (bme.performReading()) {
      r.tc = bme.temperature + TEMP_OFFSET_C;  // self-heating compensation (HW-05 §4)
      r.rh = bme.humidity;
      r.hpa = bme.pressure / 100.0f;
      r.gasK = bme.gas_resistance / 1000.0f;
      r.ok = true;
    }
  }
  r.bat = readBatteryPercent();  // MAX17048, see config.h helper
  return r;
}

// ---------------------------------------------------------------- network
static bool wifiUp() {
  String ssid = nvs.getString("ssid", ""), pass = nvs.getString("pass", "");
  if (ssid.isEmpty()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  for (int i = 0; i < 60 && WiFi.status() != WL_CONNECTED; i++) delay(50);
  return WiFi.status() == WL_CONNECTED;
}

static int api(const char *method, const String &path, const String &body, String &out) {
  WiFiClientSecure tls;
  tls.setCACert(LOT_ROOT_CA);         // pinned root, see config.h
  HTTPClient http;
  http.begin(tls, String(LOT_API_BASE) + path);
  http.addHeader("Authorization", "Bearer " + nvs.getString("token", ""));
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(6000);
  int code = strcmp(method, "GET") == 0 ? http.GET() : http.POST(body);
  out = http.getString();
  http.end();
  return code;
}

static void pollPager() {
  String res;
  if (api("GET", "/api/device/v1/pager?since=" + String(rtcLastTs), "", res) != 200) return;
  JsonDocument doc;
  if (deserializeJson(doc, res)) return;
  rtcNextPoll = doc["n"] | DEFAULT_POLL_S;
  JsonArray m = doc["m"].as<JsonArray>();
  if (m.size() == 0) return;
  JsonObject last = m[m.size() - 1];
  const char *id = last["id"] | "";
  if (strncmp(id, rtcMsgId, sizeof(rtcMsgId)) == 0) return;  // nothing new
  strlcpy(rtcMsgId, id, sizeof(rtcMsgId));
  strlcpy(rtcMsg, last["t"] | "", sizeof(rtcMsg));
  rtcLastTs = last["ts"] | rtcLastTs;
  drawMessage(rtcMsg, "LOT");
  tick();                                                     // piezo, config.h
}

static void sendTelemetry(const Reading &r) {
  if (!r.ok) return;
  // Compressed session record: short keys, rounded values (~90 bytes).
  char body[160];
  snprintf(body, sizeof(body),
           "{\"tc\":%.1f,\"rh\":%.0f,\"hpa\":%.0f,\"iaq\":%.0f,\"bat\":%d,\"fw\":\"%s\"}",
           r.tc, r.rh, r.hpa, r.gasK, r.bat, FW_VERSION);
  String res;
  api("POST", "/api/device/v1/telemetry", body, res);
}

static void copyPressed(bool withPhoto) {
  drawMessage(rtcMsg, "Copying.");
  JsonDocument doc;
  doc["id"] = rtcMsgId;
  doc["t"] = rtcMsg;
  if (withPhoto) doc["img"] = captureThumbnailRef();          // camera.h stub
  String body, res;
  serializeJson(doc, body);
  int code = api("POST", "/api/device/v1/copy", body, res);
  drawMessage(rtcMsg, code == 200 ? "Copied." : "Not sent. Retry.");
}

// ---------------------------------------------------------------- main
void setup() {
  rtcBootCount++;
  nvs.begin("lot", false);
  pinMode(PIN_BTN_COPY, INPUT_PULLUP);

  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();
  bool button = cause == ESP_SLEEP_WAKEUP_EXT0;
  bool longPress = false;
  if (button) {
    uint32_t t0 = millis();
    while (digitalRead(PIN_BTN_COPY) == LOW && millis() - t0 < 10000) delay(10);
    uint32_t held = millis() - t0;
    if (held >= 10000) { enterPairingMode(); }                 // provisioning.h
    longPress = held >= LONG_PRESS_MS;
  }

  if (nvs.getString("token", "").isEmpty()) {
    drawMessage("Pair at lot-systems.com", "Hold button 10 s.");
  } else if (wifiUp()) {
    if (button) copyPressed(longPress);
    else {
      Reading r = readSensors();
      sendTelemetry(r);
      pollPager();
    }
  } else if (button) {
    drawMessage(rtcMsg, "No Wi-Fi.");
  }

  WiFi.disconnect(true);
  WiFi.mode(WIFI_OFF);
  esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_BTN_COPY, 0);
  esp_sleep_enable_timer_wakeup((uint64_t)rtcNextPoll * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}
