// LOT Pager P1 — main state machine (HW-05 §3).
// Rev A reference skeleton: structure and protocol are final-intent; HAL bodies are stubs to fill at P2.
#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Preferences.h>
#include <ArduinoJson.h>
#include "esp_sleep.h"
#include "config.h"

// ---------- RTC-retained state (survives deep sleep) ----------
struct QueuedCopy { char id[40]; int16_t t10; uint8_t h; uint16_t p; uint8_t q; };
RTC_DATA_ATTR char      rtcEtag[24]   = "";
RTC_DATA_ATTR char      rtcMsgId[40]  = "";
RTC_DATA_ATTR char      rtcMsg[MSG_MAX_BYTES + 1] = "";
RTC_DATA_ATTR uint16_t  rtcPollMin    = POLL_MIN_DEFAULT;
RTC_DATA_ATTR uint8_t   rtcQueueLen   = 0;
RTC_DATA_ATTR QueuedCopy rtcQueue[COPY_QUEUE_MAX];

Preferences nvs;
String token;

// ---------- HAL stubs (implement at P2 bring-up) ----------
struct Weather { float t; uint8_t h; uint16_t p; uint8_t q; };
Weather readWeather()          { return {21.4f, 41, 1013, 52}; }  // BME688 + BSEC2
uint8_t batteryPct()           { return 81; }                     // MAX17048
bool    isCharging()           { return digitalRead(PIN_QI_CHG) == LOW; }
void    displayShow(const char* msg, const Weather& w, const char* status) { /* Sharp LCD 4x16 layout */ }
void    buzz(uint8_t priority) {
  const int reps = priority >= 2 ? 3 : priority == 1 ? 2 : 0;
  const int on   = priority >= 2 ? 300 : 120;
  for (int i = 0; i < reps; i++) { digitalWrite(PIN_ERM, HIGH); delay(on); digitalWrite(PIN_ERM, LOW); delay(100); }
}
void    tick() { digitalWrite(PIN_ERM, HIGH); delay(40); digitalWrite(PIN_ERM, LOW); }
bool    captureAndUpload() { return false; }                      // HM0360, opt-in (P2+)
void    enterBlePairing()  { /* BLE GATT service LOT-P1, HW-07 §2 */ }

// ---------- network ----------
bool wifiUp() {
  if (WiFi.status() == WL_CONNECTED) return true;
  WiFi.mode(WIFI_STA);
  WiFi.begin();                      // credentials persisted by provisioning (fast-connect: stored BSSID/channel)
  for (int i = 0; i < 60 && WiFi.status() != WL_CONNECTED; i++) delay(50);
  return WiFi.status() == WL_CONNECTED;
}

int apiCall(const char* method, const char* path, const String& body, String& out, const char* etag = nullptr, String* newEtag = nullptr) {
  WiFiClientSecure tls;
  tls.setInsecure();                 // TODO P2: pin ISRG Root X1 (HW-06 §7) — never ship insecure
  HTTPClient http;
  http.begin(tls, String(LOT_API_BASE) + LOT_API_PREFIX + path);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-LOT-FW", LOT_FW_VERSION);
  http.addHeader("Authorization", "Bearer " + token);
  if (etag && *etag) http.addHeader("If-None-Match", etag);
  const char* hdrs[] = {"ETag"};
  http.collectHeaders(hdrs, 1);
  int code = http.sendRequest(method, body);
  if (code > 0) out = http.getString();
  if (newEtag) *newEtag = http.header("ETag");
  http.end();
  return code;
}

String weatherJson(const Weather& w) {
  JsonDocument d;
  d["t"] = w.t; d["h"] = w.h; d["p"] = w.p; d["q"] = w.q;
  String s; serializeJson(d, s); return s;
}

// ---------- actions ----------
void flushQueue() {
  while (rtcQueueLen > 0) {
    QueuedCopy& q = rtcQueue[0];
    String body = String("{\"i\":\"") + q.id + "\",\"w\":{\"t\":" + (q.t10 / 10.0f) + ",\"h\":" + q.h + ",\"p\":" + q.p + ",\"q\":" + q.q + "}}";
    String out;
    if (apiCall("POST", "/copy", body, out) != 201) return;
    memmove(&rtcQueue[0], &rtcQueue[1], sizeof(QueuedCopy) * (--rtcQueueLen));
  }
}

