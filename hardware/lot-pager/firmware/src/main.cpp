// LOT·PAGER firmware — Rev A (EVT) reference skeleton
// LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
//
// Session model (one "session" = one wake):
//   wake (timer | Copy touch | charger) → Wi-Fi → GET /inbox → render → [POST /copy] → [POST /telemetry] → deep sleep
// The Sharp memory LCD holds the last frame with ~0 µW while the SoC sleeps, so the
// pager always shows the latest notification ("Coffee time!") without being awake.
//
// Spec: docs/hardware/LOT-PAGER-05-FIRMWARE.md · API: docs/hardware/LOT-PAGER-04-API-CONNECTOR.md

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Preferences.h>
#include <Wire.h>
#include <ArduinoJson.h>
#include <Adafruit_SharpMem.h>
#include <bme68xLibrary.h>
#include "pins.h"
#include "config.h"
#include "lot_text.h"
#include "camera.h"

#define BLACK 0
#define WHITE 1

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_MOSI, PIN_LCD_CS, 128, 128);
static Bme68x bme;
static Preferences nvs;

// Survives deep sleep (RTC memory): the compressed session state.
RTC_DATA_ATTR static uint32_t wakeCount = 0;
RTC_DATA_ATTR static char lastId[40] = "";
RTC_DATA_ATTR static char lastText[LOT_TEXT_MAX + 4] = "";
RTC_DATA_ATTR static char sinceIso[32] = "";
RTC_DATA_ATTR static uint16_t pollSeconds = LOT_POLL_SECONDS;

struct Creds { String ssid, pass, token, api; };

static Creds loadCreds() {
  nvs.begin("lot", true);
  Creds c{nvs.getString("ssid"), nvs.getString("pass"), nvs.getString("token"),
          nvs.getString("api", LOT_API_BASE)};
  nvs.end();
  return c;
}

// ---- Serial provisioning (used by tools/lot_pager_bridge.py) ---------------------------
// Lines: "SET ssid <v>", "SET pass <v>", "SET token <v>", "SET api <v>", "INFO", "REBOOT"
static void serviceSerial(uint32_t windowMs) {
  uint32_t until = millis() + windowMs;
  while (millis() < until) {
    if (!Serial.available()) { delay(10); continue; }
    String line = Serial.readStringUntil('\n'); line.trim();
    if (line.startsWith("SET ")) {
      int sp = line.indexOf(' ', 4);
      if (sp < 0) { Serial.println("ERR"); continue; }
      String key = line.substring(4, sp), val = line.substring(sp + 1);
      if (key != "ssid" && key != "pass" && key != "token" && key != "api") { Serial.println("ERR key"); continue; }
      nvs.begin("lot", false); nvs.putString(key.c_str(), val); nvs.end();
      Serial.println("OK " + key);
      until = millis() + windowMs;
    } else if (line == "INFO") {
      Creds c = loadCreds();
      Serial.printf("LOT-PAGER fw=%s ssid=%s token=%s api=%s wakes=%u\n", LOT_FW_VERSION,
                    c.ssid.c_str(), c.token.length() ? "set" : "missing", c.api.c_str(), wakeCount);
    } else if (line == "REBOOT") {
      ESP.restart();
    }
  }
}

// ---- Display ------------------------------------------------------------------------
static void render(const char* title, const char* body) {
  lcd.begin();
  lcd.clearDisplay();
  lcd.setTextColor(BLACK);
  lcd.setTextWrap(false);               // layout is done by lot_wrap(), never mid-word by GFX
  lcd.setTextSize(1);
  lcd.setCursor(4, 4);
  lcd.print(title);                     // "LOT" header, LOT minimalist: no icons, no emoji
  lcd.drawFastHLine(4, 16, 120, BLACK);
  lcd.setTextSize(2);                   // 12×16 px cells → 6 rows × 10 cols (lot_text.h)
  char lines[LOT_ROWS][LOT_COLS + 1];
  int n = lot_wrap(body, lines);
  for (int r = 0; r < n; ++r) {
    lcd.setCursor(4, 28 + r * 16);
    lcd.print(lines[r]);
  }
  lcd.refresh();
}

static void chime() {                    // pager tap through the steel back
  // Arduino-ESP32 core 2.0.x API (platform espressif32@6.9.0). Core 3.x renamed these
  // to ledcAttach()/ledcDetach(); keep in step with platformio.ini.
  const uint8_t ch = 0;
  ledcSetup(ch, 4000, 8);
  ledcAttachPin(PIN_PIEZO, ch);
  for (int i = 0; i < 2; i++) { ledcWrite(ch, 128); delay(40); ledcWrite(ch, 0); delay(80); }
  ledcDetachPin(PIN_PIEZO);
}

