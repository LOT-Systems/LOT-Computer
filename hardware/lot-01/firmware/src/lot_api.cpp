#include "lot_api.h"
#include "config.h"
#include "ca.h"
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// FW-SEC-01 (Session 02): TLS verifies against pinned root CAs in ca.h
// (ISRG Root X1/X2 for Let's Encrypt, USERTrust RSA for the ZeroSSL fallback).
// Build with -DLOT_TLS_INSECURE=1 only for bench bring-up against a self-signed staging host.

int LotApi::request(const char* method, const char* path, const String& body, String& resp) {
  WiFiClientSecure client;
#if defined(LOT_TLS_INSECURE) && LOT_TLS_INSECURE
  client.setInsecure();
#else
  client.setCACert(LOT_ROOT_CA);
#endif
  HTTPClient http;
  http.setTimeout(HTTP_TIMEOUT_MS);
  String url = String("https://") + LOT_HOST + LOT_API_BASE + path;
  if (!http.begin(client, url)) return -1;
  http.addHeader("Authorization", "Bearer " + token_);
  http.addHeader("User-Agent", "LOT-01/" LOT_FW_VERSION);
  int code;
  if (strcmp(method, "GET") == 0) {
    code = http.GET();
  } else {
    http.addHeader("Content-Type", "application/json");
    code = http.POST(body);
  }
  if (code > 0) resp = http.getString();
  http.end();
  return code;
}

bool LotApi::pull(LotMessage& out, bool askAi) {
  String resp;
  int code = request("GET", askAi ? "/pull?ai=1" : "/pull", "", resp);
  if (code != 200) return false;
  JsonDocument doc;
  if (deserializeJson(doc, resp)) return false;
  out.serverTime = doc["s"] | 0;
  out.nextPollS = doc["n"] | DEFAULT_POLL_S;
  if (doc["m"].is<JsonObject>()) {
    out.has = true;
    out.id = (const char*)(doc["m"]["id"] | "");
    out.text = (const char*)(doc["m"]["t"] | "");
    out.priority = doc["m"]["p"] | 0;
  }
  return true;
}

bool LotApi::copy(const String& id, const String& text) {
  JsonDocument doc;
  doc["id"] = id;
  doc["t"] = text;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/copy", body, resp) == 200;
}

bool LotApi::telemetry(const LotTelemetry& t) {
  JsonDocument doc;
  if (!isnan(t.t)) doc["t"] = t.t;
  if (!isnan(t.h)) doc["h"] = t.h;
  if (!isnan(t.p)) doc["p"] = t.p;
  if (!isnan(t.iaq)) doc["iaq"] = t.iaq;
  if (!isnan(t.battery)) doc["b"] = t.battery;
  doc["fw"] = LOT_FW_VERSION;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/telemetry", body, resp) == 200;
}