void doSync() {
  if (!wifiUp()) return;
  flushQueue();
  String out, etag;
  int code = apiCall("GET", "/sync", "", out, rtcEtag, &etag);
  if (code == 200) {
    strlcpy(rtcEtag, etag.c_str(), sizeof(rtcEtag));
    JsonDocument d;
    if (deserializeJson(d, out)) return;
    JsonArray n = d["n"].as<JsonArray>();
    if (n.size()) {
      JsonObject top = n[n.size() - 1];
      strlcpy(rtcMsg,   top["t"] | "",  sizeof(rtcMsg));
      strlcpy(rtcMsgId, top["i"] | "",  sizeof(rtcMsgId));
      buzz(top["p"] | 1);
      displayShow(rtcMsg, readWeather(), "");
      JsonDocument ack; JsonArray ids = ack["i"].to<JsonArray>();
      for (JsonObject x : n) ids.add(x["i"]);
      String ab, ao; serializeJson(ack, ab);
      if (apiCall("POST", "/ack", ab, ao) == 200) {
        JsonDocument ad; if (!deserializeJson(ad, ao) && ad["etag"].is<const char*>()) strlcpy(rtcEtag, ad["etag"], sizeof(rtcEtag));
      }
    }
    rtcPollMin = d["c"]["poll"] | rtcPollMin;
  }
}

void doCopy() {
  Weather w = readWeather();
  String body = String("{\"i\":\"") + rtcMsgId + "\",\"w\":" + weatherJson(w) + ",\"b\":" + batteryPct() + "}";
  String out;
  if (wifiUp() && apiCall("POST", "/copy", body, out) == 201) {
    tick(); displayShow("COPIED \xE2\x9C\x93", w, "");
  } else if (rtcQueueLen < COPY_QUEUE_MAX) {
    QueuedCopy& q = rtcQueue[rtcQueueLen++];
    strlcpy(q.id, rtcMsgId, sizeof(q.id)); q.t10 = (int16_t)(w.t * 10); q.h = w.h; q.p = w.p; q.q = w.q;
    displayShow("QUEUED", w, "");
  }
}

uint32_t pressDurationMs() {
  uint32_t t0 = millis();
  while (digitalRead(PIN_BTN_COPY) == LOW && millis() - t0 < LONG_PRESS_RESET_MS + 100) delay(10);
  return millis() - t0;
}

void sleepNow() {
  WiFi.disconnect(true); WiFi.mode(WIFI_OFF);
  esp_sleep_enable_timer_wakeup((uint64_t)rtcPollMin * 60ULL * 1000000ULL);
  esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_BTN_COPY, 0);
  esp_sleep_enable_ext1_wakeup(1ULL << PIN_IMU_INT, ESP_EXT1_WAKEUP_ANY_HIGH);
  // ULP keeps toggling LCD EXTCOMIN at 1 Hz (HW-05 §2) — TODO P2
  esp_deep_sleep_start();
}

void setup() {
  pinMode(PIN_ERM, OUTPUT); digitalWrite(PIN_ERM, LOW);
  pinMode(PIN_BTN_COPY, INPUT_PULLUP);
  pinMode(PIN_QI_CHG, INPUT_PULLUP);
  nvs.begin("lot", false);
  token = nvs.getString("token", "");
  if (token.isEmpty()) { enterBlePairing(); sleepNow(); }

  switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT0: {               // COPY button
      uint32_t ms = pressDurationMs();
      if (ms >= LONG_PRESS_RESET_MS)        { nvs.clear(); String o; apiCall("DELETE", "/self", "", o); ESP.restart(); }
      else if (ms >= LONG_PRESS_PAIR_MS)    enterBlePairing();
      else if (ms >= LONG_PRESS_CAPTURE_MS) captureAndUpload();
      else                                  doCopy();
      break;
    }
    case ESP_SLEEP_WAKEUP_EXT1:                 // tap / pick-up → refresh screen
      displayShow(rtcMsg, readWeather(), isCharging() ? "\xE2\x9A\xA1" : "");
      break;
    default:                                    // timer or cold boot
      doSync();
  }
  sleepNow();
}

void loop() {}
