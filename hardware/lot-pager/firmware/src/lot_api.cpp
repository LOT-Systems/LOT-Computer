#include "lot_api.h"
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>
#include "root_ca.h"

int LotApi::request(const char *method, const char *path, const String &body, String &resp) {
  WiFiClientSecure client;
#ifdef LOT_DEVKIT
  client.setInsecure();  // DEV ONLY — never ship: production pins the root CA below
#else
  client.setCACert(LOT_ROOT_CA);
#endif
  HTTPClient http;
  http.setTimeout(HTTP_TIMEOUT_MS);
  String url = host_ + LOT_API_BASE + path;
  if (!http.begin(client, url)) return -1;
  http.addHeader("Authorization", "Bearer " + token_);
  http.addHeader("X-LOT-FW", LOT_FW_VERSION);
  if (body.length()) http.addHeader("Content-Type", "application/json");
  int code = http.sendRequest(method, body);
  if (code > 0) resp = http.getString();
  http.end();
  return code;
}

bool LotApi::inbox(Inbox &out) {
  String resp;
  if (request("GET", "/inbox", "", resp) != 200) return false;
  JsonDocument doc;
  if (deserializeJson(doc, resp)) return false;
  out.count = 0;
  out.nextSeconds = doc["next"] | POLL_DEFAULT_S;
  for (JsonObject p : doc["pages"].as<JsonArray>()) {
    if (out.count >= MAX_PAGES) break;
    strlcpy(out.pages[out.count].id, p["id"] | "", sizeof(out.pages[0].id));
    strlcpy(out.pages[out.count].text, p["text"] | "", sizeof(out.pages[0].text));
    out.count++;
  }
  return true;
}

bool LotApi::ack(const char *const *ids, int n) {
  JsonDocument doc;
  JsonArray arr = doc["ids"].to<JsonArray>();
  for (int i = 0; i < n; i++) arr.add(ids[i]);
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/ack", body, resp) == 200;
}

bool LotApi::copy(const char *pageId, const char *text) {
  JsonDocument doc;
  if (pageId && pageId[0]) doc["pageId"] = pageId;
  doc["text"] = text;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/copy", body, resp) == 200;
}

bool LotApi::telemetry(const Telemetry &t) {
  JsonDocument doc;
  if (!isnan(t.tempC)) doc["tempC"] = t.tempC;
  if (!isnan(t.humidity)) doc["humidity"] = t.humidity;
  if (!isnan(t.pressureHpa)) doc["pressureHpa"] = t.pressureHpa;
  if (!isnan(t.gasOhm)) doc["gasOhm"] = t.gasOhm;
  if (t.batteryPct >= 0) doc["batteryPct"] = t.batteryPct;
  doc["charging"] = t.charging;
  if (t.rssi) doc["rssi"] = t.rssi;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/telemetry", body, resp) == 200;
}