// ---- Network ------------------------------------------------------------------------
static bool wifiUp(const Creds& c) {
  if (!c.ssid.length()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(c.ssid.c_str(), c.pass.c_str());
  for (int i = 0; i < 80 && WiFi.status() != WL_CONNECTED; i++) delay(100);
  return WiFi.status() == WL_CONNECTED;
}

static int api(const Creds& c, const char* method, const String& path, const String& body, String& out) {
  WiFiClientSecure tls;
  tls.setInsecure();  // EVT only. DVT pins the LOT CA (see firmware doc §6 Security).
  HTTPClient http;
  http.begin(tls, c.api + path);
  http.addHeader("Authorization", "Bearer " + c.token);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(8000);
  int code = strcmp(method, "POST") == 0 ? http.POST(body) : http.GET();
  out = http.getString();
  http.end();
  return code;
}

static void pullInbox(const Creds& c) {
  String path = "/inbox";
  if (sinceIso[0]) path += String("?since=") + sinceIso;
  String res;
  if (api(c, "GET", path, "", res) != 200) return;
  JsonDocument doc;
  if (deserializeJson(doc, res)) return;
  pollSeconds = doc["pollSeconds"] | LOT_POLL_SECONDS;
  strlcpy(sinceIso, doc["now"] | "", sizeof(sinceIso));
  JsonArray items = doc["items"].as<JsonArray>();
  if (items.size() == 0) return;
  JsonObject top = items[0];               // newest first
  const char* id = top["id"] | "";
  if (strcmp(id, lastId) == 0) return;
  strlcpy(lastId, id, sizeof(lastId));
  strlcpy(lastText, top["text"] | "", sizeof(lastText));
  render("LOT", lastText);
  chime();
}

static void sendCopy(const Creds& c) {
  if (!lastText[0]) return;
  JsonDocument doc;
  doc["text"] = lastText;
  doc["notificationId"] = lastId;
  String body, res;
  serializeJson(doc, body);
  int code = api(c, "POST", "/copy", body, res);
  render(code == 200 ? "LOT  COPIED." : "LOT  RETRY", lastText);
}

static void sendTelemetry(const Creds& c) {
  JsonDocument doc;
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  bme.begin(0x77, Wire);
  if (bme.checkStatus() != BME68X_ERROR) {
    bme.setTPH();
    bme.setHeaterProf(300, 100);
    bme.setOpMode(BME68X_FORCED_MODE);
    delayMicroseconds(bme.getMeasDur(BME68X_FORCED_MODE));
    delay(110);
    bme68xData d;
    if (bme.fetchData() && bme.getData(d)) {
      doc["tempC"] = d.temperature;        // body-heated: server treats as local, not outdoor
      doc["humidity"] = d.humidity;
      doc["pressureHpa"] = d.pressure / 100.0;
      doc["gasKOhm"] = d.gas_resistance / 1000.0;
    }
  }
  doc["rssi"] = WiFi.RSSI();
  doc["fw"] = LOT_FW_VERSION;
  // batteryPct: read from BQ25120A over I2C in DVT firmware
  String body, res;
  serializeJson(doc, body);
  api(c, "POST", "/telemetry", body, res);
}

// ---- Main ---------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  wakeCount++;
  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();

  if (cause == ESP_SLEEP_WAKEUP_UNDEFINED) {        // cold boot / USB: provisioning window
    render("LOT", "Hello.");
    serviceSerial(5000);
  }

  Creds c = loadCreds();
  if (!c.token.length()) {
    render("LOT", "Pair me at lot-systems.com");
    serviceSerial(60000);
    c = loadCreds();
  }

  if (wifiUp(c)) {
    if (cause == ESP_SLEEP_WAKEUP_TOUCHPAD) sendCopy(c);   // "Copy" → Log tab
    else pullInbox(c);
    if (wakeCount % LOT_TELEMETRY_EVERY == 0) sendTelemetry(c);
  }
  WiFi.disconnect(true);
  WiFi.mode(WIFI_OFF);

  touchSleepWakeUpEnable(PIN_COPY_TOUCH, TOUCH_THRESHOLD);
  esp_sleep_enable_timer_wakeup((uint64_t)pollSeconds * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}
